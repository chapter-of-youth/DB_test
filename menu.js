// 상단 햄버거 메뉴 열고 닫기 (여러 화면에서 함께 쓰는 공통 스크립트)
//
// 버튼(.menu-btn)을 누르면 목록(.menu-panel)이 열리고,
// 다시 누르거나, 바깥을 누르거나, Esc를 누르면 닫힌다.
//
// 로그인한 사람에게만 목록에 "할 일", "가계부", "이미지 읽기", "내 스케줄" 링크를 추가한다. 화면의 supabaseClient를 함께 쓴다.
(() => {
  function setOpen(open) {
    const button = document.querySelector(".menu-btn");
    const panel = document.querySelector(".menu-panel");
    if (!button || !panel) return;
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }

  function isOpen() {
    const panel = document.querySelector(".menu-panel");
    return !!panel && !panel.hidden;
  }

  // 로그인한 사람에게만 보이는 링크. 로그인하지 않았으면 아예 만들지 않는다
  const MEMBER_LINKS = [
    ["todo.html", "할 일", "menu.todo"],
    ["budget.html", "가계부", "menu.budget"],
    ["img_reading.html", "이미지 읽기", "menu.imgReading"],
    ["schedule.html", "내 스케줄", "menu.schedule"]
  ];

  document.addEventListener("DOMContentLoaded", async () => {
    const panel = document.querySelector(".menu-panel");
    if (!panel) return;
    // 모두에게 보이는 "갤러리" 링크 (이미 있으면 만들지 않는다)
    if (!panel.querySelector('a[href="gallery.html"]')) {
      const gallery = document.createElement("a");
      gallery.href = "gallery.html";
      gallery.textContent = "갤러리";
      gallery.dataset.i18n = "menu.gallery";
      const chat = panel.querySelector('a[href="chat.html"]');
      if (chat) chat.before(gallery);
      else panel.append(gallery);
    }
    // 모두에게 보이는 "셔틀버스" 링크 (이미 있으면 만들지 않는다)
    if (!panel.querySelector('a[href="shuttle.html"]')) {
      const shuttle = document.createElement("a");
      shuttle.href = "shuttle.html";
      shuttle.textContent = "셔틀버스";
      shuttle.dataset.i18n = "menu.shuttle";
      const chat = panel.querySelector('a[href="chat.html"]');
      if (chat) chat.before(shuttle);
      else panel.append(shuttle);
    }
    if (window.applyI18n) applyI18n(); // i18n.js가 있으면 새로 만든 링크도 고른 언어로
    if (typeof supabaseClient === "undefined") return;
    try {
      const { data } = await supabaseClient.auth.getSession();
      if (!data || !data.session) return;
      const links = MEMBER_LINKS.map(([href, text, key]) => {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = text;
        link.dataset.i18n = key;
        return link;
      });
      // "투표" 아래에 둔다 (관리자 메뉴보다 위)
      const vote = panel.querySelector('a[href="vote.html"]');
      if (vote) vote.after(...links);
      else panel.append(...links);
      if (window.applyI18n) applyI18n();
    } catch (err) {
      console.warn("회원 메뉴 표시 실패:", err.message);
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target.closest(".menu-btn")) setOpen(!isOpen());
    else if (e.target.closest(".menu-panel a")) setOpen(false); // 같은 화면 안(#...)으로 이동할 때도 메뉴를 닫는다
    else if (!e.target.closest(".menu-panel")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    document.querySelector(".menu-btn").focus();
  });

  // "뒤로 가기"로 돌아왔을 때 메뉴가 열린 채로 남지 않게 한다
  window.addEventListener("pageshow", () => setOpen(false));
})();
