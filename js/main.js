const colorSwatches = document.querySelectorAll(".color-swatch");
const sneakerIllustrations = document.querySelectorAll(".sneaker-illustration, .small-sneaker, .showcase-sneaker");
const componentColorInputs = document.querySelectorAll("[data-component]");
const materialSelect = document.querySelector("#material");
const sizeSelect = document.querySelector("#size");
const premiumSoleCheckbox = document.querySelector("#premium-sole");
const currentYear = document.querySelector("#current-year");
const designNameInput = document.querySelector("#design-name");
const saveDesignButton = document.querySelector("#save-design");
const cancelEditButton = document.querySelector("#cancel-edit");
const designNameError = document.querySelector("#design-name-error");
const saveHint = document.querySelector("#save-hint");
const savedDesignsContainer = document.querySelector("#saved-designs");
const emptyCollection = document.querySelector("#empty-collection");
const collectionCount = document.querySelector("#collection-count");
const collectionError = document.querySelector("#collection-error");
const collectionStorage = window.SneakerCollectionStorage;
const scrollShowcase = document.querySelector("[data-scroll-showcase]");
const sneakerArtwork = document.querySelector("#sneaker-artwork");
const currencyFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});
let editingDesignId = null;
let hasAttemptedSave = false;

function formatPrice(cents) {
  return currencyFormatter.format(cents / 100);
}

function setSneakerColor(component, color) {
  const variableNames = {
    body: ["--shoe-color", "--body-highlight"],
    laces: ["--lace-color"],
    sole: ["--sole-color", "--sole-highlight"],
    accents: ["--accent-color"],
  };
  const variables = variableNames[component];

  if (!variables) {
    throw new RangeError(`Unknown sneaker component: ${component}`);
  }

  sneakerIllustrations.forEach((sneaker) => {
    sneaker.style.setProperty(variables[0], color);
    if (variables[1]) {
      sneaker.style.setProperty(variables[1], `color-mix(in srgb, ${color} 68%, white)`);
    }
  });
}

function updateBodyColor(color) {
  const bodyInput = document.querySelector('[data-component="body"]');
  if (bodyInput) {
    bodyInput.value = color;
  }

  colorSwatches.forEach((swatch) => {
    const isSelected = swatch.dataset.color?.toLowerCase() === color.toLowerCase();
    swatch.classList.toggle("selected", isSelected);
    swatch.setAttribute("aria-pressed", String(isSelected));
  });

  setSneakerColor("body", color);
}

function updatePrice() {
  const result = window.SneakerCustomizer.calculatePrice(
    materialSelect.value,
    premiumSoleCheckbox.checked,
  );
  const materialPrice = window.SneakerCustomizer.MATERIAL_PRICES[materialSelect.value];

  document.querySelector("#material-price").textContent =
    `${materialSelect.value} · ${formatPrice(materialPrice)}`;
  document.querySelector("#premium-price").textContent =
    formatPrice(result.premiumSolePrice);
  document.querySelector("#total-price").textContent = formatPrice(result.total);
}

function getCurrentDesign() {
  const colors = {};
  componentColorInputs.forEach((input) => {
    colors[input.dataset.component] = input.value;
  });
  const price = window.SneakerCustomizer.calculatePrice(
    materialSelect.value,
    premiumSoleCheckbox.checked,
  );
  return {
    name: designNameInput.value,
    colors,
    material: materialSelect.value,
    size: sizeSelect.value,
    premiumSole: premiumSoleCheckbox.checked,
    totalPrice: price.total,
  };
}

