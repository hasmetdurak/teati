(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  var Store = global.TeatiStore;
  var UI = global.TeatiUI;
  var Import = global.TeatiImport;
  var Mock = global.TeatiMock;

  var esc = function (v) { return UI ? UI.esc(v) : String(v == null ? '' : v); };

  var THEME_KEY = 'teati.v1.theme';
  var THEME_ORDER = ['system', 'light', 'dark'];
  var THEME_LABELS = { system: 'Sistem', light: 'Açık', dark: 'Koyu' };

  var COL_WIDTHS = [
    { wch: 6 }, { wch: 9 }, { wch: 26 }, { wch: 26 }, { wch: 20 },
    { wch: 15 }, { wch: 13 }, { wch: 19 }, { wch: 16 }, { wch: 17 },
    { wch: 14 }, { wch: 13 }, { wch: 9 }, { wch: 14 }, { wch: 12 },
    { wch: 22 }, { wch: 22 },
    { wch: 14 }, { wch: 28 }, { wch: 14 }, { wch: 15 },
    { wch: 15 }, { wch: 18 }, { wch: 22 }, { wch: 15 }, { wch: 15 }
  ];

  var ICONS = {
    plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h8M17 7h3M4 17h3M12 17h8"/><circle cx="14.5" cy="7" r="2.2"/><circle cx="9.5" cy="17" r="2.2"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg>',
    alert: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 3 20h18L12 4Z"/><path d="M12 10v4M12 17.2v.1"/></svg>',
    files: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>'
  };

  var THEME_ICONS = {
    system: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>'
  };

  var VIEWS = [
    { key: 'all', label: 'Tüm dosyalar' },
    { key: 'devam', label: 'Teati devam', dot: 'g' },
    { key: 'uyari', label: 'Teati bitti – uyarı', dot: 'r' },
    { key: 'yaklasan', label: 'Ön inceleme yaklaşan', dot: 'o' },
    { key: 'bekletici', label: 'Bekletici meseleler', dot: 'b' },
    { key: 'yurtdisi', label: 'Yurtdışındakiler', dot: 'o' },
    { key: 'gecmis', label: 'Tarihi geçen', dot: 'r' },
    { key: 'yapildi', label: 'Yapıldı' }
  ];

  var VIEW_META = {
    all: { title: 'Tüm dosyalar' },
    devam: { title: 'Teatisi devam eden dosyalar' },
    uyari: { title: 'Teatisi biten dosyalar – işlem bekliyor' },
    yaklasan: { title: 'Ön incelemesi yaklaşan dosyalar' },
    planlandi: { title: 'Ön inceleme planlanan dosyalar' },
    bekletici: { title: 'Bekletici meseleler' },
    yurtdisi: { title: 'Yurtdışındakiler' },
    gecmis: { title: 'Ön inceleme tarihi geçen dosyalar' },
    yapildi: { title: 'Ön incelemesi yapılan dosyalar' },
    cal: { title: 'Ön inceleme takvimi' }
  };

  var STAT_ITEMS = [
    { key: 'devam', label: 'Teati devam', dot: 'g' },
    { key: 'uyari', label: 'Teati bitti', dot: 'r' },
    { key: 'yaklasan', label: 'Yaklaşan', dot: 'o' },
    { key: 'planlandi', label: 'Planlandı', dot: 'b' },
    { key: 'gecmis', label: 'Tarihi geçen', dot: 'r' },
    { key: 'yapildi', label: 'Yapıldı', dot: 'n' }
  ];

  var state = {
    data: null,
    view: 'all',
    query: '',
    selectedIds: [],
    bulkDeleteArmed: false,
    cal: { year: 0, month: 0, selected: '' },
    sidebarOpen: false,
    theme: 'system',
    storageOk: true,
    modal: null,
    edit: null,
    isNew: false,
    editErrors: [],
    subModal: null,
    subDraft: null,
    subWasActive: false,
    deleteArmed: false,
    importCtx: null,
    importError: '',
    pendingRestore: null,
    restoreError: '',
    resetArmed: false,
    settingsDraft: null
  };

  var NOTIFY_INTERVAL_MS = 30000;
  var notifyTimer = null;
  var sessionNotified = { morning: '', evening: '', bekletici: '', yurtdisi: '' };
  var lastReminderSignature = null;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function toast(message, type, duration) {
    UI.toast(message, type, duration);
  }

  function persist() {
    try {
      Store.save(state.data);
      state.storageOk = true;
    } catch (e) {
      state.storageOk = false;
      toast(e && e.message ? e.message : 'Veriler kaydedilemedi.', 'err');
    }
  }

  /* ---------- tema ---------- */
  function readTheme() {
    try {
      var v = global.localStorage.getItem(THEME_KEY);
      return v === 'light' || v === 'dark' ? v : 'system';
    } catch (e) {
      return 'system';
    }
  }

  function applyTheme() {
    var root = document.documentElement;
    if (state.theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', state.theme);
  }

  function saveTheme() {
    try { global.localStorage.setItem(THEME_KEY, state.theme); } catch (e) { /* yoksay */ }
  }

  function themeIcon() {
    return THEME_ICONS[state.theme] || THEME_ICONS.system;
  }

  function setTheme(theme) {
    state.theme = THEME_ORDER.indexOf(theme) > -1 ? theme : 'system';
    saveTheme();
    applyTheme();
    render();
    if (state.modal) renderModal();
  }

  function cycleTheme() {
    var idx = THEME_ORDER.indexOf(state.theme);
    setTheme(THEME_ORDER[(idx + 1) % THEME_ORDER.length]);
    toast('Tema: ' + THEME_LABELS[state.theme], 'ok');
  }

  /* ---------- ana görünüm ---------- */
  function render() {
    if (!state.data) return;
    pruneSelection();
    var today = Core.todayISO();
    var counts = Core.caseCounts(state.data.cases, today);
    var info = Store.orgInfo(state.data.settings);
    var meta = VIEW_META[state.view] || VIEW_META.all;
    var app = document.getElementById('app');
    app.innerHTML =
      '<div class="shell">' +
        renderSidebar(counts, info, today) +
        '<div class="sidebar-scrim' + (state.sidebarOpen ? ' show' : '') + '" data-act="close-sidebar"></div>' +
        '<div class="main-wrap">' +
          renderTopbar(meta) +
          '<main class="content" id="content">' + renderContent(counts, today) + '</main>' +
          renderBottomNav(counts) +
        '</div>' +
      '</div>';
    syncSelectionDom();
  }

  function calendarMenuInfo(today) {
    var iso = Core.isValidISO(today) ? today : Core.todayISO();
    var ym = iso.slice(0, 7);
    var count = 0;
    var cases = state.data && state.data.cases ? state.data.cases : [];
    cases.forEach(function (c) {
      if (c.onInc && c.onInc.slice(0, 7) === ym) count += 1;
    });
    return {
      label: Core.monthName(Number(iso.slice(5, 7)) - 1) + ' ' + iso.slice(0, 4),
      count: count
    };
  }

  function renderSidebar(counts, info, today) {
    var navHtml = VIEWS.map(function (v) {
      var count = counts[v.key];
      var on = state.view === v.key;
      return '<button type="button" class="nav-item' + (on ? ' on' : '') + '" data-act="nav" data-view="' + v.key + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="dot ' + (v.dot || 'n') + '"></span>' +
        '<span class="nav-label">' + esc(v.label) + '</span>' +
        (count != null ? '<span class="badge">' + count + '</span>' : '') +
      '</button>';
    }).join('');
    var calInfo = calendarMenuInfo(today);
    var calOn = state.view === 'cal';
    return '<aside class="sidebar' + (state.sidebarOpen ? ' open' : '') + '" id="sidebar" aria-label="Gezinme">' +
      '<div class="brand">' +
        '<div class="brand-mark" aria-hidden="true">DT</div>' +
        '<div class="brand-text">' +
          '<div class="brand-org">' + esc(info.org) + '</div>' +
          '<div class="brand-sub">' + esc(info.panelLabel) + ' · ' + esc(info.userDisplay) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="side-label">Görünüm</div>' +
      '<nav class="side-nav">' + navHtml + '</nav>' +
      '<div class="side-label">Takvim</div>' +
      '<nav class="side-cal" aria-label="Takvim">' +
        '<button type="button" class="side-cal-card' + (calOn ? ' on' : '') + '" data-act="nav" data-view="cal"' + (calOn ? ' aria-current="page"' : '') + '>' +
          '<span class="side-cal-icon" aria-hidden="true">' + ICONS.calendar + '</span>' +
          '<span class="side-cal-copy">' +
            '<span class="side-cal-title">Ön inceleme takvimi</span>' +
            '<span class="side-cal-sub">' + esc(calInfo.label) + ' · ' + calInfo.count + ' dosya</span>' +
          '</span>' +
          '<span class="side-cal-go" aria-hidden="true">' + ICONS.right + '</span>' +
        '</button>' +
      '</nav>' +
      '<div class="side-label">İşlemler</div>' +
      '<div class="side-actions">' +
        '<button type="button" class="side-action" data-act="new-case">' + ICONS.plus + '<span>Yeni dosya</span></button>' +
        '<button type="button" class="side-action" data-act="open-import">' + ICONS.upload + '<span>İçe aktar</span></button>' +
        '<button type="button" class="side-action" data-act="open-export">' + ICONS.download + '<span>Dışa aktar / yedek</span></button>' +
        '<button type="button" class="side-action" data-act="open-settings">' + ICONS.sliders + '<span>Ayarlar</span></button>' +
      '</div>' +
      '<div class="side-foot">' +
        '<button type="button" class="side-action theme-btn" data-act="cycle-theme" title="Temayı değiştir">' + themeIcon() + '<span>Tema: ' + THEME_LABELS[state.theme] + '</span></button>' +
        '<div class="side-note">' + (state.storageOk ? esc(state.data.cases.length + ' dosya · cihazda saklanıyor') : 'Depolama kullanılamıyor') + '</div>' +
        '<div class="side-note side-author">Yazar: <a href="https://github.com/hasmetdurak" target="_blank" rel="noopener noreferrer">hasmetdurak</a></div>' +
      '</div>' +
    '</aside>';
  }

  function renderTopbar(meta) {
    return '<header class="topbar">' +
      '<button type="button" class="icon-btn menu-btn" data-act="toggle-sidebar" aria-label="Menüyü aç">' + ICONS.menu + '</button>' +
      '<div class="topbar-title"><h2>' + esc(meta.title) + '</h2></div>' +
      '<div class="topbar-actions">' +
        '<button type="button" class="btn ghost hide-sm" data-act="open-import">' + ICONS.upload + '<span>İçe Aktar</span></button>' +
        '<button type="button" class="btn ghost hide-sm" data-act="open-export">' + ICONS.download + '<span>Dışa Aktar</span></button>' +
        '<button type="button" class="btn ghost hide-sm topbar-cal' + (state.view === 'cal' ? ' on' : '') + '" data-act="nav" data-view="cal"' + (state.view === 'cal' ? ' aria-current="page"' : '') + '>' + ICONS.calendar + '<span>Takvim</span></button>' +
        '<button type="button" class="btn primary" data-act="new-case">' + ICONS.plus + '<span>Yeni dosya</span></button>' +
      '</div>' +
    '</header>';
  }

  function renderBottomNav(counts) {
    function btn(view, label, icon, count) {
      return '<button type="button" class="bottom-btn' + (state.view === view ? ' on' : '') + '" data-act="nav" data-view="' + view + '">' +
        icon + '<span>' + label + '</span>' +
        (count ? '<span class="nav-count">' + count + '</span>' : '') +
      '</button>';
    }
    return '<nav class="bottom-nav" aria-label="Hızlı gezinme">' +
      btn('all', 'Dosyalar', ICONS.files) +
      btn('uyari', 'Uyarılar', ICONS.alert, counts.uyari) +
      btn('cal', 'Takvim', ICONS.calendar) +
      '<button type="button" class="bottom-btn" data-act="open-settings">' + ICONS.sliders + '<span>Ayarlar</span></button>' +
    '</nav>';
  }

  function reminderItemHtml(kind, c) {
    var detail = '';
    if (kind === 'bekletici') {
      detail = 'Mahkeme: ' + esc(c.bekleticiMahkeme || '—') +
        ' · Esas: ' + esc(c.bekleticiEsas || '—') +
        (Core.isValidISO(c.bekleticiSonSoru)
          ? ' · Son sorma: ' + esc(Core.formatDate(c.bekleticiSonSoru))
          : ' · Henüz sorulmadı');
    } else {
      var next = Core.yurtdisiNextDue(c);
      detail = 'Ülke: ' + esc(c.yurtdisiUlke || '—') +
        ' · Konsolosluk: ' + esc(c.yurtdisiKonsolosluk || '—') +
        ' · Başlangıç: ' + (Core.isValidISO(c.yurtdisiBaslangic) ? esc(Core.formatDate(c.yurtdisiBaslangic)) : '—') +
        ' · Son sorma: ' + (Core.isValidISO(c.yurtdisiSonSoru) ? esc(Core.formatDate(c.yurtdisiSonSoru)) : '—') +
        ' · Sonraki: ' + (next ? esc(Core.formatDate(next)) : '—');
    }
    return '<li class="reminder-item">' +
      '<button type="button" class="reminder-ref" data-open="' + esc(c.id) + '" title="Dosyayı aç">' +
        esc(c.yil) + '/' + esc(c.esas) + '</button>' +
      '<span class="reminder-detail">' + detail + '</span>' +
      '<button type="button" class="btn primary sm reminder-btn" data-act="' + kind + '-asked" data-id="' + esc(c.id) + '">Soruldu</button>' +
    '</li>';
  }

  function reminderCardHtml(kind, list) {
    var isBekletici = kind === 'bekletici';
    return '<section class="reminder-card reminder-' + kind + '" aria-label="' + (isBekletici ? 'Bekletici mesele hatırlatması' : 'Yurtdışı tebligat hatırlatması') + '">' +
      '<div class="reminder-head">' +
        '<span class="reminder-icon" aria-hidden="true">' + ICONS.alert + '</span>' +
        '<div>' +
          '<div class="reminder-kicker">' + (isBekletici ? 'HMK m.165 · Aylık hatırlatma' : 'Yurtdışı tebligat · 3 aylık hatırlatma') + '</div>' +
          '<div class="reminder-title">' + (isBekletici ? 'Bekletici mesele akıbeti sorulmalı' : 'Yurtdışı tebligat akıbeti sorulmalı') + '</div>' +
        '</div>' +
      '</div>' +
      '<ul class="reminder-list">' + list.map(function (c) { return reminderItemHtml(kind, c); }).join('') + '</ul>' +
    '</section>';
  }

  function reminderBannersHtml(today) {
    var cases = state.data && state.data.cases ? state.data.cases : [];
    var html = '';
    var bekletici = Core.bekleticiReminderCases(cases, today);
    var yurtdisi = Core.yurtdisiReminderCases(cases, today);
    if (bekletici.length) html += reminderCardHtml('bekletici', bekletici);
    if (yurtdisi.length) html += reminderCardHtml('yurtdisi', yurtdisi);
    return html;
  }

  function backupBannerHtml(today) {
    var cases = state.data && state.data.cases ? state.data.cases : [];
    if (!cases.length) return '';
    if (!Store.backupDue(today, true) || Store.backupReminderDismissed(today)) return '';
    var last = Store.lastBackupDate();
    var text = last
      ? 'Son JSON yedeği ' + Core.formatDate(last) + ' tarihinde alındı. ' + Store.BACKUP_REMINDER_DAYS + ' günden uzun süre geçti; verilerinizi kaybetmemek için yeni bir yedek alın.'
      : 'Henüz JSON yedeği almadınız. Verilerinizi kaybetmemek için düzenli yedek almanız önerilir.';
    return '<div class="banner backup-banner" role="status">' + ICONS.download +
      '<span>' + esc(text) + '</span>' +
      '<button type="button" class="btn primary sm banner-action" data-act="backup-download">JSON Yedeği İndir</button>' +
      '<button type="button" class="banner-close" data-act="backup-dismiss" aria-label="Yedek hatırlatıcısını kapat">' + ICONS.close + '</button>' +
    '</div>';
  }

  function renderContent(counts, today) {
    var html = '';
    html += reminderBannersHtml(today);
    html += backupBannerHtml(today);
    if (!state.storageOk) {
      html += '<div class="banner warn" role="status">' + ICONS.alert +
        '<span>Tarayıcı depolaması kullanılamıyor. Değişiklikler kalıcı olarak kaydedilemeyebilir.</span></div>';
    }
    if (state.view !== 'cal' && state.view !== 'uyari' && counts.uyari > 0) {
      html += '<button type="button" class="banner" data-act="nav" data-view="uyari">' + ICONS.alert +
        '<span>' + counts.uyari + ' dosyada teati bitti — ön inceleme tarihi girmeniz gerekiyor.</span>' +
        '<span class="banner-go">İncele ' + ICONS.right + '</span></button>';
    }
    if (state.view === 'cal') return html + renderCalendarView(today);
    return html + renderListView(counts, today);
  }

  function renderListView(counts, today) {
    var html = '';
    if (state.view === 'all') {
      html += '<div class="stats" aria-label="Durum özeti">' + STAT_ITEMS.map(function (s) {
        return '<button type="button" class="stat" data-act="nav" data-view="' + s.key + '">' +
          '<span class="stat-num st-num-' + s.key + '">' + (counts[s.key] || 0) + '</span>' +
          '<span class="stat-label"><i class="dot ' + s.dot + '"></i>' + esc(s.label) + '</span>' +
        '</button>';
      }).join('') + '</div>';
    }
    var filtered = Core.filterCases(state.data.cases, state.view, state.query, today);
    var hasQuery = state.query.trim() !== '';
    var baseCount = hasQuery ? Core.filterCases(state.data.cases, state.view, '', today).length : filtered.length;
    var countText = hasQuery ? (filtered.length + ' / ' + baseCount + ' dosya') : (filtered.length + ' dosya');
    html += '<div class="view-bar">' +
      '<span class="view-count" id="resultCount">' + esc(countText) + '</span>' +
      '<div class="search">' + ICONS.search +
        '<input type="search" id="searchInput" placeholder="Esas no, taraf veya konu ara…" aria-label="Dosya ara" autocomplete="off" maxlength="' + Core.LIMITS.MAX_QUERY_LENGTH + '" value="' + esc(state.query) + '">' +
        '<button type="button" class="search-clear" id="searchClear" data-act="clear-search" aria-label="Aramayı temizle"' + (state.query ? '' : ' hidden') + '>' + ICONS.close + '</button>' +
      '</div>' +
    '</div>' +
    '<div id="bulkHost">' + bulkBarHtml() + '</div>' +
    UI.renderLegend() +
    '<div id="tableHost">' + UI.renderTable(filtered, today, { selectable: true, selected: selectedMap() }) + '</div>';
    return html;
  }

  function updateList() {
    if (!state.data) return;
    var today = Core.todayISO();
    var host = document.getElementById('tableHost');
    if (!host) return;
    var filtered = Core.filterCases(state.data.cases, state.view, state.query, today);
    var hasQuery = state.query.trim() !== '';
    var baseCount = hasQuery ? Core.filterCases(state.data.cases, state.view, '', today).length : filtered.length;
    var rc = document.getElementById('resultCount');
    if (rc) rc.textContent = hasQuery ? (filtered.length + ' / ' + baseCount + ' dosya') : (filtered.length + ' dosya');
    var clear = document.getElementById('searchClear');
    if (clear) clear.hidden = !state.query;
    host.innerHTML = UI.renderTable(filtered, today, { selectable: true, selected: selectedMap() });
    syncSelectionDom();
  }

  /* ---------- toplu seçim ve silme ---------- */
  function clearSelectionState() {
    state.selectedIds = [];
    state.bulkDeleteArmed = false;
  }

  function pruneSelection() {
    if (!state.selectedIds.length) {
      state.bulkDeleteArmed = false;
      return;
    }
    var valid = {};
    var cases = state.data && state.data.cases ? state.data.cases : [];
    cases.forEach(function (c) { valid[c.id] = true; });
    state.selectedIds = state.selectedIds.filter(function (id) { return !!valid[id]; });
    if (!state.selectedIds.length) state.bulkDeleteArmed = false;
  }

  function selectedMap() {
    var map = {};
    state.selectedIds.forEach(function (id) { map[id] = true; });
    return map;
  }

  function bulkBarHtml() {
    var n = state.selectedIds.length;
    if (!n) return '';
    var armed = state.bulkDeleteArmed;
    var label = armed
      ? (n > 1 ? 'Emin misiniz? ' + n + ' dosyayı sil' : 'Emin misiniz? Dosyayı sil')
      : (n > 1 ? 'Tümünü sil (' + n + ')' : 'Seçileni sil');
    return '<div class="bulk-bar' + (armed ? ' armed' : '') + '" role="region" aria-label="Seçili dosya işlemleri">' +
      '<span class="bulk-count"><b>' + n + '</b> dosya seçildi</span>' +
      (armed ? '<span class="bulk-warn">Bu işlem geri alınamaz.</span>' : '') +
      '<div class="bulk-actions">' +
        '<button type="button" class="btn ghost sm" data-act="clear-selection">Seçimi temizle</button>' +
        '<button type="button" class="btn danger sm' + (armed ? ' armed' : '') + '" data-act="bulk-delete">' + label + '</button>' +
      '</div>' +
    '</div>';
  }

  function syncSelectionDom() {
    var boxes = document.querySelectorAll('[data-select-case]');
    var checked = 0;
    for (var i = 0; i < boxes.length; i += 1) {
      var box = boxes[i];
      var on = state.selectedIds.indexOf(box.getAttribute('data-select-case')) > -1;
      box.checked = on;
      if (on) checked += 1;
      var group = box.closest ? box.closest('tbody.case-group') : null;
      if (group) group.classList.toggle('selected', on);
    }
    var all = document.getElementById('selectAllRows');
    if (all) {
      all.checked = boxes.length > 0 && checked === boxes.length;
      all.indeterminate = checked > 0 && checked < boxes.length;
      all.disabled = boxes.length === 0;
    }
    var host = document.getElementById('bulkHost');
    if (host) host.innerHTML = bulkBarHtml();
  }

  function toggleSelect(id, checked) {
    if (!findCase(id)) {
      syncSelectionDom();
      return;
    }
    var idx = state.selectedIds.indexOf(id);
    if (checked && idx === -1) state.selectedIds.push(id);
    else if (!checked && idx > -1) state.selectedIds.splice(idx, 1);
    state.bulkDeleteArmed = false;
    syncSelectionDom();
  }

  function selectAllVisible(checked) {
    var visible = Core.filterCases(state.data.cases, state.view, state.query, Core.todayISO());
    if (checked) {
      visible.forEach(function (c) {
        if (state.selectedIds.indexOf(c.id) === -1) state.selectedIds.push(c.id);
      });
    } else {
      var remove = {};
      visible.forEach(function (c) { remove[c.id] = true; });
      state.selectedIds = state.selectedIds.filter(function (id) { return !remove[id]; });
    }
    state.bulkDeleteArmed = false;
    syncSelectionDom();
  }

  function clearSelection() {
    clearSelectionState();
    syncSelectionDom();
  }

  function bulkDelete() {
    var ids = state.selectedIds.slice();
    if (!ids.length) return;
    if (!state.bulkDeleteArmed) {
      state.bulkDeleteArmed = true;
      syncSelectionDom();
      focusEl('[data-act="bulk-delete"]');
      return;
    }
    var remove = {};
    ids.forEach(function (id) { remove[id] = true; });
    var before = state.data.cases.length;
    state.data.cases = state.data.cases.filter(function (c) { return !remove[c.id]; });
    var removed = before - state.data.cases.length;
    clearSelectionState();
    persist();
    render();
    toast(removed === 1 ? '1 dosya silindi.' : removed + ' dosya silindi.', 'ok');
  }

  function renderCalendarView(today) {
    var c = state.cal;
    return '<div class="cal-bar">' +
      '<div class="cal-nav">' +
        '<button type="button" class="icon-btn bordered" data-act="cal-prev" aria-label="Önceki ay">' + ICONS.left + '</button>' +
        '<h3 class="cal-title">' + esc(Core.monthName(c.month) + ' ' + c.year) + '</h3>' +
        '<button type="button" class="icon-btn bordered" data-act="cal-next" aria-label="Sonraki ay">' + ICONS.right + '</button>' +
      '</div>' +
      '<button type="button" class="btn ghost sm" data-act="cal-today">Bugün</button>' +
    '</div>' +
    '<div class="cal-wrap">' + UI.renderCalendar(state.data.cases, {
      today: today, year: c.year, month: c.month, selected: c.selected
    }) + '</div>';
  }

  function setView(view) {
    if (!VIEW_META[view]) return;
    clearSelectionState();
    state.view = view;
    state.query = '';
    state.sidebarOpen = false;
    state.cal.selected = '';
    render();
    try { global.scrollTo({ top: 0 }); } catch (e) { /* yoksay */ }
  }

  function shiftMonth(delta) {
    var d = new Date(state.cal.year, state.cal.month + delta, 1);
    state.cal.year = d.getFullYear();
    state.cal.month = d.getMonth();
    state.cal.selected = '';
    render();
  }

  function calToday() {
    var now = new Date();
    state.cal.year = now.getFullYear();
    state.cal.month = now.getMonth();
    state.cal.selected = Core.todayISO();
    render();
  }

  function selectDay(day) {
    if (!Core.isValidISO(day)) return;
    state.cal.selected = state.cal.selected === day ? '' : day;
    render();
  }

  function syncSidebarDom() {
    var sb = document.getElementById('sidebar');
    if (sb) sb.classList.toggle('open', state.sidebarOpen);
    var sc = document.querySelector('.sidebar-scrim');
    if (sc) sc.classList.toggle('show', state.sidebarOpen);
  }

  function closeSidebar() {
    if (!state.sidebarOpen) return;
    state.sidebarOpen = false;
    syncSidebarDom();
  }

  /* ---------- modal iskeleti ---------- */
  function modalShell(opts) {
    return '<div class="modal-backdrop" data-act="backdrop">' +
      '<div class="modal ' + (opts.cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle" tabindex="-1">' +
        '<div class="modal-head">' +
          '<div><div class="eyebrow">' + esc(opts.eyebrow) + '</div><h3 class="modal-title" id="modalTitle">' + esc(opts.title) + '</h3></div>' +
          '<button type="button" class="icon-btn" data-act="close-modal" aria-label="Kapat">' + ICONS.close + '</button>' +
        '</div>' +
        opts.body +
        (opts.foot ? '<div class="modal-foot">' + opts.foot + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function renderModal() {
    var root = document.getElementById('modalRoot');
    if (!root) return;
    if (!state.modal) {
      root.innerHTML = '';
      document.body.classList.remove('modal-open');
      return;
    }
    var html = '';
    if (state.modal === 'edit') {
      html = editModalHtml();
      if (state.subModal) html += subModalHtml();
    } else if (state.modal === 'import') html = importModalHtml();
    else if (state.modal === 'export') html = exportModalHtml();
    else if (state.modal === 'settings') html = settingsModalHtml();
    root.innerHTML = html;
    document.body.classList.add('modal-open');
  }

  function focusEl(selector) {
    var el = document.querySelector(selector);
    if (el && typeof el.focus === 'function') el.focus();
  }

  function closeModal() {
    if (!state.modal) return;
    state.modal = null;
    state.edit = null;
    state.isNew = false;
    state.editErrors = [];
    state.subModal = null;
    state.subDraft = null;
    state.subWasActive = false;
    state.deleteArmed = false;
    state.pendingRestore = null;
    state.restoreError = '';
    state.resetArmed = false;
    state.settingsDraft = null;
    renderModal();
    if (state.returnFocus && document.contains(state.returnFocus) && typeof state.returnFocus.focus === 'function') {
      state.returnFocus.focus();
    }
    state.returnFocus = null;
  }

  function rememberFocus() {
    state.returnFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  }

  /* ---------- dosya düzenleme ---------- */
  function tagClass(tur) {
    if (tur === 'Karşı dava') return 'karsi';
    if (tur === 'Birleşen dava') return 'birlesen';
    return 'asil';
  }

  function arefeHintSuffix(iso) {
    return Core.isHalfHoliday(iso) ? ' · Arefe günü (13:00\'ten sonra tatil)' : '';
  }

  function stepHint(step, today, options) {
    var d = step && step.d ? step.d : 'yok';
    if (d === 'yok') return { text: 'Bu adım uygulanmıyor.', cls: '' };
    if (d === 'tamam') {
      var dueDone = Core.dueDate(step, options);
      if (!Core.isValidISO(step.t)) return { text: 'Tamamlandı için tebliğ tarihi girin.', cls: '' };
      return { text: 'Tamamlandı · Süre sonu ' + Core.formatDate(dueDone) + arefeHintSuffix(dueDone), cls: 'ok' };
    }
    if (!Core.isValidISO(step.t)) return { text: 'Tebliğ tarihi girilmedi.', cls: '' };
    var due = Core.dueDate(step, options);
    if (Core.isStepLate(step, today, options)) return { text: 'Süre doldu · Son gün ' + Core.formatDate(due) + arefeHintSuffix(due), cls: 'late' };
    if (due === today) return { text: 'Son gün bugün (' + Core.formatDate(due) + ')' + arefeHintSuffix(due), cls: 'today' };
    return { text: 'Süre sonu ' + Core.formatDate(due) + arefeHintSuffix(due), cls: 'ok' };
  }

  function stepEditorHtml(row, i, j, stopped, today) {
    var st = row.adimlar[j] || { t: '', d: 'bekliyor' };
    var simple = state.edit && state.edit.usul === 'basit' && j > 0;
    var blocked = stopped || simple;
    var isYok = st.d === 'yok';
    var hint = stepHint(st, today, Core.legalOptions(state.edit));
    var opts = ['bekliyor', 'tamam', 'yok'].map(function (v) {
      var labels = { bekliyor: 'Bekliyor', tamam: 'Tamamlandı', yok: 'Yok' };
      return '<option value="' + v + '"' + (st.d === v ? ' selected' : '') + '>' + labels[v] + '</option>';
    }).join('');
    return '<div class="step-editor">' +
      '<div class="step-top"><span class="step-num">' + (j + 1) + '</span><span class="step-name">' + esc(Core.STEPS[j]) + '</span></div>' +
      '<div class="step-controls">' +
        '<select data-step-status="' + j + '" data-row="' + i + '" aria-label="' + esc(Core.STEPS[j]) + ' durumu"' + (blocked ? ' disabled' : '') + '>' + opts + '</select>' +
        '<input type="date" data-step-date="' + j + '" data-row="' + i + '" aria-label="' + esc(Core.STEPS[j]) + ' tebliğ tarihi" value="' + esc(st.t || '') + '"' + (blocked || isYok ? ' disabled' : '') + '>' +
        '<div class="step-due' + (hint.cls ? ' ' + hint.cls : '') + '" data-due="' + i + '-' + j + '">' + esc(hint.text) + '</div>' +
      '</div>' +
    '</div>';
  }

  function rowEditorHtml(row, i, rows, today) {
    var e = state.edit;
    var isAsil = i === 0;
    var isKarsi = row.tur === 'Karşı dava';
    var isBirlesen = row.tur === 'Birleşen dava';
    var label = isAsil ? 'Asıl dava' : row.tur;
    var html = '<div class="dava-card" data-row-card="' + i + '">' +
      '<div class="dava-head">' +
        '<span class="tag ' + tagClass(row.tur) + '">' + esc(label) + '</span>' +
        (isAsil ? '<span class="dava-meta">Taraflar yukarıdaki alanlardan alınır</span>' : '') +
        (!isAsil ? '<button type="button" class="btn-link danger" data-act="remove-row" data-row="' + i + '">Kaldır</button>' : '') +
      '</div>';
    if (isKarsi) {
      html += '<div class="dava-meta">Karşı dava tarafları asıl davanın tersidir: ' +
        esc(e.davali || 'asıl davalı') + ' (karşı davacı) – ' + esc(e.davaci || 'asıl davacı') + ' (karşı davalı).</div>';
    }
    if (isBirlesen) {
      html += '<div class="sub-fields">' +
        '<div class="field"><label>Birleşen esas no</label>' +
          '<input type="text" data-row-field="ad" data-row="' + i + '" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(row.ad || '') + '" placeholder="Örn. 2025/410" autocomplete="off"></div>' +
        '<div class="field"><label>Davacı-Davalı</label>' +
          '<input type="text" data-row-field="davaci" data-row="' + i + '" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(row.davaci || '') + '" placeholder="Birleşen dava davacısı" autocomplete="off"></div>' +
        '<div class="field"><label>Davalı-Davacı</label>' +
          '<input type="text" data-row-field="davali" data-row="' + i + '" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(row.davali || '') + '" placeholder="Birleşen dava davalısı" autocomplete="off"></div>' +
      '</div>';
    }
    html += '<div class="steps-editor">';
    var stopped = false;
    for (var j = 0; j < 3; j += 1) {
      html += stepEditorHtml(row, i, j, stopped, today);
      var cur = row.adimlar[j];
      if (cur && cur.d === 'yok') stopped = true;
    }
    html += '</div></div>';
    return html;
  }

  function editFlagDetailHtml(kind, e) {
    var active = kind === 'bekletici' ? !!e.bekletici : !!e.yurtdisi;
    if (!active) return '';
    var text = '';
    if (kind === 'bekletici') {
      text = 'Mahkeme: ' + esc(e.bekleticiMahkeme || '—') +
        ' · Esas: ' + esc(e.bekleticiEsas || '—') +
        ' · Son soru: ' + (Core.isValidISO(e.bekleticiSonSoru) ? esc(Core.formatDate(e.bekleticiSonSoru)) : '—');
    } else {
      text = 'Ülke: ' + esc(e.yurtdisiUlke || '—') +
        ' · Konsolosluk: ' + esc(e.yurtdisiKonsolosluk || '—') +
        ' · Başlangıç: ' + (Core.isValidISO(e.yurtdisiBaslangic) ? esc(Core.formatDate(e.yurtdisiBaslangic)) : '—') +
        ' · Son soru: ' + (Core.isValidISO(e.yurtdisiSonSoru) ? esc(Core.formatDate(e.yurtdisiSonSoru)) : '—');
    }
    return '<div class="check-detail">' +
      '<span class="check-detail-text">' + text + '</span>' +
      '<button type="button" class="btn-link" data-act="edit-' + kind + '">Bilgileri düzenle</button>' +
    '</div>';
  }

  function clearFlagFields(kind, e) {
    if (!e) return;
    if (kind === 'bekletici') {
      e.bekletici = false;
      e.bekleticiMahkeme = '';
      e.bekleticiEsas = '';
      e.bekleticiSonSoru = '';
    } else {
      e.yurtdisi = false;
      e.yurtdisiUlke = '';
      e.yurtdisiKonsolosluk = '';
      e.yurtdisiBaslangic = '';
      e.yurtdisiSonSoru = '';
    }
  }

  function openSubModal(kind, wasActive) {
    if (!state.edit || (kind !== 'bekletici' && kind !== 'yurtdisi')) return;
    var e = state.edit;
    state.subModal = kind;
    state.subWasActive = !!wasActive;
    if (kind === 'bekletici') {
      state.subDraft = {
        bekleticiMahkeme: e.bekleticiMahkeme || '',
        bekleticiEsas: e.bekleticiEsas || '',
        bekleticiSonSoru: e.bekleticiSonSoru || Core.todayISO()
      };
    } else {
      state.subDraft = {
        yurtdisiUlke: e.yurtdisiUlke || '',
        yurtdisiKonsolosluk: e.yurtdisiKonsolosluk || '',
        yurtdisiBaslangic: e.yurtdisiBaslangic || Core.todayISO(),
        yurtdisiSonSoru: e.yurtdisiSonSoru || ''
      };
    }
    renderModal();
    focusEl(kind === 'bekletici' ? '#sub-mahkeme' : '#sub-ulke');
  }

  function openSubFromEdit(kind) {
    if (!state.edit) return;
    pullEditForm();
    openSubModal(kind, true);
  }

  function handleEditFlagToggle(kind, checked) {
    if (!state.edit) return;
    var wasActive = !!state.edit[kind];
    pullEditForm();
    if (checked) {
      openSubModal(kind, wasActive);
      return;
    }
    clearFlagFields(kind, state.edit);
    state.editErrors = [];
    rerenderEditKeepScroll('[data-field="' + kind + '"]');
  }

  function pullSubForm() {
    var d = state.subDraft;
    if (!d) return d;
    var form = document.getElementById('subForm');
    if (!form) return d;
    ['bekleticiMahkeme', 'bekleticiEsas', 'bekleticiSonSoru',
      'yurtdisiUlke', 'yurtdisiKonsolosluk', 'yurtdisiBaslangic', 'yurtdisiSonSoru'
    ].forEach(function (name) {
      var el = form.querySelector('[data-sub-field="' + name + '"]');
      if (el) d[name] = el.value;
    });
    return d;
  }

  function cancelSubModal() {
    var kind = state.subModal;
    if (!kind) return;
    var wasActive = state.subWasActive;
    state.subModal = null;
    state.subDraft = null;
    state.subWasActive = false;
    if (state.edit && !wasActive) clearFlagFields(kind, state.edit);
    if (state.modal === 'edit') {
      rerenderEditKeepScroll('[data-field="' + kind + '"]');
    } else {
      renderModal();
    }
  }

  function saveSubModal() {
    var kind = state.subModal;
    var e = state.edit;
    var d = pullSubForm();
    if (!kind || !e || !d) return;
    if (kind === 'bekletici') {
      var mahkeme = String(d.bekleticiMahkeme || '').trim();
      var esas = String(d.bekleticiEsas || '').trim();
      var sonSoru = String(d.bekleticiSonSoru || '').trim();
      if (!mahkeme) {
        toast('Bekletici mesele için mahkeme adı gerekli.', 'warn');
        focusEl('#sub-mahkeme');
        return;
      }
      if (!esas) {
        toast('Bekletici mesele için esas numarası gerekli.', 'warn');
        focusEl('#sub-esas');
        return;
      }
      if (sonSoru && !Core.isValidISO(sonSoru)) {
        toast('Bekletici mesele son sorma tarihi geçersiz.', 'warn');
        focusEl('#sub-bekletici-son');
        return;
      }
      e.bekletici = true;
      e.bekleticiMahkeme = mahkeme;
      e.bekleticiEsas = esas;
      e.bekleticiSonSoru = sonSoru;
    } else {
      var ulke = String(d.yurtdisiUlke || '').trim();
      var konsolosluk = String(d.yurtdisiKonsolosluk || '').trim();
      var baslangic = String(d.yurtdisiBaslangic || '').trim();
      var ySon = String(d.yurtdisiSonSoru || '').trim();
      if (!ulke) {
        toast('Yurtdışı tebligat için ülke gerekli.', 'warn');
        focusEl('#sub-ulke');
        return;
      }
      if (!konsolosluk) {
        toast('Yurtdışı tebligat için konsolosluk gerekli.', 'warn');
        focusEl('#sub-konsolosluk');
        return;
      }
      if (baslangic && !Core.isValidISO(baslangic)) {
        toast('Yurtdışı tebligat başlangıç tarihi geçersiz.', 'warn');
        focusEl('#sub-yurtdisi-baslangic');
        return;
      }
      if (ySon && !Core.isValidISO(ySon)) {
        toast('Yurtdışı tebligat son sorma tarihi geçersiz.', 'warn');
        focusEl('#sub-yurtdisi-son');
        return;
      }
      if (!baslangic && !ySon) baslangic = Core.todayISO();
      e.yurtdisi = true;
      e.yurtdisiUlke = ulke;
      e.yurtdisiKonsolosluk = konsolosluk;
      e.yurtdisiBaslangic = baslangic;
      e.yurtdisiSonSoru = ySon;
    }
    state.subModal = null;
    state.subDraft = null;
    state.subWasActive = false;
    state.editErrors = [];
    rerenderEditKeepScroll('[data-act="edit-' + kind + '"]');
  }

  function subModalHtml() {
    if (!state.subModal || !state.subDraft) return '';
    var kind = state.subModal;
    var d = state.subDraft;
    var isBekletici = kind === 'bekletici';
    var fields = '';
    if (isBekletici) {
      fields = '<div class="form-grid">' +
        '<div class="field f-6"><label for="sub-mahkeme">Mahkeme</label>' +
          '<input type="text" id="sub-mahkeme" data-sub-field="bekleticiMahkeme" maxlength="' + Core.LIMITS.MAX_BEKLETICI_MAHKEME + '" value="' + esc(d.bekleticiMahkeme || '') + '" placeholder="Örn. İstanbul 3. Asliye Hukuk Mahkemesi" autocomplete="off"></div>' +
        '<div class="field f-6"><label for="sub-esas">Esas no</label>' +
          '<input type="text" id="sub-esas" data-sub-field="bekleticiEsas" maxlength="' + Core.LIMITS.MAX_BEKLETICI_ESAS + '" value="' + esc(d.bekleticiEsas || '') + '" placeholder="Örn. 2025/812" autocomplete="off"></div>' +
        '<div class="field f-6"><label for="sub-bekletici-son">Son sorma tarihi</label>' +
          '<input type="date" id="sub-bekletici-son" data-sub-field="bekleticiSonSoru" value="' + esc(d.bekleticiSonSoru || '') + '"></div>' +
      '</div>' +
      '<div class="legal-box">' +
        '<div class="legal-title">HMK m.165 – Bekletici sorun</div>' +
        '<p class="legal-summary">' + esc(Core.HMK_BEKLETICI_SUMMARY) + '</p>' +
        '<details class="legal-more"><summary>Maddenin tam metni</summary>' +
          '<p>' + esc(Core.HMK_BEKLETICI_TEXT) + '</p>' +
        '</details>' +
      '</div>';
    } else {
      fields = '<div class="form-grid">' +
        '<div class="field f-6"><label for="sub-ulke">Ülke</label>' +
          '<input type="text" id="sub-ulke" data-sub-field="yurtdisiUlke" maxlength="' + Core.LIMITS.MAX_YURTDISI_ULKE + '" value="' + esc(d.yurtdisiUlke || '') + '" placeholder="Örn. Almanya" autocomplete="off"></div>' +
        '<div class="field f-6"><label for="sub-konsolosluk">Konsolosluk</label>' +
          '<input type="text" id="sub-konsolosluk" data-sub-field="yurtdisiKonsolosluk" maxlength="' + Core.LIMITS.MAX_YURTDISI_KONSOLOSLUK + '" value="' + esc(d.yurtdisiKonsolosluk || '') + '" placeholder="Örn. Münih Başkonsolosluğu" autocomplete="off"></div>' +
        '<div class="field f-6"><label for="sub-yurtdisi-baslangic">Başlangıç tarihi</label>' +
          '<input type="date" id="sub-yurtdisi-baslangic" data-sub-field="yurtdisiBaslangic" value="' + esc(d.yurtdisiBaslangic || '') + '"></div>' +
        '<div class="field f-6"><label for="sub-yurtdisi-son">Son sorma tarihi</label>' +
          '<input type="date" id="sub-yurtdisi-son" data-sub-field="yurtdisiSonSoru" value="' + esc(d.yurtdisiSonSoru || '') + '"></div>' +
      '</div>' +
      '<div class="help">Yurtdışı tebligat hatırlatması, son sorma tarihinden itibaren 3 ayda bir tekrarlanır. Henüz sorulmadıysa başlangıç tarihi esas alınır.</div>';
    }
    return '<div class="modal-backdrop sub-backdrop" data-act="sub-backdrop">' +
      '<div class="modal modal-sub" role="dialog" aria-modal="true" aria-labelledby="subModalTitle" tabindex="-1">' +
        '<form id="subForm" novalidate>' +
          '<div class="modal-head">' +
            '<div><div class="eyebrow">' + (isBekletici ? 'HMK m.165' : 'Yurtdışı tebligat') + '</div>' +
              '<h3 class="modal-title" id="subModalTitle">' + (isBekletici ? 'Bekletici mesele bilgileri' : 'Yurtdışı tebligat bilgileri') + '</h3></div>' +
            '<button type="button" class="icon-btn" data-act="sub-cancel" aria-label="Kapat">' + ICONS.close + '</button>' +
          '</div>' +
          '<div class="modal-body">' + fields + '</div>' +
          '<div class="modal-foot">' +
            '<span class="modal-note">' + (isBekletici ? 'Her ayın 1’inden itibaren akıbet sorma hatırlatması yapılır.' : 'Akıbet sorma hatırlatması 3 ayda bir yapılır.') + '</span>' +
            '<div class="foot-right">' +
              '<button type="button" class="btn ghost" data-act="sub-cancel">Vazgeç</button>' +
              '<button type="submit" class="btn primary">Kaydet</button>' +
            '</div>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</div>';
  }

  function editModalHtml() {
    var e = state.edit;
    var today = Core.todayISO();
    var roles = Core.partyRoles(e);
    var errsHtml = '';
    if (state.editErrors.length) {
      errsHtml = '<div class="form-errors" role="alert" id="editErrors"><b>Lütfen şu alanları kontrol edin:</b><ul>' +
        state.editErrors.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    }
    var hasKarsi = e.rows.some(function (r) { return r.tur === 'Karşı dava'; });
    var davaOpts = Object.keys(Core.DAVA_TURLERI).map(function (k) {
      return '<option value="' + esc(k) + '"' + (e.davaTuru === k ? ' selected' : '') + '>' + esc(Core.DAVA_TURLERI[k].label) + '</option>';
    }).join('');
    var usulOpts = ['yazili', 'basit'].map(function (u) {
      return '<option value="' + u + '"' + (e.usul === u ? ' selected' : '') + '>' + esc(Core.USUL_LABELS[u] || u) + '</option>';
    }).join('');
    var body = '<div class="modal-body">' +
      '<form id="editForm" novalidate>' + errsHtml +
        '<div class="form-grid">' +
          '<div class="field f-1"><label for="f-yil">Yıl</label>' +
            '<input type="number" id="f-yil" data-field="yil" inputmode="numeric" min="1900" max="2200" value="' + esc(e.yil) + '" placeholder="2025"></div>' +
          '<div class="field f-2"><label for="f-esas">Esas no</label>' +
            '<input type="number" id="f-esas" data-field="esas" inputmode="numeric" min="1" max="' + Core.LIMITS.MAX_ESAS + '" value="' + esc(e.esas) + '" placeholder="123"></div>' +
          '<div class="field f-3"><label for="f-oninc">Ön inceleme duruşma tarihi</label>' +
            '<input type="date" id="f-oninc" data-field="onInc" value="' + esc(e.onInc || '') + '"></div>' +
          '<div class="field f-3"><label for="f-davaci">' + esc(roles.davaci) + '</label>' +
            '<input type="text" id="f-davaci" data-field="davaci" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(e.davaci || '') + '" placeholder="Ad Soyad / unvan" autocomplete="off"></div>' +
          '<div class="field f-3"><label for="f-davali">' + esc(roles.davali) + '</label>' +
            '<input type="text" id="f-davali" data-field="davali" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(e.davali || '') + '" placeholder="Ad Soyad / unvan" autocomplete="off"></div>' +
          '<div class="field f-2"><label for="f-konu">Konu</label>' +
            '<input type="text" id="f-konu" data-field="konu" maxlength="' + Core.LIMITS.MAX_TEXT + '" value="' + esc(e.konu || '') + '" placeholder="Dava konusu (isteğe bağlı)" autocomplete="off"></div>' +
          '<div class="field f-2"><label for="f-davaTuru">Dava türü</label>' +
            '<select id="f-davaTuru" data-field="davaTuru">' + davaOpts + '</select></div>' +
          '<div class="field f-2"><label for="f-usul">Yargılama usulü</label>' +
            '<select id="f-usul" data-field="usul">' + usulOpts + '</select></div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-adliTatil" data-field="adliTatil"' + (e.adliTatil !== false ? ' checked' : '') + '><span>Adli tatil uygulanır</span></label></div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-yapildi" data-field="yapildi"' + (e.yapildi ? ' checked' : '') + '><span>Ön inceleme yapıldı</span></label></div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-bekletici" data-field="bekletici"' + (e.bekletici ? ' checked' : '') + '><span>Bekletici mesele (HMK m.165)</span></label>' +
            editFlagDetailHtml('bekletici', e) + '</div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-yurtdisi" data-field="yurtdisi"' + (e.yurtdisi ? ' checked' : '') + '><span>Yurtdışı tebligat</span></label>' +
            editFlagDetailHtml('yurtdisi', e) + '</div>' +
        '</div>' +
        '<div class="section-title">Dava satırları</div>' +
        (e.usul === 'basit' ? '<div class="help simple-note">Basit yargılamada 2. ve 3. adımlar uygulanmaz; bu adımlar kilitlidir.</div>' : '') +
        e.rows.map(function (r, i) { return rowEditorHtml(r, i, e.rows, today); }).join('') +
        '<div class="row-add">' +
          '<button type="button" class="btn ghost sm" data-act="add-karsi"' + (hasKarsi ? ' disabled' : '') + '>+ Karşı dava ekle</button>' +
          '<button type="button" class="btn ghost sm" data-act="add-birlesen">+ Birleşen dava ekle</button>' +
        '</div>' +
      '</form>' +
    '</div>';
    var foot = '';
    if (!state.isNew && e.id) {
      foot += '<button type="button" class="btn danger' + (state.deleteArmed ? ' armed' : '') + '" data-act="delete-case">' +
        (state.deleteArmed ? 'Emin misiniz? Dosyayı sil' : 'Dosyayı sil') + '</button>';
    }
    foot += '<div class="foot-right">' +
      '<button type="button" class="btn ghost" data-act="close-modal">Vazgeç</button>' +
      '<button type="submit" form="editForm" class="btn primary">' + (state.isNew ? 'Dosyayı ekle' : 'Kaydet') + '</button>' +
    '</div>';
    return modalShell({
      eyebrow: state.isNew ? 'Yeni dosya' : 'Dosyayı düzenle',
      title: state.isNew ? 'Yeni dosya ekle' : (e.yil || '—') + '/' + (e.esas || '—'),
      cls: '',
      body: body,
      foot: foot
    });
  }

  function findCase(id) {
    var list = state.data ? state.data.cases : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return { index: i, item: list[i] };
    }
    return null;
  }

  function openNewCase() {
    rememberFocus();
    state.sidebarOpen = false;
    state.modal = 'edit';
    state.isNew = true;
    state.editErrors = [];
    state.deleteArmed = false;
    state.edit = {
      id: Core.newId('c'),
      yil: new Date().getFullYear(),
      esas: '',
      davaci: '',
      davali: '',
      konu: '',
      onInc: '',
      yapildi: false,
      davaTuru: 'diger',
      usul: 'yazili',
      adliTatil: true,
      bekletici: false,
      bekleticiMahkeme: '',
      bekleticiEsas: '',
      bekleticiSonSoru: '',
      yurtdisi: false,
      yurtdisiUlke: '',
      yurtdisiKonsolosluk: '',
      yurtdisiBaslangic: '',
      yurtdisiSonSoru: '',
      rows: [Core.blankRow('Asıl dava')]
    };
    render();
    renderModal();
    focusEl('#f-esas');
  }

  function openEdit(id) {
    var found = findCase(id);
    if (!found) {
      toast('Dosya bulunamadı.', 'err');
      return;
    }
    rememberFocus();
    state.sidebarOpen = false;
    state.modal = 'edit';
    state.isNew = false;
    state.editErrors = [];
    state.deleteArmed = false;
    state.edit = JSON.parse(JSON.stringify(Core.normalizeCase(found.item, found.item.id)));
    renderModal();
    var m = document.querySelector('#modalRoot .modal');
    if (m) m.focus();
  }

  function pullEditForm() {
    var e = state.edit;
    if (!e) return null;
    var form = document.getElementById('editForm');
    if (!form) return e;
    function field(name) {
      var el = form.querySelector('[data-field="' + name + '"]');
      return el || null;
    }
    var yil = field('yil');
    var esas = field('esas');
    var onInc = field('onInc');
    var davaci = field('davaci');
    var davali = field('davali');
    var konu = field('konu');
    var davaTuru = field('davaTuru');
    var usul = field('usul');
    var adliTatil = field('adliTatil');
    var yapildi = field('yapildi');
    var bekletici = field('bekletici');
    var yurtdisi = field('yurtdisi');
    if (yil) e.yil = yil.value;
    if (esas) e.esas = esas.value;
    if (onInc) e.onInc = onInc.value;
    if (davaci) e.davaci = davaci.value;
    if (davali) e.davali = davali.value;
    if (konu) e.konu = konu.value;
    if (davaTuru) {
      e.davaTuru = davaTuru.value;
      var info = Core.davaTuruInfo(e.davaTuru);
      if (info && info.key) e.davaTuru = info.key;
    }
    if (usul) e.usul = usul.value === 'basit' ? 'basit' : 'yazili';
    if (adliTatil) e.adliTatil = !!adliTatil.checked;
    if (yapildi) e.yapildi = !!yapildi.checked;
    if (bekletici) e.bekletici = !!bekletici.checked;
    if (yurtdisi) e.yurtdisi = !!yurtdisi.checked;
    e.rows.forEach(function (row, i) {
      if (row.tur === 'Birleşen dava') {
        ['ad', 'davaci', 'davali'].forEach(function (f) {
          var inp = form.querySelector('[data-row-field="' + f + '"][data-row="' + i + '"]');
          if (inp) row[f] = inp.value;
        });
      } else if (row.tur === 'Asıl dava') {
        row.ad = '';
        row.davaci = '';
        row.davali = '';
      }
      if (!row.adimlar || row.adimlar.length !== 3) row.adimlar = Core.blankSteps();
      for (var j = 0; j < 3; j += 1) {
        var sel = form.querySelector('[data-step-status="' + j + '"][data-row="' + i + '"]');
        var dt = form.querySelector('[data-step-date="' + j + '"][data-row="' + i + '"]');
        var d = sel ? sel.value : row.adimlar[j].d;
        var t = dt ? dt.value : row.adimlar[j].t;
        if (d === 'yok') t = '';
        row.adimlar[j] = { d: d, t: t };
      }
    });
    return e;
  }

  function applyStepsToRowDom(rowIdx) {
    var e = state.edit;
    if (!e || !e.rows[rowIdx]) return;
    Core.applyUsulRules(e);
    var form = document.getElementById('editForm');
    if (!form) return;
    var row = e.rows[rowIdx];
    var normalized = Core.normalizeSteps(row.adimlar);
    row.adimlar = normalized;
    var today = Core.todayISO();
    var legal = Core.legalOptions(e);
    var simple = e.usul === 'basit';
    var stopped = false;
    for (var j = 0; j < 3; j += 1) {
      var st = row.adimlar[j];
      var blocked = stopped || (simple && j > 0);
      var sel = form.querySelector('[data-step-status="' + j + '"][data-row="' + rowIdx + '"]');
      var dt = form.querySelector('[data-step-date="' + j + '"][data-row="' + rowIdx + '"]');
      var hint = form.querySelector('[data-due="' + rowIdx + '-' + j + '"]');
      if (sel) {
        sel.value = st.d;
        sel.disabled = blocked;
      }
      if (dt) {
        dt.value = st.t || '';
        dt.disabled = blocked || st.d === 'yok';
      }
      if (hint) {
        var h = stepHint(st, today, legal);
        hint.className = 'step-due' + (h.cls ? ' ' + h.cls : '');
        hint.textContent = h.text;
      }
      if (st.d === 'yok') stopped = true;
    }
  }

  function refreshRowHint(rowIdx, j) {
    var e = state.edit;
    if (!e || !e.rows[rowIdx] || !e.rows[rowIdx].adimlar[j]) return;
    var hint = document.querySelector('[data-due="' + rowIdx + '-' + j + '"]');
    if (!hint) return;
    var h = stepHint(e.rows[rowIdx].adimlar[j], Core.todayISO(), Core.legalOptions(e));
    hint.className = 'step-due' + (h.cls ? ' ' + h.cls : '');
    hint.textContent = h.text;
  }

  function rerenderEditKeepScroll(focusSelector) {
    var body = document.querySelector('#modalRoot .modal-body');
    var top = body ? body.scrollTop : 0;
    renderModal();
    body = document.querySelector('#modalRoot .modal-body');
    if (body) body.scrollTop = top;
    if (focusSelector) focusEl(focusSelector);
  }

  function addEditRow(kind) {
    pullEditForm();
    var e = state.edit;
    if (e.rows.length >= Core.LIMITS.MAX_ROWS_PER_CASE) {
      toast('Bir dosyada en fazla ' + Core.LIMITS.MAX_ROWS_PER_CASE + ' dava satırı olabilir.', 'warn');
      return;
    }
    if (kind === 'karsi') {
      if (e.rows.some(function (r) { return r.tur === 'Karşı dava'; })) {
        toast('Her dosyada en fazla bir karşı dava satırı olabilir.', 'warn');
        return;
      }
      e.rows.push({ tur: 'Karşı dava', ad: '', davaci: '', davali: '', adimlar: Core.blankSteps() });
      Core.applyUsulRules(e);
      state.editErrors = [];
      rerenderEditKeepScroll();
      var idx = e.rows.length - 1;
      focusEl('[data-step-status="0"][data-row="' + idx + '"]');
    } else if (kind === 'birlesen') {
      e.rows.push({ tur: 'Birleşen dava', ad: '', davaci: '', davali: '', adimlar: Core.blankSteps() });
      Core.applyUsulRules(e);
      state.editErrors = [];
      rerenderEditKeepScroll();
      var idx2 = e.rows.length - 1;
      focusEl('[data-row-field="ad"][data-row="' + idx2 + '"]');
    }
  }

  function removeEditRow(idx) {
    pullEditForm();
    if (!(idx > 0) || idx >= state.edit.rows.length) return;
    state.edit.rows.splice(idx, 1);
    state.editErrors = [];
    rerenderEditKeepScroll();
  }

  function saveCase() {
    var e = pullEditForm();
    if (!e) return;
    Core.applyUsulRules(e);
    var errors = Core.validateCase(e);
    if (!errors.length) {
      var existing = findCase(e.id);
      var yilN = Number(e.yil);
      var esasN = Number(e.esas);
      var dup = state.data.cases.some(function (c) {
        if (existing && c.id === existing.item.id) return false;
        return Number(c.yil) === yilN && Number(c.esas) === esasN;
      });
      if (dup) errors.push(yilN + '/' + esasN + ' esas numarasıyla kayıtlı başka bir dosya zaten var.');
    }
    if (errors.length) {
      state.editErrors = errors;
      rerenderEditKeepScroll();
      var box = document.getElementById('editErrors');
      if (box && typeof box.scrollIntoView === 'function') box.scrollIntoView({ block: 'nearest' });
      toast('Kayıt yapılamadı: ' + errors.length + ' eksik/hatalı alan var.', 'err');
      return;
    }
    var normalized = Core.normalizeCase(e, e.id || Core.newId('c'));
    var idx = -1;
    for (var i = 0; i < state.data.cases.length; i += 1) {
      if (state.data.cases[i].id === normalized.id) { idx = i; break; }
    }
    if (idx > -1) state.data.cases[idx] = normalized;
    else state.data.cases.push(normalized);
    var wasNew = state.isNew || idx === -1;
    persist();
    closeModal();
    render();
    toast(wasNew ? 'Dosya eklendi: ' + normalized.yil + '/' + normalized.esas : 'Değişiklikler kaydedildi.', 'ok');
  }

  function deleteCase() {
    if (!state.edit || !state.edit.id) return;
    if (!state.deleteArmed) {
      state.deleteArmed = true;
      rerenderEditKeepScroll();
      focusEl('[data-act="delete-case"]');
      return;
    }
    var id = state.edit.id;
    var label = state.edit.yil + '/' + state.edit.esas;
    state.data.cases = state.data.cases.filter(function (c) { return c.id !== id; });
    clearSelectionState();
    persist();
    closeModal();
    render();
    toast(label + ' dosyası silindi.', 'ok');
  }

  /* ---------- içe aktarma ---------- */
  function decodeText(buffer) {
    var u8 = new Uint8Array(buffer);
    if (u8.length >= 2 && u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8.subarray(2));
    if (u8.length >= 2 && u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8.subarray(2));
    if (u8.length >= 3 && u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) return new TextDecoder('utf-8').decode(u8.subarray(3));
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(u8);
    } catch (e) {
      try { return new TextDecoder('windows-1254').decode(u8); } catch (e2) { return new TextDecoder('utf-8').decode(u8); }
    }
  }

  function readFileBuffer(file) {
    if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('Dosya okunamadı.')); };
      fr.readAsArrayBuffer(file);
    });
  }

  function formatSize(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function openImport() {
    rememberFocus();
    state.sidebarOpen = false;
    state.modal = 'import';
    state.importCtx = null;
    state.importError = '';
    render();
    renderModal();
    focusEl('#dropzone');
  }

  function rejectImport(message) {
    var msg = message || 'Dosya okunamadı.';
    state.importCtx = null;
    state.importError = msg;
    if (state.modal === 'import') {
      renderModal();
      var body = document.querySelector('#modalRoot .modal-body');
      if (body) body.scrollTop = 0;
    }
    toast(msg, 'err');
  }

  function handleImportFile(file) {
    if (!file) return;
    state.importError = '';
    var ext = (String(file.name).split('.').pop() || '').toLowerCase();
    if (['csv', 'xlsx', 'xls'].indexOf(ext) === -1) {
      rejectImport('Desteklenmeyen dosya türü. Yalnızca .csv, .xlsx ve .xls dosyaları içe aktarılabilir.');
      return;
    }
    if (Number(file.size) > Import.LIMITS.MAX_FILE_BYTES) {
      rejectImport('Dosya çok büyük (en fazla 5 MB).');
      return;
    }
    readFileBuffer(file).then(function (buf) {
      if (state.modal !== 'import') return;
      if (!buf || buf.byteLength > Import.LIMITS.MAX_FILE_BYTES) throw new Error('Dosya çok büyük (en fazla 5 MB).');
      var sheets = [];
      if (ext === 'xlsx' || ext === 'xls') {
        if (!global.XLSX) throw new Error('Excel dosyasını okumak için gereken kütüphane yüklenemedi. CSV olarak deneyin.');
        var wb = global.XLSX.read(new Uint8Array(buf), { type: 'array', sheetRows: Import.LIMITS.MAX_MATRIX_ROWS });
        var sheetErrors = [];
        (wb.SheetNames || []).forEach(function (nm) {
          try {
            var ws = wb.Sheets[nm];
            if (!ws) return;
            if (ws['!fullref']) {
              throw new Error('en fazla ' + Import.LIMITS.MAX_MATRIX_ROWS + ' satır destekleniyor');
            }
            var matrix = [];
            if (ws['!ref']) {
              var range = global.XLSX.utils.decode_range(ws['!ref']);
              var rowCount = range.e.r - range.s.r + 1;
              var colCount = range.e.c - range.s.c + 1;
              if (rowCount > Import.LIMITS.MAX_MATRIX_ROWS) {
                throw new Error('en fazla ' + Import.LIMITS.MAX_MATRIX_ROWS + ' satır destekleniyor');
              }
              if (colCount > Import.LIMITS.MAX_COLUMNS) {
                throw new Error('en fazla ' + Import.LIMITS.MAX_COLUMNS + ' sütun destekleniyor');
              }
              matrix = global.XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: false, range: range });
            }
            sheets.push({ name: String(nm), matrix: matrix });
          } catch (sheetErr) {
            sheetErrors.push(String(nm) + ': ' + (sheetErr && sheetErr.message ? sheetErr.message : 'sayfa okunamadı'));
          }
        });
        if (!sheets.length) {
          throw new Error(sheetErrors.length ? 'Excel sayfası okunamadı (' + sheetErrors.join(' ') + ').' : 'Excel dosyasında sayfa bulunamadı.');
        }
      } else {
        var text = decodeText(buf);
        sheets.push({ name: file.name, matrix: Import.parseDelimited(text) });
      }
      var best = null;
      sheets.forEach(function (sh) {
        sh.parsed = Import.parseTable(sh.matrix);
        if (!best) { best = sh; return; }
        var a = sh.parsed;
        var b = best.parsed;
        if (a.entries.length > b.entries.length) best = sh;
        else if (a.entries.length === b.entries.length && !a.errors.length && b.errors.length) best = sh;
      });
      state.importCtx = {
        fileName: file.name,
        fileSize: file.size || buf.byteLength || 0,
        sheets: sheets,
        sheetIndex: sheets.indexOf(best),
        updateExisting: true
      };
      renderModal();
      var body = document.querySelector('#modalRoot .modal-body');
      if (body) body.scrollTop = 0;
    }).catch(function (err) {
      if (state.modal !== 'import') return;
      rejectImport(err && err.message ? err.message : 'Dosya okunamadı.');
    });
  }

  function currentParsed(ctx) {
    var sh = ctx.sheets[ctx.sheetIndex];
    if (!sh) return { entries: [], errors: ['Sayfa bulunamadı.'] };
    if (!sh.parsed) sh.parsed = Import.parseTable(sh.matrix);
    return sh.parsed;
  }

  function selectImportSheet(index) {
    var ctx = state.importCtx;
    if (!ctx) return;
    var idx = Number(index);
    if (!(idx >= 0 && idx < ctx.sheets.length)) return;
    ctx.sheetIndex = idx;
    renderModal();
    focusEl('#importSheet');
  }

  function entryKindLabel(kind) {
    if (kind === 'karsi') return 'Karşı';
    if (kind === 'birlesen') return 'Birleşen';
    return 'Asıl';
  }

  function entryStepsHtml(steps) {
    return (steps || []).map(function (st, j) {
      var shortName = Core.STEP_DEFS[j] ? Core.STEP_DEFS[j].short : Core.STEPS[j];
      var d = st && st.d ? st.d : 'yok';
      var txt = shortName + ': ';
      if (d === 'tamam') txt += '✓' + (st.t ? ' ' + Core.formatDate(st.t) : '');
      else if (d === 'bekliyor') txt += 'Bekliyor' + (st.t ? ' ' + Core.formatDate(st.t) : '');
      else txt += 'Yok';
      return '<span class="mini-step ' + esc(d) + '">' + esc(txt) + '</span>';
    }).join('');
  }

  function importPreviewHtml(entries) {
    var limit = 60;
    var shown = entries.slice(0, limit);
    var html = '<div class="import-preview"><table class="import-table">' +
      '<thead><tr><th>Satır</th><th>Tür</th><th>Esas</th><th>Taraflar</th><th>Adımlar</th><th>Durum</th></tr></thead><tbody>';
    shown.forEach(function (e) {
      var fileText = e.kind === 'main'
        ? (e.yil != null ? e.yil : '?') + '/' + (e.esas != null ? e.esas : '?')
        : (e.parentRef || '?') + ' ← ' + (e.kind === 'birlesen' ? (e.ad || '?') : 'Karşı dava');
      var parties = e.kind === 'main'
        ? (e.davaci || '—') + ' – ' + (e.davali || '—')
        : (e.kind === 'birlesen' ? ((e.davaci || '—') + ' – ' + (e.davali || '—')) : 'Asıl dava taraflarının tersi');
      var ok = !e.errors || !e.errors.length;
      html += '<tr>' +
        '<td>' + esc(e.rowNumber) + '</td>' +
        '<td>' + esc(entryKindLabel(e.kind)) + '</td>' +
        '<td class="entry-file">' + esc(fileText) + '</td>' +
        '<td class="entry-parties">' + esc(parties) + '</td>' +
        '<td>' + entryStepsHtml(e.steps) + '</td>' +
        '<td>' + (ok ? '<span class="chip good">Geçerli</span>' : '<span class="chip bad">Hatalı</span>') + '</td>' +
      '</tr>';
      if (!ok) {
        html += '<tr class="entry-error-row"><td colspan="6">' + e.errors.map(esc).join('<br>') + '</td></tr>';
      }
    });
    html += '</tbody></table></div>';
    if (entries.length > limit) {
      html += '<div class="help">İlk ' + limit + ' satır gösteriliyor; toplam ' + entries.length + ' satır içe aktarılacak.</div>';
    }
    return html;
  }

  function importModalHtml() {
    var ctx = state.importCtx;
    var body = '<div class="modal-body">' +
      '<input type="file" id="importFile" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" hidden>' +
      '<div class="dropzone" id="dropzone" role="button" tabindex="0" aria-label="Dosya seçmek için tıklayın veya sürükleyip bırakın">' +
        ICONS.upload +
        '<b>Dosyayı buraya bırakın veya seçmek için tıklayın</b>' +
        '<small>Excel (.xlsx, .xls) veya CSV dosyaları desteklenir</small>' +
      '</div>' +
      '<div class="template-row"><span>Örnek şablon:</span>' +
        '<button type="button" class="btn ghost sm" data-act="template-csv">CSV indir</button>' +
        '<button type="button" class="btn ghost sm" data-act="template-xlsx">Excel indir</button>' +
      '</div>';
    if (state.importError) {
      body += '<div class="form-errors" role="alert"><b>Dosya okunamadı</b>' + esc(state.importError) + '</div>';
    }
    if (!ctx) {
      body += '<div class="help">Ana dosyalar birer satırdır. Karşı davalar ve birleşen davalar aynı tabloda “Dava Türü” sütunuyla eklenir; ' +
        'karşı/birleşen satırlarında “Ana Esas” alanına bağlı oldukları dosyanın numarasını yazın (örn. 2025/123). ' +
        'Tebliğ tarihlerini gg.aa.yyyy biçiminde girin. Dosya en fazla 5 MB, tablo en fazla ' + Import.LIMITS.MAX_MATRIX_ROWS + ' satır ve ' + Import.LIMITS.MAX_COLUMNS + ' sütun olabilir.</div>';
      return modalShell({
        eyebrow: 'İçe aktar',
        title: 'Dosyaları içe aktar',
        cls: 'modal-import',
        body: body + '</div>',
        foot: '<span class="modal-note">Veriler cihazdan dışarı gönderilmez.</span>' +
          '<div class="foot-right"><button type="button" class="btn ghost" data-act="close-modal">Kapat</button></div>'
      });
    }
    var parsed = currentParsed(ctx);
    var entries = parsed.entries || [];
    var sum = Import.summarizeEntries(entries);
    var valid = sum.valid > 0;
    body += '<div class="file-bar">' +
      '<span class="file-name">' + esc(ctx.fileName) + '</span>' +
      '<span class="file-meta">' + esc(formatSize(ctx.fileSize)) + ' · ' + entries.length + ' satır</span>' +
      (ctx.sheets.length > 1
        ? '<select id="importSheet" aria-label="Sayfa seç">' + ctx.sheets.map(function (s, i) {
            return '<option value="' + i + '"' + (i === ctx.sheetIndex ? ' selected' : '') + '>' + esc(s.name) + '</option>';
          }).join('') + '</select>'
        : '') +
      '<label class="checkbox-inline"><input type="checkbox" id="importUpdate"' + (ctx.updateExisting ? ' checked' : '') + '> Mevcut dosyaları güncelle</label>' +
    '</div>';
    body += '<div class="chips">' +
      '<span class="chip">Toplam <b>' + sum.total + '</b></span>' +
      '<span class="chip">Asıl <b>' + sum.main + '</b></span>' +
      '<span class="chip">Karşı <b>' + sum.karsi + '</b></span>' +
      '<span class="chip">Birleşen <b>' + sum.birlesen + '</b></span>' +
      '<span class="chip good">Geçerli <b>' + sum.valid + '</b></span>' +
      (sum.invalid ? '<span class="chip bad">Hatalı <b>' + sum.invalid + '</b></span>' : '') +
    '</div>';
    if (parsed.errors && parsed.errors.length) {
      body += '<div class="form-errors" role="alert"><b>Tablo okunamadı</b><ul>' +
        parsed.errors.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul></div>';
    } else if (entries.length) {
      body += importPreviewHtml(entries);
    } else {
      body += '<div class="help">Bu sayfada veri satırı bulunamadı.</div>';
    }
    body += '</div>';
    var note = valid
      ? sum.valid + ' geçerli satır içe aktarılacak' + (sum.invalid ? ' · ' + sum.invalid + ' hatalı satır atlanacak' : '')
      : 'Geçerli satır yok';
    return modalShell({
      eyebrow: 'İçe aktar',
      title: 'Dosyaları içe aktar',
      cls: 'modal-import',
      body: body,
      foot: '<span class="modal-note">' + esc(note) + '</span>' +
        '<div class="foot-right">' +
          '<button type="button" class="btn ghost" data-act="close-modal">Vazgeç</button>' +
          '<button type="button" class="btn primary" data-act="apply-import"' + (valid ? '' : ' disabled') + '>İçe aktar</button>' +
        '</div>'
    });
  }

  function applyImport() {
    var ctx = state.importCtx;
    if (!ctx) return;
    var parsed = currentParsed(ctx);
    var entries = parsed.entries || [];
    var sum = Import.summarizeEntries(entries);
    if (!sum.valid) {
      toast('İçe aktarılacak geçerli satır yok.', 'warn');
      return;
    }
    var result;
    try {
      result = Import.entriesToImport(entries, state.data.cases, { updateExisting: !!ctx.updateExisting });
    } catch (err) {
      state.importError = err && err.message ? err.message : 'İçe aktarma yapılamadı.';
      renderModal();
      toast(state.importError, 'err');
      return;
    }
    state.data.cases = result.cases;
    clearSelectionState();
    var stats = result.stats;
    persist();
    closeModal();
    render();
    var parts = [];
    if (stats.mainAdded) parts.push(stats.mainAdded + ' yeni dosya');
    if (stats.mainUpdated) parts.push(stats.mainUpdated + ' dosya güncellendi');
    if (stats.karsiAdded + stats.karsiUpdated) parts.push('karşı dava: ' + stats.karsiAdded + ' yeni, ' + stats.karsiUpdated + ' güncel');
    if (stats.birlesenAdded + stats.birlesenUpdated) parts.push('birleşen dava: ' + stats.birlesenAdded + ' yeni, ' + stats.birlesenUpdated + ' güncel');
    if (stats.mainSkipped) parts.push(stats.mainSkipped + ' mevcut dosya atlandı');
    if (stats.skipped) parts.push(stats.skipped + ' satır atlandı');
    if (stats.invalid) parts.push(stats.invalid + ' geçersiz satır');
    var msg = parts.length ? parts.join(' · ') : 'İçe aktarılacak değişiklik yok';
    var warn = !!(stats.invalid || stats.skipped || stats.mainSkipped || (stats.errors && stats.errors.length));
    toast(msg, warn ? 'warn' : 'ok');
  }

  /* ---------- indirme yardımcıları ---------- */
  function downloadBlob(content, filename, mime) {
    var blob = new Blob([content], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.hidden = true;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1200);
  }

  function fileStamp() {
    return Core.todayISO();
  }

  function templateCsvDownload() {
    var text = '\uFEFF' + Import.templateCSV(Core.todayISO());
    downloadBlob(text, 'teati-ornek-sablon-' + fileStamp() + '.csv', 'text/csv;charset=utf-8');
    toast('Örnek CSV şablonu indirildi.', 'ok');
  }

  function templateXlsxDownload() {
    if (!global.XLSX) {
      toast('Excel oluşturmak için gereken kütüphane yüklenemedi.', 'err');
      return;
    }
    var rows = Import.templateRows(Core.todayISO());
    var wb = global.XLSX.utils.book_new();
    var ws = global.XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = COL_WIDTHS;
    global.XLSX.utils.book_append_sheet(wb, ws, 'Şablon');
    global.XLSX.writeFile(wb, 'teati-ornek-sablon-' + fileStamp() + '.xlsx');
    toast('Örnek Excel şablonu indirildi.', 'ok');
  }

  function exportRowsAsXlsx() {
    if (!global.XLSX) {
      toast('Excel oluşturmak için gereken kütüphane yüklenemedi.', 'err');
      return;
    }
    var rows = Import.casesToRows(state.data.cases);
    var wb = global.XLSX.utils.book_new();
    var ws = global.XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = COL_WIDTHS;
    ws['!autofilter'] = {
      ref: global.XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(rows.length - 1, 0), c: rows[0].length - 1 } })
    };
    global.XLSX.utils.book_append_sheet(wb, ws, 'Dosyalar');
    global.XLSX.writeFile(wb, 'teati-dosyalar-' + fileStamp() + '.xlsx');
    toast(state.data.cases.length + ' dosya Excel olarak indirildi.', 'ok');
  }

  function exportRowsAsCsv() {
    var text = '\uFEFF' + Import.casesToCSV(state.data.cases);
    downloadBlob(text, 'teati-dosyalar-' + fileStamp() + '.csv', 'text/csv;charset=utf-8');
    toast(state.data.cases.length + ' dosya CSV olarak indirildi.', 'ok');
  }

  function exportBackupJson() {
    var text = Store.backupJSON(state.data);
    downloadBlob(text, Store.backupFilename(Core.todayISO()), 'application/json');
    Store.markBackupDone(Core.todayISO());
    if (state.data && document.getElementById('app')) render();
    toast('JSON yedeği indirildi.', 'ok');
  }

  /* ---------- bildirimler ---------- */
  function notificationSupported() {
    return typeof global.Notification === 'function';
  }

  function notificationPermission() {
    if (!notificationSupported()) return 'unsupported';
    try { return global.Notification.permission || 'default'; } catch (e) { return 'unsupported'; }
  }

  function notificationStatusText() {
    var p = notificationPermission();
    if (p === 'granted') return 'Masaüstü bildirim izni verildi.';
    if (p === 'denied') return 'Masaüstü bildirimleri tarayıcı tarafından engellendi.';
    if (p === 'unsupported') return 'Bu tarayıcı masaüstü bildirimlerini desteklemiyor.';
    return 'Masaüstü bildirim izni henüz verilmedi.';
  }

  function showDesktopNotification(title, body, options) {
    if (!notificationSupported() || notificationPermission() !== 'granted') return false;
    try {
      var opts = { body: body };
      if (options) {
        if (options.tag) opts.tag = options.tag;
        if (options.requireInteraction) opts.requireInteraction = true;
      }
      var n = new global.Notification(title, opts);
      var onNotifyClick = function () {
        try { global.focus(); } catch (e) { /* yoksay */ }
        try { n.close(); } catch (e2) { /* yoksay */ }
      };
      if (typeof n.addEventListener === 'function') n.addEventListener('click', onNotifyClick);
      else n.onclick = onNotifyClick;
      return true;
    } catch (e) {
      return false;
    }
  }

  function ensureNotificationPermission(onGranted) {
    if (!notificationSupported()) {
      toast('Bu tarayıcı masaüstü bildirimlerini desteklemiyor.', 'warn');
      return;
    }
    var settled = false;
    function finish(result) {
      if (settled) return;
      settled = true;
      if (state.modal === 'settings') renderModal();
      if (result === 'granted') {
        toast('Masaüstü bildirim izni verildi.', 'ok');
        if (typeof onGranted === 'function') onGranted();
      } else if (result === 'denied') {
        toast('Masaüstü bildirim izni verilmedi. Tarayıcı site ayarlarından izin verebilirsiniz.', 'warn');
      }
    }
    try {
      var req = global.Notification.requestPermission(finish);
      if (req && typeof req.then === 'function') {
        req.then(finish).catch(function () { finish('denied'); });
      }
    } catch (e) {
      toast('Masaüstü bildirim izni istenemedi.', 'err');
    }
  }

  function requestNotificationPermission() {
    pullSettingsForm();
    var p = notificationPermission();
    if (p === 'unsupported') {
      toast('Bu tarayıcı masaüstü bildirimlerini desteklemiyor.', 'warn');
      return;
    }
    if (p === 'denied') {
      toast('Masaüstü bildirimleri tarayıcı tarafından engellendi. Site ayarlarından izin verebilirsiniz.', 'warn');
      return;
    }
    if (p === 'granted') {
      toast('Masaüstü bildirim izni zaten verilmiş.', 'ok');
      return;
    }
    ensureNotificationPermission(null);
  }

  function sendTestNotification() {
    var sent = showDesktopNotification('Dilekçeler Teatisi – Test', 'Masaüstü bildirimleri çalışıyor.', { tag: 'teati-test' });
    if (sent) toast('Test bildirimi gönderildi.', 'ok');
    else toast('Test bildirimi gönderilemedi. Önce masaüstü bildirim izni verin.', 'warn');
  }

  function testNotificationPermission() {
    pullSettingsForm();
    var p = notificationPermission();
    if (p === 'unsupported') {
      toast('Bu tarayıcı masaüstü bildirimlerini desteklemiyor.', 'warn');
      return;
    }
    if (p === 'denied') {
      toast('Masaüstü bildirimleri tarayıcı tarafından engellendi.', 'warn');
      return;
    }
    if (p === 'granted') {
      sendTestNotification();
      return;
    }
    ensureNotificationPermission(sendTestNotification);
  }

  function caseRef(c) {
    return c.yil + '/' + c.esas;
  }

  function caseRefList(list) {
    return (list || []).map(caseRef).join(', ');
  }

  function alreadyNotified(kind, today) {
    return sessionNotified[kind] === today || Store.notificationShown(kind, today);
  }

  function markNotified(kind, today) {
    sessionNotified[kind] = today;
    Store.markNotificationShown(kind, today);
  }

  function checkMorningNotification() {
    if (!state.data) return;
    var today = Core.todayISO();
    var list = Core.todayOnIncCases(state.data.cases, today);
    if (!list.length || alreadyNotified('morning', today)) return;
    var msg = 'Bugünün Ön İncelemeleri: ' + caseRefList(list) + ' dosyalarının bugün ön incelemesi yapılacak.';
    toast(msg, 'ok', 9000);
    showDesktopNotification('Dilekçeler Teatisi', msg, { tag: 'teati-sabah' });
    markNotified('morning', today);
  }

  function clearCriticalCard() {
    var host = document.getElementById('criticalHost');
    if (host) host.innerHTML = '';
  }

  function renderCriticalCard(list) {
    var host = document.getElementById('criticalHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'criticalHost';
      host.className = 'critical-host';
      host.setAttribute('aria-live', 'assertive');
      document.body.appendChild(host);
    }
    var msg = 'Şu dosyaların ön inceleme tarihi geçti ve henüz "Yapıldı" işaretlenmedi: ' + caseRefList(list) + '.';
    host.innerHTML = '<section class="critical-card" role="alert" aria-live="assertive">' +
      '<div class="critical-head">' +
        '<div class="critical-title">⚠️ DİKKAT: Ön İncelemesi Geçen Dosyalar Var!</div>' +
        '<button type="button" class="critical-close" data-act="critical-close" aria-label="Kritik uyarıyı kapat">' + ICONS.close + '</button>' +
      '</div>' +
      '<p class="critical-msg">' + esc(msg) + '</p>' +
      '<div class="critical-actions">' +
        '<button type="button" class="btn primary sm" data-act="critical-show">Tarihi Geçenleri Göster</button>' +
      '</div>' +
    '</section>';
  }

  function checkCriticalNotification() {
    if (!state.data) return;
    var today = Core.todayISO();
    if (new Date().getHours() < 17) return;
    if (alreadyNotified('evening', today)) return;
    var list = Core.criticalCases(state.data.cases, today);
    if (!list.length) return;
    var msg = 'Şu dosyaların ön inceleme tarihi geçti ve henüz "Yapıldı" işaretlenmedi: ' + caseRefList(list) + '.';
    renderCriticalCard(list);
    showDesktopNotification('⚠️ DİKKAT: Ön İncelemesi Geçen Dosyalar Var!', msg, { tag: 'teati-kritik', requireInteraction: true });
    markNotified('evening', today);
  }

  function reminderSignature(today) {
    var cases = state.data && state.data.cases ? state.data.cases : [];
    var b = Core.bekleticiReminderCases(cases, today).map(function (c) { return c.id; }).join(',');
    var y = Core.yurtdisiReminderCases(cases, today).map(function (c) { return c.id; }).join(',');
    return b + '|' + y;
  }

  function markReminderAsked(kind, id) {
    var found = findCase(id);
    if (!found) return;
    var c = found.item;
    if (kind === 'bekletici' && !c.bekletici) return;
    if (kind === 'yurtdisi' && !c.yurtdisi) return;
    var today = Core.todayISO();
    if (kind === 'bekletici') {
      c.bekleticiSonSoru = today;
    } else {
      if (!Core.isValidISO(c.yurtdisiBaslangic)) c.yurtdisiBaslangic = today;
      c.yurtdisiSonSoru = today;
    }
    var normalized = Core.normalizeCase(c, c.id);
    state.data.cases[found.index] = normalized;
    clearSelectionState();
    persist();
    render();
    lastReminderSignature = reminderSignature(today);
    toast(normalized.yil + '/' + normalized.esas +
      (kind === 'bekletici' ? ' için bekletici mesele soruldu olarak işaretlendi.' : ' için yurtdışı tebligat soruldu olarak işaretlendi.'), 'ok');
  }

  function checkReminderNotifications() {
    if (!state.data) return;
    var today = Core.todayISO();
    var sig = reminderSignature(today);
    if (lastReminderSignature === null) {
      lastReminderSignature = sig;
    } else if (sig !== lastReminderSignature && !state.modal && !isTyping(document.activeElement)) {
      lastReminderSignature = sig;
      render();
    }
    var cases = state.data.cases || [];
    var monthKey = today.slice(0, 7) + '-01';
    var bekletici = Core.bekleticiReminderCases(cases, today);
    if (bekletici.length && !alreadyNotified('bekletici', monthKey)) {
      var bMsg = 'Bekletici mesele akıbeti sorulmalı: ' + caseRefList(bekletici) + '.';
      toast(bMsg, 'warn', 9000);
      showDesktopNotification('Bekletici mesele – akıbet sorma zamanı', bMsg, { tag: 'teati-bekletici' });
      markNotified('bekletici', monthKey);
    }
    var yurtdisi = Core.yurtdisiReminderCases(cases, today);
    if (yurtdisi.length && !alreadyNotified('yurtdisi', monthKey)) {
      var yMsg = 'Yurtdışı tebligat akıbeti sorulmalı (3 aylık hatırlatma): ' + caseRefList(yurtdisi) + '.';
      toast(yMsg, 'warn', 9000);
      showDesktopNotification('Yurtdışı tebligat – akıbet sorma zamanı', yMsg, { tag: 'teati-yurtdisi' });
      markNotified('yurtdisi', monthKey);
    }
  }

  function periodicNotificationCheck() {
    checkCriticalNotification();
    checkReminderNotifications();
  }

  function startNotificationTimer() {
    if (notifyTimer) global.clearInterval(notifyTimer);
    notifyTimer = global.setInterval(periodicNotificationCheck, NOTIFY_INTERVAL_MS);
  }

  function formatTimestamp(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    try { return d.toLocaleString('tr-TR'); } catch (e) { return String(iso); }
  }

  function openExport() {
    rememberFocus();
    state.sidebarOpen = false;
    state.modal = 'export';
    state.pendingRestore = null;
    state.restoreError = '';
    state.resetArmed = false;
    render();
    renderModal();
    focusEl('#modalRoot .modal');
  }

  function handleRestoreFile(file) {
    if (!file) return;
    state.restoreError = '';
    if (Number(file.size) > Store.LIMITS.MAX_BACKUP_BYTES) {
      state.pendingRestore = null;
      state.restoreError = 'Yedek dosyası çok büyük (en fazla 5 MB).';
      if (state.modal === 'export') renderModal();
      toast(state.restoreError, 'err');
      return;
    }
    var reader = typeof file.text === 'function'
      ? file.text()
      : new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onload = function () { resolve(String(fr.result || '')); };
          fr.onerror = function () { reject(new Error('Dosya okunamadı.')); };
          fr.readAsText(file, 'utf-8');
        });
    reader.then(function (text) {
      if (state.modal !== 'export') return;
      var parsed = Store.parseBackup(text);
      state.pendingRestore = {
        fileName: file.name || 'yedek.json',
        cases: parsed.cases,
        settings: parsed.settings,
        count: parsed.cases.length
      };
      state.restoreError = '';
      renderModal();
    }).catch(function (err) {
      if (state.modal !== 'export') return;
      state.pendingRestore = null;
      state.restoreError = err && err.message ? err.message : 'Yedek dosyası okunamadı.';
      renderModal();
      toast(state.restoreError, 'err');
    });
  }

  function confirmRestore() {
    var p = state.pendingRestore;
    if (!p) return;
    state.data.cases = p.cases || [];
    if (p.settings) state.data.settings = Store.normalizeSettings(p.settings);
    clearSelectionState();
    persist();
    var count = state.data.cases.length;
    closeModal();
    render();
    toast(count + ' dosya yedekten geri yüklendi.', 'ok');
  }

  function resetMock() {
    if (!state.resetArmed) {
      state.resetArmed = true;
      renderModal();
      return;
    }
    state.data = Store.defaultData(Core.todayISO(), true);
    state.resetArmed = false;
    state.pendingRestore = null;
    state.restoreError = '';
    clearSelectionState();
    persist();
    closeModal();
    state.view = 'all';
    state.query = '';
    render();
    toast('Örnek veriler yüklendi (' + state.data.cases.length + ' dosya).', 'ok');
  }

  function exportModalHtml() {
    var cases = state.data.cases;
    var counts = Core.caseCounts(cases, Core.todayISO());
    var body = '<div class="modal-body">' +
      '<div class="section">' +
        '<div class="section-title">Dosyaları dışa aktar</div>' +
        '<div class="section-text">' + cases.length + ' dosya (26 sütun) seçtiğiniz biçimde indirilir; aynı dosyaları daha sonra içe aktarabilirsiniz.</div>' +
        '<div class="export-grid">' +
          '<button type="button" class="export-card" data-act="export-xlsx">' +
            '<span class="export-icon xlsx">' + ICONS.download + '</span>' +
            '<b>Excel (.xlsx)</b><span>Biçimli çalışma sayfası, hazır sütun genişlikleri</span>' +
          '</button>' +
          '<button type="button" class="export-card" data-act="export-csv">' +
            '<span class="export-icon csv">' + ICONS.download + '</span>' +
            '<b>CSV (.csv)</b><span>Noktalı virgülle ayrılmış, Türkçe Excel uyumlu</span>' +
          '</button>' +
          '<button type="button" class="export-card" data-act="export-json">' +
            '<span class="export-icon json">' + ICONS.download + '</span>' +
            '<b>JSON yedeği</b><span>Tüm dosyalar ve ayarlarla tam yedek</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Yedekten geri yükle</div>';
    if (state.pendingRestore) {
      var p = state.pendingRestore;
      body += '<div class="confirm-box">' +
        '<div><b>' + esc(p.fileName) + '</b> · ' + p.count + ' dosya' + (p.settings ? ' ve ayarlar' : '') + ' bulundu.</div>' +
        '<div class="modal-note">Geri yükleme, cihazdaki mevcut dosya listesinin tamamını bu yedekle değiştirir.</div>' +
        (state.restoreError ? '<div class="form-errors" role="alert">' + esc(state.restoreError) + '</div>' : '') +
        '<div class="confirm-actions">' +
          '<button type="button" class="btn primary sm" data-act="restore-confirm">Yedekten geri yükle</button>' +
          '<button type="button" class="btn ghost sm" data-act="restore-cancel">Vazgeç</button>' +
        '</div>' +
      '</div>';
    } else {
      body += '<div class="section-text">Daha önce indirdiğiniz JSON yedek dosyasını seçerek dosyaları ve ayarları geri yükleyin.</div>' +
        (state.restoreError ? '<div class="form-errors spaced" role="alert">' + esc(state.restoreError) + '</div>' : '') +
        '<input type="file" id="restoreFile" accept=".json,application/json" hidden>' +
        '<button type="button" class="btn ghost sm" data-act="pick-restore">Yedek dosyası seç</button>';
    }
    body += '</div>' +
      '<div class="section">' +
        '<div class="section-title">Örnek veriler</div>';
    if (state.resetArmed) {
      body += '<div class="confirm-box">' +
        '<div><b>Emin misiniz?</b> Mevcut ' + cases.length + ' dosya silinip örnek veri seti yüklenecek. Bu işlem geri alınamaz.</div>' +
        '<div class="confirm-actions">' +
          '<button type="button" class="btn danger sm" data-act="reset-mock">Evet, örnek verileri yükle</button>' +
          '<button type="button" class="btn ghost sm" data-act="cancel-reset">Vazgeç</button>' +
        '</div>' +
      '</div>';
    } else {
      body += '<div class="section-text">Paneldeki tüm dosyaları örnek veri setiyle değiştirin (önce yedek almanız önerilir).</div>' +
        '<button type="button" class="btn danger sm" data-act="reset-mock">Örnek verileri yükle</button>';
    }
    body += '</div></div>';
    return modalShell({
      eyebrow: 'Dışa aktar / yedek',
      title: 'Dışa aktar ve yedekle',
      cls: 'modal-export',
      body: body,
      foot: '<span class="modal-note">' + cases.length + ' dosya · ' + counts.uyari + ' uyarı · son güncelleme ' + esc(formatTimestamp(state.data.meta && state.data.meta.updatedAt)) + '</span>' +
        '<div class="foot-right"><button type="button" class="btn ghost" data-act="close-modal">Kapat</button></div>'
    });
  }

  /* ---------- ayarlar ---------- */
  function openSettings() {
    rememberFocus();
    state.sidebarOpen = false;
    state.modal = 'settings';
    state.settingsDraft = clone(Store.normalizeSettings(state.data.settings));
    render();
    renderModal();
    focusEl('#modalRoot .modal');
  }

  function settingsModeHelp(mode) {
    if (mode === 'buro') {
      return 'Büro görünümünde kurum adı ve kullanıcı etiketi avukat/çalışan bilgisine göre uyarlanır.';
    }
    return 'Mahkeme görünümünde kurum adı ve kullanıcı etiketi kalem personeline göre uyarlanır.';
  }

  function pullSettingsForm() {
    var d = state.settingsDraft;
    if (!d) return;
    var root = document.getElementById('modalRoot');
    if (!root) return;
    var org = root.querySelector('[data-setting="kurumAdi"]');
    var usr = root.querySelector('[data-setting="kullaniciAdi"]');
    if (org) d.kurumAdi = org.value;
    if (usr) d.kullaniciAdi = usr.value;
  }

  function setSettingsMode(mode) {
    pullSettingsForm();
    var d = state.settingsDraft || {};
    var prevMode = d.mode === 'buro' ? 'buro' : 'mahkeme';
    var nextMode = mode === 'buro' ? 'buro' : 'mahkeme';
    var org = String(d.kurumAdi == null ? '' : d.kurumAdi).trim();
    var defaults = { mahkeme: Store.DEFAULT_SETTINGS.kurumAdi, buro: 'Hukuk Bürosu' };
    if (!org || org === defaults.mahkeme || org === defaults.buro) {
      d.kurumAdi = defaults[nextMode];
    }
    d.mode = nextMode;
    state.settingsDraft = Store.normalizeSettings(d);
    renderModal();
    focusEl('[data-act="settings-mode"][data-mode="' + state.settingsDraft.mode + '"]');
  }

  function saveSettings() {
    pullSettingsForm();
    state.data.settings = Store.normalizeSettings(state.settingsDraft);
    state.settingsDraft = null;
    persist();
    closeModal();
    render();
    toast('Ayarlar kaydedildi.', 'ok');
  }

  function settingsModalHtml() {
    var d = state.settingsDraft || Store.normalizeSettings(state.data.settings);
    var info = Store.orgInfo(d);
    var counts = Core.caseCounts(state.data.cases, Core.todayISO());
    var themeBtn = function (key, label) {
      return '<button type="button" class="' + (state.theme === key ? 'on' : '') + '" data-act="theme-set" data-theme="' + key + '" aria-pressed="' + (state.theme === key ? 'true' : 'false') + '">' + label + '</button>';
    };
    var body = '<div class="modal-body">' +
      '<div class="section">' +
        '<div class="section-title">Kullanım modu</div>' +
        '<div class="seg" role="group" aria-label="Kullanım modu">' +
          '<button type="button" class="' + (d.mode === 'mahkeme' ? 'on' : '') + '" data-act="settings-mode" data-mode="mahkeme" aria-pressed="' + (d.mode === 'mahkeme' ? 'true' : 'false') + '">Mahkeme kalemi</button>' +
          '<button type="button" class="' + (d.mode === 'buro' ? 'on' : '') + '" data-act="settings-mode" data-mode="buro" aria-pressed="' + (d.mode === 'buro' ? 'true' : 'false') + '">Hukuk bürosu</button>' +
        '</div>' +
        '<div class="help">' + esc(settingsModeHelp(d.mode)) + '</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Kurum bilgileri</div>' +
        '<div class="form-grid flush">' +
          '<div class="field f-6"><label for="s-org">' + esc(info.orgLabel) + '</label>' +
            '<input type="text" id="s-org" data-setting="kurumAdi" maxlength="' + Store.LIMITS.MAX_ORG + '" value="' + esc(d.kurumAdi || '') + '" placeholder="' + esc(info.orgPlaceholder) + '" autocomplete="organization"></div>' +
          '<div class="field f-6"><label for="s-user">' + esc(info.userLabel) + '</label>' +
            '<input type="text" id="s-user" data-setting="kullaniciAdi" maxlength="' + Store.LIMITS.MAX_USER + '" value="' + esc(d.kullaniciAdi || '') + '" placeholder="' + esc(info.userPlaceholder) + '" autocomplete="name"></div>' +
        '</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Tema</div>' +
        '<div class="seg" role="group" aria-label="Tema">' +
          themeBtn('system', 'Sistem') + themeBtn('light', 'Açık') + themeBtn('dark', 'Koyu') +
        '</div>' +
        '<div class="help">Tema seçimi bu cihazda saklanır; diğer ayarlardan bağımsızdır.</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Masaüstü bildirimleri</div>' +
        '<div class="meta-line">' + esc(notificationStatusText()) + '</div>' +
        '<div class="row-add notify-actions">' +
          '<button type="button" class="btn ghost sm" data-act="notify-permission">Masaüstü Bildirim İzni Ver</button>' +
          '<button type="button" class="btn ghost sm" data-act="notify-test">Bildirimleri Test Et</button>' +
        '</div>' +
        '<div class="help">Sabah ön incelemesi olan dosyalar ve 17:00 sonrası kritik dosyalar için tarayıcı bildirimi gösterilir.</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Veriler</div>' +
        '<div class="meta-line">' +
          counts.all + ' dosya · ' + counts.uyari + ' uyarı · ' + counts.yapildi + ' yapıldı<br>' +
          'Son güncelleme: ' + esc(formatTimestamp(state.data.meta && state.data.meta.updatedAt)) + '<br>' +
          (state.storageOk ? 'Veriler yalnızca bu tarayıcıda saklanıyor.' : 'Tarayıcı depolaması kullanılamıyor; değişiklikler kalıcı olmayabilir.') +
        '</div>' +
      '</div>' +
      '<div class="section">' +
        '<div class="section-title">Hakkında</div>' +
        '<div class="meta-line">Dilekçeler Teatisi – Takip Paneli · sürüm 1.3.0<br>Yazar: <a href="https://github.com/hasmetdurak" target="_blank" rel="noopener noreferrer">hasmetdurak</a></div>' +
      '</div>' +
    '</div>';
    return modalShell({
      eyebrow: 'Ayarlar',
      title: 'Panel ayarları',
      cls: 'modal-settings',
      body: body,
      foot: '<span class="modal-note">Kurum bilgileri başlıkta ve yedeklerde görünür.</span>' +
        '<div class="foot-right">' +
          '<button type="button" class="btn ghost" data-act="close-modal">Vazgeç</button>' +
          '<button type="button" class="btn primary" data-act="save-settings">Kaydet</button>' +
        '</div>'
    });
  }

  /* ---------- olaylar ---------- */
  function isTyping(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
  }

  function onClick(ev) {
    var t = ev.target;
    if (!t || typeof t.closest !== 'function') return;
    if (t.closest('.select-cell') || t.closest('.col-select')) return;
    var dayEl = t.closest('[data-day]');
    if (dayEl) {
      selectDay(dayEl.getAttribute('data-day'));
      return;
    }
    var openEl = t.closest('[data-open]');
    if (openEl) {
      openEdit(openEl.getAttribute('data-open'));
      return;
    }
    var dropEl = t.closest('#dropzone');
    if (dropEl) {
      var fileInput = document.getElementById('importFile');
      if (fileInput) fileInput.click();
      return;
    }
    var actEl = t.closest('[data-act]');
    if (!actEl) return;
    var act = actEl.getAttribute('data-act');
    switch (act) {
      case 'backdrop':
        if (t === actEl) closeModal();
        break;
      case 'sub-backdrop':
        if (t === actEl) cancelSubModal();
        break;
      case 'sub-cancel':
        cancelSubModal();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'edit-bekletici':
        openSubFromEdit('bekletici');
        break;
      case 'edit-yurtdisi':
        openSubFromEdit('yurtdisi');
        break;
      case 'bekletici-asked':
        markReminderAsked('bekletici', actEl.getAttribute('data-id'));
        break;
      case 'yurtdisi-asked':
        markReminderAsked('yurtdisi', actEl.getAttribute('data-id'));
        break;
      case 'nav':
        setView(actEl.getAttribute('data-view'));
        break;
      case 'new-case':
        openNewCase();
        break;
      case 'open-import':
        openImport();
        break;
      case 'open-export':
        openExport();
        break;
      case 'open-settings':
        openSettings();
        break;
      case 'toggle-sidebar':
        state.sidebarOpen = !state.sidebarOpen;
        syncSidebarDom();
        break;
      case 'close-sidebar':
        closeSidebar();
        break;
      case 'cycle-theme':
        cycleTheme();
        break;
      case 'clear-search':
        clearSelectionState();
        state.query = '';
        (function () {
          var si = document.getElementById('searchInput');
          if (si) { si.value = ''; si.focus(); }
        })();
        updateList();
        break;
      case 'clear-selection':
        clearSelection();
        break;
      case 'bulk-delete':
        bulkDelete();
        break;
      case 'cal-prev':
        shiftMonth(-1);
        break;
      case 'cal-next':
        shiftMonth(1);
        break;
      case 'cal-today':
        calToday();
        break;
      case 'add-karsi':
        addEditRow('karsi');
        break;
      case 'add-birlesen':
        addEditRow('birlesen');
        break;
      case 'remove-row':
        removeEditRow(Number(actEl.getAttribute('data-row')));
        break;
      case 'delete-case':
        deleteCase();
        break;
      case 'template-csv':
        templateCsvDownload();
        break;
      case 'template-xlsx':
        templateXlsxDownload();
        break;
      case 'apply-import':
        applyImport();
        break;
      case 'export-xlsx':
        exportRowsAsXlsx();
        break;
      case 'export-csv':
        exportRowsAsCsv();
        break;
      case 'export-json':
        exportBackupJson();
        break;
      case 'backup-download':
        exportBackupJson();
        break;
      case 'backup-dismiss':
        Store.dismissBackupReminder(Core.todayISO());
        render();
        break;
      case 'notify-permission':
        requestNotificationPermission();
        break;
      case 'notify-test':
        testNotificationPermission();
        break;
      case 'critical-close':
        clearCriticalCard();
        break;
      case 'critical-show':
        setView('gecmis');
        break;
      case 'pick-restore':
        (function () {
          var rf = document.getElementById('restoreFile');
          if (rf) rf.click();
        })();
        break;
      case 'restore-cancel':
        state.pendingRestore = null;
        state.restoreError = '';
        renderModal();
        break;
      case 'restore-confirm':
        confirmRestore();
        break;
      case 'reset-mock':
        resetMock();
        break;
      case 'cancel-reset':
        state.resetArmed = false;
        renderModal();
        break;
      case 'settings-mode':
        setSettingsMode(actEl.getAttribute('data-mode'));
        break;
      case 'save-settings':
        saveSettings();
        break;
      case 'theme-set':
        pullSettingsForm();
        setTheme(actEl.getAttribute('data-theme'));
        toast('Tema: ' + THEME_LABELS[state.theme], 'ok');
        break;
      default:
        break;
    }
  }

  function onInput(ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'searchInput') {
      clearSelectionState();
      state.query = String(t.value || '').slice(0, Core.LIMITS.MAX_QUERY_LENGTH);
      updateList();
      return;
    }
    if (t.hasAttribute && t.hasAttribute('data-setting') && state.settingsDraft) {
      state.settingsDraft[t.getAttribute('data-setting')] = t.value;
    }
  }

  function onChange(ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) return;
    if (t.id === 'selectAllRows') {
      selectAllVisible(!!t.checked);
      return;
    }
    if (t.hasAttribute('data-select-case')) {
      toggleSelect(t.getAttribute('data-select-case'), !!t.checked);
      return;
    }
    if (t.id === 'importFile') {
      var f = t.files && t.files[0];
      t.value = '';
      if (f) handleImportFile(f);
      return;
    }
    if (t.id === 'restoreFile') {
      var rf = t.files && t.files[0];
      t.value = '';
      if (rf) handleRestoreFile(rf);
      return;
    }
    if (t.id === 'importSheet') {
      selectImportSheet(t.value);
      return;
    }
    if (t.id === 'importUpdate') {
      if (state.importCtx) state.importCtx.updateExisting = !!t.checked;
      return;
    }
    if (t.hasAttribute('data-setting') && state.settingsDraft) {
      state.settingsDraft[t.getAttribute('data-setting')] = t.value;
      return;
    }
    if (state.modal !== 'edit' || !state.edit) return;
    var fieldName = t.getAttribute('data-field');
    if (fieldName === 'bekletici' || fieldName === 'yurtdisi') {
      handleEditFlagToggle(fieldName, !!t.checked);
      return;
    }
    if (fieldName === 'davaTuru' || fieldName === 'usul' || fieldName === 'adliTatil') {
      pullEditForm();
      if (fieldName === 'davaTuru') {
        var info = Core.davaTuruInfo(t.value);
        state.edit.davaTuru = info.key;
        state.edit.usul = info.usul;
        state.edit.adliTatil = info.adliTatil;
      } else if (fieldName === 'usul') {
        state.edit.usul = t.value === 'basit' ? 'basit' : 'yazili';
      } else {
        state.edit.adliTatil = !!t.checked;
      }
      Core.applyUsulRules(state.edit);
      state.editErrors = [];
      rerenderEditKeepScroll('[data-field="' + fieldName + '"]');
      return;
    }
    if (fieldName === 'yapildi') {
      state.edit.yapildi = !!t.checked;
      return;
    }
    if (t.hasAttribute('data-row-field')) {
      pullEditForm();
      return;
    }
    if (t.hasAttribute('data-step-status')) {
      pullEditForm();
      applyStepsToRowDom(Number(t.getAttribute('data-row')));
      return;
    }
    if (t.hasAttribute('data-step-date')) {
      pullEditForm();
      refreshRowHint(Number(t.getAttribute('data-row')), Number(t.getAttribute('data-step-date')));
      return;
    }
  }

  function onSubmit(ev) {
    if (ev.target && ev.target.id === 'subForm') {
      ev.preventDefault();
      saveSubModal();
      return;
    }
    if (ev.target && ev.target.id === 'editForm') {
      ev.preventDefault();
      saveCase();
    }
  }

  function onKeydown(ev) {
    var t = ev.target;
    if (ev.key === 'Escape') {
      if (state.subModal) {
        ev.preventDefault();
        cancelSubModal();
        return;
      }
      if (state.modal) {
        ev.preventDefault();
        closeModal();
        return;
      }
      if (state.sidebarOpen) {
        closeSidebar();
        return;
      }
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && t && t.id === 'dropzone') {
      ev.preventDefault();
      var fi = document.getElementById('importFile');
      if (fi) fi.click();
      return;
    }
    if (ev.key === 'Enter' && t && t.getAttribute && t.hasAttribute('data-open')) {
      ev.preventDefault();
      openEdit(t.getAttribute('data-open'));
      return;
    }
    if (ev.key === '/' && !state.modal && !isTyping(t)) {
      var si = document.getElementById('searchInput');
      if (si) {
        ev.preventDefault();
        si.focus();
      }
    }
  }

  function onDragOver(ev) {
    if (state.modal !== 'import') return;
    var dz = document.getElementById('dropzone');
    if (!dz) return;
    ev.preventDefault();
    var over = ev.target && ev.target.closest ? ev.target.closest('#dropzone') : null;
    dz.classList.toggle('dragover', !!over);
  }

  function onDragLeave(ev) {
    if (state.modal !== 'import') return;
    var dz = document.getElementById('dropzone');
    if (!dz) return;
    var to = ev.relatedTarget;
    if (!to || !dz.contains(to)) dz.classList.remove('dragover');
  }

  function onDrop(ev) {
    if (state.modal !== 'import') return;
    var dz = document.getElementById('dropzone');
    if (!dz) return;
    ev.preventDefault();
    dz.classList.remove('dragover');
    var dt = ev.dataTransfer;
    if (dt && dt.files && dt.files.length) handleImportFile(dt.files[0]);
  }

  function bindEvents() {
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKeydown);
    document.addEventListener('dragover', onDragOver);
    document.addEventListener('dragleave', onDragLeave);
    document.addEventListener('drop', onDrop);
    global.addEventListener('resize', function () {
      if (state.sidebarOpen && global.innerWidth > 980) {
        state.sidebarOpen = false;
        syncSidebarDom();
      }
    });
  }

  function init() {
    state.theme = readTheme();
    applyTheme();
    state.storageOk = Store.isAvailable();
    try {
      state.data = Store.load(Core.todayISO());
    } catch (e) {
      state.storageOk = false;
      try { state.data = Store.defaultData(Core.todayISO(), true); } catch (e2) { state.data = { version: 1, settings: {}, cases: [], meta: {} }; }
    }
    if (!state.data) state.data = Store.defaultData(Core.todayISO(), true);
    var now = new Date();
    state.cal.year = now.getFullYear();
    state.cal.month = now.getMonth();
    state.cal.selected = '';
    bindEvents();
    render();
    if (!state.storageOk) toast('Tarayıcı depolaması kullanılamıyor; değişiklikler kalıcı kaydedilemeyebilir.', 'warn');
    checkMorningNotification();
    checkCriticalNotification();
    checkReminderNotifications();
    startNotificationTimer();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }

  var api = {
    init: init,
    state: state,
    setView: setView,
    openEdit: openEdit,
    openNewCase: openNewCase
  };
  global.TeatiApp = api;
})(typeof window !== 'undefined' ? window : globalThis);
