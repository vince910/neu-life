/**
 * NEU Nirvana Elements × Vince Chan — v2.0 Interactive Logic
 * Handles:
 * - Trilingual switcher (zh-HK / zh-CN / en)
 * - Midnight-Blue OLED Report interactive mobile tabs + 40-60 Chakra bars
 * - Transparent Scheme B pricing cards -> Dual-Track Checkout Modal or Consultation Modal
 * - Native <dialog closedby="any"> modals + Safari light-dismiss fallback (Modern Web Guidance)
 * - Pre-payment mandatory consent gate + Stripe Payment Links + HK FPS 0%-fee flow
 * - Post-payment return confirmation banner (?paid=1)
 * - 24/7 Zero-Ban Floating Q&A Concierge widget
 */
(() => {
  const cfg = window.NEU_SITE_CONFIG || {};
  const payCfg = cfg.payment || {};
  const dict = window.NEU_I18N || {};

  const SELF_CHECKOUT_IDS = ["trial-7d", "single-session"];

  const state = {
    lang: "zh-HK",
    selectedTopicKey: "default",
    selectedCheckoutPlanId: "trial-7d",
    selectedPayTrack: "fps",
    selectedOledTab: 0,
    conciergeOpen: false
  };

  function resolveInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get("lang");
    if (qLang && dict[qLang]) return qLang;
    try {
      const saved = localStorage.getItem("neu_site_lang");
      if (saved && dict[saved]) return saved;
    } catch (_) {}
    return dict[cfg.defaultLang] ? cfg.defaultLang : "zh-HK";
  }

  function getT() {
    return dict[state.lang] || dict["zh-HK"];
  }

  function cleanWaNumber() {
    return (cfg.whatsappNumber || "85263199314").replace(/\D/g, "");
  }

  function buildWhatsAppUrlWithText(text) {
    return `https://wa.me/${cleanWaNumber()}?text=${encodeURIComponent(text)}`;
  }

  function getProgramById(id) {
    const t = getT();
    return (t.programs || []).find((p) => p.id === id) || (t.programs || [])[0];
  }

  function getActiveTopicLabel() {
    const t = getT();
    if (state.selectedTopicKey === "default") return t.bookDefaultTopic;
    const found = (t.programs || []).find((p) => p.id === state.selectedTopicKey);
    return found ? found.prefillTopic : t.bookDefaultTopic;
  }

  function buildGreeting() {
    const t = getT();
    return t.greetingTemplate.replace("{topic}", getActiveTopicLabel());
  }

  function applyPortrait() {
    const variant = ["a", "b", "c"].includes(cfg.portraitVariant) ? cfg.portraitVariant : "a";
    const img = document.getElementById("vince-portrait-img");
    if (img) img.src = `assets/images/vince-portrait-${variant}.jpg`;
  }

  function updateBookingLinksAndPreviews() {
    const greeting = buildGreeting();
    const waUrl = buildWhatsAppUrlWithText(greeting);

    document.querySelectorAll("[data-wa-direct]").forEach((el) => {
      el.setAttribute("href", waUrl);
    });

    document.querySelectorAll("[data-greeting-preview]").forEach((el) => {
      el.textContent = greeting;
    });

    document.querySelectorAll("[data-topic-pill]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-topic-pill") === state.selectedTopicKey));
    });
  }

  function renderCredentials(t) {
    const list = document.getElementById("about-cred-list");
    if (!list) return;
    list.innerHTML = "";
    (t.aboutCredList || []).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });
  }

  function renderOledChakraBars(t) {
    const holder = document.getElementById("oled-chakra-bars");
    if (!holder) return;
    holder.innerHTML = "";

    (t.reportCard2Rows || []).forEach((row) => {
      const wrap = document.createElement("div");
      wrap.className = "oled-bar-row";

      const tone = row.val >= 65 ? "high" : row.val <= 30 ? "low" : "mid";
      wrap.innerHTML = `
        <span class="oled-bar-row__name">${row.name}</span>
        <span class="oled-bar-track" aria-hidden="true">
          <span class="oled-bar-window"></span>
          <span class="oled-bar-fill oled-bar-fill--${tone}" style="width:${Math.min(100, Math.max(8, row.val))}%"></span>
        </span>
        <span class="oled-bar-row__val">${row.val}</span>
      `;
      holder.appendChild(wrap);
    });
  }

  function renderReportHighlights(t) {
    const wrap = document.getElementById("report-highlights");
    if (!wrap) return;
    wrap.innerHTML = "";
    (t.reportHighlights || []).forEach((item) => {
      const card = document.createElement("div");
      card.className = "report-highlight";
      card.innerHTML = `<h4>${item.title}</h4><p>${item.desc}</p>`;
      wrap.appendChild(card);
    });
  }

  function selectOledTab(index) {
    state.selectedOledTab = index;
    document.querySelectorAll("[data-oled-tab]").forEach((btn) => {
      const active = Number(btn.getAttribute("data-oled-tab")) === index;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-oled-screen]").forEach((el) => {
      const active = Number(el.getAttribute("data-oled-screen")) === index;
      el.classList.toggle("is-active", active);
    });
  }

  function renderPrograms(t) {
    const grid = document.getElementById("programs-grid");
    if (!grid) return;
    grid.innerHTML = "";

    (t.programs || []).forEach((prog) => {
      const slot = document.createElement("article");
      slot.className = "program-slot reveal is-visible";

      const shell = document.createElement("div");
      shell.className = "bezel-shell program-card";

      const core = document.createElement("div");
      core.className = "bezel-core program-card__core" + (prog.featured ? " program-card__core--featured" : "");

      const top = document.createElement("div");
      top.innerHTML = `
        <div class="program-card__top">
          <span class="eyebrow ${prog.featured ? "" : "eyebrow--sand"}">
            <span class="eyebrow-dot" aria-hidden="true"></span>
            ${prog.badge}
          </span>
          <span class="program-card__num">${prog.number}</span>
        </div>
        <h3 class="program-card__title">${prog.title}</h3>
        <div class="program-card__price-row">
          <span class="program-card__price">${prog.price}</span>
          <span class="program-card__unit">${prog.priceUnit}</span>
        </div>
        <p class="program-card__price-note">${prog.priceNote}</p>
        <p class="program-card__audience">${prog.audience}</p>
        <ul class="program-card__points">
          ${prog.points.map((pt) => `<li>${pt}</li>`).join("")}
        </ul>
      `;

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      if (prog.actionType === "checkout") {
        actionBtn.className = prog.featured ? "btn-island program-card__cta" : "btn-subtle program-card__cta";
        actionBtn.setAttribute("data-open-checkout", prog.id);
        actionBtn.innerHTML = prog.featured
          ? `<span>${prog.ctaLabel}</span><span class="btn-island__icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
          : `<span>${prog.ctaLabel}</span><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      } else {
        actionBtn.className = "program-card__action";
        actionBtn.setAttribute("data-open-booking", prog.id);
        actionBtn.innerHTML = `
          <span>${prog.ctaLabel}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5V10.25" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        `;
      }

      core.appendChild(top);
      core.appendChild(actionBtn);
      shell.appendChild(core);
      slot.appendChild(shell);
      grid.appendChild(slot);
    });
  }

  function renderFaq(t) {
    const container = document.getElementById("faq-list");
    if (!container) return;
    container.innerHTML = "";

    (t.faqList || []).forEach((item, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "faq-item" + (idx === 0 ? " is-open" : "");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "faq-trigger";
      btn.setAttribute("aria-expanded", idx === 0 ? "true" : "false");
      btn.setAttribute("aria-controls", `faq-panel-${idx}`);
      btn.innerHTML = `<span>${item.q}</span><span class="faq-plus" aria-hidden="true"></span>`;

      const panel = document.createElement("div");
      panel.className = "faq-panel";
      panel.id = `faq-panel-${idx}`;
      panel.innerHTML = `<div class="faq-panel__inner"><p>${item.a}</p></div>`;

      btn.addEventListener("click", () => {
        const willOpen = !wrap.classList.contains("is-open");
        container.querySelectorAll(".faq-item").forEach((other) => {
          other.classList.remove("is-open");
          const otherBtn = other.querySelector(".faq-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          wrap.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });

      wrap.appendChild(btn);
      wrap.appendChild(panel);
      container.appendChild(wrap);
    });
  }

  function renderModalTopicPills(t) {
    const holder = document.getElementById("modal-topic-pills");
    if (!holder) return;
    holder.innerHTML = "";

    const items = [
      { id: "default", label: t.bookDefaultTopic },
      ...(t.programs || []).map((p) => ({ id: p.id, label: p.title }))
    ];

    items.forEach((it) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "topic-pill";
      btn.setAttribute("data-topic-pill", it.id);
      btn.setAttribute("aria-pressed", String(state.selectedTopicKey === it.id));
      btn.textContent = it.label;
      btn.addEventListener("click", () => {
        state.selectedTopicKey = it.id;
        updateBookingLinksAndPreviews();
      });
      holder.appendChild(btn);
    });
  }

  function renderPolicyBody(t) {
    const wrap = document.getElementById("policy-body");
    if (!wrap) return;
    wrap.innerHTML = "";
    (t.policySections || []).forEach((sec) => {
      const div = document.createElement("section");
      div.className = "policy-section";
      div.innerHTML = `<h2>${sec.heading}</h2><p>${sec.body}</p>`;
      wrap.appendChild(div);
    });
  }

  // =========================================================================
  // Dual-Track Checkout Modal Logic
  // =========================================================================
  function renderCheckoutPlanPills(t) {
    const holder = document.getElementById("checkout-plan-pills");
    if (!holder) return;
    holder.innerHTML = "";

    SELF_CHECKOUT_IDS.forEach((id) => {
      const prog = getProgramById(id);
      if (!prog) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "plan-pill";
      btn.setAttribute("aria-pressed", String(state.selectedCheckoutPlanId === id));
      btn.innerHTML = `
        <span class="plan-pill__name">${prog.title}</span>
        <span class="plan-pill__price">${prog.price} ${prog.priceUnit}</span>
      `;
      btn.addEventListener("click", () => {
        state.selectedCheckoutPlanId = id;
        renderCheckoutPlanPills(getT());
        syncCheckoutUI();
      });
      holder.appendChild(btn);
    });
  }

  function selectPayTrack(track) {
    state.selectedPayTrack = track;
    document.querySelectorAll("[data-pay-tab]").forEach((btn) => {
      const active = btn.getAttribute("data-pay-tab") === track;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-pay-panel]").forEach((panel) => {
      const active = panel.getAttribute("data-pay-panel") === track;
      panel.classList.toggle("is-active", active);
    });
  }

  function syncCheckoutUI() {
    const t = getT();
    const prog = getProgramById(state.selectedCheckoutPlanId);
    if (!prog) return;

    const consentInput = document.getElementById("checkout-consent-input");
    const consentGuard = document.getElementById("checkout-consent-guard");
    const consented = Boolean(consentInput && consentInput.checked);

    if (consentGuard) {
      consentGuard.classList.toggle("is-hidden", consented);
    }

    // FPS display
    const fpsId = (payCfg.fpsId || cfg.whatsappDisplay || "6319 9314").trim();
    const fpsName = (payCfg.fpsAccountName || "NEU Nirvana Elements / Vince Chan").trim();
    const fpsIdEl = document.getElementById("fps-id-display");
    const fpsNameEl = document.getElementById("fps-name-display");
    const fpsAmountEl = document.getElementById("fps-amount-display");
    if (fpsIdEl) fpsIdEl.textContent = fpsId;
    if (fpsNameEl) fpsNameEl.textContent = fpsName;
    if (fpsAmountEl) fpsAmountEl.textContent = prog.price;

    // Optional FPS QR
    const fpsQrWrap = document.getElementById("fps-qr-wrap");
    if (fpsQrWrap) {
      const qrPath = (payCfg.fpsQrPath || "").trim();
      if (qrPath) {
        fpsQrWrap.innerHTML = `<img src="${qrPath}" alt="FPS QR Code" />`;
        fpsQrWrap.hidden = false;
      } else {
        fpsQrWrap.innerHTML = "";
        fpsQrWrap.hidden = true;
      }
    }

    // Optional PayMe link
    const paymeBtn = document.getElementById("btn-payme-link");
    if (paymeBtn) {
      const pm = (payCfg.paymeLink || "").trim();
      if (pm) {
        paymeBtn.href = pm;
        paymeBtn.hidden = false;
      } else {
        paymeBtn.hidden = true;
      }
    }

    // FPS confirm WhatsApp link
    const fpsConfirmBtn = document.getElementById("btn-fps-confirm");
    if (fpsConfirmBtn) {
      const waMsg = t.checkoutFpsWaTemplate
        .replace("{plan}", prog.title)
        .replace("{price}", prog.price);
      fpsConfirmBtn.href = buildWhatsAppUrlWithText(waMsg);
      fpsConfirmBtn.classList.toggle("is-locked", !consented);
      fpsConfirmBtn.setAttribute("aria-disabled", String(!consented));
    }

    // Stripe Payment Link (live or graceful WhatsApp fallback)
    const stripeLinks = payCfg.stripeLinks || {};
    const liveStripeUrl = (stripeLinks[prog.id] || "").trim();
    const stripeBtn = document.getElementById("btn-stripe-pay");
    const stripeLabel = document.getElementById("btn-stripe-label");
    const stripeFallbackNote = document.getElementById("stripe-fallback-note");

    if (stripeBtn && stripeLabel) {
      if (liveStripeUrl) {
        stripeBtn.href = liveStripeUrl;
        stripeLabel.textContent = `${t.checkoutStripeBtnLive}（${prog.price}）`;
        if (stripeFallbackNote) stripeFallbackNote.style.display = "none";
      } else {
        const reqMsg = t.checkoutStripeReqTemplate
          .replace("{plan}", prog.title)
          .replace("{price}", prog.price);
        stripeBtn.href = buildWhatsAppUrlWithText(reqMsg);
        stripeLabel.textContent = t.checkoutStripeBtnFallback;
        if (stripeFallbackNote) stripeFallbackNote.style.display = "block";
      }
      stripeBtn.classList.toggle("is-locked", !consented);
      stripeBtn.setAttribute("aria-disabled", String(!consented));
    }
  }

  // =========================================================================
  // 24/7 Floating Q&A Concierge Widget
  // =========================================================================
  function renderConcierge(t) {
    const feed = document.getElementById("concierge-feed");
    const opts = document.getElementById("concierge-options");
    if (!feed || !opts) return;

    feed.innerHTML = "";
    const welcome = document.createElement("div");
    welcome.className = "c-msg c-msg--bot";
    welcome.textContent = t.conciergeWelcome;
    feed.appendChild(welcome);

    opts.innerHTML = "";
    (t.conciergeQuestions || []).forEach((q) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "concierge-chip";
      chip.textContent = q.label;
      chip.addEventListener("click", () => handleConciergeQuestion(q));
      opts.appendChild(chip);
    });
  }

  function handleConciergeQuestion(q) {
    const feed = document.getElementById("concierge-feed");
    if (!feed) return;

    const uMsg = document.createElement("div");
    uMsg.className = "c-msg c-msg--user";
    uMsg.textContent = q.label;
    feed.appendChild(uMsg);

    const bMsg = document.createElement("div");
    bMsg.className = "c-msg c-msg--bot";
    const p = document.createElement("div");
    p.textContent = q.answer;
    bMsg.appendChild(p);

    if (q.actionText) {
      const act = document.createElement("button");
      act.type = "button";
      act.className = "c-msg__action";
      act.textContent = q.actionText;
      act.addEventListener("click", () => {
        if (q.actionType === "checkout-trial") {
          setConciergeOpen(false);
          openCheckoutModal("trial-7d");
        } else if (q.actionType === "booking") {
          setConciergeOpen(false);
          openBookingModal("default");
        } else if (q.actionType === "policy") {
          setConciergeOpen(false);
          openPolicyModal();
        } else if (q.actionType === "scroll-report") {
          setConciergeOpen(false);
          const el = document.getElementById("report-preview");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        } else if (q.actionType === "whatsapp") {
          window.open(buildWhatsAppUrlWithText(buildGreeting()), "_blank", "noopener,noreferrer");
        }
      });
      bMsg.appendChild(act);
    }

    feed.appendChild(bMsg);
    feed.scrollTop = feed.scrollHeight;
  }

  function setConciergeOpen(open) {
    state.conciergeOpen = open;
    const panel = document.getElementById("concierge-panel");
    const launcher = document.getElementById("concierge-launcher");
    if (panel) panel.hidden = !open;
    if (launcher) launcher.setAttribute("aria-expanded", String(open));
  }

  // =========================================================================
  // WeChat & Paid Return Banner
  // =========================================================================
  function applyWechatBlock(t) {
    const wechatId = (cfg.wechatId || "").trim();
    const wechatQr = (cfg.wechatQrPath || "").trim();

    document.querySelectorAll("[data-wechat-note]").forEach((el) => {
      el.textContent = wechatId ? `WeChat ID: ${wechatId}` : t.bookWechatPendingNote;
    });

    document.querySelectorAll("[data-copy-wechat]").forEach((btn) => {
      btn.style.display = wechatId ? "inline-flex" : "none";
    });

    const qrWrap = document.getElementById("wechat-qr-wrap");
    if (qrWrap) {
      qrWrap.innerHTML = "";
      if (wechatQr) {
        const img = document.createElement("img");
        img.src = wechatQr;
        img.alt = "Vince Chan WeChat QR Code";
        qrWrap.appendChild(img);
        qrWrap.style.display = "block";
      } else {
        qrWrap.style.display = "none";
      }
    }
  }

  function checkPaidReturnBanner(t) {
    const params = new URLSearchParams(window.location.search);
    const banner = document.getElementById("paid-banner");
    const link = document.getElementById("paid-wa-link");
    if (!banner) return;
    if (params.get("paid") === "1") {
      banner.hidden = false;
      if (link) link.href = buildWhatsAppUrlWithText(t.paidWaTemplate);
    }
  }

  // =========================================================================
  // Language Switcher
  // =========================================================================
  function applyLanguage(lang) {
    if (!dict[lang]) return;
    state.lang = lang;
    const t = getT();

    document.documentElement.lang = lang === "en" ? "en" : lang === "zh-CN" ? "zh-Hans" : "zh-Hant-HK";
    document.title = t.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t.metaDescription);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (typeof t[key] === "string") el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      if (typeof t[key] === "string") el.setAttribute("alt", t[key]);
    });

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });

    renderCredentials(t);
    renderOledChakraBars(t);
    renderReportHighlights(t);
    renderPrograms(t);
    renderFaq(t);
    renderModalTopicPills(t);
    renderPolicyBody(t);
    renderCheckoutPlanPills(t);
    syncCheckoutUI();
    renderConcierge(t);
    applyWechatBlock(t);
    updateBookingLinksAndPreviews();
    checkPaidReturnBanner(t);

    try {
      localStorage.setItem("neu_site_lang", lang);
    } catch (_) {}
  }

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("site-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      showToast(getT().modalCopiedToast);
    } catch (_) {
      showToast(getT().modalCopiedToast);
    }
  }

  // Native <dialog> openers
  function openBookingModal(topicKey) {
    state.selectedTopicKey = topicKey || "default";
    updateBookingLinksAndPreviews();
    const dlg = document.getElementById("booking-modal");
    if (dlg && !dlg.open) dlg.showModal();
  }

  function openCheckoutModal(planId) {
    if (SELF_CHECKOUT_IDS.includes(planId)) {
      state.selectedCheckoutPlanId = planId;
    }
    renderCheckoutPlanPills(getT());
    syncCheckoutUI();
    const dlg = document.getElementById("checkout-modal");
    if (dlg && !dlg.open) dlg.showModal();
  }

  function openPolicyModal() {
    const dlg = document.getElementById("policy-modal");
    if (dlg && !dlg.open) dlg.showModal();
  }

  // Safari fallback for <dialog closedby="any"> per Modern Web Guidance
  function setupDialogLightDismissFallback() {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  function setupMobileDrawer() {
    const toggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
    }

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setOpen(false));
    });
  }

  function setupRevealObserver() {
    const targets = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const revealVisible = () => {
      const limit = window.innerHeight + 140;
      targets.forEach((el) => {
        if (!el.classList.contains("is-visible") && el.getBoundingClientRect().top <= limit) {
          el.classList.add("is-visible");
        }
      });
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px 120px 0px" }
    );
    targets.forEach((el) => io.observe(el));
    revealVisible();
    let timer = null;
    window.addEventListener("scroll", () => {
      clearTimeout(timer);
      timer = setTimeout(revealVisible, 120);
    }, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(revealVisible, 80));
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyPortrait();
    applyLanguage(resolveInitialLang());
    selectOledTab(0);
    selectPayTrack("fps");
    setupMobileDrawer();
    setupRevealObserver();
    setupDialogLightDismissFallback();

    // Reset returnValue on dialog close per Modern Web Guidance
    document.querySelectorAll("dialog.neu-dialog").forEach((dlg) => {
      dlg.addEventListener("close", () => {
        dlg.returnValue = "";
      });
    });

    const consentInput = document.getElementById("checkout-consent-input");
    if (consentInput) {
      consentInput.addEventListener("change", syncCheckoutUI);
    }

    const dismissPaid = document.getElementById("paid-banner-dismiss");
    if (dismissPaid) {
      dismissPaid.addEventListener("click", () => {
        const banner = document.getElementById("paid-banner");
        if (banner) banner.hidden = true;
      });
    }

    const conciergeLauncher = document.getElementById("concierge-launcher");
    if (conciergeLauncher) {
      conciergeLauncher.addEventListener("click", () => setConciergeOpen(!state.conciergeOpen));
    }

    const conciergeClose = document.getElementById("concierge-close");
    if (conciergeClose) {
      conciergeClose.addEventListener("click", () => setConciergeOpen(false));
    }

    const copyFpsBtn = document.getElementById("btn-copy-fps");
    if (copyFpsBtn) {
      copyFpsBtn.addEventListener("click", () => {
        const fpsId = (payCfg.fpsId || cfg.whatsappDisplay || "6319 9314").trim();
        copyText(fpsId);
      });
    }

    // Block locked payment buttons until consent is checked
    ["btn-fps-confirm", "btn-stripe-pay"].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        const input = document.getElementById("checkout-consent-input");
        if (!input || !input.checked) {
          e.preventDefault();
          showToast(getT().checkoutConsentGuard);
          if (input) input.focus();
        }
      });
    });

    // Global delegated clicks
    document.addEventListener("click", (e) => {
      const langBtn = e.target.closest("[data-lang-btn]");
      if (langBtn) {
        applyLanguage(langBtn.getAttribute("data-lang-btn"));
        return;
      }

      const oledTab = e.target.closest("[data-oled-tab]");
      if (oledTab) {
        selectOledTab(Number(oledTab.getAttribute("data-oled-tab")));
        return;
      }

      const payTab = e.target.closest("[data-pay-tab]");
      if (payTab) {
        selectPayTrack(payTab.getAttribute("data-pay-tab"));
        return;
      }

      const checkoutBtn = e.target.closest("[data-open-checkout]");
      if (checkoutBtn) {
        e.preventDefault();
        openCheckoutModal(checkoutBtn.getAttribute("data-open-checkout") || "trial-7d");
        return;
      }

      const openBtn = e.target.closest("[data-open-booking]");
      if (openBtn) {
        e.preventDefault();
        openBookingModal(openBtn.getAttribute("data-open-booking") || "default");
        return;
      }

      if (e.target.closest("[data-open-policy]")) {
        e.preventDefault();
        openPolicyModal();
        return;
      }

      if (e.target.closest("[data-copy-greeting]")) {
        copyText(buildGreeting());
        return;
      }

      if (e.target.closest("[data-copy-wechat]")) {
        if (cfg.wechatId) copyText(cfg.wechatId);
        return;
      }
    });
  });
})();
