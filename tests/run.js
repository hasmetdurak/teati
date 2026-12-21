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
  const c302 = res.cases.find((c) => c.esas === 302);
  assert.ok(c302, '302 esaslı dosya yok');
  assert.strictEqual(c302.rows.length, 2);
  assert.strictEqual(c302.rows[1].tur, 'Birleşen dava');
  assert.strictEqual(c302.rows[1].ad, TODAY.slice(0, 4) + '/410');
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
  assert.strictEqual(rows[0].length, 17);
  assert.strictEqual(Import.EXPORT_HEADERS.length, 17);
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

test('UI yardımcıları: tablo, takvim, açıklama', () => {
  const cases = Mock.generate(TODAY);
  const html = UI.renderTable(cases, TODAY);
  assert.ok(html.includes('cases-table'));
  assert.ok(html.includes('data-open='));
  const rowTotal = cases.reduce((n, c) => n + c.rows.length, 0);
  assert.strictEqual((html.match(/class="case-row/g) || []).length, rowTotal);
  const now = new Date();
  const cal = UI.renderCalendar(cases, { today: TODAY, year: now.getFullYear(), month: now.getMonth(), selected: TODAY });
  assert.ok(cal.includes('cal-grid'));
  assert.ok(UI.renderLegend().includes('lg-dot'));
  assert.strictEqual(UI.esc('<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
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
