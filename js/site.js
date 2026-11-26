/* =========================================================
   PÁGINA: carga (Apple Watch), escena, secciones, panel y visor.
   El contenido sale de js/data.js
   ========================================================= */
import { profile, chapters, career, about, tools } from './data.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);

/* ---------- stickers (SVG) ---------- */
const ICON = {
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4.5l5.6 12.6 13.7 1.3-10.3 9.2 3 13.5L24 34l-12 7.1 3-13.5L4.7 18.4l13.7-1.3z" fill="#F4D46A" stroke="#2A2622" stroke-width="2.4" stroke-linejoin="round"/></svg>',
  sparkle: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3c1.8 11 5 14.2 21 21-16 6.8-19.2 10-21 21-1.8-11-5-14.2-21-21 16-6.8 19.2-10 21-21z" fill="currentColor"/></svg>',
  cherry: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 6c-4 8-9 14-15 19M27 6c1 9 4 15 9 20" fill="none" stroke="#5E7D43" stroke-width="2.6" stroke-linecap="round"/><path d="M27 6c5-3 11-2 14 2-5 3-10 2-14-2z" fill="#A7C487" stroke="#2A2622" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="32" r="9" fill="#C8143A" stroke="#2A2622" stroke-width="2.4"/><circle cx="35" cy="34" r="9" fill="#C8143A" stroke="#2A2622" stroke-width="2.4"/><circle cx="10" cy="29" r="2.4" fill="#fff" opacity=".85"/><circle cx="32" cy="31" r="2.4" fill="#fff" opacity=".85"/></svg>',
  dance: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 33c0-6 6-12 14-12h6c6 0 10 4 10 8 0 5-5 8-12 8H14c-3 0-5-1.6-5-4z" fill="#F7C9D4" stroke="#2A2622" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 23c2 3 8 3 10 0" fill="none" stroke="#2A2622" stroke-width="2" stroke-linecap="round"/><path d="M21 21C18 14 14 10 8 9M29 21c3-7 8-11 14-11" fill="none" stroke="#E97898" stroke-width="2.6" stroke-linecap="round"/></svg>',
  watch: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="2" width="16" height="11" rx="4" fill="#A7C487" stroke="#2A2622" stroke-width="2.2"/><rect x="16" y="35" width="16" height="11" rx="4" fill="#A7C487" stroke="#2A2622" stroke-width="2.2"/><rect x="10" y="10" width="28" height="28" rx="9" fill="#2A2622" stroke="#2A2622" stroke-width="2.2"/><circle cx="24" cy="24" r="8.5" fill="none" stroke="#F27AA0" stroke-width="3" stroke-dasharray="40 60" stroke-linecap="round" transform="rotate(-90 24 24)"/><circle cx="24" cy="24" r="4.5" fill="none" stroke="#A7D37E" stroke-width="3" stroke-dasharray="20 60" stroke-linecap="round" transform="rotate(-90 24 24)"/><rect x="38" y="20" width="3" height="7" rx="1.5" fill="#E97898"/></svg>',
  matcha: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20h32l-3 18a6 6 0 0 1-6 5H17a6 6 0 0 1-6-5z" fill="#FFF3E4" stroke="#2A2622" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="24" cy="20" rx="16" ry="4.5" fill="#A7C487" stroke="#2A2622" stroke-width="2.4"/><path d="M19 11c-2-3 2-4 0-7M27 11c-2-3 2-4 0-7" fill="none" stroke="#A7C487" stroke-width="2.4" stroke-linecap="round"/></svg>',
  music: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 34V10l20-5v24" fill="none" stroke="#2A2622" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="13" cy="35" rx="6" ry="4.8" fill="#E97898" stroke="#2A2622" stroke-width="2.4"/><ellipse cx="33" cy="30" rx="6" ry="4.8" fill="#A7C487" stroke="#2A2622" stroke-width="2.4"/><path d="M18 15l20-5" stroke="#2A2622" stroke-width="2.6"/></svg>',
  paint: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C13 5 5 13 5 23s8 19 18 19c3 0 4-2 3-4s0-5 3-5h6c5 0 9-4 9-9C44 13 35 5 24 5z" fill="#FFF3E4" stroke="#2A2622" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14" cy="22" r="3.2" fill="#C8143A"/><circle cx="21" cy="13" r="3.2" fill="#A7C487"/><circle cx="32" cy="14" r="3.2" fill="#F4D46A"/><circle cx="14" cy="32" r="3.2" fill="#E97898"/></svg>',
  donut: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="18" fill="#E7B375" stroke="#2A2622" stroke-width="2.4"/><path d="M9 21c2-8 9-13 15-13s13 5 15 13c0 5-3 6-5 4-2 3-5 2-6 0-2 3-6 3-8 0-2 2-5 2-6-1-3 2-5 1-5-3z" fill="#F59BB8" stroke="#2A2622" stroke-width="2.2" stroke-linejoin="round"/><circle cx="24" cy="25" r="5.5" fill="#FBF5EC" stroke="#2A2622" stroke-width="2.4"/><path d="M16 15l2 2M30 13l-1 3M34 20l-3 1M20 11l3 1" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M4 8c14 22 32 26 50 18M44 18l10 8-12 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// tool icons that look like each program's app
const tile = (bg, inner, extra = '') => `<span class="app-icon" style="--bg:${bg}" ${extra}>${inner}</span>`;
const letters = (bg, fg, txt) => tile(bg, `<b style="color:${fg}">${txt}</b>`);
const masked = (bg, file, fg = '#fff', size = '58%') => tile(bg, `<i class="app-mask" style="-webkit-mask-image:url(assets/icons/${file}.svg);mask-image:url(assets/icons/${file}.svg);--fg:${fg};--size:${size}"></i>`);
const APP = {
  figma: tile('#1E1E1E', '<svg viewBox="-0.35 -0.25 2.7 3.5" class="app-svg"><path d="M1 0H.5a.5.5 0 0 0 0 1H1z" fill="#F24E1E"/><path d="M1 0h.5a.5.5 0 0 1 0 1H1z" fill="#FF7262"/><path d="M1 1H.5a.5.5 0 0 0 0 1H1z" fill="#A259FF"/><circle cx="1.5" cy="1.5" r=".5" fill="#1ABCFE"/><path d="M.5 2H1v.5a.5.5 0 1 1-.5-.5z" fill="#0ACF83"/></svg>'),
  illustrator: letters('#330000', '#FF9A00', 'Ai'),
  photoshop: letters('#001E36', '#31A8FF', 'Ps'),
  painter: letters('#1C1A1D', '#FF5C8A', 'Pt'),
  blender: masked('#FFFFFF', 'blender', '#E87D0D', '64%'),
  canva: masked('linear-gradient(135deg, #00C4CC, #7D2AE8)', 'canva', '#fff', '62%'),
  github: masked('#181717', 'github', '#fff', '60%'),
  capcut: tile('#000000', '<svg viewBox="0 0 48 48" class="app-svg"><path d="M10 15l14 8 14-8v18l-14-8-14 8z" fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/></svg>'),
};

// what each 3D object says when you point at it
const LABELS = {
  web: 'UI/UX & Web', posters: 'Posters & Publicidad', contenido: 'Contenido',
  'foto-video': 'Foto & Video', '3d': '3D & Render', about: 'sobre mí ♡', dance: 'bailo ✦', contact: 'escríbeme',
  disco: '¡tócame! ✦', donut: 'mis herramientas',
};
const ACCENT = { web: 'pink', posters: 'matcha', contenido: 'rose', 'foto-video': 'butter', '3d': 'matcha' };

/* ---------- works ---------- */
const hasMedia = (w) => w.image || w.video;
const allWorks = chapters.flatMap((ch) => ch.works.filter(hasMedia).map((w) => ({ ...w, chapter: ch })));

function media(w) {
  if (w.video) return `<video src="${esc(w.video)}" muted loop playsinline preload="metadata" ${w.image ? `poster="${esc(w.image)}"` : ''}></video>`;
  return `<img src="${esc(w.image)}" alt="${esc(w.alt || w.title)}" loading="lazy">`;
}

function card(w, i) {
  return `
    <button class="work" type="button" data-work="${i}" data-cat="${esc(w.chapter.id)}" style="--ratio:${esc(w.ratio || '4/3')};--tone:${esc(w.tone || '#eee')}">
      <span class="work-media">${media(w)}<span class="work-tag tag-${ACCENT[w.chapter.id] || 'pink'}">${esc(w.chapter.title)}</span></span>
      <span class="work-meta"><strong>${esc(w.title)}</strong><small>${esc(w.type)} · ${esc(w.year)}</small></span>
    </button>`;
}

// a sticker that floats in a section and moves at its own speed when you scroll
function floaty(icon, x, y, size, speed, rot, color = '') {
  return `<i class="floaty" aria-hidden="true" data-speed="${speed}" data-rot="${rot}" style="left:${x};top:${y};width:${size}px;${color ? `color:${color}` : ''}">${ICON[icon] || ICON.star}</i>`;
}

// split section titles into words so they can rise one by one
function splitTitles() {
  document.querySelectorAll('section:not(.hero) h2').forEach((h) => {
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    let k = 0;
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const w = document.createElement('span');
        w.className = 'w';
        w.innerHTML = `<span style="--k:${k++}"></span>`;
        w.firstChild.textContent = part;
        frag.append(w);
      });
      n.replaceWith(frag);
    });
    h.classList.add('split');
  });
}

