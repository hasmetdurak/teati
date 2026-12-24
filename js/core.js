(function (global) {
  'use strict';

  var STEPS = ['Cevap dilekçesi', 'Cevaba cevap', 'İkinci cevap'];
  var STEP_DEFS = [
    { key: 'cevap', label: 'Cevap dilekçesi', short: 'Cevap' },
    { key: 'cevaba', label: 'Cevaba cevap', short: 'Cevaba cevap' },
    { key: 'ikinci', label: 'İkinci cevap', short: 'İkinci cevap' }
  ];
  var SOON_DAYS = 14;
  var RESPONSE_DAYS = 14;
  var YURTDISI_REMINDER_MONTHS = 3;
  var HMK_BEKLETICI_TEXT = 'MADDE 165 – (1) Bir davada hüküm verilebilmesi, başka bir davaya, idari makamın tespitine yahut dava konusuyla ilgili bir hukuki ilişkinin mevcut olup olmadığına kısmen veya tamamen bağlı ise mahkemece o davanın sonuçlanmasına veya idari makamın kararına kadar yargılama bekletilebilir. (2) Bir davanın incelenmesi ve sonuçlandırılması başka bir davanın veya idari makamın çözümüne bağlı ise mahkeme, ilgili tarafa görevli mahkemeye veya idari makama başvurması için uygun bir süre verir. Bu süre içinde görevli mahkemeye veya idari makama başvurulmadığı takdirde, ilgili taraf bu husustaki iddiasından vazgeçmiş sayılarak esas dava hakkında karar verilir.';
  var HMK_BEKLETICI_SUMMARY = 'Bir davada hüküm verilebilmesi başka bir davaya, idari makamın tespitine veya dava konusuyla ilgili bir hukuki ilişkinin varlığına bağlıysa mahkeme yargılamayı bekletebilir. İlgili taraf verilen süre içinde görevli mahkemeye veya idari makama başvurmazsa bu husustaki iddiasından vazgeçmiş sayılır.';
  var LIMITS = {
    MAX_CASES: 2000,
    MAX_ROWS_PER_CASE: 200,
    MAX_TOTAL_ROWS: 10000,
    MAX_TEXT: 1000,
    MAX_ID: 80,
    MAX_ESAS: 9999999999,
    MIN_YEAR: 1900,
    MAX_YEAR: 2200,
    MAX_QUERY_LENGTH: 200,
    MAX_BEKLETICI_MAHKEME: 200,
    MAX_BEKLETICI_ESAS: 80,
    MAX_YURTDISI_ULKE: 120,
    MAX_YURTDISI_KONSOLOSLUK: 200
  };
  var RESERVED_ID_SET = Object.create(null);
  ['__proto__', 'prototype', 'constructor', 'tostring', 'valueof', 'hasownproperty',
    'isprototypeof', 'propertyisenumerable', 'tolocalestring', '__definegetter__',
    '__definesetter__', '__lookupgetter__', '__lookupsetter__'].forEach(function (key) {
    RESERVED_ID_SET[key] = true;
  });
  var ID_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

  var STATUS_META = {
    devam: {
      key: 'devam',
      label: 'Teati devam',
      short: 'Teati devam',
      title: 'Dilekçeler teatisi devam ediyor',
      dot: 'g',
      color: 'green'
    },
    uyari: {
      key: 'uyari',
      label: 'Teati bitti – tarih girin',
      short: 'Teati bitti – tarih girin',
      title: 'Teati bitti, ön inceleme tarihi girilmedi',
      dot: 'r',
      color: 'red'
    },
    yaklasan: {
      key: 'yaklasan',
      label: 'Ön inceleme yaklaşıyor',
      short: 'Ön inceleme yaklaşıyor',
      title: 'Ön inceleme tarihi yaklaştı',
      dot: 'o',
      color: 'orange'
    },
    planlandi: {
      key: 'planlandi',
      label: 'Ön inceleme planlandı',
      short: 'Planlandı',
      title: 'Ön inceleme ileri bir tarihte',
      dot: 'b',
      color: 'blue'
    },
    gecmis: {
      key: 'gecmis',
      label: 'Ön inceleme tarihi geçti',
      short: 'Tarihi geçti',
      title: 'Ön inceleme tarihi geçti, yapılmadı',
      dot: 'r',
      color: 'red'
    },
    yapildi: {
      key: 'yapildi',
      label: 'Ön inceleme yapıldı',
      short: 'Yapıldı',
      title: 'Ön inceleme yapıldı',
      dot: 'n',
      color: 'gray'
    }
  };
  var STATUS_KEYS = ['devam', 'uyari', 'yaklasan', 'planlandi', 'gecmis', 'yapildi'];

  var USUL_LABELS = {
    yazili: 'Yazılı yargılama',
    basit: 'Basit yargılama'
  };

  var DAVA_TURLERI = {
    asliye_hukuk_genel: { key: 'asliye_hukuk_genel', label: 'Asliye Hukuk (genel)', usul: 'yazili', adliTatil: true },
    asliye_ticaret_genel: { key: 'asliye_ticaret_genel', label: 'Asliye Ticaret (genel)', usul: 'yazili', adliTatil: true },
    bosanma_cekismeli: { key: 'bosanma_cekismeli', label: 'Çekişmeli boşanma', usul: 'yazili', adliTatil: true },
    bosanma_anlasmali: { key: 'bosanma_anlasmali', label: 'Anlaşmalı boşanma', usul: 'basit', adliTatil: false },
    mal_rejimi_esya: { key: 'mal_rejimi_esya', label: 'Mal rejimi / eşya', usul: 'yazili', adliTatil: true },
    nafaka_velayet: { key: 'nafaka_velayet', label: 'Nafaka / velayet', usul: 'basit', adliTatil: false },
    is_davasi: { key: 'is_davasi', label: 'İş davası', usul: 'basit', adliTatil: false },
    tuketici: { key: 'tuketici', label: 'Tüketici', usul: 'basit', adliTatil: false },
    sulh_hukuk: { key: 'sulh_hukuk', label: 'Sulh hukuk', usul: 'basit', adliTatil: false },
    icra_hukuk: { key: 'icra_hukuk', label: 'İcra hukuk', usul: 'basit', adliTatil: false },
    nufus_kayit: { key: 'nufus_kayit', label: 'Nüfus kayıt', usul: 'yazili', adliTatil: false },
    cekismesiz_yargi: { key: 'cekismesiz_yargi', label: 'Çekişmesiz yargı', usul: 'basit', adliTatil: false },
    diger: { key: 'diger', label: 'Diğer', usul: 'yazili', adliTatil: true }
  };

  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function hasOwn(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function parseISO(value) {
    if (typeof value !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!m) return null;
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    if (y < LIMITS.MIN_YEAR || y > LIMITS.MAX_YEAR || mo < 1 || mo > 12 || d < 1) return null;
    var days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (d > days) return null;
    return new Date(y, mo - 1, d);
  }

  function dateToISO(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function todayISO(now) {
    var d = now instanceof Date ? now : (now ? new Date(now) : new Date());
    if (isNaN(d.getTime())) d = new Date();
    return dateToISO(d);
  }

  function isValidISO(value) {
    return !!parseISO(value);
  }

  function isoUTC(iso) {
    var p = iso.split('-');
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function addDays(iso, n) {
    if (!isValidISO(iso)) return '';
    var d = new Date(isoUTC(iso) + Number(n) * 86400000);
    return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
  }

  function addMonths(iso, n) {
    if (!isValidISO(iso)) return '';
    var count = Number(n);
    if (!isFinite(count)) return '';
    var parts = iso.split('-');
    var y = Number(parts[0]);
    var m0 = Number(parts[1]) - 1 + Math.trunc(count);
    var ty = y + Math.floor(m0 / 12);
    var tm = ((m0 % 12) + 12) % 12;
    if (ty < LIMITS.MIN_YEAR || ty > LIMITS.MAX_YEAR) return '';
    var day = Number(parts[2]);
    var maxDay = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
    return ty + '-' + pad2(tm + 1) + '-' + pad2(Math.min(day, maxDay));
  }

  function firstOfMonth(iso) {
    return isValidISO(iso) ? iso.slice(0, 8) + '01' : '';
  }

  function diffDays(isoA, isoB) {
    if (!isValidISO(isoA) || !isValidISO(isoB)) return NaN;
    return Math.round((isoUTC(isoA) - isoUTC(isoB)) / 86400000);
  }

  function formatDate(iso) {
    if (!isValidISO(iso)) return '';
    return iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4);
  }

  function formatDateLong(iso) {
    var d = parseISO(iso);
    if (!d) return '';
    return d.getDate() + ' ' + AY[d.getMonth()] + ' ' + d.getFullYear() + ' ' + GUN[d.getDay()];
  }

  function monthName(index) {
    return AY[index] || '';
  }

  function yearOf(iso) {
    return isValidISO(iso) ? Number(iso.slice(0, 4)) : 0;
  }

  function monthOf(iso) {
    return isValidISO(iso) ? Number(iso.slice(5, 7)) - 1 : 0;
  }

  var FIXED_HOLIDAY_MD = ['01-01', '04-23', '05-01', '05-19', '07-15', '08-30', '10-29'];
  var RELIGIOUS_HOLIDAYS = {
    2024: [['2024-04-10', '2024-04-12'], ['2024-06-16', '2024-06-19']],
    2025: [['2025-03-30', '2025-04-01'], ['2025-06-06', '2025-06-09']],
    2026: [['2026-03-20', '2026-03-22'], ['2026-05-27', '2026-05-30']],
    2027: [['2027-03-09', '2027-03-11'], ['2027-05-16', '2027-05-19']],
    2028: [['2028-02-26', '2028-02-28'], ['2028-05-05', '2028-05-08']],
    2029: [['2029-02-14', '2029-02-16'], ['2029-04-24', '2029-04-27']],
    2030: [['2030-02-04', '2030-02-06'], ['2030-04-13', '2030-04-16']],
    2031: [['2031-01-24', '2031-01-26'], ['2031-04-02', '2031-04-05']]
  };

  var HOLIDAY_SET = {};
  var ARRIFE_SET = {};
  (function buildHolidays() {
    Object.keys(RELIGIOUS_HOLIDAYS).forEach(function (yili) {
      RELIGIOUS_HOLIDAYS[yili].forEach(function (range) {
        var start = range[0];
        var end = range[1];
        ARRIFE_SET[addDays(start, -1)] = true;
        var c = start;
        var guard = 0;
        while (c && c <= end && guard < 20) {
          HOLIDAY_SET[c] = true;
          c = addDays(c, 1);
          guard += 1;
        }
      });
    });
  })();

  function isAdliTatil(iso) {
    if (!isValidISO(iso)) return false;
    var md = iso.slice(5);
    return md >= '07-20' && md <= '08-31';
  }

  function isHalfHoliday(iso) {
    return isValidISO(iso) && !!ARRIFE_SET[iso];
  }

  function isHoliday(iso) {
    if (!isValidISO(iso)) return false;
    var d = parseISO(iso);
    var wd = d.getDay();
    if (wd === 0 || wd === 6) return true;
    if (FIXED_HOLIDAY_MD.indexOf(iso.slice(5)) > -1) return true;
    return !!HOLIDAY_SET[iso];
  }

  function isBusinessDay(iso) {
    return isValidISO(iso) && !isHoliday(iso);
  }

  function nextBusinessDay(iso) {
    if (!isValidISO(iso)) return '';
    var c = iso;
    var guard = 0;
    while (!isBusinessDay(c) && guard < 45) {
      c = addDays(c, 1);
      guard += 1;
    }
    return c;
  }

  // HMK m.92-93: süre tebliğden itibaren işlemeye başlar; son gün tatile denk gelirse ilk iş gününe uzar.
  // HMK m.103-104: adli tatil (20 Temmuz – 31 Ağustos) içinde biten süreler 7 Eylül'e uzar.
  function addLegalDays(iso, days, options) {
    if (!isValidISO(iso)) return '';
    var opts = options && typeof options === 'object' ? options : {};
    var target = addDays(iso, typeof days === 'number' ? days : RESPONSE_DAYS);
    if (opts.adliTatil === true && isAdliTatil(target)) {
      target = target.slice(0, 4) + '-09-07';
    }
    return nextBusinessDay(target);
  }

  function legalOptions(c) {
    return { adliTatil: !c || c.adliTatil !== false };
  }

  function dueDate(step, options) {
    if (!step || !isValidISO(step.t)) return '';
    return addLegalDays(step.t, RESPONSE_DAYS, options);
  }

  function isStepLate(step, todayIso, options) {
    if (!step || step.d !== 'bekliyor' || !isValidISO(step.t)) return false;
    return dueDate(step, options) < (todayIso || todayISO());
  }

  function normalizeStepStatus(value) {
    if (value == null) return '';
    var s = String(value).trim().slice(0, 64).toLocaleLowerCase('tr');
    if (!s) return '';
    if (s === 'tamam' || s === 'tamamlandi' || s === 'tamamlandı' || s === 'evet' || s === 'done' || s === 'ok' || s === 'x' || s === '1' || s === 'true') return 'tamam';
    if (s === 'yok' || s === 'yoktur' || s === 'hayir' || s === 'hayır' || s === 'none' || s === 'na' || s === '-' || s === '0' || s === 'false') return 'yok';
    if (s === 'bekliyor' || s === 'beklemede' || s === 'waiting' || s === 'pending' || s === 'devam') return 'bekliyor';
    return '';
  }

  function blankSteps() {
    return STEP_DEFS.map(function () {
      return { t: '', d: 'bekliyor' };
    });
  }

  function normalizeSteps(input) {
    var arr = Array.isArray(input) ? input : [];
    var out = [];
    var stopped = false;
    for (var i = 0; i < 3; i += 1) {
      var src = i < arr.length ? arr[i] : null;
      if (!src) {
        out.push({ t: '', d: 'yok' });
        stopped = true;
        continue;
      }
      if (typeof src === 'string') src = { d: src };
      if (typeof src !== 'object') src = {};
      var d = normalizeStepStatus(src.d);
      if (!d) d = i < arr.length ? 'bekliyor' : 'yok';
      var t = isValidISO(src.t) ? src.t : '';
      if (stopped) {
        d = 'yok';
        t = '';
      }
      if (d === 'yok') {
        t = '';
        stopped = true;
      }
      out.push({ t: t, d: d });
    }
    return out;
  }

  function normalizeRowType(value) {
    var s = String(value == null ? '' : value).trim().slice(0, 200).toLocaleLowerCase('tr');
    if (s.indexOf('karşı') > -1 || s.indexOf('karsi') > -1) return 'Karşı dava';
    if (s.indexOf('birleşen') > -1 || s.indexOf('birlesen') > -1) return 'Birleşen dava';
    if (s.indexOf('asıl') > -1 || s.indexOf('asil') > -1) return 'Asıl dava';
    return 'Asıl dava';
  }

  function blankRow(tur) {
    return {
      tur: tur || 'Asıl dava',
      ad: '',
      davaci: '',
      davali: '',
      adimlar: blankSteps()
    };
  }

  function asString(v) {
    return v == null ? '' : String(v).trim();
  }

  function clipText(v, max) {
    var s = asString(v);
    if (s.length > max) return s.slice(0, max);
    return s;
  }

  function cleanId(value) {
    var s = asString(value);
    if (!s || s.length > LIMITS.MAX_ID || !/^[A-Za-z0-9_-]+$/.test(s)) return '';
    if (RESERVED_ID_SET[s.toLowerCase()]) return '';
    return s;
  }

  function randomChars(count) {
    var out = '';
    try {
      var c = global.crypto || (typeof crypto !== 'undefined' ? crypto : null);
      if (c && typeof c.getRandomValues === 'function') {
        var buf = new Uint32Array(count);
        c.getRandomValues(buf);
        for (var i = 0; i < count; i += 1) out += ID_ALPHABET.charAt(buf[i] % ID_ALPHABET.length);
        return out;
      }
    } catch (e) { /* Math.random yedeğine düş */ }
    for (var j = 0; j < count; j += 1) out += ID_ALPHABET.charAt(Math.floor(Math.random() * ID_ALPHABET.length));
    return out;
  }

  function newId(prefix) {
    var p = asString(prefix).slice(0, 16);
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(p)) p = 'c';
    return p + Date.now().toString(36) + randomChars(8);
  }

  function asInt(v) {
    if (v === '' || v == null) return 0;
    var n = Number(v);
    return isFinite(n) ? Math.trunc(n) : 0;
  }

  function normalizeRow(row, index) {
    if (!row || typeof row !== 'object') row = {};
    var tur = index === 0 ? 'Asıl dava' : normalizeRowType(row.tur);
    return {
      tur: tur,
      ad: clipText(row.ad, LIMITS.MAX_TEXT),
      davaci: clipText(row.davaci, LIMITS.MAX_TEXT),
      davali: clipText(row.davali, LIMITS.MAX_TEXT),
      adimlar: normalizeSteps(row.adimlar)
    };
  }

  function normalizeCase(c, fallbackId) {
    if (!c || typeof c !== 'object') c = {};
    var onInc = isValidISO(c.onInc) ? c.onInc : '';
    var rows = Array.isArray(c.rows) ? c.rows.filter(function (r) { return r && typeof r === 'object'; }) : [];
    if (rows.length > LIMITS.MAX_ROWS_PER_CASE) {
      throw new Error('Bir dosyada en fazla ' + LIMITS.MAX_ROWS_PER_CASE + ' dava satırı olabilir.');
    }
    if (!rows.length) rows = [blankRow('Asıl dava')];
    var normalizedRows = rows.map(normalizeRow);
    // İlk satır her zaman esas (asıl) davadır.
    var asilIndex = -1;
    for (var i = 0; i < normalizedRows.length; i += 1) {
      if (normalizedRows[i].tur === 'Asıl dava') {
        asilIndex = i;
        break;
      }
    }
    if (asilIndex === -1) {
      normalizedRows.unshift(blankRow('Asıl dava'));
    } else if (asilIndex > 0) {
      var asil = normalizedRows.splice(asilIndex, 1)[0];
      normalizedRows.unshift(asil);
    }
    var yil = asInt(c.yil);
    var esas = asInt(c.esas);
    var bekletici = !!c.bekletici;
    var yurtdisi = !!c.yurtdisi;
    var out = {
      id: cleanId(c.id) || cleanId(fallbackId) || newId('c'),
      yil: yil,
      esas: esas,
      davaci: clipText(c.davaci, LIMITS.MAX_TEXT),
      davali: clipText(c.davali, LIMITS.MAX_TEXT),
      konu: clipText(c.konu, LIMITS.MAX_TEXT),
      davaTuru: normalizeDavaTuru(c.davaTuru),
      usul: c.usul === 'basit' || c.usul === 'yazili' ? c.usul : undefined,
      adliTatil: typeof c.adliTatil === 'boolean' ? c.adliTatil : undefined,
      onInc: onInc,
      yapildi: !!c.yapildi && !!onInc,
      bekletici: bekletici,
      bekleticiMahkeme: bekletici ? clipText(c.bekleticiMahkeme, LIMITS.MAX_BEKLETICI_MAHKEME) : '',
      bekleticiEsas: bekletici ? clipText(c.bekleticiEsas, LIMITS.MAX_BEKLETICI_ESAS) : '',
      bekleticiSonSoru: bekletici && isValidISO(c.bekleticiSonSoru) ? c.bekleticiSonSoru : '',
      yurtdisi: yurtdisi,
      yurtdisiUlke: yurtdisi ? clipText(c.yurtdisiUlke, LIMITS.MAX_YURTDISI_ULKE) : '',
      yurtdisiKonsolosluk: yurtdisi ? clipText(c.yurtdisiKonsolosluk, LIMITS.MAX_YURTDISI_KONSOLOSLUK) : '',
      yurtdisiBaslangic: yurtdisi && isValidISO(c.yurtdisiBaslangic) ? c.yurtdisiBaslangic : '',
      yurtdisiSonSoru: yurtdisi && isValidISO(c.yurtdisiSonSoru) ? c.yurtdisiSonSoru : '',
      rows: normalizedRows
    };
    return applyUsulRules(out);
  }

  function normalizeCases(list, prefix) {
    var arr = Array.isArray(list) ? list : [];
    if (arr.length > LIMITS.MAX_CASES) {
      throw new Error('En fazla ' + LIMITS.MAX_CASES + ' dosya destekleniyor.');
    }
    var p = cleanId(prefix) || 'c';
    var out = [];
    var seen = Object.create(null);
    var totalRows = 0;
    for (var i = 0; i < arr.length; i += 1) {
      var fallback = p + (i + 1);
      var c = normalizeCase(arr[i], fallback);
      var id = cleanId(c.id);
      if (!id || seen[id]) {
        var base = cleanId(fallback) || (p + (i + 1));
        var candidate = base;
        var n = 2;
        while (seen[candidate]) {
          candidate = base + '-' + n;
          n += 1;
        }
        id = candidate;
        c.id = id;
      }
      totalRows += c.rows.length;
      if (totalRows > LIMITS.MAX_TOTAL_ROWS) {
        throw new Error('Toplam dava satırı sayısı en fazla ' + LIMITS.MAX_TOTAL_ROWS + ' olabilir.');
      }
      seen[id] = true;
      out.push(c);
    }
    return out;
  }

  function hasPending(c) {
    var rows = c && Array.isArray(c.rows) ? c.rows : [];
    for (var i = 0; i < rows.length; i += 1) {
      var steps = rows[i] && rows[i].adimlar || [];
      for (var j = 0; j < steps.length; j += 1) {
        if (steps[j] && steps[j].d === 'bekliyor') return true;
      }
    }
    return false;
  }

  function caseStatus(c, todayIso, soonDays) {
    var today = todayIso || todayISO();
    var soon = typeof soonDays === 'number' ? soonDays : SOON_DAYS;
    if (!c) return 'uyari';
    if (c.yapildi && c.onInc) return 'yapildi';
    if (hasPending(c)) return 'devam';
    if (!c.onInc) return 'uyari';
    var d = diffDays(c.onInc, today);
    if (d < 0) return 'gecmis';
    if (d <= soon) return 'yaklasan';
    return 'planlandi';
  }

  function statusInfo(c, todayIso, soonDays) {
    var today = todayIso || todayISO();
    var status = caseStatus(c, today, soonDays);
    var meta = hasOwn(STATUS_META, status) ? STATUS_META[status] : STATUS_META.uyari;
    var days = c && isValidISO(c.onInc) ? diffDays(c.onInc, today) : null;
    var label = meta.label;
    if (status === 'yaklasan') {
      if (days === 0) label = 'Ön inceleme bugün';
      else label = 'Ön inceleme yaklaşıyor · ' + days + ' gün';
    } else if (status === 'gecmis') {
      label = 'Süre geçti · ' + Math.abs(days) + ' gün';
    } else if (status === 'planlandi') {
      label = 'Planlandı · ' + days + ' gün kaldı';
    } else if (status === 'yapildi') {
      label = 'Ön inceleme yapıldı';
    } else if (status === 'devam') {
      label = 'Teati devam';
    } else if (status === 'uyari') {
      label = 'Teati bitti – tarih girin';
    }
    return { status: status, meta: meta, days: days, label: label };
  }

  function pendingStepInfo(c) {
    var rows = c && Array.isArray(c.rows) ? c.rows : [];
    for (var i = 0; i < rows.length; i += 1) {
      var steps = rows[i] && rows[i].adimlar || [];
      for (var j = 0; j < steps.length; j += 1) {
        if (steps[j] && steps[j].d === 'bekliyor') {
          return { row: rows[i], rowIndex: i, stepIndex: j, step: steps[j], stepLabel: STEPS[j] };
        }
      }
    }
    return null;
  }

  function todayOnIncCases(cases, todayIso) {
    var today = todayIso || todayISO();
    return sortCases((cases || []).filter(function (c) {
      return c && c.onInc === today && !c.yapildi;
    }));
  }

  function criticalCases(cases, todayIso) {
    var today = todayIso || todayISO();
    return sortCases((cases || []).filter(function (c) {
      if (!c) return false;
      return caseStatus(c, today) === 'gecmis' || (c.onInc === today && !c.yapildi);
    }));
  }

  // Bekletici mesele: son sorma tarihinden sonraki ilk ayın 1'inden itibaren hatırlatılır.
  function isBekleticiDue(c, todayIso) {
    if (!c || !c.bekletici) return false;
    var today = isValidISO(todayIso) ? todayIso : todayISO();
    var last = c.bekleticiSonSoru;
    if (!isValidISO(last)) return true;
    return firstOfMonth(today) > last;
  }

  function yurtdisiNextDue(c) {
    if (!c || !c.yurtdisi) return '';
    var anchor = isValidISO(c.yurtdisiSonSoru) ? c.yurtdisiSonSoru : c.yurtdisiBaslangic;
    if (!isValidISO(anchor)) return '';
    return addMonths(anchor, YURTDISI_REMINDER_MONTHS);
  }

  // Yurtdışı tebligat: son sorma (yoksa başlangıç) tarihinden üç ay sonra hatırlatılır.
  function isYurtdisiDue(c, todayIso) {
    if (!c || !c.yurtdisi) return false;
    var today = isValidISO(todayIso) ? todayIso : todayISO();
    var next = yurtdisiNextDue(c);
    if (!next) return true;
    return today >= next;
  }

  function bekleticiReminderCases(cases, todayIso) {
    var today = isValidISO(todayIso) ? todayIso : todayISO();
    return sortCases((cases || []).filter(function (c) { return isBekleticiDue(c, today); }));
  }

  function yurtdisiReminderCases(cases, todayIso) {
    var today = isValidISO(todayIso) ? todayIso : todayISO();
    return sortCases((cases || []).filter(function (c) { return isYurtdisiDue(c, today); }));
  }

  function caseCounts(cases, todayIso) {
    var today = todayIso || todayISO();
    var counts = { all: 0 };
    STATUS_KEYS.forEach(function (k) { counts[k] = 0; });
    counts.bekletici = 0;
    counts.yurtdisi = 0;
    (cases || []).forEach(function (c) {
      counts.all += 1;
      counts[caseStatus(c, today)] += 1;
      if (c && c.bekletici) counts.bekletici += 1;
      if (c && c.yurtdisi) counts.yurtdisi += 1;
    });
    return counts;
  }

  function sortCases(cases) {
    return (cases || []).slice().sort(function (a, b) {
      var dy = (Number(a.yil) || 0) - (Number(b.yil) || 0);
      if (dy !== 0) return dy;
      var de = (Number(a.esas) || 0) - (Number(b.esas) || 0);
      if (de !== 0) return de;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  }

  function normSearch(value) {
    var s = String(value == null ? '' : value);
    s = s.toLocaleLowerCase('tr');
    s = s
      .replace(/ı/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u');
    return s.replace(/\s+/g, ' ').trim();
  }

  function matchDavaTuru(text) {
    var s = normSearch(text).replace(/[^a-z0-9]+/g, ' ').trim();
    if (!s) return 'diger';
    var has = function (needle) { return s.indexOf(needle) > -1; };
    var hasWord = function (word) { return (' ' + s + ' ').indexOf(' ' + word + ' ') > -1; };
    if (has('anlasmali') && has('bosanma')) return 'bosanma_anlasmali';
    if (has('bosanma')) return 'bosanma_cekismeli';
    if (has('mal rejimi') || has('katki payi') || has('katilma alacagi') || has('esya')) return 'mal_rejimi_esya';
    if (has('nafaka') || has('velayet') || has('istirak') || has('yoksulluk')) return 'nafaka_velayet';
    if (has('is davasi') || has('iscilik') || has('kidem') || has('ihbar tazminati') ||
        has('is kazasi') || has('is hukuku') || has('is mahkemesi') || has('isci alacagi') ||
        has('isci') || has('isveren') || has('ise iade') || hasWord('is')) return 'is_davasi';
    if (has('tuketici')) return 'tuketici';
    if (has('sulh')) return 'sulh_hukuk';
    if (has('icra')) return 'icra_hukuk';
    if (has('nufus')) return 'nufus_kayit';
    if (has('cekismesiz')) return 'cekismesiz_yargi';
    if (has('ticaret') || has('ticari')) return 'asliye_ticaret_genel';
    if (has('asliye hukuk') || hasWord('asliye')) return 'asliye_hukuk_genel';
    return 'diger';
  }

  function normalizeDavaTuru(value) {
    if (value != null) {
      var key = String(value);
      if (hasOwn(DAVA_TURLERI, key)) return key;
    }
    return matchDavaTuru(value);
  }

  function davaTuruInfo(value) {
    var key = normalizeDavaTuru(value);
    return hasOwn(DAVA_TURLERI, key) ? DAVA_TURLERI[key] : DAVA_TURLERI.diger;
  }

  function applyUsulRules(c) {
    if (!c || typeof c !== 'object') return c;
    var tur = normalizeDavaTuru(c.davaTuru);
    var info = davaTuruInfo(tur);
    var usul = c.usul === 'basit' || c.usul === 'yazili' ? c.usul : info.usul;
    c.davaTuru = tur;
    c.usul = usul;
    if (typeof c.adliTatil !== 'boolean') c.adliTatil = info.adliTatil;
    if (usul === 'basit' && Array.isArray(c.rows)) {
      c.rows.forEach(function (row) {
        if (!row || typeof row !== 'object') return;
        if (!Array.isArray(row.adimlar) || row.adimlar.length < 3) row.adimlar = normalizeSteps(row.adimlar);
        row.adimlar[1] = { t: '', d: 'yok' };
        row.adimlar[2] = { t: '', d: 'yok' };
      });
    }
    return c;
  }

  function searchText(c) {
    if (!c) return '';
    var parts = [
      String(c.yil) + '/' + String(c.esas),
      String(c.yil) + ' ' + String(c.esas),
      String(c.esas),
      c.davaci || '',
      c.davali || '',
      c.konu || '',
      c.bekleticiMahkeme || '',
      c.bekleticiEsas || '',
      c.yurtdisiUlke || '',
      c.yurtdisiKonsolosluk || ''
    ];
    (c.rows || []).forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      parts.push(r.tur || '', r.ad || '', r.davaci || '', r.davali || '');
    });
    return normSearch(parts.join(' '));
  }

  function filterCases(cases, view, query, todayIso) {
    var today = todayIso || todayISO();
    var q = normSearch(query || '').slice(0, LIMITS.MAX_QUERY_LENGTH);
    var v = view || 'all';
    return sortCases((cases || []).filter(function (c) {
      if (v === 'bekletici' && !c.bekletici) return false;
      if (v === 'yurtdisi' && !c.yurtdisi) return false;
      if (v !== 'all' && v !== 'bekletici' && v !== 'yurtdisi' && STATUS_KEYS.indexOf(v) > -1) {
        if (caseStatus(c, today) !== v) return false;
      }
      if (q && searchText(c).indexOf(q) === -1) return false;
      return true;
    }));
  }

  function partyRoles(c) {
    var rows = c && Array.isArray(c.rows) ? c.rows : [];
    var hasKarsi = rows.some(function (r) { return r && r.tur === 'Karşı dava'; });
    var hasBirlesen = rows.some(function (r) { return r && r.tur === 'Birleşen dava'; });
    return {
      hasKarsi: hasKarsi,
      hasBirlesen: hasBirlesen,
      davaci: hasKarsi ? 'Davacı-Karşı Davalı' : 'Davacı',
      davali: hasKarsi ? 'Davalı-Karşı Davacı' : 'Davalı',
      karsiDavaci: 'Karşı davacı (Davalı-Karşı Davacı)',
      karsiDavali: 'Karşı davalı (Davacı-Karşı Davalı)',
      birlesenDavaci: 'Davacı-Davalı',
      birlesenDavalı: 'Davalı-Davacı'
    };
  }

  function validateCase(c) {
    var errors = [];
    if (!c || typeof c !== 'object') return ['Dosya verisi geçersiz.'];
    var yil = Number(c.yil);
    var esas = Number(c.esas);
    if (!isFinite(yil) || Math.floor(yil) !== yil || yil < LIMITS.MIN_YEAR || yil > LIMITS.MAX_YEAR) {
      errors.push('Geçerli bir yıl girin (' + LIMITS.MIN_YEAR + '–' + LIMITS.MAX_YEAR + ').');
    }
    if (!isFinite(esas) || Math.floor(esas) !== esas || esas < 1) {
      errors.push('Geçerli bir esas numarası girin.');
    } else if (esas > LIMITS.MAX_ESAS) {
      errors.push('Esas numarası en fazla ' + LIMITS.MAX_ESAS + ' olabilir.');
    }
    if (!asString(c.davaci)) errors.push('Davacı adı gerekli.');
    if (!asString(c.davali)) errors.push('Davalı adı gerekli.');
    [
      ['Davacı adı', c.davaci],
      ['Davalı adı', c.davali],
      ['Konu', c.konu]
    ].forEach(function (pair) {
      if (asString(pair[1]).length > LIMITS.MAX_TEXT) {
        errors.push(pair[0] + ' en fazla ' + LIMITS.MAX_TEXT + ' karakter olabilir.');
      }
    });
    [
      ['Bekletici mesele mahkemesi', c.bekleticiMahkeme, LIMITS.MAX_BEKLETICI_MAHKEME],
      ['Bekletici mesele esas no', c.bekleticiEsas, LIMITS.MAX_BEKLETICI_ESAS],
      ['Yurtdışı tebligat ülkesi', c.yurtdisiUlke, LIMITS.MAX_YURTDISI_ULKE],
      ['Yurtdışı tebligat konsolosluğu', c.yurtdisiKonsolosluk, LIMITS.MAX_YURTDISI_KONSOLOSLUK]
    ].forEach(function (t) {
      if (asString(t[1]).length > t[2]) errors.push(t[0] + ' en fazla ' + t[2] + ' karakter olabilir.');
    });
    if (c.bekletici && !asString(c.bekleticiMahkeme)) errors.push('Bekletici mesele için mahkeme adı gerekli.');
    if (c.bekletici && !asString(c.bekleticiEsas)) errors.push('Bekletici mesele için esas numarası gerekli.');
    if (c.yurtdisi && !asString(c.yurtdisiUlke)) errors.push('Yurtdışı tebligat için ülke gerekli.');
    if (c.yurtdisi && !asString(c.yurtdisiKonsolosluk)) errors.push('Yurtdışı tebligat için konsolosluk gerekli.');
    if (c.bekleticiSonSoru && !isValidISO(c.bekleticiSonSoru)) errors.push('Bekletici mesele son sorma tarihi geçersiz.');
    if (c.yurtdisiBaslangic && !isValidISO(c.yurtdisiBaslangic)) errors.push('Yurtdışı tebligat başlangıç tarihi geçersiz.');
    if (c.yurtdisiSonSoru && !isValidISO(c.yurtdisiSonSoru)) errors.push('Yurtdışı tebligat son sorma tarihi geçersiz.');
    if (c.onInc && !isValidISO(c.onInc)) errors.push('Ön inceleme tarihi geçersiz.');
    if (c.yapildi && !c.onInc) errors.push('“Ön inceleme yapıldı” için ön inceleme tarihi girin.');
    if (c.davaTuru != null && !hasOwn(DAVA_TURLERI, String(c.davaTuru))) errors.push('Dava türü geçersiz.');
    if (c.usul != null && c.usul !== 'yazili' && c.usul !== 'basit') errors.push('Yargılama usulü geçersiz.');
    if (c.adliTatil != null && typeof c.adliTatil !== 'boolean') errors.push('Adli tatil alanı geçersiz.');
    var rows = Array.isArray(c.rows) ? c.rows : [];
    if (!rows.length) {
      errors.push('En az bir dava satırı olmalı.');
      return errors;
    }
    if (rows.length > LIMITS.MAX_ROWS_PER_CASE) {
      errors.push('Bir dosyada en fazla ' + LIMITS.MAX_ROWS_PER_CASE + ' dava satırı olabilir.');
      return errors;
    }
    var first = rows[0];
    if (!first || typeof first !== 'object') {
      errors.push('İlk dava satırı geçersiz.');
      return errors;
    }
    if (first.tur !== 'Asıl dava') errors.push('İlk dava satırı “Asıl dava” olmalı.');
    var karsiCount = 0;
    var birlesenAdSet = Object.create(null);
    rows.forEach(function (r, i) {
      if (!r || typeof r !== 'object') {
        errors.push('Dava satırı geçersiz.');
        return;
      }
      var tur = r.tur || 'Asıl dava';
      [
        ['Birleşen dava adı', r.ad],
        ['Satır davacı adı', r.davaci],
        ['Satır davalı adı', r.davali]
      ].forEach(function (pair) {
        if (asString(pair[1]).length > LIMITS.MAX_TEXT) {
          errors.push(tur + ' – ' + pair[0] + ' en fazla ' + LIMITS.MAX_TEXT + ' karakter olabilir.');
        }
      });
      if (tur === 'Karşı dava') {
        karsiCount += 1;
        if (karsiCount > 1) errors.push('Birden fazla karşı dava satırı olamaz.');
      }
      if (tur === 'Birleşen dava') {
        var ad = asString(r.ad);
        if (!ad) errors.push('Birleşen dava için esas numarası girin.');
        else if (birlesenAdSet[ad]) errors.push('“' + ad + '” birleşen davası birden fazla kez eklenmiş.');
        birlesenAdSet[ad] = true;
      }
      var steps = Array.isArray(r.adimlar) ? r.adimlar : [];
      var stopped = false;
      for (var j = 0; j < 3; j += 1) {
        var st = steps[j] || {};
        var d = st.d;
        if (d !== 'bekliyor' && d !== 'tamam' && d !== 'yok') {
          errors.push(tur + ' – ' + STEPS[j] + ': durum geçersiz.');
          continue;
        }
        if (stopped && d !== 'yok') {
          errors.push(tur + ' – ' + STEPS[j] + ': önceki adım “Yok” ise bu adım da “Yok” olmalı.');
        }
        if (c.usul === 'basit' && j > 0 && d !== 'yok') {
          errors.push(tur + ' – ' + STEPS[j] + ': basit yargılamada bu adım uygulanmaz.');
        }
        if (d === 'yok') stopped = true;
        if (st.t && !isValidISO(st.t)) {
          errors.push(tur + ' – ' + STEPS[j] + ': tebliğ tarihi geçersiz.');
        }
        if (d === 'tamam' && !isValidISO(st.t)) {
          errors.push(tur + ' – ' + STEPS[j] + ': tamamlandı için tebliğ tarihi gerekli.');
        }
        if (d === 'yok' && st.t) {
          errors.push(tur + ' – ' + STEPS[j] + ': “Yok” seçili adımda tarih olmamalı.');
        }
      }
    });
    return errors;
  }

  var api = {
    STEPS: STEPS,
    STEP_DEFS: STEP_DEFS,
    SOON_DAYS: SOON_DAYS,
    RESPONSE_DAYS: RESPONSE_DAYS,
    YURTDISI_REMINDER_MONTHS: YURTDISI_REMINDER_MONTHS,
    HMK_BEKLETICI_TEXT: HMK_BEKLETICI_TEXT,
    HMK_BEKLETICI_SUMMARY: HMK_BEKLETICI_SUMMARY,
    LIMITS: LIMITS,
    STATUS_META: STATUS_META,
    STATUS_KEYS: STATUS_KEYS,
    USUL_LABELS: USUL_LABELS,
    DAVA_TURLERI: DAVA_TURLERI,
    AY: AY,
    GUN: GUN,
    pad2: pad2,
    hasOwn: hasOwn,
    parseISO: parseISO,
    dateToISO: dateToISO,
    todayISO: todayISO,
    isValidISO: isValidISO,
    addDays: addDays,
    addMonths: addMonths,
    firstOfMonth: firstOfMonth,
    diffDays: diffDays,
    formatDate: formatDate,
    formatDateLong: formatDateLong,
    monthName: monthName,
    yearOf: yearOf,
    monthOf: monthOf,
    isHoliday: isHoliday,
    isBusinessDay: isBusinessDay,
    isAdliTatil: isAdliTatil,
    isHalfHoliday: isHalfHoliday,
    nextBusinessDay: nextBusinessDay,
    addLegalDays: addLegalDays,
    legalOptions: legalOptions,
    dueDate: dueDate,
    isStepLate: isStepLate,
    normalizeStepStatus: normalizeStepStatus,
    blankSteps: blankSteps,
    normalizeSteps: normalizeSteps,
    normalizeRowType: normalizeRowType,
    blankRow: blankRow,
    cleanId: cleanId,
    newId: newId,
    normalizeCase: normalizeCase,
    normalizeCases: normalizeCases,
    hasPending: hasPending,
    pendingStepInfo: pendingStepInfo,
    caseStatus: caseStatus,
    statusInfo: statusInfo,
    todayOnIncCases: todayOnIncCases,
    criticalCases: criticalCases,
    isBekleticiDue: isBekleticiDue,
    yurtdisiNextDue: yurtdisiNextDue,
    isYurtdisiDue: isYurtdisiDue,
    bekleticiReminderCases: bekleticiReminderCases,
    yurtdisiReminderCases: yurtdisiReminderCases,
    caseCounts: caseCounts,
    sortCases: sortCases,
    normSearch: normSearch,
    matchDavaTuru: matchDavaTuru,
    normalizeDavaTuru: normalizeDavaTuru,
    davaTuruInfo: davaTuruInfo,
    applyUsulRules: applyUsulRules,
    searchText: searchText,
    filterCases: filterCases,
    partyRoles: partyRoles,
    validateCase: validateCase
  };

  global.TeatiCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
