const test = require("node:test");
const assert = require("node:assert/strict");
const {
  BASE_PRICE,
  MATERIAL_PRICES,
  PREMIUM_SOLE_PRICE,
  calculatePrice,
  validateMaterial,
  validateSize,
} = require("../js/customizer-logic.js");

test("validates all supported material prices", () => {
  assert.deepEqual(MATERIAL_PRICES, {
    Canvas: 0,
    Suede: 2000,
    Leather: 3500,
  });
  for (const [material, price] of Object.entries(MATERIAL_PRICES)) {
    assert.equal(validateMaterial(material), true);
    assert.equal(calculatePrice(material, false).materialPrice, price);
    assert.equal(calculatePrice(material, false).total, BASE_PRICE + price);
  }
});

test("rejects invalid material selections", () => {
  for (const material of ["", "canvas", "Nylon", null]) {
    assert.equal(validateMaterial(material), false);
    assert.throws(() => calculatePrice(material, false), RangeError);
  }
});

test("adds the premium sole price to the total", () => {
  const result = calculatePrice("Canvas", true);
  assert.equal(result.premiumSolePrice, PREMIUM_SOLE_PRICE);
  assert.equal(result.total, BASE_PRICE + PREMIUM_SOLE_PRICE);
});

test("validates sizes from 36 through 47", () => {
  for (let size = 36; size <= 47; size += 1) {
    assert.equal(validateSize(size), true);
    assert.equal(validateSize(String(size)), true);
  }
});

test("rejects sizes outside 36 through 47 and malformed values", () => {
  for (const size of [35, 48, 36.5, "", "35", "48", "36.5", "shoe", null]) {
    assert.equal(validateSize(size), false);
  }
});
