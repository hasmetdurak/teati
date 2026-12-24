'use strict';

const assert = require('assert');
const path = require('path');
const fs = require('fs');
const http = require('http');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TODAY = require(path.join(ROOT, 'js/core.js')).todayISO();
const Core = require(path.join(ROOT, 'js/core.js'));
require(path.join(ROOT, 'js/mock.js'));
const Mock = global.TeatiMock;
const Store = require(path.join(ROOT, 'js/store.js'));
const Import = require(path.join(ROOT, 'js/import.js'));
const UI = require(path.join(ROOT, 'js/ui.js'));
require(path.join(ROOT, 'js/app.js'));
const XLSX = require(path.join(ROOT, 'vendor/xlsx.full.min.js'));

let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('  OK   ' + name);
  } catch (err) {
    failures.push({ name, error: err });
    console.log('  FAIL ' + name + ' -> ' + (err && err.message ? err.message : err));
  }
}

async function testAsync(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log('  OK   ' + name);
  } catch (err) {
    failures.push({ name, error: err });
    console.log('  FAIL ' + name + ' -> ' + (err && err.message ? err.message : err));
  }
}

function httpGet(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8')
      }));
    });
    req.on('error', reject);
    req.setTimeout(5000, () => req.destroy(new Error('İstek zaman aşımı')));
  });
}

function makeCase(id, esas, opts) {
  const o = opts || {};
  const rows = o.rows || [{
    tur: 'Asıl dava',
    ad: '',
    davaci: '',
    davali: '',
    adimlar: o.steps || Core.blankSteps()
  }];
  return Core.normalizeCase({
    id: id,
    yil: 2026,
    esas: esas,
    davaci: 'Davacı A',
    davali: 'Davalı B',
    konu: o.konu || '',
    onInc: o.onInc || '',
    yapildi: !!o.yapildi,
    davaTuru: o.davaTuru,
    usul: o.usul,
    adliTatil: o.adliTatil,
    rows: rows
  });
}

function uyapSample() {
  const H = ['Dosya No', 'Açılış Tarihi', 'Dava Türü', 'Sıfatı', 'Taraf', 'Kayıt/Tebliğ Bilgisi', 'Dava Dilekçesi', 'Cevap Dilekçesi', 'Cevaba Cevap', '2. Cevap', 'Delil Dilekçesi', 'Beyan Dilekçesi', 'Karşı Dava Dilekçesi'];
  return [H,
    ['2026/101', '01.02.2026', 'Boşanma (Çekişmeli)', 'DAVACI', 'Ayşe Yılmaz', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Mehmet Yılmaz', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Mehmet Yılmaz', 'Tebliğ', '10.02.2026', '', '', '', '', '', ''],
    ['', '', '', 'DAVACI', 'Ayşe Yılmaz', 'Tebliğ', '', '25.02.2026', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Mehmet Yılmaz', 'Kayıt', '', '20.02.2026', '', '', '', '', ''],
    ['', '', '', 'DAVACI', 'Ayşe Yılmaz', 'Tebliğ', '', '', '', '', '', '', '05.03.2026'],
    ['', '', '', 'DAVALI', 'Mehmet Yılmaz', 'Kayıt', '', '', '12.03.2026', '', '', '', ''],
    H,
    ['2026/102', '', 'Asliye Hukuk', 'DAVACI', 'Ali Veli', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Veli Ali', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVACI', 'Ali Veli', 'Tebliğ', '01.03.2026', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Veli Ali', 'Tebliğ', '', '', '', '', '', '', '03.03.2026'],
    ['2026/103', '', 'Çekişmesiz Yargı', 'TALEP EDEN', 'Ayşe Kaya', '', '', '', '', '', '', '', ''],
    ['2026/104', '', 'Anlaşmalı Boşanma', 'DAVACI', 'Ayla', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Bora', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Bora', 'Tebliğ', '01.03.2026', '', '', '', '', '', ''],
    ['bozuk no', '', 'Asliye Hukuk', 'DAVACI', 'X', '', '', '', '', '', '', '', ''],
    ['', '', '', 'DAVALI', 'Y', '', '', '', '', '', '', '', '']
  ];
}

test('mock veri: 100 dosya ve beklenen durum dağılımı', () => {
  const cases = Mock.generate(TODAY);
  assert.strictEqual(cases.length, 100);
  const counts = Core.caseCounts(cases, TODAY);
  assert.deepStrictEqual(
    { all: counts.all, devam: counts.devam, uyari: counts.uyari, yaklasan: counts.yaklasan, planlandi: counts.planlandi, gecmis: counts.gecmis, yapildi: counts.yapildi },
    { all: 100, devam: 8, uyari: 8, yaklasan: 4, planlandi: 1, gecmis: 1, yapildi: 78 }
  );
  cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), [], c.yil + '/' + c.esas));
});

