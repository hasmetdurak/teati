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
  var NOTIFY_BEKLETICI_KEY = 'teati.v1.notified.bekletici';
  var NOTIFY_YURTDISI_KEY = 'teati.v1.notified.yurtdisi';
  var LAST_BACKUP_KEY = 'teati.v1.lastBackup';
  var BACKUP_DISMISSED_KEY = 'teati.v1.backup.dismissed';
  var BACKUP_REMINDER_DAYS = 7;
  var LIMITS = {
    MAX_BACKUP_BYTES: 5 * 1024 * 1024,
    MAX_BACKUP_CHARS: 5 * 1024 * 1024,
    MAX_ORG: 160,
    MAX_USER: 80
  };
  var STORAGE_KEYS = {
    morning: NOTIFY_MORNING_KEY,
    evening: NOTIFY_EVENING_KEY,
    bekletici: NOTIFY_BEKLETICI_KEY,
    yurtdisi: NOTIFY_YURTDISI_KEY,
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

  function clipSetting(value, max) {
    var s = value == null ? '' : String(value).trim();
    return s.length > max ? s.slice(0, max) : s;
  }

  function normalizeSettings(settings) {
    var s = settings && typeof settings === 'object' ? settings : {};
    var mode = s.mode === 'buro' ? 'buro' : 'mahkeme';
    var org = clipSetting(s.kurumAdi, LIMITS.MAX_ORG);
    if (!org) org = mode === 'buro' ? 'Hukuk Bürosu' : DEFAULT_SETTINGS.kurumAdi;
    return {
      mode: mode,
      kurumAdi: org,
      kullaniciAdi: clipSetting(s.kullaniciAdi, LIMITS.MAX_USER)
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
    var createdAt = typeof m.createdAt === 'string' ? m.createdAt.trim().slice(0, 64) : '';
    var updatedAt = typeof m.updatedAt === 'string' ? m.updatedAt.trim().slice(0, 64) : '';
    return {
      createdAt: createdAt || now,
      updatedAt: updatedAt || now
    };
  }

  function normalizeData(obj, todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    if (Array.isArray(obj)) {
      var arrCases = Core.normalizeCases(obj, 'c');
      var base = defaultData(today, false);
      base.cases = arrCases;
      return base;
    }
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.cases)) {
      return null;
    }
    return {
      version: VERSION,
      settings: normalizeSettings(obj.settings),
      cases: Core.normalizeCases(obj.cases, 'c'),
      meta: normalizeMeta(obj.meta)
    };
  }

  function defaultData(todayIso, withMock) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var now = new Date().toISOString();
    var cases = [];
    if (withMock !== false) {
      try {
        cases = Core.normalizeCases(Mock.generate(today), 'm');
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
    if (kind === 'bekletici') return NOTIFY_BEKLETICI_KEY;
    if (kind === 'yurtdisi') return NOTIFY_YURTDISI_KEY;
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
    var serialized;
    try {
      serialized = JSON.stringify(data);
    } catch (e) {
      throw new Error('Veriler kaydedilemedi.');
    }
    if (serialized.length > LIMITS.MAX_BACKUP_CHARS) {
      throw new Error('Veriler depolama sınırını aşıyor; daha az dosyayla yeniden deneyin.');
    }
    try {
      st.setItem(KEY, serialized);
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
    if (raw && raw.length <= LIMITS.MAX_BACKUP_CHARS) {
      try {
        var data = normalizeData(JSON.parse(raw), today);
        if (data) return data;
      } catch (e) { /* bozuk veri: aşağıda örnek veriyle başla */ }
    } else if (raw) {
      raw = null;
    }
    if (!raw) {
      try {
        var legacy = st.getItem(LEGACY_KEY);
        if (legacy && legacy.length <= LIMITS.MAX_BACKUP_CHARS) {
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
    var src = String(text == null ? '' : text);
    if (src.length > LIMITS.MAX_BACKUP_CHARS) {
      throw new Error('Yedek dosyası çok büyük (en fazla 5 MB).');
    }
    var obj;
    try {
      obj = JSON.parse(src);
    } catch (e) {
      throw new Error('Yedek dosyası geçerli bir JSON değil.');
    }
    if (Array.isArray(obj)) {
      return {
        cases: Core.normalizeCases(obj, 'b'),
        settings: null
      };
    }
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.cases)) {
      throw new Error('Yedek dosyasında dosya listesi (cases) bulunamadı.');
    }
    return {
      cases: Core.normalizeCases(obj.cases, 'b'),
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
    LIMITS: LIMITS,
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
