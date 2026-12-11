// 관리자 확인 (여러 화면에서 함께 쓰는 공통 함수)
//
// admins 테이블(컬럼: user_id)에 로그인한 사람의 줄이 있으면 관리자다.
// 이 테이블은 로그인한 사람이 자기 줄만 읽을 수 있으므로, 1줄이면 관리자, 0줄이면 아니다.
//
// 사용법: supabase 클라이언트를 만든 화면에서
//   const admin = await isAdmin(supabaseClient, session.user.id);
// 비로그인이거나 조회에 실패하면 false를 돌려준다.
// (화면 표시용이다. 실제 수정·삭제 허용 여부는 데이터베이스 정책이 결정한다)
//
// 이 파일을 불러온 화면에 상단 메뉴(.site-nav)가 있으면, 관리자에게만 "문의 관리", "상담 관리", "자료 관리", "회원 명단", "출석" 메뉴를 추가한다.
// 화면의 supabaseClient를 함께 쓴다.
document.addEventListener("DOMContentLoaded", async () => {
  const nav = document.querySelector(".site-nav");
  if (!nav || typeof supabaseClient === "undefined") return;
  try {
    const { data } = await supabaseClient.auth.getSession();
    const session = data && data.session;
    if (!session || !(await isAdmin(supabaseClient, session.user.id))) return;
    // 관리자가 아니면 링크를 아예 만들지 않는다
    const panel = nav.querySelector(".menu-panel") || nav; // 햄버거 메뉴 안에 넣는다
    [
      ["admin-inquiries.html", t("common.inquiryAdmin")],
      ["admin-bookings.html", t("common.bookingAdmin")],
      ["admin-materials.html", t("common.resourceAdmin")],
      ["admin-members.html", t("common.memberList")],
      ["attendance.html", t("common.attendance")]
    ].forEach(([href, text]) => {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = text;
      panel.appendChild(link);
    });
  } catch (err) {
    console.warn("관리자 메뉴 표시 실패:", err.message);
  }
});

async function isAdmin(client, userId) {
  if (!userId) return false;
  try {
    const { data, error } = await client
      .from("admins")
      .select("user_id")
      .eq("user_id", userId)
      .limit(1);
    if (error) {
      console.warn("관리자 확인 실패:", error.message);
      return false;
    }
    return !!data && data.length === 1;
  } catch (err) {
    console.warn("관리자 확인 실패:", err.message);
    return false;
  }
}
