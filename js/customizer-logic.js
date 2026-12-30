(function (root, factory) {
  const customizer = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = customizer;
  } else {
    root.SneakerCustomizer = customizer;
  }
})(globalThis, function () {
  const BASE_PRICE = 8999;
  const PREMIUM_SOLE_PRICE = 1500;
  const MATERIAL_PRICES = Object.freeze({
    Canvas: 0,
    Suede: 2000,
    Leather: 3500,
  });

  function validateMaterial(material) {
    return Object.hasOwn(MATERIAL_PRICES, material);
  }

  function validateSize(size) {
    const parsedSize = typeof size === "string" && /^\d+$/.test(size)
      ? Number(size)
      : size;
    return Number.isInteger(parsedSize) && parsedSize >= 36 && parsedSize <= 47;
  }

  function calculatePrice(material, premiumSole) {
    if (!validateMaterial(material)) {
      throw new RangeError("Choose Canvas, Suede, or Leather.");
    }
    if (typeof premiumSole !== "boolean") {
      throw new TypeError("Premium sole selection must be a boolean.");
    }

    const materialPrice = MATERIAL_PRICES[material];
    const premiumSolePrice = premiumSole ? PREMIUM_SOLE_PRICE : 0;
    return {
      basePrice: BASE_PRICE,
      materialPrice,
      premiumSolePrice,
      total: BASE_PRICE + materialPrice + premiumSolePrice,
    };
  }

  return Object.freeze({
    BASE_PRICE,
    MATERIAL_PRICES,
    PREMIUM_SOLE_PRICE,
    calculatePrice,
    validateMaterial,
    validateSize,
  });
});
