(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  if (!Core && typeof require === 'function') Core = require('./core.js');
  var Mock = global.TeatiMock;
  if (!Mock && typeof require === 'function') Mock = require('./mock.js');

  var KEY = 'teati.v1.data';
  var LEGACY_KEY = 'katip-teati-v2';
  var VERSION = 1;
  var NOTIFY_MORNING_KEY = 'teati.v1.notified.morning';
  var NOTIFY_EVENING_KEY = 'teati.v1.notified.evening';
  var LAST_BACKUP_KEY = 'teati.v1.lastBackup';
  var BACKUP_DISMISSED_KEY = 'teati.v1.backup.dismissed';
  var BACKUP_REMINDER_DAYS = 7;
  var STORAGE_KEYS = {
    morning: NOTIFY_MORNING_KEY,
    evening: NOTIFY_EVENING_KEY,
    lastBackup: LAST_BACKUP_KEY,
    backupDismissed: BACKUP_DISMISSED_KEY
  };

  var DEFAULT_SETTINGS = {
    mode: 'mahkeme',
    kurumAdi: 'İstanbul 1. Asliye Hukuk Mahkemesi',
    kullaniciAdi: ''
  };

  var MODE_DEFAULTS = {
    mahkeme: {
      orgLabel: 'Mahkeme Adı',
      userLabel: 'Katip Adı',
      roleName: 'Katip',
      panelLabel: 'Katip Paneli',
      orgPlaceholder: 'Örn. İstanbul 1. Asliye Hukuk Mahkemesi',
      userPlaceholder: 'Örn. Ayşe Yılmaz (boşsa “Katip”)'
    },
    buro: {
      orgLabel: 'Hukuk Bürosu Adı',
      userLabel: 'Avukat Adı',
      roleName: 'Avukat',
      panelLabel: 'Avukat Paneli',
      orgPlaceholder: 'Örn. Yılmaz Hukuk Bürosu',
      userPlaceholder: 'Örn. Av. Ayşe Yılmaz'
    }
  };

  function storage() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return null;
      return localStorage;
    } catch (e) {
      return null;
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeSettings(settings) {
    var s = settings && typeof settings === 'object' ? settings : {};
    var mode = s.mode === 'buro' ? 'buro' : 'mahkeme';
    var org = s.kurumAdi == null ? '' : String(s.kurumAdi).trim();
    if (!org) org = mode === 'buro' ? 'Hukuk Bürosu' : DEFAULT_SETTINGS.kurumAdi;
    return {
      mode: mode,
      kurumAdi: org,
      kullaniciAdi: s.kullaniciAdi == null ? '' : String(s.kullaniciAdi).trim()
    };
  }

  function orgInfo(settings) {
    var s = normalizeSettings(settings);
    var isCourt = s.mode !== 'buro';
    var md = MODE_DEFAULTS[isCourt ? 'mahkeme' : 'buro'];
    return {
      mode: s.mode,
      isCourt: isCourt,
      org: s.kurumAdi,
      user: s.kullaniciAdi,
      userDisplay: s.kullaniciAdi || md.roleName,
      orgLabel: md.orgLabel,
      userLabel: md.userLabel,
      roleName: md.roleName,
      panelLabel: md.panelLabel,
      orgPlaceholder: md.orgPlaceholder,
      userPlaceholder: md.userPlaceholder
    };
  }

  function normalizeMeta(meta) {
    var m = meta && typeof meta === 'object' ? meta : {};
    var now = new Date().toISOString();
    return {
      createdAt: typeof m.createdAt === 'string' && m.createdAt ? m.createdAt : now,
      updatedAt: typeof m.updatedAt === 'string' && m.updatedAt ? m.updatedAt : now
    };
  }

  function normalizeData(obj, todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    if (Array.isArray(obj)) {
      var arrCases = obj.map(function (c, i) { return Core.normalizeCase(c, 'c' + (i + 1)); });
      var base = defaultData(today, false);
      base.cases = arrCases;
      return base;
    }
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.cases)) {
      return null;
    }
    var cases = obj.cases.map(function (c, i) {
      return Core.normalizeCase(c, 'c' + (i + 1));
    });
    return {
      version: VERSION,
      settings: normalizeSettings(obj.settings),
      cases: cases,
      meta: normalizeMeta(obj.meta)
    };
  }

  function defaultData(todayIso, withMock) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var now = new Date().toISOString();
    var cases = [];
    if (withMock !== false) {
      try {
        cases = Mock.generate(today);
      } catch (e) {
        cases = [];
      }
    }
    return {
      version: VERSION,
      settings: clone(DEFAULT_SETTINGS),
      cases: cases,
      meta: { createdAt: now, updatedAt: now }
    };
  }

  function readStored(key) {
    var st = storage();
    if (!st) return '';
    try { return st.getItem(key) || ''; } catch (e) { return ''; }
  }

  function writeStored(key, value) {
    var st = storage();
    if (!st) return false;
    try {
      st.setItem(key, String(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function notificationKey(kind) {
    if (kind === 'evening') return NOTIFY_EVENING_KEY;
    if (kind === 'morning') return NOTIFY_MORNING_KEY;
    return '';
  }

  function notificationShown(kind, todayIso) {
    var key = notificationKey(kind);
    if (!key) return false;
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return readStored(key) === today;
  }

  function markNotificationShown(kind, todayIso) {
    var key = notificationKey(kind);
    if (!key) return false;
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return writeStored(key, today);
  }

  function lastBackupDate() {
    var v = readStored(LAST_BACKUP_KEY);
    return Core.isValidISO(v) ? v : '';
  }

  function markBackupDone(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return writeStored(LAST_BACKUP_KEY, today);
  }

  function backupDue(todayIso, hasCases) {
    if (hasCases === false) return false;
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var last = lastBackupDate();
    if (!last) return true;
    return Core.diffDays(today, last) > BACKUP_REMINDER_DAYS;
  }

  function backupReminderDismissed(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return readStored(BACKUP_DISMISSED_KEY) === today;
  }

  function dismissBackupReminder(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return writeStored(BACKUP_DISMISSED_KEY, today);
  }

  function save(data) {
    var st = storage();
    if (!st) throw new Error('Tarayıcı depolaması (localStorage) kullanılamıyor.');
    if (!data || typeof data !== 'object') throw new Error('Kaydedilecek veri geçersiz.');
    data.version = VERSION;
    if (!data.meta) data.meta = normalizeMeta(null);
    data.meta.updatedAt = new Date().toISOString();
    try {
      st.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      throw new Error('Veriler kaydedilemedi. Depolama alanı dolu veya tarayıcı depolamayı engelliyor olabilir.');
    }
    return true;
  }

  function load(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var st = storage();
    if (!st) return defaultData(today, true);
    var raw = null;
    try { raw = st.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var data = normalizeData(JSON.parse(raw), today);
        if (data) return data;
      } catch (e) { /* bozuk veri: aşağıda örnek veriyle başla */ }
    } else {
      try {
        var legacy = st.getItem(LEGACY_KEY);
        if (legacy) {
          var imported = normalizeData(JSON.parse(legacy), today);
          if (imported && imported.cases.length) {
            save(imported);
            return imported;
          }
        }
      } catch (e) { /* eski veri okunamadı */ }
    }
    var fresh = defaultData(today, true);
    try { save(fresh); } catch (e) { /* depolama yoksa bellekte çalışır */ }
    return fresh;
  }

  function parseBackup(text) {
    var obj;
    try {
      obj = JSON.parse(String(text == null ? '' : text));
    } catch (e) {
      throw new Error('Yedek dosyası geçerli bir JSON değil.');
    }
    if (Array.isArray(obj)) {
      return {
        cases: obj.map(function (c, i) { return Core.normalizeCase(c, 'b' + (i + 1)); }),
        settings: null
      };
    }
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.cases)) {
      throw new Error('Yedek dosyasında dosya listesi (cases) bulunamadı.');
    }
    return {
      cases: obj.cases.map(function (c, i) { return Core.normalizeCase(c, 'b' + (i + 1)); }),
      settings: obj.settings ? normalizeSettings(obj.settings) : null
    };
  }

  function backupJSON(data) {
    return JSON.stringify(data, null, 2);
  }

  function backupFilename(todayIso) {
    var t = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    return 'teati-yedek-' + t + '.json';
  }

  function isAvailable() {
    var st = storage();
    if (!st) return false;
    try {
      var k = '__teati_test__';
      st.setItem(k, '1');
      st.removeItem(k);
      return true;
    } catch (e) {
      return false;
    }
  }

  var api = {
    KEY: KEY,
    LEGACY_KEY: LEGACY_KEY,
    VERSION: VERSION,
    STORAGE_KEYS: STORAGE_KEYS,
    BACKUP_REMINDER_DAYS: BACKUP_REMINDER_DAYS,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    MODE_DEFAULTS: MODE_DEFAULTS,
    normalizeSettings: normalizeSettings,
    orgInfo: orgInfo,
    normalizeData: normalizeData,
    defaultData: defaultData,
    save: save,
    load: load,
    parseBackup: parseBackup,
    backupJSON: backupJSON,
    backupFilename: backupFilename,
    isAvailable: isAvailable,
    notificationShown: notificationShown,
    markNotificationShown: markNotificationShown,
    lastBackupDate: lastBackupDate,
    markBackupDone: markBackupDone,
    backupDue: backupDue,
    backupReminderDismissed: backupReminderDismissed,
    dismissBackupReminder: dismissBackupReminder
  };

  global.TeatiStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
