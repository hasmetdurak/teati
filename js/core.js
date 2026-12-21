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

  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseISO(value) {
    if (typeof value !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!m) return null;
    var y = Number(m[1]);
    var mo = Number(m[2]);
    var d = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1) return null;
    var days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (d > days) return null;
    return new Date(y, mo - 1, d);
  }

  function dateToISO(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function todayISO(now) {
    var d = now instanceof Date ? now : (now ? new Date(now) : new Date());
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
  (function buildHolidays() {
    Object.keys(RELIGIOUS_HOLIDAYS).forEach(function (yili) {
      RELIGIOUS_HOLIDAYS[yili].forEach(function (range) {
        var start = range[0];
        var end = range[1];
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
  function addLegalDays(iso, days) {
    if (!isValidISO(iso)) return '';
    var target = addDays(iso, typeof days === 'number' ? days : RESPONSE_DAYS);
    return nextBusinessDay(target);
  }

  function dueDate(step) {
    if (!step || !isValidISO(step.t)) return '';
    return addLegalDays(step.t, RESPONSE_DAYS);
  }

  function isStepLate(step, todayIso) {
    if (!step || step.d !== 'bekliyor' || !isValidISO(step.t)) return false;
    return dueDate(step) < (todayIso || todayISO());
  }

  function normalizeStepStatus(value) {
    if (value == null) return '';
    var s = String(value).trim().toLocaleLowerCase('tr');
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
    var s = String(value == null ? '' : value).trim().toLocaleLowerCase('tr');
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

  function newId(prefix) {
    return (prefix || 'c') + Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36);
  }

  function asString(v) {
    return v == null ? '' : String(v).trim();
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
      ad: asString(row.ad),
      davaci: asString(row.davaci),
      davali: asString(row.davali),
      adimlar: normalizeSteps(row.adimlar)
    };
  }

  function normalizeCase(c, fallbackId) {
    if (!c || typeof c !== 'object') c = {};
    var onInc = isValidISO(c.onInc) ? c.onInc : '';
    var rows = Array.isArray(c.rows) ? c.rows.filter(function (r) { return r && typeof r === 'object'; }) : [];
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
    return {
      id: asString(c.id) || fallbackId || newId(),
      yil: yil,
      esas: esas,
      davaci: asString(c.davaci),
      davali: asString(c.davali),
      konu: asString(c.konu),
      onInc: onInc,
      yapildi: !!c.yapildi && !!onInc,
      rows: normalizedRows
    };
  }

  function hasPending(c) {
    var rows = c && Array.isArray(c.rows) ? c.rows : [];
    for (var i = 0; i < rows.length; i += 1) {
      var steps = rows[i].adimlar || [];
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
    var meta = STATUS_META[status];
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
      var steps = rows[i].adimlar || [];
      for (var j = 0; j < steps.length; j += 1) {
        if (steps[j] && steps[j].d === 'bekliyor') {
          return { row: rows[i], rowIndex: i, stepIndex: j, step: steps[j], stepLabel: STEPS[j] };
        }
      }
    }
    return null;
  }

  function caseCounts(cases, todayIso) {
    var today = todayIso || todayISO();
    var counts = { all: 0 };
    STATUS_KEYS.forEach(function (k) { counts[k] = 0; });
    (cases || []).forEach(function (c) {
      counts.all += 1;
      counts[caseStatus(c, today)] += 1;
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

  function searchText(c) {
    if (!c) return '';
    var parts = [
      String(c.yil) + '/' + String(c.esas),
      String(c.yil) + ' ' + String(c.esas),
      String(c.esas),
      c.davaci || '',
      c.davali || '',
      c.konu || ''
    ];
    (c.rows || []).forEach(function (r) {
      parts.push(r.tur || '', r.ad || '', r.davaci || '', r.davali || '');
    });
    return normSearch(parts.join(' '));
  }

  function filterCases(cases, view, query, todayIso) {
    var today = todayIso || todayISO();
    var q = normSearch(query || '');
    var v = view || 'all';
    return sortCases((cases || []).filter(function (c) {
      if (v !== 'all' && STATUS_KEYS.indexOf(v) > -1) {
        if (caseStatus(c, today) !== v) return false;
      }
      if (q && searchText(c).indexOf(q) === -1) return false;
      return true;
    }));
  }

  function partyRoles(c) {
    var rows = c && Array.isArray(c.rows) ? c.rows : [];
    var hasKarsi = rows.some(function (r) { return r.tur === 'Karşı dava'; });
    var hasBirlesen = rows.some(function (r) { return r.tur === 'Birleşen dava'; });
    return {
      hasKarsi: hasKarsi,
      hasBirlesen: hasBirlesen,
      davaci: hasKarsi ? 'Davacı-Karşı Davalı' : 'Davacı',
      davali: hasKarsi ? 'Davalı-Karşı Davacı' : 'Davalı',
      karsiDavaci: 'Karşı davacı (Davalı-Karşı Davacı)',
      karsiDavalı: 'Karşı davalı (Davacı-Karşı Davalı)',
      birlesenDavaci: 'Davacı-Davalı',
      birlesenDavalı: 'Davalı-Davacı'
    };
  }

  function validateCase(c) {
    var errors = [];
    if (!c || typeof c !== 'object') return ['Dosya verisi geçersiz.'];
    var yil = Number(c.yil);
    var esas = Number(c.esas);
    if (!isFinite(yil) || Math.floor(yil) !== yil || yil < 1900 || yil > 2200) {
      errors.push('Geçerli bir yıl girin.');
    }
    if (!isFinite(esas) || Math.floor(esas) !== esas || esas < 1) {
      errors.push('Geçerli bir esas numarası girin.');
    }
    if (!asString(c.davaci)) errors.push('Davacı adı gerekli.');
    if (!asString(c.davali)) errors.push('Davalı adı gerekli.');
    if (c.onInc && !isValidISO(c.onInc)) errors.push('Ön inceleme tarihi geçersiz.');
    if (c.yapildi && !c.onInc) errors.push('“Ön inceleme yapıldı” için ön inceleme tarihi girin.');
    var rows = Array.isArray(c.rows) ? c.rows : [];
    if (!rows.length) {
      errors.push('En az bir dava satırı olmalı.');
      return errors;
    }
    if (rows[0].tur !== 'Asıl dava') errors.push('İlk dava satırı “Asıl dava” olmalı.');
    var karsiCount = 0;
    var birlesenAdSet = {};
    rows.forEach(function (r, i) {
      var tur = r.tur || 'Asıl dava';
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
    STATUS_META: STATUS_META,
    STATUS_KEYS: STATUS_KEYS,
    AY: AY,
    GUN: GUN,
    pad2: pad2,
    parseISO: parseISO,
    dateToISO: dateToISO,
    todayISO: todayISO,
    isValidISO: isValidISO,
    addDays: addDays,
    diffDays: diffDays,
    formatDate: formatDate,
    formatDateLong: formatDateLong,
    monthName: monthName,
    yearOf: yearOf,
    monthOf: monthOf,
    isHoliday: isHoliday,
    isBusinessDay: isBusinessDay,
    nextBusinessDay: nextBusinessDay,
    addLegalDays: addLegalDays,
    dueDate: dueDate,
    isStepLate: isStepLate,
    normalizeStepStatus: normalizeStepStatus,
    blankSteps: blankSteps,
    normalizeSteps: normalizeSteps,
    normalizeRowType: normalizeRowType,
    blankRow: blankRow,
    newId: newId,
    normalizeCase: normalizeCase,
    hasPending: hasPending,
    pendingStepInfo: pendingStepInfo,
    caseStatus: caseStatus,
    statusInfo: statusInfo,
    caseCounts: caseCounts,
    sortCases: sortCases,
    normSearch: normSearch,
    searchText: searchText,
    filterCases: filterCases,
    partyRoles: partyRoles,
    validateCase: validateCase
  };

  global.TeatiCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