test('şablon CSV: ayrıştırma ve içe aktarma', () => {
  const parsed = Import.parseTable(Import.parseDelimited(Import.templateCSV(TODAY)));
  assert.deepStrictEqual(parsed.errors, []);
  assert.strictEqual(parsed.entries.length, 4);
  assert.deepStrictEqual(Import.summarizeEntries(parsed.entries), { total: 4, main: 2, karsi: 1, birlesen: 1, valid: 4, invalid: 0 });

  const res = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  assert.strictEqual(res.cases.length, 2);
  assert.strictEqual(res.stats.mainAdded, 2);
  assert.strictEqual(res.stats.karsiAdded, 1);
  assert.strictEqual(res.stats.birlesenAdded, 1);
  assert.strictEqual(res.stats.invalid, 0);
  assert.strictEqual(res.stats.skipped, 0);
  res.cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), []));

  const c301 = res.cases.find((c) => c.esas === 301);
  assert.ok(c301, '301 esaslı dosya yok');
  assert.strictEqual(c301.rows.length, 2);
  assert.strictEqual(c301.rows[1].tur, 'Karşı dava');
  assert.strictEqual(c301.bekletici, true);
  assert.strictEqual(c301.bekleticiMahkeme, 'İstanbul 3. Asliye Hukuk Mahkemesi');
  assert.strictEqual(c301.bekleticiEsas, '2025/812');
  assert.strictEqual(c301.bekleticiSonSoru, TODAY.slice(0, 4) + '-01-05');
  assert.strictEqual(c301.yurtdisi, false);
  const c302 = res.cases.find((c) => c.esas === 302);
  assert.ok(c302, '302 esaslı dosya yok');
  assert.strictEqual(c302.rows.length, 2);
  assert.strictEqual(c302.rows[1].tur, 'Birleşen dava');
  assert.strictEqual(c302.rows[1].ad, TODAY.slice(0, 4) + '/410');
  assert.strictEqual(c302.bekletici, false);
  assert.strictEqual(c302.yurtdisi, true);
  assert.strictEqual(c302.yurtdisiUlke, 'Almanya');
  assert.strictEqual(c302.yurtdisiKonsolosluk, 'Münih Başkonsolosluğu');
  assert.strictEqual(c302.yurtdisiBaslangic, TODAY.slice(0, 4) + '-02-10');
  assert.strictEqual(c302.yurtdisiSonSoru, '');
});

test('içe aktarma: mevcut dosyaları atla / güncelle', () => {
  const parsed = Import.parseTable(Import.parseDelimited(Import.templateCSV(TODAY)));
  const first = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  const skipped = Import.entriesToImport(parsed.entries, first.cases, { updateExisting: false });
  assert.strictEqual(skipped.stats.mainSkipped, 2);
  assert.strictEqual(skipped.stats.mainUpdated, 0);
  assert.strictEqual(skipped.stats.mainAdded, 0);
  assert.strictEqual(skipped.cases.length, 2);
  const updated = Import.entriesToImport(parsed.entries, first.cases, { updateExisting: true });
  assert.strictEqual(updated.stats.mainUpdated, 2);
  assert.strictEqual(updated.stats.mainAdded, 0);
  assert.strictEqual(updated.cases.length, 2);
});

test('store: ayarlar, yedek gidiş-dönüş ve hatalar', () => {
  const data = Store.defaultData(TODAY, true);
  assert.strictEqual(data.cases.length, 100);
  const json = Store.backupJSON(data);
  const parsed = Store.parseBackup(json);
  assert.strictEqual(parsed.cases.length, 100);
  assert.strictEqual(parsed.settings.mode, 'mahkeme');
  assert.throws(() => Store.parseBackup('bozuk veri'), /JSON/);
  assert.throws(() => Store.parseBackup('{"x":1}'), /cases/);
  assert.strictEqual(Store.backupFilename(TODAY), 'teati-yedek-' + TODAY + '.json');

  const norm = Store.normalizeSettings({ mode: 'buro', kurumAdi: '', kullaniciAdi: '  Av. A  ' });
  assert.strictEqual(norm.mode, 'buro');
  assert.strictEqual(norm.kurumAdi, 'Hukuk Bürosu');
  assert.strictEqual(norm.kullaniciAdi, 'Av. A');
  const info = Store.orgInfo({ mode: 'buro', kurumAdi: '', kullaniciAdi: '' });
  assert.strictEqual(info.roleName, 'Avukat');
  assert.strictEqual(info.panelLabel, 'Avukat Paneli');
});

