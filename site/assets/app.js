/* QuantStrategyLab organisation landing — locale/theme controller and mobile menu. */
(function () {
  "use strict";

  var DICT = window.QSL_I18N || {};
  var LOCALES = Object.keys(DICT);
  var STORAGE_LANG = "qsl-lang";
  var STORAGE_THEME = "qsl-theme";
  var root = document.documentElement;

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
  function writeStorage(key, value) {
    try { localStorage.setItem(key, value); } catch (error) { /* storage may be unavailable */ }
  }
  function queryValue(key) {
    try { return new URLSearchParams(window.location.search).get(key); } catch (error) { return null; }
  }
  function supportedLocale(value) {
    return value && LOCALES.indexOf(value) !== -1 ? value : null;
  }
  function preferredTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  var browserLocale = String(navigator.language || "en").toLowerCase().indexOf("zh") === 0 ? "zh-CN" : "en";
  var lang = supportedLocale(queryValue("lang")) || supportedLocale(readStorage(STORAGE_LANG)) || browserLocale;

  var queryTheme = queryValue("theme");
  var storedTheme = readStorage(STORAGE_THEME);
  var theme = queryTheme === "dark" || queryTheme === "light"
    ? queryTheme
    : (storedTheme === "dark" || storedTheme === "light" ? storedTheme : preferredTheme());

  var langButton = document.querySelector(".js-lang");
  var themeButton = document.querySelector(".js-theme");
  var menuButton = document.querySelector(".js-menu");
  var nav = document.getElementById("primary-nav");
  var description = document.querySelector('meta[name="description"]');

  function text(key) {
    var table = DICT[lang] || {};
    return typeof table[key] === "string" ? table[key] : "";
  }

  /* The architecture strata: each row shows one layer, the panel repeats the
     selected layer in full. Default is Layer 1, the fixed four slots. */
  var layerButtons = document.querySelectorAll(".st");
  var detailLine = document.getElementById("detail-ln");
  var detailTitle = document.getElementById("detail-title");
  var detailCopy = document.getElementById("detail-copy");
  var detailList = document.getElementById("detail-list");
  var activeLayer = "1";
  var LAYER_CONTENT = {
    "0": { title: "l0", copy: "l0p", items: ["d0_1", "d0_2"] },
    "1": { title: "l1", copy: "l1p", items: ["d1_1", "d1_2", "d1_3"] },
    "2": { title: "l2", copy: "l2p", items: ["d2_1", "d2_2"] },
    "3": { title: "l3", copy: "l3p", items: ["d3_1", "d3_2", "d3_3"] }
  };

  function renderLayer() {
    var content = LAYER_CONTENT[activeLayer];
    if (!content) return;
    if (detailLine) detailLine.textContent = "Layer " + activeLayer;
    if (detailTitle) detailTitle.textContent = text(content.title);
    if (detailCopy) detailCopy.textContent = text(content.copy);
    if (detailList) {
      while (detailList.firstChild) detailList.removeChild(detailList.firstChild);
      content.items.forEach(function (key) {
        var item = document.createElement("li");
        item.textContent = text(key);
        detailList.appendChild(item);
      });
    }
    layerButtons.forEach(function (button) {
      var selected = button.getAttribute("data-layer") === activeLayer;
      button.setAttribute("aria-pressed", selected ? "true" : "false");
      if (selected) button.classList.add("on");
      else button.classList.remove("on");
    });
  }

  layerButtons.forEach(function (button, index) {
    button.addEventListener("click", function () {
      activeLayer = button.getAttribute("data-layer");
      renderLayer();
    });
    button.addEventListener("keydown", function (event) {
      var nextIndex = -1;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        nextIndex = (index + 1) % layerButtons.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        nextIndex = (index - 1 + layerButtons.length) % layerButtons.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = layerButtons.length - 1;
      }
      if (nextIndex === -1) return;
      event.preventDefault();
      var target = layerButtons[nextIndex];
      activeLayer = target.getAttribute("data-layer");
      renderLayer();
      target.focus();
    });
  });

  function setMenuOpen(open) {
    if (!menuButton || !nav) return;
    nav.setAttribute("data-open", open ? "true" : "false");
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    menuButton.setAttribute("aria-label", open ? text("menu_close") : text("menu"));
  }

  function apply() {
    root.lang = lang;
    root.setAttribute("data-theme", theme);
    document.title = text("doc_title") || "QuantStrategyLab";

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      var value = text(element.getAttribute("data-i18n"));
      if (value) element.textContent = value;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (element) {
      var value = text(element.getAttribute("data-i18n-html"));
      if (value) element.innerHTML = value;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (element) {
      var value = text(element.getAttribute("data-i18n-aria"));
      if (value) element.setAttribute("aria-label", value);
    });

    if (description) description.setAttribute("content", text("meta_description"));

    if (langButton) {
      langButton.textContent = lang === "zh-CN" ? "EN" : "中文";
      langButton.lang = lang === "zh-CN" ? "en" : "zh-CN";
      langButton.setAttribute("aria-label", text("lang_switch") + ": " + langButton.textContent);
    }
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      themeButton.setAttribute("aria-label", theme === "dark" ? text("theme_to_light") : text("theme_to_dark"));
    }
    if (menuButton) {
      setMenuOpen(menuButton.getAttribute("aria-expanded") === "true");
    }
    renderLayer();
  }

  if (langButton) {
    langButton.addEventListener("click", function () {
      lang = lang === "zh-CN" ? "en" : "zh-CN";
      writeStorage(STORAGE_LANG, lang);
      apply();
    });
  }

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      theme = theme === "dark" ? "light" : "dark";
      writeStorage(STORAGE_THEME, theme);
      apply();
    });
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenuOpen(false); });
    });
  }

  /* Notes are available on hover (CSS), keyboard focus (CSS + button state)
     and touch (a click toggles the panel). */
  var tipButtons = document.querySelectorAll(".tip-btn");

  function tipPanel(button) {
    var id = button.getAttribute("aria-controls");
    return id ? document.getElementById(id) : null;
  }

  function setTip(button, panel, open) {
    button.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) panel.setAttribute("data-open", open ? "true" : "false");
    if (open) {
      button.removeAttribute("data-dismissed");
    } else {
      button.setAttribute("data-dismissed", "true");
    }
  }

  function closeTips(except) {
    tipButtons.forEach(function (button) {
      if (button === except) return;
      var panel = tipPanel(button);
      if (button.getAttribute("aria-expanded") === "true") setTip(button, panel, false);
      else if (panel) panel.setAttribute("data-open", "false");
    });
  }

  tipButtons.forEach(function (button) {
    var panel = tipPanel(button);
    if (!panel) return;
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") === "true";
      closeTips(button);
      setTip(button, panel, !open);
    });
    button.addEventListener("focus", function () {
      button.removeAttribute("data-dismissed");
      var focusVisible = false;
      try { focusVisible = !!(button.matches && button.matches(":focus-visible")); } catch (error) { focusVisible = false; }
      if (focusVisible) setTip(button, panel, true);
    });
    button.addEventListener("blur", function () {
      if (button.getAttribute("aria-expanded") === "true") setTip(button, panel, false);
    });
  });

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (target && target.closest && target.closest(".tip-wrap")) return;
    closeTips(null);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeTips(null);
    var active = document.activeElement;
    if (active && active.classList && active.classList.contains("tip-btn")) {
      setTip(active, tipPanel(active), false);
    }
    if (menuButton && menuButton.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  if (nav && typeof IntersectionObserver === "function") {
    var sectionLinks = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      if (id) sectionLinks[id] = link;
    });
    var setCurrentSection = function (id) {
      Object.keys(sectionLinks).forEach(function (key) {
        if (key === id) sectionLinks[key].setAttribute("aria-current", "location");
        else sectionLinks[key].removeAttribute("aria-current");
      });
    };
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; });
      if (!visible.length) return;
      visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      setCurrentSection(visible[0].target.id);
    }, { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.4] });
    Object.keys(sectionLinks).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  apply();
})();
