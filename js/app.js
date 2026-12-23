/**
 * LUREVIA — Interactive Showcase & Quote Engine
 */

(function () {
  "use strict";

  const state = {
    selectedForm: "all", // 'all' | 'room' | 'car'
    selectedFamily: "all", // 'all' | 'meyvemsi' | 'ciceksi' | 'ferah' | 'odunsu'
    activeModalScentId: null,
    activeModalForm: "room", // 'room' | 'car'
    finderSpace: "room",
    finderMood: "zarif"
  };

  // DOM References
  const els = {
    header: document.getElementById("siteHeader"),
    menuToggle: document.getElementById("menuToggle"),
    mobileNav: document.getElementById("mobileNav"),
    familyFilters: document.getElementById("familyFilters"),
    catalogStatus: document.getElementById("catalogStatus"),
    scentGrid: document.getElementById("scentGrid"),
    finderFormBadge: document.getElementById("finderFormBadge"),
    finderRecommendations: document.getElementById("finderRecommendations"),
    quoteScentCheckboxes: document.getElementById("quoteScentCheckboxes"),
    quoteForm: document.getElementById("quoteForm"),
    formError: document.getElementById("formError"),
    formSuccess: document.getElementById("formSuccess"),
    formSuccessSummary: document.getElementById("formSuccessSummary"),
    successWhatsappBtn: document.getElementById("successWhatsappBtn"),
    resetQuoteFormBtn: document.getElementById("resetQuoteFormBtn"),
    sendFormViaWhatsapp: document.getElementById("sendFormViaWhatsapp"),
    modal: document.getElementById("scentModal"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalImage: document.getElementById("modalImage"),
    modalBadge: document.getElementById("modalBadge"),
    modalFamily: document.getElementById("modalFamily"),
    modalTitle: document.getElementById("modalTitle"),
    modalStory: document.getElementById("modalStory"),
    modalFormSpecs: document.getElementById("modalFormSpecs"),
    modalNotes: document.getElementById("modalNotes"),
    modalIntensity: document.getElementById("modalIntensity"),
    modalWhatsappBtn: document.getElementById("modalWhatsappBtn"),
    modalAddQuoteBtn: document.getElementById("modalAddQuoteBtn"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  function buildWhatsappUrl(message) {
    const cleanPhone = String(SITE_CONFIG.whatsappNumber).replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 3200);
  }

  function getScentImage(scent, formType) {
    // 'car' seçiliyse oto kokusu görselini, 'all' ve 'room' için oda kokusu görselini döndürür
    return formType === "car" ? scent.images.car : scent.images.room;
  }

  function getIntensityLabel(level) {
    if (level >= 5) return "Yoğun & Kalıcı (5/5)";
    if (level === 4) return "Dengeli & Belirgin (4/5)";
    return "Yumuşak & Zarif (3/5)";
  }

  /* ------------------------------------------------------------------
     Hydrate Contact & Brand Info from SITE_CONFIG
     ------------------------------------------------------------------ */
  function initConfigBindings() {
    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const contactEmail = document.getElementById("contactEmailLink");
    if (contactEmail) {
      contactEmail.textContent = SITE_CONFIG.email;
      contactEmail.href = `mailto:${SITE_CONFIG.email}`;
    }

    const contactPhone = document.getElementById("contactPhoneText");
    if (contactPhone) contactPhone.textContent = SITE_CONFIG.phoneDisplay;

    const contactHours = document.getElementById("contactHoursText");
    if (contactHours) contactHours.textContent = SITE_CONFIG.workingHours;

    const footerLoc = document.getElementById("footerLocation");
    if (footerLoc) footerLoc.textContent = SITE_CONFIG.location;

    const footerEmail = document.getElementById("footerEmail");
    if (footerEmail) {
      footerEmail.textContent = SITE_CONFIG.email;
      footerEmail.href = `mailto:${SITE_CONFIG.email}`;
    }

    const footerIg = document.getElementById("footerInstagram");
    if (footerIg) {
      footerIg.textContent = `Instagram ${SITE_CONFIG.instagramHandle}`;
      footerIg.href = SITE_CONFIG.instagramUrl;
    }

    const generalWhatsappMsg =
      "Merhaba LUREVIA, oda kokusu ve oto kokusu koleksiyonunuz hakkında bilgi almak istiyorum.";
    document.querySelectorAll("[data-whatsapp-general]").forEach((link) => {
      link.href = buildWhatsappUrl(generalWhatsappMsg);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
  }

  /* ------------------------------------------------------------------
     Header Scroll & Mobile Menu
     ------------------------------------------------------------------ */
  function initNavigation() {
    window.addEventListener(
      "scroll",
      () => {
        if (window.scrollY > 24) {
          els.header.classList.add("scrolled");
        } else {
          els.header.classList.remove("scrolled");
        }
      },
      { passive: true }
    );

    if (els.menuToggle && els.mobileNav) {
      els.menuToggle.addEventListener("click", () => {
        const isOpen = els.mobileNav.classList.toggle("open");
        els.menuToggle.setAttribute("aria-expanded", String(isOpen));
        els.mobileNav.setAttribute("aria-hidden", String(!isOpen));
      });

      els.mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          els.mobileNav.classList.remove("open");
          els.menuToggle.setAttribute("aria-expanded", "false");
          els.mobileNav.setAttribute("aria-hidden", "true");
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     Catalog Filters & Rendering
     ------------------------------------------------------------------ */
  function renderFamilyFilters() {
    if (!els.familyFilters) return;
    els.familyFilters.innerHTML = SCENT_FAMILIES.map(
      (fam) => `
        <button
          type="button"
          class="family-pill ${fam.id === state.selectedFamily ? "active" : ""}"
          data-family-filter="${fam.id}"
        >
          ${fam.label}
        </button>
      `
    ).join("");

    els.familyFilters.querySelectorAll("[data-family-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedFamily = btn.dataset.familyFilter;
        els.familyFilters.querySelectorAll("[data-family-filter]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderCatalog();
      });
    });
  }

  function initFormFilterControls() {
    document.querySelectorAll("[data-form-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedForm = btn.dataset.formFilter;
        document.querySelectorAll("[data-form-filter]").forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        renderCatalog();
      });
    });

    // Jump buttons on Oda Kokusu / Oto Kokusu editorial cards
    document.querySelectorAll("[data-jump-form]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetForm = btn.dataset.jumpForm;
        state.selectedForm = targetForm;
        state.selectedFamily = "all";

        document.querySelectorAll("[data-form-filter]").forEach((b) => {
          const isActive = b.dataset.formFilter === targetForm;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        renderFamilyFilters();
        renderCatalog();

        const section = document.getElementById("koleksiyon");
        if (section) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function renderCatalog() {
    if (!els.scentGrid) return;

    const filtered = SCENTS.filter((scent) => {
      const matchesForm =
        state.selectedForm === "all" || scent.availableForms.includes(state.selectedForm);
      const matchesFamily =
        state.selectedFamily === "all" || scent.family === state.selectedFamily;
      return matchesForm && matchesFamily;
    });

    const activeFormName =
      state.selectedForm === "room"
        ? "Oda Kokusu (100 ml)"
        : state.selectedForm === "car"
          ? "Oto Kokusu (10 ml)"
          : "Oda Kokusu (100 ml) & Oto Kokusu (10 ml)";

    if (els.catalogStatus) {
      els.catalogStatus.textContent = `${filtered.length} koku listeleniyor · Aktif görünüm: ${activeFormName}`;
    }

    els.scentGrid.innerHTML = filtered
      .map((scent) => {
        const dotsHtml = Array.from({ length: 5 }, (_, idx) => {
          const filled = idx < scent.intensity ? "filled" : "";
          return `<span class="intensity-dot ${filled}"></span>`;
        }).join("");

        const roomChipClass = state.selectedForm === "room" ? "form-chip highlighted" : "form-chip";
        const carChipClass = state.selectedForm === "car" ? "form-chip highlighted" : "form-chip";

        const ctaLabel =
          state.selectedForm === "room"
            ? "Oda Kokusu Detayı"
            : state.selectedForm === "car"
              ? "Oto Kokusu Detayı"
              : "Notaları İncele";

        const cardImage = getScentImage(scent, state.selectedForm);
        const cardAlt =
          state.selectedForm === "car"
            ? `LUREVIA ${scent.name} 10 ml Oto Kokusu`
            : `LUREVIA ${scent.name} 100 ml Oda Kokusu`;

        return `
          <article class="scent-card" data-scent-id="${scent.id}" tabindex="0" role="button" aria-label="${scent.name} kokusu detaylarını aç">
            <div class="scent-card-media">
              <img src="${cardImage}" alt="${cardAlt}" width="768" height="768" loading="lazy" decoding="async" />
              <span class="scent-badge">${scent.badge}</span>
            </div>
            <div class="scent-card-body">
              <span class="scent-family-tag">${scent.familyLabel}</span>
              <h3 class="scent-name">${scent.name}</h3>
              <p class="scent-short-desc">${scent.shortDesc}</p>
              <div class="scent-meta-row">
                <div class="form-chips">
                  <span class="${roomChipClass}">Oda Kokusu</span>
                  <span class="${carChipClass}">Oto Kokusu</span>
                </div>
                <div class="intensity-dots" title="Yoğunluk: ${scent.intensity}/5" aria-label="Yoğunluk 5 üzerinden ${scent.intensity}">
                  ${dotsHtml}
                </div>
              </div>
              <span class="scent-card-cta">
                <span>${ctaLabel}</span>
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </article>
        `;
      })
      .join("");

    els.scentGrid.querySelectorAll(".scent-card").forEach((card) => {
      const openHandler = () => {
        const preferredForm = state.selectedForm === "car" ? "car" : "room";
        openScentModal(card.dataset.scentId, preferredForm);
      };

      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openHandler();
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     Product Detail Modal
     ------------------------------------------------------------------ */
  function openScentModal(scentId, initialForm = "room") {
    const scent = SCENTS.find((s) => s.id === scentId);
    if (!scent || !els.modal) return;

    state.activeModalScentId = scent.id;
    state.activeModalForm = initialForm;

    els.modalBadge.textContent = scent.badge;
    els.modalFamily.textContent = scent.familyLabel;
    els.modalTitle.textContent = scent.name;
    els.modalStory.textContent = scent.story;

    els.modalNotes.innerHTML = `
      <div class="note-row">
        <span class="note-tier">Üst Notalar</span>
        <span class="note-values">${scent.notes.top.join(", ")}</span>
      </div>
      <div class="note-row">
        <span class="note-tier">Kalp Notalar</span>
        <span class="note-values">${scent.notes.heart.join(", ")}</span>
      </div>
      <div class="note-row">
        <span class="note-tier">Dip Notalar</span>
        <span class="note-values">${scent.notes.base.join(", ")}</span>
      </div>
    `;

    const bars = Array.from({ length: 5 }, (_, idx) => {
      return `<span class="intensity-bar ${idx < scent.intensity ? "filled" : ""}"></span>`;
    }).join("");
    els.modalIntensity.innerHTML = `${bars}<span class="intensity-text">${getIntensityLabel(scent.intensity)}</span>`;

    updateModalFormView();

    els.modal.hidden = false;
    document.body.classList.add("modal-open");
    els.modalCloseBtn.focus();
  }

  function updateModalFormView() {
    const scent = SCENTS.find((s) => s.id === state.activeModalScentId);
    const formInfo = PRODUCT_FORMS[state.activeModalForm];
    if (!scent || !formInfo) return;

    document.querySelectorAll("[data-modal-form]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.modalForm === state.activeModalForm);
    });

    els.modalImage.src = getScentImage(scent, state.activeModalForm);
    els.modalImage.alt = `LUREVIA ${scent.name} ${formInfo.volume} ${formInfo.label}`;

    els.modalFormSpecs.innerHTML = `
      <div class="spec-cell">
        <span>Form &amp; Tasarım</span>
        <strong>${formInfo.subtitle}</strong>
      </div>
      <div class="spec-cell">
        <span>Hacim</span>
        <strong>${formInfo.volume}</strong>
      </div>
      <div class="spec-cell">
        <span>Tahmini Kalıcılık</span>
        <strong>${formInfo.longevity}</strong>
      </div>
      <div class="spec-cell">
        <span>Önerilen Alanlar</span>
        <strong>${scent.recommendedSpaces.join(" · ")}</strong>
      </div>
    `;

    const waMessage = `Merhaba LUREVIA, "${scent.name}" kokusunun ${formInfo.label} (${formInfo.volume}) seçeneği hakkında bilgi ve fiyat almak istiyorum.`;
    els.modalWhatsappBtn.href = buildWhatsappUrl(waMessage);
  }

  function closeScentModal() {
    if (!els.modal) return;
    els.modal.hidden = true;
    document.body.classList.remove("modal-open");
  }

  function initModalEvents() {
    if (els.modalCloseBtn) {
      els.modalCloseBtn.addEventListener("click", closeScentModal);
    }

    if (els.modal) {
      els.modal.addEventListener("click", (event) => {
        if (event.target === els.modal) {
          closeScentModal();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.modal && !els.modal.hidden) {
        closeScentModal();
      }
    });

    document.querySelectorAll("[data-modal-form]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeModalForm = btn.dataset.modalForm;
        updateModalFormView();
      });
    });

    if (els.modalAddQuoteBtn) {
      els.modalAddQuoteBtn.addEventListener("click", () => {
        const scent = SCENTS.find((s) => s.id === state.activeModalScentId);
        if (!scent) return;

        // Check this scent in the quote form
        const checkbox = document.querySelector(`input[name="scents"][value="${scent.name}"]`);
        if (checkbox) checkbox.checked = true;

        // Match form selector
        const formSelect = document.getElementById("productFormSelect");
        if (formSelect) {
          formSelect.value =
            state.activeModalForm === "room"
              ? "Yalnızca Oda Kokusu"
              : "Yalnızca Oto Kokusu";
        }

        closeScentModal();
        const contactSection = document.getElementById("iletisim");
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        showToast(`"${scent.name}" teklif formunuza eklendi.`);
      });
    }

    // Footer scent quick-open links
    document.querySelectorAll("[data-open-scent]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openScentModal(link.dataset.openScent, "room");
      });
    });
  }

  /* ------------------------------------------------------------------
     Interactive Scent Finder
     ------------------------------------------------------------------ */
  function initScentFinder() {
    document.querySelectorAll("[data-finder-space]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.finderSpace = btn.dataset.finderSpace;
        document.querySelectorAll("[data-finder-space]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderFinderResults();
      });
    });

    document.querySelectorAll("[data-finder-mood]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.finderMood = btn.dataset.finderMood;
        document.querySelectorAll("[data-finder-mood]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderFinderResults();
      });
    });

    renderFinderResults();
  }

  function renderFinderResults() {
    if (!els.finderRecommendations) return;

    const formInfo = PRODUCT_FORMS[state.finderSpace];
    if (els.finderFormBadge) {
      els.finderFormBadge.textContent = `${formInfo.label} · ${formInfo.volume}`;
    }

    const matches = SCENTS.filter((s) => s.moods.includes(state.finderMood)).slice(0, 3);

    els.finderRecommendations.innerHTML = matches
      .map(
        (scent) => `
        <div class="finder-rec-card">
          <img src="${getScentImage(scent, state.finderSpace)}" alt="LUREVIA ${scent.name} ${formInfo.label}" width="74" height="74" loading="lazy" decoding="async" />
          <div>
            <h4 class="finder-rec-title">${scent.name}</h4>
            <p class="finder-rec-notes">${scent.notes.top.slice(0, 2).join(", ")} · ${scent.notes.heart[0]}</p>
          </div>
          <button type="button" class="finder-rec-btn" data-finder-open="${scent.id}">
            İncele
          </button>
        </div>
      `
      )
      .join("");

    els.finderRecommendations.querySelectorAll("[data-finder-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openScentModal(btn.dataset.finderOpen, state.finderSpace);
      });
    });
  }

  /* ------------------------------------------------------------------
     Quote & Contact Form
     ------------------------------------------------------------------ */
  function initQuoteForm() {
    if (els.quoteScentCheckboxes) {
      els.quoteScentCheckboxes.innerHTML = SCENTS.map(
        (scent) => `
          <label class="scent-check-pill">
            <input type="checkbox" name="scents" value="${scent.name}" />
            <span>${scent.name}</span>
          </label>
        `
      ).join("");
    }

    function collectFormData() {
      const customerType = document.getElementById("customerType").value;
      const productForm = document.getElementById("productFormSelect").value;
      const fullName = document.getElementById("fullName").value.trim();
      const contact = document.getElementById("phoneInput").value.trim();
      const message = document.getElementById("messageInput").value.trim();
      const selectedScents = Array.from(
        document.querySelectorAll('input[name="scents"]:checked')
      ).map((input) => input.value);

      return { customerType, productForm, fullName, contact, message, selectedScents };
    }

    function validateFormData(data) {
      if (!data.fullName) {
        return "Lütfen adınızı veya firma adınızı girin.";
      }
      if (!data.contact || data.contact.length < 5) {
        return "Lütfen geçerli bir telefon numarası veya e-posta adresi girin.";
      }
      return null;
    }

    function composeQuoteMessage(data) {
      const scentsText =
        data.selectedScents.length > 0 ? data.selectedScents.join(", ") : "Henüz seçilmedi (Tüm koleksiyon)";
      const lines = [
        "Merhaba LUREVIA, web siteniz üzerinden talep oluşturuyorum:",
        `• Talep Türü: ${data.customerType}`,
        `• Ürün Formu: ${data.productForm}`,
        `• İlgilenilen Kokular: ${scentsText}`,
        `• Ad Soyad / Firma: ${data.fullName}`,
        `• İletişim: ${data.contact}`
      ];
      if (data.message) {
        lines.push(`• Not: ${data.message}`);
      }
      return lines.join("\n");
    }

    if (els.quoteForm) {
      els.quoteForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const data = collectFormData();
        const error = validateFormData(data);

        if (error) {
          els.formError.textContent = error;
          els.formError.hidden = false;
          return;
        }

        els.formError.hidden = true;
        const waMsg = composeQuoteMessage(data);
        const scentsLabel =
          data.selectedScents.length > 0 ? data.selectedScents.join(", ") : "Tüm koleksiyon";

        els.formSuccessSummary.textContent = `${data.fullName} adına ${data.customerType} (${data.productForm} — ${scentsLabel}) özeti hazırlandı. Talebinizi anında WhatsApp üzerinden ekibimize iletebilirsiniz.`;
        els.successWhatsappBtn.href = buildWhatsappUrl(waMsg);

        els.quoteForm.hidden = true;
        els.formSuccess.hidden = false;
        showToast("Talep özetiniz hazırlandı.");
      });
    }

    if (els.sendFormViaWhatsapp) {
      els.sendFormViaWhatsapp.addEventListener("click", () => {
        const data = collectFormData();
        const error = validateFormData(data);

        if (error) {
          els.formError.textContent = error;
          els.formError.hidden = false;
          return;
        }

        els.formError.hidden = true;
        const url = buildWhatsappUrl(composeQuoteMessage(data));
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }

    if (els.resetQuoteFormBtn) {
      els.resetQuoteFormBtn.addEventListener("click", () => {
        els.quoteForm.reset();
        els.formSuccess.hidden = true;
        els.quoteForm.hidden = false;
      });
    }
  }

  /* ------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initConfigBindings();
    initNavigation();
    renderFamilyFilters();
    initFormFilterControls();
    renderCatalog();
    initModalEvents();
    initScentFinder();
    initQuoteForm();
    initScrollReveal();
  });
})();
