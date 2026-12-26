# SneakerStudio Specification

## Purpose
SneakerStudio is an interactive web app that allows
users to customize fictional sneakers and save
their designs.

## Target Audience
Sneaker enthusiasts who enjoy creating unique
shoe designs.

## Visual Identity
Neon Streetwear:
- Dark background
- Purple and electric blue accents
- Smooth transitions
- Interactive sneaker preview

## Core Features
1. Customize sneaker colors.
2. Select materials and shoe size.
3. Calculate the total price.
4. Save designs in localStorage.
5. Edit and delete saved designs.

## Business Rules
1. Base price: €89.99.
2. Canvas: €0, suede: €20, leather: €35.
3. Premium sole: +€15.

## Validation
- Design name must not be empty.
- Shoe size must be between 36 and 47.
- Invalid material selections are rejected.

## Security
User-provided text must be displayed safely
using textContent.

## Out of Scope
- Real payments
- User accounts
- Backend database
- Real sneaker brands