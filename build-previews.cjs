const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const dist = path.join(__dirname, 'dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const template = read('index.html');
const source = read('store.js');
const catalogueEnd = source.indexOf('const types=');
assert(catalogueEnd > 0, 'Cannot find catalogue definitions');
const {products, availableColours, colours, productAsset, productLink} =
  vm.runInNewContext(source.slice(0, catalogueEnd) +
    '\n({products, availableColours, colours, productAsset, productLink})');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Read the original JPEG dimensions without resampling or adding build dependencies.
function dimensions(asset) {
  const jpg = fs.readFileSync(path.join(dist, 'assets', asset + '.jpg'));
  assert.equal(jpg.readUInt16BE(0), 0xffd8);
  for (let offset = 2; offset + 8 < jpg.length && jpg[offset] === 0xff;) {
    const marker = jpg[offset + 1];
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      return {width: jpg.readUInt16BE(offset + 7), height: jpg.readUInt16BE(offset + 5)};
    }
    if (marker === 0xda) break;
    offset += 2 + jpg.readUInt16BE(offset + 2);
  }
  throw new Error('Cannot read JPEG dimensions for ' + asset);
}

function productPage(product, colour, asset) {
  const title = escape(product.title + (colour ? ' — ' + colours[colour][0] : ''));
  const description = escape(product.sub + ' from Sons of Ram Industries, Patna. View the sample photo and ask about sizes and prices.');
  const url = productLink(product, colour);
  const image = new URL('/assets/' + asset + '.jpg', url).href;
  const {width, height} = dimensions(asset);
  const head = [
    '<title>' + title + ' | Sons of Ram Industries</title>',
    '<meta name="description" content="' + description + '">',
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Sons of Ram Industries">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:secure_url" content="' + image + '">',
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="' + width + '">',
    '<meta property="og:image:height" content="' + height + '">',
    '<meta property="og:image:alt" content="' + title + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + title + '">',
    '<meta name="twitter:description" content="' + description + '">',
    '<meta name="twitter:image" content="' + image + '">',
    '<link rel="preload" as="image" href="' + image + '">'
  ].join('\n');
  const catalogueTitle = template.match(/<title>(.*?)<\/title>/)[1];
  // Keep inline SVG fragments local to each page. Only the static asset paths change.
  return template
    .replace('<html lang="en-IN">', '<html lang="en-IN" data-preview="' + product.id +
      '" data-colour="' + colour + '" data-catalogue-title="' + catalogueTitle + '">')
    .replace(/<meta name="description".*>\n/, '')
    .replace(/<title>.*<\/title>/, () => head)
    .replace(/(src|srcset|href)="(assets\/|style\.css|responsive\.css|store\.js)/g, '$1="/$2')
    .replace('<body>', '<body>\n<noscript><h1>' + title + '</h1><img src="' + image +
      '" alt="' + title + '" width="' + width + '" height="' + height +
      '" style="max-width:100%;height:auto"></noscript>');
}

const generated = new Set();
for (const product of products) {
  for (const colour of availableColours[product.id] || ['']) {
    const asset = productAsset(product, colour);
    assert.match(asset, /^[a-z0-9-]+$/);
    assert(!generated.has(asset), 'Duplicate preview path ' + asset);
    const dir = path.join(dist, 'p', asset);
    const file = path.join(dir, 'index.html');
    const html = productPage(product, colour, asset);
    if (process.argv.includes('--check')) {
      assert(fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html, 'Run node build-previews.cjs for ' + asset);
    } else {
      fs.mkdirSync(dir, {recursive: true});
      fs.writeFileSync(file, html);
    }
    generated.add(asset);
  }
}
console.log(generated.size + ' product and colour previews for ' + products.length + ' products.');
