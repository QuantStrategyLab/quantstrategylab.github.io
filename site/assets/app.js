/* QuantStrategyLab landing page: theme switch and the risk-level figure. */
(function () {
  "use strict";

  var STORAGE_THEME = "qsl-theme";
  var root = document.documentElement;

  var themeButton = document.querySelector(".js-theme");
  function labelTheme() {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    themeButton.setAttribute("aria-label", "Use " + next + " colours");
  }
  labelTheme();
  themeButton.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(STORAGE_THEME, next); } catch (error) { /* storage may be unavailable */ }
    labelTheme();
  });

  /* The page ships with the Balanced split; the control only redraws it. */
  var SLOT_SHARES = [0.7, 0.3];
  var tiers = document.querySelector(".js-tiers");
  var segments = document.querySelector(".js-bar").children;
  var figure = document.querySelector(".scale");
  var budget = document.querySelector(".js-budget");
  var status = document.querySelector(".js-status");

  function percent(value) {
    return String(Math.round(value * 10) / 10) + "%";
  }

  function draw(input, announce) {
    var invested = Number(input.value);
    var limit = input.getAttribute("data-budget");
    var shares = [invested * SLOT_SHARES[0], invested * SLOT_SHARES[1], 100 - invested];
    shares.forEach(function (share, index) {
      segments[index].style.setProperty("--v", share);
      segments[index].classList.toggle("empty", share === 0);
      segments[index].firstElementChild.textContent = percent(share);
    });
    budget.style.setProperty("--v", limit);
    Array.prototype.forEach.call(budget.children, function (item) {
      item.classList.toggle("on", item.style.getPropertyValue("--v").trim() === limit);
    });
    if (announce) {
      status.textContent = "Slot A " + percent(shares[0]) + ", slot B " + percent(shares[1]) +
        ", short-term Treasuries " + percent(shares[2]) + ". Drawdown budget " + limit + "%.";
    }
  }

  var settle = 0;
  tiers.addEventListener("change", function (event) {
    figure.classList.add("redraw");
    window.clearTimeout(settle);
    settle = window.setTimeout(function () { figure.classList.remove("redraw"); }, 500);
    draw(event.target, true);
  });
  /* A restored form can come back with another level selected. */
  draw(tiers.querySelector("input:checked"), false);
})();
