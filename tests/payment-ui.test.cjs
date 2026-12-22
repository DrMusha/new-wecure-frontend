const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, "../lib/payment-ui.ts"), "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const context = { exports: {} };
vm.runInNewContext(source, context);
const ui = context.exports;

test("detects the network from the number prefix", () => {
  assert.equal(ui.detectNetwork("0966 123 456"), "MTN");
  assert.equal(ui.detectNetwork("+260 97 123 4567"), "Airtel");
  assert.equal(ui.detectNetwork("260771234567"), "Airtel");
  assert.equal(ui.detectNetwork("0955123456"), "Zamtel");
  assert.equal(ui.detectNetwork("09"), null);
  assert.equal(ui.detectNetwork("0211234567"), "unknown");
});

test("a complete number needs ten local digits on a known network", () => {
  assert.equal(ui.isCompleteMobileNumber("0977 544 123"), true);
  assert.equal(ui.isCompleteMobileNumber("097754412"), false);
  assert.equal(ui.isCompleteMobileNumber("0211234567"), false);
});

test("failures are explained in plain words", () => {
  assert.match(ui.friendlyPaymentFailure("ZynlePay needs the customer's last_name", "card"), /card payment wasn't completed/);
  assert.match(ui.friendlyPaymentFailure("Insufficient balance", "mobile_money"), /enough money/);
  assert.match(ui.friendlyPaymentFailure("Transaction timed out", "mobile_money"), /in time/);
  assert.match(ui.friendlyPaymentFailure(undefined, "mobile_money"), /wasn't approved/);
});

test("numbers display in local format", () => {
  assert.equal(ui.formatMobileNumber("260977544123"), "097 754 4123");
  assert.equal(ui.formatMobileNumber("12"), "12");
});
