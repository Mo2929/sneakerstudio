const colorSwatches = document.querySelectorAll(".color-swatch");
const sneakerIllustrations = document.querySelectorAll(".sneaker-illustration, .small-sneaker");
const currentYear = document.querySelector("#current-year");

colorSwatches.forEach((swatch) => {
  swatch.addEventListener("click", () => {
    const color = swatch.dataset.color;

    if (!color) {
      return;
    }

    colorSwatches.forEach((option) => {
      const isSelected = option === swatch;
      option.classList.toggle("selected", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
    });

    sneakerIllustrations.forEach((sneaker) => {
      sneaker.style.setProperty("--shoe-color", color);
    });
  });
});

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}
