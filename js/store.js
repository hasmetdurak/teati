(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  if (!Core && typeof require === 'function') Core = require('./core.js');
  var Mock = global.TeatiMock;
  if (!Mock && typeof require === 'function') Mock = require('./mock.js');

  var KEY = 'teati.v1.data';
  var LEGACY_KEY = 'katip-teati-v2';
  var VERSION = 1;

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
    isAvailable: isAvailable
  };

  global.TeatiStore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
