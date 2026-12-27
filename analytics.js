/* Один счётчик. Для оплаты и выдачи книги его загрузка не требуется. */
(() => {
  const meter = 114510505;
  const live = location.protocol === 'https:' &&
    ['kuhnyatatiana.ru', 'www.kuhnyatatiana.ru'].includes(location.hostname);
  const product = {item_id:'kt-100-reels-01', item_name:'Кухня Татьяны', price:480, quantity:1};
  const seen = new Set();
  let active = false;
  function start() {
    // На странице заказа вызов идёт из checkout.js только после очистки адреса.
    if (!live || active || /[?&#](order|payment|email|token|download)=/i.test(location.search + location.hash)) return;
    if (document.getElementById('book-delivery') && (location.search || location.hash)) return;
    try {
      if (!window.ym) {
        const queue = function(){ (queue.a = queue.a || []).push(arguments); };
        queue.l = Date.now();
        window.ym = queue;
        const script = document.createElement('script');
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + meter;
        document.head.appendChild(script);
      }
      window.ym(meter, 'init', {webvisor:false, clickmap:false, trackLinks:false,
        trackHash:false, ecommerce:false, sendTitle:false, accurateTrackBounce:true});
      active = true;
    } catch { /* Платёж работает независимо от блокировки счётчика. */ }
  }
  function track(event, extra={}, transaction=null) {
    const params = {...extra};
    if (transaction) params.transaction_id = transaction;
    if (event === 'purchase') Object.assign(params, {order_price:product.price, currency:'RUB'});
    try {
      const ecommerce = {currency:'RUB', value:product.price, items:[{...product}]};
      if (transaction) ecommerce.transaction_id = transaction;
      const queue = window.dataLayer = window.dataLayer || [];
      queue.push({ecommerce:null});
      queue.push({event, ...extra, ecommerce});
    } catch {}
    if (active) {
      if (event === 'begin_checkout') {
        return new Promise(resolve => {
          try { window.ym(meter, 'reachGoal', event, params, resolve); } catch { resolve(); }
        });
      }
      try { window.ym(meter, 'reachGoal', event, params); } catch {}
    }
  }
  async function payment(stage, order) {
    if (!order || !['begin_checkout','purchase'].includes(stage)) return;
    try {
      const bytes = new TextEncoder().encode('kt-order-v1:' + order);
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      const id = 'kt_' + Array.from(digest.slice(0,16), x=>x.toString(16).padStart(2,'0')).join('');
      const key = 'kt:' + stage + ':' + id;
      if (seen.has(key)) return;
      try { if (localStorage.getItem(key)) return; } catch {}
      seen.add(key);
      const sent = track(stage, {}, id);
      try { localStorage.setItem(key,'1'); } catch {}
      return sent;
    } catch {}
  }
  function interaction(name) {
    if (active && ['dessert_guide','dessert_view','dessert_filter','dessert_save','dessert_share','dessert_next','pie_read','pie_pdf','menu_week','shopping_list','copy_list','open_catalog','free_recipe','guide_pdf','checkout_view','checkout_error','checkout_submit'].includes(name)) {
      try { window.ym(meter, 'reachGoal', name); } catch {}
    }
  }
  window.ktFunnel = Object.freeze({payment,start,interaction});
  if (document.getElementById('headline')) {
    start();
    track('view_item');
    document.addEventListener('click', event => {
      const cta = event.target.closest('a[href="#book"]');
      if (cta) track('buy_click', {placement: cta.dataset.place || 'page'});
    });
  }
})();
