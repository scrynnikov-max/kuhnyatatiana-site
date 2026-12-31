(()=>{
const details={
 "87": [
  "Тёмная верхушка и сливочная середина с ванилью. Один чизкейк на восемь порций.",
  "На порцию",
  "≈ 375 ккал · Б 8 · Ж 28 · У 23 г"
 ],
 "88": [
  "В тесте тыквенное пюре, апельсиновая цедра и грецкие орехи. Кекс на восемь ломтиков.",
  "На ломтик",
  "≈ 315 ккал · Б 6 · Ж 16 · У 37 г"
 ],
 "89": [
  "Тёмный шоколад и кислая вишня в одном кусочке. В форме получится девять порций.",
  "На порцию",
  "≈ 305 ккал · Б 4 · Ж 18 · У 31 г"
 ],
 "90": [
  "С виду обычный пирог. На срезе — слой за слоем тонкие яблоки. В форме восемь ломтиков.",
  "На ломтик",
  "≈ 155 ккал · Б 3 · Ж 4 · У 25 г"
 ],
 "91": [
  "Четыре тёплые половинки груши с грецкими орехами, мёдом и корицей.",
  "На половинку",
  "≈ 115 ккал · Б 2 · Ж 5 · У 16 г"
 ],
 "92": [
  "Лимонный сок и цедра в сливочном десерте с ягодами. Четыре стаканчика.",
  "На порцию",
  "≈ 465 ккал · Б 3 · Ж 37 · У 29 г"
 ],
 "93": [
  "Под ягодами — крем из мягкого творога, йогурта и какао. Четыре порции без выпечки.",
  "На порцию",
  "≈ 210 ккал · Б 16 · Ж 8 · У 18 г"
 ],
 "94": [
  "Вместо привычной сливочной основы здесь ряженка со сливками. Сверху — вишнёвый соус.",
  "На порцию",
  "≈ 240 ккал · Б 6 · Ж 11 · У 30 г"
 ],
 "95": [
  "Сливы с корицей под румяным загнутым краем теста. Одна галета на шестерых.",
  "На порцию",
  "≈ 315 ккал · Б 4 · Ж 13 · У 44 г"
 ],
 "96": [
  "Запечённое молочное тесто с вишней. Хватит на шесть порций.",
  "На порцию",
  "≈ 205 ккал · Б 6 · Ж 6 · У 30 г"
 ],
 "97": [
  "Кусочки персика в творожной запеканке. На шесть порций.",
  "На порцию",
  "≈ 300 ккал · Б 21 · Ж 12 · У 25 г"
 ],
 "98": [
  "Яблоко и овсяные хлопья в домашнем печенье. Получится двенадцать штук.",
  "На печенье",
  "≈ 140 ккал · Б 3 · Ж 7 · У 16 г"
 ],
 "99": [
  "Под тонким слоем какао — чернослив, орехи и тёмный шоколад. В книге расчёт на 12 конфет.",
  "На конфету",
  "≈ 105 ккал · Б 2 · Ж 6 · У 11 г"
 ],
 "100": [
  "В центре шоколадного кекса — ганаш из сливок и тёмного шоколада. Четыре порции.",
  "На порцию",
  "≈ 525 ккал · Б 7 · Ж 38 · У 36 г"
 ]
};
const el=id=>document.getElementById(id);
const track=name=>window.ktFunnel?.interaction?.(name);
el('guide-sweet').addEventListener('click',()=>track('dessert_guide'));
const ids=[90,93,99,89,96,98,91,97,88,95,94,92,87,100];
const dishes=new Map(recipes.map(r=>[r.n,r]));
const key='kt_sweets_1';
let likes=new Set();
try{let stored=JSON.parse(localStorage.getItem(key));if(Array.isArray(stored)) likes=new Set(stored.filter(n=>ids.includes(n)))}catch{}
const groups={all:()=>true,cold:n=>[92,93,94,99].includes(n),choc:n=>[89,93,99,100].includes(n),fast:n=>dishes.get(n).active<=15,liked:n=>likes.has(n)};
let n=90,group='all',list=ids;
const buttons=Array.from(el('flavors').querySelectorAll('button'));
const say=t=>el('notice').textContent=t;
function render(rebuild=false){
  list=ids.filter(groups[group]);
  el('shelf').hidden=!list.length;el('s-empty').hidden=!!list.length;
  el('like-count').textContent=likes.size;
  el('s-url').hidden=true;say('');
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flavor===group)));
  if(rebuild){
    el('thumbs').replaceChildren(...list.map(x=>{
      const b=document.createElement('button'),img=new Image();
      img.src='assets/s'+x+'.jpeg';img.alt='';img.loading='lazy';b.append(img);
      b.setAttribute('aria-label',dishes.get(x).title);
      b.onclick=()=>{n=x;render();track('dessert_next')};
      return b;
    }));
  }
  if(!list.length)return;
  if(!list.includes(n))n=list[0];
  const d=dishes.get(n),i=list.indexOf(n),[desc,unit,facts]=details[n];
  el('s-img').src='assets/s'+n+'.jpeg';el('s-img').alt=d.title;
  el('s-num').textContent='Рецепт № '+n+'　·　Стр. '+d.page;
  el('s-title').textContent=d.title;el('s-desc').textContent=desc;
  el('s-active').textContent=d.time;el('s-total').textContent=d.total;
  el('s-unit').textContent=unit;el('s-kb').textContent=facts;
  el('s-pie').hidden=n!==90;el('s-pay').dataset.place='sweet'+n;
  el('position').textContent=(i+1)+' / '+list.length;
  el('s-prev').disabled=el('s-next').disabled=list.length<=1;
  el('s-heart').setAttribute('aria-pressed',String(likes.has(n)));
  el('s-heart').setAttribute('aria-label',likes.has(n)?'Убрать из избранного':'Добавить в избранное');
  el('s-heart').textContent=likes.has(n)?'♥':'♡';
  const tray=el('thumbs');
  Array.from(tray.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const active=tray.children[i];
  tray.scrollLeft=active.offsetLeft-(tray.clientWidth-active.offsetWidth)/2;
}
function filter(g){group=g;n=ids.find(groups[g])||90;render(true);track('dessert_filter')}
buttons.forEach(b=>b.onclick=()=>filter(b.dataset.flavor));
el('s-return').onclick=()=>{filter('all');buttons[0].focus({preventScroll:true})};
function move(step){n=list[(list.indexOf(n)+step+list.length)%list.length];render();track('dessert_next')}
el('s-next').onclick=()=>move(1);el('s-prev').onclick=()=>move(-1);
let start;
el('s-img').addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
el('s-img').addEventListener('touchend',e=>{
 if(!start)return;
 const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;
 if(Math.abs(x)>50&&Math.abs(x)>1.5*Math.abs(y))move(x<0?1:-1);
 start=null;
},{passive:true});
el('s-heart').onclick=()=>{
 const add=!likes.has(n);if(add){likes.add(n);track('dessert_save')}else likes.delete(n);
 render(group==='liked');
 try{localStorage.setItem(key,JSON.stringify([...likes]));say(add?'Сохранено в этом браузере.':'Удалено из избранного.')}
 catch{say('Изменения действуют до закрытия страницы.')}
};
el('s-copy').onclick=async()=>{
 const url='https://kuhnyatatiana.ru/edition100.html?utm_source=share&utm_medium=link&utm_campaign=desserts#dessert-'+n;
 const title=dishes.get(n).title+' · Кухня Татьяны';
 if(navigator.share){try{await navigator.share({title,text:title,url});track('dessert_share');return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);say('Ссылка на десерт скопирована.');track('dessert_share')}
 catch{el('s-url').value=url;el('s-url').hidden=false;el('s-url').select();say('Скопируй выделенную ссылку.')}
};
function deepLink(){
 const hash=location.hash.match(/^#dessert-(\d{2,3})$/);
 if(hash&&ids.includes(+hash[1])){
   n=+hash[1];group='all';render(true);el('deserty').scrollIntoView();
 }
}
render(true);deepLink();window.addEventListener('hashchange',deepLink);
document.querySelectorAll('.mosaic a').forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)deepLink()}));
if('IntersectionObserver' in window){
 const views=new IntersectionObserver(es=>es.forEach(e=>{
   if(e.isIntersecting){track(e.target.id==='shelf'?'dessert_view':'pie_read');views.unobserve(e.target)}
 }),{threshold:.25});
 views.observe(el('shelf'));views.observe(document.querySelector('.pie-content'));
}
document.querySelector('a[href="apple-pie.pdf"]').addEventListener('click',()=>track('pie_pdf'));
})();
