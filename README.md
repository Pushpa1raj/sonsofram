# Sons of Ram Industries

## Open the website

Extract the complete ZIP. Open `dist/index.html` to preview the editable site or open `offline/Sons-of-Ram-Industries.html` for the self-contained version.

## Deploy

Publish the contents of `dist/` on a static HTTPS host. With a Git-based host, choose the static site preset, skip the build command and use `dist` as the output directory. No dependencies or keys are required. The existing Sites configuration is in `.openai/hosting.json`.

## Update the catalogue

- Edit `dist/index.html` for store details and navigation.
- Edit `dist/store.js` for products, dimensions, colours and WhatsApp messages. Update the phone number in both HTML and JavaScript if it changes.
- Edit `dist/style.css` and `dist/responsive.css` for layout.
- The website uses the photos, logo and fonts in `dist/assets/`. Keep the font licences alongside them. The original generated PNGs in `source-images/` include sample product grids and the storefront concept. Confirm stock, measurements, colours and store photos with the retailer before launch.

## Offline build and checks

From the extracted project root, use Node.js 22 or later to run `node offline/build.cjs` after edits. This regenerates the standalone HTML. Run `node test.cjs` to check file sharing and captions for this catalogue. The tests simulate sharing locally and send no messages.

## WhatsApp

On compatible phones, select Buy or Negotiate, choose options and tap Share photo & message. Select WhatsApp and the shop contact at +91 6203017653. If WhatsApp omits the caption, use Copy message. If the browser cannot share a file, save the product photo, open the store chat and attach the saved photo.