function setEditingDesign(design) {
  editingDesignId = design.id;
  designNameInput.value = design.name;
  materialSelect.value = design.material;
  sneakerArtwork.dataset.material = design.material;
  sizeSelect.value = String(design.size);
  premiumSoleCheckbox.checked = design.premiumSole;
  componentColorInputs.forEach((input) => {
    const color = design.colors[input.dataset.component];
    input.value = color;
    if (input.dataset.component === "body") {
      updateBodyColor(color);
    } else {
      setSneakerColor(input.dataset.component, color);
    }
  });
  updatePrice();
  setValidation(materialSelect, materialError, true, "");
  setValidation(sizeSelect, sizeError, true, "");
  hasAttemptedSave = false;
  designNameInput.setAttribute("aria-invalid", "false");
  designNameError.textContent = "";
  saveDesignButton.firstChild.textContent = "Update your design ";
  cancelEditButton.hidden = false;
  saveHint.textContent = "Editing a saved design. Saving updates it in your collection.";
  document.querySelector("#customize").scrollIntoView({ behavior: "smooth" });
  designNameInput.focus({ preventScroll: true });
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderDesigns() {
  let designs;
  try {
    designs = collectionStorage.getDesigns(window.localStorage);
  } catch (error) {
    collectionError.textContent = "Your collection could not be loaded from this browser.";
    collectionError.hidden = false;
    console.error("Could not load sneaker collection:", error);
    return;
  }
  collectionError.hidden = true;
  savedDesignsContainer.replaceChildren();
  emptyCollection.hidden = designs.length > 0;
  collectionCount.textContent = `${designs.length} ${designs.length === 1 ? "DESIGN" : "DESIGNS"}`;

  designs.forEach((design) => {
    const card = document.createElement("article");
    card.className = "saved-design-card";
    const header = document.createElement("div");
    header.className = "saved-design-header";
    header.append(createTextElement("h3", "saved-design-name", design.name));
    header.append(createTextElement("strong", "saved-design-price", formatPrice(design.totalPrice)));

    const colorList = document.createElement("div");
    colorList.className = "saved-design-colors";
    colorList.setAttribute("role", "group");
    colorList.setAttribute("aria-label", "Design colors");
    collectionStorage.COLOR_COMPONENTS.forEach((component) => {
      const color = document.createElement("span");
      color.className = "saved-color";
      color.style.backgroundColor = design.colors[component];
      color.setAttribute("role", "img");
      color.setAttribute("aria-label", `${component}: ${design.colors[component]}`);
      colorList.append(color);
    });

    const details = document.createElement("dl");
    details.className = "saved-design-details";
    [
      ["Material", design.material],
      ["Size", `EU ${design.size}`],
      ["Premium sole", design.premiumSole ? "Yes" : "No"],
    ].forEach(([label, value]) => {
      const row = document.createElement("div");
      row.append(createTextElement("dt", "", label));
      row.append(createTextElement("dd", "", value));
      details.append(row);
    });

    const actions = document.createElement("div");
    actions.className = "saved-design-actions";
    const editButton = createTextElement("button", "edit-design", "Reopen / edit");
    editButton.type = "button";
    editButton.addEventListener("click", () => setEditingDesign(design));
    const deleteButton = createTextElement("button", "delete-design", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      if (!window.confirm(`Delete "${design.name}" from your collection?`)) {
        return;
      }
      try {
        if (collectionStorage.deleteDesign(window.localStorage, design.id)) {
          if (editingDesignId === design.id) {
            resetEditingState();
          }
          renderDesigns();
        }
      } catch (error) {
        collectionError.textContent = "This design could not be deleted. Please try again.";
        collectionError.hidden = false;
        console.error("Could not delete sneaker design:", error);
      }
    });
    actions.append(editButton, deleteButton);
    card.append(header, colorList, details, actions);
    savedDesignsContainer.append(card);
  });
}

function resetEditingState() {
  editingDesignId = null;
  hasAttemptedSave = false;
  designNameInput.setAttribute("aria-invalid", "false");
  designNameError.textContent = "";
  saveDesignButton.firstChild.textContent = "Save your design ";
  cancelEditButton.hidden = true;
  saveHint.textContent = "Choose a size and name to save your design.";
}

function setValidation(select, messageElement, isValid, message) {
  select.setAttribute("aria-invalid", String(!isValid));
  messageElement.textContent = isValid ? "" : message;
}

colorSwatches.forEach((swatch) => {
  swatch.addEventListener("click", () => {
    if (swatch.dataset.color) {
      updateBodyColor(swatch.dataset.color);
    }
  });
});

componentColorInputs.forEach((input) => {
  input.addEventListener("input", () => {
    const component = input.dataset.component;
    if (component === "body") {
      updateBodyColor(input.value);
    } else {
      setSneakerColor(component, input.value);
    }
  });
});

