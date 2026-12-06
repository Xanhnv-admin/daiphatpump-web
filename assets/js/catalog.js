/* ==========================================================================
   ĐẠI PHÁT PUMP — Phase 2: Product Catalog & Technical Filter Logic
   Classic script for offline file:/// compatibility
   ========================================================================== */

(function () {
  'use strict';

  var DATA = window.DAIPHAT_DATA || null;

  var CATEGORY_LABELS = {
    'may-bom-nuoc': 'Máy bơm nước',
    'dan-dung': 'Máy bơm dân dụng & tăng áp',
    'cong-nghiep': 'Máy bơm công nghiệp ly tâm',
    'pccc': 'Máy bơm chữa cháy PCCC',
    'bom-chim': 'Máy bơm chìm hút bùn / thải',
    'bom-giang-khoan': 'Bơm hỏa tiễn giếng khoan',
    'bom-hoa-chat': 'Máy bơm hóa chất & định lượng',
    'bom-ho-ca': 'Bơm hồ cá & tiểu cảnh',
    'phun-suong-tuoi': 'Máy phun sương & Tưới cây',
    'phun-suong': 'Máy phun sương làm mát',
    'tuoi-cay': 'Hệ thống tưới cây tự động',
    'phu-kien-tu-dien': 'Phụ kiện bơm & Tủ điện',
    'phu-kien': 'Bình tích áp & Phụ kiện bơm',
    'tu-dien': 'Tủ điện điều khiển cụm bơm'
  };

  var HP_LABELS = {
    'duoi-1hp': 'Dưới 1 HP (Dân dụng / Phun sương)',
    '1-5hp': 'Từ 1 – 5 HP',
    '5-20hp': 'Từ 5 – 20 HP',
    'tren-20hp': 'Trên 20 HP (Công nghiệp / PCCC)',
    'khac': 'Phụ kiện / Van / Tủ điện'
  };

  var VOLTAGE_LABELS = {
    '220v': '220V (1 pha)',
    '380v': '380V (3 pha)',
    '24v': '24V (An toàn / Van từ)',
    'co': 'Cơ khí (Không dùng điện)'
  };

  var state = {
    category: '',
    brand: '',
    hp: '',
    voltage: '',
    query: '',
    pricedOnly: false,
    videoOnly: false,
    sort: 'default'
  };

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

  /* ---------- URL Params Sync ---------- */
  function readUrlParams() {
    var params = new URLSearchParams(window.location.search);
    state.category = params.get('cat') || params.get('group') || '';
    state.brand = params.get('brand') || '';
    state.hp = params.get('hp') || '';
    state.voltage = params.get('voltage') || '';
    state.query = params.get('q') || '';
    state.pricedOnly = params.get('priced') === '1';
    state.videoOnly = params.get('video') === '1';
    state.sort = params.get('sort') || 'default';
  }

  function updateUrlFromState() {
    var params = new URLSearchParams();
    if (state.category) params.set('cat', state.category);
    if (state.brand) params.set('brand', state.brand);
    if (state.hp) params.set('hp', state.hp);
    if (state.voltage) params.set('voltage', state.voltage);
    if (state.query && state.query.trim()) params.set('q', state.query.trim());
    if (state.pricedOnly) params.set('priced', '1');
    if (state.videoOnly) params.set('video', '1');
    if (state.sort && state.sort !== 'default') params.set('sort', state.sort);
    var qs = params.toString();
    var url = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    try {
      window.history.replaceState(null, '', url);
    } catch (e) { /* file:// fallback: keep current URL */ }
  }

  function syncInputsFromState() {
    var fCat = document.getElementById('filter-category');
    var fBrand = document.getElementById('filter-brand');
    var fHp = document.getElementById('filter-hp');
    var fVolt = document.getElementById('filter-voltage');
    var fPriced = document.getElementById('filter-priced-only');
    var fVideo = document.getElementById('filter-video-only');
    var sSort = document.getElementById('catalog-sort');

    var hCat = document.getElementById('search-category');
    var hBrand = document.getElementById('search-brand');
    var hKw = document.getElementById('search-keyword');

    if (fCat) fCat.value = state.category;
    if (fBrand) fBrand.value = state.brand.toUpperCase();
    if (fHp) fHp.value = state.hp;
    if (fVolt) fVolt.value = state.voltage;
    if (fPriced) fPriced.checked = state.pricedOnly;
    if (fVideo) fVideo.checked = state.videoOnly;
    if (sSort) sSort.value = state.sort;

    if (hCat) hCat.value = state.category;
    if (hBrand) hBrand.value = state.brand.toUpperCase();
    if (hKw) hKw.value = state.query;

    document.querySelectorAll('.js-sidebar-cat').forEach(function (btn) {
      var catId = btn.getAttribute('data-cat-id');
      var group = btn.getAttribute('data-group');
      var isMatch = state.category && (state.category === catId || state.category === group);
      var matched = Boolean(isMatch);
      btn.classList.toggle('is-active', matched);
      if (matched) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  }

  /* ---------- Filtering & Sorting ---------- */
  function getFilteredProducts() {
    var q = state.query.trim().toLowerCase();

    var filtered = DATA.products.filter(function (p) {
      if (state.category && p.group !== state.category && p.subGroup !== state.category) {
        return false;
      }
      if (state.brand && p.brand.toUpperCase() !== state.brand.toUpperCase()) {
        return false;
      }
      if (state.hp && p.hpRange !== state.hp) {
        return false;
      }
      if (state.voltage && p.voltageCode !== state.voltage) {
        return false;
      }
      if (state.pricedOnly && (p.isContactPrice || p.priceNum === null)) {
        return false;
      }
      if (state.videoOnly && !p.video) {
        return false;
      }
      if (q) {
        var hay = (p.name + ' ' + p.brand + ' ' + p.series + ' ' + p.power + ' ' + p.voltage + ' ' + p.description).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var sorted = filtered.slice();
    if (state.sort === 'price-asc') {
      sorted.sort(function (a, b) {
        if (a.priceNum === null && b.priceNum === null) return 0;
        if (a.priceNum === null) return 1;
        if (b.priceNum === null) return -1;
        return a.priceNum - b.priceNum;
      });
    } else if (state.sort === 'price-desc') {
      sorted.sort(function (a, b) {
        if (a.priceNum === null && b.priceNum === null) return 0;
        if (a.priceNum === null) return 1;
        if (b.priceNum === null) return -1;
        return b.priceNum - a.priceNum;
      });
    } else if (state.sort === 'hp-asc') {
      sorted.sort(function (a, b) {
        if (a.hpNum === null && b.hpNum === null) return 0;
        if (a.hpNum === null) return 1;
        if (b.hpNum === null) return -1;
        return a.hpNum - b.hpNum;
      });
    } else if (state.sort === 'hp-desc') {
      sorted.sort(function (a, b) {
        if (a.hpNum === null && b.hpNum === null) return 0;
        if (a.hpNum === null) return 1;
        if (b.hpNum === null) return -1;
        return b.hpNum - a.hpNum;
      });
    }

    return sorted;
  }

  /* ---------- Render Views ---------- */
  function renderSidebarStatic() {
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
  }

  function renderActiveChips() {
    var container = document.getElementById('active-filters');
    if (!container) return;

    var chips = [];
    if (state.category) {
      chips.push({ key: 'category', label: 'Danh mục: ' + (CATEGORY_LABELS[state.category] || state.category) });
    }
    if (state.brand) {
      chips.push({ key: 'brand', label: 'Hãng: ' + state.brand });
    }
    if (state.hp) {
      chips.push({ key: 'hp', label: 'Công suất: ' + (HP_LABELS[state.hp] || state.hp) });
    }
    if (state.voltage) {
      chips.push({ key: 'voltage', label: 'Điện áp: ' + (VOLTAGE_LABELS[state.voltage] || state.voltage) });
    }
    if (state.pricedOnly) {
      chips.push({ key: 'pricedOnly', label: 'Chỉ sản phẩm có giá niêm yết' });
    }
    if (state.videoOnly) {
      chips.push({ key: 'videoOnly', label: 'Chỉ sản phẩm có video' });
    }
    if (state.query.trim()) {
      chips.push({ key: 'query', label: 'Từ khóa: “' + state.query.trim() + '”' });
    }

    if (chips.length === 0) {
      container.hidden = true;
      container.innerHTML = '';
      return;
    }

    container.hidden = false;
    container.innerHTML =
      chips
        .map(function (c) {
          return (
            '<span class="filter-chip">' +
              '<span>' + escapeHtml(c.label) + '</span>' +
              '<button type="button" class="filter-chip-remove js-remove-chip" data-filter-key="' + escapeHtml(c.key) + '" aria-label="Bỏ lọc ' + escapeHtml(c.label) + '">&times;</button>' +
            '</span>'
          );
        })
        .join('') +
      '<button type="button" class="filter-chip-clear js-reset-filters">Xóa tất cả</button>';
  }

  function renderCatalog() {
    var items = getFilteredProducts();
    var grid = document.getElementById('catalog-product-grid');
    var emptyEl = document.getElementById('catalog-empty');
    var countEl = document.getElementById('catalog-result-count');
    var titleEl = document.getElementById('catalog-heading');
    var crumbEl = document.getElementById('breadcrumb-current');

    var activeTitle = 'Tất cả thiết bị ngành nước';
    if (state.category && CATEGORY_LABELS[state.category]) {
      activeTitle = CATEGORY_LABELS[state.category];
    } else if (state.brand) {
      activeTitle = 'Thiết bị hãng ' + state.brand;
    }

    if (titleEl) titleEl.textContent = activeTitle;
    if (crumbEl) {
      crumbEl.textContent = state.category && CATEGORY_LABELS[state.category]
        ? CATEGORY_LABELS[state.category]
        : (state.brand ? 'Hãng ' + state.brand : 'Sản phẩm');
    }
    if (countEl) {
      countEl.innerHTML = 'Hiển thị <strong class="tabular-nums">' + items.length + '</strong> / ' + DATA.products.length + ' sản phẩm';
    }

    renderActiveChips();
    updateUrlFromState();

    if (!grid || !emptyEl) return;
    if (items.length === 0) {
      grid.innerHTML = '';
      grid.hidden = true;
      emptyEl.hidden = false;
    } else {
      emptyEl.hidden = true;
      grid.hidden = false;
      grid.innerHTML = items.map(createProductCardHtml).join('');
    }
  }

  function resetAllFilters() {
    state.category = '';
    state.brand = '';
    state.hp = '';
    state.voltage = '';
    state.query = '';
    state.pricedOnly = false;
    state.videoOnly = false;
    state.sort = 'default';
    syncInputsFromState();
    renderCatalog();
  }

  /* ---------- Modals ---------- */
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

    document.getElementById('qv-spec-body').innerHTML =
      '<tr><th>Model / Series</th><td class="tabular-nums">' + escapeHtml(product.series) + '</td></tr>' +
      '<tr><th>Thương hiệu</th><td>' + escapeHtml(product.brand) + '</td></tr>' +
      '<tr><th>Công suất</th><td class="tabular-nums">' + escapeHtml(product.power) + '</td></tr>' +
      '<tr><th>Điện áp</th><td class="tabular-nums">' + escapeHtml(product.voltage) + '</td></tr>' +
      '<tr><th>Cột áp / Áp lực</th><td class="tabular-nums">' + escapeHtml(product.head) + '</td></tr>' +
      '<tr><th>Lưu lượng / Phủ</th><td class="tabular-nums">' + escapeHtml(product.flow) + '</td></tr>' +
      '<tr><th>Xuất xứ</th><td>' + escapeHtml(product.origin) + '</td></tr>' +
      '<tr><th>Bảo hành</th><td>' + escapeHtml(product.warranty) + '</td></tr>';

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

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    // Technical Filter Form Submit + Live Change
    var techForm = document.getElementById('tech-filter-form');
    if (techForm) {
      techForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.category = document.getElementById('filter-category').value;
        state.brand = document.getElementById('filter-brand').value;
        state.hp = document.getElementById('filter-hp').value;
        state.voltage = document.getElementById('filter-voltage').value;
        state.pricedOnly = document.getElementById('filter-priced-only').checked;
        state.videoOnly = !!document.getElementById('filter-video-only') && document.getElementById('filter-video-only').checked;
        syncInputsFromState();
        renderCatalog();
      });

      ['filter-category', 'filter-brand', 'filter-hp', 'filter-voltage', 'filter-priced-only', 'filter-video-only'].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('change', function () {
          state.category = document.getElementById('filter-category').value;
          state.brand = document.getElementById('filter-brand').value;
          state.hp = document.getElementById('filter-hp').value;
          state.voltage = document.getElementById('filter-voltage').value;
          state.pricedOnly = document.getElementById('filter-priced-only').checked;
          state.videoOnly = !!document.getElementById('filter-video-only') && document.getElementById('filter-video-only').checked;
          syncInputsFromState();
          renderCatalog();
        });
      });
    }

    // Header Search Form
    var searchForm = document.getElementById('header-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        state.category = document.getElementById('search-category').value;
        state.brand = document.getElementById('search-brand').value;
        state.query = document.getElementById('search-keyword').value;
        syncInputsFromState();
        renderCatalog();
      });
    }

    // Popular Search Tag Buttons
    document.querySelectorAll('.js-popular-tag').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        state.query = link.getAttribute('data-query') || '';
        syncInputsFromState();
        renderCatalog();
      });
    });

    // Sort Select
    var sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        renderCatalog();
      });
    }

    // Mobile Filter Toggle
    var mobileFilterBtn = document.getElementById('mobile-filter-toggle');
    var sidebarEl = document.getElementById('catalog-sidebar');
    if (mobileFilterBtn && sidebarEl) {
      mobileFilterBtn.addEventListener('click', function () {
        var collapsed = sidebarEl.classList.toggle('is-collapsed-mobile');
        sidebarEl.classList.toggle('is-open-mobile', !collapsed);
        mobileFilterBtn.setAttribute('aria-expanded', !collapsed ? 'true' : 'false');
        var labelSpan = document.getElementById('mobile-filter-state');
        if (labelSpan) labelSpan.textContent = collapsed ? 'Mở bộ lọc' : 'Thu gọn';
      });
    }

    // Global Click Delegation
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

      var resetTrigger = e.target.closest('.js-reset-filters');
      if (resetTrigger) {
        resetAllFilters();
        return;
      }

      var removeChip = e.target.closest('.js-remove-chip');
      if (removeChip) {
        var key = removeChip.getAttribute('data-filter-key');
        if (key === 'pricedOnly' || key === 'videoOnly') {
          state[key] = false;
        } else if (key in state) {
          state[key] = '';
        }
        syncInputsFromState();
        renderCatalog();
        return;
      }

      var brandTrigger = e.target.closest('.js-brand-filter');
      if (brandTrigger) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        state.brand = brandTrigger.getAttribute('data-brand') || '';
        syncInputsFromState();
        renderCatalog();
        return;
      }

      var catBtn = e.target.closest('.js-sidebar-cat');
      if (catBtn) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var anchor = catBtn.getAttribute('data-anchor');
        if (anchor) return; /* Thẻ <a> tự điều hướng sang dich-vu-du-an.html */
        e.preventDefault();
        state.category = catBtn.getAttribute('data-cat-id') || '';
        syncInputsFromState();
        renderCatalog();
      }
    });

    // Mobile Menu Drawer
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mobileDrawer = document.getElementById('mobile-drawer');
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        var isOpen = mobileDrawer.classList.toggle('is-open');
        mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    // Modal Close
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

    // Modal Quote Form
    var mqForm = document.getElementById('modal-quote-form');
    var mqFeedback = document.getElementById('modal-quote-feedback');
    if (mqForm && mqFeedback) {
      wireInlineClear(mqForm);
      mqForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameInput = mqForm.querySelector('[name="fullname"]');
        var phoneInput = mqForm.querySelector('[name="phone"]');
        var name = nameInput.value.trim();
        var phone = phoneInput.value.trim();
        var need = mqForm.querySelector('[name="need"]').value;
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
          mqFeedback.hidden = true;
          firstInvalid.focus();
          return;
        }

        mqFeedback.className = 'form-feedback form-feedback--success';
        mqFeedback.textContent =
          'Đã tiếp nhận yêu cầu “' + need + '” của Anh/Chị ' + name + ' (' + phone + '). ' +
          'Kỹ thuật Đại Phát Pump sẽ phản hồi trong vòng 15 phút qua SĐT/Zalo. Hotline gấp: 0969 659 663.';
        mqFeedback.hidden = false;
        mqForm.reset();
        markFormClean(mqForm);
      });
    }

    wireBeforeUnloadTracking();
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    (window.__siteDataReady || Promise.resolve()).then(function () {
      DATA = window.DAIPHAT_DATA;
    readUrlParams();
    renderSidebarStatic();
    syncInputsFromState();
    renderCatalog();
    bindEvents();
    });
  });
})();
