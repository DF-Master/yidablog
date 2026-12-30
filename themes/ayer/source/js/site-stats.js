(function () {
  var CACHE_KEY = "yida-site-stats";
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
    if (!isFinite(uv) || !isFinite(pv)) return false;
    var uvEl = $(IDS.site_uv);
    var pvEl = $(IDS.page_pv);
    if (uvEl) uvEl.textContent = String(uv);
    if (pvEl) pvEl.textContent = String(pv);
    setStatus("");
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ site_uv: uv, page_pv: pv, t: Date.now() }));
    } catch (e) {}
    return true;
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function normalize(payload) {
    if (!payload) return null;
    var data = payload.data && typeof payload.data === "object" ? payload.data : payload;
    if (data.site_uv == null && data.page_pv == null) return null;
    return data;
  }

  function request(url, body) {
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) controller.abort();
    }, 6000);
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).catch(function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function visitorFlag() {
    var key = "yida-site-uv";
    try {
      if (localStorage.getItem(key) === "1") return false;
      localStorage.setItem(key, "1");
      return true;
    } catch (e) {
      return true;
    }
  }

  var payload = {
    url: window.location.href,
    isNewUv: visitorFlag()
  };

  setStatus("读取中");

  request("/api/site-stats", payload)
    .catch(function () {
      return request("https://events.vercount.one/api/v2/log", payload);
    })
    .then(function (json) {
      if (!showCounts(normalize(json))) throw new Error("empty");
    })
    .catch(function () {
      if (!showCounts(readCache())) {
        var uvEl = $(IDS.site_uv);
        var pvEl = $(IDS.page_pv);
        if (uvEl) uvEl.textContent = "—";
        if (pvEl) pvEl.textContent = "—";
        setStatus("暂不可用");
      } else {
        setStatus("上次记录");
      }
    });
})();
