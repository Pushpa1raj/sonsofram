const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict');
async function exercise(name,source){
 const part=source.slice(0,source.indexOf('const menu='))+source.slice(source.indexOf('const dialog='),source.indexOf('grid.onclick='));
 const data={},dom=sel=>data[sel]??={textContent:'',value:'',classList:{toggle(k,v){this[k]=v}},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},addEventListener(k,v){this[k]=v},checkValidity(){return Number.isInteger(+this.value)&& +this.value>0&&+this.value<100000},reportValidity(){return this.checkValidity()},showModal(){}};
 const calls=[],native=async payload=>{calls.push(payload)};
 const get=async url=>new Response(fs.readFileSync('dist/'+url));
 const navigator={canShare:s=>s.files.length===1&&s.files[0].type==='image/jpeg',share:native};
 const ctx=vm.createContext({document:{querySelector:dom,querySelectorAll:()=>[]},atob,File,Uint8Array,navigator,fetch:get,AbortSignal});
 vm.runInContext(part+'\nglobalThis.t={shareBtn,chat,savePhoto,update,step,quantity,note,openProduct,products,setMode,preparePhoto,dialog,applyColour,specs,availableColours,colours};',ctx);
 const t=ctx.t;
 const settle=()=>new Promise(r=>setTimeout(r,8));
 for (const p of t.products)for(const op of ['buy','negotiate'])for(const v of (t.availableColours[p.id]||[''])){
   t.openProduct(p,op);
   if(v)t.applyColour(v);
   const id=(!v||v==='silver')?p.id:(p.id==='tile-sheets'?'tile-':'profile-')+v;
   const sizes=t.specs[p.id];
   for(const [i,f] of sizes.entries())dom('#dimensions').onchange({target:{dataset:{field:String(i)},value:f.values.at(-1)}});
   assert.equal(t.savePhoto.download,id+'.jpg');
   await settle();
   assert(!t.shareBtn.disabled&&!t.shareBtn.hidden);
   assert.equal(dom('#send-file span').textContent,op==='buy'?'Buy on WhatsApp':'Negotiate on WhatsApp');
   t.step(6); t.note.value='Blue & red – 10 ft (₹250)';t.update();
   const before=calls.length;
   await t.shareBtn.onclick();
   assert.equal(calls.length,before+1);
   const payload=calls.at(-1);
   assert.deepEqual(Object.keys(payload).sort(),['files','text']);
   assert.equal(payload.files.length,1);
   if(v)assert(payload.text.includes('Colour: '+t.colours[v][0]));
   for(const f of sizes) assert(payload.text.includes(f.name+': '+f.values.at(-1)));
   const file=payload.files[0];
   assert(file instanceof File);assert.equal(file.type,'image/jpeg');
   assert.equal(file.name,id+'.jpg');
   assert.deepEqual(Buffer.from(await file.arrayBuffer()),fs.readFileSync('dist/assets/'+id+'.jpg'));
   assert(payload.text.includes(p.title)&&payload.text.includes('Quantity: 7 '+p.unit)&&payload.text.includes(t.note.value));
   assert(payload.text.includes(op==='buy'?'I would like to buy':'best price'));
   assert(!/https?:|Product photo:/.test(payload.text));
   const u=new URL(t.chat.href);assert.equal(u.pathname,'/916203017653');assert.equal(u.searchParams.get('text'),payload.text);
   const other=op==='buy'?'negotiate':'buy';
   t.setMode(other);
   assert.equal(dom('#send-file span').textContent,other==='buy'?'Buy on WhatsApp':'Negotiate on WhatsApp');
   t.setMode(op);
   assert.equal(dom('#send-file span').textContent,op==='buy'?'Buy on WhatsApp':'Negotiate on WhatsApp');
 }
 assert.equal(calls.length,36);
 t.quantity.value=0;t.update();await t.shareBtn.onclick();assert.equal(calls.length,36);
 t.quantity.value=2;t.update();
 navigator.share=async()=>{throw Object.assign(new Error(),{name:'AbortError'})};
 await t.shareBtn.onclick();assert(!t.shareBtn.hidden&&!t.shareBtn.disabled);
 navigator.share=async()=>{throw Object.assign(new Error(),{name:'NotAllowedError'})};
 await t.shareBtn.onclick();assert(t.shareBtn.hidden);assert(dom('#delivery').classList.manual);
 navigator.share=undefined;t.openProduct(t.products[1],'buy');
 assert(t.shareBtn.hidden&&dom('#delivery').classList.manual);
 assert.equal(t.savePhoto.download,'round-pipes.jpg');
 assert(!decodeURIComponent(t.chat.href).includes('.jpg'));
 navigator.share=native;navigator.canShare=()=>false;t.openProduct(t.products[0],'negotiate');await settle();assert(t.shareBtn.hidden&&dom('#delivery').classList.manual);
 if(name==='hosted'){
  navigator.canShare=()=>true;ctx.fetch=async()=>new Response('<html>log in</html>');
  t.openProduct(t.products[0],'buy');await settle();assert(t.shareBtn.hidden);
  let release;ctx.fetch=url=>url.endsWith('/profile-blue.jpg')?new Promise(resolve=>release=()=>resolve(get(url))):get(url);
  t.openProduct(t.products[0],'buy');assert.equal(dom('#send-file span').textContent,'Preparing photo…');
  t.setMode('negotiate');assert.equal(dom('#send-file span').textContent,'Preparing photo…');
  release();await settle();assert.equal(dom('#send-file span').textContent,'Negotiate on WhatsApp');
  t.openProduct(t.products[0],'buy');t.openProduct(t.products[1],'negotiate');await settle();release();await settle();await t.shareBtn.onclick();
  assert.equal(calls.at(-1).files[0].name,'round-pipes.jpg');
 }
 console.log(name+' verified 36 original JPEG payloads and captions, valid quantities, cancellation, errors and no-file fallback.');
}
(async()=>{await exercise('hosted',fs.readFileSync('dist/store.js','utf8'));await exercise('standalone',fs.readFileSync('offline/Sons-of-Ram-Industries.html','utf8').split('<script>')[1].split('</script>')[0]);})().catch(e=>{console.log(e.message.slice(0,120),e.stack.slice(-480));process.exit(1)})
