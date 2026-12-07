'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.html'), 'utf8');
const start = html.indexOf('async function webLookup(q)');
const end = html.indexOf('\n  function save()', start);
assert(start >= 0 && end > start, 'web lookup function exists');
const code = html.slice(start, end).trim() + '\nthis.lookup = webLookup;';

function makeLookup(language) {
  const calls = [];
  const context = {
    lang: { value: language },
    navigator: { onLine: true },
    URLSearchParams,
    AbortSignal: { timeout: () => ({}) },
    DOMParser: class { parseFromString(value) { return { body: { textContent: value.replace(/<[^>]*>/g, '') } }; } },
    roman: value => `roman:${value}`,
    fetch: async url => {
      calls.push(String(url));
      if (String(url).includes('/w/api.php?')) return { ok: true, json: async () => ({ query: { search: [{ title: 'Test topic', snippet: '<span>Short result</span>' }] } }) };
      return { ok: true, json: async () => ({ extract: 'Longer source summary.', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Test_topic' } } }) };
    }
  };
  vm.runInNewContext(code, context, { timeout: 1000 });
  return { lookup: context.lookup, calls };
}

async function main() {
  const english = makeLookup('en');
  const answer = await english.lookup('test topic');
  assert.equal(answer.web, true);
  assert.equal(answer.results[0].text, 'Longer source summary.');
  assert.equal(answer.results[0].url, 'https://en.wikipedia.org/wiki/Test_topic');
  assert.equal(new URL(english.calls[0]).searchParams.get('origin'), '*');

  const roman = makeLookup('roman');
  const romanAnswer = await roman.lookup('test topic');
  assert.equal(romanAnswer.results[0].text, 'roman:Longer source summary.');
  assert.match(roman.calls[0], /^https:\/\/ur\.wikipedia\.org\//);
  console.log('Ask Noor web lookup checks passed');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