// everything that reacts to scrolling below the hero
function initScrollFx() {
  const body = document.body;
  // 1. the page background changes colour section by section
  const bgIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) body.style.setProperty('--page-bg', e.target.dataset.bg);
  }), { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('[data-bg]').forEach((s) => bgIO.observe(s));
  const hero = $('.hero');
  new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio > 0.2) body.style.removeProperty('--page-bg'); }, { threshold: [0, 0.2, 0.5] }).observe(hero);

  // 2. titles rise word by word
  const hIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); hIO.unobserve(e.target); }
  }), { threshold: 0.3 });
  document.querySelectorAll('h2.split').forEach((h) => hIO.observe(h));

  if (reduced) return;
  // 3. parallax stickers, cards and photo; 4. a cherry that shows how far down you are; 5. marquee speed
  const items = [...document.querySelectorAll('[data-speed]')];
  const cherry = $('.scroll-cherry');
  const track = $('.marquee-track');
  const anim = track?.getAnimations?.()[0];
  let lastY = scrollY, ticking = false, vel = 0;
  function update() {
    ticking = false;
    const vh = innerHeight;
    items.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.translate = `0 ${(-c * +el.dataset.speed * 160).toFixed(1)}px`;
      if (el.dataset.rot) el.style.rotate = `${(c * +el.dataset.rot).toFixed(1)}deg`;
    });
    const max = document.documentElement.scrollHeight - vh;
    const prog = max > 0 ? scrollY / max : 0;
    cherry.style.setProperty('--prog', prog.toFixed(4));
    cherry.classList.toggle('show', scrollY > vh * 0.5);
    vel = scrollY - lastY;
    lastY = scrollY;
    if (anim) anim.playbackRate = Math.max(-6, Math.min(6, 1 + vel * 0.08)) || 1;
    if (track) track.parentElement.style.setProperty('--skew', `${Math.max(-8, Math.min(8, vel * 0.25))}deg`);
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  // let the marquee settle back to its normal speed
  setInterval(() => {
    if (!anim) return;
    anim.playbackRate += (1 - anim.playbackRate) * 0.2;
    track.parentElement.style.setProperty('--skew', '0deg');
  }, 120);
  update();
}

