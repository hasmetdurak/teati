(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  if (!Core && typeof require === 'function') Core = require('./core.js');

  var HEADER_ALIASES = {
    year: ['yil', 'dosyayili', 'yili', 'yil'],
    esas: ['esasno', 'esas', 'dosyano', 'dosyanumarasi', 'esasnumarasi', 'dosyaesasno', 'esasnosu'],
    davaci: ['davaci', 'davacilar', 'davaciadi', 'davacilaradi', 'davacisi'],
    davali: ['davali', 'davalilar', 'davaliadi', 'davalilaradi', 'davalisi'],
    konu: ['konu', 'davakonusu', 'davakonu'],
    cevapDurum: ['cevapdurumu', 'cevapdurum', 'cevapdilekcesidurumu', 'cevapdilekcesidurum'],
    cevapTarih: [
      'cevap', 'cevaptarihi', 'cevaptebligi', 'cevaptebligtarihi',
      'cevapdilekcesi', 'cevapdilekcesitebligi', 'cevapdilekcesitebligtarihi',
      'cevapdilekcesiteblig', 'cevapteblig'
    ],
    cevabaDurum: ['cevabacevapdurumu', 'cevabacevapdurum', 'cevabacevapdilekcesidurumu'],
    cevabaTarih: [
      'cevabacevap', 'cevabacevaptarihi', 'cevabacevaptebligi', 'cevabacevaptebligtarihi',
      'cevabacevapdilekcesi', 'cevabacevapdilekcesitebligi', 'cevabacevapdilekcesitebligtarihi',
      'cevabacevapteblig', 'cevabacevapdilekcesiteblig'
    ],
    ikinciDurum: ['ikincicevapdurumu', 'ikincicevapdurum', 'ikincicevapdilekcesidurumu'],
    ikinciTarih: [
      'ikincicevap', 'ikincicevaptarihi', 'ikincicevaptebligi', 'ikincicevaptebligtarihi',
      'ikincicevapdilekcesi', 'ikincicevapdilekcesitebligi', 'ikincicevapdilekcesitebligtarihi',
      'ikincicevapteblig', 'ikincicevapdilekcesiteblig'
    ],
    onInc: ['oninceleme', 'onincelemetarihi'],
    yapildi: ['yapildi', 'yapildimi', 'onincelemeyapildi', 'onincelemeyapildimi', 'tamamlandi'],
    davaTuru: ['davaturu', 'tur', 'dosyaturu', 'davatur'],
    anaEsas: ['anaesas', 'anaesasno', 'anaesasnumarasi', 'bagliesas', 'bagliesasno', 'ilgiliesas', 'ilgiliesasno', 'ustesas', 'ustesasno', 'anadosya', 'anadosyano'],
    birlesenDavaci: ['birlesendavaci', 'birlesendavacisi', 'birlesendavacilar'],
    birlesenDavali: ['birlesendavali', 'birlesendavalisi', 'birlesendavalilar']
  };

  var HEADER_MAP = {};
  Object.keys(HEADER_ALIASES).forEach(function (canonical) {
    HEADER_ALIASES[canonical].forEach(function (alias) {
      if (!HEADER_MAP[alias]) HEADER_MAP[alias] = canonical;
    });
  });

  var HEADER_LABELS = {
    year: 'Yıl',
    esas: 'Esas No',
    davaci: 'Davacı',
    davali: 'Davalı',
    konu: 'Konu',
    cevapDurum: 'Cevap Durumu',
    cevapTarih: 'Cevap Tebliğ',
    cevabaDurum: 'Cevaba Cevap Durumu',
    cevabaTarih: 'Cevaba Cevap Tebliğ',
    ikinciDurum: 'İkinci Cevap Durumu',
    ikinciTarih: 'İkinci Cevap Tebliğ',
    onInc: 'Ön İnceleme',
    yapildi: 'Yapıldı',
    davaTuru: 'Dava Türü',
    anaEsas: 'Ana Esas',
    birlesenDavaci: 'Birleşen Davacı',
    birlesenDavali: 'Birleşen Davalı'
  };

  var EXPORT_HEADERS = [
    'Yıl', 'Esas No', 'Davacı', 'Davalı', 'Konu',
    'Cevap Durumu', 'Cevap Tebliğ',
    'Cevaba Cevap Durumu', 'Cevaba Cevap Tebliğ',
    'İkinci Cevap Durumu', 'İkinci Cevap Tebliğ',
    'Ön İnceleme', 'Yapıldı', 'Dava Türü', 'Ana Esas',
    'Birleşen Davacı', 'Birleşen Davalı'
  ];

  function normKey(value) {
    return String(value == null ? '' : value)
      .toLocaleLowerCase('tr')
      .replace(/ı/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u')
      .replace(/[^a-z0-9]/g, '');
  }

  function mapHeaders(row) {
    var map = {};
    (row || []).forEach(function (cell, idx) {
      var key = normKey(cell);
      if (!key) return;
      var canonical = HEADER_MAP[key];
      if (canonical && map[canonical] == null) map[canonical] = idx;
    });
    return map;
  }

  function detectDelimiter(text) {
    var lines = String(text || '').replace(/^\ufeff/, '').split(/\r?\n/).filter(function (l) { return l.trim() !== ''; }).slice(0, 6);
    var sample = lines.join('\n');
    if (sample.indexOf('\t') > -1) return '\t';
    var semi = (sample.match(/;/g) || []).length;
    var comma = (sample.match(/,/g) || []).length;
    if (semi > 0 && semi >= comma) return ';';
    return ',';
  }

  function parseDelimited(text, delimiter) {
    var src = String(text == null ? '' : text).replace(/^\ufeff/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (!src.trim()) return [];
    var delim = delimiter || detectDelimiter(src);
    var rows = [];
    var row = [];
    var field = '';
    var inQuotes = false;
    for (var i = 0; i < src.length; i += 1) {
      var ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"' && field === '') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(field.trim());
        field = '';
      } else if (ch === '\n') {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }
    if (field !== '' || row.length) {
      row.push(field.trim());
      rows.push(row);
    }
    return rows.filter(function (r) {
      return r.some(function (c) { return c !== ''; });
    });
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseDateLoose(value) {
    if (value == null) return '';
    if (value instanceof Date) {
      if (isNaN(value.getTime())) return '';
      return value.getFullYear() + '-' + pad2(value.getMonth() + 1) + '-' + pad2(value.getDate());
    }
    if (typeof value === 'number') {
      if (!isFinite(value)) return '';
      if (value > 1 && value < 80000) {
        var d = new Date(Date.UTC(1899, 11, 30) + Math.round(value * 86400000));
        return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate());
      }
      return '';
    }
    if (typeof value !== 'string') return '';
    var s = value.trim();
    if (!s) return '';
    var y, mo, day, m;
    if ((m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T\s].*)?$/.exec(s))) {
      y = Number(m[1]); mo = Number(m[2]); day = Number(m[3]);
    } else if ((m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/.exec(s))) {
      day = Number(m[1]); mo = Number(m[2]); y = Number(m[3]);
    } else if ((m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2})$/.exec(s))) {
      day = Number(m[1]); mo = Number(m[2]); y = 2000 + Number(m[3]);
    } else if ((m = /^(\d{4})(\d{2})(\d{2})$/.exec(s))) {
      y = Number(m[1]); mo = Number(m[2]); day = Number(m[3]);
    } else {
      return '';
    }
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || day < 1) return '';
    var maxDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    if (day > maxDay) return '';
    return y + '-' + pad2(mo) + '-' + pad2(day);
  }

  function parseBool(value) {
    if (value == null) return false;
    if (typeof value === 'boolean') return value;
    if (value instanceof Date) return !isNaN(value.getTime());
    if (typeof value === 'number') return value !== 0;
    var s = String(value).trim().toLocaleLowerCase('tr');
    if (!s) return false;
    if (['evet', 'e', 'true', '1', 'x', 'var', 'yapildi', 'yapıldı', 'tamam', 'tamamlandi', 'tamamlandı', 'yes'].indexOf(s) > -1) return true;
    if (['hayir', 'hayır', 'h', 'false', '0', '', 'yok', 'no', '-'].indexOf(s) > -1) return false;
    return null;
  }

  function isBlank(value) {
    return value == null || (typeof value === 'string' && value.trim() === '');
  }

  function toText(value) {
    if (value == null) return '';
    if (value instanceof Date) return parseDateLoose(value);
    return String(value).trim();
  }

  function parseRef(value) {
    if (value == null) return null;
    var s = String(value).trim();
    if (!s) return null;
    var m = /^(\d{4})\s*[\/\-\s]\s*(\d+)$/.exec(s);
    if (!m) return null;
    var yil = Number(m[1]);
    var esas = Number(m[2]);
    if (!isFinite(yil) || !isFinite(esas) || esas <= 0 || yil < 1900 || yil > 2200) return null;
    return { yil: yil, esas: esas, key: yil + '/' + esas };
  }

  function parseYear(value) {
    if (value == null) return null;
    var s = String(value).trim();
    if (!/^\d{4}$/.test(s)) return null;
    var n = Number(s);
    return n >= 1900 && n <= 2200 ? n : null;
  }

  function parsePositiveInt(value) {
    if (value == null) return null;
    if (typeof value === 'number') {
      return isFinite(value) && value > 0 && Math.floor(value) === value ? value : null;
    }
    var s = String(value).trim();
    if (!/^\d+$/.test(s)) return null;
    var n = Number(s);
    return n > 0 ? n : null;
  }

  function field(row, map, key) {
    var idx = map[key];
    return idx == null ? undefined : row[idx];
  }

  var STEP_COLUMNS = [
    { status: 'cevapDurum', date: 'cevapTarih', label: 'Cevap dilekçesi' },
    { status: 'cevabaDurum', date: 'cevabaTarih', label: 'Cevaba cevap' },
    { status: 'ikinciDurum', date: 'ikinciTarih', label: 'İkinci cevap' }
  ];

  function parseStepsFromRow(row, map, rowNumber, errors) {
    var steps = [];
    var statuses = [];
    for (var i = 0; i < 3; i += 1) {
      var col = STEP_COLUMNS[i];
      var rawStatus = field(row, map, col.status);
      var rawDate = field(row, map, col.date);
      var statusText = isBlank(rawStatus) ? '' : String(rawStatus).trim();
      var date = parseDateLoose(rawDate);
      if (!isBlank(rawDate) && !date) {
        errors.push('Satır ' + rowNumber + ': ' + col.label + ' tebliğ tarihi okunamadı (“' + toText(rawDate) + '”).');
      }
      var st = '';
      if (statusText) {
        st = Core.normalizeStepStatus(statusText);
        if (!st) {
          errors.push('Satır ' + rowNumber + ': ' + col.label + ' durumu geçersiz (“' + statusText + '”). Bekliyor / Tamamlandı / Yok yazın.');
        }
      }
      if (!st) {
        if (date) st = 'tamam';
        else if (!statusText) st = 'yok';
        else st = 'bekliyor';
      }
      if (st === 'tamam' && !date) {
        errors.push('Satır ' + rowNumber + ': ' + col.label + ' “Tamamlandı” için tebliğ tarihi gerekli.');
      } else if (st === 'tamam' && statusText && Core.normalizeStepStatus(statusText) !== 'tamam') {
        // durum çelişkisi: tarih var, durum 'bekliyor' ise tarih korunur
      }
      statuses.push(st);
      if (st === 'yok') steps.push({ t: '', d: 'yok' });
      else if (st === 'tamam') steps.push({ t: date || '', d: 'tamam' });
      else steps.push({ t: date || '', d: 'bekliyor' });
    }
    var stopped = false;
    for (var j = 0; j < 3; j += 1) {
      if (stopped && steps[j].d !== 'yok') {
        errors.push('Satır ' + rowNumber + ': ' + STEP_COLUMNS[j].label + ' adımı “Yok” olamaz; önceki adım “Yok” ise sonrakiler de “Yok” olmalı.');
      }
      if (steps[j].d === 'yok') stopped = true;
    }
    return steps;
  }

  function dedupe(arr) {
    var out = [];
    arr.forEach(function (item) {
      if (item && out.indexOf(item) === -1) out.push(item);
    });
    return out;
  }

  function parseMainEntry(row, map, rowNumber, preErrors) {
    var errors = (preErrors || []).slice();
    var yilRaw = field(row, map, 'year');
    var esasRaw = field(row, map, 'esas');
    var ref = parseRef(esasRaw);
    var yil = null;
    var esas = null;
    if (ref) {
      yil = ref.yil;
      esas = ref.esas;
    }
    if (!isBlank(yilRaw)) {
      var yn = parseYear(yilRaw);
      if (yn == null) {
        errors.push('Satır ' + rowNumber + ': Yıl okunamadı (“' + toText(yilRaw) + '”).');
      } else if (ref && yn !== ref.yil) {
        errors.push('Satır ' + rowNumber + ': Yıl (' + yn + ') ile esas no içindeki yıl (' + ref.yil + ') farklı.');
      } else {
        yil = yn;
      }
    }
    if (esas == null && !isBlank(esasRaw)) {
      var en = parsePositiveInt(esasRaw);
      if (en == null) {
        errors.push('Satır ' + rowNumber + ': Esas no okunamadı (“' + toText(esasRaw) + '”).');
      } else {
        esas = en;
      }
    }
    var davaci = toText(field(row, map, 'davaci'));
    var davali = toText(field(row, map, 'davali'));
    var konu = toText(field(row, map, 'konu'));
    var onIncRaw = field(row, map, 'onInc');
    var onInc = parseDateLoose(onIncRaw);
    if (!isBlank(onIncRaw) && !onInc) {
      errors.push('Satır ' + rowNumber + ': Ön inceleme tarihi okunamadı (“' + toText(onIncRaw) + '”).');
    }
    var yapRaw = field(row, map, 'yapildi');
    var yap = parseBool(yapRaw);
    if (yap === null) {
      errors.push('Satır ' + rowNumber + ': “Yapıldı” alanı anlaşılamadı (“' + toText(yapRaw) + '”). Evet veya hayır yazın.');
      yap = false;
    }
    var steps = parseStepsFromRow(row, map, rowNumber, errors);
    var tempCase = {
      yil: yil == null ? 0 : yil,
      esas: esas == null ? 0 : esas,
      davaci: davaci,
      davali: davali,
      konu: konu,
      onInc: onInc,
      yapildi: !!yap && !!onInc,
      rows: [{
        tur: 'Asıl dava',
        ad: '',
        davaci: '',
        davali: '',
        adimlar: steps
      }]
    };
    Core.validateCase(tempCase).forEach(function (msg) {
      errors.push('Satır ' + rowNumber + ': ' + msg);
    });
    if (yap && !onInc && !onIncRaw) {
      errors.push('Satır ' + rowNumber + ': “Yapıldı” için ön inceleme tarihi gerekli.');
    }
    errors = dedupe(errors);
    var valid = errors.length === 0 && yil != null && esas != null;
    return {
      kind: 'main',
      rowNumber: rowNumber,
      valid: valid,
      errors: errors,
      ref: valid ? yil + '/' + esas : '',
      yil: yil,
      esas: esas,
      davaci: davaci,
      davali: davali,
      konu: konu,
      onInc: onInc,
      yapildi: !!yap && !!onInc,
      steps: steps
    };
  }

  function parseKarsiEntry(row, map, rowNumber) {
    var errors = [];
    var parentRef = parseRef(field(row, map, 'anaEsas'));
    if (!parentRef) {
      errors.push('Satır ' + rowNumber + ': Karşı dava için “Ana Esas” gerekli (örn. 2026/5).');
    }
    var steps = parseStepsFromRow(row, map, rowNumber, errors);
    errors = dedupe(errors);
    return {
      kind: 'karsi',
      rowNumber: rowNumber,
      valid: errors.length === 0 && !!parentRef,
      errors: errors,
      parentRef: parentRef ? parentRef.key : '',
      steps: steps
    };
  }

  function parseBirlesenEntry(row, map, rowNumber) {
    var errors = [];
    var parentRef = parseRef(field(row, map, 'anaEsas'));
    if (!parentRef) {
      errors.push('Satır ' + rowNumber + ': Birleşen dava için “Ana Esas” gerekli (örn. 2026/5).');
    }
    var esasRaw = field(row, map, 'esas');
    var yilRaw = field(row, map, 'year');
    var joined = parseRef(esasRaw);
    if (!joined) {
      var yn = parseYear(yilRaw);
      var en = parsePositiveInt(esasRaw);
      if (yn != null && en != null) joined = { yil: yn, esas: en, key: yn + '/' + en };
    }
    if (!joined) {
      errors.push('Satır ' + rowNumber + ': Birleşen dava için esas no girin (örn. 2026/220).');
    }
    var davaci = toText(field(row, map, 'birlesenDavaci')) || toText(field(row, map, 'davaci'));
    var davali = toText(field(row, map, 'birlesenDavali')) || toText(field(row, map, 'davali'));
    var steps = parseStepsFromRow(row, map, rowNumber, errors);
    errors = dedupe(errors);
    return {
      kind: 'birlesen',
      rowNumber: rowNumber,
      valid: errors.length === 0 && !!parentRef && !!joined,
      errors: errors,
      parentRef: parentRef ? parentRef.key : '',
      ad: joined ? joined.key : toText(esasRaw),
      davaci: davaci,
      davali: davali,
      steps: steps
    };
  }

  function parseTable(matrix) {
    var rows = Array.isArray(matrix) ? matrix : [];
    var best = { idx: -1, map: null, score: 0 };
    var limit = Math.min(rows.length, 12);
    for (var i = 0; i < limit; i += 1) {
      var r = rows[i] || [];
      var map = mapHeaders(r);
      var score = Object.keys(map).length;
      if (score > best.score) best = { idx: i, map: map, score: score };
    }
    var hasKey = best.map && (best.map.esas != null || best.map.anaEsas != null);
    if (best.idx === -1 || best.score < 2 || !hasKey) {
      return {
        headerIndex: -1,
        headerMap: {},
        columns: [],
        entries: [],
        errors: ['Başlık satırı tanınamadı. İlk satırda “Esas No”, “Davacı”, “Davalı” gibi sütun başlıkları olmalı. Örnek şablonu indirip kullanabilirsiniz.']
      };
    }
    var hRow = rows[best.idx] || [];
    var columns = [];
    hRow.forEach(function (cell, idx) {
      var key = normKey(cell);
      var canonical = HEADER_MAP[key];
      if (canonical && best.map[canonical] === idx) {
        columns.push({ index: idx, canonical: canonical, label: String(cell).trim() });
      }
    });
    var entries = [];
    for (var rIdx = best.idx + 1; rIdx < rows.length; rIdx += 1) {
      var row = rows[rIdx] || [];
      var blank = row.every(function (c) { return isBlank(c); });
      if (blank) continue;
      var rowNumber = rIdx + 1;
      // Yinelenen başlık satırını atla
      var maybeHeader = mapHeaders(row);
      if (Object.keys(maybeHeader).length >= 3) continue;
      var turText = toText(field(row, best.map, 'davaTuru'));
      var turLower = turText.toLocaleLowerCase('tr');
      var kind = 'main';
      var preErrors = [];
      if (turText) {
        if (turLower.indexOf('karşı') > -1 || turLower.indexOf('karsi') > -1) {
          kind = 'karsi';
        } else if (turLower.indexOf('birleşen') > -1 || turLower.indexOf('birlesen') > -1) {
          kind = 'birlesen';
        } else if (turLower.indexOf('asıl') === -1 && turLower.indexOf('asil') === -1) {
          preErrors.push('Satır ' + rowNumber + ': Dava türü anlaşılamadı (“' + turText + '”). Asıl / Karşı / Birleşen yazın.');
        }
      }
      if (kind === 'karsi') entries.push(parseKarsiEntry(row, best.map, rowNumber));
      else if (kind === 'birlesen') entries.push(parseBirlesenEntry(row, best.map, rowNumber));
      else entries.push(parseMainEntry(row, best.map, rowNumber, preErrors));
    }
    if (!entries.length) {
      return {
        headerIndex: best.idx,
        headerMap: best.map,
        columns: columns,
        entries: [],
        errors: ['Başlık satırı bulundu ancak altında veri satırı yok.']
      };
    }
    return {
      headerIndex: best.idx,
      headerMap: best.map,
      columns: columns,
      entries: entries,
      errors: []
    };
  }

  function summarizeEntries(entries) {
    var stats = { total: 0, main: 0, karsi: 0, birlesen: 0, valid: 0, invalid: 0 };
    (entries || []).forEach(function (e) {
      stats.total += 1;
      stats[e.kind] = (stats[e.kind] || 0) + 1;
      if (e.errors && e.errors.length) stats.invalid += 1;
      else stats.valid += 1;
    });
    return stats;
  }

  function cloneSteps(steps) {
    return (steps || []).map(function (s) { return { t: s.t, d: s.d }; });
  }

  function cloneCase(c) {
    return Core.normalizeCase(JSON.parse(JSON.stringify(c)), c.id);
  }

  function entriesToImport(entries, existingCases, options) {
    var opts = options || {};
    var updateExisting = opts.updateExisting !== false;
    var cases = (existingCases || []).map(cloneCase);
    var map = {};
    var original = {};
    cases.forEach(function (c) {
      var key = c.yil + '/' + c.esas;
      map[key] = c;
      original[key] = true;
    });
    var stats = {
      mainAdded: 0,
      mainUpdated: 0,
      mainSkipped: 0,
      karsiAdded: 0,
      karsiUpdated: 0,
      birlesenAdded: 0,
      birlesenUpdated: 0,
      skipped: 0,
      invalid: 0,
      errors: []
    };
    var valid = [];
    (entries || []).forEach(function (e) {
      if (!e || (e.errors && e.errors.length)) {
        stats.invalid += 1;
        return;
      }
      valid.push(e);
    });
    var mains = valid.filter(function (e) { return e.kind === 'main'; });
    var subs = valid.filter(function (e) { return e.kind !== 'main'; });

    mains.forEach(function (e) {
      var key = e.ref;
      var existing = map[key];
      if (existing) {
        if (!original[key] || updateExisting) {
          existing.yil = e.yil;
          existing.esas = e.esas;
          existing.davaci = e.davaci;
          existing.davali = e.davali;
          existing.konu = e.konu;
          existing.onInc = e.onInc;
          existing.yapildi = e.yapildi;
          if (!existing.rows || !existing.rows.length) existing.rows = [Core.blankRow('Asıl dava')];
          existing.rows[0].tur = 'Asıl dava';
          existing.rows[0].ad = '';
          existing.rows[0].davaci = '';
          existing.rows[0].davali = '';
          existing.rows[0].adimlar = cloneSteps(e.steps);
          stats.mainUpdated += 1;
        } else {
          stats.mainSkipped += 1;
        }
        return;
      }
      var c = Core.normalizeCase({
        id: Core.newId('i'),
        yil: e.yil,
        esas: e.esas,
        davaci: e.davaci,
        davali: e.davali,
        konu: e.konu,
        onInc: e.onInc,
        yapildi: e.yapildi,
        rows: [{
          tur: 'Asıl dava',
          ad: '',
          davaci: '',
          davali: '',
          adimlar: cloneSteps(e.steps)
        }]
      });
      cases.push(c);
      map[key] = c;
      original[key] = false;
      stats.mainAdded += 1;
    });

    subs.forEach(function (e) {
      var parent = map[e.parentRef];
      if (!parent) {
        stats.errors.push('Satır ' + e.rowNumber + ': ' + e.parentRef + ' esaslı ana dosya bulunamadı.');
        stats.skipped += 1;
        return;
      }
      if (!parent.rows) parent.rows = [Core.blankRow('Asıl dava')];
      if (e.kind === 'karsi') {
        var kRow = null;
        parent.rows.forEach(function (r) { if (!kRow && r.tur === 'Karşı dava') kRow = r; });
        if (kRow) {
          kRow.adimlar = cloneSteps(e.steps);
          stats.karsiUpdated += 1;
        } else {
          parent.rows.push({
            tur: 'Karşı dava',
            ad: '',
            davaci: '',
            davali: '',
            adimlar: cloneSteps(e.steps)
          });
          stats.karsiAdded += 1;
        }
        return;
      }
      // Birleşen dava
      var found = null;
      parent.rows.forEach(function (r) {
        if (!found && r.tur === 'Birleşen dava' && String(r.ad || '').trim() === String(e.ad || '').trim()) found = r;
      });
      if (found) {
        found.adimlar = cloneSteps(e.steps);
        if (e.davaci) found.davaci = e.davaci;
        if (e.davali) found.davali = e.davali;
        stats.birlesenUpdated += 1;
      } else {
        parent.rows.push({
          tur: 'Birleşen dava',
          ad: e.ad,
          davaci: e.davaci || '',
          davali: e.davali || '',
          adimlar: cloneSteps(e.steps)
        });
        stats.birlesenAdded += 1;
      }
    });

    var normalized = cases.map(function (c, idx) { return Core.normalizeCase(c, c.id || ('i' + idx)); });
    return { cases: normalized, stats: stats };
  }

  function formatStepForExport(step) {
    return {
      durum: step && step.d ? step.d : 'yok',
      tarih: step && step.t ? Core.formatDate(step.t) : ''
    };
  }

  function caseToExportRows(c) {
    var rows = [];
    var mainSteps = c.rows[0] ? c.rows[0].adimlar : Core.blankSteps();
    var mainCols = [formatStepForExport(mainSteps[0]), formatStepForExport(mainSteps[1]), formatStepForExport(mainSteps[2])];
    rows.push([
      c.yil, c.esas, c.davaci, c.davali, c.konu,
      mainCols[0].durum, mainCols[0].tarih,
      mainCols[1].durum, mainCols[1].tarih,
      mainCols[2].durum, mainCols[2].tarih,
      c.onInc ? Core.formatDate(c.onInc) : '',
      c.yapildi ? 'evet' : 'hayır',
      'Asıl dava', '', '', ''
    ]);
    (c.rows || []).slice(1).forEach(function (r) {
      var st = [formatStepForExport(r.adimlar[0]), formatStepForExport(r.adimlar[1]), formatStepForExport(r.adimlar[2])];
      if (r.tur === 'Karşı dava') {
        rows.push([
          '', '', '', '', '',
          st[0].durum, st[0].tarih,
          st[1].durum, st[1].tarih,
          st[2].durum, st[2].tarih,
          '', '', 'Karşı dava', c.yil + '/' + c.esas, '', ''
        ]);
      } else if (r.tur === 'Birleşen dava') {
        var ref = parseRef(r.ad);
        var yilOut = ref ? '' : c.yil;
        var esasOut = ref ? ref.key : r.ad;
        rows.push([
          yilOut, esasOut, '', '', '',
          st[0].durum, st[0].tarih,
          st[1].durum, st[1].tarih,
          st[2].durum, st[2].tarih,
          '', '', 'Birleşen dava', c.yil + '/' + c.esas, r.davaci || '', r.davali || ''
        ]);
      }
    });
    return rows;
  }

  function casesToRows(cases) {
    var rows = [EXPORT_HEADERS.slice()];
    Core.sortCases(cases || []).forEach(function (c) {
      caseToExportRows(c).forEach(function (r) { rows.push(r); });
    });
    return rows;
  }

  function csvEscape(value) {
    if (value == null) return '';
    var s = String(value);
    if (/[";\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCSV(rows, delimiter) {
    var d = delimiter || ';';
    var esc = function (value) {
      if (value == null) return '';
      var s = String(value);
      if (s.indexOf('"') > -1 || s.indexOf(d) > -1 || /[\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    };
    return (rows || []).map(function (r) { return (r || []).map(esc).join(d); }).join('\r\n');
  }

  function casesToCSV(cases) {
    return toCSV(casesToRows(cases), ';');
  }

  function templateRows(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var yil = today.slice(0, 4);
    var rows = [EXPORT_HEADERS.slice()];
    rows.push([
      yil, 301, 'Ayşe Yılmaz', 'ABC İnşaat Ltd. Şti.', 'Alacak',
      'tamam', '05.10.' + yil,
      'tamam', '03.11.' + yil,
      'yok', '',
      '20.11.' + yil, 'evet',
      'Asıl dava', '', '', ''
    ]);
    rows.push([
      '', '', '', '', '',
      'tamam', '10.10.' + yil,
      'tamam', '28.10.' + yil,
      'yok', '',
      '', '', 'Karşı dava', yil + '/301', '', ''
    ]);
    rows.push([
      yil, 302, 'Mehmet Kaya', 'XYZ Ticaret A.Ş.', 'Tazminat',
      'bekliyor', '01.12.' + yil,
      'yok', '',
      'yok', '',
      '', 'hayır',
      'Asıl dava', '', '', ''
    ]);
    rows.push([
      '', yil + '/410', '', '', '',
      'tamam', '20.11.' + yil,
      'yok', '',
      'yok', '',
      '', '', 'Birleşen dava', yil + '/302', 'Ali Veli', 'Nur A.Ş.'
    ]);
    return rows;
  }

  function templateCSV(todayIso) {
    return toCSV(templateRows(todayIso), ';');
  }

  var api = {
    HEADER_LABELS: HEADER_LABELS,
    EXPORT_HEADERS: EXPORT_HEADERS,
    normKey: normKey,
    mapHeaders: mapHeaders,
    detectDelimiter: detectDelimiter,
    parseDelimited: parseDelimited,
    parseDateLoose: parseDateLoose,
    parseBool: parseBool,
    parseRef: parseRef,
    parseTable: parseTable,
    summarizeEntries: summarizeEntries,
    entriesToImport: entriesToImport,
    casesToRows: casesToRows,
    casesToCSV: casesToCSV,
    toCSV: toCSV,
    templateRows: templateRows,
    templateCSV: templateCSV
  };

  global.TeatiImport = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
