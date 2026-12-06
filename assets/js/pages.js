/* ==========================================================================
   ĐẠI PHÁT PUMP — Phase 4: Services, Projects & Contact Page Behavior
   Classic script for offline file:/// compatibility
   ========================================================================== */

(function () {
  'use strict';

  var DATA = window.DAIPHAT_DATA || null;

  function getExtraProjects() {
    return (DATA && DATA.extraProjects) || [];
  }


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

  /* ---------- Render Filterable B2B Projects (dich-vu-du-an.html) ---------- */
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

  function initProjectsSection() {
    var grid = document.getElementById('all-projects-grid');
    var filterBar = document.getElementById('project-filter-bar');
    if (!grid) return;

    function render(filterCat) {
      var list = filterCat === 'all'
        ? getExtraProjects()
        : getExtraProjects().filter(function (p) { return p.category === filterCat; });

      grid.innerHTML = list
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
      bindProjectVideos(grid);
    }

    render('all');

    if (filterBar) {
      function activateProjectTab(btn) {
        var cat = btn.getAttribute('data-project-cat') || 'all';
        filterBar.querySelectorAll('.project-filter-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
          b.tabIndex = active ? 0 : -1;
        });
        render(cat);
        try {
          var urlParams = new URLSearchParams();
          if (cat !== 'all') urlParams.set('cat', cat);
          var qs = urlParams.toString();
          window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
        } catch (e) { /* file:// fallback */ }
      }
      filterBar.addEventListener('click', function (e) {
        var btn = e.target.closest('.project-filter-btn');
        if (btn) activateProjectTab(btn);
      });
      bindTablistKeyboard(filterBar, '.project-filter-btn', activateProjectTab);
      var initialCat = new URLSearchParams(window.location.search).get('cat');
      var initialBtn = initialCat ? filterBar.querySelector('[data-project-cat="' + initialCat + '"]') : null;
      activateProjectTab(initialBtn || filterBar.querySelector('.project-filter-btn'));
    }
  }

  /* ---------- FAQ Accordion ---------- */
  function initFaq() {
    document.querySelectorAll('.faq-trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;
        var isExpanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        panel.hidden = isExpanded;
        var icon = btn.querySelector('.faq-icon');
        if (icon) icon.textContent = isExpanded ? '+' : '−';
      });
    });
  }

  /* ---------- Contact Channels (lien-he.html) ---------- */
  function renderContactChannels() {
    var box = document.getElementById('contact-channels-grid');
    if (!box) return;

    box.innerHTML = DATA.contacts
      .map(function (c) {
        return (
          '<div class="contact-channel-card">' +
            '<span class="contact-channel-role">' + escapeHtml(c.role) + '</span>' +
            '<a class="contact-channel-phone tabular-nums" href="tel:' + escapeHtml(c.phoneRaw) + '">' + escapeHtml(c.phoneDisplay) + '</a>' +
            '<div class="contact-channel-actions">' +
              '<a class="btn btn-signal btn-sm" href="tel:' + escapeHtml(c.phoneRaw) + '">Gọi ngay</a>' +
              '<a class="btn btn-zalo btn-sm" href="' + escapeHtml(c.zaloUrl) + '" target="_blank" rel="noopener">Chat Zalo</a>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  /* ---------- Shared Header Search Redirect, Forms, Drawer, Modals ---------- */
  function initSharedControls() {
    var searchForm = document.getElementById('header-search-form');
    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var params = new URLSearchParams();
        var cat = document.getElementById('search-category').value;
        var brand = document.getElementById('search-brand').value;
        var kw = document.getElementById('search-keyword').value.trim();
        if (cat) params.set('cat', cat);
        if (brand) params.set('brand', brand);
        if (kw) params.set('q', kw);
        var qs = params.toString();
        window.location.href = 'san-pham.html' + (qs ? '?' + qs : '');
      });
    }

    /* .js-popular-tag là thẻ <a href="san-pham.html?q=..."> tự điều hướng */

    // Mobile Drawer
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mobileDrawer = document.getElementById('mobile-drawer');
    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        var isOpen = mobileDrawer.classList.toggle('is-open');
        mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    // Print Capability Profile button (lien-he.html)
    var printProfileBtn = document.getElementById('btn-print-profile');
    if (printProfileBtn) {
      printProfileBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // Quote Modal
    var quoteModal = document.getElementById('quote-modal');
    function closeQuoteModal() {
      if (!quoteModal || !quoteModal.classList.contains('is-open')) return;
      quoteModal.classList.remove('is-open');
      document.body.style.overflow = '';
      if (quoteModal._prevFocus && typeof quoteModal._prevFocus.focus === 'function') {
        quoteModal._prevFocus.focus();
      }
      quoteModal._prevFocus = null;
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('.js-open-quote-modal');
      if (trigger && quoteModal) {
        quoteModal._prevFocus = trigger;
        quoteModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        var focusables = getFocusableElements(quoteModal);
        if (focusables.length) focusables[0].focus();
      }
    });

    if (quoteModal) {
      quoteModal.addEventListener('click', function (e) {
        if (e.target === quoteModal || e.target.closest('.js-modal-close')) {
          closeQuoteModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!quoteModal || !quoteModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeQuoteModal();
      else trapModalTab(quoteModal, e);
    });

    // Render động bảng giá qua Intl.NumberFormat
    if (DATA.formatVnd) {
      document.querySelectorAll('[data-vnd]').forEach(function (el) {
        var val = Number(el.getAttribute('data-vnd'));
        if (!isNaN(val)) el.textContent = DATA.formatVnd(val);
      });
    }

    // Forms (Modal Quote, Service Booking, Contact Inquiry)
    function wireForm(formId, feedbackId) {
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
        var needEl = form.querySelector('[name="need"]');
        var need = needEl ? needEl.value : 'Tư vấn kỹ thuật';
        var firstInvalid = null;

        clearFieldError(nameInput);
        clearFieldError(phoneInput);

        if (!name) {
          setFieldError(nameInput, 'Vui lòng nhập Họ tên hoặc Tên đơn vị.');
          if (!firstInvalid) firstInvalid = nameInput;
        }
        if (!isValidVnPhone(phone)) {
          setFieldError(phoneInput, 'Vui lòng nhập SĐT / Zalo hợp lệ (VD: 0969659663).');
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
          'Đội kỹ thuật Đại Phát Pump sẽ phản hồi trong vòng 15 phút qua SĐT/Zalo. Cần hỗ trợ khẩn gọi 0969 659 663.';
        feedback.hidden = false;
        form.reset();
        markFormClean(form);
      });
    }

    wireBeforeUnloadTracking();

    wireForm('modal-quote-form', 'modal-quote-feedback');
    wireForm('service-booking-form', 'service-booking-feedback');
    wireForm('contact-page-form', 'contact-page-feedback');
  }

  document.addEventListener('DOMContentLoaded', function () {
    (window.__siteDataReady || Promise.resolve()).then(function () {
      DATA = window.DAIPHAT_DATA;
    initProjectsSection();
    initFaq();
    renderContactChannels();
    initSharedControls();
    });
  });
})();
