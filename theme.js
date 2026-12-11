// 사이트 테마 관리 (라이트/다크 모드 + 메인 컬러)
//
// 라이트/다크 모드
//   - localStorage의 'theme'("light" | "dark")에 저장한다. 저장된 값이 없으면 라이트 모드.
//   - 다크 모드일 때 <html data-theme="dark">를 붙인다. 색은 style.css의 [data-theme="dark"]가 정한다.
//   - 메뉴(.site-nav) 오른쪽에 전환 아이콘 버튼(라이트일 때 달, 다크일 때 해)을 넣는다.
//
// 메인 컬러 (로그인한 사람의 계정 설정, user_metadata)
//   - favorite_color     : 가입할 때 고른 좋아하는 색
//   - use_favorite_color : 좋아하는 색 적용 여부 (false일 때만 해제, 기본은 적용)
//
// 사용법: <head>에서 이 파일을 동기로(async/defer 없이) 불러온다.
//   → 페이지가 그려지기 전에 모드가 적용되어 화면이 번쩍이지 않는다.
// 각 페이지에서 getSession() 결과가 나오면 updateTheme(session)을 호출한다 (메인 컬러 적용).
(function () {
  var THEME_KEY = "theme";
  var COLOR_KEY = "themeColor";
  var HEX = /^#[0-9a-f]{6}$/i;
  var root = document.documentElement;

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function save(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch (e) { /* 저장소를 못 써도 화면 적용은 계속 */ }
  }

  // ----- 라이트/다크 모드 -----
  function currentMode() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  // 아이콘 (글자색을 따라가도록 currentColor로 그린다)
  var SVG_START = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var MOON_ICON = SVG_START + '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN_ICON = SVG_START + '<circle cx="12" cy="12" r="4"/>' +
    '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function updateButtons() {
    var dark = currentMode() === "dark";
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      // 누르면 바뀔 모드를 아이콘으로 보여준다 (라이트일 때 달, 다크일 때 해)
      var label = dark ? t("common.lightMode") : t("common.darkMode");
      buttons[i].innerHTML = dark ? SUN_ICON : MOON_ICON;
      buttons[i].setAttribute("aria-label", t("theme.switchTo", { label })); // 화면 읽기 프로그램용
      buttons[i].title = label; // 마우스를 올리면 보이는 안내
    }
  }

  function applyMode(mode) {
    if (mode === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    updateButtons();
  }

  window.getThemeMode = currentMode;

  // 모드를 바꾸고 저장한다. 같은 화면의 다른 부분(마이페이지 설정 등)에 "themechange"로 알린다
  window.setThemeMode = function (mode) {
    mode = mode === "dark" ? "dark" : "light";
    applyMode(mode);
    save(THEME_KEY, mode);
    document.dispatchEvent(new CustomEvent("themechange", { detail: { mode: mode } }));
  };

  // ----- 메인 컬러 -----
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

  // 세션에 맞춰 메인 컬러를 적용한다. 세션이 없으면(로그아웃) 기본 남색으로 되돌린다.
  // (라이트/다크 모드는 계정이 아니라 이 브라우저의 'theme' 값을 따르므로 여기서 바꾸지 않는다)
  window.updateTheme = function (session) {
    var meta = (session && session.user && session.user.user_metadata) || null;
    var color = null;
    if (meta) {
      var fav = meta.favorite_color;
      if (meta.use_favorite_color !== false && typeof fav === "string" && HEX.test(fav)) {
        color = fav;
      }
    }
    applyColor(color);
    save(COLOR_KEY, color);
  };

  // ----- 페이지가 그려지기 전에 바로 적용 (번쩍임 방지) -----
  applyMode(read(THEME_KEY) === "dark" ? "dark" : "light");
  var cachedColor = read(COLOR_KEY);
  if (cachedColor && HEX.test(cachedColor)) applyColor(cachedColor);
  save("themeMode", null); // 예전 방식(계정 설정)의 임시 저장 값은 더 이상 쓰지 않는다

  // ----- 메뉴 오른쪽에 전환 버튼 넣기 -----
  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".site-nav");
    if (!nav || nav.querySelector(".theme-toggle")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.addEventListener("click", function () {
      window.setThemeMode(currentMode() === "dark" ? "light" : "dark");
    });
    nav.appendChild(button);
    updateButtons();
  });

  // 다른 탭에서 모드를 바꾸면 이 탭도 따라 바꾼다
  window.addEventListener("storage", function (e) {
    if (e.key !== THEME_KEY) return;
    applyMode(e.newValue === "dark" ? "dark" : "light");
    document.dispatchEvent(new CustomEvent("themechange", { detail: { mode: currentMode() } }));
  });
})();
