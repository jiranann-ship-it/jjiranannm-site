// Shared header, page scaling, full-screen viewer and image carousels for every page.
// Each page has: <div class="stage" id="stage"><main class="canvas" data-h="..." data-active="work|about"></main></div>
// Project pages add data-auto: the canvas height then follows the .pj content.
(function () {
  const stage = document.getElementById('stage');
  const canvas = stage.querySelector('.canvas');
  // Phones: pages either flow at real size ("flow"), or, when the canvas gives data-mw,
  // keep a narrower artwork canvas scaled to the screen (the home page).
  const MOBILE = window.innerWidth < 768;
  const root = document.documentElement;
  const DW = MOBILE && canvas.dataset.mw ? Number(canvas.dataset.mw) : 1440;
  const FLOW = MOBILE && !canvas.dataset.mw;
  if (MOBILE) root.classList.add('mob', FLOW ? 'mob-flow' : 'mob-art');
  if (MOBILE) stage.style.setProperty('--W', DW + 'px');
  let H = Number((MOBILE && canvas.dataset.mh) || canvas.dataset.h) || 1000;
  const active = canvas.dataset.active || '';
  canvas.style.height = H + 'px';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Header (Figma "Header", Final): fixed to the window, scaled like the page ----------
  // Each link shows its coloured pill when hovered or when it is the current page.
  const links = [
    // Menu sits on the right (Figma "about me" header).
    { key: 'work', label: 'Work', href: 'work.html', center: 1150 },
    { key: 'about', label: 'About', href: 'about.html', center: 1245 },
    { key: 'contact', label: 'Contact', href: 'contact.html', center: 1349 },
  ];
  const cats = [
    ['all', 'All Work', 'work.html'],
    ['handcraft', 'Handcraft', 'work.html#handcraft'],
    ['illustration', 'Illustration &amp; Motion', 'work.html#illustration'],
    ['installation', 'Installation &amp; Interactive Design', 'work.html#installation'],
    ['graphic', 'Graphic Design', 'work.html#graphic'],
  ];
  let nav = '';
  for (const l of links) {
    const on = l.key === active;
    const link = `<a class="nav-link${on ? ' active' : ''}" href="${l.href}"${on ? ' aria-current="page"' : ''}>` +
      `<img class="pill" src="assets/pill-${l.key}.svg" alt="">` + `<span>${l.label}</span></a>`;
    const left = l.center - 41.6;
    if (l.key === 'work') {
      const menu = cats.map(([k, t, h]) => `<a href="${h}" data-cat="${k}">${t}</a>`).join('');
      nav += `<div class="nav-item has-menu" style="left:${left}px">${link}<div class="menu" role="menu">${menu}</div></div>`;
    } else {
      nav += `<div class="nav-item" style="left:${left}px">${link}</div>`;
    }
  }
  const header = document.createElement('header');
  header.className = 'header';
  header.innerHTML = `<a href="index.html" class="logo"><img src="assets/logo.svg" alt="Jiranan home"></a><nav>${nav}</nav>` +
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true">` +
    `<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>` +
    // Thickens and slightly brightens dark-plum lettering images (used for hover on curved labels)
    `<filter id="boldPlum" x="-5%" y="-5%" width="110%" height="110%"><feMorphology operator="dilate" radius="0.9" in="SourceAlpha" result="d"/>` +
    `<feFlood flood-color="#a0157f"/><feComposite in2="d" operator="in"/></filter>` +
    `</svg>`;
  document.body.appendChild(header);

  const menuItem = header.querySelector('.has-menu');
  function markCat(cat) {
    for (const a of header.querySelectorAll('.menu a')) a.classList.toggle('current', a.dataset.cat === cat);
  }
  if (active === 'work') markCat((location.hash.slice(1)) || 'all');
  header.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => {
    menuItem.classList.add('closed');
    a.blur();
  }));
  menuItem.addEventListener('mouseleave', () => menuItem.classList.remove('closed'));

  // ---------- Scale the 1440px-wide design to the viewport width ----------
  const listeners = [];
  const site = {
    scale: 1,
    left: 0, // viewport x of the design's left edge
    mobile: MOBILE,
    flow: FLOW,
    header,
    setHeight(h) { H = h; fit(); },
    onFit(fn) { listeners.push(fn); fn(site); },
    markCat,
  };
  window.site = site;

  function fit() {
    if (MOBILE) {
      // Wide media inside project sections is designed 1302 px wide; shrink it to the column.
      root.style.setProperty('--mz', ((stage.clientWidth - 40) / 1302).toFixed(4));
      header.style.transform = '';
    }
    if (FLOW) {
      site.scale = 1; site.left = 0;
      canvas.style.height = ''; stage.style.height = '';
      listeners.forEach(fn => fn(site));
      return;
    }
    // Desktop: the page sits in a centred frame about 88% of the window wide (never narrower than 1100 px,
    // never wider than the window), so everything reads a size smaller and scrolls less.
    const frameW = MOBILE ? window.innerWidth : Math.min(window.innerWidth, Math.max(window.innerWidth * 0.88, 1100));
    const s = Math.min(frameW / DW, 1.5);
    site.scale = s;
    site.left = (stage.clientWidth - DW * s) / 2;
    stage.style.setProperty('--s', s);
    if (!MOBILE) {
      // The top bar keeps its full width (as before the frame); only the page content sits in the frame.
      header.style.transform = `scale(${Math.min(window.innerWidth / DW, 1.5)})`;
      // Backgrounds marked .bleed run to the window edges.
      const out = site.left / s;
      for (const el of canvas.querySelectorAll('.bleed')) { el.style.left = -out + 'px'; el.style.width = DW + 2 * out + 'px'; }
    }
    // Never shorter than the window, so a page's footer sits at the bottom of the screen.
    const h = Math.max(H, window.innerHeight / s);
    canvas.style.height = h + 'px';
    stage.style.height = h * s + 'px';
    listeners.forEach(fn => fn(site));
  }
  fit();
  window.addEventListener('resize', () => {
    // Crossing between phone and desktop layouts needs a fresh page.
    if ((window.innerWidth < 768) !== MOBILE) location.reload(); else fit();
  });

  // Project pages: canvas height follows the content (text wraps, images load).
  const pj = canvas.querySelector('.pj');
  if (canvas.hasAttribute('data-auto') && pj && !FLOW) {
    const measure = () => {
      const h = pj.offsetTop + pj.offsetHeight + 40;
      if (Math.abs(h - H) > 1) site.setHeight(h);
    };
    measure();
    if (document.fonts) document.fonts.ready.then(measure);
    window.addEventListener('load', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(pj);
  }

  // ---------- Image carousels: [data-carousel] ----------
  for (const car of document.querySelectorAll('[data-carousel]')) {
    const track = car.querySelector('.car-track');
    const slides = [...track.children];
    const prev = car.querySelector('.car-btn.prev');
    const next = car.querySelector('.car-btn.next');
    const count = car.querySelector('.car-count');
    const current = () => {
      // The slide whose left edge is nearest to the track's scroll position.
      let best = 0, bd = Infinity;
      slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft - track.scrollLeft); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      const i = track.scrollLeft >= max ? slides.length - 1 : current();
      if (count) count.textContent = `${i + 1} / ${slides.length}`;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    };
    const go = dir => {
      const i = Math.max(0, Math.min(slides.length - 1, current() + dir));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('load', update);
    update();
  }

  // ---------- Pointer-reactive clusters: [data-scatter] (PLAY BKK stamps) ----------
  for (const box of document.querySelectorAll('[data-scatter]')) {
    if (reduceMotion) break;
    const items = [...box.querySelectorAll('.pb-stamp')].map(el => ({
      el,
      cx: parseFloat(el.style.left) + parseFloat(el.style.width) / 2,
      cy: parseFloat(el.style.top) + parseFloat(el.style.height) / 2,
      x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0,
      k: 0.8 + Math.random() * 0.4,
    }));
    let running = false;
    const R = 230, PUSH = 78;
    const aim = (px, py) => {
      for (const it of items) {
        const dx = it.cx - px, dy = it.cy - py, d = Math.hypot(dx, dy) || 1;
        const f = d < R ? Math.pow(1 - d / R, 1.6) * PUSH * it.k : 0;
        it.tx = dx / d * f; it.ty = dy / d * f; it.tr = (dx >= 0 ? 1 : -1) * f * 0.32;
      }
      if (!running) { running = true; requestAnimationFrame(step); }
    };
    const step = () => {
      let moving = false;
      for (const it of items) {
        it.x += (it.tx - it.x) * 0.14; it.y += (it.ty - it.y) * 0.14; it.r += (it.tr - it.r) * 0.14;
        if (Math.abs(it.tx - it.x) + Math.abs(it.ty - it.y) + Math.abs(it.tr - it.r) > 0.05) moving = true;
        it.el.style.transform = `translate(${it.x.toFixed(2)}px, ${it.y.toFixed(2)}px) rotate(${it.r.toFixed(2)}deg)`;
      }
      if (moving) requestAnimationFrame(step); else running = false;
    };
    box.addEventListener('pointermove', e => {
      const b = box.getBoundingClientRect(), k = b.width / box.offsetWidth || 1;
      aim((e.clientX - b.left) / k, (e.clientY - b.top) / k);
    });
    box.addEventListener('pointerleave', () => aim(-1e5, -1e5));
  }

  // ---------- Magazine flipbook: [data-book] ----------
  for (const book of document.querySelectorAll('[data-book]')) {
    const leaves = [...book.querySelectorAll('.leaf')];
    const N = leaves.length;
    const prev = book.querySelector('.car-btn.prev'), next = book.querySelector('.car-btn.next');
    const count = book.querySelector('.car-count');
    let k = 0; // number of leaves turned
    const label = () => k === 0 ? 'Cover' : k === N ? 'Back cover' : `Spread ${k} / ${N - 1}`;
    const layout = () => {
      leaves.forEach((l, i) => {
        l.classList.toggle('flipped', i < k);
        // In 3D, z-index is ignored, so stack the leaves with a tiny depth offset too.
        if (!l.dataset.moving) { const z = i < k ? i + 1 : N - i; l.style.zIndex = z; l.style.setProperty('--z', z * 0.5 + 'px'); }
      });
      book.classList.toggle('at-start', k === 0);
      book.classList.toggle('at-end', k === N);
      prev.disabled = k === 0; next.disabled = k === N;
      if (count) count.textContent = label();
    };
    const turn = d => {
      const nk = Math.max(0, Math.min(N, k + d));
      if (nk === k) return;
      const leaf = leaves[d > 0 ? k : nk];
      leaf.dataset.moving = '1'; leaf.style.zIndex = N + 2; leaf.style.setProperty('--z', (N + 2) * 0.5 + 'px');
      k = nk; layout();
      setTimeout(() => { delete leaf.dataset.moving; layout(); }, 900);
    };
    prev.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
    leaves.forEach((l, i) => l.addEventListener('click', () => turn(i < k ? -1 : 1)));
    book.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); });
    layout();
  }

  // ---------- Build Your Mug Friends: drag a character onto a postcard ----------
  for (const mug of document.querySelectorAll('[data-mug]')) {
    // Phones: one postcard, and the characters in a row that scrolls with arrows.
    const cards = [...mug.querySelectorAll('.mug-card')].filter((c, i) => !MOBILE || i === 0);
    if (MOBILE) {
      const tray = mug.querySelector('.mug-tray');
      const row = document.createElement('div'); row.className = 'mug-row';
      const mk = (cls, label, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mug-arr ' + cls; b.setAttribute('aria-label', label);
        b.innerHTML = d < 0 ? '<svg viewBox="0 0 12 22" aria-hidden="true"><path d="M10 2 2 11l8 9"/></svg>' : '<svg viewBox="0 0 12 22" aria-hidden="true"><path d="M2 2l8 9-8 9"/></svg>';
        b.addEventListener('click', () => tray.scrollBy({ left: d * tray.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' })); return b; };
      const prevB = mk('prev', 'More mug friends to the left', -1), nextB = mk('next', 'More mug friends to the right', 1);
      tray.before(row); row.append(prevB, tray, nextB);
      const upd = () => { prevB.disabled = tray.scrollLeft < 4; nextB.disabled = tray.scrollLeft > tray.scrollWidth - tray.clientWidth - 4; };
      tray.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); window.addEventListener('load', upd); upd();
    }
    const chars = [...mug.querySelectorAll('.mug-ch')];
    const onCard = cards.map(() => null);   // character index on each card
    let order = [];                          // cards in the order they were filled
    const cardOf = ch => onCard.indexOf(ch);
    const clear = c => {
      const ch = onCard[c]; if (ch === null) return;
      onCard[c] = null; order = order.filter(x => x !== c);
      chars[ch].classList.remove('used');
      const card = cards[c], slot = card.querySelector('.mug-slot');
      slot.hidden = true; slot.classList.remove('bounce');
      card.querySelector('.mug-name').textContent = '';
    };
    const place = (ch, c) => {
      const from = cardOf(ch);
      if (from === c) return;
      if (from >= 0) clear(from);
      clear(c);
      onCard[c] = ch; order.push(c);
      chars[ch].classList.add('used');
      const card = cards[c], slot = card.querySelector('.mug-slot'), img = slot.querySelector('img');
      img.src = chars[ch].querySelector('img').src;
      slot.dataset.ch = ch; slot.hidden = false;
      slot.setAttribute('aria-label', `Take ${chars[ch].dataset.name} off the postcard`);
      slot.classList.remove('bounce'); void slot.offsetWidth; slot.classList.add('bounce');
      const nm = card.querySelector('.mug-name');
      nm.textContent = chars[ch].dataset.name;
      nm.classList.remove('pop'); void nm.offsetWidth; nm.classList.add('pop');
    };
    // A click puts the character on the first empty card (or swaps out the oldest one).
    const quickPlace = ch => {
      if (cardOf(ch) >= 0) { clear(cardOf(ch)); return; }
      const empty = onCard.indexOf(null);
      place(ch, empty >= 0 ? empty : order[0]);
    };
    const cardAt = (x, y) => {
      for (const el of document.elementsFromPoint(x, y)) { const c = cards.indexOf(el.closest('.mug-card')); if (c >= 0) return c; }
      return -1;
    };
    // Dragging works from the tray and from a card.
    const startDrag = (e, ch, srcEl, fromCard) => {
      if (e.button !== undefined && e.button !== 0) return;
      const x0 = e.clientX, y0 = e.clientY; let ghost = null, over = -1;
      const r = srcEl.getBoundingClientRect();
      const move = ev => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
          ghost = document.createElement('img'); ghost.className = 'mug-ghost'; ghost.src = chars[ch].querySelector('img').src;
          const k = Math.min(1.6, 170 / r.height); ghost.style.height = r.height * k + 'px';
          document.body.appendChild(ghost);
        }
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
        const c = cardAt(ev.clientX, ev.clientY);
        if (c !== over) { if (over >= 0) cards[over].classList.remove('over'); over = c; if (c >= 0) cards[c].classList.add('over'); }
      };
      const up = ev => {
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (over >= 0) cards[over].classList.remove('over');
        if (!ghost) { fromCard >= 0 ? clear(fromCard) : quickPlace(ch); return; }
        if (over >= 0) { ghost.remove(); place(ch, over); return; }
        if (fromCard >= 0) clear(fromCard);
        // Not dropped on a card: float back to the tray.
        const home = chars[ch].getBoundingClientRect();
        ghost.classList.add('back'); ghost.style.left = home.left + home.width / 2 + 'px'; ghost.style.top = home.top + home.height / 2 + 'px';
        setTimeout(() => ghost.remove(), 320);
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    };
    chars.forEach((b, i) => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); startDrag(e, i, b.querySelector('img'), -1); });
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); quickPlace(i); } });
    });
    cards.forEach((card, c) => {
      const slot = card.querySelector('.mug-slot');
      slot.addEventListener('pointerdown', e => { e.preventDefault(); startDrag(e, onCard[c], slot.querySelector('img'), c); });
      slot.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clear(c); chars[+slot.dataset.ch]?.focus(); } });
    });
  }

  // ---------- Paged photo collage: [data-pager] ----------
  for (const gal of document.querySelectorAll('[data-pager]')) {
    const view = gal.querySelector('.ss-view'), track = gal.querySelector('.ss-track'), pages = [...track.children];
    const prev = gal.querySelector('.car-btn.prev'), next = gal.querySelector('.car-btn.next'), count = gal.querySelector('.car-count');
    let i = 0;
    const show = () => {
      track.style.transform = `translateX(${-100 * i}%)`;
      view.style.height = pages[i].offsetHeight + 'px';
      prev.disabled = i === 0; next.disabled = i === pages.length - 1;
      if (count) count.textContent = `${i + 1} / ${pages.length}`;
    };
    prev.addEventListener('click', () => { if (i > 0) { i--; show(); } });
    next.addEventListener('click', () => { if (i < pages.length - 1) { i++; show(); } });
    window.addEventListener('load', show); show();
  }

  // ---------- Computer mock-up video: play on demand ----------
  for (const mac of document.querySelectorAll('.ss-mac')) {
    const v = mac.querySelector('video'), b = mac.querySelector('.ss-play');
    b.addEventListener('click', () => { mac.classList.add('playing'); v.controls = true; v.play(); });
  }

  // ---------- Postcards flip where they are ----------
  for (const pc of document.querySelectorAll('.postcard')) {
    pc.addEventListener('click', () => {
      const on = pc.classList.toggle('flipped');
      pc.setAttribute('aria-pressed', String(on));
    });
  }

  // ---------- Keep posters and other "see it whole" pieces within one screen ----------
  // The room under the header, in design pixels.
  const room = () => Math.max(380, window.innerHeight / site.scale - 150);
  const ratio = el => { const i = el.tagName === 'IMG' ? el : el.querySelector('img'); return i && i.naturalWidth ? i.naturalWidth / i.naturalHeight : 0; };
  function fitWhole() {
    if (MOBILE) return;   // phones scroll through pieces at the column width
    const fh = room();
    // Rows of images that share one height (posters side by side): shrink the row so its height fits.
    for (const pair of document.querySelectorAll('.pj-pair')) {
      const items = [...pair.children], rs = items.map(ratio);
      if (rs.some(r => !r)) continue;
      const gap = parseFloat(getComputedStyle(pair).columnGap) || 0, gaps = gap * (items.length - 1);
      const sum = rs.reduce((a, b) => a + b, 0), full = pair.parentElement.clientWidth;
      const h = (full - gaps) / sum;
      pair.style.maxWidth = h > fh ? (fh * sum + gaps) + 'px' : '';
      pair.style.marginInline = h > fh ? 'auto' : '';
    }
    // Fixed-height pieces (books, single-photo carousels, the photo strip): scale down as a whole.
    for (const el of document.querySelectorAll('[data-book], .pj-media > .car.single, .ss-strip, .ps-pair')) {
      if (!el.dataset.h0) { el.style.zoom = ''; el.dataset.h0 = el.offsetHeight; }
      const z = Math.min(1, fh / +el.dataset.h0);
      el.style.zoom = z < 1 ? z : '';
    }
  }
  site.onFit(fitWhole);
  window.addEventListener('load', fitWhole);
  document.querySelectorAll('.pj-pair img').forEach(i => i.complete || i.addEventListener('load', fitWhole, { once: true }));

  // ---------- Full-screen viewer: any [data-zoom] element ----------
  // Images and videos open large; postcards ([data-back]) open as a card that flips over.
  // Items sharing data-gallery can be browsed with the arrows or arrow keys.
  const zoomables = [...document.querySelectorAll('[data-zoom]')];
  if (!zoomables.length) return;
  const lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Image viewer');
  lb.innerHTML = `<div class="lb-stage"></div>
    <button class="lb-close" type="button" aria-label="Close">×</button>
    <button class="lb-nav lb-prev" type="button" aria-label="Previous"><svg viewBox="0 0 12 22" aria-hidden="true"><path d="M10 2 2 11l8 9"/></svg></button>
    <button class="lb-nav lb-next" type="button" aria-label="Next"><svg viewBox="0 0 12 22" aria-hidden="true"><path d="M2 2l8 9-8 9"/></svg></button>
    <p class="lb-note"></p>`;
  document.body.appendChild(lb);
  const lbStage = lb.querySelector('.lb-stage');
  const note = lb.querySelector('.lb-note');
  let group = [], idx = 0, lastFocus = null;

  function srcOf(el) {
    if (el.dataset.full) return el.dataset.full;
    const media = el.matches('img, video') ? el : el.querySelector('img, video');
    return media ? (media.currentSrc || media.src || media.querySelector('source')?.src) : '';
  }
  function render() {
    const el = group[idx];
    const isVideo = el.matches('video') || !!el.querySelector('video');
    lbStage.innerHTML = '';
    let msg = '';
    if (el.dataset.back) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lb-card';
      card.setAttribute('aria-label', 'Flip postcard');
      card.innerHTML = `<span class="lb-face front"><img src="${srcOf(el)}" alt=""></span><span class="lb-face back"><img src="${el.dataset.back}" alt="Back of postcard"></span>`;
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      lbStage.appendChild(card);
      msg = 'Click the postcard to flip it';
    } else if (el.classList.contains('motion')) {
      // Film with black side bars: show it cropped, the same as on the page.
      const box = document.createElement('div');
      box.className = 'lb-crop';
      const v = document.createElement('video');
      v.src = srcOf(el); v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
      box.appendChild(v);
      lbStage.appendChild(box);
    } else if (isVideo) {
      const v = document.createElement('video');
      v.src = srcOf(el);
      v.autoplay = true; v.playsInline = true;
      const loop = el.matches('video') ? el.loop : el.querySelector('video').loop;
      v.loop = loop; v.muted = loop; v.controls = !loop;
      lbStage.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = srcOf(el);
      img.alt = el.getAttribute('alt') || el.querySelector('img')?.alt || '';
      lbStage.appendChild(img);
    }
    const multi = group.length > 1;
    lb.classList.toggle('multi', multi);
    note.textContent = '';
  }
  function open(el) {
    const g = el.dataset.gallery;
    group = g ? zoomables.filter(z => z.dataset.gallery === g) : [el];
    idx = group.indexOf(el);
    lastFocus = document.activeElement;
    render();
    lb.classList.add('open');
    document.documentElement.classList.add('lb-lock');
    lb.querySelector('.lb-close').focus({ preventScroll: true });
  }
  function close() {
    lb.classList.remove('open');
    document.documentElement.classList.remove('lb-lock');
    setTimeout(() => { if (!lb.classList.contains('open')) lbStage.innerHTML = ''; }, 250);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  const step = d => { if (group.length > 1) { idx = (idx + d + group.length) % group.length; render(); } };
  for (const z of zoomables) {
    z.classList.add('zoomable');
    if (!z.matches('a, button')) {
      z.tabIndex = 0;
      z.setAttribute('role', 'button');
      if (!z.getAttribute('aria-label')) z.setAttribute('aria-label', 'Open full screen');
    }
    z.addEventListener('click', e => { e.preventDefault(); open(z); });
    z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(z); } });
  }
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', () => step(-1));
  lb.querySelector('.lb-next').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target === lbStage) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

})();
