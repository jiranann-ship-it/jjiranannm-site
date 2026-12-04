// All Work page: pinned sidebar, category filter, and the falling-symbol pile.
(function () {
  const DESIGN_W = 1440;
  const FULL_H = 3450;
  const SIDE_W = 450;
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

  let scale = 1, viewH = 1000;
  function fitSide({ scale: s, left }) {
    if (FLOW) return;
    scale = s;
    viewH = window.innerHeight / s;
    side.style.height = viewH + 'px';
    side.style.transform = `translate(${left}px, 0) scale(${s})`;
    foot.style.transform = `translateX(${left}px) scale(${s})`;
    const dpr = window.devicePixelRatio || 1;
    pile.style.width = SIDE_W + 'px';
    pile.style.height = viewH + 'px';
    pile.width = Math.round(SIDE_W * s * dpr);
    pile.height = Math.round(viewH * s * dpr);
    ctx.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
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
      site.setHeight(FULL_H);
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
    site.setHeight(bottom + 265);
  }

  // ---------- Physics pile ----------
  const { Engine, Bodies, Body, Composite, Query, Vertices } = Matter;
  const engine = Engine.create({ gravity: { x: 0, y: 1.6 } });
  const world = engine.world;
  const FLOOR = 0x1, WALL = 0x2, GEN = [0x4, 0x8];
  let gen = 0;
  const wallOpts = { isStatic: true, friction: 0.8 };
  const floor = Bodies.rectangle(SIDE_W / 2, 0, SIDE_W * 3, 60, { ...wallOpts, collisionFilter: { category: FLOOR } });
  const wallL = Bodies.rectangle(-30, 0, 60, 6000, { ...wallOpts, collisionFilter: { category: WALL } });
  const wallR = Bodies.rectangle(SIDE_W + 30, 0, 60, 6000, { ...wallOpts, collisionFilter: { category: WALL } });
  Composite.add(world, [floor, wallL, wallR]);
  let pieces = [];

  function placeWalls() {
    Body.setPosition(floor, { x: SIDE_W / 2, y: viewH + 30 });
    Body.setPosition(wallL, { x: -30, y: viewH - 2800 });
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
    const count = Math.round(Math.min(30, Math.max(10, (SIDE_W * free * 0.5) / 6500)));

    const kinds = cat === 'all' ? CATS : [cat];
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % kinds.length];
      const from = ORIGIN[cat === 'all' ? kind : cat];
      const fire = () => {
        const b = makePiece(kind, from.x + rand(-8, 8), from.y + rand(-8, 8), FLOOR | WALL);
        // A soft hop out of the icon, a slow turn, then gravity takes it down to the pile.
        Body.setVelocity(b, { x: rand(0.8, 3.4), y: rand(-4.6, -2.2) });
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
    if (last && x >= 0 && x <= SIDE_W) {
      const vx = x - last.x, vy = y - last.y;
      for (const b of Query.point(pieces, { x, y })) {
        Body.applyForce(b, { x, y }, { x: vx * 0.00045 * b.mass, y: (vy * 0.00045 - 0.0035) * b.mass });
      }
    }
    last = { x, y };
  }, { passive: true });

  function draw(now) {
    if (!reduceMotion) Engine.update(engine, 1000 / 60);
    ctx.clearRect(0, 0, SIDE_W, viewH);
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
