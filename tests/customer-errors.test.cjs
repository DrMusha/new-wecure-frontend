const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function load(file, globals = {}) {
  const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, file), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const context = { exports: {}, Error, ...globals };
  vm.runInNewContext(source, context);
  return context.exports;
}

const { customerError, isPriceOutOfDate, isSessionExpired } = load("../lib/customer-errors.ts");
const { usableCredit } = load("../lib/money.ts");
const say = (message) => customerError(new Error(message), "Please try again.");

test("customers never see bare backend codes", () => {
  for (const code of ["conflict", "invalid input", "not found", "internal server error", "Request failed with 500", "", "write exception: E11000 mongo"]) {
    assert.equal(say(code), "Please try again.", code);
  }
});

test("the reason after a code is shown as a sentence", () => {
  assert.equal(say("conflict: this prescription is already used for another order"), "This prescription is already used for another order.");
});

test("network, sign-in and price problems are recognised", () => {
  assert.match(say("Failed to fetch"), /internet connection/);
  assert.equal(isSessionExpired(new Error("unauthorized")), true);
  assert.equal(isPriceOutOfDate(new Error("conflict: delivery quote has expired")), true);
  assert.equal(isPriceOutOfDate(new Error("conflict")), false);
});

test("credit pays for products and leaves K1", () => {
  assert.equal(usableCredit(500, 30, 36), 30);
  assert.equal(usableCredit(500, 30, 30), 29);
  assert.equal(usableCredit(12, 30, 36), 12);
  assert.equal(usableCredit(0, 30, 36), 0);
});
