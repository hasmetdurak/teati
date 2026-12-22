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
    { wch: 22 }, { wch: 22 }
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
    { key: 'planlandi', label: 'Ön inceleme planlandı', dot: 'b' },
    { key: 'gecmis', label: 'Tarihi geçen', dot: 'r' },
    { key: 'yapildi', label: 'Yapıldı' },
    { key: 'cal', label: 'Takvim' }
  ];

  var VIEW_META = {
    all: { title: 'Tüm dosyalar' },
    devam: { title: 'Teatisi devam eden dosyalar' },
    uyari: { title: 'Teatisi biten dosyalar – işlem bekliyor' },
    yaklasan: { title: 'Ön incelemesi yaklaşan dosyalar' },
    planlandi: { title: 'Ön inceleme planlanan dosyalar' },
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
    cal: { year: 0, month: 0, selected: '' },
    sidebarOpen: false,
    theme: 'system',
    storageOk: true,
    modal: null,
    edit: null,
    isNew: false,
    editErrors: [],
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
  var sessionNotified = { morning: '', evening: '' };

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
    var today = Core.todayISO();
    var counts = Core.caseCounts(state.data.cases, today);
    var info = Store.orgInfo(state.data.settings);
    var meta = VIEW_META[state.view] || VIEW_META.all;
    var app = document.getElementById('app');
    app.innerHTML =
      '<div class="shell">' +
        renderSidebar(counts, info) +
        '<div class="sidebar-scrim' + (state.sidebarOpen ? ' show' : '') + '" data-act="close-sidebar"></div>' +
        '<div class="main-wrap">' +
          renderTopbar(meta) +
          '<main class="content" id="content">' + renderContent(counts, today) + '</main>' +
          renderBottomNav(counts) +
        '</div>' +
      '</div>';
  }

  function renderSidebar(counts, info) {
    var navHtml = VIEWS.map(function (v) {
      var count = counts[v.key];
      var on = state.view === v.key;
      return '<button type="button" class="nav-item' + (on ? ' on' : '') + '" data-act="nav" data-view="' + v.key + '"' + (on ? ' aria-current="page"' : '') + '>' +
        '<span class="dot ' + (v.dot || 'n') + '"></span>' +
        '<span class="nav-label">' + esc(v.label) + '</span>' +
        (count != null ? '<span class="badge">' + count + '</span>' : '') +
      '</button>';
    }).join('');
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
        '<input type="search" id="searchInput" placeholder="Esas no, taraf veya konu ara…" aria-label="Dosya ara" autocomplete="off" value="' + esc(state.query) + '">' +
        '<button type="button" class="search-clear" id="searchClear" data-act="clear-search" aria-label="Aramayı temizle"' + (state.query ? '' : ' hidden') + '>' + ICONS.close + '</button>' +
      '</div>' +
    '</div>' +
    UI.renderLegend() +
    '<div id="tableHost">' + UI.renderTable(filtered, today) + '</div>';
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
    host.innerHTML = UI.renderTable(filtered, today);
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
    if (state.modal === 'edit') html = editModalHtml();
    else if (state.modal === 'import') html = importModalHtml();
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
          '<input type="text" data-row-field="ad" data-row="' + i + '" value="' + esc(row.ad || '') + '" placeholder="Örn. 2025/410" autocomplete="off"></div>' +
        '<div class="field"><label>Davacı-Davalı</label>' +
          '<input type="text" data-row-field="davaci" data-row="' + i + '" value="' + esc(row.davaci || '') + '" placeholder="Birleşen dava davacısı" autocomplete="off"></div>' +
        '<div class="field"><label>Davalı-Davacı</label>' +
          '<input type="text" data-row-field="davali" data-row="' + i + '" value="' + esc(row.davali || '') + '" placeholder="Birleşen dava davalısı" autocomplete="off"></div>' +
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
            '<input type="number" id="f-esas" data-field="esas" inputmode="numeric" min="1" value="' + esc(e.esas) + '" placeholder="123"></div>' +
          '<div class="field f-3"><label for="f-oninc">Ön inceleme duruşma tarihi</label>' +
            '<input type="date" id="f-oninc" data-field="onInc" value="' + esc(e.onInc || '') + '"></div>' +
          '<div class="field f-3"><label for="f-davaci">' + esc(roles.davaci) + '</label>' +
            '<input type="text" id="f-davaci" data-field="davaci" value="' + esc(e.davaci || '') + '" placeholder="Ad Soyad / unvan" autocomplete="off"></div>' +
          '<div class="field f-3"><label for="f-davali">' + esc(roles.davali) + '</label>' +
            '<input type="text" id="f-davali" data-field="davali" value="' + esc(e.davali || '') + '" placeholder="Ad Soyad / unvan" autocomplete="off"></div>' +
          '<div class="field f-2"><label for="f-konu">Konu</label>' +
            '<input type="text" id="f-konu" data-field="konu" value="' + esc(e.konu || '') + '" placeholder="Dava konusu (isteğe bağlı)" autocomplete="off"></div>' +
          '<div class="field f-2"><label for="f-davaTuru">Dava türü</label>' +
            '<select id="f-davaTuru" data-field="davaTuru">' + davaOpts + '</select></div>' +
          '<div class="field f-2"><label for="f-usul">Yargılama usulü</label>' +
            '<select id="f-usul" data-field="usul">' + usulOpts + '</select></div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-adliTatil" data-field="adliTatil"' + (e.adliTatil !== false ? ' checked' : '') + '><span>Adli tatil uygulanır</span></label></div>' +
          '<div class="field f-3 check-field"><label class="check-label">' +
            '<input type="checkbox" id="f-yapildi" data-field="yapildi"' + (e.yapildi ? ' checked' : '') + '><span>Ön inceleme yapıldı</span></label></div>' +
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

  function handleImportFile(file) {
    if (!file) return;
    state.importError = '';
    var ext = (String(file.name).split('.').pop() || '').toLowerCase();
    readFileBuffer(file).then(function (buf) {
      if (state.modal !== 'import') return;
      var sheets = [];
      if (ext === 'xlsx' || ext === 'xls') {
        if (!global.XLSX) throw new Error('Excel dosyasını okumak için gereken kütüphane yüklenemedi. CSV olarak deneyin.');
        var wb = global.XLSX.read(new Uint8Array(buf), { type: 'array' });
        (wb.SheetNames || []).forEach(function (nm) {
          var ws = wb.Sheets[nm];
          if (!ws) return;
          var matrix = global.XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: false });
          sheets.push({ name: nm, matrix: matrix });
        });
        if (!sheets.length) throw new Error('Excel dosyasında sayfa bulunamadı.');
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
      state.importCtx = null;
      state.importError = err && err.message ? err.message : 'Dosya okunamadı.';
      renderModal();
      toast(state.importError, 'err');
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
        'Tebliğ tarihlerini gg.aa.yyyy biçiminde girin.</div>';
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
    var result = Import.entriesToImport(entries, state.data.cases, { updateExisting: !!ctx.updateExisting });
    state.data.cases = result.cases;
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
    a.style.display = 'none';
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
      n.onclick = function () {
        try { global.focus(); } catch (e) { /* yoksay */ }
        try { n.close(); } catch (e2) { /* yoksay */ }
      };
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

  function startNotificationTimer() {
    if (notifyTimer) global.clearInterval(notifyTimer);
    notifyTimer = global.setInterval(checkCriticalNotification, NOTIFY_INTERVAL_MS);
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
        '<div class="section-text">' + cases.length + ' dosya (17 sütun) seçtiğiniz biçimde indirilir; aynı dosyaları daha sonra içe aktarabilirsiniz.</div>' +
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
        (state.restoreError ? '<div class="form-errors" role="alert" style="margin-bottom:10px">' + esc(state.restoreError) + '</div>' : '') +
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
        '<div class="form-grid" style="margin-bottom:0">' +
          '<div class="field f-6"><label for="s-org">' + esc(info.orgLabel) + '</label>' +
            '<input type="text" id="s-org" data-setting="kurumAdi" value="' + esc(d.kurumAdi || '') + '" placeholder="' + esc(info.orgPlaceholder) + '" autocomplete="organization"></div>' +
          '<div class="field f-6"><label for="s-user">' + esc(info.userLabel) + '</label>' +
            '<input type="text" id="s-user" data-setting="kullaniciAdi" value="' + esc(d.kullaniciAdi || '') + '" placeholder="' + esc(info.userPlaceholder) + '" autocomplete="name"></div>' +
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
        '<div class="meta-line">Dilekçeler Teatisi – Takip Paneli · sürüm 1.2.0<br>Yazar: <a href="https://github.com/hasmetdurak" target="_blank" rel="noopener noreferrer">hasmetdurak</a></div>' +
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
      case 'close-modal':
        closeModal();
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
        state.query = '';
        (function () {
          var si = document.getElementById('searchInput');
          if (si) { si.value = ''; si.focus(); }
        })();
        updateList();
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
      state.query = t.value || '';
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
    if (ev.target && ev.target.id === 'editForm') {
      ev.preventDefault();
      saveCase();
    }
  }

  function onKeydown(ev) {
    var t = ev.target;
    if (ev.key === 'Escape') {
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
