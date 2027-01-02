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

## Product previews and checks

From the project root, use Node.js 22 or later after changing the catalogue, page template or product photos.

1. Run `node build-previews.cjs` to generate the product pages under `dist/p/`. Include them in the deployment so link previews work without running JavaScript.
2. Run `node offline/build.cjs` to refresh the standalone HTML.
3. Run `node build-previews.cjs --check` and `node test.cjs` to check the generated pages, store number, enquiry text, selected variants and image links locally. These tests send no messages.

Each product and colour has a stable public URL. The link opens the corresponding product with the selected colour. Dimensions, quantity, negotiation terms and customer notes appear only in the chat draft. If the public domain changes, update `previewRoot` in `dist/store.js` and regenerate both builds. The offline copy also links to the hosted previews.

## WhatsApp

Select Buy or Negotiate and choose the product options. The green button opens a draft in the store’s WhatsApp chat at +91 62030 17653. The draft includes the product link. WhatsApp controls whether it shows the thumbnail. Review the draft and tap Send in WhatsApp. To send the actual photo as an attachment, use Save photo and attach it in the chat. Copy message remains a separate text-only action.
