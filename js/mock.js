(function (global) {
  'use strict';

  var Core = global.TeatiCore;
  if (!Core && typeof require === 'function') Core = require('./core.js');

  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tamam(t) {
    return { t: t, d: 'tamam' };
  }

  function yok() {
    return { t: '', d: 'yok' };
  }

  function row(tur, steps, extra) {
    var r = Core.blankRow(tur);
    r.adimlar = steps;
    if (extra) {
      if (extra.ad) r.ad = extra.ad;
      if (extra.davaci) r.davaci = extra.davaci;
      if (extra.davali) r.davali = extra.davali;
    }
    return r;
  }

  function fixedWarnings() {
    return [
      {
        yil: 2024, esas: 36, davaci: 'Boğaziçi Gıda Ltd. Şti.', davali: 'Murat Yılmaz',
        konu: 'Sözleşmeden kaynaklı alacak', onInc: '', yapildi: false,
        rows: [row('Asıl dava', [tamam('2024-07-29'), tamam('2024-08-20'), tamam('2024-09-12')])]
      },
      {
        yil: 2024, esas: 45, davaci: 'Ahmet Çelik', davali: 'Pera Turizm Ltd. Şti.',
        konu: 'Ortaklığın giderilmesi', onInc: '', yapildi: false,
        rows: [row('Asıl dava', [tamam('2024-09-04'), tamam('2024-09-26'), tamam('2024-10-16')])]
      },
      {
        yil: 2025, esas: 83, davaci: 'Marmara Lojistik A.Ş.', davali: 'Anadolu Yapı A.Ş.',
        konu: 'Tazminat', onInc: '', yapildi: false,
        rows: [
          row('Asıl dava', [tamam('2025-09-12'), tamam('2025-09-27'), tamam('2025-10-15')]),
          row('Karşı dava', [tamam('2025-10-10'), tamam('2025-11-01'), tamam('2025-11-24')])
        ]
      },
      {
        yil: 2026, esas: 5, davaci: 'Mehmet Demir', davali: 'Boğaziçi Gıda Ltd. Şti.',
        konu: 'Alacak', onInc: '', yapildi: false,
        rows: [
          row('Asıl dava', [tamam('2026-02-12'), tamam('2026-03-02'), tamam('2026-03-21')]),
          row('Birleşen dava', [tamam('2026-03-06'), tamam('2026-03-28'), tamam('2026-04-21')], { ad: '2026/220' })
        ]
      },
      {
        yil: 2026, esas: 24, davaci: 'Karadeniz İnşaat Ltd. Şti.', davali: 'Ayşe Arslan',
        konu: 'Tazminat', onInc: '', yapildi: false,
        rows: [row('Asıl dava', [tamam('2026-03-08'), tamam('2026-03-26'), yok()])]
      },
      {
        yil: 2026, esas: 55, davaci: 'Hasan Öztürk', davali: 'Güney Otomotiv A.Ş.',
        konu: 'Tazminat', onInc: '', yapildi: false,
        rows: [
          row('Asıl dava', [tamam('2026-07-03'), tamam('2026-07-26'), tamam('2026-08-19')]),
          row('Karşı dava', [tamam('2026-08-10'), tamam('2026-08-30'), yok()])
        ]
      },
      {
        yil: 2026, esas: 79, davaci: 'Ayşe Koç', davali: 'Zeynep Demir',
        konu: 'Kira tespiti', onInc: '', yapildi: false,
        rows: [row('Asıl dava', [tamam('2026-08-13'), tamam('2026-09-01'), tamam('2026-09-19')])]
      },
      {
        yil: 2026, esas: 96, davaci: 'Ahmet Arslan', davali: 'Mustafa Arslan',
        konu: 'Sözleşmeden kaynaklı alacak', onInc: '', yapildi: false,
        rows: [row('Asıl dava', [tamam('2026-09-24'), tamam('2026-10-13'), yok()])]
      }
    ];
  }

  function generate(todayIso) {
    var today = Core.isValidISO(todayIso) ? todayIso : Core.todayISO();
    var Y = Number(today.slice(0, 4));
    var R = makeRng(1612);
    var ri = function (a, b) { return a + Math.floor(R() * (b - a + 1)); };
    var pk = function (arr) { return arr[Math.floor(R() * arr.length)]; };

    var AD = ['Ahmet', 'Mehmet', 'Ayşe', 'Fatma', 'Mustafa', 'Zeynep', 'Hasan', 'Emine', 'Ali', 'Hülya', 'Murat', 'Elif', 'Hakan', 'Selin', 'Burak', 'Derya', 'Kemal', 'Nihal'];
    var SO = ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Koç', 'Polat', 'Yıldız', 'Aksoy', 'Erdoğan', 'Turan'];
    var FIRMA = [
      'Anadolu Yapı A.Ş.', 'Boğaziçi Gıda Ltd. Şti.', 'Marmara Lojistik A.Ş.',
      'Karadeniz İnşaat Ltd. Şti.', 'Eksen Tekstil San. A.Ş.', 'Güney Otomotiv A.Ş.',
      'Pera Turizm Ltd. Şti.', 'Kuzey Enerji A.Ş.', 'Ege Tarım Ürünleri Ltd. Şti.',
      'Toros Madencilik A.Ş.', 'Yıldız Sigorta A.Ş.', 'Delta Bilişim Ltd. Şti.'
    ];
    var KONU = [
      'Alacak', 'Tazminat', 'Tapu iptal ve tescil', 'İtirazın iptali', 'Menfi tespit',
      'Ortaklığın giderilmesi', 'Ecrimisil', 'Kira tespiti', 'Sözleşmeden kaynaklı alacak',
      'Eser sözleşmesi', 'Tazminat', 'Alacak'
    ];

    var who = function () {
      return R() < 0.58 ? pk(AD) + ' ' + pk(SO) : pk(FIRMA);
    };

    var used = {};
    var cases = [];
    var fixed = fixedWarnings();
    fixed.forEach(function (c, i) {
      c.id = 'm' + String(i + 1).padStart(3, '0');
      used[c.yil + '/' + c.esas] = true;
      cases.push(c);
    });

    var nextEsas = {};
    function allocEsas(yil) {
      if (!nextEsas[yil]) nextEsas[yil] = 1;
      var n = nextEsas[yil];
      while (used[yil + '/' + n]) n += 1;
      nextEsas[yil] = n + ri(1, 3);
      used[yil + '/' + n] = true;
      return n;
    }

    function extraRowsFor(c, anchorIso, allowJoinParties) {
      var rows = [];
      if (R() < 0.25) {
        rows.push(row('Karşı dava', completedFrom(anchorIso, true)));
      }
      var birlesenCount = R() < 0.16 ? (R() < 0.22 ? 2 : 1) : 0;
      for (var b = 0; b < birlesenCount; b += 1) {
        var by = pk([c.yil, c.yil, c.yil, Y]);
        var bad = 10 + ri(0, 290);
        var extra = { ad: by + '/' + bad };
        if (allowJoinParties && R() < 0.65) {
          var jd = who();
          var jv = who();
          if (jd === jv) jv = who();
          extra.davaci = jd;
          extra.davali = jv;
        }
        rows.push(row('Birleşen dava', completedFrom(anchorIso, true), extra));
      }
      return rows;
    }

    function completedFrom(endIso, allowYok) {
      var d3 = Core.addDays(endIso, -ri(22, 50));
      var d2 = Core.addDays(d3, -ri(16, 28));
      var d1 = Core.addDays(d2, -ri(16, 28));
      var steps = [tamam(d1), tamam(d2), tamam(d3)];
      if (allowYok) {
        var r = R();
        if (r < 0.06) {
          steps[1] = yok();
          steps[2] = yok();
        } else if (r < 0.20) {
          steps[2] = yok();
        }
      }
      return steps;
    }

    var extraStatus = [];
    for (var a = 0; a < 78; a += 1) extraStatus.push('yapildi');
    for (var b = 0; b < 8; b += 1) extraStatus.push('devam');
    for (var c = 0; c < 4; c += 1) extraStatus.push('yaklasan');
    extraStatus.push('planlandi');
    extraStatus.push('gecmis');
    // Deterministik karıştırma
    for (var s = extraStatus.length - 1; s > 0; s -= 1) {
      var j = Math.floor(R() * (s + 1));
      var tmp = extraStatus[s];
      extraStatus[s] = extraStatus[j];
      extraStatus[j] = tmp;
    }

    var counter = fixed.length + 1;
    extraStatus.forEach(function (target) {
      var yil = pk([Y - 2, Y - 2, Y - 2, Y - 1, Y - 1, Y - 1, Y, Y, Y, Y]);
      var esas = allocEsas(yil);
      var davaci = who();
      var davali = who();
      if (davaci === davali) davali = who();
      var konu = pk(KONU);
      var onInc = '';
      var yapildi = false;
      var steps;
      var anchor;

      if (target === 'yapildi') {
        onInc = Core.addDays(today, -ri(5, 650));
        yapildi = true;
        anchor = onInc;
        steps = completedFrom(onInc, true);
      } else if (target === 'gecmis') {
        onInc = Core.addDays(today, -ri(3, 25));
        anchor = onInc;
        steps = completedFrom(onInc, true);
      } else if (target === 'yaklasan') {
        onInc = Core.addDays(today, ri(0, 14));
        anchor = onInc;
        steps = completedFrom(onInc, true);
      } else if (target === 'planlandi') {
        onInc = Core.addDays(today, ri(20, 60));
        anchor = onInc;
        steps = completedFrom(onInc, true);
      } else {
        // devam: en az bir adım bekliyor
        anchor = Core.addDays(today, -ri(8, 30));
        var k = R() < 0.55 ? 0 : (R() < 0.7 ? 1 : 2);
        var tp = Core.addDays(today, -ri(1, 11)); // süre sonu bugünden sonra
        if (k === 0) {
          steps = [
            { t: tp, d: 'bekliyor' },
            { t: '', d: 'bekliyor' },
            { t: '', d: 'bekliyor' }
          ];
        } else if (k === 1) {
          var d1 = Core.addDays(tp, -ri(18, 30));
          steps = [
            tamam(d1),
            { t: tp, d: 'bekliyor' },
            { t: '', d: 'bekliyor' }
          ];
        } else {
          var x2 = Core.addDays(tp, -ri(16, 26));
          var x1 = Core.addDays(x2, -ri(16, 26));
          steps = [
            tamam(x1),
            tamam(x2),
            { t: tp, d: 'bekliyor' }
          ];
        }
      }

      var cData = {
        id: 'm' + String(counter).padStart(3, '0'),
        yil: yil,
        esas: esas,
        davaci: davaci,
        davali: davali,
        konu: konu,
        onInc: onInc,
        yapildi: yapildi,
        rows: [row('Asıl dava', steps)]
      };
      counter += 1;
      var extras = extraRowsFor(cData, anchor, true);
      if (extras.length) cData.rows = cData.rows.concat(extras);
      cases.push(cData);
    });

    return Core.sortCases(cases).map(function (c, idx) {
      return Core.normalizeCase(c, 'm' + String(idx + 1).padStart(3, '0'));
    });
  }

  var api = { SEED: 1612, generate: generate, fixedWarnings: fixedWarnings };
  global.TeatiMock = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
