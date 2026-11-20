// 사이트 테마 관리 (메인 컬러 + 라이트/다크 모드)
//
// 로그인 전: 기본 남색 + 라이트 모드
// 로그인 후: 계정(user_metadata)에 저장된 설정을 따른다
//   - favorite_color     : 가입할 때 고른 좋아하는 색
//   - use_favorite_color : 좋아하는 색 적용 여부 (false일 때만 해제, 기본은 적용)
//   - theme_mode         : "light" | "dark"
//
// 사용법: <head>에서 이 파일을 동기로 불러오고(깜빡임 방지용 캐시 적용),
// 각 페이지에서 getSession() 결과가 나오면 updateTheme(session)을 호출한다.
(function () {
  var COLOR_KEY = "themeColor";
  var MODE_KEY = "themeMode";
  var HEX = /^#[0-9a-f]{6}$/i;
  var root = document.documentElement;

  function applyColor(color) {
    if (color) {
      var r = parseInt(color.slice(1, 3), 16);
      var g = parseInt(color.slice(3, 5), 16);
      var b = parseInt(color.slice(5, 7), 16);
      // 밝은 색이면 메인 컬러 위의 글자를 어둡게 해서 읽히게 한다
      var brightness = 0.299 * r + 0.587 * g + 0.114 * b;
      root.style.setProperty("--blue-700", color);
      root.style.setProperty("--on-main", brightness > 160 ? "#111827" : "#ffffff");
    } else {
      root.style.removeProperty("--blue-700");
      root.style.removeProperty("--on-main");
    }
  }

  function applyMode(mode) {
    if (mode === "dark") root.setAttribute("data-mode", "dark");
    else root.removeAttribute("data-mode");
  }

  function save(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch (e) { /* 저장소를 못 써도 테마 적용은 계속 */ }
  }

  // 세션에 맞춰 테마를 적용한다. 세션이 없으면(로그아웃) 기본값으로 되돌린다.
  window.updateTheme = function (session) {
    var meta = (session && session.user && session.user.user_metadata) || null;

    var color = null;
    var mode = null;
    if (meta) {
      var fav = meta.favorite_color;
      if (meta.use_favorite_color !== false && typeof fav === "string" && HEX.test(fav)) {
        color = fav;
      }
      if (meta.theme_mode === "dark") mode = "dark";
    }

    applyColor(color);
    applyMode(mode);
    save(COLOR_KEY, color);
    save(MODE_KEY, mode);
  };

  // 페이지가 그려지기 전에 마지막으로 쓴 설정을 먼저 적용 (확인 전 깜빡임 방지)
  try {
    var cachedColor = localStorage.getItem(COLOR_KEY);
    if (cachedColor && HEX.test(cachedColor)) applyColor(cachedColor);
    if (localStorage.getItem(MODE_KEY) === "dark") applyMode("dark");
  } catch (e) { /* 무시 */ }
})();