// a print hanging from the line with a clothespin
const TILTS = [-3, 2.5, -1.5, 3.5, -2.5, 1.5];
function print(w, i) {
  return `
    <button class="print" type="button" data-work="${i}" data-cat="${esc(w.chapter.id)}" style="--ratio:${esc(w.ratio || '4/3')};--tone:${esc(w.tone || '#eee')};--tilt:${TILTS[i % TILTS.length]}deg">
      <span class="pin" aria-hidden="true"></span>
      <span class="print-frame">
        <span class="print-media">${media(w)}</span>
        <span class="print-cap"><strong class="hand">${esc(w.title)}</strong><small>${esc(w.type)} · ${esc(w.year)}</small></span>
      </span>
      <span class="print-tag tag-${ACCENT[w.chapter.id] || 'pink'}">${esc(w.chapter.title)}</span>
      <span class="print-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
    </button>`;
}

/* ---------- page ---------- */
function renderPage() {
  const name = `${profile.firstName} ${profile.lastName}`;
  const tel = profile.phone ? `<a href="tel:+57${esc(profile.phone.replace(/ /g, ''))}">${esc(profile.phone)}</a>` : '';
  const marquee = ['UI/UX', 'Posters', 'Contenido', 'Foto & Video', '3D', 'Creación Digital']
    .map((t) => `<span>${esc(t)}</span><i>${ICON.sparkle}</i>`).join('');

  $('#main').innerHTML = `
    <section class="hero" id="top" aria-labelledby="hero-title">
      <div class="hero-stage">
        <canvas class="scene" id="scene" aria-hidden="true"></canvas>
        <div class="scene-label" id="scene-label" aria-hidden="true"></div>
        <div class="party-lights" aria-hidden="true"></div>
        <div class="hero-stickers" aria-hidden="true">
          <i class="st st1">${ICON.cherry}</i><i class="st st2">${ICON.star}</i><i class="st st3">${ICON.watch}</i><i class="st st4">${ICON.dance}</i>
        </div>
        <div class="hero-copy"><div class="hero-copy-in">
          <p class="hand hero-hi">hola, soy</p>
          <h1 class="hero-name" id="hero-title"><span>${esc(profile.firstName)}</span> <em>${esc(profile.lastName)}</em></h1>
          <p class="hero-role">${esc(profile.role)} <i>${ICON.sparkle}</i> ${esc(profile.school)} <i>${ICON.sparkle}</i> ${esc(profile.location)}</p>
          <p class="hand hero-hint"><span class="hint-arrow">${ICON.arrow}</span>toca, arrastra o baja</p>
        </div></div>
        <p class="hero-outro" aria-hidden="true"><span class="hand">bienvenidos a</span>mi mundo <i>${ICON.sparkle}</i></p>
        <nav class="explore" aria-label="Explorar trabajos">
          ${chapters.map((ch) => `<button type="button" data-open="${esc(ch.id)}">${esc(ch.title)}</button>`).join('')}
        </nav>
      </div>
    </section>

    <div class="marquee" aria-hidden="true"><div class="marquee-track">${marquee}${marquee}</div></div>

    <section class="tools" id="herramientas" data-bg="#F9E3EA" aria-labelledby="tools-title">
      ${floaty("cherry", "5%", "14%", 70, 0.5, 25)}${floaty("star", "88%", "22%", 64, 0.8, -40)}${floaty("music", "84%", "78%", 58, 0.35, 20)}
      <div class="tools-head reveal">
        <p class="hand kicker">con qué creo</p>
        <h2 id="tools-title">Herramientas</h2>
      </div>
      <div class="home-screen reveal">
        <div class="hs-status" aria-hidden="true"><span id="hs-time">9:41</span><span class="hs-dot"></span><span>Mariana</span></div>
        <ul class="apps">
          ${tools.map((t, i) => `<li class="app" style="--d:${i * 0.05}s"><button type="button" class="app-btn" aria-label="${esc(t.name)}: ${esc(t.use)}">${APP[t.app] || letters('#2A2622', '#fff', esc(t.name.slice(0, 2)))}<span class="app-name">${esc(t.name)}</span><span class="app-tip" aria-hidden="true">${esc(t.use)}</span></button></li>`).join('')}
        </ul>
        <p class="hand hs-hint" aria-hidden="true">toca una app ✦</p>
      </div>
    </section>

    <section class="works" id="trabajos" data-bg="#E6EED9" aria-labelledby="works-title">
      <div class="works-pin">
        <div class="works-head">
          <div>
            <p class="hand kicker">lo que he hecho</p>
            <h2 id="works-title">Trabajos</h2>
          </div>
          <div class="filters" role="group" aria-label="Filtrar trabajos">
            <button type="button" class="on" data-filter="all">Todo</button>
            ${chapters.filter((ch) => ch.works.some(hasMedia)).map((ch) => `<button type="button" data-filter="${esc(ch.id)}">${esc(ch.title)}</button>`).join('')}
          </div>
        </div>
        <div class="line-wrap" id="line-wrap">
          <div class="line-track" id="line-track">
            ${allWorks.map(print).join('')}
            <a class="line-end" href="#contacto"><span class="hand">¿quieres ver más?</span>escríbeme ✦</a>
          </div>
        </div>
        <div class="works-foot" aria-hidden="true"><span class="hand">baja para pasar las fotos</span><span class="works-bar"><i id="works-bar"></i></span></div>
      </div>
    </section>

    <section class="about" id="sobre-mi" data-bg="#FBF1CC" aria-labelledby="about-title">
      ${floaty("donut", "2%", "82%", 76, 0.45, 30)}${floaty("paint", "90%", "8%", 62, 0.7, -25)}${floaty("sparkle", "48%", "4%", 34, 1, 90, "#E97898")}
      <figure class="polaroid reveal" data-speed="0.18">
        ${profile.photo ? `<img src="${esc(profile.photo)}" alt="Foto de ${esc(profile.firstName)}" loading="lazy">` : ''}
        <figcaption class="hand">yo, en Bogotá</figcaption>
        <i class="tape" aria-hidden="true"></i>
        <i class="pol-cherry" aria-hidden="true">${ICON.cherry}</i>
      </figure>
      <div class="about-copy">
        <p class="hand kicker reveal">sobre mí</p>
        <h2 id="about-title" class="reveal">Diseño con <em>ritmo</em>.</h2>
        <p class="lead reveal">${esc(profile.bio)}</p>
        <p class="hand likes-title reveal">lo que me mueve</p>
        <ul class="likes">
          ${about.likes.map((l, i) => `<li class="like reveal" style="--d:${i * 0.07}s;--r:${[-3, 2, -1.5, 3, -2][i % 5]}deg"><i>${ICON[l.icon] || ICON.star}</i><strong>${esc(l.label)}</strong>${l.text ? `<span>${esc(l.text)}</span>` : ""}</li>`).join('')}
        </ul>
      </div>
    </section>
    <section class="career" id="carrera" data-bg="#F6E4EF" aria-labelledby="career-title">
      ${floaty("dance", "88%", "10%", 72, 0.55, 18)}${floaty("cherry", "3%", "78%", 64, 0.8, -30)}${floaty("star", "44%", "88%", 46, 0.4, 60)}
      <div class="career-head reveal">
        <p class="hand kicker">mi carrera</p>
        <h2 id="career-title">${esc(career.title)}</h2>
        <p class="lead">${esc(career.line)}</p>
      </div>
      <ul class="pillars">
        ${career.pillars.map((p, i) => `<li class="pillar p${i} reveal" data-speed="${[0.1, 0.25, 0.18, 0.32][i % 4]}" style="--d:${i * 0.08}s"><i>${ICON[p.icon] || ICON.star}</i><strong>${esc(p.name)}</strong><span>${esc(p.text)}</span></li>`).join('')}
      </ul>
    </section>


    <section class="contact" id="contacto" data-bg="#FBF5EC" aria-labelledby="contact-title">
      ${floaty("music", "6%", "14%", 56, 0.6, 30)}${floaty("donut", "88%", "70%", 70, 0.4, -20)}${floaty("sparkle", "80%", "12%", 30, 0.9, 120, "#A7C487")}
      <div class="contact-watch reveal" aria-hidden="true">
        <div class="cw-band"></div>
        <div class="cw-body"><svg viewBox="0 0 120 120">
          <circle class="cw-track a" cx="60" cy="60" r="46"/><circle class="cw-ring a" cx="60" cy="60" r="46" pathLength="100"/>
          <circle class="cw-track b" cx="60" cy="60" r="33"/><circle class="cw-ring b" cx="60" cy="60" r="33" pathLength="100"/>
          <circle class="cw-track c" cx="60" cy="60" r="20"/><circle class="cw-ring c" cx="60" cy="60" r="20" pathLength="100"/>
        </svg></div>
        <div class="cw-band"></div>
      </div>
      <div class="contact-copy">
        <p class="hand kicker reveal">¿creamos algo?</p>
        <h2 id="contact-title" class="reveal">Hablemos <em>✦</em></h2>
        <a class="contact-mail reveal" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
        <p class="contact-line reveal">${tel ? `Cel. ${tel} · ` : ''}${esc(profile.location)}</p>
        <ul class="socials reveal">${(profile.socials || []).filter((s) => s.url).map((s) => `<li><a class="social social-${esc(s.icon)}" href="${esc(s.url)}" target="_blank" rel="noopener"><i style="-webkit-mask-image:url(assets/icons/${esc(s.icon)}.svg);mask-image:url(assets/icons/${esc(s.icon)}.svg)"></i>${esc(s.label)}</a></li>`).join("")}</ul>
      </div>
    </section>

    <footer class="site-footer">
      <span>${esc(name)} · ${esc(profile.role)}</span>
      <span class="hand">hecho con Blender, Three.js y mucho matcha</span>
    </footer>`;
}

