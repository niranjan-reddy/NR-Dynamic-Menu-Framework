const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { createMenu } = require('../dist/index.js');

const map = {
  version: '1.0',
  items: [
    { id: 'home', label: 'Home', href: '/home' },
    { id: 'group', label: 'Products', children: [
      { id: 'detail', label: 'Details', href: '/products/detail' }
    ] }
  ]
};
const config = { version: '1.0', layout: 'sidebar' };

function setup(menuMap = map, menuConfig = config) {
  const dom = new JSDOM('<!doctype html><div id="menu"></div>', { url: 'https://example.test/' });
  global.window = dom.window;
  global.document = dom.window.document;
  global.fetch = async (url) => ({
    ok: true,
    json: async () => url.includes('config') ? menuConfig : menuMap
  });
  return dom.window.document.querySelector('#menu');
}

test('renders nested links and toggles a branch', async () => {
  const container = setup();
  const menu = await createMenu(container);
  assert.equal(container.querySelector('a[href="/home"]').textContent.trim(), 'Home');
  assert.ok(container.querySelector('a[href="/products/detail"]'));
  const toggle = container.querySelector('[aria-expanded]');
  assert.ok(toggle);
  const before = toggle.getAttribute('aria-expanded');
  toggle.click();
  assert.notEqual(toggle.getAttribute('aria-expanded'), before);
  menu.destroy();
  assert.equal(container.querySelector('nav'), null);
});

test('router callback can intercept navigation', async () => {
  const container = setup();
  let selected;
  await createMenu(container, { onNavigate(item, event) { selected = item.id; event.preventDefault(); } });
  const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
  container.querySelector('a[href="/home"]').dispatchEvent(event);
  assert.equal(selected, 'home');
  assert.equal(event.defaultPrevented, true);
});

test('rejects unsafe URLs and duplicate IDs', async () => {
  let container = setup({ version: '1.0', items: [{ id: 'x', label: 'X', href: 'javascript:alert(1)' }] });
  await assert.rejects(createMenu(container));
  container = setup({ version: '1.0', items: [{ id: 'x', label: 'X' }, { id: 'x', label: 'Y' }] });
  await assert.rejects(createMenu(container));
});

test('treats labels as text and reports failed requests', async () => {
  const container = setup({ version: '1.0', items: [{ id: 'x', label: '<img src=x onerror=alert(1)>', href: '/' }] });
  await createMenu(container);
  assert.equal(container.querySelector('img'), null);
  assert.match(container.textContent, /<img/);
  global.fetch = async () => ({ ok: false, status: 404 });
  await assert.rejects(createMenu(container));
});

test('hamburger and nested sections expand independently', async () => {
  const container = setup(map, { version: '1.0', layout: 'hamburger' });
  await createMenu(container);
  const toggles = container.querySelectorAll('button[aria-expanded]');
  assert.equal(toggles.length, 2);
  for (const toggle of toggles) {
    const panel = container.querySelector(`#${toggle.getAttribute('aria-controls')}`);
    assert.equal(panel.hidden, true);
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(panel.hidden, false);
  }
});

test('rejects mismatched versions and unsafe styling', async () => {
  let container = setup(map, { version: '2.0' });
  await assert.rejects(createMenu(container), /version/i);
  container = setup(map, { version: '1.0', colors: { text: 'red;display:none' } });
  await assert.rejects(createMenu(container), /color/i);
});