const materialError = document.querySelector("#material-error");
materialSelect.addEventListener("change", () => {
  const valid = window.SneakerCustomizer.validateMaterial(materialSelect.value);
  setValidation(materialSelect, materialError, valid, "Choose Canvas, Suede, or Leather.");
  if (valid) {
    updatePrice();
    sneakerArtwork.dataset.material = materialSelect.value;
  }
});

const sizeError = document.querySelector("#size-error");
sizeSelect.addEventListener("change", () => {
  const valid = window.SneakerCustomizer.validateSize(sizeSelect.value);
  setValidation(sizeSelect, sizeError, valid, "Choose a shoe size from 36 to 47.");
});

premiumSoleCheckbox.addEventListener("change", updatePrice);

function validateForm() {
  hasAttemptedSave = true;
  const nameValid = collectionStorage.validateDesignName(designNameInput.value);
  designNameInput.setAttribute("aria-invalid", String(!nameValid));
  designNameError.textContent = nameValid
    ? ""
    : "Enter a name of 1 to 40 characters.";
  const materialValid = window.SneakerCustomizer.validateMaterial(materialSelect.value);
  const sizeValid = window.SneakerCustomizer.validateSize(sizeSelect.value);
  setValidation(materialSelect, materialError, materialValid, "Choose Canvas, Suede, or Leather.");
  setValidation(sizeSelect, sizeError, sizeValid, "Choose a shoe size from 36 to 47.");
  return nameValid && materialValid && sizeValid;
}

saveDesignButton.addEventListener("click", () => {
  collectionError.hidden = true;
  if (!validateForm()) {
    saveHint.textContent = "Check the highlighted fields before saving.";
    [materialSelect, sizeSelect, designNameInput]
      .find((field) => field.getAttribute("aria-invalid") === "true")
      ?.focus();
    return;
  }

  try {
    const design = getCurrentDesign();
    const successMessage = editingDesignId
      ? "Your design has been updated."
      : "Your design has been saved to your collection.";
    if (editingDesignId) {
      collectionStorage.updateDesign(window.localStorage, editingDesignId, design);
    } else {
      collectionStorage.createDesign(window.localStorage, design);
    }
    resetEditingState();
    saveHint.textContent = successMessage;
    designNameInput.value = "";
    renderDesigns();
  } catch (error) {
    collectionError.textContent = "Your design could not be saved. Please try again.";
    collectionError.hidden = false;
    console.error("Could not save sneaker design:", error);
  }
});

cancelEditButton.addEventListener("click", () => {
  resetEditingState();
  designNameInput.value = "";
  designNameError.textContent = "";
});

designNameInput.addEventListener("input", () => {
  const valid = collectionStorage.validateDesignName(designNameInput.value);
  const showError = !valid && (designNameInput.value.length > 0 || hasAttemptedSave);
  designNameInput.setAttribute("aria-invalid", String(showError));
  designNameError.textContent = showError ? "Enter a name of 1 to 40 characters." : "";
});

renderDesigns();

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (scrollShowcase && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let showcaseFrameRequested = false;

  function updateScrollShowcase() {
    showcaseFrameRequested = false;
    const scrollDistance = scrollShowcase.offsetHeight - window.innerHeight;
    const progress = scrollDistance > 0
      ? Math.min(1, Math.max(0, -scrollShowcase.getBoundingClientRect().top / scrollDistance))
      : 0;

    scrollShowcase.style.setProperty("--showcase-progress", progress.toFixed(3));
    scrollShowcase.style.setProperty("--showcase-scale", (1 + progress * 0.2).toFixed(3));
    scrollShowcase.style.setProperty("--showcase-y", `${(-progress * 18).toFixed(1)}px`);
    scrollShowcase.setAttribute("data-scroll-active", "");
  }

  function requestShowcaseFrame() {
    if (!showcaseFrameRequested) {
      showcaseFrameRequested = true;
      window.requestAnimationFrame(updateScrollShowcase);
    }
  }

  window.addEventListener("scroll", requestShowcaseFrame, { passive: true });
  window.addEventListener("resize", requestShowcaseFrame);
  updateScrollShowcase();
}