test('CSV dışa aktarma -> içe aktarma (100 dosya)', () => {
  const cases = Mock.generate(TODAY);
  const csv = Import.casesToCSV(cases);
  const parsed = Import.parseTable(Import.parseDelimited(csv));
  assert.deepStrictEqual(parsed.errors, []);
  const sum = Import.summarizeEntries(parsed.entries);
  assert.strictEqual(sum.main, 100);
  assert.strictEqual(sum.invalid, 0);
  assert.strictEqual(sum.valid, sum.total);
  const rowTotal = cases.reduce((n, c) => n + c.rows.length - 1, 0);
  assert.strictEqual(sum.karsi + sum.birlesen, rowTotal);

  const res = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  assert.strictEqual(res.cases.length, 100);
  res.cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), []));
  assert.deepStrictEqual(Core.caseCounts(res.cases, TODAY), Core.caseCounts(cases, TODAY));
  const origIds = new Set(cases.map((c) => c.yil + '/' + c.esas));
  res.cases.forEach((c) => assert.ok(origIds.has(c.yil + '/' + c.esas), 'Eksik dosya: ' + c.yil + '/' + c.esas));
  const rowCountAfter = res.cases.reduce((n, c) => n + c.rows.length, 0);
  const rowCountBefore = cases.reduce((n, c) => n + c.rows.length, 0);
  assert.strictEqual(rowCountAfter, rowCountBefore);
});

test('XLSX yazma/okuma hattı ve ayrıştırma', () => {
  assert.ok(XLSX && XLSX.utils && XLSX.write && XLSX.read, 'XLSX kütüphanesi yüklenemedi');
  const cases = Mock.generate(TODAY);
  const rows = Import.casesToRows(cases);
  assert.strictEqual(rows[0].length, 26);
  assert.strictEqual(Import.EXPORT_HEADERS.length, 26);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Dosyalar');
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const bytes = out instanceof Uint8Array ? out : new Uint8Array(out);
  const wb2 = XLSX.read(bytes, { type: 'array' });
  assert.strictEqual(wb2.SheetNames[0], 'Dosyalar');
  const matrix = XLSX.utils.sheet_to_json(wb2.Sheets[wb2.SheetNames[0]], { header: 1, raw: true, defval: '', blankrows: false });
  const parsed = Import.parseTable(matrix);
  assert.deepStrictEqual(parsed.errors, []);
  const sum = Import.summarizeEntries(parsed.entries);
  assert.strictEqual(sum.main, 100);
  assert.strictEqual(sum.invalid, 0);
  const res = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  assert.strictEqual(res.cases.length, 100);
  res.cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), []));
});

