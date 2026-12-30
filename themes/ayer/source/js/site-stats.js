(function () {
  var CACHE_KEY = "yida-busuanzi-stats";
  var IDS = {
    site_uv: "busuanzi_value_site_uv",
    page_pv: "busuanzi_value_page_pv"
  };

  function $(id) {
    return document.getElementById(id);
  }

  function setStatus(text) {
    var status = $("site-stats-status");
    if (status) status.textContent = text || "";
  }

  function showCounts(data) {
    if (!data) return false;
    var uv = Number(data.site_uv);
    var pv = Number(data.page_pv);
    if (!isFinite(uv) || !isFinite(pv) || uv < 0 || pv < 0) return false;
    var uvEl = $(IDS.site_uv);
    var pvEl = $(IDS.page_pv);
    if (uvEl) uvEl.textContent = String(uv);
    if (pvEl) pvEl.textContent = String(pv);
    setStatus("");
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        site_uv: uv,
        page_pv: pv,
        host: location.hostname,
        path: location.pathname,
        t: Date.now()
      }));
    } catch (e) {}
    return true;
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || data.host !== location.hostname || data.path !== location.pathname) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function requestJson(url) {
    return fetch(url, { method: "GET", cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (payload) {
      var data = payload && payload.data ? payload.data : payload;
      if (!data || data.site_uv == null || data.page_pv == null) throw new Error("empty");
      return data;
    });
  }

  function requestProxy() {
    var page = encodeURIComponent(location.href);
    return requestJson("/api/site-stats?url=" + page).catch(function () {
      if (location.hostname === "jiangyida.top" || location.hostname === "www.jiangyida.top") {
        throw new Error("main proxy failed");
      }
      return requestJson("https://jiangyida.top/api/site-stats?url=" + page);
    });
  }

  function requestBusuanziJsonp() {
    return new Promise(function (resolve, reject) {
      var callback = "BusuanziCallback_" + Math.floor(Math.random() * 1e9);
      var script = document.createElement("script");
      var timer = setTimeout(function () {
        cleanup();
        reject(new Error("jsonp timeout"));
      }, 7000);

      function cleanup() {
        clearTimeout(timer);
        try { delete window[callback]; } catch (e) { window[callback] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[callback] = function (data) {
        cleanup();
        resolve(data);
      };
      script.async = true;
      script.src = "https://busuanzi.ibruce.info/busuanzi?jsonpCallback=" + callback;
      script.onerror = function () {
        cleanup();
        reject(new Error("jsonp failed"));
      };
      document.head.appendChild(script);
    });
  }

  function loadCounts() {
    return requestProxy().catch(function () {
      return requestBusuanziJsonp();
    });
  }

  loadCounts()
    .catch(function () {
      return loadCounts();
    })
    .then(function (data) {
      if (!showCounts(data)) throw new Error("empty");
    })
    .catch(function () {
      showCounts(readCache());
    });
})();
