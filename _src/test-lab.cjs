const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const data = JSON.parse(read('lab-data.js').split('const labData = ')[1].trim().slice(0, -1));

test('standalone project pages preserve destinations without URL fragments', () => {
  for (const [page, key, folder] of [
    ['azure-pipeline', 'azure', 'azure_pipeline'],
    ['fraud-detection', 'fraud', 'fraud_detection'],
    ['sql-analytics', 'business', 'sql_analytics']
  ]) {
    const html = read(page + '.html');
    const url = 'https://wilfried-attessi.github.io/' + page + '.html';
    assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
    assert.ok(html.includes('<meta property="og:url" content="' + url + '">'));
    assert.equal(html.split('data-project=').length, 2);
    assert.ok(html.includes('data-project="' + key + '"'));
    assert.ok(html.includes('href="fr.html#' + key + '"'));
    assert.equal(html.split('github.com/wilfried-attessi/analytics-case-studies/tree/main/' + folder).length, 3);
    assert.ok(html.includes('src="lab.js"'));
    assert.doesNotMatch(html, /\[\[|\]\]/);
  }
});

test('English and French versions expose all projects, anchors and settings', () => {
  for (const file of ['index.html', 'fr.html']) {
    const html = read(file);
    for (const id of ['lab', 'azure', 'fraud', 'business']) {
      assert.equal(html.split('id="' + id + '"').length, 2);
      assert.ok(html.includes('href="#' + id + '"'));
    }
    const chunks = html.split('<article class="lab-case"').slice(1).map(s => s.split('</article>')[0]);
    assert.equal(chunks.length, 3);
    const values = chunks.map(s => Array.from(s.matchAll(/<button value="([^"]+)"/g), m => m[1]));
    assert.deepEqual(values, [Object.keys(data.pipeline), data.fraud.queues.map(r => String(r.budget)),
      [...new Set(data.business.map(row => String(row.q)))]]);
    ['azure_pipeline', 'fraud_detection', 'sql_analytics'].forEach((name, i) => {
      assert.ok(chunks[i].includes('https://github.com/wilfried-attessi/analytics-case-studies/tree/main/' + name));
    });
  }
});

test('accepted orders stay stable under retries and all input rows reconcile', () => {
  assert.equal(data.pipeline.regular.accepted, data.pipeline.retry.accepted);
  for (const row of Object.values(data.pipeline)) {
    const excluded = Object.values(row.excluded).reduce((a, b) => a + b, 0);
    assert.equal(row.received, row.accepted + excluded);
    assert.ok(excluded > 0);
  }
});

test('queues have equal budgets, with consistent precision and recall', () => {
  for (const queue of data.fraud.queues) {
    for (const result of [queue.model, queue.amount]) {
      assert.equal(result.found + result.false_alerts, queue.budget);
      assert.equal(result.found + result.missed, data.fraud.positives);
      assert.ok(Math.abs(result.precision - result.found / queue.budget * 100) < 0.0051);
      assert.ok(Math.abs(result.recall - result.found / data.fraud.positives * 100) < 0.0051);
    }
  }
});

test('quarterly bars have positive gross profits, correct margins and descending order', () => {
  for (const quarter of [1, 2, 3, 4]) {
    const rows = data.business.filter(row => row.q === quarter);
    assert.equal(rows.length, 3);
    rows.forEach((row, i) => {
      assert.ok(row.profit > 0 && row.sales > 0);
      assert.ok(Math.abs(row.margin_pct - row.profit / row.sales * 100) < 0.0051);
      if (i) assert.ok(rows[i - 1].profit >= row.profit);
    });
  }
});
