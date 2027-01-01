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

From the extracted project root, use Node.js 22 or later to run `node offline/build.cjs` after edits. This regenerates the standalone HTML. Run `node test.cjs` to verify both builds. The tests check the store number, enquiry text, selected options and photo downloads locally without sending messages.

## WhatsApp

Select Buy or Negotiate and choose the product options. The green button opens a draft in the store’s WhatsApp chat at +91 62030 17653. Review the draft and tap Send in WhatsApp. To include a photo, use Save photo first and attach it in the chat. Copy message remains available separately.
