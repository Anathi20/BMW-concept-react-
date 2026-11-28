const $ = s => document.querySelector(s);
const dialog = $('#panel'), mode = $('#mode');
let cars=[], choice='All models';
const grid = $('#grid');
let selectedCard;
let preview;
const compactGrid = matchMedia('(max-width: 760px)');
const html = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const price = c=>c.price?'From R'+Number(c.price).toLocaleString('en-ZA').replace(/[,\u00a0]/g,' '):'Price on enquiry';
const motorsport=c=>/\bM(?:[1-8]|X)|\bX[1-7] M\b|\bXM\b/i.test(c.name);
function show(content){$('#inside').innerHTML=content;if(!dialog.open)dialog.showModal()}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
function heading(text){return '<div class="kicker">BMW SOUTH AFRICA</div><h2 id="dialog-title">'+html(text)+'</h2>'}
function filters(){
 const options=['All models',...new Set(cars.map(c=>c[mode.value]).filter(Boolean))];
 if(['BMW M','Electric'].includes(choice)&&!options.includes(choice)) options.push(choice);
 $('#filters').innerHTML=options.map(x=>'<button aria-pressed="'+(x===choice)+'" data-filter="'+html(x)+'">'+html(x)+'</button>').join('');
}
function draw(){
 closePreview();
 filters(); const items=cars.filter(c=>choice==='All models'||(choice==='BMW M'?motorsport(c):choice==='Electric'?c.powertrain==='Electric':c[mode.value]===choice));
 $('#result').textContent=items.length+(items.length===1?' model':' models');
 grid.innerHTML=items.map(c=>{let i=cars.indexOf(c);return '<article class="card" data-car="'+i+'"><button class="carphoto" aria-expanded="false" aria-label="Explore '+html(c.name)+'" data-open="'+i+'"><img loading="lazy" src="'+html(c.image)+'" alt="'+html(c.name)+'"></button><div class="meta"><small>'+html(c.powertrain)+'</small></div><button class="name" aria-expanded="false" data-open="'+i+'">'+html(c.name)+'</button><p class="price">'+price(c)+'</p></article>'}).join('');
}
function selectGroup(value,by){if(by)mode.value=by;choice=value;draw();if(dialog.open)dialog.close();$('#showroom').scrollIntoView()}
function placePreview() {
 const cardsInGrid = [...grid.querySelectorAll('.card')];
 const columns = compactGrid.matches ? 2 : 3;
 const index = cardsInGrid.indexOf(selectedCard);
 const rowEnd = Math.min(cardsInGrid.length - 1, Math.floor(index / columns) * columns + columns - 1);
 cardsInGrid[rowEnd].after(preview);
}

function closePreview(restoreFocus = false) {
 if (!selectedCard) return;
 selectedCard.classList.remove('card-selected');
 selectedCard.querySelectorAll('[data-open]').forEach(button => {
  button.setAttribute('aria-expanded', 'false');
  button.removeAttribute('aria-controls');
 });
 if (restoreFocus) selectedCard.querySelector('.name').focus({preventScroll:true});
 preview.remove();
 preview = undefined;
 selectedCard = undefined;
}

function openPreview(card) {
 if (card === selectedCard) {
  closePreview();
  return;
 }
 closePreview();
 selectedCard = card;
 const index = Number(card.dataset.car);
 const car = cars[index];
 preview = document.createElement('section');
 preview.id = 'vehicle-preview';
 preview.className = 'vehicle-preview';
 preview.setAttribute('aria-labelledby', 'preview-title');
 preview.innerHTML = `
  <img src="${html(car.image)}" alt="${html(car.name)}">
  <div class="preview-copy">
   <p class="preview-type">${html(car.body)} · ${html(car.powertrain)}</p>
   <h2 id="preview-title" tabindex="-1">${html(car.name)}</h2>
   <p class="preview-price">${price(car)}</p>
   <div class="preview-actions">
    <a class="primary" href="vehicle.html?model=${encodeURIComponent(car.id)}">Vehicle information</a>
    <a class="story-link" href="${html(car.updatesUrl || 'https://www.bmw.co.za/faas/form/en-za/bmw/kmi/keep-me-informed.html')}" target="_blank" rel="noopener">Keep me informed</a>
    <a class="story-link" href="${html(car.buildUrl)}" target="_blank" rel="noopener">Build &amp; Price</a>
   </div>
  </div>
  <button class="preview-close" type="button" aria-label="Close vehicle preview" data-close-preview>×</button>`;
 selectedCard.classList.add('card-selected');
 selectedCard.querySelectorAll('[data-open]').forEach(button => {
  button.setAttribute('aria-expanded', 'true');
  button.setAttribute('aria-controls', preview.id);
 });
 placePreview();
 preview.querySelector('h2').focus({preventScroll:true});
 const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
 preview.scrollIntoView({block:'nearest', behavior});
}
compactGrid.addEventListener('change', () => { if (preview) placePreview(); });
grid.addEventListener('keydown', event => {
 if (event.key === 'Escape' && preview && !dialog.open) closePreview(true);
});

mode.onchange=()=>{choice='All models';draw()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.hasAttribute('data-filter')){choice=b.dataset.filter;draw()}
 if(b.hasAttribute('data-open'))openPreview(b.closest('.card'));
 if(b.hasAttribute('data-close-preview'))closePreview(true);
 if(b.hasAttribute('data-find')){const list=[['Family and luggage','suv'],['Daily commuting','sedan'],['Weekend drives','coup'],['Open-top drives','convert']];show(heading('What kind of driving?')+'<div class="finder">'+list.map(([label,body])=>{let group=cars.find(c=>c.body.toLowerCase().includes(body))?.body;return group?'<button data-group="'+html(group)+'">'+label+' →</button>':''}).join('')+'</div>')}
 if(b.hasAttribute('data-group'))selectGroup(b.dataset.group,'body');
});
fetch('cars.json').then(r=>r.json()).then(data=>{cars=data;
 const params=new URLSearchParams(location.search);
 const group=params.get('group');
 if(['BMW M','Electric'].includes(group))choice=group;
 draw();
 const models={'ix3-50-xdrive':'iX3 50 xDrive',m3:'M3 Competition Sedan', 'm3-touring':'M3 Competition M xDrive Touring', '220i':'220i Coupe'};
 const name=models[params.get('model')];
 if(name) {
  const index = cars.findIndex(c=>c.name.startsWith(name));
  const card = grid.querySelector('[data-car="'+index+'"]');
  if(card) openPreview(card);
 }
}).catch(()=>{$('#result').textContent='The catalogue could not load. Please refresh.'});
