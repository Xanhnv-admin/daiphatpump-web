/* ==========================================================================
   ĐẠI PHÁT PUMP — Phase 3: Product Detail Page Behavior
   Classic script for offline file:/// compatibility
   ========================================================================== */

(function () {
  'use strict';

  var DATA = window.DAIPHAT_DATA || null;

  var GROUP_LABELS = {
    'may-bom-nuoc': 'Máy bơm nước',
    'phun-suong-tuoi': 'Máy phun sương & Tưới cây',
    'phu-kien-tu-dien': 'Phụ kiện & Tủ điện'
  };

  var SUBGROUP_LABELS = {
    'dan-dung': 'Bơm dân dụng & tăng áp',
    'cong-nghiep': 'Bơm công nghiệp ly tâm',
    'pccc': 'Bơm chữa cháy PCCC',
    'bom-chim': 'Bơm chìm hút bùn / thải',
    'bom-giang-khoan': 'Bơm hỏa tiễn giếng khoan',
    'bom-hoa-chat': 'Máy bơm hóa chất & định lượng',
    'bom-ho-ca': 'Bơm hồ cá & tiểu cảnh',
    'phun-suong': 'Máy phun sương làm mát',
    'tuoi-cay': 'Hệ thống tưới cây tự động',
    'phu-kien': 'Bình tích áp & Phụ kiện',
    'tu-dien': 'Tủ điện điều khiển cụm bơm'
  };

  var CATEGORY_CONTENT = {
    'dan-dung': {
      highlights: [
        'Vận hành êm ái, thiết kế nhỏ gọn dễ lắp đặt tại ban công, sân thượng hoặc hộc kỹ thuật nhà phố.',
        'Động cơ dây đồng bền bỉ, tích hợp rơ-le nhiệt tự ngắt khi quá tải giúp tăng tuổi thọ thiết bị.',
        'Duy trì áp lực nước ổn định cho vòi sen, máy giặt, bình nóng lạnh đồng thời nhiều tầng.'
      ],
      applications: [
        'Tăng áp nước sinh hoạt cho nhà phố, biệt thự, căn hộ dịch vụ và khách sạn mini.',
        'Bơm đẩy cao từ bể ngầm lên bồn chứa sân thượng 2–6 tầng.',
        'Cấp nước đầu vào ổn định cho hệ thống lọc tổng sinh hoạt.'
      ]
    },
    'cong-nghiep': {
      highlights: [
        'Kết cấu đầu bơm gang/inox dày tiêu chuẩn châu Âu, chịu áp lực và chạy liên tục nhiều giờ.',
        'Phớt cơ khí chịu mài mòn cao, dễ bảo trì thay thế phụ tùng sẵn kho tại TP.HCM.',
        'Đầy đủ chứng từ nhập khẩu CO/CQ và hóa đơn VAT phục vụ nghiệm thu công trình.'
      ],
      applications: [
        'Lắp cụm bơm tăng áp biến tần cho chung cư, tòa nhà văn phòng, trung tâm thương mại.',
        'Cấp nước sản xuất, giải nhiệt chiller, tháp giải nhiệt trong nhà máy KCN.',
        'Hệ thống bơm cấp nước thủy lợi, trang trại và trạm bơm chuyển tiếp.'
      ]
    },
    'pccc': {
      highlights: [
        'Cột áp và lưu lượng lớn đáp ứng tiêu chuẩn thiết kế phòng cháy chữa cháy vách tường & sprinkler.',
        'Kết cấu trục rời linh hoạt ghép nối động cơ điện 3 pha hoặc động cơ Diesel dự phòng.',
        'Hỗ trợ trọn bộ hồ sơ CO/CQ, kiểm định PCCC và đấu nối tủ điều khiển liên động.'
      ],
      applications: [
        'Trạm bơm chữa cháy chính và bơm dự phòng cho nhà xưởng, kho logistics trong KCN.',
        'Hệ thống PCCC chung cư, cao ốc văn phòng, bệnh viện, trường học.',
        'Cải tạo, thay thế đầu bơm hoặc bảo trì định kỳ hệ thống bơm PCCC hiện hữu.'
      ]
    },
    'bom-chim': {
      highlights: [
        'Thiết kế thả chìm giải nhiệt trực tiếp bằng nước, cánh bơm chống kẹt rác và bùn loãng hiệu quả.',
        'Cấp bảo vệ chống nước IP68, vỏ inox/gang chống ăn mòn trong môi trường nước thải.',
        'Có thể lắp kèm phao tự động đóng ngắt theo mực nước hố ga, tầng hầm.'
      ],
      applications: [
        'Bơm thoát nước ngập úng tầng hầm, hố thang máy, bãi giữ xe và sân vườn.',
        'Bơm hố thu nước thải sinh hoạt, bể tách mỡ nhà hàng và trạm xử lý nước thải.',
        'Hút nước công trình xây dựng, ao hồ, đài phun nước và tiểu cảnh.'
      ]
    },
    'bom-giang-khoan': {
      highlights: [
        'Bơm đặt chìm trong giếng khoan, thân bơm thon gọn theo đường kính giếng 3–6 inch.',
        'Chọn model theo độ sâu giếng, lưu lượng khai thác và đường ống ra thực tế.',
        'Có đầy đủ model 1 pha và 3 pha cho giếng gia đình, trang trại và công nghiệp.'
      ],
      applications: [
        'Cấp nước sinh hoạt từ giếng khoan cho nhà phố, biệt thự và khu dân cư.',
        'Tưới cây, tưới nông nghiệp và cấp nước sản xuất từ giếng khoan.',
        'Tăng áp hệ thống nước giếng cho tòa nhà, nhà xưởng.'
      ]
    },
    'bom-hoa-chat': {
      highlights: [
        'Định lượng hóa chất chính xác cho xử lý nước, bể bơi và hệ thống công nghiệp.',
        'Nhiều lựa chọn vật liệu đầu bơm (PP, PVDF, FRPP, inox) theo từng loại hóa chất.',
        'Dải lưu lượng từ vài L/h đến hàng trăm L/h, áp lực đến 16 bar tùy model.'
      ],
      applications: [
        'Châm hóa chất clo, axit/kiềm cho hệ thống xử lý nước và bể bơi.',
        'Định lượng hóa chất trong sản xuất, xi mạ và chế biến thực phẩm.',
        'Châm phụ gia cho lò hơi, tháp giải nhiệt.'
      ]
    },
    'bom-ho-ca': {
      highlights: [
        'Vận hành êm, tiết kiệm điện, phù hợp chạy liên tục cho hồ cá và tiểu cảnh.',
        'Lưu lượng đa dạng từ 2.500 L/h cho hồ nhỏ đến 38.000 L/h cho hồ lớn.',
        'Dễ vệ sinh, bảo trì và thay thế khi cần.'
      ],
      applications: [
        'Tuần hoàn nước, chạy lọc và tạo thác cho hồ cá Koi, hồ thủy sinh.',
        'Bơm tiểu cảnh, đài phun nước mini trong sân vườn, quán cà phê.',
        'Thay nước và luân chuyển nước cho bể nuôi trồng thủy sản nhỏ.'
      ]
    },
    'phun-suong': {
      highlights: [
        'Hạt sương mịn đồng đều, giảm nhiệt nhanh 5–8°C mà không gây đọng nước ướt nền.',
        'Linh kiện đồng bộ (béc đồng chống nhỏ giọt, dây PE chịu áp, cốc lọc nước chống nghẹt).',
        'Dễ tự lắp đặt theo hướng dẫn hoặc đặt đội kỹ thuật Đại Phát Pump thi công trọn gói trong ngày.'
      ],
      applications: [
        'Làm mát mặt tiền quán cà phê, quán ăn sân vườn, nhà hàng và khu vui chơi.',
        'Dập bụi, hạ nhiệt xưởng cơ khí, xưởng gỗ, kho hàng và bãi giữ xe.',
        'Tạo ẩm cho vườn lan, nhà màng nông nghiệp và khu trồng nấm.'
      ]
    },
    'tuoi-cay': {
      highlights: [
        'Tự động hẹn giờ tưới mỗi ngày giúp tiết kiệm 35–45% lượng nước và công chăm sóc.',
        'Béc nhỏ giọt bù áp và vòi phun mưa phân bổ nước đều từng gốc cây, không văng bẩn tường.',
        'Dễ mở rộng thêm nhánh ống hoặc tích hợp cảm biến mưa, điều khiển từ xa qua điện thoại.'
      ],
      applications: [
        'Tưới tự động ban công chung cư, vườn sân thượng và tiểu cảnh nhà phố.',
        'Tưới bãi cỏ, hàng rào và cảnh quan sân vườn biệt thự, resort.',
        'Tưới nông nghiệp công nghệ cao, nhà lưới và trang trại cây ăn trái.'
      ]
    },
    'phu-kien': {
      highlights: [
        'Vật tư chính hãng chịu áp chuẩn PN10 – PN16, tương thích rộng với nhiều thương hiệu máy bơm.',
        'Giúp bảo vệ máy bơm khỏi chạy khô, giảm số lần đóng ngắt và hạn chế hiện tượng búa nước.',
        'Sẵn hàng số lượng lớn tại kho 244 Hoàng Văn Thụ, giao ngay trong 2 giờ nội thành TP.HCM.'
      ],
      applications: [
        'Lắp bổ sung hoặc thay thế bảo trì cho cụm bơm tăng áp gia đình và tòa nhà.',
        'Bảo vệ động cơ máy bơm khi mất nước nguồn hoặc quá áp đường ống.',
        'Hoàn thiện đường ống hút/xả cho trạm bơm công nghiệp và PCCC.'
      ]
    },
    'tu-dien': {
      highlights: [
        'Gia công lắp ráp tại xưởng kỹ thuật Đại Phát Pump dùng thiết bị đóng cắt LS / Schneider chính hãng.',
        'Tích hợp bảo vệ mất pha, ngược pha, quá dòng và chế độ chạy luân phiên tự động đảo bơm.',
        'Sơ đồ đấu nối rõ ràng, dán nhãn dây chuẩn kỹ thuật giúp vận hành và bảo trì an toàn.'
      ],
      applications: [
        'Điều khiển cụm 2–3 bơm tăng áp chạy luân phiên / biến tần cho tòa nhà & khách sạn.',
        'Tủ điều khiển trạm bơm PCCC tự động (Điện – Diesel – Bù áp).',
        'Tủ điều khiển bơm chìm hố ga theo phao mực nước và bơm tưới hẹn giờ.'
      ]
    }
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

  function getSelectedProduct() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var found = id ? DATA.products.find(function (p) { return p.id === id; }) : null;
    if (found) return found;
    return DATA.products.find(function (p) { return p.id === 'pentax-cm-50-200b'; }) || DATA.products[0];
  }

  function createRelatedCardHtml(item) {
    var priceClass = item.isContactPrice ? 'product-card-price product-card-price--contact' : 'product-card-price';
    var detailUrl = 'chi-tiet-san-pham.html?id=' + encodeURIComponent(item.id);
    var zaloMsg = encodeURIComponent('Chào Đại Phát Pump, tôi cần báo giá sản phẩm: ' + item.name + ' (' + item.series + ')');
    var primaryZalo = DATA.contacts[0].zaloUrl + '?text=' + zaloMsg;

    return (
      '<article class="product-card">' +
        '<a class="product-card-media" href="' + detailUrl + '">' +
          '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" width="600" height="600" loading="lazy" decoding="async">' +
          '<span class="product-brand-badge">' + escapeHtml(item.brand) + '</span>' +
          '<span class="product-series-tag">' + escapeHtml(item.series) + '</span>' +
          (item.video ? '<span class="product-video-badge">▶ Video</span>' : '') +
        '</a>' +
        '<div class="product-card-body">' +
          '<a class="product-card-title" href="' + detailUrl + '">' + escapeHtml(item.name) + '</a>' +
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

  /* ---------- Render Sidebar ---------- */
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
            '<a class="category-nav-btn" href="' + escapeHtml(href) + '">' +
              '<span>' + escapeHtml(cat.label) + '</span>' +
              '<span class="category-count tabular-nums">' + escapeHtml(cat.count) + '</span>' +
            '</a>'
          );
        })
        .join('');
    }

    var bestEl = document.getElementById('sidebar-bestsellers');
    if (bestEl) {
      var bestItems = DATA.products.filter(function (p) { return p.bestseller; }).slice(0, 5);
      bestEl.innerHTML = bestItems
        .map(function (p) {
          var url = 'chi-tiet-san-pham.html?id=' + encodeURIComponent(p.id);
          return (
            '<div class="bestseller-item">' +
              '<a class="bestseller-thumb-link" href="' + url + '">' +
                '<img class="bestseller-thumb" src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" width="58" height="58" loading="lazy" decoding="async">' +
              '</a>' +
              '<div>' +
                '<a class="bestseller-title" href="' + url + '">' + escapeHtml(p.name) + '</a>' +
                '<div class="bestseller-spec tabular-nums">' + escapeHtml(p.power) + ', cột áp ' + escapeHtml(p.head) + '</div>' +
                '<div class="bestseller-price tabular-nums">' + escapeHtml(p.priceText) + '</div>' +
              '</div>' +
            '</div>'
          );
        })
        .join('');
    }
  }

  /* ---------- Render Product Details ---------- */
  function renderProductDetail(product) {
    document.title = product.name + ' - ĐẠI PHÁT PUMP TP.HCM';

    // Breadcrumbs
    var crumbGroup = document.getElementById('breadcrumb-group');
    var crumbCurrent = document.getElementById('breadcrumb-product');
    if (crumbGroup) {
      crumbGroup.textContent = SUBGROUP_LABELS[product.subGroup] || GROUP_LABELS[product.group] || 'Thiết bị';
      crumbGroup.href = 'san-pham.html?cat=' + encodeURIComponent(product.subGroup);
    }
    if (crumbCurrent) {
      crumbCurrent.textContent = product.name;
    }

    // Gallery & Context Thumbnails
    var galleryImages = [
      { type: 'image', src: product.image, caption: product.name + ' (ảnh thiết bị chuẩn)', label: 'Thiết bị', contain: true }
    ];
    (product.images || []).forEach(function (src) {
      if (src && src !== product.image) {
        galleryImages.push({ type: 'image', src: src, caption: product.name + ' — ảnh bổ sung', label: 'Ảnh thêm', contain: true });
      }
    });
    galleryImages.push(
      { type: 'image', src: 'assets/images/hero-pump-station.jpg', caption: 'Ảnh lắp đặt thực tế tại công trình (tham khảo)', label: 'Ứng dụng', contain: false },
      { type: 'image', src: 'assets/images/hero-warehouse.jpg', caption: 'Kho hàng sẵn có tại 244 Hoàng Văn Thụ, P. Tân Sơn Nhất, TP.HCM', label: 'Kho hàng', contain: false }
    );
    if (product.video) {
      galleryImages.splice(1, 0, { type: 'video', src: product.video, caption: 'Video sản phẩm ' + product.name, label: 'Video', contain: true });
    }

    var mainImg = document.getElementById('pd-main-img');
    var mainVideo = document.getElementById('pd-main-video');
    var mainFrameEl = document.getElementById('pd-main-frame');
    var zoomHint = document.getElementById('pd-zoom-hint');
    var brandBadge = document.getElementById('pd-brand-badge');
    var seriesTag = document.getElementById('pd-series-tag');
    var thumbsEl = document.getElementById('pd-thumbs');

    function setMainPhoto(idx) {
      var item = galleryImages[idx] || galleryImages[0];
      var isVideo = item.type === 'video';
      if (mainImg) {
        mainImg.hidden = isVideo;
        if (!isVideo) {
          mainImg.src = item.src;
          mainImg.alt = item.caption;
        }
        mainImg.classList.toggle('pd-main-img--cover', !item.contain);
        mainImg.dataset.caption = item.caption;
        mainImg.dataset.mediaType = isVideo ? 'video' : 'image';
      }
      if (mainVideo) {
        mainVideo.hidden = !isVideo;
        if (isVideo) {
          if (mainVideo.getAttribute('src') !== item.src) {
            mainVideo.src = item.src;
            mainVideo.load();
          }
        } else {
          mainVideo.pause();
        }
      }
      if (mainFrameEl) {
        mainFrameEl.classList.toggle('is-video', isVideo);
        mainFrameEl.setAttribute('aria-label', isVideo ? 'Video sản phẩm' : 'Bấm để phóng to ảnh sản phẩm');
      }
      if (zoomHint) zoomHint.textContent = isVideo ? 'Video sản phẩm' : 'Bấm để phóng to';
      if (thumbsEl) {
        thumbsEl.querySelectorAll('.pd-thumb').forEach(function (btn, i) {
          btn.classList.toggle('is-active', i === idx);
        });
      }
    }

    if (brandBadge) brandBadge.textContent = product.brand;
    if (seriesTag) seriesTag.textContent = product.series;
    if (thumbsEl) {
      thumbsEl.innerHTML = galleryImages
        .map(function (img, idx) {
          var mediaHtml = img.type === 'video'
            ? '<video muted playsinline preload="metadata" src="' + escapeHtml(img.src) + '"></video>'
            : '<img src="' + escapeHtml(img.src) + '" alt="' + escapeHtml(img.caption) + '" width="120" height="90" decoding="async">';
          return (
            '<button type="button" class="pd-thumb' + (img.contain ? ' pd-thumb--contain' : '') + (idx === 0 ? ' is-active' : '') + '" data-thumb-idx="' + idx + '" aria-label="Xem ' + (img.type === 'video' ? 'video ' : 'ảnh ') + escapeHtml(img.label || ('số ' + (idx + 1))) + '">' +
              mediaHtml +
            '</button>'
          );
        })
        .join('');

      thumbsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.pd-thumb');
        if (!btn) return;
        setMainPhoto(Number(btn.getAttribute('data-thumb-idx')) || 0);
      });
    }
    setMainPhoto(0);

    // Core Info
    document.getElementById('pd-title').textContent = product.name;
    var priceEl = document.getElementById('pd-price');
    var vatNote = document.getElementById('pd-vat-note');
    if (priceEl) {
      priceEl.textContent = product.priceText;
      priceEl.className = product.isContactPrice ? 'pd-price pd-price--contact tabular-nums' : 'pd-price tabular-nums';
    }
    if (vatNote) {
      vatNote.textContent = product.isContactPrice
        ? '(Báo giá dự án & chiết khấu đại lý qua Zalo / Hotline)'
        : '(Chưa bao gồm VAT 10% — Có xuất hóa đơn công ty)';
    }

    var specRowsHtml =
      '<tr><th>Model / Mã hàng</th><td class="tabular-nums">' + escapeHtml(product.series) + '</td></tr>' +
      '<tr><th>Thương hiệu</th><td>' + escapeHtml(product.brand) + '</td></tr>' +
      '<tr><th>Công suất</th><td class="tabular-nums">' + escapeHtml(product.power) + '</td></tr>' +
      '<tr><th>Nguồn điện áp</th><td class="tabular-nums">' + escapeHtml(product.voltage) + '</td></tr>' +
      '<tr><th>Cột áp / Áp lực</th><td class="tabular-nums">' + escapeHtml(product.head) + '</td></tr>' +
      '<tr><th>Lưu lượng / Diện tích</th><td class="tabular-nums">' + escapeHtml(product.flow) + '</td></tr>' +
      '<tr><th>Xuất xứ / Chứng từ</th><td>' + escapeHtml(product.origin) + '</td></tr>' +
      '<tr><th>Bảo hành</th><td>' + escapeHtml(product.warranty) + '</td></tr>';

    document.getElementById('pd-spec-body').innerHTML = specRowsHtml;
    var fullSpecBody = document.getElementById('pd-full-spec-body');
    if (fullSpecBody) {
      fullSpecBody.innerHTML =
        specRowsHtml +
        '<tr><th>Nhóm thiết bị</th><td>' + escapeHtml(SUBGROUP_LABELS[product.subGroup] || GROUP_LABELS[product.group]) + '</td></tr>' +
        '<tr><th>Dịch vụ đi kèm</th><td>Giao hàng, lắp đặt tận nơi TP.HCM &amp; các tỉnh phía Nam; hỗ trợ bơm dự phòng khi bảo trì</td></tr>' +
        '<tr><th>Đơn vị cung cấp</th><td>CÔNG TY TNHH THƯƠNG MẠI DỊCH VỤ KT CƠ ĐIỆN ĐẠI PHÁT PUMP (MST: 0318816336)</td></tr>';
    }

    // 3 Zalo Buttons
    var zaloMsg = encodeURIComponent('Chào Đại Phát Pump, tôi muốn hỏi báo giá & tồn kho mã: ' + product.name + ' (' + product.series + ')');
    var zaloGrid = document.getElementById('pd-zalo-grid');
    if (zaloGrid) {
      zaloGrid.innerHTML = DATA.contacts
        .map(function (c) {
          return (
            '<a class="pd-zalo-btn" href="' + c.zaloUrl + '?text=' + zaloMsg + '" target="_blank" rel="noopener">' +
              '<strong class="tabular-nums">Zalo ' + escapeHtml(c.phoneDisplay) + '</strong>' +
              '<span>' + escapeHtml(c.role) + '</span>' +
            '</a>'
          );
        })
        .join('');
    }

    // Detailed Description Tab
    var catInfo = CATEGORY_CONTENT[product.subGroup] || CATEGORY_CONTENT['cong-nghiep'];
    document.getElementById('pd-desc-lead').textContent = product.description;
    document.getElementById('pd-highlights-list').innerHTML = catInfo.highlights
      .map(function (h) { return '<li>' + escapeHtml(h) + '</li>'; })
      .join('');
    document.getElementById('pd-applications-list').innerHTML = catInfo.applications
      .map(function (a) { return '<li>' + escapeHtml(a) + '</li>'; })
      .join('');

    // Related Products (up to 4)
    var sameSub = DATA.products.filter(function (p) { return p.id !== product.id && p.subGroup === product.subGroup; });
    var sameGroup = DATA.products.filter(function (p) { return p.id !== product.id && p.group === product.group && p.subGroup !== product.subGroup; });
    var related = sameSub.concat(sameGroup).slice(0, 4);

    var relatedGrid = document.getElementById('pd-related-grid');
    if (relatedGrid) {
      relatedGrid.innerHTML = related.map(createRelatedCardHtml).join('');
    }
  }

  /* ---------- Interactive Wiring ---------- */
  function bindEvents(product) {
    // Tabs
    var tabNav = document.getElementById('pd-tab-nav');
    if (tabNav) {
      function activateDetailTab(btn) {
        var targetId = btn.getAttribute('data-tab');
        tabNav.querySelectorAll('.pd-tab-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
          b.tabIndex = active ? 0 : -1;
        });
        document.querySelectorAll('.pd-tab-panel').forEach(function (panel) {
          panel.hidden = panel.id !== targetId;
        });
      }
      tabNav.addEventListener('click', function (e) {
        var btn = e.target.closest('.pd-tab-btn');
        if (btn) activateDetailTab(btn);
      });
      bindTablistKeyboard(tabNav, '.pd-tab-btn', activateDetailTab);
    }

    // Zoom Lightbox
    var mainFrame = document.getElementById('pd-main-frame');
    var mainImg = document.getElementById('pd-main-img');
    var mainVideo = document.getElementById('pd-main-video');
    var lightbox = document.getElementById('img-lightbox');
    var lbImg = document.getElementById('lb-img');
    var lbVideo = document.getElementById('lb-video');
    var lbCaption = document.getElementById('lb-caption');

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      if (lbVideo) lbVideo.pause();
      if (!document.querySelector('.modal-backdrop.is-open')) {
        document.body.style.overflow = '';
      }
      if (lightbox._prevFocus && typeof lightbox._prevFocus.focus === 'function') {
        lightbox._prevFocus.focus();
      }
      lightbox._prevFocus = null;
    }

    if (mainFrame && lightbox && lbImg && mainImg) {
      mainFrame.addEventListener('click', function () {
        var showingVideo = !!(mainVideo && !mainVideo.hidden);
        if (showingVideo) return;
        lightbox._prevFocus = mainFrame;
        if (lbVideo) {
          lbVideo.pause();
          lbVideo.hidden = true;
        }
        lbImg.hidden = false;
        lbImg.src = mainImg.src;
        lbImg.alt = mainImg.alt;
        if (lbCaption) lbCaption.textContent = mainImg.dataset.caption || product.name;
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        var focusables = getFocusableElements(lightbox);
        if (focusables.length) focusables[0].focus();
      });

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target.closest('.js-lightbox-close')) {
          closeLightbox();
        }
      });
    }

    // Print / Save PDF Spec Sheet
    var printBtn = document.getElementById('pd-print-pdf');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // Inline Callback Phone Form
    var cbForm = document.getElementById('pd-callback-form');
    var cbFeedback = document.getElementById('pd-callback-feedback');
    if (cbForm && cbFeedback) {
      wireInlineClear(cbForm);
      cbForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var phoneInput = document.getElementById('pd-callback-phone');
        var phoneVal = phoneInput ? phoneInput.value.trim() : '';
        clearFieldError(phoneInput);

        if (!isValidVnPhone(phoneVal)) {
          setFieldError(phoneInput, 'Vui lòng nhập SĐT hợp lệ (VD: 0969659663).');
          cbFeedback.hidden = true;
          if (phoneInput) phoneInput.focus();
          return;
        }

        cbFeedback.className = 'form-feedback form-feedback--success';
        cbFeedback.textContent =
          'Đã ghi nhận SĐT ' + phoneVal + ' cho mã “' + product.name + '”. ' +
          'Kỹ thuật viên Đại Phát Pump sẽ gọi lại báo giá & tồn kho trong ít phút (Hotline 0969 659 663).';
        cbFeedback.hidden = false;
        cbForm.reset();
        markFormClean(cbForm);
      });
    }

    // Header Search redirects to san-pham.html with query params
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

    // Quick Quote Modal
    var quoteModal = document.getElementById('quote-modal');
    function closeQuoteModal() {
      if (!quoteModal || !quoteModal.classList.contains('is-open')) return;
      quoteModal.classList.remove('is-open');
      if (!lightbox || !lightbox.classList.contains('is-open')) {
        document.body.style.overflow = '';
      }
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
          setFieldError(phoneInput, 'Vui lòng nhập SĐT / Zalo hợp lệ.');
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
          'Kỹ thuật Đại Phát Pump sẽ phản hồi trong vòng 15 phút qua SĐT/Zalo.';
        mqFeedback.hidden = false;
        mqForm.reset();
        markFormClean(mqForm);
      });
    }

    wireBeforeUnloadTracking();

    document.addEventListener('keydown', function (e) {
      var openModal = lightbox && lightbox.classList.contains('is-open')
        ? lightbox
        : (quoteModal && quoteModal.classList.contains('is-open') ? quoteModal : null);
      if (!openModal) return;
      if (e.key === 'Escape') {
        if (openModal === lightbox) closeLightbox();
        else closeQuoteModal();
      } else {
        trapModalTab(openModal, e);
      }
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    (window.__siteDataReady || Promise.resolve()).then(function () {
      DATA = window.DAIPHAT_DATA;
    var product = getSelectedProduct();
    renderSidebar();
    renderProductDetail(product);
    bindEvents(product);
    });
  });
})();
