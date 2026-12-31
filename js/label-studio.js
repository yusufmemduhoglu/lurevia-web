/**
 * LUREVIA — Şişe Etiketi & WhatsApp Karekod Stüdyosu
 * ------------------------------------------------------------------
 * Kullanıcının yüklediği marka logosu, sloganı ve telefon numarasından
 * şişelerin üzerine yapıştırılmaya hazır iki ayrı yüksek çözünürlüklü
 * PNG etiket üretir:
 *   1) Ön Yüz Etiketi (Logo + Slogan)
 *   2) Arka Yüz Etiketi (WhatsApp Karekod + Telefon)
 */

(function () {
  "use strict";

  const THEMES = {
    ivory: {
      bg: "#FAF9F6",
      border: "#B69B6E",
      borderInner: "rgba(182, 155, 110, 0.45)",
      textPrimary: "#132232",
      textSecondary: "#53606E",
      accent: "#B69B6E",
      qrDark: "#132232",
      qrLight: "#FFFFFF",
      transparent: false
    },
    minimal: {
      bg: "#FFFFFF",
      border: "#161616",
      borderInner: "rgba(22, 22, 22, 0.25)",
      textPrimary: "#111111",
      textSecondary: "#4B4B4B",
      accent: "#161616",
      qrDark: "#111111",
      qrLight: "#FFFFFF",
      transparent: false
    },
    navy: {
      bg: "#132232",
      border: "#C9B083",
      borderInner: "rgba(201, 176, 131, 0.45)",
      textPrimary: "#FAF9F6",
      textSecondary: "#D7C39F",
      accent: "#C9B083",
      qrDark: "#132232",
      qrLight: "#FAF9F6",
      transparent: false
    },
    transparent: {
      bg: null,
      border: "#132232",
      borderInner: "rgba(182, 155, 110, 0.65)",
      textPrimary: "#132232",
      textSecondary: "#3E4A56",
      accent: "#B69B6E",
      qrDark: "#132232",
      qrLight: "#FFFFFF",
      transparent: true
    }
  };

  const DEFAULT_LAT = 41.008238;
  const DEFAULT_LNG = 28.978359;

  const studioState = {
    uploadedImage: null,
    uploadedFileName: "",
    logoScale: 72,
    slogan: "Güzel kokularla yeni bir yaşam yolculuğu",
    scentId: "mango",
    scentDisplay: "both", // 'both' | 'name' | 'emblem' | 'none'
    qrMode: "whatsapp", // 'whatsapp' | 'location'
    phone: "+90 (506) 420 22 25",
    locationName: "İstanbul, Türkiye",
    mapsInput: "",
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG,
    shape: "square", // 'square' (100 ml) | 'circle' (10 ml)
    theme: "ivory"
  };

  let mapInstance = null;
  let mapMarker = null;
  let modalMapInstance = null;
  let modalMapMarker = null;
  let draftLat = DEFAULT_LAT;
  let draftLng = DEFAULT_LNG;
  let draftLocationSuggestion = "";

  const dom = {};

  function cacheDom() {
    dom.dropzone = document.getElementById("logoDropzone");
    dom.logoInput = document.getElementById("labelLogoInput");
    dom.dropzoneDefault = document.getElementById("dropzoneDefault");
    dom.dropzoneLoaded = document.getElementById("dropzoneLoaded");
    dom.uploadedLogoThumb = document.getElementById("uploadedLogoThumb");
    dom.uploadedLogoName = document.getElementById("uploadedLogoName");
    dom.clearLogoBtn = document.getElementById("clearLogoBtn");
    dom.logoScaleRange = document.getElementById("logoScaleRange");
    dom.logoScaleValue = document.getElementById("logoScaleValue");
    dom.sloganInput = document.getElementById("labelSloganInput");
    dom.scentSelect = document.getElementById("labelScentSelect");
    dom.scentDisplaySelect = document.getElementById("labelScentDisplaySelect");
    dom.qrWhatsappFields = document.getElementById("qrWhatsappFields");
    dom.qrLocationFields = document.getElementById("qrLocationFields");
    dom.phoneInput = document.getElementById("labelPhoneInput");
    dom.qrTargetLink = document.getElementById("qrTargetLink");
    dom.locationNameInput = document.getElementById("labelLocationNameInput");
    dom.mapsInput = document.getElementById("labelMapsInput");
    dom.openMapModalTrigger = document.getElementById("openMapModalTrigger");
    dom.openMapModalBtn = document.getElementById("openMapModalBtn");
    dom.locationMapPicker = document.getElementById("locationMapPicker");
    dom.mapPickerStatus = document.getElementById("mapPickerStatus");
    dom.locationQrTargetLink = document.getElementById("locationQrTargetLink");
    dom.mapPickerModal = document.getElementById("mapPickerModal");
    dom.mapModalCloseBtn = document.getElementById("mapModalCloseBtn");
    dom.modalMapSearchInput = document.getElementById("modalMapSearchInput");
    dom.modalMapSearchBtn = document.getElementById("modalMapSearchBtn");
    dom.modalMapLocateBtn = document.getElementById("modalMapLocateBtn");
    dom.modalMapStatus = document.getElementById("modalMapStatus");
    dom.modalLocationMap = document.getElementById("modalLocationMap");
    dom.modalSelectedCoords = document.getElementById("modalSelectedCoords");
    dom.modalMapsPreviewLink = document.getElementById("modalMapsPreviewLink");
    dom.mapModalCancelBtn = document.getElementById("mapModalCancelBtn");
    dom.mapModalConfirmBtn = document.getElementById("mapModalConfirmBtn");
    dom.qrCardTitle = document.getElementById("qrCardTitle");
    dom.frontDimBadge = document.getElementById("frontDimBadge");
    dom.qrDimBadge = document.getElementById("qrDimBadge");
    dom.frontStage = document.getElementById("frontCanvasStage");
    dom.qrStage = document.getElementById("qrCanvasStage");
    dom.frontCanvas = document.getElementById("frontLabelCanvas");
    dom.qrCanvas = document.getElementById("qrLabelCanvas");
    dom.downloadFrontBtn = document.getElementById("downloadFrontBtn");
    dom.downloadQrBtn = document.getElementById("downloadQrBtn");
    dom.downloadBothBtn = document.getElementById("downloadBothBtn");
  }

  function getSelectedScent() {
    if (typeof SCENTS === "undefined" || !Array.isArray(SCENTS) || !SCENTS.length) {
      return { id: "mango", name: "Mango" };
    }
    return SCENTS.find((s) => s.id === studioState.scentId) || SCENTS[0];
  }

  /**
   * Her bir koku türü için ince çizgili, lüks parfümeri estetiğinde
   * vektörel amblem çizer (tam çözünürlükte keskin, dış bağımlılıksız).
   */
  function drawScentEmblem(ctx, scentId, cx, cy, radius, color) {
    ctx.save();
    ctx.translate(cx, cy);
    const s = radius / 24;
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.1;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    switch (scentId) {
      case "mango":
        // Zarif damla formlu mango + yaprak
        ctx.beginPath();
        ctx.moveTo(2, -16);
        ctx.bezierCurveTo(15, -14, 18, 2, 10, 14);
        ctx.bezierCurveTo(3, 22, -11, 20, -14, 9);
        ctx.bezierCurveTo(-17, -4, -9, -16, 2, -16);
        ctx.closePath();
        ctx.stroke();
        // İç parlama eğrisi
        ctx.beginPath();
        ctx.moveTo(-6, -7);
        ctx.quadraticCurveTo(-9, 3, -3, 10);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Sap ve yaprak
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(2, -16);
        ctx.quadraticCurveTo(4, -22, 8, -23);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(3, -18);
        ctx.quadraticCurveTo(14, -24, 19, -15);
        ctx.quadraticCurveTo(10, -12, 3, -18);
        ctx.stroke();
        break;

      case "seftali":
        // Çift loblu şeftali silueti + iki ince yaprak
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.bezierCurveTo(-11, -16, -20, -4, -16, 8);
        ctx.bezierCurveTo(-13, 16, -4, 20, 0, 21);
        ctx.bezierCurveTo(4, 20, 13, 16, 16, 8);
        ctx.bezierCurveTo(20, -4, 11, -16, 0, -11);
        ctx.closePath();
        ctx.stroke();
        // Orta yarık çizgisi
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.quadraticCurveTo(4, 2, 0, 18);
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Yapraklar
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.quadraticCurveTo(9, -23, 17, -17);
        ctx.quadraticCurveTo(10, -11, 0, -12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.quadraticCurveTo(-8, -21, -14, -16);
        ctx.quadraticCurveTo(-8, -11, 0, -12);
        ctx.stroke();
        break;

      case "sandal":
        // Çapraz iki sandal ağacı çubuğu ve aromatik duman/yaprak çizgisi
        ctx.save();
        ctx.rotate(-0.45);
        drawRoundedRect(ctx, -18, -4.5, 36, 9, 4.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(13.5, 0, 2.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(0.45);
        drawRoundedRect(ctx, -18, -4.5, 36, 9, 4.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-13.5, 0, 2.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Üstte ince koku kıvrımı
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.bezierCurveTo(-4, -15, 4, -18, 0, -23);
        ctx.stroke();
        break;

      case "pudra":
        // Pamuk çiçeği (4 yumuşak bulut taç + alt sap)
        const puffs = [
          { x: 0, y: -9, r: 7.5 },
          { x: -9.5, y: 1, r: 7.5 },
          { x: 9.5, y: 1, r: 7.5 },
          { x: 0, y: 6.5, r: 7 }
        ];
        puffs.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        });
        // Alt çanak ve sap
        ctx.beginPath();
        ctx.moveTo(-7, 13);
        ctx.quadraticCurveTo(0, 17, 7, 13);
        ctx.moveTo(0, 15);
        ctx.lineTo(0, 22);
        ctx.stroke();
        break;

      case "japon-kirazi":
        // 5 taç yapraklı sakura kiraz çiçeği (uçları hafif çentikli)
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.bezierCurveTo(-7, -9, -8, -19, -2.2, -21);
          ctx.lineTo(0, -18);
          ctx.lineTo(2.2, -21);
          ctx.bezierCurveTo(8, -19, 7, -9, 0, -4);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case "beyaz-cicekler":
        // Zarif 6 yapraklı beyaz zambak / gardenya buketi
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 6);
          ctx.beginPath();
          ctx.moveTo(0, -3.5);
          ctx.bezierCurveTo(-6.5, -10, -5, -19, 0, -22);
          ctx.bezierCurveTo(5, -19, 6.5, -10, 0, -3.5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
        ctx.fill();
        break;

      case "okyanus":
        // Üç katmanlı zarif okyanus dalgası + su damlası
        [-7, 2, 11].forEach((offsetY, idx) => {
          const amp = idx === 1 ? 5.5 : 4.2;
          ctx.beginPath();
          ctx.moveTo(-20, offsetY);
          ctx.bezierCurveTo(-13, offsetY - amp, -7, offsetY - amp, 0, offsetY);
          ctx.bezierCurveTo(7, offsetY + amp, 13, offsetY + amp, 20, offsetY);
          ctx.stroke();
        });
        // Üstte zarif su damlası
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.quadraticCurveTo(5, -15, 0, -13);
        ctx.quadraticCurveTo(-5, -15, 0, -22);
        ctx.closePath();
        ctx.stroke();
        break;

      case "yasemin":
      default:
        // 5 köşeli yıldız yasemin çiçeği + ince yaprak
        for (let i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.bezierCurveTo(-5.5, -9, -3.8, -17, 0, -22);
          ctx.bezierCurveTo(3.8, -17, 5.5, -9, 0, -3);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
        break;
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     Phone Normalization -> WhatsApp URL
     ------------------------------------------------------------------ */
  function normalizeWhatsappNumber(rawPhone) {
    let digits = String(rawPhone || "").replace(/\D/g, "");
    if (!digits) {
      return typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG.whatsappNumber : "905064202225";
    }
    if (digits.startsWith("00")) {
      digits = digits.slice(2);
    }
    // Türkiye yerel numarası (05xx... veya 5xx...) ise başına 90 ekle
    if (digits.length === 11 && digits.startsWith("0")) {
      digits = "90" + digits.slice(1);
    } else if (digits.length === 10 && digits.startsWith("5")) {
      digits = "90" + digits;
    }
    return digits;
  }

  function formatDisplayPhone(rawPhone, normalizedDigits) {
    const trimmed = String(rawPhone || "").trim();
    if (trimmed) return trimmed;
    return "+" + normalizedDigits;
  }

  function getWhatsappUrl() {
    const digits = normalizeWhatsappNumber(studioState.phone);
    return `https://wa.me/${digits}`;
  }

  /* ------------------------------------------------------------------
     Google Maps URL & Coordinate Parsing
     ------------------------------------------------------------------ */
  function isValidLatLng(lat, lng) {
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }

  function formatCoords(lat, lng) {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }

  function buildGoogleMapsCoordsUrl(lat, lng) {
    return `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
  }

  function extractCoordsFromText(raw) {
    const str = String(raw || "").trim();
    if (!str) return null;

    // 1) Doğrudan "lat, lng" veya "lat lng"
    const plainMatch = str.match(/^(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)$/);
    if (plainMatch) {
      const lat = parseFloat(plainMatch[1]);
      const lng = parseFloat(plainMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    // 2) Google Maps işaretli pin koordinatları (!3dLAT!4dLNG) — viewport (@) değerinden daha kesindir
    const pinMatch = str.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (pinMatch) {
      const lat = parseFloat(pinMatch[1]);
      const lng = parseFloat(pinMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    // 3) Query parametreleri: ?q=lat,lng, &query=lat,lng, &ll=lat,lng, &center=lat,lng
    const paramMatch = str.match(/[?&](?:q|query|ll|center|destination|daddr)=(-?\d+(?:\.\d+)?)(?:,|%2C|\s+)(-?\d+(?:\.\d+)?)/i);
    if (paramMatch) {
      const lat = parseFloat(paramMatch[1]);
      const lng = parseFloat(paramMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    // 4) Viewport koordinatları: /@lat,lng
    const atMatch = str.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (atMatch) {
      const lat = parseFloat(atMatch[1]);
      const lng = parseFloat(atMatch[2]);
      if (isValidLatLng(lat, lng)) return { lat, lng };
    }

    return null;
  }

  function resolveLocationQrData() {
    const raw = String(studioState.mapsInput || "").trim();
    const labelText = String(studioState.locationName || "").trim();

    if (!raw) {
      return {
        url: buildGoogleMapsCoordsUrl(studioState.lat, studioState.lng),
        coords: { lat: studioState.lat, lng: studioState.lng },
        displayText: labelText || formatCoords(studioState.lat, studioState.lng)
      };
    }

    const extracted = extractCoordsFromText(raw);
    if (extracted) {
      return {
        url: buildGoogleMapsCoordsUrl(extracted.lat, extracted.lng),
        coords: extracted,
        displayText: labelText || formatCoords(extracted.lat, extracted.lng)
      };
    }

    if (/^https?:\/\//i.test(raw)) {
      return {
        url: raw,
        coords: null,
        displayText: labelText || "Konumu Haritada Aç"
      };
    }

    return {
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(raw)}`,
      coords: null,
      displayText: labelText || raw
    };
  }

  function createPinIcon(L) {
    return L.divIcon({
      className: "lurevia-map-pin",
      html: '<svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 1C7.716 1 1 7.716 1 16c0 10.25 13.3 21.9 14.37 22.83a1 1 0 0 0 1.26 0C17.7 37.9 31 26.25 31 16 31 7.716 24.284 1 16 1Z" fill="#132232" stroke="#FAF9F6" stroke-width="2"/><circle cx="16" cy="15" r="5.5" fill="#B69B6E"/></svg>',
      iconSize: [32, 40],
      iconAnchor: [16, 39]
    });
  }

  function setStatusEl(el, message, isError) {
    if (!el) return;
    if (!message) {
      el.textContent = "";
      el.hidden = true;
      el.classList.remove("is-error");
      return;
    }
    el.textContent = message;
    el.classList.toggle("is-error", Boolean(isError));
    el.hidden = false;
  }

  function setMapStatus(message, isError) {
    setStatusEl(dom.mapPickerStatus, message, isError);
  }

  function setModalMapStatus(message, isError) {
    setStatusEl(dom.modalMapStatus, message, isError);
  }

  function updateModalSelectionDisplay() {
    if (dom.modalSelectedCoords) {
      dom.modalSelectedCoords.textContent = formatCoords(draftLat, draftLng);
    }
    if (dom.modalMapsPreviewLink) {
      dom.modalMapsPreviewLink.href = buildGoogleMapsCoordsUrl(draftLat, draftLng);
    }
  }

  function initLocationMap() {
    if (!dom.locationMapPicker) return;

    if (mapInstance) {
      setTimeout(() => {
        mapInstance.invalidateSize();
      }, 60);
      return;
    }

    if (typeof window.L === "undefined") {
      dom.locationMapPicker.innerHTML =
        '<div class="map-offline-fallback">Harita önizlemesi şu an yüklenemedi. Link veya koordinat yapıştırarak karekod oluşturabilirsiniz.</div>';
      return;
    }

    const L = window.L;
    mapInstance = L.map(dom.locationMapPicker, {
      center: [studioState.lat, studioState.lng],
      zoom: 13,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19
    }).addTo(mapInstance);

    mapMarker = L.marker([studioState.lat, studioState.lng], {
      draggable: false,
      interactive: false,
      icon: createPinIcon(L)
    }).addTo(mapInstance);

    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 80);
  }

  function moveMapPin(lat, lng, zoom) {
    studioState.lat = lat;
    studioState.lng = lng;
    if (mapInstance && mapMarker) {
      mapMarker.setLatLng([lat, lng]);
      if (typeof zoom === "number") {
        mapInstance.setView([lat, lng], zoom);
      } else {
        mapInstance.panTo([lat, lng]);
      }
    }
  }

  function initModalMap() {
    if (!dom.modalLocationMap) return;

    if (modalMapInstance) {
      modalMapMarker.setLatLng([draftLat, draftLng]);
      modalMapInstance.setView([draftLat, draftLng], 15);
      setTimeout(() => {
        modalMapInstance.invalidateSize();
      }, 80);
      return;
    }

    if (typeof window.L === "undefined") {
      dom.modalLocationMap.innerHTML =
        '<div class="map-offline-fallback">Etkileşimli harita şu an yüklenemedi (internet bağlantısı gerekebilir). Önceki alana Google Maps linki, koordinat veya adres yapıştırarak karekodu oluşturabilirsiniz.</div>';
      return;
    }

    const L = window.L;
    modalMapInstance = L.map(dom.modalLocationMap, {
      center: [draftLat, draftLng],
      zoom: 15,
      scrollWheelZoom: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19
    }).addTo(modalMapInstance);

    modalMapMarker = L.marker([draftLat, draftLng], {
      draggable: true,
      icon: createPinIcon(L)
    }).addTo(modalMapInstance);

    function updateDraftCoords(lat, lng) {
      draftLat = lat;
      draftLng = lng;
      draftLocationSuggestion = "";
      updateModalSelectionDisplay();
      setModalMapStatus("Konum işaretlendi. Onaylamak için \"Bu Konumu Seç\" butonuna tıklayın.", false);
    }

    modalMapMarker.on("dragend", () => {
      const pos = modalMapMarker.getLatLng();
      updateDraftCoords(pos.lat, pos.lng);
    });

    modalMapInstance.on("click", (event) => {
      const { lat, lng } = event.latlng;
      modalMapMarker.setLatLng([lat, lng]);
      updateDraftCoords(lat, lng);
    });

    setTimeout(() => {
      modalMapInstance.invalidateSize();
    }, 100);
  }

  function moveModalPin(lat, lng, zoom) {
    draftLat = lat;
    draftLng = lng;
    if (modalMapInstance && modalMapMarker) {
      modalMapMarker.setLatLng([lat, lng]);
      if (typeof zoom === "number") {
        modalMapInstance.setView([lat, lng], zoom);
      } else {
        modalMapInstance.panTo([lat, lng]);
      }
    }
    updateModalSelectionDisplay();
  }

  function openMapPickerModal() {
    if (!dom.mapPickerModal) return;

    const extracted = extractCoordsFromText(studioState.mapsInput);
    draftLat = extracted ? extracted.lat : studioState.lat;
    draftLng = extracted ? extracted.lng : studioState.lng;
    draftLocationSuggestion = "";

    updateModalSelectionDisplay();
    setModalMapStatus("", false);

    dom.mapPickerModal.hidden = false;
    document.body.classList.add("modal-open");

    initModalMap();
    if (dom.modalMapSearchInput) {
      dom.modalMapSearchInput.focus();
    }
  }

  function closeMapPickerModal() {
    if (!dom.mapPickerModal) return;
    dom.mapPickerModal.hidden = true;
    const scentModalOpen = document.getElementById("scentModal") && !document.getElementById("scentModal").hidden;
    if (!scentModalOpen) {
      document.body.classList.remove("modal-open");
    }
  }

  function confirmMapPickerSelection() {
    moveMapPin(draftLat, draftLng, 14);
    studioState.mapsInput = formatCoords(draftLat, draftLng);
    if (dom.mapsInput) {
      dom.mapsInput.value = studioState.mapsInput;
    }

    if (
      draftLocationSuggestion &&
      (!studioState.locationName.trim() || studioState.locationName === "İstanbul, Türkiye")
    ) {
      studioState.locationName = draftLocationSuggestion;
      if (dom.locationNameInput) {
        dom.locationNameInput.value = draftLocationSuggestion;
      }
    }

    setMapStatus(`Konum seçildi: ${formatCoords(draftLat, draftLng)}`, false);
    updateStageMeta();
    renderQrLabel();
    closeMapPickerModal();
  }

  async function searchAddressOnMap() {
    if (!dom.modalMapSearchInput) return;
    const query = dom.modalMapSearchInput.value.trim();
    if (!query) {
      setModalMapStatus("Lütfen aramak için bir adres veya yer adı yazın.", true);
      return;
    }

    if (dom.modalMapSearchBtn) dom.modalMapSearchBtn.disabled = true;
    setModalMapStatus("Konum aranıyor...", false);

    try {
      const endpoint = `https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=tr&q=${encodeURIComponent(query)}`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Search failed");
      const results = await res.json();
      if (!results || !results.length) {
        setModalMapStatus("Adres bulunamadı. Farklı bir ifade deneyin veya haritadan el ile işaretleyin.", true);
        return;
      }

      const hit = results[0];
      const lat = parseFloat(hit.lat);
      const lng = parseFloat(hit.lon);
      moveModalPin(lat, lng, 17);

      const shortParts = String(hit.display_name || query).split(",").map((s) => s.trim()).filter(Boolean);
      draftLocationSuggestion = shortParts.slice(0, 3).join(", ").slice(0, 80);

      setModalMapStatus("Konum bulundu. Pini sürükleyip ince ayar yapabilir, ardından \"Bu Konumu Seç\"e tıklayabilirsiniz.", false);
    } catch (err) {
      setModalMapStatus("Harita aramasına ulaşılamadı. Haritaya tıklayarak pini kendiniz yerleştirebilirsiniz.", true);
    } finally {
      if (dom.modalMapSearchBtn) dom.modalMapSearchBtn.disabled = false;
    }
  }

  function locateUserOnMap() {
    if (!navigator.geolocation) {
      setModalMapStatus("Tarayıcınız konum servisini desteklemiyor.", true);
      return;
    }
    if (dom.modalMapLocateBtn) dom.modalMapLocateBtn.disabled = true;
    setModalMapStatus("Cihaz konumunuz alınıyor...", false);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        draftLocationSuggestion = "";
        moveModalPin(lat, lng, 17);
        setModalMapStatus(`Mevcut konumunuz bulundu (${formatCoords(lat, lng)}). "Bu Konumu Seç" ile onaylayın.`, false);
        if (dom.modalMapLocateBtn) dom.modalMapLocateBtn.disabled = false;
      },
      () => {
        setModalMapStatus("Konum izni alınamadı. Haritaya tıklayarak el ile işaretleyebilirsiniz.", true);
        if (dom.modalMapLocateBtn) dom.modalMapLocateBtn.disabled = false;
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  /* ------------------------------------------------------------------
     Canvas Helpers
     ------------------------------------------------------------------ */
  function getCanvasSize() {
    return studioState.shape === "circle" ? 1000 : 1200;
  }

  function setupStickerFrame(ctx, size, theme) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();

    if (studioState.shape === "circle") {
      // Dairesel 10 ml oto kokusu etiketi kesim alanı (dış köşeler şeffaf kalır)
      const r = size * 0.49;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (!theme.transparent && theme.bg) {
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, size, size);
      }

      // Zarif çift dairesel çerçeve
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r - 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = theme.borderInner;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, r - 38, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // 100 ml Kare oda kokusu etiketi
      if (!theme.transparent && theme.bg) {
        ctx.fillStyle = theme.bg;
        ctx.fillRect(0, 0, size, size);
      }

      const padOuter = 44;
      const padInner = 60;

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(padOuter, padOuter, size - padOuter * 2, size - padOuter * 2);

      ctx.strokeStyle = theme.borderInner;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(padInner, padInner, size - padInner * 2, size - padInner * 2);
    }
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawDiamondDivider(ctx, cx, y, halfWidth, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;

    // Sol ve sağ ince çizgi
    ctx.beginPath();
    ctx.moveTo(cx - halfWidth, y);
    ctx.lineTo(cx - 18, y);
    ctx.moveTo(cx + 18, y);
    ctx.lineTo(cx + halfWidth, y);
    ctx.stroke();

    // Ortada küçük baklava (elmas) motifi
    ctx.beginPath();
    ctx.moveTo(cx, y - 8);
    ctx.lineTo(cx + 8, y);
    ctx.lineTo(cx, y + 8);
    ctx.lineTo(cx - 8, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function wrapCenteredText(ctx, text, cx, startY, maxWidth, lineHeight, maxLines) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 0;

    const lines = [];
    let current = words[0];

    for (let i = 1; i < words.length; i++) {
      const testLine = current + " " + words[i];
      if (ctx.measureText(testLine).width <= maxWidth) {
        current = testLine;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);

    const finalLines = maxLines ? lines.slice(0, maxLines) : lines;
    const totalHeight = finalLines.length * lineHeight;
    let y = startY;
    for (let i = 0; i < finalLines.length; i++) {
      ctx.fillText(finalLines[i], cx, y);
      y += lineHeight;
    }
    return totalHeight;
  }

  /**
   * Kullanıcı henüz özel logo yüklemediyse varsayılan LUREVIA amblemini
   * saf vektör olarak çizer (file:// üzerinde canvas taint olmadan PNG indirilebilir).
   */
  function drawDefaultVectorLogo(ctx, cx, cy, boxWidth, boxHeight, theme) {
    ctx.save();
    const scale = Math.min(boxWidth / 220, boxHeight / 210);
    ctx.translate(cx, cy - 16 * scale);
    ctx.scale(scale, scale);

    // Amblem (64x78 koordinat sisteminden ortalanmış)
    ctx.save();
    ctx.translate(-56, -108);
    ctx.scale(1.75, 1.75);

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(32, 8, 3.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = theme.textPrimary;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(25.5, 9.2);
    ctx.bezierCurveTo(16.2, 11.4, 10, 19.6, 10, 30);
    ctx.lineTo(10, 63);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(38.5, 9.2);
    ctx.bezierCurveTo(47.8, 11.4, 54, 19.6, 54, 30);
    ctx.lineTo(54, 55);
    ctx.bezierCurveTo(54, 58.5, 51.2, 61, 47.4, 61);
    ctx.lineTo(40, 61);
    ctx.stroke();

    ctx.fillStyle = theme.textPrimary;
    ctx.fillRect(22, 25, 5.5, 34);
    ctx.beginPath();
    ctx.moveTo(19.5, 25);
    ctx.lineTo(29, 25);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Koku dalgaları (altın)
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(32, 54);
    ctx.bezierCurveTo(29.5, 47, 32.5, 41.5, 37.5, 38);
    ctx.bezierCurveTo(41.8, 35, 43.2, 31, 42.5, 26);
    ctx.bezierCurveTo(44.5, 31.2, 44.1, 36.8, 39.2, 40.8);
    ctx.bezierCurveTo(34.8, 44.3, 32.8, 48.8, 34.4, 54);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(31.5, 36.5);
    ctx.bezierCurveTo(32.2, 31.5, 36.2, 28.8, 37.8, 24.5);
    ctx.bezierCurveTo(38.6, 22.3, 38.4, 20, 37.5, 18);
    ctx.bezierCurveTo(39.8, 20.5, 40.3, 24.1, 38.6, 27.6);
    ctx.bezierCurveTo(36.8, 31.3, 33.4, 33, 31.5, 36.5);
    ctx.closePath();
    ctx.fill();

    // Alt dalga
    ctx.strokeStyle = theme.textPrimary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(9, 68);
    ctx.bezierCurveTo(19, 62.5, 29.5, 64, 38.5, 67.2);
    ctx.bezierCurveTo(46.2, 70, 52.2, 69, 57.5, 64.5);
    ctx.stroke();
    ctx.restore();

    // LUREVIA Wordmark
    ctx.fillStyle = theme.textPrimary;
    ctx.font = '500 44px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    drawSpacedText(ctx, "LUREVIA", 0, 74, 14);

    ctx.restore();
  }

  function drawSpacedText(ctx, text, cx, y, spacing) {
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalWidth =
      widths.reduce((sum, w) => sum + w, 0) + spacing * Math.max(0, chars.length - 1);
    let x = cx - totalWidth / 2;
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], x + widths[i] / 2, y);
      x += widths[i] + spacing;
    }
  }

  /* ------------------------------------------------------------------
     Render 1: Ön Yüz Etiketi (Logo + Slogan + Koku Amblemi/İsmi)
     ------------------------------------------------------------------ */
  function renderFrontLabel() {
    if (!dom.frontCanvas) return;
    const size = getCanvasSize();
    const theme = THEMES[studioState.theme] || THEMES.ivory;
    const isCircle = studioState.shape === "circle";

    dom.frontCanvas.width = size;
    dom.frontCanvas.height = size;
    const ctx = dom.frontCanvas.getContext("2d");

    setupStickerFrame(ctx, size, theme);

    const cx = size / 2;
    const hasSlogan = Boolean(studioState.slogan.trim());
    const showScent = studioState.scentDisplay !== "none";
    const showEmblem = studioState.scentDisplay === "both" || studioState.scentDisplay === "emblem";
    const showName = studioState.scentDisplay === "both" || studioState.scentDisplay === "name";
    const scent = getSelectedScent();
    const scaleFactor = studioState.logoScale / 100;

    // Logo kutu alanı — slogan ve koku bandına göre dengeli dikey yerleşim
    let maxLogoW = (isCircle ? size * 0.62 : size * 0.72) * scaleFactor;
    let maxLogoH;
    let logoCenterY;

    if (hasSlogan && showScent) {
      maxLogoH = (isCircle ? size * 0.35 : size * 0.42) * scaleFactor;
      logoCenterY = isCircle ? size * 0.345 : size * 0.34;
    } else if (hasSlogan) {
      maxLogoH = (isCircle ? size * 0.42 : size * 0.5) * scaleFactor;
      logoCenterY = isCircle ? size * 0.4 : size * 0.41;
    } else if (showScent) {
      maxLogoH = (isCircle ? size * 0.44 : size * 0.52) * scaleFactor;
      logoCenterY = isCircle ? size * 0.39 : size * 0.41;
    } else {
      maxLogoH = size * 0.64 * scaleFactor;
      logoCenterY = size * 0.5;
    }

    if (studioState.uploadedImage) {
      const img = studioState.uploadedImage;
      const ratio = Math.min(maxLogoW / img.naturalWidth, maxLogoH / img.naturalHeight);
      const drawW = img.naturalWidth * ratio;
      const drawH = img.naturalHeight * ratio;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, cx - drawW / 2, logoCenterY - drawH / 2, drawW, drawH);
    } else {
      drawDefaultVectorLogo(ctx, cx, logoCenterY, maxLogoW, maxLogoH, theme);
    }

    // İnce ayraç + Slogan
    if (hasSlogan) {
      const dividerY = showScent
        ? (isCircle ? size * 0.565 : size * 0.595)
        : (isCircle ? size * 0.655 : size * 0.705);
      drawDiamondDivider(ctx, cx, dividerY, isCircle ? 105 : 165, theme.accent);

      ctx.fillStyle = theme.textPrimary;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const fontSize = isCircle ? 30 : 40;
      const lineHeight = Math.round(fontSize * 1.28);
      const maxTextWidth = isCircle ? size * 0.66 : size * 0.78;
      ctx.font = `italic 500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;

      wrapCenteredText(
        ctx,
        studioState.slogan.trim(),
        cx,
        dividerY + (isCircle ? 20 : 28),
        maxTextWidth,
        lineHeight,
        2
      );
    }

    // Koku Türü İmza Bandı (Amblem ve/veya İsim)
    if (showScent && scent) {
      const scentNameUpper = scent.name.toLocaleUpperCase("tr-TR");
      const badgeCenterY = hasSlogan
        ? (isCircle ? size * 0.795 : size * 0.815)
        : (isCircle ? size * 0.745 : size * 0.785);

      // Slogan yoksa ince ayraç çizgisi ekle
      if (!hasSlogan) {
        drawDiamondDivider(ctx, cx, badgeCenterY - (isCircle ? 62 : 74), isCircle ? 105 : 165, theme.accent);
      } else {
        // Slogan ile koku bandı arasında zarif çok ince yatay çizgi
        ctx.save();
        ctx.strokeStyle = theme.borderInner;
        ctx.lineWidth = 1.5;
        const sepW = isCircle ? 95 : 140;
        const sepY = badgeCenterY - (showEmblem && showName ? (isCircle ? 52 : 62) : (isCircle ? 42 : 48));
        ctx.beginPath();
        ctx.moveTo(cx - sepW, sepY);
        ctx.lineTo(cx + sepW, sepY);
        ctx.stroke();
        ctx.restore();
      }

      if (showEmblem && showName) {
        // Üstte zarif botanik koku amblemi, hemen altında geniş aralıklı koku adı
        const emblemR = isCircle ? 24 : 30;
        drawScentEmblem(ctx, scent.id, cx, badgeCenterY - (isCircle ? 18 : 22), emblemR, theme.accent);

        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `600 ${isCircle ? 22 : 27}px "Plus Jakarta Sans", sans-serif`;
        drawSpacedText(ctx, scentNameUpper, cx, badgeCenterY + (isCircle ? 28 : 34), isCircle ? 5 : 7);
      } else if (showEmblem) {
        const emblemR = isCircle ? 32 : 40;
        drawScentEmblem(ctx, scent.id, cx, badgeCenterY + 4, emblemR, theme.accent);
      } else if (showName) {
        ctx.fillStyle = theme.textPrimary;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `600 ${isCircle ? 25 : 31}px "Plus Jakarta Sans", sans-serif`;
        drawSpacedText(ctx, scentNameUpper, cx, badgeCenterY + 6, isCircle ? 6 : 8);
      }
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------
     Render 2: Arka Yüz Etiketi (WhatsApp veya Google Maps Adres Karekod)
     ------------------------------------------------------------------ */
  function drawWhatsappBubbleIcon(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.28 * Math.PI, 2.02 * Math.PI);
    ctx.lineTo(cx - r * 0.95, cy + r * 0.98);
    ctx.closePath();
    ctx.stroke();

    // İç ahize detayı
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0.75 * Math.PI, 1.85 * Math.PI, true);
    ctx.stroke();
    ctx.restore();
  }

  function drawLocationPinIcon(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.2, r * 0.78, Math.PI * 0.85, Math.PI * 2.15, false);
    ctx.quadraticCurveTo(cx + r * 0.55, cy + r * 0.65, cx, cy + r * 1.15);
    ctx.quadraticCurveTo(cx - r * 0.55, cy + r * 0.65, cx - r * 0.7, cy + r * 0.16);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.2, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function createQrMatrixSafe(url) {
    try {
      return window.LureviaQR.create(url, "M");
    } catch (err) {
      try {
        return window.LureviaQR.create(url, "L");
      } catch (err2) {
        return null;
      }
    }
  }

  function renderQrLabel() {
    if (!dom.qrCanvas || !window.LureviaQR) return;
    const size = getCanvasSize();
    const theme = THEMES[studioState.theme] || THEMES.ivory;
    const isCircle = studioState.shape === "circle";
    const isLocation = studioState.qrMode === "location";

    dom.qrCanvas.width = size;
    dom.qrCanvas.height = size;
    const ctx = dom.qrCanvas.getContext("2d");

    setupStickerFrame(ctx, size, theme);

    const cx = size / 2;
    let qrPayload;
    let headerLabel;
    let footerMainText;
    let footerSubText;

    if (isLocation) {
      const loc = resolveLocationQrData();
      qrPayload = loc.url;
      headerLabel = "KONUM & ADRES";
      footerMainText = loc.displayText;
      footerSubText = "Karekodu okutarak Google Maps'te açın";
    } else {
      const normalizedDigits = normalizeWhatsappNumber(studioState.phone);
      qrPayload = getWhatsappUrl();
      headerLabel = "WHATSAPP İLETİŞİM";
      footerMainText = formatDisplayPhone(studioState.phone, normalizedDigits);
      footerSubText = "Karekodu okutarak WhatsApp'tan ulaşın";
    }

    // Üst başlık ve ikon
    const headerY = isCircle ? size * 0.165 : size * 0.14;
    if (isLocation) {
      drawLocationPinIcon(ctx, cx, headerY - 12, isCircle ? 17 : 21, theme.accent);
    } else {
      drawWhatsappBubbleIcon(ctx, cx, headerY - 12, isCircle ? 18 : 22, theme.accent);
    }

    ctx.fillStyle = theme.textPrimary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 ${isCircle ? 21 : 25}px "Plus Jakarta Sans", sans-serif`;
    drawSpacedText(ctx, headerLabel, cx, headerY + (isCircle ? 28 : 34), 4);

    // Karekod matrisi oluştur (ISO 18004 sessiz bölge uyumu için 3 modül + plaka boşluğu)
    const qr = createQrMatrixSafe(qrPayload);
    const qrBoxSize = isCircle ? Math.round(size * 0.45) : Math.round(size * 0.5);
    const platePad = isCircle ? 14 : 20;

    if (!qr) {
      const fallbackX = Math.round(cx - qrBoxSize / 2);
      const fallbackY = Math.round(size * (isCircle ? 0.49 : 0.495) - qrBoxSize / 2);
      ctx.save();
      drawRoundedRect(ctx, fallbackX, fallbackY, qrBoxSize, qrBoxSize, 18);
      ctx.fillStyle = theme.qrLight;
      ctx.fill();
      ctx.strokeStyle = "#9e2d2d";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#9e2d2d";
      ctx.font = `600 ${isCircle ? 22 : 26}px "Plus Jakarta Sans", sans-serif`;
      ctx.textBaseline = "top";
      wrapCenteredText(
        ctx,
        "Bağlantı karekod için çok uzun. Haritadan pin seçin veya Google Maps kısa linki kullanın.",
        cx,
        fallbackY + qrBoxSize * 0.34,
        qrBoxSize * 0.82,
        isCircle ? 32 : 38,
        4
      );
      ctx.restore();
      return;
    }

    const quietModules = 3;
    const totalModules = qr.size + quietModules * 2;
    const cellSize = Math.max(1, Math.floor(qrBoxSize / totalModules));
    const actualQrSize = cellSize * totalModules;
    const qrX = Math.round(cx - actualQrSize / 2);
    const qrY = Math.round(size * (isCircle ? 0.485 : 0.49) - actualQrSize / 2);

    // Cam şişe ve koyu temalarda da %100 okunabilirlik için yüksek kontrastlı karekod plakası
    ctx.save();
    drawRoundedRect(
      ctx,
      qrX - platePad,
      qrY - platePad,
      actualQrSize + platePad * 2,
      actualQrSize + platePad * 2,
      18
    );
    ctx.fillStyle = theme.qrLight;
    ctx.fill();
    ctx.strokeStyle = theme.borderInner;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Karekod modüllerini keskin piksellerle çiz
    ctx.fillStyle = theme.qrDark;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect(
            qrX + (c + quietModules) * cellSize,
            qrY + (r + quietModules) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }

    // Alt metin (telefon veya adres/konum) ve tarama notu
    const footerStartY = qrY + actualQrSize + platePad + (isCircle ? 26 : 38);
    ctx.fillStyle = theme.textPrimary;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    if (isLocation) {
      const locFontSize = footerMainText.length > 34 ? (isCircle ? 20 : 24) : (isCircle ? 23 : 29);
      const locLineHeight = Math.round(locFontSize * 1.24);
      const maxLocWidth = isCircle ? size * 0.64 : size * 0.8;
      ctx.font = `600 ${locFontSize}px "Plus Jakarta Sans", sans-serif`;
      const textHeight = wrapCenteredText(ctx, footerMainText, cx, footerStartY, maxLocWidth, locLineHeight, 2);

      ctx.fillStyle = theme.textSecondary;
      ctx.font = `500 ${isCircle ? 17 : 22}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(footerSubText, cx, footerStartY + textHeight + (isCircle ? 10 : 14));
    } else {
      ctx.font = `600 ${isCircle ? 27 : 34}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(footerMainText, cx, footerStartY);

      ctx.fillStyle = theme.textSecondary;
      ctx.font = `500 ${isCircle ? 19 : 23}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(footerSubText, cx, footerStartY + (isCircle ? 38 : 48));
    }

    ctx.restore();
  }

  function updateStageMeta() {
    const size = getCanvasSize();
    const shapeLabel = studioState.shape === "circle" ? "10 ml Yuvarlak" : "100 ml Kare";
    const dimText = `${size} × ${size} px · ${shapeLabel}`;
    const isLocation = studioState.qrMode === "location";

    if (dom.frontDimBadge) dom.frontDimBadge.textContent = dimText;
    if (dom.qrDimBadge) dom.qrDimBadge.textContent = dimText;

    const showChecker = studioState.theme === "transparent" || studioState.shape === "circle";
    [dom.frontStage, dom.qrStage].forEach((stage) => {
      if (!stage) return;
      stage.classList.toggle("checkerboard", showChecker);
      stage.classList.toggle("circle-mode", studioState.shape === "circle");
    });

    if (dom.qrWhatsappFields) dom.qrWhatsappFields.hidden = isLocation;
    if (dom.qrLocationFields) dom.qrLocationFields.hidden = !isLocation;

    if (dom.qrCardTitle) {
      dom.qrCardTitle.textContent = isLocation
        ? "Adres & Konum Karekod Etiketi"
        : "WhatsApp Karekod Etiketi";
    }
    if (dom.downloadQrBtn) {
      dom.downloadQrBtn.textContent = isLocation
        ? "Adres Karekodunu İndir (PNG)"
        : "WhatsApp Karekodunu İndir (PNG)";
    }

    if (dom.qrTargetLink) {
      const url = getWhatsappUrl();
      dom.qrTargetLink.href = url;
      dom.qrTargetLink.textContent = url;
    }

    if (dom.locationQrTargetLink) {
      const loc = resolveLocationQrData();
      dom.locationQrTargetLink.href = loc.url;
      dom.locationQrTargetLink.textContent = loc.url;
    }
  }

  function renderAll() {
    updateStageMeta();
    renderFrontLabel();
    renderQrLabel();
  }

  /* ------------------------------------------------------------------
     File Upload & Downloads
     ------------------------------------------------------------------ */
  function handleLogoFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = function (event) {
      const dataUrl = event.target.result;
      const img = new Image();
      img.onload = function () {
        studioState.uploadedImage = img;
        studioState.uploadedFileName = file.name;
        dom.uploadedLogoThumb.src = dataUrl;
        dom.uploadedLogoName.textContent = file.name;
        dom.dropzoneDefault.hidden = true;
        dom.dropzoneLoaded.hidden = false;
        renderFrontLabel();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function clearUploadedLogo() {
    studioState.uploadedImage = null;
    studioState.uploadedFileName = "";
    dom.logoInput.value = "";
    dom.uploadedLogoThumb.src = "";
    dom.dropzoneLoaded.hidden = true;
    dom.dropzoneDefault.hidden = false;
    renderFrontLabel();
  }

  function downloadCanvasAsPng(canvas, filename) {
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function getSuffix() {
    return studioState.shape === "circle" ? "10ml-oto" : "100ml-oda";
  }

  function getFrontFilename() {
    const scentSlug = studioState.scentDisplay !== "none" ? `-${studioState.scentId}` : "";
    return `logo-slogan${scentSlug}-etiket-${getSuffix()}.png`;
  }

  function getQrFilename() {
    const prefix = studioState.qrMode === "location" ? "adres-karekod" : "whatsapp-karekod";
    return `${prefix}-etiket-${getSuffix()}.png`;
  }

  /* ------------------------------------------------------------------
     Event Listeners & Initialization
     ------------------------------------------------------------------ */
  function bindEvents() {
    if (dom.dropzone && dom.logoInput) {
      dom.dropzone.addEventListener("click", (event) => {
        if (event.target === dom.clearLogoBtn) return;
        dom.logoInput.click();
      });

      dom.logoInput.addEventListener("change", () => {
        if (dom.logoInput.files && dom.logoInput.files[0]) {
          handleLogoFile(dom.logoInput.files[0]);
        }
      });

      dom.dropzone.addEventListener("dragover", (event) => {
        event.preventDefault();
        dom.dropzone.classList.add("drag-over");
      });

      dom.dropzone.addEventListener("dragleave", () => {
        dom.dropzone.classList.remove("drag-over");
      });

      dom.dropzone.addEventListener("drop", (event) => {
        event.preventDefault();
        dom.dropzone.classList.remove("drag-over");
        if (event.dataTransfer.files && event.dataTransfer.files[0]) {
          handleLogoFile(event.dataTransfer.files[0]);
        }
      });
    }

    if (dom.clearLogoBtn) {
      dom.clearLogoBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        clearUploadedLogo();
      });
    }

    if (dom.logoScaleRange) {
      dom.logoScaleRange.addEventListener("input", () => {
        studioState.logoScale = Number(dom.logoScaleRange.value);
        if (dom.logoScaleValue) {
          dom.logoScaleValue.textContent = `%${studioState.logoScale}`;
        }
        renderFrontLabel();
      });
    }

    if (dom.sloganInput) {
      dom.sloganInput.addEventListener("input", () => {
        studioState.slogan = dom.sloganInput.value;
        renderFrontLabel();
      });
    }

    if (dom.scentSelect) {
      dom.scentSelect.addEventListener("change", () => {
        studioState.scentId = dom.scentSelect.value;
        renderFrontLabel();
      });
    }

    if (dom.scentDisplaySelect) {
      dom.scentDisplaySelect.addEventListener("change", () => {
        studioState.scentDisplay = dom.scentDisplaySelect.value;
        renderFrontLabel();
      });
    }

    document.querySelectorAll("[data-qr-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioState.qrMode = btn.dataset.qrMode;
        document.querySelectorAll("[data-qr-mode]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        updateStageMeta();
        renderQrLabel();
        if (studioState.qrMode === "location") {
          initLocationMap();
        }
      });
    });

    if (dom.phoneInput) {
      dom.phoneInput.addEventListener("input", () => {
        studioState.phone = dom.phoneInput.value;
        updateStageMeta();
        renderQrLabel();
      });
    }

    if (dom.locationNameInput) {
      dom.locationNameInput.addEventListener("input", () => {
        studioState.locationName = dom.locationNameInput.value;
        updateStageMeta();
        renderQrLabel();
      });
    }

    if (dom.mapsInput) {
      dom.mapsInput.addEventListener("input", () => {
        studioState.mapsInput = dom.mapsInput.value;
        const extracted = extractCoordsFromText(studioState.mapsInput);
        if (extracted) {
          moveMapPin(extracted.lat, extracted.lng);
          setMapStatus(`Koordinat algılandı: ${formatCoords(extracted.lat, extracted.lng)}`, false);
        } else {
          setMapStatus("", false);
        }
        updateStageMeta();
        renderQrLabel();
      });
    }

    if (dom.openMapModalBtn) {
      dom.openMapModalBtn.addEventListener("click", openMapPickerModal);
    }

    if (dom.openMapModalTrigger) {
      dom.openMapModalTrigger.addEventListener("click", openMapPickerModal);
      dom.openMapModalTrigger.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMapPickerModal();
        }
      });
    }

    if (dom.mapModalCloseBtn) {
      dom.mapModalCloseBtn.addEventListener("click", closeMapPickerModal);
    }

    if (dom.mapModalCancelBtn) {
      dom.mapModalCancelBtn.addEventListener("click", closeMapPickerModal);
    }

    if (dom.mapModalConfirmBtn) {
      dom.mapModalConfirmBtn.addEventListener("click", confirmMapPickerSelection);
    }

    if (dom.mapPickerModal) {
      dom.mapPickerModal.addEventListener("click", (event) => {
        if (event.target === dom.mapPickerModal) {
          closeMapPickerModal();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dom.mapPickerModal && !dom.mapPickerModal.hidden) {
        closeMapPickerModal();
      }
    });

    if (dom.modalMapSearchBtn) {
      dom.modalMapSearchBtn.addEventListener("click", searchAddressOnMap);
    }

    if (dom.modalMapSearchInput) {
      dom.modalMapSearchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          searchAddressOnMap();
        }
      });
    }

    if (dom.modalMapLocateBtn) {
      dom.modalMapLocateBtn.addEventListener("click", locateUserOnMap);
    }

    document.querySelectorAll("[data-label-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioState.shape = btn.dataset.labelShape;
        document.querySelectorAll("[data-label-shape]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderAll();
      });
    });

    document.querySelectorAll("[data-label-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        studioState.theme = btn.dataset.labelTheme;
        document.querySelectorAll("[data-label-theme]").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderAll();
      });
    });

    if (dom.downloadFrontBtn) {
      dom.downloadFrontBtn.addEventListener("click", () => {
        downloadCanvasAsPng(dom.frontCanvas, getFrontFilename());
      });
    }

    if (dom.downloadQrBtn) {
      dom.downloadQrBtn.addEventListener("click", () => {
        downloadCanvasAsPng(dom.qrCanvas, getQrFilename());
      });
    }

    if (dom.downloadBothBtn) {
      dom.downloadBothBtn.addEventListener("click", () => {
        downloadCanvasAsPng(dom.frontCanvas, getFrontFilename());
        setTimeout(() => {
          downloadCanvasAsPng(dom.qrCanvas, getQrFilename());
        }, 280);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    cacheDom();
    if (!dom.frontCanvas || !dom.qrCanvas) return;

    // Koku türü açılır listesini SCENTS kataloğundan doldur
    if (dom.scentSelect && typeof SCENTS !== "undefined" && Array.isArray(SCENTS)) {
      dom.scentSelect.innerHTML = SCENTS.map(
        (scent) => `<option value="${scent.id}">${scent.name}</option>`
      ).join("");
      studioState.scentId = SCENTS[0].id;
      dom.scentSelect.value = studioState.scentId;
    }

    // Varsayılanları SITE_CONFIG'ten senkronize et
    if (typeof SITE_CONFIG !== "undefined") {
      studioState.slogan = SITE_CONFIG.tagline || studioState.slogan;
      studioState.phone = SITE_CONFIG.phoneDisplay || studioState.phone;
      studioState.locationName = SITE_CONFIG.location || studioState.locationName;
      if (dom.sloganInput) dom.sloganInput.value = studioState.slogan;
      if (dom.phoneInput) dom.phoneInput.value = studioState.phone;
      if (dom.locationNameInput) dom.locationNameInput.value = studioState.locationName;
    }

    bindEvents();
    renderAll();

    // Google Fonts yüklendiğinde canvas yazı tiplerini tazele
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderAll();
      });
    }
  });
})();
