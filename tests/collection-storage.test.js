const test = require("node:test");
const assert = require("node:assert/strict");
const {
  STORAGE_KEY,
  createDesign,
  deleteDesign,
  getDesigns,
  updateDesign,
  validateDesign,
  validateDesignName,
} = require("../js/collection-storage.js");
const { calculatePrice } = require("../js/customizer-logic.js");

function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    getOther(key) {
      return values.get(key);
    },
  };
}

function makeDesign(overrides = {}) {
  const material = overrides.material || "Canvas";
  const premiumSole = overrides.premiumSole ?? false;
  const totalPrice = ["Canvas", "Suede", "Leather"].includes(material)
    && typeof premiumSole === "boolean"
    ? calculatePrice(material, premiumSole).total
    : 8999;
  return {
    name: "Night runner",
    colors: {
      body: "#7c5cff",
      laces: "#f8fafc",
      sole: "#f8fafc",
      accents: "#00d4ff",
    },
    material,
    size: "42",
    premiumSole,
    totalPrice,
    ...overrides,
  };
}

test("creates uniquely identified designs without overwriting unrelated storage", () => {
  const storage = createMemoryStorage({ theme: "neon" });
  const design = createDesign(storage, makeDesign(), () => "design-1");

  assert.equal(design.id, "design-1");
  assert.deepEqual(getDesigns(storage), [design]);
  assert.equal(storage.getOther("theme"), "neon");
});

test("retries generated identifiers that already exist", () => {
  const storage = createMemoryStorage();
  const identifiers = ["design-1", "design-1", "design-2"];
  const nextId = () => identifiers.shift();
  createDesign(storage, makeDesign(), nextId);
  createDesign(storage, makeDesign({ name: "Second pair" }), nextId);

  assert.deepEqual(getDesigns(storage).map((design) => design.id), ["design-1", "design-2"]);
});

test("reads valid stored designs", () => {
  const storage = createMemoryStorage();
  createDesign(storage, makeDesign(), () => "design-1");

  assert.equal(getDesigns(storage).length, 1);
});

test("updates an existing design without creating a duplicate", () => {
  const storage = createMemoryStorage();
  createDesign(storage, makeDesign(), () => "design-1");
  const changedDesign = makeDesign({
    name: "After dark",
    material: "Leather",
    premiumSole: true,
    totalPrice: calculatePrice("Leather", true).total,
  });

  const updated = updateDesign(storage, "design-1", changedDesign);
  assert.equal(updated.id, "design-1");
  assert.equal(updated.name, "After dark");
  assert.equal(getDesigns(storage).length, 1);
});

test("deletes a design by its identifier", () => {
  const storage = createMemoryStorage();
  createDesign(storage, makeDesign(), () => "design-1");

  assert.equal(deleteDesign(storage, "design-1"), true);
  assert.deepEqual(getDesigns(storage), []);
  assert.equal(deleteDesign(storage, "design-1"), false);
});

test("validates names and every saved customization value", () => {
  assert.equal(validateDesignName("  "), false);
  assert.equal(validateDesignName("a".repeat(41)), false);
  assert.equal(validateDesignName("a".repeat(40)), true);
  assert.equal(validateDesignName("  Custom  "), true);
  assert.equal(validateDesign(makeDesign()), true);
  assert.equal(validateDesign(makeDesign({ material: "Nylon" })), false);
  assert.equal(validateDesign(makeDesign({ size: "35" })), false);
  assert.equal(validateDesign(makeDesign({ premiumSole: "yes" })), false);
  assert.equal(validateDesign(makeDesign({
    colors: { ...makeDesign().colors, body: "red" },
  })), false);
  assert.equal(validateDesign(makeDesign({ totalPrice: 1 })), false);
  assert.throws(() => createDesign(createMemoryStorage(), makeDesign({ name: "" })), TypeError);
});

test("returns an empty collection for corrupted or invalid stored data", () => {
  const corrupt = createMemoryStorage({ [STORAGE_KEY]: "not-json" });
  assert.deepEqual(getDesigns(corrupt), []);
  assert.equal(corrupt.getOther(STORAGE_KEY), "not-json");

  const invalidDesign = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify([makeDesign({ material: "Nylon" })]),
  });
  assert.deepEqual(getDesigns(invalidDesign), []);

  const invalidId = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify([{ ...makeDesign(), id: "x".repeat(129) }]),
  });
  assert.deepEqual(getDesigns(invalidId), []);
});
