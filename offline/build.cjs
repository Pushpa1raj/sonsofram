const fs=require('fs');
const path=require('path');
const vm = require('node:vm');
const dir=process.cwd()+'/dist/';
const f=p=>fs.readFileSync(dir+p,'utf8');
const url=(p)=>'data:'+({jpg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp',woff:'font/woff'}[p.split('.').pop()])+';base64,'+fs.readFileSync(dir+p).toString('base64');
let html=f('index.html');
let css=f('style.css')+f('responsive.css');
const photos=Object.fromEntries(fs.readdirSync(dir+'assets/').filter(x=>x.endsWith('.jpg')).map(n=>[n.slice(0,-4),url('assets/'+n)]));
const js=f('store.js').replace('const assets = {};','const assets = '+JSON.stringify(photos)+';');
const licenses=['Inter','DMSans'].map(n=>f('assets/'+n+'-OFL.txt')).join('\n');
html=html.replace(/<link rel="stylesheet" href="style\.css(?:\?[^"]*)?">/,'<style>'+css+'</style>').replace(/<link rel="stylesheet" href="responsive\.css(?:\?[^"]*)?">/,'').replace(/<script defer src="store\.js(?:\?[^"]*)?"><\/script>/,'').replace(/assets\/[\w.-]+\.(?:svg|webp|woff)/g,url).replace('</body>',()=>'<script>'+js+'</script>\n<!-- Fonts\n'+licenses.replaceAll('--','—')+'\n--></body>');
new vm.Script(js);
if(!Object.keys(photos).length||html.includes('src="assets/')||html.includes('href="assets/')||html.match(/url\(assets/))throw Error('Unpacked file');
const filename=path.join(__dirname,'Sons-of-Ram-Industries.html');
fs.writeFileSync(filename,html);
console.log(filename,fs.statSync(filename).size)