test('bekletici mesele ve yurtdışı tebligat: kurallar, filtre ve aktarım', () => {
  const c1 = makeCase('b1', 501);
  c1.bekletici = true;
  c1.bekleticiMahkeme = 'Ankara 2. Asliye Hukuk Mahkemesi';
  c1.bekleticiEsas = '2026/88';
  c1.bekleticiSonSoru = '2026-05-20';
  const b1 = Core.normalizeCase(c1, 'b1');
  const c2 = makeCase('y1', 502);
  c2.yurtdisi = true;
  c2.yurtdisiUlke = 'Almanya';
  c2.yurtdisiKonsolosluk = 'Münih Başkonsolosluğu';
  c2.yurtdisiBaslangic = '2026-01-31';
  const y1 = Core.normalizeCase(c2, 'y1');
  const plain = makeCase('p1', 503);
  const list = [b1, y1, plain];

  assert.strictEqual(Core.addMonths('2026-01-31', 1), '2026-02-28');
  assert.strictEqual(Core.firstOfMonth('2026-06-15'), '2026-06-01');
  assert.strictEqual(Core.isBekleticiDue(b1, '2026-05-31'), false);
  assert.strictEqual(Core.isBekleticiDue(b1, '2026-06-01'), true);
  assert.strictEqual(Core.isBekleticiDue(b1, '2026-06-15'), true);
  assert.strictEqual(Core.yurtdisiNextDue(y1), '2026-04-30');
  assert.strictEqual(Core.isYurtdisiDue(y1, '2026-04-29'), false);
  assert.strictEqual(Core.isYurtdisiDue(y1, '2026-04-30'), true);
  assert.deepStrictEqual(Core.bekleticiReminderCases(list, '2026-06-01').map((c) => c.id), ['b1']);
  assert.deepStrictEqual(Core.yurtdisiReminderCases(list, '2026-04-30').map((c) => c.id), ['y1']);
  assert.deepStrictEqual(Core.filterCases(list, 'bekletici', '', '2026-06-01').map((c) => c.id), ['b1']);
  assert.deepStrictEqual(Core.filterCases(list, 'yurtdisi', '', '2026-06-01').map((c) => c.id), ['y1']);
  const counts = Core.caseCounts(list, '2026-06-01');
  assert.strictEqual(counts.bekletici, 1);
  assert.strictEqual(counts.yurtdisi, 1);

  const invalid = JSON.parse(JSON.stringify(makeCase('bad', 504)));
  invalid.bekletici = true;
  invalid.yurtdisi = true;
  const errs = Core.validateCase(Core.normalizeCase(invalid, 'bad'));
  assert.ok(errs.some((m) => m.includes('mahkeme adı gerekli')));
  assert.ok(errs.some((m) => m.includes('ülke gerekli')));
  assert.ok(errs.some((m) => m.includes('konsolosluk gerekli')));
  const cleared = Core.normalizeCase(Object.assign({}, b1, { bekletici: false }), 'b1');
  assert.strictEqual(cleared.bekleticiMahkeme, '');
  assert.strictEqual(cleared.bekleticiEsas, '');

  const html = UI.renderTable(list, '2026-06-01');
  assert.ok(html.includes('case-tag bekletici'));
  assert.ok(html.includes('case-tag yurtdisi'));

  const rows = Import.casesToRows(list);
  rows.forEach((r) => assert.strictEqual(r.length, 26));
  const parsed = Import.parseTable(Import.parseDelimited(Import.casesToCSV(list)));
  assert.deepStrictEqual(parsed.errors, []);
  const imported = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  const ib = imported.cases.find((c) => c.esas === 501);
  const iy = imported.cases.find((c) => c.esas === 502);
  assert.strictEqual(ib.bekletici, true);
  assert.strictEqual(ib.bekleticiMahkeme, b1.bekleticiMahkeme);
  assert.strictEqual(ib.bekleticiSonSoru, '2026-05-20');
  assert.strictEqual(iy.yurtdisi, true);
  assert.strictEqual(iy.yurtdisiUlke, 'Almanya');
  assert.strictEqual(iy.yurtdisiBaslangic, '2026-01-31');

  const oldRow = rows[1].slice(0, 17);
  const oldParsed = Import.parseTable([[].concat(Import.EXPORT_HEADERS.slice(0, 17)), oldRow]);
  assert.deepStrictEqual(oldParsed.errors, []);
  const preserved = Import.entriesToImport(oldParsed.entries, [b1], { updateExisting: true });
  const kept = preserved.cases.find((c) => c.id === 'b1');
  assert.strictEqual(kept.bekletici, true);
  assert.strictEqual(kept.bekleticiMahkeme, b1.bekleticiMahkeme);
});

