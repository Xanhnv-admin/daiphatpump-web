/* ==========================================================================
   ĐẠI PHÁT PUMP — Content loader (Sveltia CMS JSON files)
   Ưu tiên đọc content/*.json do /admin quản lý.
   Lỗi fetch (vd mở file:// offline) thì dùng dữ liệu dự phòng trong data.js.
   ========================================================================== */

(function () {
  'use strict';

  var fallback = window.DAIPHAT_DATA || {};

  function formatVnd(n) {
    if (typeof fallback.formatVnd === 'function') return fallback.formatVnd(n);
    return n.toLocaleString('vi-VN') + ' ₫';
  }

  function parseHp(power) {
    if (!power) return null;
    var text = String(power);
    var hpMatch = text.match(/([\d.,]+)\s*HP/i);
    if (hpMatch) return parseFloat(hpMatch[1].replace(',', '.'));
    var wMatch = text.match(/([\d.,]+)\s*W\b/i);
    if (wMatch) return parseFloat(wMatch[1].replace(',', '.')) / 1000;
    return null;
  }

  function normalizeMediaPath(p) {
    if (!p) return p;
    var s = String(p).replace(/\\/g, '/');
    var idx = s.indexOf('assets/');
    if (idx > 0) return s.slice(idx);
    if (s.indexOf('/') < 0 && s.indexOf('.') >= 0) return 'assets/images/uploads/' + s;
    return s;
  }

  function normalizeMedia(item) {
    var copy = Object.assign({}, item);
    copy.image = normalizeMediaPath(copy.image);
    copy.video = normalizeMediaPath(copy.video);
    if (Array.isArray(copy.images)) copy.images = copy.images.map(normalizeMediaPath);
    return copy;
  }

  function normalizeProducts(list) {
    return (list || []).map(function (p) {
      var item = normalizeMedia(p);
      if (item.priceNum != null && !isNaN(Number(item.priceNum))) {
        item.priceNum = Number(item.priceNum);
        item.priceText = formatVnd(item.priceNum);
        item.isContactPrice = false;
      } else {
        item.priceText = 'Liên hệ báo giá';
        item.isContactPrice = true;
      }
      var hp = parseHp(item.power);
      if (hp != null && !isNaN(hp)) item.hpNum = hp;
      return item;
    });
  }

  function brandMaps(products) {
    var byUpper = {};
    (products || []).forEach(function (p) {
      if (!p.brand) return;
      var upper = String(p.brand).toUpperCase();
      if (!byUpper[upper]) byUpper[upper] = String(p.brand);
    });
    return byUpper;
  }

  function rebuildBrandSelects(products) {
    var byUpper = brandMaps(products);
    var keys = Object.keys(byUpper).sort();
    ['search-brand', 'filter-brand'].forEach(function (id) {
      var sel = document.getElementById(id);
      if (!sel) return;
      var current = sel.value;
      while (sel.options.length > 1) sel.remove(1);
      keys.forEach(function (upper) {
        var opt = document.createElement('option');
        opt.value = upper;
        opt.textContent = byUpper[upper];
        sel.appendChild(opt);
      });
      if (current) sel.value = String(current).toUpperCase();
    });
    return keys;
  }

  function finalize(data) {
    if (data.products && data.sidebarCategories) {
      data.sidebarCategories = data.sidebarCategories.map(function (cat) {
        if (cat.anchor) return cat;
        var copy = Object.assign({}, cat);
        copy.count = data.products.filter(function (p) { return p.subGroup === cat.id; }).length;
        return copy;
      });
    }
    window.DAIPHAT_DATA = data;
    if (data.products && data.products.length) {
      var brands = rebuildBrandSelects(data.products);
      if (brands.length) data.brands = brands;
    }
    return data;
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('Không tải được ' + url);
      return res.json();
    });
  }

  window.__siteDataReady = Promise.all([
    fetchJson('content/products.json'),
    fetchJson('content/projects.json'),
    fetchJson('content/service-projects.json')
  ])
    .then(function (results) {
      var merged = Object.assign({}, fallback);
      if (Array.isArray(results[0]) && results[0].length) merged.products = normalizeProducts(results[0]);
      if (Array.isArray(results[1]) && results[1].length) merged.projects = results[1].map(normalizeMedia);
      if (Array.isArray(results[2]) && results[2].length) merged.extraProjects = results[2].map(normalizeMedia);
      return finalize(merged);
    })
    .catch(function () {
      return finalize(fallback);
    });
})();
