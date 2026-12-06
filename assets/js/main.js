/* ==========================================================================
   ĐẠI PHÁT PUMP — Homepage Interactive Behavior (Phase 1)
   Classic script for offline file:/// compatibility
   ========================================================================== */

(function () {
  'use strict';

  var DATA = window.DAIPHAT_DATA || null;

  var activePumpFilter = 'all';

  /* ---------- Helpers ---------- */

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getFocusableElements(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  function trapModalTab(modalEl, e) {
    if (e.key !== 'Tab') return;
    var focusables = getFocusableElements(modalEl);
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !modalEl.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  function bindTablistKeyboard(tablistEl, btnSelector, onActivate) {
    if (!tablistEl) return;
    tablistEl.addEventListener('keydown', function (e) {
      var tabs = Array.prototype.slice.call(tablistEl.querySelectorAll(btnSelector));
      var idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      var next = idx;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else return;

      e.preventDefault();
      tabs[next].focus();
      onActivate(tabs[next]);
    });
  }

  function setFieldError(field, msg) {
    if (!field) return;
    var errId = (field.id || field.name || 'field') + '-inline-error';
    var errEl = document.getElementById(errId);
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.id = errId;
      errEl.className = 'field-error';
      errEl.setAttribute('role', 'alert');
      field.parentNode.insertBefore(errEl, field.nextSibling);
    }
    errEl.textContent = msg;
    errEl.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', errId);
  }

  function clearFieldError(field) {
    if (!field) return;
    field.removeAttribute('aria-invalid');
    var errId = (field.id || field.name || 'field') + '-inline-error';
    var errEl = document.getElementById(errId);
    if (errEl) {
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  function wireInlineClear(form) {
    if (!form) return;
    form.addEventListener('input', function (e) {
      if (e.target && e.target.matches('input, select, textarea')) {
        clearFieldError(e.target);
      }
    });
  }

  var dirtyFormCount = 0;
  function wireBeforeUnloadTracking() {
    var forms = document.querySelectorAll('form:not([role="search"]):not(#tech-filter-form)');
    Array.prototype.forEach.call(forms, function (form) {
      form.addEventListener('input', function () {
        var dirty = Array.prototype.some.call(
          form.querySelectorAll('input[type="text"], input[type="tel"], textarea'),
          function (el) { return el.value.trim() !== ''; }
        );
        form.dataset.dirty = dirty ? '1' : '';
        dirtyFormCount = document.querySelectorAll('form[data-dirty="1"]').length;
      });
    });

    window.addEventListener('beforeunload', function (e) {
      if (dirtyFormCount > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }

  function markFormClean(form) {
    if (!form) return;
    form.dataset.dirty = '';
    dirtyFormCount = document.querySelectorAll('form[data-dirty="1"]').length;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isValidVnPhone(raw) {
    var digits = String(raw || '').replace(/[\s.\-()]/g, '');
    return /^(0|\+84)[0-9]{8,10}$/.test(digits);
  }

  function createProductCardHtml(item) {
    var priceClass = item.isContactPrice ? 'product-card-price product-card-price--contact' : 'product-card-price';
    var detailUrl = 'chi-tiet-san-pham.html?id=' + encodeURIComponent(item.id);
    var zaloMsg = encodeURIComponent('Chào Đại Phát Pump, tôi cần báo giá sản phẩm: ' + item.name + ' (' + item.series + ')');
    var primaryZalo = DATA.contacts[0].zaloUrl + '?text=' + zaloMsg;

    return (
      '<article class="product-card" data-product-id="' + escapeHtml(item.id) + '">' +
        '<a class="product-card-media" href="' + detailUrl + '">' +
          '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" width="600" height="600" loading="lazy" decoding="async">' +
          '<span class="product-brand-badge">' + escapeHtml(item.brand) + '</span>' +
          '<span class="product-series-tag">' + escapeHtml(item.series) + '</span>' +
          (item.video ? '<span class="product-video-badge">▶ Video</span>' : '') +
        '</a>' +
        '<div class="product-card-body">' +
          '<a class="product-card-title" href="' + detailUrl + '">' +
            escapeHtml(item.name) +
          '</a>' +
          '<div class="product-specs-mini tabular-nums">' +
            '<span>CS: <strong>' + escapeHtml(item.power.split('(')[0].trim()) + '</strong></span>' +
            '<span>Áp: <strong>' + escapeHtml(item.head) + '</strong></span>' +
            '<span>LL: <strong>' + escapeHtml(item.flow) + '</strong></span>' +
            '<span>Điện: <strong>' + escapeHtml(item.voltage.split('/')[0].trim()) + '</strong></span>' +
          '</div>' +
          '<div class="' + priceClass + ' tabular-nums">' + escapeHtml(item.priceText) + '</div>' +
          '<div class="product-card-actions">' +
            '<a class="btn btn-outline-navy btn-sm" href="' + detailUrl + '">Xem chi tiết</a>' +
            '<a class="btn btn-zalo btn-sm" href="' + primaryZalo + '" target="_blank" rel="noopener">Chat Zalo</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  /* ---------- Render Sidebar Widgets ---------- */
  function renderSidebar() {
    var supportEl = document.getElementById('sidebar-support-list');
    if (supportEl) {
      supportEl.innerHTML = DATA.contacts
        .map(function (c) {
          return (
            '<div class="support-item">' +
              '<div>' +
                '<span class="support-role">' + escapeHtml(c.role) + '</span>' +
                '<a class="support-phone tabular-nums" href="tel:' + escapeHtml(c.phoneRaw) + '">' + escapeHtml(c.phoneDisplay) + '</a>' +
              '</div>' +
              '<a class="zalo-pill" href="' + escapeHtml(c.zaloUrl) + '" target="_blank" rel="noopener">Zalo</a>' +
            '</div>'
          );
        })
        .join('');
    }

    var catEl = document.getElementById('sidebar-category-list');
    if (catEl) {
      catEl.innerHTML = DATA.sidebarCategories
        .map(function (cat) {
          var href = cat.anchor ? cat.anchor : ('san-pham.html?cat=' + encodeURIComponent(cat.id));
          return (
            '<a href="' + escapeHtml(href) + '" class="category-nav-btn js-sidebar-cat" ' +
              'data-cat-id="' + escapeHtml(cat.id) + '" ' +
              'data-group="' + escapeHtml(cat.group || '') + '" ' +
              'data-anchor="' + escapeHtml(cat.anchor || '') + '">' +
              '<span>' + escapeHtml(cat.label) + '</span>' +
              '<span class="category-count tabular-nums">' + escapeHtml(cat.count) + '</span>' +
            '</a>'
          );
        })
        .join('');
    }

    var brandEl = document.getElementById('sidebar-brand-grid');
    if (brandEl) {
      brandEl.innerHTML = DATA.brands
        .map(function (b) {
          return '<a href="san-pham.html?brand=' + encodeURIComponent(b.toUpperCase()) + '" class="brand-chip js-brand-filter" data-brand="' + escapeHtml(b.toUpperCase()) + '" translate="no">' + escapeHtml(b) + '</a>';
        })
        .join('');
    }

    var bestEl = document.getElementById('sidebar-bestsellers');
    if (bestEl) {
      var bestItems = DATA.products.filter(function (p) { return p.bestseller; }).slice(0, 5);
      bestEl.innerHTML = bestItems
        .map(function (p) {
          var detailUrl = 'chi-tiet-san-pham.html?id=' + encodeURIComponent(p.id);
          return (
            '<div class="bestseller-item">' +
              '<a class="bestseller-thumb-link" href="' + detailUrl + '">' +
                '<img class="bestseller-thumb" src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" width="58" height="58" loading="lazy" decoding="async">' +
              '</a>' +
              '<div>' +
                '<a class="bestseller-title" href="' + detailUrl + '">' + escapeHtml(p.name) + '</a>' +
                '<div class="bestseller-spec tabular-nums">' + escapeHtml(p.power) + ', cột áp ' + escapeHtml(p.head) + '</div>' +
                '<div class="bestseller-price tabular-nums">' + escapeHtml(p.priceText) + '</div>' +
              '</div>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  /* ---------- Render Product Grids ---------- */
  function renderPumpGrid() {
    var grid = document.getElementById('grid-may-bom');
    if (!grid) return;

    var items = DATA.products.filter(function (p) {
      if (p.group !== 'may-bom-nuoc') return false;
      if (activePumpFilter === 'all') return true;
      return p.subGroup === activePumpFilter;
    });
    if (activePumpFilter === 'all') items = items.slice(0, 8);

    grid.innerHTML = items.map(createProductCardHtml).join('');
  }

  function renderSecondaryGrids() {
    var mistGrid = document.getElementById('grid-phun-suong');
    if (mistGrid) {
      var mistItems = DATA.products.filter(function (p) { return p.group === 'phun-suong-tuoi'; }).slice(0, 4);
      mistGrid.innerHTML = mistItems.map(createProductCardHtml).join('');
    }

    var accGrid = document.getElementById('grid-phu-kien');
    if (accGrid) {
      var accItems = DATA.products.filter(function (p) { return p.group === 'phu-kien-tu-dien'; });
      accGrid.innerHTML = accItems.map(createProductCardHtml).join('');
    }
  }

  function projectMediaHtml(pr) {
    if (pr.video) {
      return (
        '<video class="project-thumb" src="' + escapeHtml(pr.video) + '" poster="' + escapeHtml(pr.image || '') + '" muted loop playsinline preload="metadata" aria-label="Video: ' + escapeHtml(pr.title) + '"></video>'
      );
    }
    var allImages = [pr.image].concat(pr.images || []).filter(Boolean);
    var thumbsHtml = '';
    if (allImages.length > 1) {
      thumbsHtml =
        '<div class="project-thumbs">' +
        allImages
          .map(function (src) {
            return '<button type="button" class="project-thumb-btn" data-full="' + escapeHtml(src) + '" aria-label="Xem ảnh lớn hơn"><img src="' + escapeHtml(src) + '" alt="" width="88" height="64" loading="lazy" decoding="async"></button>';
          })
          .join('') +
        '</div>';
    }
    return '<img class="project-thumb" src="' + escapeHtml(pr.image) + '" alt="' + escapeHtml(pr.title) + '" width="640" height="400" loading="lazy" decoding="async">' + thumbsHtml;
  }

  function bindProjectVideos(scope) {
    (scope || document).querySelectorAll('.project-card').forEach(function (card) {
      card.querySelectorAll('.project-thumb-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mainImg = card.querySelector('img.project-thumb');
          if (mainImg) mainImg.src = btn.getAttribute('data-full');
        });
      });
      var v = card.querySelector('video.project-thumb');
      if (!v) return;
      card.addEventListener('mouseenter', function () {
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      });
      card.addEventListener('mouseleave', function () {
        v.pause();
        v.currentTime = 0;
      });
    });
  }

  function renderProjectsAndArticles() {
    var projEl = document.getElementById('projects-grid');
    if (projEl) {
      projEl.innerHTML = DATA.projects
        .map(function (pr) {
          return (
            '<article class="project-card">' +
              projectMediaHtml(pr) +
              '<div class="project-body">' +
                '<span class="project-type">' + escapeHtml(pr.type) + '</span>' +
                '<h3 class="project-title">' + escapeHtml(pr.title) + '</h3>' +
                '<div class="project-meta tabular-nums">' +
                  '<span><strong>Địa điểm:</strong> ' + escapeHtml(pr.location) + '</span>' +
                  '<span><strong>Quy mô:</strong> ' + escapeHtml(pr.capacity) + '</span>' +
                  '<span><strong>Thiết bị:</strong> ' + escapeHtml(pr.equipment) + '</span>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        })
        .join('');
      bindProjectVideos(projEl);
    }

    var artEl = document.getElementById('articles-list');
    if (artEl) {
      artEl.innerHTML = DATA.articles
        .map(function (a) {
          return (
            '<article class="article-card">' +
              '<span class="article-tag">' + escapeHtml(a.tag) + '</span>' +
              '<h3 class="article-title">' + escapeHtml(a.title) + '</h3>' +
              '<p class="article-excerpt">' + escapeHtml(a.excerpt) + '</p>' +
            '</article>'
          );
        })
        .join('');
    }
  }

  /* ---------- Search & Filtering ---------- */
  function runCatalogSearch(opts) {
    var category = opts.category || '';
    var brand = opts.brand || '';
    var query = (opts.query || '').trim().toLowerCase();

    var panel = document.getElementById('search-results-panel');
    var titleEl = document.getElementById('search-results-title');
    var gridEl = document.getElementById('search-results-grid');
    var emptyEl = document.getElementById('search-results-empty');

    if (!panel || !gridEl || !titleEl || !emptyEl) return;

    if (!category && !brand && !query) {
      panel.hidden = true;
      return;
    }

    var matches = DATA.products.filter(function (p) {
      if (category && p.group !== category && p.subGroup !== category) return false;
      if (brand && p.brand.toUpperCase() !== brand.toUpperCase()) return false;
      if (query) {
        var hay = (p.name + ' ' + p.brand + ' ' + p.series + ' ' + p.power + ' ' + p.description).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    var descParts = [];
    if (category) descParts.push('Danh mục đã chọn');
    if (brand) descParts.push('Hãng ' + brand);
    if (query) descParts.push('Từ khóa “' + opts.query.trim() + '”');

    titleEl.textContent = 'Kết quả tìm kiếm (' + matches.length + ' sản phẩm): ' + descParts.join(', ');
    panel.hidden = false;

    if (matches.length === 0) {
      gridEl.innerHTML = '';
      gridEl.hidden = true;
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      gridEl.hidden = false;
      gridEl.innerHTML = matches.map(createProductCardHtml).join('');
    }

    panel.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }

  function clearCatalogSearch() {
    var panel = document.getElementById('search-results-panel');
    var form = document.getElementById('header-search-form');
    if (panel) panel.hidden = true;
    if (form) form.reset();
  }

  /* ---------- Hero Carousel ---------- */
  function initHeroCarousel() {
    var slides = document.querySelectorAll('.hero-slide');
    var dots = document.querySelectorAll('.hero-dot');
    var prevBtn = document.getElementById('hero-prev');
    var nextBtn = document.getElementById('hero-next');
    var carousel = document.getElementById('hero-carousel');
    if (!slides.length) return;

    var index = 0;
    var timer = null;

    function goTo(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-active', i === index);
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
        d.setAttribute('aria-pressed', i === index ? 'true' : 'false');
      });
    }

    function startAuto() {
      if (prefersReducedMotion()) return;
      stopAuto();
      timer = window.setInterval(function () {
        goTo(index + 1);
      }, 5500);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index + 1); });

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); });
    });

    startAuto();
  }

  /* ---------- Modals (Product Quick-View & Quick Quote) ---------- */
  var productModal = document.getElementById('product-modal');
  var quoteModal = document.getElementById('quote-modal');

  function openProductModal(productId, triggerEl) {
    if (!productModal) return;
    var product = DATA.products.find(function (p) { return p.id === productId; });
    if (!product) return;

    document.getElementById('qv-title').textContent = product.name;
    document.getElementById('qv-img').src = product.image;
    document.getElementById('qv-img').alt = product.name;
    document.getElementById('qv-price').textContent = product.priceText + (product.isContactPrice ? '' : ' (Chưa gồm VAT)');
    document.getElementById('qv-desc').textContent = product.description;

    var specsHtml =
      '<tr><th>Model / Series</th><td class="tabular-nums">' + escapeHtml(product.series) + '</td></tr>' +
      '<tr><th>Thương hiệu</th><td>' + escapeHtml(product.brand) + '</td></tr>' +
      '<tr><th>Công suất</th><td class="tabular-nums">' + escapeHtml(product.power) + '</td></tr>' +
      '<tr><th>Điện áp</th><td class="tabular-nums">' + escapeHtml(product.voltage) + '</td></tr>' +
      '<tr><th>Cột áp / Áp lực</th><td class="tabular-nums">' + escapeHtml(product.head) + '</td></tr>' +
      '<tr><th>Lưu lượng / Phủ</th><td class="tabular-nums">' + escapeHtml(product.flow) + '</td></tr>' +
      '<tr><th>Xuất xứ</th><td>' + escapeHtml(product.origin) + '</td></tr>' +
      '<tr><th>Bảo hành</th><td>' + escapeHtml(product.warranty) + '</td></tr>';

    document.getElementById('qv-spec-body').innerHTML = specsHtml;

    var zaloMsg = encodeURIComponent('Chào Đại Phát Pump, tôi muốn hỏi báo giá & tồn kho mã: ' + product.name + ' (' + product.series + ')');
    var zaloBox = document.getElementById('qv-zalo-links');
    if (zaloBox) {
      zaloBox.innerHTML = DATA.contacts
        .map(function (c) {
          return (
            '<a class="btn btn-zalo btn-sm" href="' + c.zaloUrl + '?text=' + zaloMsg + '" target="_blank" rel="noopener">' +
              'Zalo ' + escapeHtml(c.phoneDisplay) +
            '</a>'
          );
        })
        .join('');
    }

    var cbForm = document.getElementById('qv-callback-form');
    var cbFeedback = document.getElementById('qv-callback-feedback');
    if (cbForm) cbForm.reset();
    if (cbFeedback) {
      cbFeedback.hidden = true;
      cbFeedback.textContent = '';
    }

    productModal._prevFocus = triggerEl || document.activeElement;
    productModal.dataset.currentProduct = product.name;
    productModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var focusables = getFocusableElements(productModal);
    if (focusables.length) focusables[0].focus();
  }

  function closeModal(modalEl) {
    if (!modalEl || !modalEl.classList.contains('is-open')) return;
    modalEl.classList.remove('is-open');
    if (!document.querySelector('.modal-backdrop.is-open')) {
      document.body.style.overflow = '';
    }
    if (modalEl._prevFocus && typeof modalEl._prevFocus.focus === 'function') {
      modalEl._prevFocus.focus();
    }
    modalEl._prevFocus = null;
  }

  function openQuoteModal(triggerEl) {
    if (!quoteModal) return;
    quoteModal._prevFocus = triggerEl || document.activeElement;
    quoteModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    var focusables = getFocusableElements(quoteModal);
    if (focusables.length) focusables[0].focus();
  }

  /* ---------- Event Wiring ---------- */
  function bindEvents() {
    // Product Quick-View delegation
    document.addEventListener('click', function (e) {
      var prodTrigger = e.target.closest('.js-open-product');
      if (prodTrigger) {
        openProductModal(prodTrigger.getAttribute('data-product-id'), prodTrigger);
        return;
      }

      var quoteTrigger = e.target.closest('.js-open-quote-modal');
      if (quoteTrigger) {
        openQuoteModal(quoteTrigger);
        return;
      }

      var brandTrigger = e.target.closest('.js-brand-filter');
      if (brandTrigger) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var b = brandTrigger.getAttribute('data-brand');
        var brandSelect = document.getElementById('search-brand');
        if (brandSelect) brandSelect.value = b.toUpperCase();
        runCatalogSearch({ brand: b });
        return;
      }

      var catBtn = e.target.closest('.js-sidebar-cat');
      if (catBtn) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var anchor = catBtn.getAttribute('data-anchor');
        if (anchor && anchor.charAt(0) !== '#') {
          return; /* Để thẻ <a> tự điều hướng sang trang dịch vụ */
        }
        e.preventDefault();
        document.querySelectorAll('.js-sidebar-cat').forEach(function (el) {
          el.classList.remove('is-active');
          el.removeAttribute('aria-current');
        });
        catBtn.classList.add('is-active');
        catBtn.setAttribute('aria-current', 'true');

        var scrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
        if (anchor) {
          var targetSection = document.querySelector(anchor);
          if (targetSection) targetSection.scrollIntoView({ behavior: scrollBehavior });
          return;
        }

        var group = catBtn.getAttribute('data-group');
        var catId = catBtn.getAttribute('data-cat-id');
        if (group === 'may-bom-nuoc') {
          activePumpFilter = catId;
          document.querySelectorAll('#pump-tabs .filter-tab').forEach(function (t) {
            var active = t.getAttribute('data-filter') === catId;
            t.classList.toggle('is-active', active);
            t.setAttribute('aria-selected', active ? 'true' : 'false');
            t.tabIndex = active ? 0 : -1;
          });
          renderPumpGrid();
          var pumpSection = document.getElementById('sec-may-bom');
          if (pumpSection) pumpSection.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
        } else if (group === 'phun-suong-tuoi') {
          var mistSection = document.getElementById('sec-phun-suong');
          if (mistSection) mistSection.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
        } else if (group === 'phu-kien-tu-dien') {
          var accSection = document.getElementById('sec-phu-kien');
          if (accSection) accSection.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
        }
      }
    });

    // Pump Tabs
    var pumpTabs = document.getElementById('pump-tabs');
    if (pumpTabs) {
      function activatePumpTab(btn) {
        activePumpFilter = btn.getAttribute('data-filter') || 'all';
        pumpTabs.querySelectorAll('.filter-tab').forEach(function (t) {
          var active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.tabIndex = active ? 0 : -1;
        });
        renderPumpGrid();
      }
      pumpTabs.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-tab');
        if (btn) activatePumpTab(btn);
      });
      bindTablistKeyboard(pumpTabs, '.filter-tab', activatePumpTab);
    }

    // Header Search Form
    var searchForm = document.getElementById('header-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        runCatalogSearch({
          category: document.getElementById('search-category').value,
          brand: document.getElementById('search-brand').value,
          query: document.getElementById('search-keyword').value
        });
      });
    }

    // Popular Search Tag Buttons
    document.querySelectorAll('.js-popular-tag').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var kw = link.getAttribute('data-query') || '';
        var input = document.getElementById('search-keyword');
        if (input) input.value = kw;
        runCatalogSearch({ query: kw });
      });
    });

    var clearSearchBtn = document.getElementById('clear-search-btn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', clearCatalogSearch);
    }

    // Mobile Menu Drawer
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mobileDrawer = document.getElementById('mobile-drawer');
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        var isOpen = mobileDrawer.classList.toggle('is-open');
        mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      mobileDrawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          mobileDrawer.classList.remove('is-open');
          mobileToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Modal Close Controls
    [productModal, quoteModal].forEach(function (modal) {
      if (!modal) return;
      modal.addEventListener('click', function (e) {
        if (e.target === modal || e.target.closest('.js-modal-close')) {
          closeModal(modal);
        }
      });
    });

    document.addEventListener('keydown', function (e) {
      var openModal = quoteModal && quoteModal.classList.contains('is-open')
        ? quoteModal
        : (productModal && productModal.classList.contains('is-open') ? productModal : null);
      if (!openModal) return;
      if (e.key === 'Escape') {
        closeModal(openModal);
      } else {
        trapModalTab(openModal, e);
      }
    });

    // Callback Phone Form inside Product Quick-View
    var cbForm = document.getElementById('qv-callback-form');
    if (cbForm) {
      wireInlineClear(cbForm);
      cbForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var phoneInput = document.getElementById('qv-callback-phone');
        var feedback = document.getElementById('qv-callback-feedback');
        var phoneVal = phoneInput ? phoneInput.value.trim() : '';
        clearFieldError(phoneInput);

        if (!isValidVnPhone(phoneVal)) {
          setFieldError(phoneInput, 'Vui lòng nhập SĐT hợp lệ (VD: 0969659663).');
          feedback.hidden = true;
          if (phoneInput) phoneInput.focus();
          return;
        }

        var prodName = productModal ? productModal.dataset.currentProduct : 'sản phẩm';
        feedback.className = 'form-feedback form-feedback--success';
        feedback.textContent = 'Đã ghi nhận SĐT ' + phoneVal + ' cho “' + prodName + '”. Kỹ thuật viên Đại Phát Pump sẽ gọi lại trong ít phút (Hotline 0969 659 663).';
        feedback.hidden = false;
        cbForm.reset();
        markFormClean(cbForm);
      });
    }

    // Main 4-Field Quick Quote Form & Modal Quote Form
    function handleQuoteFormSubmit(formId, feedbackId) {
      var form = document.getElementById(formId);
      var feedback = document.getElementById(feedbackId);
      if (!form || !feedback) return;
      wireInlineClear(form);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInput = form.querySelector('[name="fullname"]');
        var phoneInput = form.querySelector('[name="phone"]');
        var name = nameInput.value.trim();
        var phone = phoneInput.value.trim();
        var need = form.querySelector('[name="need"]').value;
        var firstInvalid = null;

        clearFieldError(nameInput);
        clearFieldError(phoneInput);

        if (!name) {
          setFieldError(nameInput, 'Vui lòng nhập Họ tên hoặc Tên đơn vị.');
          if (!firstInvalid) firstInvalid = nameInput;
        }
        if (!isValidVnPhone(phone)) {
          setFieldError(phoneInput, 'Vui lòng nhập SĐT / Zalo hợp lệ (bắt đầu bằng 0 hoặc +84).');
          if (!firstInvalid) firstInvalid = phoneInput;
        }

        if (firstInvalid) {
          feedback.hidden = true;
          firstInvalid.focus();
          return;
        }

        feedback.className = 'form-feedback form-feedback--success';
        feedback.textContent =
          'Đã tiếp nhận yêu cầu “' + need + '” của Anh/Chị ' + name + ' (' + phone + '). ' +
          'Kỹ thuật Đại Phát Pump sẽ phản hồi trong vòng 15 phút qua SĐT/Zalo. ' +
          'Cần gấp vui lòng gọi trực tiếp 0969 659 663.';
        feedback.hidden = false;
        form.reset();
        markFormClean(form);
      });
    }

    wireBeforeUnloadTracking();

    handleQuoteFormSubmit('quick-quote-form', 'quick-quote-feedback');
    handleQuoteFormSubmit('modal-quote-form', 'modal-quote-feedback');
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    (window.__siteDataReady || Promise.resolve()).then(function () {
      DATA = window.DAIPHAT_DATA;
    renderSidebar();
    renderPumpGrid();
    renderSecondaryGrids();
    renderProjectsAndArticles();
    initHeroCarousel();
    bindEvents();
    });
  });
})();