test('UI yardımcıları: tablo, takvim, açıklama', () => {
  const cases = Mock.generate(TODAY);
  const html = UI.renderTable(cases, TODAY);
  assert.ok(html.includes('cases-table'));
  assert.ok(html.includes('data-open='));
  const rowTotal = cases.reduce((n, c) => n + c.rows.length, 0);
  assert.strictEqual((html.match(/class="case-row/g) || []).length, rowTotal);
  assert.ok(!html.includes('col-select'));
  const selected = {};
  selected[cases[0].id] = true;
  const selectable = UI.renderTable(cases, TODAY, { selectable: true, selected });
  assert.ok(selectable.includes('id="selectAllRows"'));
  assert.ok(selectable.includes('data-select-case="' + cases[0].id + '"'));
  assert.ok(selectable.includes('class="case-group selected"'));
  assert.ok(selectable.indexOf('col-select') < selectable.indexOf('col-no'));
  const now = new Date();
  const cal = UI.renderCalendar(cases, { today: TODAY, year: now.getFullYear(), month: now.getMonth(), selected: TODAY });
  assert.ok(cal.includes('cal-grid'));
  assert.ok(UI.renderLegend().includes('lg-dot'));
  assert.strictEqual(UI.esc('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
});

test('HMK süre motoru: adli tatil, arefe ve basit usul', () => {
  assert.strictEqual(Core.isAdliTatil('2026-07-19'), false);
  assert.strictEqual(Core.isAdliTatil('2026-07-20'), true);
  assert.strictEqual(Core.isAdliTatil('2026-08-31'), true);
  assert.strictEqual(Core.isAdliTatil('2026-09-01'), false);
  assert.strictEqual(Core.addLegalDays('2026-07-10', 14, { adliTatil: true }), '2026-09-07');
  assert.strictEqual(Core.addLegalDays('2026-07-10', 14, { adliTatil: false }), '2026-07-24');
  assert.strictEqual(Core.addLegalDays('2026-08-20', 14, { adliTatil: true }), '2026-09-03');

  assert.strictEqual(Core.isHalfHoliday('2026-03-19'), true);
  assert.strictEqual(Core.isHalfHoliday('2026-05-26'), true);
  assert.strictEqual(Core.isHalfHoliday('2026-03-18'), false);
  assert.strictEqual(Core.isHoliday('2026-03-19'), false);
  assert.strictEqual(Core.isHalfHoliday('2026-03-20'), false);
  assert.strictEqual(Core.isHoliday('2026-03-20'), true);

  const step = { t: '2026-07-10', d: 'bekliyor' };
  assert.strictEqual(Core.dueDate(step, { adliTatil: true }), '2026-09-07');
  assert.strictEqual(Core.dueDate(step, { adliTatil: false }), '2026-07-24');
  assert.strictEqual(Core.isStepLate(step, '2026-08-01', { adliTatil: true }), false);
  assert.strictEqual(Core.isStepLate(step, '2026-09-08', { adliTatil: true }), true);
  assert.strictEqual(Core.isStepLate(step, '2026-08-01', { adliTatil: false }), true);

  const legacy = makeCase('legacy', 10, {
    konu: 'Boşanma',
    steps: [{ t: '2026-06-01', d: 'tamam' }, { t: '2026-06-02', d: 'bekliyor' }, { t: '', d: 'yok' }]
  });
  assert.strictEqual(legacy.davaTuru, 'diger');
  assert.strictEqual(legacy.usul, 'yazili');
  assert.strictEqual(legacy.adliTatil, true);
  assert.strictEqual(legacy.rows[0].adimlar[1].d, 'bekliyor');
  assert.deepStrictEqual(Core.validateCase(legacy), []);

  const simple = makeCase('simple', 11, {
    davaTuru: 'is_davasi',
    steps: [{ t: '2026-06-01', d: 'tamam' }, { t: '2026-06-02', d: 'bekliyor' }, { t: '2026-06-03', d: 'bekliyor' }]
  });
  assert.strictEqual(simple.usul, 'basit');
  assert.strictEqual(simple.adliTatil, false);
  assert.deepStrictEqual(simple.rows[0].adimlar[1], { t: '', d: 'yok' });
  assert.deepStrictEqual(simple.rows[0].adimlar[2], { t: '', d: 'yok' });
  assert.deepStrictEqual(Core.validateCase(simple), []);

  const invalidSimple = JSON.parse(JSON.stringify(simple));
  invalidSimple.rows[0].adimlar[1] = { t: '2026-06-05', d: 'bekliyor' };
  assert.ok(Core.validateCase(invalidSimple).some((m) => m.includes('basit yargılamada')));

  const arefeCase = makeCase('arefe', 55, {
    steps: [{ t: '2026-03-05', d: 'bekliyor' }, { t: '', d: 'yok' }, { t: '', d: 'yok' }]
  });
  assert.strictEqual(Core.dueDate(arefeCase.rows[0].adimlar[0], Core.legalOptions(arefeCase)), '2026-03-19');
  const arefeHtml = UI.renderTable([arefeCase], '2026-03-06');
  assert.ok(arefeHtml.includes('arefe-note'));
  assert.ok(arefeHtml.includes('Arefe günü'));

  const adliCase = makeCase('adli', 56, {
    steps: [{ t: '2026-07-10', d: 'bekliyor' }, { t: '', d: 'yok' }, { t: '', d: 'yok' }]
  });
  const adliHtml = UI.renderTable([adliCase], '2026-07-15');
  assert.ok(adliHtml.includes('07.09.2026'));

  const noAdliCase = makeCase('noadli', 57, {
    adliTatil: false,
    steps: [{ t: '2026-07-10', d: 'bekliyor' }, { t: '', d: 'yok' }, { t: '', d: 'yok' }]
  });
  const noAdliHtml = UI.renderTable([noAdliCase], '2026-07-15');
  assert.ok(noAdliHtml.includes('24.07.2026'));
  assert.ok(!noAdliHtml.includes('07.09.2026'));
});

test('dava türü sözlüğü, bildirim listeleri ve UI arefe rozeti', () => {
  const matches = {
    'Anlaşmalı Boşanma': 'bosanma_anlasmali',
    'Çekişmeli Boşanma': 'bosanma_cekismeli',
    'Boşanma': 'bosanma_cekismeli',
    'İş Davası': 'is_davasi',
    'İşçilik alacağı': 'is_davasi',
    'Tüketici': 'tuketici',
    'Nafaka': 'nafaka_velayet',
    'Mal Rejimi': 'mal_rejimi_esya',
    'Asliye Ticaret': 'asliye_ticaret_genel',
    'Sulh Hukuk': 'sulh_hukuk',
    'İcra Hukuk': 'icra_hukuk',
    'Nüfus Kayıt': 'nufus_kayit',
    'Çekişmesiz Yargı': 'cekismesiz_yargi',
    'Asliye Hukuk': 'asliye_hukuk_genel',
    '': 'diger',
    'Bilinmeyen tür': 'diger'
  };
  Object.keys(matches).forEach((text) => {
    assert.strictEqual(Core.matchDavaTuru(text), matches[text], text);
  });
  assert.strictEqual(Core.normalizeDavaTuru('is_davasi'), 'is_davasi');
  assert.strictEqual(Core.davaTuruInfo('bosanma_anlasmali').usul, 'basit');
  assert.strictEqual(Core.davaTuruInfo('bosanma_anlasmali').adliTatil, false);
  assert.strictEqual(Core.davaTuruInfo('bosanma_anlasmali').label, 'Anlaşmalı boşanma');
  assert.strictEqual(Core.davaTuruInfo('bilinmeyen').key, 'diger');

  const today = '2026-06-15';
  const cToday = makeCase('c-today', 1, { onInc: today });
  const cTodayDone = makeCase('c-today-done', 2, { onInc: today, yapildi: true });
  const cPast = makeCase('c-past', 3, {
    onInc: '2026-06-10',
    steps: [{ t: '', d: 'yok' }, { t: '', d: 'yok' }, { t: '', d: 'yok' }]
  });
  const cFuture = makeCase('c-future', 4, { onInc: '2026-06-20' });
  const all = [cFuture, cPast, cTodayDone, cToday];
  assert.deepStrictEqual(Core.todayOnIncCases(all, today).map((c) => c.yil + '/' + c.esas), ['2026/1']);
  assert.deepStrictEqual(Core.criticalCases(all, today).map((c) => c.yil + '/' + c.esas), ['2026/1', '2026/3']);
  assert.strictEqual(Core.caseStatus(cPast, today), 'gecmis');
  assert.strictEqual(Core.caseStatus(cTodayDone, today), 'yapildi');
});

test('store: bildirim ve yedek hatırlatıcı durumu', () => {
  const oldStorage = global.localStorage;
  const mem = {};
  global.localStorage = {
    getItem(key) { return Object.prototype.hasOwnProperty.call(mem, key) ? mem[key] : null; },
    setItem(key, value) { mem[key] = String(value); },
    removeItem(key) { delete mem[key]; }
  };
  try {
    assert.strictEqual(Store.notificationShown('morning', '2026-06-15'), false);
    assert.strictEqual(Store.markNotificationShown('morning', '2026-06-15'), true);
    assert.strictEqual(Store.notificationShown('morning', '2026-06-15'), true);
    assert.strictEqual(Store.notificationShown('morning', '2026-06-16'), false);
    assert.strictEqual(mem[Store.STORAGE_KEYS.morning], '2026-06-15');
    assert.strictEqual(Store.markNotificationShown('evening', '2026-06-15'), true);
    assert.strictEqual(Store.notificationShown('evening', '2026-06-15'), true);
    assert.strictEqual(mem[Store.STORAGE_KEYS.evening], '2026-06-15');
    assert.strictEqual(Store.notificationShown('bilinmeyen', '2026-06-15'), false);

    assert.strictEqual(Store.lastBackupDate(), '');
    assert.strictEqual(Store.backupDue('2026-01-01', true), true);
    assert.strictEqual(Store.backupDue('2026-01-01', false), false);
    assert.strictEqual(Store.markBackupDone('2026-01-01'), true);
    assert.strictEqual(Store.lastBackupDate(), '2026-01-01');
    assert.strictEqual(mem[Store.STORAGE_KEYS.lastBackup], '2026-01-01');
    assert.strictEqual(Store.backupDue('2026-01-01', true), false);
    assert.strictEqual(Store.backupDue('2026-01-08', true), false);
    assert.strictEqual(Store.backupDue('2026-01-09', true), true);
    assert.strictEqual(Store.backupDue('2026-01-09', false), false);

    assert.strictEqual(Store.backupReminderDismissed('2026-01-09'), false);
    assert.strictEqual(Store.dismissBackupReminder('2026-01-09'), true);
    assert.strictEqual(Store.backupReminderDismissed('2026-01-09'), true);
    assert.strictEqual(Store.backupReminderDismissed('2026-01-10'), false);
    assert.strictEqual(mem[Store.STORAGE_KEYS.backupDismissed], '2026-01-09');
  } finally {
    if (oldStorage === undefined) delete global.localStorage;
    else global.localStorage = oldStorage;
  }
});

test('UYAP raporu: çok satırlı ayrıştırma, dava türü ve aktarım', () => {
  const parsed = Import.parseTable(uyapSample());
  assert.strictEqual(parsed.format, 'uyap');
  assert.deepStrictEqual(parsed.errors, []);
  assert.strictEqual(parsed.columns.length, 13);
  const sum = Import.summarizeEntries(parsed.entries);
  assert.deepStrictEqual(sum, { total: 7, main: 5, karsi: 2, birlesen: 0, valid: 6, invalid: 1 });

  const main101 = parsed.entries.find((e) => e.kind === 'main' && e.ref === '2026/101');
  assert.ok(main101);
  assert.strictEqual(main101.source, 'uyap');
  assert.strictEqual(main101.yil, 2026);
  assert.strictEqual(main101.esas, 101);
  assert.strictEqual(main101.davaci, 'Ayşe Yılmaz');
  assert.strictEqual(main101.davali, 'Mehmet Yılmaz');
  assert.strictEqual(main101.konu, 'Boşanma (Çekişmeli)');
  assert.strictEqual(main101.davaTuru, 'bosanma_cekismeli');
  assert.strictEqual(main101.usul, 'yazili');
  assert.strictEqual(main101.adliTatil, true);
  assert.deepStrictEqual(main101.steps, [
    { t: '2026-02-25', d: 'tamam' },
    { t: '2026-03-12', d: 'tamam' },
    { t: '', d: 'yok' }
  ]);
  assert.ok(parsed.entries.some((e) => e.kind === 'karsi' && e.parentRef === '2026/101' && e.source === 'uyap'));

  const main102 = parsed.entries.find((e) => e.kind === 'main' && e.ref === '2026/102');
  assert.strictEqual(main102.davaTuru, 'asliye_hukuk_genel');
  assert.deepStrictEqual(main102.steps, [
    { t: '2026-03-01', d: 'bekliyor' },
    { t: '', d: 'yok' },
    { t: '', d: 'yok' }
  ]);
  const karsi102 = parsed.entries.find((e) => e.kind === 'karsi' && e.parentRef === '2026/102');
  assert.deepStrictEqual(karsi102.steps, [
    { t: '2026-03-03', d: 'bekliyor' },
    { t: '', d: 'yok' },
    { t: '', d: 'yok' }
  ]);

  const main103 = parsed.entries.find((e) => e.kind === 'main' && e.ref === '2026/103');
  assert.strictEqual(main103.davaci, 'Ayşe Kaya');
  assert.strictEqual(main103.davali, 'Hasımsız');
  assert.strictEqual(main103.davaTuru, 'cekismesiz_yargi');
  assert.strictEqual(main103.usul, 'basit');
  assert.strictEqual(main103.adliTatil, false);
  assert.deepStrictEqual(main103.steps.map((s) => s.d), ['yok', 'yok', 'yok']);

  const main104 = parsed.entries.find((e) => e.kind === 'main' && e.ref === '2026/104');
  assert.strictEqual(main104.davaTuru, 'bosanma_anlasmali');
  assert.strictEqual(main104.usul, 'basit');
  assert.deepStrictEqual(main104.steps.map((s) => s.d), ['yok', 'yok', 'yok']);

  const invalid = parsed.entries.find((e) => !e.valid);
  assert.ok(invalid && invalid.errors.some((m) => m.includes('Dosya No okunamadı')));

  const res = Import.entriesToImport(parsed.entries, [], { updateExisting: true });
  assert.strictEqual(res.cases.length, 4);
  assert.strictEqual(res.stats.mainAdded, 4);
  assert.strictEqual(res.stats.karsiAdded, 2);
  assert.strictEqual(res.stats.invalid, 1);
  res.cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), []));
  const c101 = res.cases.find((c) => c.yil === 2026 && c.esas === 101);
  assert.strictEqual(c101.davaTuru, 'bosanma_cekismeli');
  assert.strictEqual(c101.rows.length, 2);
  assert.strictEqual(Core.dueDate(c101.rows[0].adimlar[0], Core.legalOptions(c101)), '2026-03-11');
  const c103 = res.cases.find((c) => c.yil === 2026 && c.esas === 103);
  assert.strictEqual(c103.davali, 'Hasımsız');
  assert.strictEqual(c103.usul, 'basit');

  const existing = JSON.parse(JSON.stringify(res.cases));
  const prev = existing.find((c) => c.yil === 2026 && c.esas === 103);
  const prevId = prev.id;
  prev.davaTuru = 'diger';
  prev.usul = 'yazili';
  prev.adliTatil = true;
  prev.rows[0].adimlar[1] = { t: '2026-04-01', d: 'bekliyor' };
  const updated = Import.entriesToImport(parsed.entries, existing, { updateExisting: true });
  assert.strictEqual(updated.stats.mainUpdated, 4);
  assert.strictEqual(updated.stats.mainAdded, 0);
  assert.strictEqual(updated.stats.karsiUpdated, 2);
  const updated103 = updated.cases.find((c) => c.yil === 2026 && c.esas === 103);
  assert.strictEqual(updated103.id, prevId);
  assert.strictEqual(updated103.davaTuru, 'cekismesiz_yargi');
  assert.strictEqual(updated103.usul, 'basit');
  assert.strictEqual(updated103.adliTatil, false);
  assert.deepStrictEqual(updated103.rows[0].adimlar[1], { t: '', d: 'yok' });
  updated.cases.forEach((c) => assert.deepStrictEqual(Core.validateCase(c), []));
});

test('app modülü Node içinde yüklenebiliyor', () => {
  assert.ok(global.TeatiApp, 'TeatiApp yok');
  assert.strictEqual(typeof global.TeatiApp.init, 'function');
  assert.strictEqual(typeof global.TeatiApp.openNewCase, 'function');
  assert.strictEqual(typeof global.TeatiApp.setView, 'function');
});

test('index.html ve çalıştırma dosyaları', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const deps = [
    'css/app.css', 'vendor/xlsx.full.min.js', 'js/core.js', 'js/mock.js',
    'js/store.js', 'js/import.js', 'js/ui.js', 'js/app.js'
  ];
  deps.forEach((rel) => {
    assert.ok(html.includes(rel), rel + ' index.html içinde yok');
    assert.ok(fs.existsSync(path.join(ROOT, rel)), rel + ' dosyası yok');
  });
  assert.ok(fs.existsSync(path.join(ROOT, 'server.js')));
  assert.ok(fs.existsSync(path.join(ROOT, 'Baslat.cmd')));
  assert.ok(fs.existsSync(path.join(ROOT, 'package.json')));
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.scripts.start, 'node server.js');
  assert.strictEqual(pkg.scripts.test, 'node tests/run.js');
  assert.ok(!pkg.dependencies, 'package.json bağımlılık içermemeli');
});

