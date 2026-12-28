/* -------------------------------------------------------------------------
 * Orbit Mobiles — Shared Client Script (orbitmobiles.uk)
 * Drives accessible mobile nav, pausable hero carousel, 32-model quote/
 * enquiry router, and mobile Call/Text shop chooser dialog.
 * ------------------------------------------------------------------------- */

const ORBIT_SHOPS = {
  syston: {
    name: 'Orbit Mobiles Syston',
    shortName: 'Syston',
    address: '8 Town Square, Syston, LE7 1GZ',
    phoneDisplay: '07708 877665',
    tel: '07708877665',
    sms: '+447708877665',
    whatsapp: '447708877665',
    email: 'orbitmobilessyston@gmail.com',
    hours: 'Mon–Sat 10:00–17:30 · Sun 10:30–17:30',
    mapUrl: 'https://maps.app.goo.gl/3svjeAL4McvLhqTK9'
  },
  leicester: {
    name: 'Orbit Mobiles Leicester',
    shortName: 'Leicester',
    address: '222 Narborough Road, Leicester, LE3 2AN',
    phoneDisplay: '07502 223335',
    tel: '07502223335',
    sms: '+447502223335',
    whatsapp: '447502223335',
    email: 'orbitmobilesleicester@gmail.com',
    hours: 'Mon–Sun 10:30–18:30',
    mapUrl: 'https://share.google/5F9slbvE9aoVmUz2h'
  }
};

/* Full 32-model iPhone list (iPhone 11 to iPhone 18 Pro Max + iPhone Duo) grouped by generation */
const IPHONE_MODELS_GROUPED = [
  { group: 'iPhone 18', models: ['iPhone 18 Pro', 'iPhone 18 Pro Max', 'iPhone Duo (folding)'] },
  { group: 'iPhone 17', models: ['iPhone 17e', 'iPhone 17', 'iPhone Air', 'iPhone 17 Pro', 'iPhone 17 Pro Max'] },
  { group: 'iPhone 16', models: ['iPhone 16e', 'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max'] },
  { group: 'iPhone 15', models: ['iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max'] },
  { group: 'iPhone 14', models: ['iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max'] },
  { group: 'iPhone 13', models: ['iPhone 13 mini', 'iPhone 13', 'iPhone 13 Pro', 'iPhone 13 Pro Max'] },
  { group: 'iPhone 12', models: ['iPhone 12 mini', 'iPhone 12', 'iPhone 12 Pro', 'iPhone 12 Pro Max'] },
  { group: 'iPhone 11', models: ['iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max'] }
];

const OLDER_IPHONE_MODELS = ['iPhone XS Max', 'iPhone XS', 'iPhone XR', 'iPhone X', 'iPhone 8 Plus', 'iPhone 8', 'iPhone SE (2nd/3rd gen)'];

const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>';

