import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../src/magikstudio/app.js', import.meta.url), 'utf8');
// Exercise user/OS preference changes without depending on animation timing.
function setup(reduce = false) {
  const element = () => {
    const classes = new Set(), attributes = new Map(), events = new Map();
    return {
      hidden: true, disabled: false, textContent: '', events,
      classList: { toggle(name, enabled) { if (enabled) classes.add(name); else classes.delete(name); }, contains: name => classes.has(name), remove: (...names) => names.forEach(name => classes.delete(name)) },
      setAttribute: (name, value) => attributes.set(name, value),
      getAttribute: name => attributes.get(name),
      addEventListener: (name, callback) => events.set(name, callback),
      querySelectorAll: () => [],
    };
  };
  const root = element(), toggle = element(), nav = element(), burger = element(), menu = element();
  const preference = { matches: reduce, addEventListener(type, fn) { this.changed = fn; } };
  const document = {
    documentElement: root, hidden: false, events: new Map(),
    querySelector: selector => ({ '.motion-toggle': toggle, '.burger': burger }[selector] ?? null),
    querySelectorAll: () => [],
    getElementById: id => id === 'nav' ? nav : menu,
    addEventListener(type, fn) { this.events.set(type, fn); },
  };
  vm.runInNewContext(source, {
    document, window: {}, scrollY: 0, addEventListener() {},
    matchMedia: query => query.includes('prefers-reduced-motion') ? preference : { matches: false, addEventListener() {} },
  });
  return {
    root, toggle, document,
    click: () => toggle.events.get('click')(),
    change(reduced) { preference.matches = reduced; preference.changed(); },
  };
}
test('system reduced motion starts with a static page and explicit status', () => {
  const { root, toggle } = setup(true);
  assert.equal(root.classList.contains('motion-paused'), true);
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(toggle.disabled, true);
  assert.equal(toggle.hidden, false);
});
test('manual pause survives OS preference changes until the visitor resumes', () => {
  const app = setup();
  app.click(); app.change(true); app.change(false);
  assert.equal(app.root.classList.contains('motion-paused'), true);
  assert.equal(app.toggle.disabled, false);
  app.click();
  assert.equal(app.root.classList.contains('motion-paused'), false);
  assert.equal(app.toggle.getAttribute('aria-pressed'), 'false');
});
test('system preference changes immediately stop and restore allowed motion', () => {
  const app = setup();
  app.change(true);
  assert.equal(app.root.classList.contains('motion-paused'), true);
  app.change(false);
  assert.equal(app.root.classList.contains('motion-paused'), false);
});
test('background document suspension follows page visibility', () => {
  const app = setup();
  app.document.hidden = true;
  app.document.events.get('visibilitychange')();
  assert.equal(app.root.classList.contains('page-hidden'), true);
  app.document.hidden = false;
  app.document.events.get('visibilitychange')();
  assert.equal(app.root.classList.contains('page-hidden'), false);
});