async function serverTest() {
  const child = spawn(process.execPath, [path.join(ROOT, 'server.js'), '--no-open'], {
    cwd: ROOT,
    env: Object.assign({}, process.env, { PORT: '0', TEATI_NO_OPEN: '1' }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    const base = await new Promise((resolve, reject) => {
      let out = '';
      let errOut = '';
      const timer = setTimeout(() => reject(new Error('Sunucu zaman aşımı: ' + out + errOut)), 8000);
      child.stdout.on('data', (d) => {
        out += d.toString();
        const m = out.match(/http:\/\/localhost:(\d+)\//);
        if (m) {
          clearTimeout(timer);
          resolve('http://127.0.0.1:' + m[1]);
        }
      });
      child.stderr.on('data', (d) => { errOut += d.toString(); });
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error('Sunucu erken kapandı (kod ' + code + '): ' + errOut));
      });
      child.once('error', (err) => { clearTimeout(timer); reject(err); });
    });

    const page = await httpGet(base + '/');
    assert.strictEqual(page.status, 200);
    assert.ok(String(page.headers['content-type']).includes('text/html'));
    assert.ok(page.body.includes('js/app.js'));

    const appJs = await httpGet(base + '/js/app.js');
    assert.strictEqual(appJs.status, 200);
    assert.ok(String(appJs.headers['content-type']).includes('javascript'));

    const css = await httpGet(base + '/css/app.css');
    assert.strictEqual(css.status, 200);
    assert.ok(String(css.headers['content-type']).includes('text/css'));

    const xlsx = await httpGet(base + '/vendor/xlsx.full.min.js');
    assert.strictEqual(xlsx.status, 200);

    const missing = await httpGet(base + '/olmayan-sayfa.html');
    assert.strictEqual(missing.status, 404);

    const traversal = await httpGet(base + '/%2e%2e%2fpackage.json');
    assert.strictEqual(traversal.status, 400);

    const post = await new Promise((resolve, reject) => {
      const u = new URL(base + '/');
      const req = http.request({ hostname: u.hostname, port: u.port, path: '/', method: 'POST' }, (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode));
      });
      req.on('error', reject);
      req.end();
    });
    assert.strictEqual(post, 405);
  } finally {
    child.kill();
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
}

(async function main() {
  await testAsync('yerel sunucu: statik dosyalar, 404, 405 ve güvenlik', serverTest);
  console.log('');
  if (failures.length) {
    console.log('BASARISIZ: ' + failures.length + ' test, gecen ' + passed);
    failures.forEach((f) => {
      console.log('- ' + f.name);
      if (f.error && f.error.stack) console.log(f.error.stack);
    });
    process.exitCode = 1;
  } else {
    console.log('Tum testler gecti: ' + passed + '/' + passed);
  }
})();
