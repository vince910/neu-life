/**
 * Progressive-enhancement embed mode for NEU LIFE standalone site.
 * Activates ONLY when URL query contains ?embed=1 (e.g. embedded on WordPress /services/).
 * Standalone URL (https://vince910.github.io/neu-life/) remains 100% untouched.
 */
(function () {
  var params = new URLSearchParams(window.location.search);
  if (params.get("embed") !== "1") return;

  var EMBED_ID = "neu-life";
  var ALLOWED_PARENT_ORIGINS = /^https:\/\/(1311577\.us8\.myftpupload\.com|(www\.)?neu\.com\.hk)$/;
  var LOCAL_DEV_ORIGIN = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;

  function isAllowedOrigin(origin) {
    return ALLOWED_PARENT_ORIGINS.test(origin) || LOCAL_DEV_ORIGIN.test(origin);
  }

  document.documentElement.classList.add("is-embed");

  var parentViewportTop = 0;
  var parentViewportHeight = Math.max(600, window.innerHeight || 800);
  var lastSentHeight = 0;
  var rafPending = false;

  function applyViewportVars() {
    var docH = getContentHeight();
    var dialogs = document.querySelectorAll("dialog.neu-dialog[open]");
    dialogs.forEach(function (dlg) {
      var rect = dlg.getBoundingClientRect();
      var modalH = Math.min(rect.height || 520, Math.max(360, parentViewportHeight - 40));
      var idealTop = parentViewportTop + Math.max(16, (parentViewportHeight - modalH) / 2);
      var clampedTop = Math.max(16, Math.min(Math.max(16, docH - modalH - 20), idealTop));
      dlg.style.setProperty("--embed-modal-top", Math.round(clampedTop) + "px");
    });
    document.documentElement.style.setProperty("--embed-viewport-h", Math.round(parentViewportHeight) + "px");
    var toastTop = Math.max(24, Math.min(Math.max(24, docH - 80), parentViewportTop + parentViewportHeight - 96));
    document.documentElement.style.setProperty("--embed-toast-top", Math.round(toastTop) + "px");
    var panelTop = Math.max(56, Math.min(Math.max(56, docH - 540), parentViewportTop + 18));
    document.documentElement.style.setProperty("--embed-panel-top", Math.round(panelTop) + "px");
  }

  function getContentHeight() {
    var footer = document.querySelector("footer.site-footer");
    if (footer) {
      var bottom = footer.getBoundingClientRect().bottom + window.scrollY;
      return Math.max(600, Math.ceil(bottom));
    }
    return Math.max(600, Math.ceil(document.body.getBoundingClientRect().height));
  }

  function sendHeight(force) {
    if (window.parent === window) return;
    var h = getContentHeight();
    if (!force && Math.abs(h - lastSentHeight) < 2) return;
    lastSentHeight = h;
    window.parent.postMessage({ type: "neu-embed-height", id: EMBED_ID, height: h }, "*");
  }

  function scheduleHeight(force) {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () {
      rafPending = false;
      sendHeight(!!force);
    });
  }

  function requestParentViewport() {
    if (window.parent !== window) {
      window.parent.postMessage({ type: "neu-request-viewport", id: EMBED_ID }, "*");
    }
  }

  function buildEmbedToolbar() {
    var main = document.querySelector("main#top");
    if (!main || document.querySelector(".embed-toolbar")) return;

    var bar = document.createElement("div");
    bar.className = "embed-toolbar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Page controls");

    var inner = document.createElement("div");
    inner.className = "container embed-toolbar__inner";

    var meta = document.createElement("div");
    meta.className = "embed-toolbar__meta";
    meta.textContent = "LIFE 遠程情緒減壓專頁";

    var actions = document.createElement("div");
    actions.className = "embed-toolbar__actions";

    // Move existing lang-switch so all main.js listeners remain bound
    var langSwitch = document.querySelector(".nav-island .lang-switch");
    if (langSwitch) {
      actions.appendChild(langSwitch);
    }

    var qaBtn = document.createElement("button");
    qaBtn.type = "button";
    qaBtn.className = "embed-chip";
    qaBtn.innerHTML = '<span class="concierge-dot" aria-hidden="true"></span><span>24/7 線上問答</span>';
    qaBtn.addEventListener("click", function () {
      requestParentViewport();
      var launcher = document.getElementById("concierge-launcher");
      if (launcher) launcher.click();
      setTimeout(applyViewportVars, 30);
    });
    actions.appendChild(qaBtn);

    var openLink = document.createElement("a");
    openLink.className = "embed-chip embed-chip--ghost";
    openLink.href = "https://vince910.github.io/neu-life/";
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";
    openLink.textContent = "全螢幕開啟 ↗";
    actions.appendChild(openLink);

    inner.appendChild(meta);
    inner.appendChild(actions);
    bar.appendChild(inner);
    main.parentNode.insertBefore(bar, main);
  }

  function hardenExternalLinks() {
    document.querySelectorAll('a[href^="http"]').forEach(function (a) {
      if (!a.getAttribute("target")) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  function observeDialogsAndPanels() {
    document.querySelectorAll("dialog.neu-dialog").forEach(function (dlg) {
      var obs = new MutationObserver(function () {
        if (dlg.hasAttribute("open")) {
          requestParentViewport();
          applyViewportVars();
          setTimeout(applyViewportVars, 60);
        }
      });
      obs.observe(dlg, { attributes: true, attributeFilter: ["open"] });
    });

    var panel = document.getElementById("concierge-panel");
    if (panel) {
      var pObs = new MutationObserver(function () {
        if (!panel.hidden) {
          requestParentViewport();
          applyViewportVars();
          setTimeout(applyViewportVars, 40);
        }
      });
      pObs.observe(panel, { attributes: true, attributeFilter: ["hidden"] });
    }
  }

  function revealAll() {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  window.addEventListener("message", function (ev) {
    if (!ev.data || !isAllowedOrigin(ev.origin)) return;
    if (ev.data.type === "neu-parent-viewport") {
      if (typeof ev.data.top === "number" && isFinite(ev.data.top)) {
        parentViewportTop = Math.max(0, ev.data.top);
      }
      if (typeof ev.data.height === "number" && isFinite(ev.data.height) && ev.data.height > 200) {
        parentViewportHeight = ev.data.height;
      }
      applyViewportVars();
    }
  });

  function init() {
    buildEmbedToolbar();
    revealAll();
    hardenExternalLinks();
    observeDialogsAndPanels();
    applyViewportVars();
    sendHeight(true);
    requestParentViewport();

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        scheduleHeight(false);
      });
      ro.observe(document.body);
      var main = document.querySelector("main#top");
      if (main) ro.observe(main);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        scheduleHeight(true);
      });
    }

    document.addEventListener("click", function () {
      setTimeout(function () {
        scheduleHeight(true);
        applyViewportVars();
      }, 180);
      setTimeout(function () {
        scheduleHeight(true);
      }, 500);
    });

    window.addEventListener("resize", function () {
      scheduleHeight(true);
      requestParentViewport();
    });
    window.addEventListener("load", function () {
      scheduleHeight(true);
      requestParentViewport();
    });

    // Periodic safety sync during initial image/font loads
    [400, 1000, 2200].forEach(function (ms) {
      setTimeout(function () { scheduleHeight(true); }, ms);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
