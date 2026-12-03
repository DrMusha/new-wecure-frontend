const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const source = ts.transpileModule(
  fs.readFileSync(path.join(__dirname, "../lib/checkout-resume.ts"), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;

function loadResume() {
  const values = new Map();
  const context = {
    exports: {},
    window: { sessionStorage: { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) } },
    Date,
    Number,
    JSON,
  };
  vm.runInNewContext(source, context);
  return { api: context.exports, values };
}

function draft(activeStep = "delivery") {
  return { activeStep, delivery: { address: "1 Main Rd", city: "Lusaka", state: "Lusaka", country: "Zambia", phoneNumber: "0977000000" }, prescription: "", deliveryMethod: "delivery", branchId: "avondale", savedAt: Date.now() };
}

test("resumes a valid delivery draft", () => {
  const { api, values } = loadResume();
  values.set("wecure:checkout-resume:v1", JSON.stringify(draft()));
  assert.equal(api.getCheckoutResume().delivery.city, "Lusaka");
  assert.equal(api.resumeCheckoutStep(api.getCheckoutResume()), "delivery");
});

test("returns payment resumes to delivery so a new quote is required", () => {
  const { api, values } = loadResume();
  values.set("wecure:checkout-resume:v1", JSON.stringify(draft("payment")));
  assert.equal(api.resumeCheckoutStep(api.getCheckoutResume()), "delivery");
});

test("clears malformed checkout drafts", () => {
  const { api, values } = loadResume();
  values.set("wecure:checkout-resume:v1", JSON.stringify({ activeStep: "delivery", savedAt: Date.now() }));
  assert.equal(api.getCheckoutResume(), null);
  assert.equal(values.has("wecure:checkout-resume:v1"), false);
});
