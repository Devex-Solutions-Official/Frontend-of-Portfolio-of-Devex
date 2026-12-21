# Project Screenshots

Store optimized `.webp` screenshots here for use in `client/src/data/projects.js`.

## How to add or update screenshots

1. Drop raw `.png`, `.jpg`, `.jpeg`, or `.webp` screenshots into `client/src/assets/projects/`.
   - Include `mobile` in the filename (or use a portrait aspect ratio) for mobile screenshots so they resize to max `800px` wide.
   - Desktop screenshots resize to max `1600px` wide.
2. Run the optimizer from `client/`:
   ```bash
   npm run images
   ```
   This moves the original files into `client/src/assets/projects/originals/` (never imported by the app) and outputs optimized `.webp` files (target under ~200 KB) with kebab-case filenames.
3. Add or update the filename entry in the `images` array for the project in `client/src/data/projects.js`.

## Current screenshots

- `underpure-homepage.webp`
- `underpure-productpage.webp`
- `underpure-mobile-product-detail.webp`
- `quickbite-homepage.webp`
- `quickbite-menu-page.webp`
- `quickbite-tracking-page.webp`
