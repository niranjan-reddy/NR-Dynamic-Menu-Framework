const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..', '..');
const sample = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(__dirname, 'app', 'cart.service.ts'), 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, experimentalDecorators: true }
}).outputText;
const context = { exports: {}, require: name => name === '@angular/core' ? { Injectable: () => value => value } : require(name) };
vm.runInNewContext(js, context);
const { CartService, PRODUCTS } = context.exports;
const cart = new CartService();
cart.add(PRODUCTS[0]);
cart.add(PRODUCTS[0]);
cart.add(PRODUCTS[1]);
assert.equal(cart.count, 3);
assert.equal(cart.total, 39);
cart.remove(PRODUCTS[0]);
assert.equal(cart.total, 25);
cart.remove(PRODUCTS[0]);
cart.remove(PRODUCTS[0]);
assert.equal(cart.count, 1);
assert.equal(cart.lines.length, 1);

const dom = new JSDOM('<div id="menu"></div>', { url: 'https://example.test/' });
global.fetch = async url => ({
  ok: true,
  json: async () => JSON.parse(fs.readFileSync(path.join(sample, 'public', new URL(url, 'https://example.test/').pathname.slice(1)), 'utf8'))
});
const { createMenu } = require(path.join(root, 'dist', 'index.js'));
(async () => {
  let target;
  const controller = await createMenu(dom.window.document.querySelector('#menu'), {
    onNavigate: (item, event) => { target = item.href; event.preventDefault(); }
  });
  assert.ok(dom.window.document.querySelectorAll('button').length >= 4);
  const link = dom.window.document.querySelector('a[href="/category/coffee"]');
  assert.ok(link);
  link.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(target, '/category/coffee');
  controller.destroy();
  assert.equal(dom.window.document.querySelector('nav'), null);
  console.log('Cart and nested menu smoke tests passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });