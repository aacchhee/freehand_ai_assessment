// Run after quarto render. Use the runner's Chrome with all network requests intercepted.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright-core');
const site = path.resolve(__dirname, '../_site');
const pages = ['handwriting-ai', 'handskrift-ki', 'logarithms-ai', 'logarithms-corrections', 'logaritmer-ki'];

// Read the course's own included exercise blocks. A lost activity or a dropped
// reference can otherwise disappear from both sides of a rendered comparison.
function authoredQuestions(name) {
  const folder = path.resolve(__dirname, '../pages');
  const source = fs.readFileSync(path.join(folder, name + '.qmd'), 'utf8');
  const expected = [];
  for (const [, file] of source.matchAll(/\{\{< include (\S+) >\}\}/g)) {
    const lesson = fs.readFileSync(path.resolve(folder, file), 'utf8');
    for (const [line] of lesson.matchAll(/^:+ \{\.ai-feedback\s.*$/gm)) {
      const id = line.match(/#([\w-]+)/)?.[1];
      const refs = line.match(/\bcontext="([^"]+)"/)?.[1];
      assert.ok(id && refs, file + ' / ' + line);
      expected.push({id, refs: refs.split(',').map(ref => ref.trim())});
    }
  }
  assert.ok(expected.length, name);
  return expected;
}

async function main() {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome'});
  try {
    const page = await browser.newPage({serviceWorkers: 'block'});
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      const file = path.resolve(site, '.' + url.pathname);
      if (url.origin !== 'https://course.invalid' || !file.startsWith(site + path.sep) || !fs.existsSync(file)) {
        return route.abort();
      }
      return route.fulfill({path: file});
    });
    for (const name of pages) {
      await page.goto('https://course.invalid/pages/' + name + '.html', {waitUntil: 'domcontentloaded'});
      await page.locator('.feedback-sprak').first().waitFor({state: 'attached'});
      assert.ok(await page.locator('input.math-input').count(), name + ' has no answer fields to test');
      const rows = await page.evaluate(() => {
        for (const field of document.querySelectorAll('input.math-input')) field.value = 'UNRELATED_DRAFT';
        return Array.from(document.querySelectorAll('.ai-feedback-activity'), activity => {
          const data = JSON.parse(activity.querySelector('.ai-feedback-data').textContent);
          const materials = window.AIFeedback.contextMaterials({mode: data.contextMode, refs: data.contextRefs}, activity);
          return {id: activity.id, refs: data.contextRefs.split(',').map(id => id.trim()),
            actual: materials.filter(m => m.text.trim()).map(m => m.id),
            leaked: materials.some(m => m.text.includes('UNRELATED_DRAFT'))};
        });
      });
      assert.deepEqual(rows.map(({id, refs}) => ({id, refs})), authoredQuestions(name), name);
      for (const row of rows) {
        assert.deepEqual(row.actual, row.refs, name + ' / ' + row.id);
        assert.equal(row.leaked, false, name + ' / ' + row.id);
      }
      console.log(name, rows.length, 'feedback activities checked');
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
