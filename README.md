# SneakerStudio

SneakerStudio is an interactive browser-based sneaker customizer for creating fictional NOVA-01 sneaker designs. Users can select a color palette, customize individual sneaker components, choose an upper material and shoe size, view a live price breakdown, and save their designs in a personal browser collection.

## Features

- Live sneaker preview with customizable body, lace, sole, and accent colors
- Preset color choices plus individual color controls for every component
- Upper material selection: Canvas, Suede, or Leather
- EU shoe size selection from 36 through 47
- Optional premium sole
- Dynamic EUR price calculation
- Design naming and validation
- Saved-design collection with live item counts
- Reopen/edit and delete actions for saved designs
- Scroll-driven NOVA-01 showcase with a static reduced-motion presentation
- Responsive Neon Streetwear interface
- Accessible form labels, validation messages, focus states, and keyboard-friendly controls

## Neon Streetwear Design Concept

SneakerStudio uses a dark, futuristic visual identity inspired by neon streetwear. The interface combines deep black backgrounds, violet and electric-blue accents, glowing details, bold typography, and smooth hover and transition effects. The NOVA-01 artwork acts as a live studio canvas, making color changes immediately visible.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`
- Node.js `node:test` for automated tests

No frontend framework, build tool, or external runtime package is required.

## Business Rules and Pricing

The NOVA-01 design uses the following pricing rules:

| Option | Price |
| --- | ---: |
| Base sneaker | €89.99 |
| Canvas upper | €0.00 |
| Suede upper | €20.00 |
| Leather upper | €35.00 |
| Premium sole | €15.00 |

Additional validation rules:

- A design name is required and may contain no more than 40 characters.
- A shoe size must be an integer from EU 36 to EU 47.
- Only Canvas, Suede, and Leather are accepted as upper materials.
- Stored colors must use six-digit hexadecimal values.
- Saved designs must have the price calculated from the selected material and sole option.
- Invalid or corrupted stored collection data is ignored.

## CRUD with localStorage

SneakerStudio stores the saved collection under the `sneakerstudio.collection` localStorage key. The browser-side storage module supports:

- **Create:** Add a validated, uniquely identified design to the collection.
- **Read:** Load and validate designs from the browser collection.
- **Update:** Reopen a design in the customizer and save changes to the existing entry.
- **Delete:** Remove a design after confirmation.

Designs remain in the browser that created them and are not synchronized with a backend or another browser.

## Installation

### Requirements

- A modern browser
- Optional: Node.js 18 or newer for running the tests

### Local setup

1. Clone the repository:

   ```bash
   git clone https://github.com/Mo2929/sneakerstudio.git
   cd sneakerstudio
   ```

2. Open `index.html` directly in your browser, or serve the project through a local static server:

   ```bash
   # Python 3
   python -m http.server 8000
   ```

   Then visit `http://localhost:8000`.

   With Node.js installed, another option is:

   ```bash
   npx serve .
   ```

## Running Tests

From the project root, run:

```bash
node --test
```

The test suite covers customizer pricing and validation, plus localStorage collection create, read, update, and delete behavior.

## Live Website

https://mo2929.github.io/sneakerstudio/

## Repository

https://github.com/Mo2929/sneakerstudio

## Known Limitations

- There are no user accounts or sign-in functionality.
- There are no real payments or checkout processing.
- Designs are stored locally in the current browser.
- Designs are not synchronized across devices or browsers.
- Clearing browser storage removes the saved collection.

## License

This project is licensed under the [MIT License](LICENSE).
