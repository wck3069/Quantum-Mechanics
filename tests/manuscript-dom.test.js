import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function listHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listHtmlFiles(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out.sort();
}

test('all HTML pages have zero unescaped <[A-Za-z] inside TeX math blocks', () => {
  const files = listHtmlFiles(process.cwd());
  assert.ok(files.length >= 50, `Expected >= 50 HTML files, found ${files.length}`);

  const mathRegex = /\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g;
  const bad = [];

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const matches = html.match(mathRegex) || [];
    for (const block of matches) {
      if (/<[A-Za-z]/.test(block)) {
        bad.push(`${path.relative(process.cwd(), file)}: ${block.slice(0, 60)}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('all manuscript book.html and lecture pages have balanced <a>, <nav>, <article>, <section>, and <div> tags', () => {
  const files = listHtmlFiles(process.cwd());
  const mismatches = [];

  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf8')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '');

    for (const tag of ['a', 'nav', 'article', 'section', 'div', 'strong']) {
      const openRe = new RegExp(`<${tag}(?:\\s|>|\\/)`, 'gi');
      const closeRe = new RegExp(`<\\/${tag}\\s*>`, 'gi');
      const opens = (raw.match(openRe) || []).length;
      const closes = (raw.match(closeRe) || []).length;
      if (opens !== closes) {
        mismatches.push(`${path.relative(process.cwd(), file)} <${tag}> open=${opens} close=${closes}`);
      }
    }
  }
  assert.deepEqual(mismatches, []);
});

test('theory.html loads local offline MathJax SVG and renders display & inline TeX formulas', () => {
  const html = fs.readFileSync(path.join(process.cwd(), 'theory.html'), 'utf8');
  assert.match(html, /window\.MathJax\s*=/, 'theory.html must configure window.MathJax');
  assert.match(html, /src="assets\/mathjax\/tex-svg\.js"/, 'theory.html must load local offline MathJax SVG');
  const displayBlocks = html.match(/\$\$[\s\S]*?\$\$/g) || [];
  const inlineBlocks = html.replace(/\$\$[\s\S]*?\$\$/g, '').match(/\$[^$\n]+\$/g) || [];
  assert.ok(displayBlocks.length >= 10, `Expected >= 10 display TeX blocks, got ${displayBlocks.length}`);
  assert.ok(inlineBlocks.length >= 30, `Expected >= 30 inline TeX blocks, got ${inlineBlocks.length}`);
  assert.equal(/<(sub|sup)\b/i.test(html), false, 'theory.html should not contain legacy <sub>/<sup> pseudo-math');
});