/* ---------- side sheet with a category's works ---------- */
const sheet = $('#sheet');
let lastFocus = null;

function openSheet(id) {
  const ch = chapters.find((c) => c.id === id);
  if (!ch) return;
  const list = allWorks.map((w, i) => [w, i]).filter(([w]) => w.chapter.id === id);
  $('#sheet-kicker').textContent = `abriste: ${ch.object.toLowerCase()}`;
  $('#sheet-title').textContent = ch.title;
  $('#sheet-line').textContent = ch.line;
  $('#sheet-grid').innerHTML = list.length
    ? list.map(([w, i]) => card(w, i)).join('')
    : `<p class="empty"><i>${ICON.star}</i><span class="hand">muy pronto</span>Estoy preparando esta sección.</p>`;
  lastFocus = document.activeElement;
  sheet.hidden = false;
  requestAnimationFrame(() => document.body.classList.add('sheet-open'));
  $('#sheet-close').focus();
  playVisible(sheet);
}

function closeSheet() {
  document.body.classList.remove('sheet-open');
  setTimeout(() => { sheet.hidden = true; }, 450);
  lastFocus?.focus?.();
}

/* ---------- lightbox ---------- */
const box = $('#lightbox');
let current = -1;
let filter = 'all';
const visibleWorks = () => allWorks.map((w, i) => [w, i]).filter(([w]) => filter === 'all' || w.chapter.id === filter).map(([, i]) => i);

