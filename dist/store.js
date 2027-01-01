'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const shopNumber = '916203017653';
const chatLink = text => 'https://wa.me/' + shopNumber + '?text=' + encodeURIComponent(text);
const assets = {};
const photo = id => assets[id] || 'assets/' + id + '.jpg';
const products = [
  {id:'colour-sheets',title:'Colour Coated Sheets',cat:'sheets',sub:'Profile roofing sheets',unit:'sheets',note:'Blue, 10 ft long, 0.5 mm thick',info:'Choose a colour and share your roof measurements. Ask about the available coating, thickness and length.',terms:'coloured color blue green red tin shed chadar kamdhenu colour max'},
  {id:'round-pipes',title:'Round Metal Pipes',cat:'pipes',sub:'Round steel tubes',unit:'pipes',note:'2 inch diameter, 6 m long',info:'For a round pipe quote, tell us the outer diameter, wall thickness and length you need.',terms:'gi ms round steel metal pipe galvanised galvanized loha tube kamdhenu'},
  {id:'square-pipes',title:'Square Metal Pipes',cat:'pipes',sub:'Square hollow sections',unit:'pipes',note:'40 × 40 mm, 2 mm wall',info:'Share the width of one side, wall thickness and length for your frame or fabrication job.',terms:'ms square steel tube shs box loha kamdhenu'},
  {id:'gc-sheets',title:'GC Roofing Sheets',cat:'sheets',sub:'Galvanised corrugated sheets',unit:'sheets',note:'12 ft long, 0.45 mm thick',info:'For corrugated sheets, include the length, width and thickness. We can check current rates for your quantity.',terms:'gi silver zinc wave tin galvanized iron chadar'},
  {id:'tile-sheets',title:'Tile Profile Sheets',cat:'sheets',sub:'Coloured metal roofing',unit:'sheets',note:'Brick red, 8 ft long',info:'Metal sheets with a tile pattern. Tell us the colour and sheet length you want to check.',terms:'red coloured color tiled profile roofing tin'},
  {id:'rectangular-pipes',title:'Rectangular Pipes',cat:'pipes',sub:'Rectangular hollow sections',unit:'pipes',note:'60 × 40 mm, 2 mm wall',info:'Specify both sides of the rectangular section, the wall thickness and the required length.',terms:'rectangular rhs tube steel metal pipe ms box loha kamdhenu'},
  {id:'tmt-bars',title:'TMT Bars',cat:'bars',sub:'Ribbed reinforcement steel',unit:'bars',terms:'sariya saria tmt steel rebar reinforcement rods deformed kamdhenu'},
  {id:'round-bars',title:'Round Steel Bars',cat:'bars',sub:'Solid round sections',unit:'bars',terms:'solid round mild steel rods ms bars'},
  {id:'flat-bars',title:'Flat Steel Bars',cat:'bars',sub:'Solid flat sections',unit:'bars',terms:'flat patti patta mild steel ms bars'},
  {id:'square-bars',title:'Square Steel Bars',cat:'bars',sub:'Solid square sections',unit:'bars',terms:'solid square mild steel rod ms bars'},
  {id:'angles',title:'MS Angles',cat:'more',sub:'L-shaped steel sections',unit:'pieces',note:'40 × 40 mm, 5 mm thick',info:'For an angle quote, specify the leg dimensions, thickness and length for each piece.',terms:'steel angles patti accessories iron structural mild section angle ms'},
  {id:'screws',title:'Roofing Screws',cat:'more',sub:'Self-drilling fasteners',unit:'pieces',note:'25 mm with washers',info:'Tell us what you are fixing the sheet to and the screw length you need. Ask about washers and pack sizes.',terms:'accessories screw washer fitting fastener bolts'}
];
const types={sheets:'Roofing Sheets',pipes:'Metal Pipes',bars:'Steel Bars',more:'Accessories'};
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const menu=$('#menu'),nav=$('#nav'),desktop=matchMedia('(min-width:841px)');
function toggleMenu(wantOpen) {
  const open=wantOpen&&!desktop.matches;
  nav.classList.toggle('open',open);
  document.documentElement.classList.toggle('menu-open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Menu');
  $('main').inert=open; $('footer').inert=open;
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
$('.brand').onclick=()=>toggleMenu(false);
nav.addEventListener('click',e=>{if(e.target.closest('a')) toggleMenu(false)});
desktop.addEventListener('change',()=>toggleMenu(false));
$('.contact').addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
const anchors=$$('nav a:not(.on-phone)');
function activeSection(){
  const pos=$('header').clientHeight+80;
  let current=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<=pos).pop() || anchors[0];
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-5)current=anchors[anchors.length-1];
  anchors.forEach(a=>a===current?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
window.addEventListener('scroll',activeSection,{passive:true});
window.addEventListener('resize',activeSection);

const grid=$('#grid-list'),search=$('#query'),searchBox=$('#searchbox'),searchButton=$('.search-toggle');
let category='all';
function draw(){
  const terms=search.value.toLowerCase().trim().split(/\s+/);
  const visible=products.filter(p=>{
    const relevant=category==='all'||category===p.cat;
    const text=[p.title,p.sub,types[p.cat],p.terms].join(' ').toLowerCase();
    return relevant&&terms.every(word=>text.includes(word));
  });
  grid.innerHTML=visible.map(p=>'<article class="card" data-id="'+p.id+'">'+
    '<button class="choose" aria-label="View '+p.title+'" aria-haspopup="dialog">'+
    '<span class="thumb"><img src="'+photo(p.id)+'" alt="'+p.title+'" width="764" height="508"></span>'+
    '<span class="title">'+p.title+'</span><span class="sub">'+p.sub+'</span></button>'+
    '<div class="card-ctas">'+
    '<button class="btn wa" data-action="buy" aria-label="Buy '+p.title+' on WhatsApp" aria-haspopup="dialog">'+icon('whatsapp')+'Buy</button>'+
    '<button class="btn outline" data-action="negotiate" aria-label="Negotiate '+p.title+' price" aria-haspopup="dialog">'+icon('msg')+'Negotiate</button>'+
    '</div></article>').join('');
  $('#empty').hidden=visible.length!==0;
  $('#status').textContent=visible.length+' products shown';
  activeSection();
}
function toggleSearch(open){
  searchBox.hidden=!open;
  searchButton.setAttribute('aria-expanded',String(open));
  if(open)search.focus();
  else{search.value='';draw()}
}
search.oninput=draw;
search.onkeydown=e=>{if(e.key==='Escape'){toggleSearch(false);searchButton.focus()}};
searchButton.onclick=()=>toggleSearch(searchBox.hidden);
$('#clear').onclick=()=>{toggleSearch(false);searchButton.focus()};
function filter(cat,reset){
  category=cat==='colour'?'sheets':cat;
  const active=$('[data-cat="'+category+'"]');
  $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',String(b===active)));
  if(reset)toggleSearch(false);else draw();
  const strip=$('.filters');
  if(strip.scrollWidth>strip.clientWidth)strip.scrollLeft+=active.getBoundingClientRect().left-(strip.clientWidth-active.offsetWidth)/2;
}
$$('[data-cat]').forEach(b=>b.onclick=()=>filter(b.dataset.cat,false));
$$('[data-show]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.show,true)));
draw();

const dialog=$('#item'),quantity=$('#quantity'),note=$('#note');
const shareBtn=$('#send-file'),chat=$('#chat'),savePhoto=$('#download'),hint=$('#details-hint');
const copyBtn=$('#copy-text'),copyText=$('#copy-field');
let selected,mode,file,requestId=0,sharing=false,shareState='loading';
// Options describe a customer's request, not the store's current inventory.
const measure=(name,values,unit)=>({name,values:values.map(value=>value+' '+unit)});
const mm=(name,...values)=>measure(name,values,'mm');
const sheetSizes=[measure('Length',[6,8,10,12,14,16,18,20,22,24],'ft'),measure('Width',[2.5,3,3.5,4],'ft'),mm('Thickness',0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.7,0.8)];
const pipeLength=measure('Length',[3,6,12],'m');
const steelWall=mm('Wall',1,1.2,1.5,1.6,2,2.5,3,3.2,4,5);
const barLength=measure('Length',[6,9,12],'m');
const section=(...values)=>mm('Section',...values.map(s=>s.replace('x',' × ')));
const specs={
  'colour-sheets':sheetSizes, 'tile-sheets':sheetSizes, 'gc-sheets':sheetSizes,
  'round-pipes':[mm('Diameter', 15,20,25,32,40,50,65,80,100,125,150),steelWall,pipeLength],
  'square-pipes':[mm('Side',20,25,30,35,40,50,60,75,80,100),steelWall,pipeLength],
  'rectangular-pipes':[section('40x20','50x25','60x40','75x40','80x40','100x50','120x60','150x100'),steelWall,pipeLength],
  'tmt-bars':[mm('Diameter',6,8,10,12,16,20,25,28,32),barLength],
  'round-bars':[mm('Diameter',6,8,10,12,16,20,22,25,32,40),barLength],
  'square-bars':[mm('Side',6,8,10,12,16,20,25,32),barLength],
  'flat-bars':[mm('Width',20,25,32,40,50,65,75,100),mm('Thickness',3,4,5,6,8,10,12),barLength],
  'angles':[section('25x25','30x30','35x35','40x40','50x50','65x65','75x75'),mm('Thickness',3,4,5,6,8,10),pipeLength],
  'screws':[mm('Length',20,25,35,45,55,65,75,90,100)]
};
const colours={
  blue:['Royal blue','#1659c5'],red:['Brick red','#c02e23'],
  green:['Forest green','#176541'],grey:['Charcoal grey','#454950'],
  silver:['Natural silver','#c1cbd9']
};
const coatings=['blue','red','green','grey'];
const availableColours={'colour-sheets':coatings,'tile-sheets':['red','blue','green','grey'],'gc-sheets':['silver']};
let colour='',choices={};
function applyColour(value){
  colour=value;
  const active=selected;
  const asset=(!value||value==='silver')?active.id:(active.id==='tile-sheets'?'tile-':'profile-')+value;
  $('#finish').textContent=value?colours[value][0]:'';
  $$('.swatches button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.colour===value)));
  $('#product-img').src=photo(asset);
  $('#product-img').alt=active.title+(value?', '+colours[value][0]:'');
  savePhoto.href=photo(asset);
  savePhoto.download=asset+'.jpg';
  preparePhoto({id:asset});
  update();
}
function renderOptions(p){
  const palette=availableColours[p.id]||[];
  $('.swatch-row').hidden=!palette.length;
  $('.swatches').innerHTML=palette.map(c=>'<button type="button" title="'+colours[c][0]+'" aria-label="'+colours[c][0]+'" data-colour="'+c+'" style="--swatch:'+colours[c][1]+'"><span></span></button>').join('');
  choices={};
  const dimensions=specs[p.id]||[];
  $('#dimensions').innerHTML=dimensions.map((spec,i)=>'<label><span>'+spec.name+'</span><select data-field="'+i+'"><option value="">Any</option>'+spec.values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('');
  $('#dimensions').classList.toggle('wide',p.id==='rectangular-pipes'||p.id==='angles');
  applyColour(palette[0]||'');
}
$('.swatches').onclick=event=>{
  const b=event.target.closest('[data-colour]');
  if(b&&colour!==b.dataset.colour)applyColour(b.dataset.colour);
};
$('#dimensions').onchange=event=>{
  const field=specs[selected.id][event.target.dataset.field];
  if(!field)return;
  choices[field.name]=event.target.value;
  update();
};
function specLines(){
  const details=[];
  if(colour)details.push('Colour: '+colours[colour][0]);
  for(const f of specs[selected.id]||[])if(choices[f.name])details.push(f.name+': '+choices[f.name]);
  return details;
}

const shareHint='Choose WhatsApp, then 62030 17653. Check the photo and caption before sending.';
const manualHint='Save the photo, open the store chat and attach the saved image to your message.';
function message(){
  const p=selected,n=Number(quantity.value);
  const count=n+' '+(n===1?p.unit.slice(0,-1):p.unit);
  const lines=['Namaste Sons of Ram Industries,',
    mode==='buy'?'I would like to buy '+p.title+'. Please confirm availability and the total price.':'Can you offer your best price for '+p.title+'?',
    'Quantity: '+count,...specLines()];
  if(note.value.trim()) lines.push('Details: '+note.value.trim());
  return lines.join('\n');
}
function shareLabel(){
  return shareState==='loading'?'Preparing photo…':mode==='negotiate'?'Negotiate on WhatsApp':'Buy on WhatsApp';
}
function update(){
  const ok=quantity.checkValidity();
  $('#less').disabled=Number(quantity.value)<=1;
  $('#more').disabled=Number(quantity.value)>=99999;
  chat.setAttribute('aria-disabled',String(!ok));
  if(ok)chat.href=chatLink(message());else chat.removeAttribute('href');
  shareBtn.disabled=!file||!ok||sharing;
  copyBtn.disabled=!ok;
  copyText.hidden=true;
  $('#copy-text span').textContent='Copy message';
  $('#send-file span').textContent=shareLabel();
  $('#details-label').textContent=mode==='negotiate'?'Size or your offer (optional)':
    'Custom size or notes (optional)';
}
function setMode(next){
  mode=next;
  note.placeholder=next==='negotiate'?'Your target price or other requirements':'Any other requirements?';
  $$('.intent button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===next)));
  update();
}
function step(amount){
  quantity.value=Math.min(99999,Math.max(1,Math.round(Number(quantity.value)||0)+amount));
  update();
}
$('#less').onclick=()=>step(-1);
$('#more').onclick=()=>step(1);
quantity.oninput=note.oninput=update;
chat.onclick=e=>{if(!quantity.reportValidity())e.preventDefault()};
$$('.intent button').forEach(el=>el.onclick=()=>setMode(el.dataset.mode));

function controls(state,description){
  shareState=state;
  shareBtn.hidden=state==='manual';
  shareBtn.disabled=state!=='ready'||!quantity.checkValidity()||sharing;
  $('#send-file span').textContent=shareLabel();
  $('#delivery').classList.toggle('manual',state==='manual');
  $('#download span').textContent=state==='manual'?'Save product photo':'Save photo';
  hint.textContent=description;
}
// Load the original catalogue bytes before a tap. File sharing needs a fresh user gesture.
async function productFile(p){
  let bytes;
  if(assets[p.id]){
    const binary=atob(assets[p.id].split(',')[1]);
    bytes=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
  }else{
    const response=await fetch(photo(p.id),{credentials:'same-origin',signal:globalThis.AbortSignal?.timeout?.(10000)});
    if(!response.ok)throw Error('Photo unavailable');
    bytes=new Uint8Array(await response.arrayBuffer());
  }
  if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw Error('Invalid JPEG');
  return new File([bytes],p.id+'.jpg',{type:'image/jpeg'});
}
async function preparePhoto(p){
  const token=++requestId;
  file=null;
  sharing=false;
  if(typeof navigator.share!=='function'||typeof File!=='function'){
    controls('manual',manualHint);
    return;
  }
  controls('loading','Preparing your product photo for sharing.');
  try{
    const image=await productFile(p);
    if(token!==requestId)return;
    if(navigator.canShare&&!navigator.canShare({files:[image]})){
      controls('manual',manualHint);
      return;
    }
    file=image;
    controls('ready',shareHint);
  }catch{
    if(token===requestId)controls('manual',manualHint);
  }
}
shareBtn.onclick=async()=>{
  if(!file||sharing||!quantity.reportValidity())return;
  const token=requestId;
  sharing=true;
  shareBtn.disabled=true;
  try{
    // No URL is passed, even for the downloadable single-file copy.
    await navigator.share({files:[file],text:message()});
    if(token===requestId)hint.textContent='If the caption is missing in WhatsApp, use Copy message and paste it into the chat.';
  }catch(err){
    if(token!==requestId)return;
    if(err.name==='AbortError')hint.textContent=shareHint;
    else controls('manual','Sharing is unavailable here. '+manualHint);
  }finally{
    if(token===requestId){sharing=false;shareBtn.disabled=!quantity.checkValidity()}
  }
};
copyBtn.onclick=async()=>{
  if(!quantity.reportValidity())return;
  const token=requestId,caption=message();
  try{
    await navigator.clipboard.writeText(caption);
    if(token===requestId&&caption===message())$('#copy-text span').textContent='Message copied';
  }catch{
    if(token!==requestId||caption!==message())return;
    copyText.value=caption;
    copyText.hidden=false;
    copyText.focus();copyText.select();
  }
};
dialog.addEventListener('close',()=>{++requestId;file=null;sharing=false});

function openProduct(p,action){
  selected=p;
  $('#item-name').textContent=p.title;
  $('#item-class').textContent=types[p.cat];
  $('#item-info').textContent='Select your preferences. The store will confirm stock and price.';
  $('#quantity-label').textContent='Quantity ('+p.unit+')';
  quantity.value='1';note.value='';
  mode=action;
  renderOptions(p);
  setMode(action);
  dialog.showModal();
  dialog.scrollTop=0;
}
grid.onclick=e=>{
 const button=e.target.closest('button');if(!button)return;
 const prod=products.find(p=>p.id===button.closest('.card').dataset.id);
 openProduct(prod,button.dataset.action||'buy');
};
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
});
