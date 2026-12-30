const colorSwatches = document.querySelectorAll(".color-swatch");
const sneakerIllustrations = document.querySelectorAll(".sneaker-illustration, .small-sneaker");
const componentColorInputs = document.querySelectorAll("[data-component]");
const materialSelect = document.querySelector("#material");
const sizeSelect = document.querySelector("#size");
const premiumSoleCheckbox = document.querySelector("#premium-sole");
const currentYear = document.querySelector("#current-year");
const currencyFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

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
  }
});

const sizeError = document.querySelector("#size-error");
sizeSelect.addEventListener("change", () => {
  const valid = window.SneakerCustomizer.validateSize(sizeSelect.value);
  setValidation(sizeSelect, sizeError, valid, "Choose a shoe size from 36 to 47.");
});

premiumSoleCheckbox.addEventListener("change", updatePrice);

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}
