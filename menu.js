(() => {
  const $ = id => document.getElementById(id);
  const event = name => window.ktFunnel?.interaction?.(name);
  const days = ['Пн','Вт','Ср','Чт','Пт'];
  const tabs = [...document.querySelectorAll('.weeks button')];
  const box = $('groceries');
  const storage = 'kt_dinners_v1';
  let week = 0, portions = 2, chosen = dinners.map(()=>true), done = new Set(), groups;
  try {
    const saved = JSON.parse(localStorage.getItem(storage));
    if (saved && [0,1,2,3].includes(saved.week) && [1,2,3,4,5,6].includes(saved.portions)
        && Array.isArray(saved.chosen) && saved.chosen.length === dinners.length && saved.chosen.every(x=>typeof x==='boolean')) {
      week = saved.week; portions = saved.portions; chosen = saved.chosen;
      done = new Set(saved.done || []);
    }
  } catch {}
  const requested = Number(new URLSearchParams(location.search).get('week'));
  if ([1,2,3,4].includes(requested)) week=requested-1;
  const save = () => {
    try { localStorage.setItem(storage, JSON.stringify({week,portions,chosen,done:[...done]})); } catch {}
  };
  const quantity = (n,u) => {
    if (!u) return 'по потребности';
    const v = n>=5 && ['г','мл'].includes(u) ? Math.round(n) : ['г','мл'].includes(u) ? Math.round(n*10)/10 : Math.round(n*100)/100;
    return v.toLocaleString('ru-RU')+' '+u;
  };
  const meals = () => dinners.slice(week*5,week*5+5).filter((d,i)=>chosen[week*5+i]);
  function renderWeek(){
    $('serves').value = portions;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===week)));
    $('dishes').innerHTML = dinners.slice(week*5,week*5+5).map((d,i)=>
      `<label class="meal"><input type="checkbox" ${chosen[week*5+i]?'checked':''}>
      <img src="assets/${d.page===120?'r44.webp':'d'+d.page+'.jpg'}" loading="lazy" alt="" width="78" height="78">
      <span><small>${days[i]} · стр. ${d.page}</small><strong>${d.name}</strong>
      <span>${d.active} мин работы · всего ${d.total} мин</span></span></label>`).join('');
    update();
  }
  function update(){
    const selected = meals(), amounts = new Map();
    for (const d of selected) for (const [name,n,u,g] of d.foods){
      const k=name+'|'+u;
      const item=amounts.get(k)||{name,n:0,u,g};
      item.n+=n*portions/d.base;
      amounts.set(k,item);
    }
    groups=sections.map(()=>[]);
    for (const x of amounts.values()){
      const label=x.name+' — '+quantity(x.n,x.u);
      groups[x.g].push({label,key:week+'|'+label});
    }
    $('summary').textContent=selected.length ? 'Ужинов: '+selected.length+' · Продуктов: '+amounts.size : 'Выбери хотя бы один ужин';
    $('peek').innerHTML=groups.flat().slice(0,4).map(x=>'<div>'+x.label+'</div>').join('');
    $('showlist').disabled = !selected.length;
    $('tip').textContent=week===0 && chosen[2] && chosen[3] ?
      'На среду и четверг нужно '+(100*portions)+' мл сливок. В курицу пойдёт '+(60*portions)+' мл, в нут — '+(40*portions)+' мл.' :
      'В книге у каждого блюда своё число порций. В списке уже учтено, на сколько человек ты готовишь.';
    save();
  }
  tabs.forEach((b,i)=>b.onclick=()=>{ week=i;renderWeek();event('menu_week'); });
  $('dishes').onchange=e=>{
    const i=[...$('dishes').querySelectorAll('input')].indexOf(e.target);
    if(i>=0){chosen[week*5+i]=e.target.checked;update();}
  };
  $('serves').onchange=e=>{portions=Number(e.target.value);update();};
  const counts=()=>{
    const all=groups.flat();
    $('counts').textContent='Отмечено '+all.filter(x=>done.has(x.key)).length+' из '+all.length+' · Вычёркивай купленное';
    $('copytext').hidden=true;$('copy').textContent='Скопировать';
  };
  function renderList(){
    $('listweek').textContent='Неделя '+(week+1)+' · Порций на ужин: '+portions;
    $('goods').innerHTML=groups.map((g,i)=>!g.length?'':'<h3>'+sections[i]+'</h3>'+g.map(x=>
      `<label><input type="checkbox" ${done.has(x.key)?'checked':''}><span>${x.label}</span></label>`).join('')).join('');
    $('goods').querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{
      const k=groups.flat()[i].key;
      if(el.checked) done.add(k);else done.delete(k);
      save();counts();
    });
    counts();
  }
  $('showlist').onclick=()=>{renderList();box.showModal();box.querySelector('.scroll').scrollTop=0;event('shopping_list');};
  $('reset').onclick=()=>{groups.flat().forEach(x=>done.delete(x.key));save();renderList();};
  $('copy').onclick=async()=>{
    const text=['Кухня Татьяны · '+$('listweek').textContent,...meals().map(d=>d.name+' · стр. '+d.page),
      ...groups.flatMap((g,i)=>g.length?['\n'+sections[i],...g.map(x=>(done.has(x.key)?'✓ ':'□ ')+x.label)]:[]),'',$('weights').textContent,'https://kuhnyatatiana.ru/edition100.html#contents'].join('\n');
    try{await navigator.clipboard.writeText(text);$('copy').textContent='Скопировано';event('copy_list');}
    catch {const a=$('copytext');a.value=text;a.hidden=false;a.focus();a.select();a.scrollIntoView({block:'nearest'});$('copy').textContent='Выделить текст';}
  };
  box.querySelector('a').onclick=()=>box.close();
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-group]'))event('open_catalog');
    if(e.target.closest('#page120,[href="#dinner"],[href="#recept-piroga"],[href="apple-pie.pdf"]'))event('free_recipe');
    if(e.target.closest('[href="menu.pdf"]'))event('guide_pdf');
  });
  renderWeek();
  const hero=document.querySelector('.hero'), book=document.querySelector('.book-band');
  function dock(){
    const r=book.getBoundingClientRect();
    $('dock').hidden=hero.getBoundingClientRect().bottom>0 || r.top<innerHeight && r.bottom>0 || document.querySelector('.shop-footer').getBoundingClientRect().top<innerHeight;
  }
  window.addEventListener('scroll',dock,{passive:true});window.addEventListener('resize',dock);dock();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){ event('checkout_view'); observer.disconnect(); }
    });
    observer.observe($('receipt-email'));
  }
})();
