(function () {
  var toggle = document.querySelector(".navbar-toggle");
  var sidebar = document.querySelector(".sidebar");
  var content = document.querySelector(".content");
  var searchWrap = document.querySelector(".search-form-wrap");
  var searchInput = document.querySelector(".local-search-input");

  function setNavOpen(open) {
    if (!toggle || !sidebar || !content) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
    document.body.classList.toggle("nav-open", open);
  }

  if (toggle) {
    toggle.setAttribute("aria-controls", "site-sidebar");
    setNavOpen(sidebar && sidebar.classList.contains("on") && window.innerWidth > 768);
    toggle.addEventListener("click", function () {
      window.setTimeout(function () {
        var open = window.innerWidth <= 768
          ? !(sidebar && sidebar.classList.contains("on"))
          : sidebar && sidebar.classList.contains("on");
        setNavOpen(open);
      }, 0);
    });
  }

  if (sidebar) sidebar.id = "site-sidebar";

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (searchWrap) searchWrap.classList.remove("on");
      if (window.innerWidth <= 768 && document.body.classList.contains("nav-open") && toggle) {
        toggle.click();
      }
    }
    if ((event.key === "/" || (event.key === "k" && (event.metaKey || event.ctrlKey))) && searchInput) {
      var tag = (event.target && event.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || event.target.isContentEditable) return;
      event.preventDefault();
      var searchBtn = document.querySelector(".nav-item-search");
      if (searchBtn) searchBtn.click();
    }
  });

  var darkBtn = document.getElementById("todark");
  function syncDarkButton() {
    if (!darkBtn) return;
    var on = document.body.classList.contains("darkmode");
    darkBtn.setAttribute("aria-pressed", on ? "true" : "false");
    darkBtn.setAttribute("aria-label", on ? "切换到亮色模式" : "切换到暗色模式");
  }

  if (darkBtn) {
    darkBtn.setAttribute("role", "button");
    darkBtn.setAttribute("tabindex", "0");
    syncDarkButton();
    darkBtn.addEventListener("click", function () {
      window.setTimeout(syncDarkButton, 0);
    });
    darkBtn.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        darkBtn.click();
      }
    });
  }

  var totop = document.getElementById("totop");
  if (totop) {
    totop.setAttribute("role", "button");
    totop.setAttribute("tabindex", "0");
    totop.setAttribute("aria-label", "回到顶部");
    totop.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        totop.click();
      }
    });
  }
})();
