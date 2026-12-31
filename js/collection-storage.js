(function (root, factory) {
  const customizer = typeof module === "object" && module.exports
    ? require("./customizer-logic.js")
    : root.SneakerCustomizer;
  const collectionStorage = factory(customizer);
  if (typeof module === "object" && module.exports) {
    module.exports = collectionStorage;
  } else {
    root.SneakerCollectionStorage = collectionStorage;
  }
})(globalThis, function (customizer) {
  const STORAGE_KEY = "sneakerstudio.collection";
  const COLOR_COMPONENTS = Object.freeze(["body", "laces", "sole", "accents"]);
  const HEX_COLOR = /^#[\da-f]{6}$/i;
  const DESIGN_NAME_MAX_LENGTH = 40;
  const DESIGN_ID_MAX_LENGTH = 128;

  function validateDesignName(name) {
    return typeof name === "string"
      && name.trim().length > 0
      && name.length <= DESIGN_NAME_MAX_LENGTH;
  }

  function validateDesignId(id) {
    return typeof id === "string" && id.length > 0 && id.length <= DESIGN_ID_MAX_LENGTH;
  }

  function validateDesign(design) {
    if (!design || typeof design !== "object" || Array.isArray(design)) {
      return false;
    }

    if (!validateDesignName(design.name)
      || !customizer.validateMaterial(design.material)
      || !customizer.validateSize(design.size)
      || typeof design.premiumSole !== "boolean"
      || !design.colors
      || typeof design.colors !== "object"
      || Array.isArray(design.colors)
      || Object.keys(design.colors).length !== COLOR_COMPONENTS.length
      || !COLOR_COMPONENTS.every((component) => HEX_COLOR.test(design.colors[component] || ""))) {
      return false;
    }

    const expectedPrice = customizer.calculatePrice(design.material, design.premiumSole).total;
    return Number.isSafeInteger(design.totalPrice) && design.totalPrice === expectedPrice;
  }

  function getDesigns(storage) {
    const storedValue = storage.getItem(STORAGE_KEY);
    if (storedValue === null) {
      return [];
    }

    try {
      const designs = JSON.parse(storedValue);
      if (!Array.isArray(designs) || !designs.every(validateDesign)) {
        return [];
      }
      const ids = new Set(designs.map((design) => design.id));
      if (ids.size !== designs.length
        || designs.some((design) => !validateDesignId(design.id))) {
        return [];
      }
      return designs;
    } catch {
      return [];
    }
  }

  function writeDesigns(storage, designs) {
    storage.setItem(STORAGE_KEY, JSON.stringify(designs));
    return designs;
  }

  function createDesign(storage, design, createId = () => globalThis.crypto.randomUUID()) {
    if (!validateDesign(design)) {
      throw new TypeError("Design details are invalid.");
    }

    const designs = getDesigns(storage);
    let id;
    do {
      id = createId();
    } while (!validateDesignId(id) || designs.some((item) => item.id === id));

    const savedDesign = {
      id,
      name: design.name.trim(),
      colors: { ...design.colors },
      material: design.material,
      size: Number(design.size),
      premiumSole: design.premiumSole,
      totalPrice: design.totalPrice,
    };
    writeDesigns(storage, [...designs, savedDesign]);
    return savedDesign;
  }

  function updateDesign(storage, id, design) {
    if (!validateDesignId(id) || !validateDesign(design)) {
      throw new TypeError("Design details are invalid.");
    }

    const designs = getDesigns(storage);
    const index = designs.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new RangeError("The design could not be found.");
    }

    const updatedDesign = {
      id,
      name: design.name.trim(),
      colors: { ...design.colors },
      material: design.material,
      size: Number(design.size),
      premiumSole: design.premiumSole,
      totalPrice: design.totalPrice,
    };
    designs[index] = updatedDesign;
    writeDesigns(storage, designs);
    return updatedDesign;
  }

  function deleteDesign(storage, id) {
    const designs = getDesigns(storage);
    const remainingDesigns = designs.filter((design) => design.id !== id);
    if (remainingDesigns.length === designs.length) {
      return false;
    }
    writeDesigns(storage, remainingDesigns);
    return true;
  }

  return Object.freeze({
    COLOR_COMPONENTS,
    DESIGN_NAME_MAX_LENGTH,
    STORAGE_KEY,
    createDesign,
    deleteDesign,
    getDesigns,
    updateDesign,
    validateDesign,
    validateDesignName,
  });
});
