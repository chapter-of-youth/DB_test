// 새 댓글 알림 (여러 화면에서 함께 쓰는 공통 스크립트)
//
// 자유게시판(board_comments)에 새 댓글이 달리면 화면 오른쪽 아래에
// "새 댓글: 내용 앞 20글자" 알림을 4초 동안 띄운다. 누르면 그 글(board-detail.html?id=글번호)로 간다.
// - 내가 쓴 댓글이면 알림을 띄우지 않는다.
// - 지금 그 글의 상세 화면을 보고 있으면 알림 대신 댓글 목록을 다시 불러온다
//   (board-detail.html이 window.reloadComments를 만들어 둔다).
//
// 화면의 supabaseClient를 함께 쓴다.
// 데이터베이스에서 board_comments의 실시간 알림을 켜 두어야 한다 (board-comments-realtime.sql).
(() => {
  const SHOW_MS = 4000;

  function myUserId() {
    return supabaseClient.auth.getSession()
      .then(({ data }) => (data && data.session ? data.session.user.id : null))
      .catch(() => null);
  }

  // 지금 이 글의 상세 화면을 보고 있는지
  function isViewingPost(boardId) {
    if (!/\/board-detail\.html$/.test(location.pathname)) return false;
    return new URLSearchParams(location.search).get("id") === String(boardId);
  }

  function toastBox() {
    let box = document.getElementById("commentToasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "commentToasts";
      box.className = "comment-toasts";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      document.body.appendChild(box);
    }
    return box;
  }

  function showToast(comment) {
    const preview = Array.from(String(comment.content || "")).slice(0, 20).join(""); // 이모지가 반으로 잘리지 않게
    const toast = document.createElement("button");
    toast.type = "button";
    toast.className = "comment-toast";
    toast.textContent = t("comment-notify.newComment") + preview; // HTML이 실행되지 않게 textContent로 넣는다
    toast.addEventListener("click", () => {
      location.href = "board-detail.html?id=" + encodeURIComponent(comment.board_id);
    });
    toastBox().appendChild(toast);
    setTimeout(() => toast.remove(), SHOW_MS);
  }

  async function onNewComment(payload) {
    const comment = payload && payload.new;
    if (!comment || comment.board_id == null) return;
    const me = await myUserId();
    if (me && comment.user_id === me) return; // 내가 쓴 댓글

    if (isViewingPost(comment.board_id)) {
      if (typeof window.reloadComments === "function") window.reloadComments();
      return;
    }
    showToast(comment);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (typeof supabaseClient === "undefined") return;
    supabaseClient
      .channel("new-comments")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "board_comments" }, onNewComment)
      .subscribe();
  });
})();
