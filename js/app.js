/* ============================================================================
   AURA — Interactive Frontend Application Logic
   Zero-dependency vanilla JS: smooth, readable, and beginner-friendly.
   ============================================================================ */

(function () {
  'use strict';

  const brands = (window.AURA_DATA && window.AURA_DATA.brands) || [];
  const stores = (window.AURA_DATA && window.AURA_DATA.stores) || [];
  const guides = (window.AURA_DATA && window.AURA_DATA.guides) || [];

  const WISHLIST_KEY = 'aura_beauty_wishlist_v1';

  const state = {
    brandCategory: 'all',
    brandTier: 'all',
    storeType: 'all',
    activeBrandId: null,
    drawerStoreFilter: 'all',
    wishlist: loadWishlist(),
    quizStep: 0,
    quizAnswers: []
  };

  /* -------------------- Helpers -------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function toFaNum(val) {
    return String(val).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBrand(id) {
    return brands.find((b) => b.id === id);
  }

  function getStore(id) {
    return stores.find((s) => s.id === id);
  }

  function loadWishlist() {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveWishlist() {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(state.wishlist));
    } catch (_) {
      // Ignore storage quota / privacy mode issues
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function heartSvg(filled) {
    return `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.6 4.8 7 4.8c2 0 3.4 1 5 2.8 1.6-1.8 3-2.8 5-2.8 3.4 0 5.4 3.2 4.2 6.5-1.7 4.5-9.2 9.2-9.2 9.2z" stroke-linejoin="round"/>
    </svg>`;
  }

  /* -------------------- Overlay Manager -------------------- */
  function closeAllOverlays() {
    $('#backdrop').classList.remove('is-open');
    $$('.drawer, .search-modal').forEach((el) => {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('no-scroll');
  }

  function openOverlay(el) {
    closeAllOverlays();
    $('#backdrop').classList.add('is-open');
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  /* -------------------- Metrics & Wishlist Badge -------------------- */
  function updateHeaderMetrics() {
    const mB = $('#metricBrands');
    const mS = $('#metricStores');
    if (mB) mB.textContent = pad2(brands.length);
    if (mS) mS.textContent = pad2(stores.length);
    updateWishlistBadge();
  }

  function updateWishlistBadge() {
    const badge = $('#wishlistBadge');
    if (!badge) return;
    const count = state.wishlist.length;
    badge.textContent = toFaNum(count);
    badge.classList.toggle('is-empty', count === 0);
  }

  function toggleWishlist(brandId) {
    const b = getBrand(brandId);
    if (!b) return;
    const idx = state.wishlist.indexOf(brandId);
    if (idx === -1) {
      state.wishlist.push(brandId);
      showToast(`${b.nameFa} به کمد زیبایی شما اضافه شد`);
    } else {
      state.wishlist.splice(idx, 1);
      showToast(`${b.nameFa} از کمد زیبایی حذف شد`);
    }
    saveWishlist();
    updateWishlistBadge();
    renderBrands();
    if ($('#wishlistDrawer').classList.contains('is-open')) {
      renderWishlistDrawer();
    }
    if (state.activeBrandId === brandId && $('#brandDrawer').classList.contains('is-open')) {
      renderBrandDrawerFooter(b);
    }
  }

  /* -------------------- Brand Discovery Grid -------------------- */
  function renderBrands() {
    const grid = $('#brandsGrid');
    const countLabel = $('#brandCountLabel');
    if (!grid) return;

    const filtered = brands.filter((b) => {
      const catOk = state.brandCategory === 'all' || b.category === state.brandCategory;
      const tierOk = state.brandTier === 'all' || b.tier === state.brandTier;
      return catOk && tierOk;
    });

    if (countLabel) {
      countLabel.textContent = `در حال نمایش ${toFaNum(filtered.length)} برند`;
    }

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">برندی با این فیلتر پیدا نشد. فیلترها را تغییر دهید.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((b) => {
        const isSaved = state.wishlist.includes(b.id);
        const stockCount = b.stockistIds.length;
        return `
          <article class="brand-card" data-brand-id="${b.id}" tabindex="0" role="button" aria-label="مشاهده ${escapeHtml(b.nameFa)} و فروشگاه‌ها">
            <div class="brand-card-media">
              <img class="img-hero" src="${b.heroImg}" alt="${escapeHtml(b.nameEn)}" loading="lazy" />
              <img class="img-texture" src="${b.textureImg}" alt="${escapeHtml(b.nameEn)} texture" loading="lazy" />
              <div class="card-top-bar">
                <span class="card-cat-chip">${escapeHtml(b.categoryFa)}</span>
                <button
                  type="button"
                  class="save-heart-btn ${isSaved ? 'is-saved' : ''}"
                  data-save-brand="${b.id}"
                  aria-label="${isSaved ? 'حذف از کمد من' : 'ذخیره در کمد من'}"
                >${heartSvg(isSaved)}</button>
              </div>
              <span class="card-hover-hint">TEXTURE VIEW</span>
            </div>

            <div class="brand-card-body">
              <div class="brand-card-head">
                <h3 class="brand-name-en">${escapeHtml(b.nameEn)}</h3>
                <span class="brand-origin">${escapeHtml(b.countryFa)} · ${escapeHtml(b.priceIndicator)}</span>
              </div>
              <p class="brand-tagline">${escapeHtml(b.taglineFa)}</p>
              <div class="brand-card-footer">
                <span class="stockist-pill">
                  <span class="stockist-pill-dot" aria-hidden="true"></span>
                  ${toFaNum(stockCount)} فروشگاه و مرجع خرید
                </span>
                <span class="card-cta-arrow">مشاهده ←</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* -------------------- Brand Detail & Stockists Drawer -------------------- */
  function openBrandDrawer(brandId) {
    const b = getBrand(brandId);
    if (!b) return;
    state.activeBrandId = brandId;
    state.drawerStoreFilter = 'all';

    $('#brandDrawerTitle').textContent = `${b.nameFa} — مشخصات و فروشگاه‌ها`;
    renderBrandDrawerBody(b);
    renderBrandDrawerFooter(b);
    openOverlay($('#brandDrawer'));
  }

  function renderBrandDrawerBody(b) {
    const body = $('#brandDrawerBody');
    const brandStores = b.stockistIds.map(getStore).filter(Boolean);
    const filteredStores = brandStores.filter(
      (s) => state.drawerStoreFilter === 'all' || s.type === state.drawerStoreFilter
    );

    const storesHtml = filteredStores.length
      ? filteredStores
          .map((s) => {
            const isExt = s.url && s.url.startsWith('http');
            return `
              <div class="drawer-store-item">
                <div class="drawer-store-row">
                  <span class="drawer-store-name">${escapeHtml(s.nameFa)}</span>
                  <span class="trust-badge ${s.isSample ? 'is-sample' : 'is-verified'}">
                    ${s.isSample ? '◇' : '✓'} ${escapeHtml(s.badgeFa)}
                  </span>
                </div>
                <div class="drawer-store-meta">${escapeHtml(s.typeFa)} · ${escapeHtml(s.regionFa)}</div>
                <div class="drawer-store-row" style="margin-top:0.2rem;">
                  <span class="store-handle">${escapeHtml(s.handle)}</span>
                  <a
                    href="${escapeHtml(s.url)}"
                    ${isExt ? 'target="_blank" rel="noopener noreferrer"' : 'data-close-on-click="true"'}
                    class="btn btn-ghost btn-sm"
                  >${isExt ? 'مشاهده سایت ↗' : 'تنظیم این جایگاه'}</a>
                </div>
              </div>
            `;
          })
          .join('')
      : `<div class="empty-state" style="padding:1.6rem;">در این دسته فروشگاهی برای ${escapeHtml(b.nameFa)} ثبت نشده است.</div>`;

    body.innerHTML = `
      <div class="drawer-hero-gallery">
        <img id="drawerMainImg" src="${b.heroImg}" alt="${escapeHtml(b.nameEn)}" />
        <div class="gallery-switcher">
          <button type="button" class="gallery-tab is-active" data-img-src="${b.heroImg}">نمای محصول</button>
          <button type="button" class="gallery-tab" data-img-src="${b.textureImg}">بافت ماکرو</button>
        </div>
      </div>

      <div class="drawer-brand-heading">
        <div>
          <div class="drawer-brand-en">${escapeHtml(b.nameEn)}</div>
          <div class="drawer-brand-meta">${escapeHtml(b.countryFa)} (${escapeHtml(b.countryEn)}) · ${escapeHtml(b.categoryFa)} · ${escapeHtml(b.priceIndicator)}</div>
        </div>
      </div>

      <div class="drawer-info-card">
        <span class="drawer-section-label">داستان و هویت برند</span>
        <p class="drawer-text">${escapeHtml(b.storyFa)}</p>
      </div>

      <div class="drawer-info-card">
        <span class="drawer-section-label">چه چیزی این برند را متمایز می‌کند؟</span>
        <p class="drawer-text">${escapeHtml(b.distinctiveFa)}</p>
      </div>

      <div class="drawer-info-card">
        <span class="drawer-section-label">محصول نمادین برای شناخت اولیه</span>
        <div class="drawer-iconic-row">
          <div>
            <div class="drawer-iconic-name">${escapeHtml(b.iconicProductEn)}</div>
            <div class="drawer-store-meta">${escapeHtml(b.iconicProductFa)}</div>
          </div>
          <span class="micro-en" style="color:var(--blush)">ICON</span>
        </div>
      </div>

      <div>
        <div class="drawer-store-row" style="margin-bottom:0.85rem; flex-wrap:wrap;">
          <span class="drawer-section-label" style="margin-bottom:0;">فروشگاه‌ها و مراجع خرید (${toFaNum(brandStores.length)})</span>
          <div class="filter-pills" id="drawerStoreFilters">
            <button type="button" class="pill-btn ${state.drawerStoreFilter === 'all' ? 'is-active' : ''}" data-dsf="all" style="padding:0.32rem 0.72rem;font-size:0.75rem;">همه</button>
            <button type="button" class="pill-btn ${state.drawerStoreFilter === 'global' ? 'is-active' : ''}" data-dsf="global" style="padding:0.32rem 0.72rem;font-size:0.75rem;">بین‌المللی</button>
            <button type="button" class="pill-btn ${state.drawerStoreFilter === 'online' ? 'is-active' : ''}" data-dsf="online" style="padding:0.32rem 0.72rem;font-size:0.75rem;">آنلاین</button>
            <button type="button" class="pill-btn ${state.drawerStoreFilter === 'boutique' ? 'is-active' : ''}" data-dsf="boutique" style="padding:0.32rem 0.72rem;font-size:0.75rem;">حضوری</button>
          </div>
        </div>
        <div class="drawer-stockist-list">${storesHtml}</div>
      </div>
    `;
  }

  function renderBrandDrawerFooter(b) {
    const footer = $('#brandDrawerFooter');
    const isSaved = state.wishlist.includes(b.id);
    footer.innerHTML = `
      <button type="button" class="btn ${isSaved ? 'btn-ghost' : 'btn-primary'}" id="drawerSaveBtn">
        ${isSaved ? 'حذف از کمد زیبایی' : 'افزودن به کمد زیبایی ♡'}
      </button>
      <a href="#suggest" class="btn btn-ghost" id="drawerSuggestLink">پیشنهاد فروشگاه</a>
    `;
    $('#drawerSaveBtn').addEventListener('click', () => toggleWishlist(b.id));
    $('#drawerSuggestLink').addEventListener('click', () => closeAllOverlays());
  }

  /* -------------------- Verified Stockists Directory -------------------- */
  function renderStores() {
    const grid = $('#storesGrid');
    if (!grid) return;

    const filtered = stores.filter(
      (s) => state.storeType === 'all' || s.type === state.storeType
    );

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">فروشگاهی در این دسته ثبت نشده است.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((s) => {
        const isExt = s.url && s.url.startsWith('http');
        const brandChips = s.brandsCarried
          .map((bid) => {
            const b = getBrand(bid);
            if (!b) return '';
            return `<button type="button" class="brand-chip-link" data-open-brand="${b.id}">${escapeHtml(b.nameEn)}</button>`;
          })
          .join('');

        return `
          <article class="store-card">
            <div class="store-card-top">
              <div>
                <h3 class="store-name">${escapeHtml(s.nameFa)}</h3>
                <span class="store-sub-en">${escapeHtml(s.nameEn)}</span>
              </div>
              <span class="trust-badge ${s.isSample ? 'is-sample' : 'is-verified'}">
                ${s.isSample ? '◇' : '✓'} ${escapeHtml(s.badgeFa)}
              </span>
            </div>

            <p class="store-desc">${escapeHtml(s.descFa)}</p>

            <div class="store-meta-grid">
              <div>
                <span class="store-meta-label">نوع فروش</span>
                <span class="store-meta-value">${escapeHtml(s.typeFa)}</span>
              </div>
              <div>
                <span class="store-meta-label">محدوده</span>
                <span class="store-meta-value">${escapeHtml(s.regionFa)}</span>
              </div>
              <div style="grid-column:1 / -1;">
                <span class="store-meta-label">ارسال / دسترسی</span>
                <span class="store-meta-value">${escapeHtml(s.shippingFa)}</span>
              </div>
            </div>

            <div class="store-brands-list" aria-label="برندهای موجود">${brandChips}</div>

            <div class="store-card-actions">
              <span class="store-handle">${escapeHtml(s.handle)}</span>
              <a
                href="${escapeHtml(s.url)}"
                ${isExt ? 'target="_blank" rel="noopener noreferrer"' : ''}
                class="btn btn-ghost btn-sm"
              >${isExt ? 'بازدید ↗' : 'ویرایش / پیشنهاد'}</a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* -------------------- Interactive 3-Step Signature Finder Quiz -------------------- */
  const QUIZ_STEPS = [
    {
      question: 'وقتی به دنیای زیبایی فکر می‌کنید، کدام حال‌وهوا بیشتر شما را جذب می‌کند؟',
      options: [
        { key: 'minimal', tag: 'MINIMAL', title: 'مینیمال و آرام', desc: 'ظرافت ساده، بسته‌بندی تمیز و زیبایی بی‌تکلف.' },
        { key: 'glamour', tag: 'GLAMOUR', title: 'درخشان و مجلل', desc: 'رنگ‌های مخملی، حس فرش قرمز و جلوه‌ی زنانه.' },
        { key: 'glow', tag: 'GLOW & RITUAL', title: 'لطافت و آیین روزانه', desc: 'بافت‌های ابریشمی، درخشش طبیعی و مراقبت تخصصی.' }
      ]
    },
    {
      question: 'اولین محصولی که معمولاً برای هدیه دادن به خودتان انتخاب می‌کنید چیست؟',
      options: [
        { key: 'makeup', tag: 'COLOR', title: 'آرایش لب و چهره', desc: 'رژ لب، روغن لب درخشان و پالت‌های کلاسیک.' },
        { key: 'skincare', tag: 'SKINCARE', title: 'مراقبت پوست و بدن', desc: 'کرم‌های غنی، بالم‌های گیاهی و حس اسپا در خانه.' },
        { key: 'fragrance', tag: 'SCENT & HAIR', title: 'عطر نیش یا اکسیر مو', desc: 'رایحه‌های ماندگار و روغن‌های سبک و معطر مو.' }
      ]
    },
    {
      question: 'در انتخاب یک برند لوکس چه معیاری برایتان از همه مهم‌تر است؟',
      options: [
        { key: 'paris', tag: 'HERITAGE', title: 'میراث و اعتبار کلاسیک', desc: 'برندهایی با اصالت پاریسی و سابقه‌ی طولانی.' },
        { key: 'mysterious', tag: 'UNIQUE', title: 'متفاوت و خاص بودن', desc: 'طراحی هنری و امضای بویایی یا بصری غیرتکراری.' },
        { key: 'ultra', tag: 'ICONIC', title: 'محبوب‌ترین آیتم‌های نمادین', desc: 'محصولاتی که در سطح جهانی امتحانشان را پس داده‌اند.' }
      ]
    }
  ];

  const PERSONA_MAP = {
    minimal: {
      name: 'مینیمالیستِ ظریف‌نگر',
      desc: 'شما به زیباییِ آرام، جزئیات معمارانه و برندهایی علاقه دارید که بدون شلوغی، کیفیتی ماندگار و امضایی منحصربه‌فرد می‌سازند.'
    },
    glamour: {
      name: 'کلاسیک و درخشان',
      desc: 'الهام شما از دنیای کوتور، نورپردازی گرم، تناژهای صورتیِ مخملی و محصولاتی است که حس اعتمادبه‌نفس و زنانگی مدرن را برجسته می‌کنند.'
    },
    glow: {
      name: 'عاشق آیین و درخشش طبیعی',
      desc: 'برای شما زیبایی یک تجربه‌ی حسی است؛ بافت‌های سبک، روغن‌های درخشان و روتین‌های مراقبتی که حال خوب روزانه می‌سازند.'
    }
  };

  function renderQuiz() {
    const body = $('#quizBody');
    const stepText = $('#quizStepText');
    const pctText = $('#quizPercent');
    const fill = $('#quizProgressFill');
    const progressWrap = $('#quizProgressWrap');
    if (!body) return;

    if (state.quizStep >= QUIZ_STEPS.length) {
      progressWrap.style.opacity = '1';
      stepText.textContent = 'تکمیل شد';
      pctText.textContent = '100%';
      fill.style.width = '100%';

      const pickedTags = state.quizAnswers;
      const scored = brands
        .map((b) => {
          let score = 0;
          pickedTags.forEach((tag) => {
            if (b.quizTags.includes(tag)) score += 2;
            if (tag === 'fragrance' && (b.category === 'fragrance' || b.category === 'haircare')) score += 2;
            if (tag === b.category) score += 2;
          });
          return { brand: b, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map((x) => x.brand);

      const personaKey = pickedTags[0] || 'minimal';
      const persona = PERSONA_MAP[personaKey] || PERSONA_MAP.minimal;

      body.innerHTML = `
        <div class="quiz-result-grid">
          <div>
            <div class="micro-en quiz-persona-label">YOUR AURA PROFILE</div>
            <h3 class="quiz-persona-name">${escapeHtml(persona.name)}</h3>
            <p class="quiz-persona-desc">${escapeHtml(persona.desc)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
              <button type="button" class="btn btn-primary btn-sm" id="quizRestartBtn">شروع دوباره‌ی تست</button>
              <a href="#stores" class="btn btn-ghost btn-sm">مشاهده فروشگاه‌ها</a>
            </div>
          </div>

          <div class="quiz-rec-cards">
            ${scored
              .map(
                (b) => `
              <div class="quiz-rec-card" data-open-brand="${b.id}" role="button" tabindex="0">
                <img src="${b.heroImg}" alt="${escapeHtml(b.nameEn)}" />
                <div class="quiz-rec-body">
                  <div class="quiz-rec-title">${escapeHtml(b.nameEn)}</div>
                  <div class="quiz-rec-sub">${escapeHtml(b.iconicProductFa)}</div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

      $('#quizRestartBtn').addEventListener('click', () => {
        state.quizStep = 0;
        state.quizAnswers = [];
        renderQuiz();
      });
      return;
    }

    const stepObj = QUIZ_STEPS[state.quizStep];
    const pct = Math.round(((state.quizStep + 1) / QUIZ_STEPS.length) * 100);
    stepText.textContent = `مرحله ${toFaNum(state.quizStep + 1)} از ${toFaNum(QUIZ_STEPS.length)}`;
    pctText.textContent = `${pct}%`;
    fill.style.width = `${pct}%`;

    const currentPick = state.quizAnswers[state.quizStep];

    body.innerHTML = `
      <h3 class="quiz-question-title">${escapeHtml(stepObj.question)}</h3>
      <div class="quiz-options-grid">
        ${stepObj.options
          .map(
            (opt) => `
          <button
            type="button"
            class="quiz-option ${currentPick === opt.key ? 'is-selected' : ''}"
            data-quiz-key="${opt.key}"
          >
            <span class="quiz-option-tag">${escapeHtml(opt.tag)}</span>
            <span class="quiz-option-title">${escapeHtml(opt.title)}</span>
            <span class="quiz-option-desc">${escapeHtml(opt.desc)}</span>
          </button>
        `
          )
          .join('')}
      </div>
      <div class="quiz-nav-row">
        <button type="button" class="btn btn-ghost btn-sm" id="quizPrevBtn" ${state.quizStep === 0 ? 'disabled style="opacity:0.4;pointer-events:none;"' : ''}>
          → مرحله قبل
        </button>
        <span class="form-hint">با انتخاب هر گزینه به مرحله‌ی بعد می‌روید</span>
      </div>
    `;

    $$('[data-quiz-key]', body).forEach((btn) => {
      btn.addEventListener('click', () => {
        state.quizAnswers[state.quizStep] = btn.dataset.quizKey;
        btn.classList.add('is-selected');
        setTimeout(() => {
          state.quizStep += 1;
          renderQuiz();
        }, 210);
      });
    });

    const prevBtn = $('#quizPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (state.quizStep > 0) {
          state.quizStep -= 1;
          renderQuiz();
        }
      });
    }
  }

  /* -------------------- Authenticity Accordion -------------------- */
  function renderGuides() {
    const container = $('#guideAccordion');
    if (!container) return;

    container.innerHTML = guides
      .map(
        (g, i) => `
      <div class="accordion-item ${i === 0 ? 'is-open' : ''}">
        <button type="button" class="accordion-trigger" aria-expanded="${i === 0 ? 'true' : 'false'}">
          <span class="accordion-title-wrap">
            <span class="accordion-num">${escapeHtml(g.num)}</span>
            <span>${escapeHtml(g.titleFa)}</span>
          </span>
          <span class="accordion-plus" aria-hidden="true">+</span>
        </button>
        <div class="accordion-panel" style="${i === 0 ? 'max-height: 260px;' : ''}">
          <div class="accordion-panel-inner">${escapeHtml(g.bodyFa)}</div>
        </div>
      </div>
    `
      )
      .join('');

    $$('.accordion-trigger', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.accordion-item');
        const panel = $('.accordion-panel', item);
        const isOpen = item.classList.contains('is-open');

        $$('.accordion-item', container).forEach((other) => {
          other.classList.remove('is-open');
          $('.accordion-trigger', other).setAttribute('aria-expanded', 'false');
          $('.accordion-panel', other).style.maxHeight = null;
        });

        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });
  }

  /* -------------------- Wishlist Drawer -------------------- */
  function renderWishlistDrawer() {
    const body = $('#wishlistDrawerBody');
    const savedBrands = state.wishlist.map(getBrand).filter(Boolean);

    if (!savedBrands.length) {
      body.innerHTML = `
        <div class="empty-state" style="margin-top:1.5rem;">
          <p style="color:var(--text-primary);margin-bottom:0.5rem;">کمد زیبایی شما فعلاً خالی است</p>
          <p style="font-size:0.86rem;">با زدن آیکون قلب روی هر برند، آن را برای مقایسه و خرید آینده ذخیره کنید.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = savedBrands
      .map(
        (b) => `
      <div class="wishlist-item">
        <img src="${b.heroImg}" alt="${escapeHtml(b.nameEn)}" />
        <div class="wishlist-item-info" data-open-brand="${b.id}" style="cursor:pointer;">
          <div class="wishlist-item-en">${escapeHtml(b.nameEn)}</div>
          <div class="wishlist-item-meta">${escapeHtml(b.nameFa)} · ${escapeHtml(b.categoryFa)} · ${toFaNum(b.stockistIds.length)} فروشگاه</div>
        </div>
        <button type="button" class="remove-item-btn" data-save-brand="${b.id}" aria-label="حذف">×</button>
      </div>
    `
      )
      .join('');
  }

  /* -------------------- Fullscreen Live Search -------------------- */
  function renderSearchResults(query) {
    const box = $('#searchResults');
    const q = (query || '').trim().toLowerCase();

    const matchedBrands = brands.filter((b) => {
      if (!q) return true;
      return [b.nameEn, b.nameFa, b.countryFa, b.categoryFa, b.iconicProductEn, b.iconicProductFa]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    const matchedStores = stores.filter((s) => {
      if (!q) return false;
      return [s.nameFa, s.nameEn, s.typeFa, s.regionFa, s.handle]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    let html = '';
    if (matchedBrands.length) {
      html += `<div class="search-group-label">${q ? 'برندهای مرتبط' : 'پیشنهادهای سریع'}</div>`;
      html += matchedBrands
        .map(
          (b) => `
        <button type="button" class="search-hit" data-search-brand="${b.id}">
          <img src="${b.heroImg}" alt="${escapeHtml(b.nameEn)}" />
          <div>
            <div class="search-hit-title"><span class="ltr-en" style="font-size:1.15rem;">${escapeHtml(b.nameEn)}</span> — ${escapeHtml(b.nameFa)}</div>
            <div class="search-hit-sub">${escapeHtml(b.categoryFa)} · ${escapeHtml(b.iconicProductFa)}</div>
          </div>
        </button>
      `
        )
        .join('');
    }

    if (matchedStores.length) {
      html += `<div class="search-group-label">فروشگاه‌های مرتبط</div>`;
      html += matchedStores
        .map(
          (s) => `
        <button type="button" class="search-hit" data-search-store="${s.id}">
          <div class="search-hit-icon" aria-hidden="true">↗</div>
          <div>
            <div class="search-hit-title">${escapeHtml(s.nameFa)}</div>
            <div class="search-hit-sub">${escapeHtml(s.typeFa)} · ${escapeHtml(s.regionFa)}</div>
          </div>
        </button>
      `
        )
        .join('');
    }

    if (!html) {
      html = `<div class="empty-state" style="padding:2rem;">نتیجه‌ای برای «${escapeHtml(query)}» پیدا نشد.</div>`;
    }
    box.innerHTML = html;
  }

  /* -------------------- Global Events -------------------- */
  function bindEvents() {
    // Scroll shadow on navbar
    const header = $('#siteHeader');
    window.addEventListener(
      'scroll',
      () => {
        header.classList.toggle('is-scrolled', window.scrollY > 18);
      },
      { passive: true }
    );

    // Brand category filters
    $('#brandCategoryFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.brandCategory = btn.dataset.cat;
      $$('#brandCategoryFilters .pill-btn').forEach((p) => p.classList.toggle('is-active', p === btn));
      renderBrands();
    });

    // Tier cycle toggle
    const tierBtn = $('#tierToggleBtn');
    const tiers = [
      { key: 'all', label: 'سطح قیمت: همه' },
      { key: 'luxury', label: 'سطح قیمت: لوکس ($$$)' },
      { key: 'ultra', label: 'سطح قیمت: اولترا لوکس ($$$$)' }
    ];
    tierBtn.addEventListener('click', () => {
      const curIdx = tiers.findIndex((t) => t.key === state.brandTier);
      const next = tiers[(curIdx + 1) % tiers.length];
      state.brandTier = next.key;
      tierBtn.textContent = next.label;
      renderBrands();
    });

    // Store type filters
    $('#storeTypeFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-type]');
      if (!btn) return;
      state.storeType = btn.dataset.type;
      $$('#storeTypeFilters .pill-btn').forEach((p) => p.classList.toggle('is-active', p === btn));
      renderStores();
    });

    // Delegated clicks for cards, save buttons, gallery tabs, search hits
    document.addEventListener('click', (e) => {
      // Save/heart button
      const saveBtn = e.target.closest('[data-save-brand]');
      if (saveBtn) {
        e.stopPropagation();
        toggleWishlist(saveBtn.dataset.saveBrand);
        return;
      }

      // Open brand drawer from chip or card
      const openBrandEl = e.target.closest('[data-open-brand]');
      if (openBrandEl) {
        openBrandDrawer(openBrandEl.dataset.openBrand);
        return;
      }

      const cardEl = e.target.closest('.brand-card[data-brand-id]');
      if (cardEl) {
        openBrandDrawer(cardEl.dataset.brandId);
        return;
      }

      // Gallery image tab inside Brand Drawer
      const galTab = e.target.closest('.gallery-tab[data-img-src]');
      if (galTab) {
        const img = $('#drawerMainImg');
        if (img) {
          img.style.opacity = '0.3';
          setTimeout(() => {
            img.src = galTab.dataset.imgSrc;
            img.style.opacity = '1';
          }, 120);
        }
        $$('.gallery-tab').forEach((t) => t.classList.toggle('is-active', t === galTab));
        return;
      }

      // In-drawer store filter
      const dsfBtn = e.target.closest('[data-dsf]');
      if (dsfBtn && state.activeBrandId) {
        state.drawerStoreFilter = dsfBtn.dataset.dsf;
        const b = getBrand(state.activeBrandId);
        if (b) renderBrandDrawerBody(b);
        return;
      }

      // Search hits
      const sBrand = e.target.closest('[data-search-brand]');
      if (sBrand) {
        openBrandDrawer(sBrand.dataset.searchBrand);
        return;
      }
      const sStore = e.target.closest('[data-search-store]');
      if (sStore) {
        closeAllOverlays();
        const section = $('#stores');
        if (section) section.scrollIntoView({ behavior: 'smooth' });
        showToast('فهرست فروشگاه‌ها باز شد');
        return;
      }

      // Close buttons or backdrop
      if (e.target.closest('[data-close-overlays]') || e.target.id === 'backdrop') {
        closeAllOverlays();
      }
    });

    // Keyboard open for brand cards & quiz cards
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllOverlays();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openOverlay($('#searchModal'));
        renderSearchResults($('#searchInput').value);
        setTimeout(() => $('#searchInput').focus(), 80);
      }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement) {
        const active = document.activeElement;
        if (active.matches('.brand-card[data-brand-id]')) {
          e.preventDefault();
          openBrandDrawer(active.dataset.brandId);
        } else if (active.matches('.quiz-rec-card[data-open-brand]')) {
          e.preventDefault();
          openBrandDrawer(active.dataset.openBrand);
        }
      }
    });

    // Navbar action triggers
    $('#openSearchBtn').addEventListener('click', () => {
      openOverlay($('#searchModal'));
      renderSearchResults($('#searchInput').value);
      setTimeout(() => $('#searchInput').focus(), 80);
    });
    $('#searchInput').addEventListener('input', (e) => renderSearchResults(e.target.value));

    $('#openWishlistBtn').addEventListener('click', () => {
      renderWishlistDrawer();
      openOverlay($('#wishlistDrawer'));
    });

    $('#openMenuBtn').addEventListener('click', () => {
      openOverlay($('#mobileNavDrawer'));
    });
    $('#mobileNavLinks').addEventListener('click', (e) => {
      if (e.target.tagName === 'A') closeAllOverlays();
    });

    // Wishlist actions
    $('#copyWishlistBtn').addEventListener('click', () => {
      const saved = state.wishlist.map(getBrand).filter(Boolean);
      if (!saved.length) {
        showToast('ابتدا حداقل یک برند را ذخیره کنید');
        return;
      }
      const text =
        'لیست کمد زیبایی من از AURA:\n' +
        saved.map((b, i) => `${i + 1}. ${b.nameEn} (${b.nameFa}) — ${b.iconicProductEn}`).join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast('لیست کمد زیبایی کپی شد ✓'))
          .catch(() => showToast('امکان کپی خودکار نبود؛ متن آماده است.'));
      } else {
        showToast('لیست کمد زیبایی آماده اشتراک‌گذاری است');
      }
    });

    $('#clearWishlistBtn').addEventListener('click', () => {
      if (!state.wishlist.length) return;
      state.wishlist = [];
      saveWishlist();
      updateWishlistBadge();
      renderBrands();
      renderWishlistDrawer();
      showToast('کمد زیبایی پاک شد');
    });

    // Suggest a store form (demo mode)
    $('#suggestForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#sgName').value.trim();
      const link = $('#sgLink').value.trim();
      if (!name || !link) {
        showToast('لطفاً نام فروشگاه و آیدی یا لینک را وارد کنید');
        return;
      }
      e.target.reset();
      showToast(`ممنون! پیشنهاد «${name}» برای بررسی ثبت شد (حالت دمو)`);
    });
  }

  /* -------------------- Scroll Reveal Observer -------------------- */
  function initReveals() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* -------------------- Initialize -------------------- */
  updateHeaderMetrics();
  renderBrands();
  renderStores();
  renderQuiz();
  renderGuides();
  bindEvents();
  initReveals();
})();