function openWork(i, dir = 0) {
  const w = allWorks[i];
  if (!w) return;
  current = i;
  const m = $('#lb-media');
  m.style.setProperty('--from', `${dir * 40}px`);
  m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
  m.innerHTML = w.video
    ? `<video src="${esc(w.video)}" controls autoplay loop playsinline></video>`
    : `<img src="${esc(w.image)}" alt="${esc(w.alt || w.title)}">`;
  $('#lb-title').textContent = w.title;
  $('#lb-meta').textContent = `${w.chapter.title} · ${w.type} · ${w.year}`;
  const list = visibleWorks();
  $('#lb-count').textContent = `${String(list.indexOf(i) + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
  if (!box.open) box.showModal();
}
function stepWork(d) {
  const list = visibleWorks();
  if (!list.length) return;
  const k = (list.indexOf(current) + d + list.length) % list.length;
  openWork(list[k], d);
}
box.addEventListener('close', () => { $('#lb-media').innerHTML = ''; current = -1; });
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') stepWork(1);
  if (e.key === 'ArrowLeft') stepWork(-1);
});
$('#lb-close').addEventListener('click', () => box.close());
$('#lb-prev').addEventListener('click', () => stepWork(-1));
$('#lb-next').addEventListener('click', () => stepWork(1));
// swipe on phones
let sx = null;
box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', (e) => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 50) stepWork(dx < 0 ? 1 : -1);
  sx = null;
});

/* ---------- the clothesline of works ---------- */
function initLine() {
  const section = $('.works');
  const wrap = $('#line-wrap');
  const track = $('#line-track');
  const bar = $('#works-bar');
  const prints = [...track.querySelectorAll('.print')];
  const pinned = () => matchMedia('(min-width: 760px)').matches && !reduced;
  let dist = 0;

  function measure() {
    if (pinned()) {
      dist = Math.max(0, track.scrollWidth - wrap.clientWidth);
      section.style.height = `${dist + innerHeight * 1.05}px`;
    } else {
      section.style.height = '';
      track.style.transform = '';
    }
  }
  measure();
  addEventListener('resize', measure);
  section.addEventListener('filterchange', measure);
  prints.forEach((p) => p.querySelector('img')?.addEventListener('load', measure, { once: true }));

  // swing: every print is a little pendulum pushed by the scroll speed
  const swing = prints.map(() => ({ a: 0, v: 0 }));
  let lastX = 0, active = false;
  new IntersectionObserver(([e]) => { active = e.isIntersecting; }).observe(section);
  function tick() {
    requestAnimationFrame(tick);
    if (!active) return;
    let x;
    if (pinned()) {
      const r = section.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, -r.top / Math.max(1, section.offsetHeight - innerHeight)));
      x = prog * dist;
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
      bar.style.transform = `scaleX(${prog})`;
    } else {
      x = wrap.scrollLeft;
      bar.style.transform = `scaleX(${wrap.scrollWidth > wrap.clientWidth ? x / (wrap.scrollWidth - wrap.clientWidth) : 0})`;
    }
    const vel = Math.max(-40, Math.min(40, x - lastX));
    lastX = x;
    prints.forEach((p, i) => {
      const s = swing[i];
      s.v += (-vel * 0.05 - s.a) * 0.08; // spring towards rest, pushed by speed
      s.v *= 0.9;
      s.a += s.v;
      p.style.setProperty('--swing', `${s.a.toFixed(2)}deg`);
    });
  }
  if (!reduced) tick();
}

/* ---------- interactions ---------- */
function goTo(sel) { $(sel)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }

let partyTimer = 0;
function pickObject(k) {
  if (chapters.some((c) => c.id === k)) openSheet(k);
  else if (k === 'contact') goTo('#contacto');
  else if (k === 'donut') goTo('#herramientas');
  else if (k === 'disco') {
    // party mode: lights, the objects dance, the disco ball spins
    document.body.classList.add('party');
    clearTimeout(partyTimer);
    partyTimer = setTimeout(() => document.body.classList.remove('party'), 6000);
  } else goTo('#sobre-mi');
}

function playVisible(root = document) {
  root.querySelectorAll('video').forEach((v) => videoIO.observe(v));
}
const videoIO = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
}), { threshold: 0.3 });

function bind() {
  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    if (open) return openSheet(open.dataset.open);
    const w = e.target.closest('[data-work]');
    if (w) return openWork(+w.dataset.work);
    const f = e.target.closest('[data-filter]');
    if (f) {
      filter = f.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('on', b === f));
      document.querySelectorAll('#line-track .print').forEach((c) => { c.hidden = filter !== 'all' && c.dataset.cat !== filter; });
      $('.works').dispatchEvent(new Event('filterchange'));
      const r = $('.works').getBoundingClientRect();
      if (r.top < 0) scrollTo({ top: scrollY + r.top, behavior: reduced ? 'auto' : 'smooth' });
    }
    // apps: tap to "open" (shows what you use it for)
    const app = e.target.closest('.app-btn');
    document.querySelectorAll('.app-btn.open').forEach((b) => { if (b !== app) b.classList.remove('open'); });
    if (app) app.classList.toggle('open');
  });

  // "ver ✦" bubble that follows the mouse over the prints
  if (matchMedia('(pointer: fine)').matches) {
    const bubble = document.createElement('div');
    bubble.className = 'ver-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    bubble.innerHTML = 'ver <i>✦</i>';
    document.body.appendChild(bubble);
    addEventListener('pointermove', (e) => {
      bubble.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      bubble.classList.toggle('show', !!e.target.closest?.('.print'));
    }, { passive: true });
  }
  const t = new Date();
  $('#hs-time').textContent = `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`;
  initLine();
  $('#sheet-close').addEventListener('click', closeSheet);
  $('#sheet-scrim').addEventListener('click', closeSheet);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('sheet-open')) closeSheet(); });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal, .work').forEach((el) => io.observe(el));
  playVisible();

  // scroll progress through the tall hero (the camera flies into the studio)
  const hero = $('.hero');
  const onScroll = () => {
    document.body.classList.toggle('scrolled', scrollY > 40);
    const r = hero.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    hero.style.setProperty('--p', p.toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // a little trail of stars and cherries behind the mouse in the hero
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    let last = 0;
    hero.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const s = document.createElement('i');
      s.className = 'trail';
      s.innerHTML = Math.random() < 0.25 ? ICON.cherry : ICON.sparkle;
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY + scrollY}px`;
      s.style.setProperty('--dx', `${(Math.random() - 0.5) * 40}px`);
      s.style.setProperty('--rot', `${(Math.random() - 0.5) * 90}deg`);
      s.style.color = ['#E97898', '#A7C487', '#F4D46A'][Math.floor(Math.random() * 3)];
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    });
  }
}

/* ---------- loader + boot ---------- */
async function boot() {
  const t0 = performance.now();
  const now = new Date();
  $('#loader-time').textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  renderPage();
  splitTitles();
  bind();
  initScrollFx();

  let scene = null;
  try {
    await Promise.race([
      Promise.all(['italic 500 46px Fraunces', '700 30px Manrope'].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
    const { initScene } = await import('./scene.js');
    scene = initScene({
      canvas: $('#scene'), host: $('.hero-stage'), track: $('.hero'), label: $('#scene-label'), labels: LABELS,
      onPick: pickObject, reduced,
      posterImage: chapters.find((c) => c.id === 'posters')?.works.find((w) => w.image)?.image || '',
    });
  } catch (err) {
    console.error('No se pudo crear la escena 3D:', err);
    document.body.classList.add('no-webgl');
  }
  await new Promise((r) => setTimeout(r, Math.max(0, 1700 - (performance.now() - t0))));
  document.body.classList.add('is-ready');
  setTimeout(() => scene?.start(), 350);
}

boot();
