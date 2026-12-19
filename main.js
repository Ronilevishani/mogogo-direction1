(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mobile = () => matchMedia('(max-width: 899px)').matches;

  /* ---------- Mega menu: opens on hover over Products ---------- */
  const navwrap = $('#navwrap'), mega = $('#mega'), prod = $('#products-link');
  const setMega = open => { mega.classList.toggle('open', open); mega.setAttribute('aria-hidden', !open); prod.setAttribute('aria-expanded', open); };
  prod.addEventListener('mouseenter', () => { if (!mobile()) setMega(true); });
  prod.addEventListener('focus', () => { if (!mobile()) setMega(true); });
  prod.addEventListener('click', e => { e.preventDefault(); if (!mobile()) setMega(!mega.classList.contains('open')); });
  navwrap.addEventListener('mouseleave', () => setMega(false));
  $$('.header .nav-link').forEach(l => { if (l !== prod) l.addEventListener('mouseenter', () => setMega(false)); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMega(false); setMobile(false); } });

  /* ---------- Mobile menu ---------- */
  const mm = $('#mobile-menu'), tog = $('#menu-toggle');
  const setMobile = open => { mm.classList.toggle('open', open); mm.setAttribute('aria-hidden', !open); tog.setAttribute('aria-expanded', open); tog.textContent = open ? 'Close' : 'Menu'; };
  tog.addEventListener('click', () => setMobile(!mm.classList.contains('open')));
  $('#mm-products').addEventListener('click', e => { const s = $('#mm-sub'); const o = !s.classList.contains('open'); s.classList.toggle('open', o); e.currentTarget.setAttribute('aria-expanded', o); });
  $$('#mobile-menu a').forEach(a => a.addEventListener('click', () => setMobile(false)));

  /* ---------- Collections: looping cards + background follows hovered card ---------- */
  const C = [
    ['CANVAS', '#ecb64d', 'canvas', 'Side tables and stations with a soft, crafted look, made to sit easily in lobbies, lounges and suites.'],
    ['CLIX', '#377760', 'clix', 'Modular shelving that clicks together in minutes, shaping buffets and displays around any space.'],
    ['POLO', '#602f43', 'polo', 'Elegant and practical, the Polo Collection\u2019s unique folding buffet table sets up, moves, and stores with ease.'],
    ['SHIELD', '#91a95b', 'sheild', 'Protective covers and sneeze guards that keep food safe without hiding the presentation.'],
    ['SYSTEM', '#b9975b', 'system', 'A modular base of frames and tops that builds into stations, bars and counters as the venue needs.'],
    ['ROLLIN\u2019', '#96332f', 'rollin', 'Mobile carts and trolleys that bring service to the guest, from breakfast to late-night bars.'],
    ['X-TRAY', '#d8b58a', 'xtray', 'Layered trays and risers that add height and rhythm to every buffet line.'],
    ['MOBY', '#8cc7a5', 'moby', 'Compact mobile units that move between rooms and terraces, ready to serve wherever the day goes.'],
    ['GRABIT', '#c37479', 'grabit', 'Grab-and-go displays for quick, self-service moments in lobbies, offices and caf\u00e9s.']
  ];
  const bgWrap = $('#coll-bg'), track = $('#track');
  const bgs = {};
  C.forEach(([n, , k]) => { const d = document.createElement('div'); d.className = 'bg'; d.style.backgroundImage = `url(assets/card-${k}.jpg)`; bgWrap.appendChild(d); bgs[k] = d; });
  const setBg = k => Object.entries(bgs).forEach(([key, el]) => el.classList.toggle('on', key === k));
  setBg('polo');
  // pick the readable text colour for a card colour by WCAG contrast ratio
  const lumOf = h => [1, 3, 5].map(j => { const v = parseInt(h.substr(j, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, j) => a + v * [0.2126, 0.7152, 0.0722][j], 0);
  const ratio = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const fgFor = bg => ratio(bg, '#ffffff') >= ratio(bg, '#1e1e1c') ? '#ffffff' : '#1e1e1c';
  for (let r = 0; r < 2; r++) C.forEach(([n, col, k, desc]) => {
    const c = document.createElement('article'); c.className = 'card'; if (r) c.setAttribute('aria-hidden', 'true');
    c.style.setProperty('--c', col);
    c.style.setProperty('--fg', fgFor(col));
    c.innerHTML = `<h3>${n}</h3><img class="thumb" src="assets/card-${k}.jpg" alt="">${desc ? `<p class="desc">${desc}</p>` : ''}<a class="view" href="#" ${r ? 'tabindex="-1"' : ''}>View Collection</a>`;
    c.addEventListener('mouseenter', () => setBg(k));
    c.addEventListener('click', () => { setBg(k); if (mobile()) $$('.card').forEach(x => x.classList.toggle('on', x === c)); });
    track.appendChild(c);
  });

  /* marquee: moves on its own; stops while the pointer is over it, and can then be scrolled sideways
     (trackpad swipe / shift+wheel / drag). Leaving it lets the loop carry on from where it is. */
  {
    const marquee = track.parentElement;
    let x = 0, held = false, last = performance.now(), loop = 1;
    const measure = () => { const cs = track.children; loop = cs[C.length].offsetLeft - cs[0].offsetLeft || 1; };
    const wrapX = () => { x = ((x % loop) - loop) % loop; };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    measure(); addEventListener('resize', measure);
    marquee.addEventListener('mouseenter', () => { held = true; });
    marquee.addEventListener('mouseleave', () => { held = false; });
    marquee.addEventListener('wheel', e => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault(); x -= dx; wrapX();
    }, { passive: false });
    let drag = null;
    marquee.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; drag = { sx: e.clientX, x0: x, moved: false }; held = true; });
    addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.sx; if (Math.abs(d) > 4) drag.moved = true; x = drag.x0 + d; wrapX(); });
    addEventListener('pointerup', e => { if (!drag) return; if (e.pointerType !== 'mouse') held = false; drag = null; });
    marquee.addEventListener('click', e => { if (drag && drag.moved) e.preventDefault(); }, true);
    marquee.style.touchAction = 'pan-y';
    (function tick(now) {
      const dt = Math.min(now - last, 64); last = now;
      if (!held && !still) { x -= loop / 36000 * dt; wrapX(); }
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      requestAnimationFrame(tick);
    })(last);
  }

  /* ---------- Mega menu: sub-categories on category hover, image follows hovered collection ---------- */
  const types = $('#mega-types'), catLinks = $$('.mega-cat a');
  // sub-categories of each category (content from the Figma frame "mega menu categories and sub")
  const SUB = {
    'Banquet': ['Buffet Tables', 'Buffet Stations', 'Live Cooking Stations', 'Coffee Stations', 'Dessert Stations', 'Bars & Back Bars'],
    'Outdoor': ['Beverage Stations', 'Buffet Stations', 'Bars & Back Bars', 'Gelato Carts', 'Cocktail Carts'],
    'Lobby & Lounge': ['Welcome Stations', 'Coffee Corner', 'Grab & Go', 'Beverage Stations', 'Service Carts'],
    'Meeting Rooms': ['Coffee Stations', 'Snack Station', 'Mini Buffet', 'Service Carts'],
    'Cruise': ['Bars & Back Bars', 'Room Service Cart', 'Butler Cart', 'Buffet Stations', 'Cocktail Carts'],
    'Restaurant': ['Service Carts', 'Trays & Raisers', 'Dessert Display', 'Beverage Service'],
    'Bar': ['Mobile Bars & Back Bars', 'Cocktail Stations', 'Champagne & Wine', 'Ice Bins', 'Bar Tables'],
  };
  const typesUl = types.querySelector('ul');
  const fillTypes = a => { typesUl.innerHTML = ''; (SUB[a.textContent.trim()] || []).forEach(t => { const li = document.createElement('li'), l = document.createElement('a'); l.href = '#'; l.textContent = t; l.addEventListener('mouseenter', () => showSub(t)); l.addEventListener('focus', () => showSub(t)); li.append(l); typesUl.append(li); }); };
  // The list stays open until another category is chosen, the collections are entered, or the menu closes.
  const showTypes = a => { clearTimeout(aimT); clearSub(); fillTypes(a); types.classList.add('show'); catLinks.forEach(x => x.classList.toggle('u', x === a)); };
  const hideTypes = () => { clearTimeout(aimT); clearSub(); types.classList.remove('show'); catLinks.forEach(x => x.classList.remove('u')); };
  // On the way to the list the mouse may cross other categories: while it is heading right, don't switch.
  let aimT, trail = [];
  // keeps the last 140ms of movement plus the point just before it, so a flick from rest has a direction too
  const track140 = e => { const t = performance.now(); trail.push([t, e.clientX, e.clientY]); while (trail.length > 2 && t - trail[1][0] > 140) trail.shift(); };
  mega.addEventListener('mousemove', track140);
  const aiming = () => {
    const m = trail; if (m.length < 2 || performance.now() - m[m.length - 1][0] > 140) return false;
    const dx = m[m.length - 1][1] - m[0][1], dy = Math.abs(m[m.length - 1][2] - m[0][2]);
    return dx > 2 && dx > dy * .35;
  };
  const enterCat = a => {
    clearTimeout(aimT);
    if (a.classList.contains('u')) return;
    if (types.classList.contains('show') && aiming()) aimT = setTimeout(() => enterCat(a), 120);
    else showTypes(a);
  };
  catLinks.forEach(a => { a.addEventListener('mouseenter', e => { track140(e); enterCat(a); }); a.addEventListener('focus', () => showTypes(a)); a.addEventListener('mouseleave', () => clearTimeout(aimT)); });
  types.addEventListener('mouseenter', () => clearTimeout(aimT));
  $('.mega-coll').addEventListener('mouseenter', hideTypes);

  const megaImg = $('#mega-img'), megaCap = $('#mega-cap'), defCap = megaCap.innerHTML;
  const megaImgs = { default: $('img', megaImg) };
  const keyOf = t => t.toLowerCase().replace(/[^a-z]/g, '');
  C.forEach(([n, col, k]) => { const im = new Image(); im.src = `assets/card-${k}.jpg`; im.alt = ''; im.dataset.k = k; megaImg.appendChild(im); megaImgs[keyOf(n)] = im; im.dataset.col = col; im.dataset.name = n; });
  const setMegaImg = key => {
    const im = megaImgs[key] || megaImgs.default;
    subOn = null;
    $$('img', megaImg).forEach(x => x.classList.toggle('on', x === im));
    megaCap.innerHTML = im === megaImgs.default ? defCap : `[ ${im.dataset.name} Collection ]`;
    megaImg.style.setProperty('--mc', im === megaImgs.default ? '#ecb64d' : im.dataset.col);
  };

  // image of each sub-category; same frame, only the photo and caption change
  const SUB_IMG = {
    'Buffet Tables': 'sub-buffet-tables', 'Buffet Stations': 'card-moby', 'Live Cooking Stations': 'sub-live-cooking', 'Coffee Stations': 'sus-5',
    'Dessert Stations': 'sub-dessert-stations', 'Bars & Back Bars': 'card-canvas', 'Beverage Stations': 'sub-beverage', 'Gelato Carts': 'sub-gelato',
    'Cocktail Carts': 'card-xtray', 'Welcome Stations': 'sub-welcome', 'Coffee Corner': 'sub-coffee-corner', 'Grab & Go': 'sub-grab-go',
    'Service Carts': 'sub-service-cart', 'Snack Station': 'cat-cruise', 'Mini Buffet': 'sub-mini-buffet', 'Room Service Cart': 'card-rollin',
    'Butler Cart': 'sub-butler', 'Trays & Raisers': 'sub-trays', 'Dessert Display': 'sus-3', 'Beverage Service': 'sub-beverage',
    'Mobile Bars & Back Bars': 'card-canvas', 'Cocktail Stations': 'sub-cocktail-station', 'Champagne & Wine': 'card-grabit', 'Ice Bins': 'sub-ice-bins', 'Bar Tables': 'card-clix',
  };
  const subImgs = {};
  let subOn = null; // the sub-category being shown, if any
  const loadSubs = () => Object.values(SUB_IMG).forEach(f => { if (subImgs[f]) return; const im = new Image(); im.src = `assets/${f}.jpg`; im.alt = ''; megaImg.appendChild(im); subImgs[f] = im; });
  prod.addEventListener('mouseenter', loadSubs, { once: true });
  prod.addEventListener('focus', loadSubs, { once: true });
  function showSub(t) {
    loadSubs(); subOn = t;
    $$('.mega-coll a').forEach(x => x.classList.remove('u'));
    const im = subImgs[SUB_IMG[t]];
    im.decode().catch(() => {}).then(() => {
      if (subOn !== t) return;
      $$('img', megaImg).forEach(x => x.classList.toggle('on', x === im));
      megaCap.textContent = `[ ${t} ]`;
      megaImg.style.setProperty('--mc', '#ecb64d');
    });
  }
  function clearSub() { if (subOn) setMegaImg('default'); }

  $$('.mega-coll a').forEach(a => {
    const key = keyOf(a.textContent);
    a.addEventListener('mouseenter', () => { setMegaImg(key); $$('.mega-coll a').forEach(x => x.classList.toggle('u', x === a)); });
    a.addEventListener('focus', () => setMegaImg(key));
  });
  navwrap.addEventListener('mouseleave', () => { setMegaImg('default'); $$('.mega-coll a').forEach(x => x.classList.remove('u')); types.classList.remove('show'); catLinks.forEach(x => x.classList.remove('u')); });

  /* ---------- Categories: image follows hovered item ---------- */
  const catImg = $('#cat-img'), items = $$('#cat-list li');
  const imgs = {};
  items.forEach(li => { const k = li.dataset.img; const im = new Image(); im.src = `assets/cat-${k}.jpg`; im.alt = li.textContent; catImg.appendChild(im); imgs[k] = im; });
  const setCat = li => { items.forEach(x => x.classList.toggle('active', x === li)); Object.entries(imgs).forEach(([k, im]) => im.classList.toggle('on', k === li.dataset.img)); };
  items.forEach(li => { li.addEventListener('mouseenter', () => setCat(li)); li.addEventListener('click', () => setCat(li)); });
  setCat(items[0]);

  /* ---------- Scroll: subtle parallax (≤10px) + sustainability images ---------- */
  const pxImgs = $$('.px img, .px video');
  const wrap = $('#sus-wrap'), susImgs = $$('.sus-img');
  const ease = t => 1 - Math.pow(1 - t, 3);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight;
    // parallax: image moves up to 10px against the scroll, depending on its position in the viewport
    // gentle vertical parallax: every image block drifts at its own speed, the photo inside drifts a little more
    const k = mobile() ? 0.5 : 1;
    pxImgs.forEach((img, i) => {
      const fig = img.closest('.s2-item');
      const r = fig.getBoundingClientRect();
      const top = r.top - (parseFloat(fig.dataset.py) || 0);
      const p = clamp(((top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
      const amp = [66, 110, 88, 73][i] * k;
      const y = p * amp; fig.dataset.py = y;
      fig.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      img.style.transform = `translate3d(0, ${(p * 32 * k).toFixed(2)}px, 0) scale(1.14)`;
    });
    // sustainability: text is sticky, images scroll in one after another and lock into place
    const travel = vh;
    const progress = clamp((-wrap.getBoundingClientRect().top) / travel);
    susImgs.forEach((img, i) => {
      // each image fades into its place once the scroll reaches its turn (and fades out again when scrolling back)
    });
    susProgress = progress;
    kickSus();
  }

  /* gentle parallax in every direction for the sustainability images:
     desktop follows the mouse, touch screens drift with the scroll; each image has its own depth */
  const enterY = susImgs.map(() => 0);
  // the images fade in together as soon as the section enters the screen (not tied to scroll progress)
  susImgs.forEach((img, i) => { img.style.transitionDelay = (0.25 + i * 0.08) + 's'; });
  new IntersectionObserver((entries, obs) => {
    if (entries.some(e => e.isIntersecting)) { susImgs.forEach(img => img.classList.add('in')); obs.disconnect(); }
  }, { threshold: 0.5 }).observe($('#sustainability'));
  const depth = [[-4, -3], [5, -4], [-3, 4], [4, 4], [-3, 5]]; // px at the edge of the screen, per image (x, y)
  let susProgress = 0, tx = 0, ty = 0, cx = 0, cy = 0, susRaf = 0;
  const susEl = $('#sustainability');
  const susVisible = () => { const r = wrap.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  addEventListener('mousemove', e => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    kickSus();
  }, { passive: true });
  function renderSus() {
    susRaf = 0;
    if (matchMedia('(hover: none)').matches) { tx = Math.sin(susProgress * Math.PI * 2) * 0.8; ty = Math.cos(susProgress * Math.PI * 2) * 0.8; }
    cx += (tx - cx) * 0.05; cy += (ty - cy) * 0.05;
    const k = mobile() ? 0.5 : 1;
    susImgs.forEach((img, i) => {
      const x = cx * depth[i][0] * k, y = cy * depth[i][1] * k + enterY[i];
      img.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
    if (susVisible() && (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001)) kickSus();
  }
  function kickSus() { if (!susRaf && susEl) susRaf = requestAnimationFrame(renderSus); }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();

  // Header: hides on scroll down from section 2 on, returns after a small scroll up.
  {
    const hero = $('.hero'); let lastY = scrollY, upBy = 0;
    addEventListener('scroll', () => {
      const y = scrollY, d = y - lastY; lastY = y;
      upBy = d < 0 ? upBy - d : 0;
      const past = y > hero.offsetHeight - 10;
      if (mega.classList.contains('open') || mega.classList.contains('is-open') || $('#menu-toggle')?.getAttribute('aria-expanded') === 'true') return;
      if (!past || upBy > 12) navwrap.classList.remove('is-hidden');
      else if (d > 0) navwrap.classList.add('is-hidden');
    }, { passive: true });
  }
})();
