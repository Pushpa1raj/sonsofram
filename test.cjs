const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

async function exercise(name, html, source) {
  assert.match(html, /<a class="btn wa" id="chat"[^>]*>.*<span>Buy on WhatsApp<\/span><\/a>/);
  assert.equal(html.match(/id="chat"/g).length, 1);
  assert.doesNotMatch(html, /send-file|Open store chat|Choose WhatsApp|Preparing photo/);
  assert.doesNotMatch(source, /navigator\.(share|canShare)\b/);
  const part = source.slice(0,source.indexOf('const menu=')) +
    source.slice(source.indexOf('const dialog='),source.indexOf('grid.onclick='));
  const data = {};
  const dom = sel => data[sel] ??= {
    textContent:'', value:'', classList:{toggle(){}},
    setAttribute(k,v){ this[k]=v }, removeAttribute(k){ delete this[k] },
    addEventListener(k,v){ this[k]=v }, showModal(){}, focus(){}, select(){},
    checkValidity(){ return Number.isInteger(+this.value) && +this.value>0 && +this.value<100000 },
    reportValidity(){ return this.checkValidity() }
  };
  const modes = ['buy','negotiate'].map(mode=>({ ...dom(mode), dataset:{mode} }));
  let copied;
  const navigator = {
    share(){ assert.fail('The store link must never launch the system share sheet') },
    clipboard:{ async writeText(text){ copied=text } }
  };
  const ctx = vm.createContext({document:{
    querySelector:dom, querySelectorAll:sel=>sel==='.intent button'?modes:[]
  },navigator});
  vm.runInContext(part+'\nglobalThis.t={chat,savePhoto,copyBtn,copyText,step,quantity,note,openProduct,products,applyColour,specs,availableColours,colours};',ctx);
  const t = ctx.t;
  function checkChat(mode) {
    assert.equal(dom('#chat span').textContent,mode==='buy'?'Buy on WhatsApp':'Negotiate on WhatsApp');
    assert.equal(t.chat['aria-disabled'],'false');
    t.chat.onclick({preventDefault(){assert.fail('Valid chat blocked')}});
    const url = new URL(t.chat.href);
    assert.equal(url.origin,'https://wa.me');
    assert.equal(url.pathname,'/916203017653');
    assert.deepEqual([...url.searchParams.keys()],['text']);
    assert.equal(url.hash,'');
    const msg = url.searchParams.get('text');
    assert(msg.includes(mode==='buy'?'I would like to buy':'best price'));
    return msg;
  }
  let cases = 0;
  for(const product of t.products) for(const op of ['buy','negotiate']) {
    for(const colour of t.availableColours[product.id]||['']) {
      t.openProduct(product,op);
      assert(checkChat(op).includes('Quantity: 1 '));
      assert.equal(t.note.value,'');
      if(colour) t.applyColour(colour);
      const id = (!colour||colour==='silver') ? product.id :
        (product.id==='tile-sheets'?'tile-':'profile-')+colour;
      assert.equal(t.savePhoto.download,id+'.jpg');
      const path = 'assets/'+id+'.jpg';
      const image = fs.readFileSync('dist/'+path);
      if(name==='hosted') assert.equal(t.savePhoto.href,path);
      else assert.equal(t.savePhoto.href,'data:image/jpeg;base64,'+image.toString('base64'));
      const sizes = t.specs[product.id];
      for(const [i,field] of sizes.entries()) {
        dom('#dimensions').onchange({target:{dataset:{field:String(i)},value:field.values.at(-1)}});
      }
      t.step(6);
      t.note.value='Blue & red + ₹250 #1, 15% छूट?';
      t.note.oninput();
      const msg = checkChat(op);
      assert(msg.includes(product.title) && msg.includes('Quantity: 7 '+product.unit) && msg.includes(t.note.value));
      if(colour) assert(msg.includes('Colour: '+t.colours[colour][0]));
      for(const field of sizes) assert(msg.includes(field.name+': '+field.values.at(-1)));
      await t.copyBtn.onclick();
      assert.equal(copied,msg);
      modes[op==='buy'?1:0].onclick();
      assert(checkChat(op==='buy'?'negotiate':'buy').includes(t.note.value));
      modes[op==='buy'?0:1].onclick();
      assert.equal(checkChat(op),msg);
      cases++;
    }
  }
  assert.equal(cases,36);
  for(const bad of ['',0,-1,1.5,100000]){
    t.quantity.value=bad;
    t.quantity.oninput();
    let blocked=false;
    t.chat.onclick({preventDefault(){blocked=true}});
    assert(blocked && t.copyBtn.disabled && !t.chat.href);
  }
  t.openProduct(t.products.find(p=>p.id==='colour-sheets'),'buy');
  t.applyColour('green');
  for(const [i,value] of ['18 ft','3.5 ft','0.4 mm'].entries()){
    dom('#dimensions').onchange({target:{dataset:{field:String(i)},value}});
  }
  t.quantity.value=5;
  t.quantity.oninput();
  const draft = checkChat('buy');
  assert(draft.endsWith('Quantity: 5 sheets\nColour: Forest green\nLength: 18 ft\nWidth: 3.5 ft\nThickness: 0.4 mm'));
  delete navigator.clipboard;
  await t.copyBtn.onclick();
  assert(!t.copyText.hidden && t.copyText.value===draft);
  console.log(name+' passed '+cases+' direct WhatsApp links, tab switches, photo downloads, validation and copy fallback.');
}
(async()=>{
  await exercise('hosted',fs.readFileSync('dist/index.html','utf8'),fs.readFileSync('dist/store.js','utf8'));
  const offline=fs.readFileSync('offline/Sons-of-Ram-Industries.html','utf8');
  await exercise('standalone',offline,offline.split('<script>')[1].split('</script>')[0]);
})().catch(e=>{console.error(e);process.exitCode=1});