function populateIphoneSelect(selectEl, includeOlder) {
  if (!selectEl) return;
  const placeholder = selectEl.dataset.placeholder || 'Select iPhone model…';
  selectEl.innerHTML = '';

  const defOpt = document.createElement('option');
  defOpt.value = '';
  defOpt.textContent = placeholder;
  selectEl.appendChild(defOpt);

  IPHONE_MODELS_GROUPED.forEach(({ group, models }) => {
    const optGroup = document.createElement('optgroup');
    optGroup.label = group;
    models.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      optGroup.appendChild(opt);
    });
    selectEl.appendChild(optGroup);
  });

  if (includeOlder) {
    const olderGroup = document.createElement('optgroup');
    olderGroup.label = 'Earlier Models (from iPhone 8)';
    OLDER_IPHONE_MODELS.forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      olderGroup.appendChild(opt);
    });
    selectEl.appendChild(olderGroup);
  }

  if (selectEl.dataset.includeOther === 'true') {
    const otherGroup = document.createElement('optgroup');
    otherGroup.label = 'Other Devices';
    ['Apple Watch Series 8 or newer', 'Samsung / Google Pixel / Other Android', 'iPad / Tablet', 'Laptop / MacBook', 'Game Console', 'Other / Not sure'].forEach((label) => {
      const opt = document.createElement('option');
      opt.value = label;
      opt.textContent = label;
      otherGroup.appendChild(opt);
    });
    selectEl.appendChild(otherGroup);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // --- ACCESSIBLE MOBILE NAVIGATION MENU ---
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const navLinks = document.getElementById('nav-links');

  if (menuToggle && navLinks) {
    const closeMenu = (returnFocus = false) => {
      menuToggle.classList.remove('open');
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      if (returnFocus) menuToggle.focus();
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) {
        const firstLink = navLinks.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu(true);
      }
    });
  }

  // --- ACCESSIBLE, PAUSABLE HERO CAROUSEL (Homepage only) ---
  const heroSection = document.getElementById('hero-section');
  const track = document.getElementById('carousel-track');
  if (heroSection && track) {
    const slides = Array.from(track.children);
    const nextButton = document.getElementById('slide-next');
    const prevButton = document.getElementById('slide-prev');
    const pauseButton = document.getElementById('carousel-pause');
    const dotsContainer = document.getElementById('carousel-dots');
    const dots = dotsContainer ? Array.from(dotsContainer.children) : [];
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentIndex = 0;
    const slideCount = slides.length;
    let slideInterval = null;
    let userPaused = prefersReduced;
    let hoverPaused = false;

    const syncPauseButton = () => {
      if (!pauseButton) return;
      pauseButton.innerHTML = userPaused ? ICON_PLAY : ICON_PAUSE;
      pauseButton.setAttribute('aria-pressed', String(userPaused));
      pauseButton.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    };

    const updateSlidePosition = (index) => {
      track.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle('active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === index;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-current', active ? 'true' : 'false');
      });
      currentIndex = index;
    };

    const nextSlide = () => updateSlidePosition((currentIndex + 1) % slideCount);
    const prevSlide = () => updateSlidePosition((currentIndex - 1 + slideCount) % slideCount);

    const stopAutoplay = () => {
      if (slideInterval) {
        clearInterval(slideInterval);
        slideInterval = null;
      }
    };

    const startAutoplay = () => {
      stopAutoplay();
      if (userPaused || hoverPaused) return;
      slideInterval = setInterval(nextSlide, 6000);
    };

    if (nextButton) nextButton.addEventListener('click', () => { nextSlide(); startAutoplay(); });
    if (prevButton) prevButton.addEventListener('click', () => { prevSlide(); startAutoplay(); });
    if (pauseButton) {
      pauseButton.addEventListener('click', () => {
        userPaused = !userPaused;
        syncPauseButton();
        if (userPaused) stopAutoplay(); else startAutoplay();
      });
    }
    if (dotsContainer) {
      dotsContainer.addEventListener('click', (e) => {
        const dot = e.target.closest('.dot');
        if (!dot) return;
        updateSlidePosition(parseInt(dot.dataset.slide, 10));
        startAutoplay();
      });
    }

    heroSection.addEventListener('mouseenter', () => { hoverPaused = true; stopAutoplay(); });
    heroSection.addEventListener('mouseleave', () => { hoverPaused = false; startAutoplay(); });
    heroSection.addEventListener('focusin', () => { hoverPaused = true; stopAutoplay(); });
    heroSection.addEventListener('focusout', (e) => {
      if (!heroSection.contains(e.relatedTarget)) { hoverPaused = false; startAutoplay(); }
    });
    heroSection.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { nextSlide(); startAutoplay(); }
      if (e.key === 'ArrowLeft') { prevSlide(); startAutoplay(); }
    });

    // Touch swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) nextSlide(); else prevSlide();
        startAutoplay();
      }
    }, { passive: true });

    syncPauseButton();
    updateSlidePosition(0);
    startAutoplay();
  }

  // --- POPULATE ALL 32-MODEL IPHONE SELECTS ---
  document.querySelectorAll('select[data-iphone-list="true"]').forEach((sel) => {
    populateIphoneSelect(sel, sel.dataset.includeOlder !== 'false');
  });

  // --- SHOP-ROUTED ENQUIRY & QUOTE FORMS ---
  document.querySelectorAll('form[data-quote-form="true"]').forEach((form) => {
    const mode = form.dataset.mode || 'repair';
    const fixedShop = form.dataset.fixedShop || '';
    const shopField = form.querySelector('[name="shop"]');
    const deviceField = form.querySelector('[name="device_type"]');
    const modelField = form.querySelector('[name="model"]');
    const modelOtherWrap = form.querySelector('[data-model-other-wrap]');
    const modelOtherField = form.querySelector('[name="model_other"]');
    const iphoneSelectWrap = form.querySelector('[data-iphone-select-wrap]');
    const faultField = form.querySelector('[name="fault"]');
    const prefField = form.querySelector('[name="preference"]');
    const conditionField = form.querySelector('[name="condition"]');
    const storageField = form.querySelector('[name="storage"]');
    const batteryHealthField = form.querySelector('[name="battery_health"]');
    const materialField = form.querySelector('[name="material"]');
    const fileStatusField = form.querySelector('[name="file_status"]');
    const nameField = form.querySelector('[name="name"]');
    const notesField = form.querySelector('[name="notes"]');
    const previewEl = form.querySelector('[data-quote-preview]');
    const estimateEl = form.querySelector('[data-quote-estimate]');
    const statusEl = form.querySelector('[data-quote-status]');
    const callBtn = form.querySelector('[data-action="call"]');
    const waBtn = form.querySelector('[data-action="whatsapp"]');
    const smsBtn = form.querySelector('[data-action="sms"]');
    const emailBtn = form.querySelector('[data-action="email"]');

    const getShopKey = () => {
      if (fixedShop && ORBIT_SHOPS[fixedShop]) return fixedShop;
      return (shopField && ORBIT_SHOPS[shopField.value]) ? shopField.value : '';
    };

    const getModelLabel = () => {
      if (deviceField && deviceField.value && deviceField.value !== 'iPhone') {
        return (modelOtherField && modelOtherField.value.trim()) ? `${deviceField.value} (${modelOtherField.value.trim()})` : deviceField.value;
      }
      if (modelField && modelField.value) return modelField.value;
      if (modelOtherField && modelOtherField.value.trim()) return modelOtherField.value.trim();
      return '';
    };

    const updateDeviceVisibility = () => {
      if (!deviceField) return;
      const isIphone = deviceField.value === 'iPhone' || deviceField.value === '';
      if (iphoneSelectWrap) iphoneSelectWrap.hidden = !isIphone;
      if (modelOtherWrap) modelOtherWrap.hidden = isIphone;
    };

    const buildMessage = () => {
      const shopKey = getShopKey();
      const shop = shopKey ? ORBIT_SHOPS[shopKey] : null;
      const model = getModelLabel();
      const lines = [];

      if (mode === 'sell') {
        lines.push(`Hi Orbit Mobiles${shop ? ` ${shop.shortName}` : ''}, I'd like a guide price to sell/trade in a device:`);
        if (model) lines.push(`Model: ${model}`);
        if (storageField && storageField.value) lines.push(`Storage: ${storageField.value}`);
        if (conditionField && conditionField.value) lines.push(`Condition: ${conditionField.value}`);
        if (batteryHealthField && batteryHealthField.value.trim()) lines.push(`Battery health: ${batteryHealthField.value.trim()}`);
      } else if (mode === '3dprint') {
        lines.push(`Hi Orbit Mobiles${shop ? ` ${shop.shortName}` : ''}, I'd like a quote for 3D printing:`);
        if (materialField && materialField.value) lines.push(`Material/Type: ${materialField.value}`);
        if (fileStatusField && fileStatusField.value) lines.push(`File status: ${fileStatusField.value}`);
        if (notesField && notesField.value.trim()) lines.push(`Project details: ${notesField.value.trim()}`);
      } else {
        lines.push(`Hi Orbit Mobiles${shop ? ` ${shop.shortName}` : ''}, I'd like a repair quote:`);
        if (model) lines.push(`Device / Model: ${model}`);
        if (faultField && faultField.value) lines.push(`Fault / Service: ${faultField.value}`);
        if (prefField && prefField.value) lines.push(`Part preference: ${prefField.value}`);
        if (batteryHealthField && batteryHealthField.value.trim()) lines.push(`Battery health: ${batteryHealthField.value.trim()}`);
      }

      if (mode !== '3dprint' && notesField && notesField.value.trim()) {
        lines.push(`Notes: ${notesField.value.trim()}`);
      }
      if (nameField && nameField.value.trim()) {
        lines.push(`Name: ${nameField.value.trim()}`);
      }
      if (shop) lines.push(`Preferred shop: ${shop.name}`);
      if (mode === '3dprint') {
        lines.push('(I can attach my STL/OBJ/3MF file or photo in this chat/email.)');
      }
      return lines.join('\n');
    };

    const setActionState = (btn, href, label) => {
      if (!btn) return;
      if (href) {
        btn.setAttribute('href', href);
        btn.removeAttribute('role');
        btn.removeAttribute('tabindex');
        btn.setAttribute('aria-disabled', 'false');
      } else {
        btn.removeAttribute('href');
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('aria-disabled', 'true');
      }
      btn.textContent = label;
    };

    const updateEstimateAndLinks = () => {
      updateDeviceVisibility();
      const shopKey = getShopKey();
      const shop = shopKey ? ORBIT_SHOPS[shopKey] : null;
      const msg = buildMessage();
      const encoded = encodeURIComponent(msg);

      if (estimateEl) {
        const isIphoneScreen = (
          mode === 'screen' ||
          (mode === 'repair' && (!deviceField || deviceField.value === 'iPhone') && faultField && faultField.value === 'Screen Replacement')
        );
        if (isIphoneScreen) {
          estimateEl.innerHTML = '<strong>Indicative starting point: from £25 (iPhone 8 onwards)</strong><span>Exact price is confirmed by the shop per model and part choice (genuine vs aftermarket) before work starts.</span>';
        } else if (mode === 'sell') {
          estimateEl.innerHTML = '<strong>Guide price on enquiry · Firm offer in person only</strong><span>No obligation. Bring photo ID and sign out of iCloud / Find My before coming in for a final offer.</span>';
        } else if (mode === '3dprint') {
          estimateEl.innerHTML = '<strong>Quote by file, material &amp; print time</strong><span>Send your STL/OBJ/3MF file or dimensions via WhatsApp or email and we will confirm a price before printing.</span>';
        } else {
          estimateEl.innerHTML = '<strong>Quote by model &amp; part choice</strong><span>Exact price is confirmed by the shop before any work starts. No fix, no fee diagnostics.</span>';
        }
      }

      if (previewEl) previewEl.textContent = msg;

      if (shop) {
        if (shopField) {
          shopField.classList.remove('field-invalid');
          shopField.removeAttribute('aria-invalid');
        }
        const subject = encodeURIComponent(
          mode === 'sell' ? `Sell My Phone Enquiry — ${shop.shortName}` :
          mode === '3dprint' ? `3D Printing Quote — ${shop.shortName}` :
          `Repair Quote Enquiry — ${shop.shortName}`
        );
        setActionState(waBtn, `https://wa.me/${shop.whatsapp}?text=${encoded}`, `WhatsApp ${shop.shortName}`);
        setActionState(smsBtn, `sms:${shop.sms}?&body=${encoded}`, `Text ${shop.shortName}`);
        setActionState(emailBtn, `mailto:${shop.email}?subject=${subject}&body=${encoded}`, `Email ${shop.shortName}`);
        setActionState(callBtn, `tel:${shop.tel}`, `Call ${shop.shortName}`);
      } else {
        setActionState(waBtn, null, 'Send on WhatsApp');
        setActionState(smsBtn, null, 'Send by Text');
        setActionState(emailBtn, null, 'Send by Email');
        setActionState(callBtn, null, 'Call Chosen Shop');
      }
    };

    const handleActionAttempt = (e) => {
      const shopKey = getShopKey();
      if (!shopKey) {
        e.preventDefault();
        if (statusEl) {
          statusEl.textContent = 'Choose Syston or Leicester above first so your enquiry reaches the right shop.';
          statusEl.classList.add('error');
        }
        if (shopField) {
          shopField.classList.add('field-invalid');
          shopField.setAttribute('aria-invalid', 'true');
          shopField.focus();
        }
        return;
      }
      if (statusEl) {
        statusEl.textContent = `Opening your app to message ${ORBIT_SHOPS[shopKey].name} (${ORBIT_SHOPS[shopKey].email}).`;
        statusEl.classList.remove('error');
      }
    };

    [waBtn, smsBtn, emailBtn, callBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener('click', handleActionAttempt);
      btn.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !btn.hasAttribute('href')) {
          handleActionAttempt(e);
        }
      });
    });

    form.addEventListener('input', () => {
      if (statusEl) { statusEl.textContent = ''; statusEl.classList.remove('error'); }
      updateEstimateAndLinks();
    });
    form.addEventListener('change', () => {
      if (statusEl) { statusEl.textContent = ''; statusEl.classList.remove('error'); }
      updateEstimateAndLinks();
    });
    form.addEventListener('submit', (e) => e.preventDefault());

    updateEstimateAndLinks();
  });

  // --- STICKY MOBILE SHOP CHOOSER DIALOG ---
  const dialog = document.getElementById('shop-chooser-dialog');
  const dialogTitle = document.getElementById('shop-chooser-title');
  const dialogOptions = document.getElementById('shop-chooser-options');
  const dialogClose = document.getElementById('shop-chooser-close');
  let lastTrigger = null;

  if (dialog && dialogTitle && dialogOptions) {
    document.querySelectorAll('[data-open-shop-chooser]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lastTrigger = trigger;
        const kind = trigger.dataset.openShopChooser;
        dialogTitle.textContent = kind === 'sms' ? 'Text which shop?' : 'Call which shop?';
        dialogOptions.innerHTML = '';

        ['syston', 'leicester'].forEach((key) => {
          const shop = ORBIT_SHOPS[key];
          const a = document.createElement('a');
          a.className = 'shop-choice-link';
          a.href = kind === 'sms'
            ? `sms:${shop.sms}?&body=${encodeURIComponent(`Hi ${shop.name}, I have a question about a repair / 3D print.`)}`
            : `tel:${shop.tel}`;
          a.innerHTML = `<strong>${shop.name}</strong><span class="shop-choice-phone">${shop.phoneDisplay}</span><span class="shop-choice-meta">${shop.address} · ${shop.hours}</span>`;
          a.addEventListener('click', () => dialog.close());
          dialogOptions.appendChild(a);
        });

        dialog.showModal();
      });
    });

    if (dialogClose) dialogClose.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (lastTrigger) lastTrigger.focus();
    });
  }
});
