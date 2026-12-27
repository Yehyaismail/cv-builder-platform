import fs from 'node:fs';
import assert from 'node:assert';
globalThis.window = globalThis;
eval(fs.readFileSync(new URL('../js/templates.js', import.meta.url), 'utf8'));
const T = window.CVTemplates;
assert.equal(T.list.length, 24, '24 templates');
assert.equal(T.categories.length, 12, '12 categories');
for (const c of T.categories) assert.ok(T.list.some(t => t.cat === c), 'category covered: ' + c);
assert.ok(T.list.filter(t => t.ats).length >= 4, 'ATS templates');
const cv = { personal: { name: '<script>alert(1)</script>', title: 'Dev', email: 'a@b.com', phone: '123', city: 'Riyadh', country: 'SA', linkedin: 'javascript:alert(1)', photo: '' },
  summary: 'Summary <b>x</b>', experience: [{ role: 'Dev', company: 'Co', start: '2020', end: '', desc: 'Built\nShipped', achievements: 'Grew 30%' }],
  education: [{ school: 'Uni', degree: 'BSc', field: 'CS', year: '2019' }],
  skills: [{ name: 'JS', level: 90 }], courses: [], languages: [{ name: 'Arabic', level: 'Native' }],
  extras: { projects: [{ title: 'P', desc: 'D' }] }, hiddenSections: {} };
for (const tpl of T.list) {
  for (const lang of ['ar', 'en']) {
    const html = T.render(cv, tpl, { lang, showPhoto: true });
    assert.ok(html.includes('cv-page'), tpl.id + ' renders');
    assert.ok(!html.includes('<script>alert'), tpl.id + ' escapes XSS');
    assert.ok(!html.includes('href="javascript:'), tpl.id + ' blocks js url');
    assert.ok(html.includes(lang === 'ar' ? 'الخبرات العملية' : 'Work Experience'), tpl.id + ' labels ' + lang);
  }
}
const hidden = T.render({ ...cv, hiddenSections: { skills: true } }, T.list[0], { lang: 'en' });
assert.ok(!hidden.includes('>Skills<'), 'hidden section respected');
console.log('ALL TESTS PASSED: 24 templates x2 languages, 12 categories, XSS escaping, hidden sections');

// DOCX: real OOXML zip, editable document.xml, escaped content
const docxSrc = fs.readFileSync(new URL('../js/docx.js', import.meta.url), 'utf8');
const mod = { exports: {} };
new Function('module', 'window', docxSrc)(mod, {});
const blob = mod.exports.generate(cv, 'en');
const buf = Buffer.from(await blob.arrayBuffer());
assert.equal(buf.subarray(0, 2).toString(), 'PK', 'docx is a zip');
assert.ok(buf.includes(Buffer.from('word/document.xml')), 'docx has document.xml');
assert.ok(!buf.includes(Buffer.from('<script>alert')), 'docx escapes XSS');
console.log('DOCX OK:', buf.length, 'bytes');

// API: without a server key it must refuse honestly (503), never leak
delete process.env.GEMINI_API_KEY;
const { default: handler } = await import('../api/ai.js');
let status = 0, body = null;
const res = { setHeader() {}, status(c) { status = c; return this; }, json(o) { body = o; return this; }, end() { return this; } };
await handler({ method: 'POST', headers: { host: 'x.test' }, body: { task: 'summary', lang: 'ar', payload: 'test' } }, res);
assert.equal(status, 503, 'api 503 without key');
assert.equal(body.error, 'ai_not_configured');
let status2 = 0;
const res2 = { setHeader() {}, status(c) { status2 = c; return this; }, json() { return this; }, end() { return this; } };
await handler({ method: 'GET', headers: { host: 'x.test' } }, res2);
assert.equal(status2, 405, 'api rejects GET');
console.log('API OK: 503 ai_not_configured without key, 405 on GET');
