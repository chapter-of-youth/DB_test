// 한국어 / 영어 전환 (여러 화면에서 함께 쓰는 공통 스크립트)
//
// 바꿀 글자가 있는 태그에 data-i18n="키"를 붙이면, 고른 언어의 사전 글자로 바뀐다.
// "KO | EN" 버튼(.lang-btn)을 누르면 언어가 바뀌고, 고른 언어는 localStorage의 'lang'에 저장된다.
// 처음에는 한국어. 동적으로 만든 태그는 만든 뒤에 applyI18n()을 불러주면 된다.
(() => {
  const DICT = {
    ko: {
      "page.title": "DB 테스트",
      "nav.mypage": "마이페이지",
      "nav.login": "로그인",
      "nav.logout": "로그아웃",
      "menu.notice": "공지사항",
      "menu.qna": "Q&A",
      "menu.review": "리뷰",
      "menu.booking": "상담 신청",
      "menu.materials": "자료실",
      "menu.vote": "투표",
      "menu.todo": "할 일",
      "menu.budget": "가계부",
      "menu.imgReading": "이미지 읽기",
      "menu.schedule": "내 스케줄",
      "menu.gallery": "갤러리",
      "menu.shuttle": "셔틀버스",
      "menu.chat": "채팅",
      "menu.contact": "Contact",
      "hero.title": "DB 테스트",
      "hero.lead": "Supabase 연결 테스트 페이지입니다.",
      "hero.ctaNotice": "공지사항 보러가기",
      "hero.ctaBoard": "자유게시판 보러가기",
      "hero.ctaInquiry": "문의하기",
      "banner.birthday": "생일 축하합니다!!!",
      "section.recent": "최근 공지사항",
      "contact.title": "Contact",
      "contact.lead": "작업 문의는 아래 양식으로 보내주세요.",
      "contact.name": "이름",
      "contact.email": "이메일",
      "contact.message": "메시지",
      "contact.send": "보내기",
      "contact.sending": "보내는 중...",
      "contact.chars": "{n} / 1000자",
      "contact.errName": "이름을 입력해주세요",
      "contact.errEmail": "이메일을 입력해주세요",
      "contact.errEmailFormat": "이메일 형식이 올바르지 않아요",
      "contact.errMessage": "메시지를 입력해주세요",
      "contact.ok": "메시지를 보냈습니다. 확인 후 답장드릴게요",
      "contact.fail": "보내지 못했어요: ",
      "contact.unknown": "알 수 없는 오류"
    },
    en: {
      "page.title": "DB Test",
      "nav.mypage": "My Page",
      "nav.login": "Log in",
      "nav.logout": "Log out",
      "menu.notice": "Notices",
      "menu.qna": "Q&A",
      "menu.review": "Reviews",
      "menu.booking": "Book a Consultation",
      "menu.materials": "Resources",
      "menu.vote": "Polls",
      "menu.todo": "To-do",
      "menu.budget": "Budget",
      "menu.imgReading": "Image Reader",
      "menu.schedule": "My Schedule",
      "menu.gallery": "Gallery",
      "menu.shuttle": "Shuttle Bus",
      "menu.chat": "Chat",
      "menu.contact": "Contact",
      "hero.title": "DB Test",
      "hero.lead": "This is a Supabase connection test page.",
      "hero.ctaNotice": "View Notices",
      "hero.ctaBoard": "View Free Board",
      "hero.ctaInquiry": "Send an Inquiry",
      "banner.birthday": "Happy Birthday!!!",
      "section.recent": "Recent Notices",
      "contact.title": "Contact",
      "contact.lead": "Send your project inquiries using the form below.",
      "contact.name": "Name",
      "contact.email": "Email",
      "contact.message": "Message",
      "contact.send": "Send",
      "contact.sending": "Sending...",
      "contact.chars": "{n} / 1000 chars",
      "contact.errName": "Please enter your name",
      "contact.errEmail": "Please enter your email",
      "contact.errEmailFormat": "The email format is not valid",
      "contact.errMessage": "Please enter a message",
      "contact.ok": "Your message has been sent. I'll get back to you soon",
      "contact.fail": "Could not send: ",
      "contact.unknown": "Unknown error"
    }
  };

  function savedLang() {
    try {
      return localStorage.getItem("lang") === "en" ? "en" : "ko";
    } catch (err) {
      return "ko"; // 저장소를 못 쓰면 한국어
    }
  }

  let lang = savedLang();
  document.documentElement.lang = lang;

  // 키에 맞는 글자 (없으면 한국어, 그것도 없으면 키 그대로)
  window.t = (key, vars) => {
    let text = (DICT[lang] && DICT[lang][key]) || DICT.ko[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { text = text.replace("{" + k + "}", vars[k]); });
    return text;
  };
  window.getLang = () => lang;

  // data-i18n이 붙은 글자를 모두 지금 언어로 바꾼다
  window.applyI18n = () => {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = window.t(el.dataset.i18n);
    });
    document.querySelectorAll(".lang-btn [data-lang]").forEach((el) => {
      el.classList.toggle("active", el.dataset.lang === lang);
    });
  };

  function setLang(next) {
    lang = next;
    try { localStorage.setItem("lang", lang); } catch (err) { /* 저장 실패해도 이번 화면은 바뀐다 */ }
    window.applyI18n();
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  document.addEventListener("DOMContentLoaded", window.applyI18n);
  document.addEventListener("click", (e) => {
    if (e.target.closest(".lang-btn")) setLang(lang === "ko" ? "en" : "ko");
  });
  // 다른 탭에서 언어를 바꾸면 이 탭도 따라간다
  window.addEventListener("storage", (e) => {
    if (e.key === "lang") { lang = savedLang(); window.applyI18n(); document.dispatchEvent(new CustomEvent("langchange", { detail: lang })); }
  });
})();
