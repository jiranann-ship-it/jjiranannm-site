// All Work page: pinned sidebar, category filter, and the falling-symbol pile.
(function () {
  const DESIGN_W = 1440;
  const FULL_H = 3450;
  const SIDE_W = 350;   // the sidebar column (narrow, so the work gets more room)
  // Desktop: the project grid is enlarged and slid left into the room the narrower sidebar leaves.
  const K = 1.1, SHIFT = -90, TOP0 = 123;
  const grow = y => TOP0 + (y - TOP0) * K;   // design y inside the grid → page y
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Symbol for each category: images + convex parts traced from each image's alpha (assets/shapes.json),
  // so pieces collide along their real outline.
  const SHAPES = { handcraft: {}, graphic: {}, installation: {}, illustration: {} };
  const CATS = Object.keys(SHAPES);
  for (const k of CATS) {
    const img = new Image();
    img.src = `assets/icon-${k}.png`;
    SHAPES[k].img = img;
  }

  // Where each symbol pops out from (centre of its little icon in the sidebar)
  const ORIGIN = {
    handcraft: { x: 73.6, y: 203.6 },
    illustration: { x: 94.6, y: 238.4 },
    installation: { x: 81, y: 270.3 },
    graphic: { x: 86.5, y: 313.8 },
  };

  const side = document.getElementById('side');
  const foot = document.getElementById('foot');
  const pile = document.getElementById('pile');
  const ctx = pile.getContext('2d');
  const buttons = [...side.querySelectorAll('button[data-cat]')];
  const projs = [...document.querySelectorAll('.proj')].map(el => ({
    el,
    cat: el.dataset.cat,
    x: parseFloat(el.style.left),
    y: parseFloat(el.style.top),
    w: parseFloat(el.style.width),
    h: parseFloat(el.style.height),
  }));

  if (!site.flow) {
    const wrap = document.createElement('div');
    wrap.className = 'proj-wrap';
    projs[0].el.before(wrap);
    for (const p of projs) wrap.append(p.el);
    Object.assign(wrap.style, { left: 0, top: 0, width: DESIGN_W + 'px', height: '1px',
      transformOrigin: `476px ${TOP0}px`, transform: `translateX(${SHIFT}px) scale(${K})` });
  }

  // ---------- Hover: the picture wiggles once, zooms in a touch inside its frame, and shows another view ----------
  const HOVER = {
    'homhom-market.html': { logo: true },                                          // the moving logo, as on its page
    'kwan-phayao.html': { img: 'assets/f/kp-poster1.jpg' },
    'what-rests-within.html': { img: 'assets/f/wr-day5.jpg' },
    'layer-after-layer.html': { img: 'assets/f/la-photo.jpg' },
    'overgrown.html': { img: 'assets/f/og-1.jpg' },                               // the last lookbook photo
    'play-bkk.html': { img: 'assets/pb/storefront.jpg' },
    'odeonstore.html': { img: 'assets/od/IMG_0186.jpg' },
    'sud-soi-bangkok-noi.html': { cycle: ['assets/ss/f1.jpg', 'assets/ss/mock2.jpg'] },   // a person, then the pocket map
    'paisarn.html': { img: 'assets/ps/turn.gif' },
    'entwined.html': { spread: ['assets/mag/e2-l.jpg', 'assets/mag/e2-r.jpg'] },        // the magazine opens
    'oddly-typed.html': { img: 'assets/ot/poster-back.jpg', fit: 'contain' },
    'silver-shoes.html': { video: 'assets/sv/silver-shoes.mp4' },
    'poofy-people.html': null, 'build-your-mug-friends.html': null,                    // these just wiggle
  };
  const HH_LOGO = '<div class="hh-logo"><div class="hh-group"><img class="hh-g" src="assets/hh/logo/o1.png" alt="" style="left:222.5px;top:6.0px;width:215.5px;height:186.0px"><img class="hh-g" src="assets/hh/logo/hm1.png" alt="" style="left:449.5px;top:1.0px;width:286.0px;height:191.0px"><img class="hh-g" src="assets/hh/logo/o2.png" alt="" style="left:183.0px;top:190.0px;width:233.0px;height:205.5px"><img class="hh-g" src="assets/hh/logo/hm2.png" alt="" style="left:415.0px;top:190.0px;width:307.0px;height:229.5px"></div><img class="hh-p hh-h1" src="assets/hh/logo/h1.png" alt="" style="left:66.5px;top:3.5px;width:164.0px;height:213.5px;--i:0"><img class="hh-p hh-h2" src="assets/hh/logo/h2.png" alt="" style="left:0.5px;top:192.5px;width:166.0px;height:223.5px;--i:3"><img class="hh-m" src="assets/hh/logo/m1.png" alt="" style="left:26px;width:158px;--i:0"><img class="hh-m" src="assets/hh/logo/m2.png" alt="" style="left:191px;width:116px;--i:1"><img class="hh-m" src="assets/hh/logo/m3.png" alt="" style="left:315px;width:79px;--i:2"><img class="hh-m" src="assets/hh/logo/m4.png" alt="" style="left:402px;width:99px;--i:3"><img class="hh-m" src="assets/hh/logo/m5.png" alt="" style="left:513px;width:99px;--i:4"><img class="hh-m" src="assets/hh/logo/m6.png" alt="" style="left:618px;width:118px;--i:5"></div>';
  const px = v => parseFloat(v) || 0;
  for (const { el } of projs) {
    const key = el.querySelector('.hit').getAttribute('href');
    if (!(key in HOVER)) continue;
    let v = el.firstElementChild;
    if (v.tagName === 'IMG') {             // a plain picture: give it a frame to zoom inside
      const frame = document.createElement('div');
      frame.className = 'crop';
      for (const k of ['left', 'top', 'width', 'height']) frame.style[k] = v.style[k];
      v.before(frame); frame.append(v);
      Object.assign(v.style, { left: 0, top: 0, width: '100%', height: '100%' });
      v = frame;
    }
    v.classList.add('pv-v');
    const spec = HOVER[key];
    if (!spec) { el.classList.add('pv-only'); continue; }
    el.classList.add('pv-has');
    // The window the picture shows through (for masked pictures, the mask's box).
    const alt = document.createElement('div');
    alt.className = 'pv-alt';
    if (v.classList.contains('masked')) {
      const [mx, my] = (v.style.maskPosition || v.style.webkitMaskPosition).split(' ').map(px);
      const [mw, mh] = (v.style.maskSize || v.style.webkitMaskSize).split(' ').map(px);
      Object.assign(alt.style, { left: mx + 'px', top: my + 'px', width: mw + 'px', height: mh + 'px' });
    } else Object.assign(alt.style, { left: 0, top: 0, width: '100%', height: '100%' });
    const pic = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; i.loading = 'lazy'; if (cls) i.className = cls; if (spec.fit) i.style.objectFit = spec.fit; return i; };
    if (spec.img) alt.append(pic(spec.img));
    if (spec.cycle) { alt.classList.add('pv-cycle'); spec.cycle.forEach(s => alt.append(pic(s))); }
    if (spec.spread) { alt.classList.add('pv-spread'); alt.append(pic(spec.spread[0], 'pv-l'), pic(spec.spread[1], 'pv-r')); }
    if (spec.logo) {
      // Rebuilt on every hover so the letters drop in and dance again.
      alt.classList.add('pv-logo');
      el.addEventListener('mouseenter', () => { alt.innerHTML = HH_LOGO; });
    }
    if (spec.video) {
      const vid = document.createElement('video');
      Object.assign(vid, { src: spec.video, muted: true, loop: true, playsInline: true, preload: 'none' });
      alt.append(vid);
      el.addEventListener('mouseenter', () => { vid.play().catch(() => {}); });
      el.addEventListener('mouseleave', () => { vid.pause(); vid.currentTime = 0; });
    }
    v.append(alt);
  }

  // Phones: the sidebar becomes a row of category chips above the projects; no falling symbols.
  const FLOW = site.flow;
  if (FLOW) {
    const canvas = document.querySelector('.canvas');
    canvas.prepend(side);
    canvas.append(foot);
    const fitBoxes = () => {
      const room = canvas.clientWidth - 40;
      for (const p of projs) p.el.style.zoom = Math.min(1, room / p.w).toFixed(4);
    };
    fitBoxes();
    window.addEventListener('resize', fitBoxes);
    // Same reading order as the two desktop columns: top to bottom.
    [...projs].sort((a, b) => a.y - b.y || a.x - b.x).forEach((p, i) => { p.el.style.order = i + 1; });
    foot.style.order = 999;
  }

  let scale = 1, viewH = 1000, OUT = 0;   // OUT: design px from the window's left edge to the sidebar
  function fitSide({ scale: s, left }) {
    if (FLOW) return;
    scale = s;
    viewH = window.innerHeight / s;
    side.style.height = viewH + 'px';
    side.style.transform = `translate(${left}px, 0) scale(${s})`;
    foot.style.transform = `translateX(${left}px) scale(${s})`;
    const dpr = window.devicePixelRatio || 1;
    // The pile runs from the window's left edge (past the page frame) to the sidebar's right side.
    OUT = left / s;
    pile.style.left = -OUT + 'px';
    pile.style.width = SIDE_W + OUT + 'px';
    pile.style.height = viewH + 'px';
    pile.width = Math.round((SIDE_W + OUT) * s * dpr);
    pile.height = Math.round(viewH * s * dpr);
    ctx.setTransform(s * dpr, 0, 0, s * dpr, OUT * s * dpr, 0);
    placeWalls();
  }

  // ---------- Filtering ----------
  function layout(cat) {
    if (FLOW) {
      for (const p of projs) p.el.classList.toggle('is-hidden', cat !== 'all' && p.cat !== cat);
      return;
    }
    if (cat === 'all') {
      for (const p of projs) {
        p.el.classList.remove('is-hidden');
        p.el.style.left = p.x + 'px';
        p.el.style.top = p.y + 'px';
      }
      site.setHeight(grow(FULL_H));
      return;
    }
    // Greedy two-column packing: each project goes to the left or right edge,
    // whichever lets it sit highest without overlapping what is already placed.
    const placed = [];
    const GAP_X = 20, GAP_Y = 60, LEFT = 476, RIGHT = 1376, TOP = 123;
    const items = projs.filter(p => p.cat === cat).sort((a, b) => a.y - b.y || a.x - b.x);
    let lastSide = 1;
    for (const p of items) {
      const options = [LEFT, RIGHT - p.w].map((x, side) => {
        let y = TOP;
        for (const q of placed) {
          const overlapX = x < q.x + q.w + GAP_X && x + p.w + GAP_X > q.x;
          if (overlapX) y = Math.max(y, q.y + q.h + GAP_Y);
        }
        return { x, y, side };
      });
      options.sort((a, b) => a.y - b.y || (a.side === lastSide) - (b.side === lastSide));
      const best = options[0];
      lastSide = best.side;
      placed.push({ x: best.x, y: best.y, w: p.w, h: p.h });
      p.el.style.left = best.x + 'px';
      p.el.style.top = best.y + 'px';
    }
    for (const p of projs) p.el.classList.toggle('is-hidden', p.cat !== cat);
    const bottom = Math.max(...placed.map(q => q.y + q.h));
    // The footer is pinned to the canvas bottom; site.js stretches the canvas to at least one screen.
    site.setHeight(grow(bottom) + 265);
  }

  // ---------- Physics pile ----------
  const { Engine, Bodies, Body, Composite, Query, Vertices } = Matter;
  const engine = Engine.create({ gravity: { x: 0, y: 1.6 } });
  const world = engine.world;
  const FLOOR = 0x1, WALL = 0x2, GEN = [0x4, 0x8];
  let gen = 0;
  const wallOpts = { isStatic: true, friction: 0.8 };
  const floor = Bodies.rectangle(SIDE_W / 2, 0, 4000, 60, { ...wallOpts, collisionFilter: { category: FLOOR } });
  const wallL = Bodies.rectangle(-30, 0, 60, 6000, { ...wallOpts, collisionFilter: { category: WALL } });
  const wallR = Bodies.rectangle(SIDE_W + 30, 0, 60, 6000, { ...wallOpts, collisionFilter: { category: WALL } });
  Composite.add(world, [floor, wallL, wallR]);
  let pieces = [];

  function placeWalls() {
    Body.setPosition(floor, { x: SIDE_W / 2, y: viewH + 30 });
    Body.setPosition(wallL, { x: -OUT - 30, y: viewH - 2800 });
    Body.setPosition(wallR, { x: SIDE_W + 30, y: viewH - 2800 });
  }

  // Sidebar is pinned to the screen and scaled like the page
  site.onFit(fitSide);

  const rand = (a, b) => a + Math.random() * (b - a);

  function makePiece(kind, x, y, mask) {
    const sh = SHAPES[kind];
    // Each symbol gets its own size; the image keeps its natural proportions.
    const target = rand(44, 104) * (kind === 'installation' ? 0.92 : 1);
    const k = target / Math.max(sh.w, sh.h);
    const W = sh.w * k, H = sh.h * k;
    const x0 = x - W / 2, y0 = y - H / 2;
    const parts = sh.parts.map(poly => {
      const verts = poly.map(([u, v]) => ({ x: x0 + u * W, y: y0 + v * H }));
      const c = Vertices.centre(verts);
      return Bodies.fromVertices(c.x, c.y, [verts]);
    });
    const body = Body.create({
      parts,
      restitution: 0.18,
      friction: 0.75,
      frictionStatic: 1,
      frictionAir: 0.012,
      collisionFilter: { category: GEN[gen], mask },
    });
    Body.setDensity(body, 0.0015);
    // Offset from the body's centre of mass to the image's top-left corner (unrotated).
    const ox = x0 - body.position.x, oy = y0 - body.position.y;
    Body.rotate(body, rand(-0.6, 0.6));
    body.plugin.sprite = { kind, w: W, h: H, ox, oy, born: performance.now() };
    return body;
  }

  let spawnTimers = [];
  function burst(cat) {
    spawnTimers.forEach(clearTimeout);
    spawnTimers = [];

    // Pieces already in the pile drop through the floor and slide away.
    const oldGen = GEN[gen];
    for (const b of pieces) {
      b.collisionFilter.mask = WALL | oldGen;
      b.plugin.leaving = true;
      Body.setVelocity(b, { x: b.velocity.x + rand(-0.6, 0.6), y: b.velocity.y + rand(0.5, 2) });
    }
    gen = 1 - gen;
    const myGen = GEN[gen];

    // Enough symbols to fill the bottom of the sidebar without reaching the labels.
    const free = Math.max(viewH - 480, 220);
    const count = Math.round(Math.min(44, Math.max(10, ((SIDE_W + OUT) * free * 0.5) / 6500)));

    const kinds = cat === 'all' ? CATS : [cat];
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      const from = ORIGIN[cat === 'all' ? kind : cat];
      const fire = () => {
        const b = makePiece(kind, from.x + rand(-8, 8), from.y + rand(-8, 8), FLOOR | WALL);
        // A soft hop out of the icon, a slow turn, then gravity takes it down to the pile.
        Body.setVelocity(b, { x: rand(-0.4 - OUT / 90, 3.4), y: rand(-4.6, -2.2) });   // some fly left into the margin
        Body.setAngularVelocity(b, rand(-0.045, 0.045));
        Composite.add(world, b);
        pieces.push(b);
        // Let symbols tumble freely for a moment, then start stacking on each other.
        const enable = () => { b.collisionFilter.mask = FLOOR | WALL | myGen; };
        if (reduceMotion) enable(); else spawnTimers.push(setTimeout(enable, 260));
      };
      if (reduceMotion) fire(); else spawnTimers.push(setTimeout(fire, i * 28 + rand(0, 20)));
    }
    if (reduceMotion) {
      pieces = pieces.filter(b => !b.plugin.leaving || (Composite.remove(world, b), false));
      for (let i = 0; i < 600; i++) Engine.update(engine, 1000 / 60);
    }
  }

  // Nudge symbols with the cursor
  let last = null;
  window.addEventListener('pointermove', e => {
    const x = (e.clientX - site.left) / scale, y = e.clientY / scale;
    if (last && x >= -OUT && x <= SIDE_W) {
      const vx = x - last.x, vy = y - last.y;
      for (const b of Query.point(pieces, { x, y })) {
        Body.applyForce(b, { x, y }, { x: vx * 0.00045 * b.mass, y: (vy * 0.00045 - 0.0035) * b.mass });
      }
    }
    last = { x, y };
  }, { passive: true });

  function draw(now) {
    if (!reduceMotion) Engine.update(engine, 1000 / 60);
    ctx.clearRect(-OUT, 0, SIDE_W + OUT, viewH);
    pieces = pieces.filter(b => {
      if (b.plugin.leaving && b.position.y > viewH + 260) { Composite.remove(world, b); return false; }
      return true;
    });
    for (const b of pieces) {
      const s = b.plugin.sprite;
      const t = Math.min((now - s.born) / 150, 1);
      const grow = reduceMotion ? 1 : 0.6 + 0.4 * (1 - Math.pow(1 - t, 3));
      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(b.angle);
      ctx.scale(grow, grow);
      ctx.drawImage(SHAPES[s.kind].img, s.ox, s.oy, s.w, s.h);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  }

  // ---------- Wiring ----------
  let current = null;
  function select(cat, { fromLoad = false } = {}) {
    if (!['all', ...CATS].includes(cat)) cat = 'all';
    for (const b of buttons) {
      if (b.dataset.cat !== 'all') b.setAttribute('aria-pressed', String(b.dataset.cat === cat));
    }
    if (cat !== current) layout(cat);
    site.markCat(cat);
    current = cat;
    if (cat !== 'all') {
      const icon = side.querySelector(`.side-icon[data-icon="${cat}"]`);
      icon.classList.remove('pop'); void icon.offsetWidth; icon.classList.add('pop');
    }
    // The symbols need their images and outlines; until then remember the pick.
    if (symbolsReady) burst(cat); else pendingBurst = cat;
    const hash = cat === 'all' ? '' : '#' + cat;
    if (!fromLoad && location.hash !== hash) history.replaceState(null, '', location.pathname + hash);
    if (!fromLoad) window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  let symbolsReady = false, pendingBurst = null;

  buttons.forEach(b => b.addEventListener('click', () => select(b.dataset.cat)));
  window.addEventListener('hashchange', () => select(location.hash.slice(1) || 'all', { fromLoad: true }));

  // Filter straight away; the falling symbols join in once loaded.
  select(location.hash.slice(1) || 'all', { fromLoad: true });
  const start = () => {
    if (FLOW) return;
    symbolsReady = true;
    if (pendingBurst) burst(pendingBurst);
    requestAnimationFrame(draw);
  };
  fetch('assets/shapes.json').then(r => r.json()).then(data => {
    for (const k of CATS) Object.assign(SHAPES[k], data[k]);
    return Promise.all(CATS.map(k => SHAPES[k].img.decode().catch(() => {})));
  }).then(start);
})();
