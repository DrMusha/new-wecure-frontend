const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, "../lib/money.ts"), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const context = { exports: {} };
vm.runInNewContext(source, context);
const { cartSubtotal } = context.exports;

test("the bag subtotal never has more than two decimals", () => {
  assert.equal(cartSubtotal([{ price: 35.1, quantity: 3 }]), 105.3);
  assert.equal(cartSubtotal([{ price: 0.1, quantity: 1 }, { price: 0.2, quantity: 1 }]), 0.3);
  assert.equal(cartSubtotal([{ price: 35, quantity: 2 }]), 70);
  assert.equal(cartSubtotal([]), 0);
});
