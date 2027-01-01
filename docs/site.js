import { Moteur, Suite } from './gl.js';
const DISCORD = 'https://discord.gg/9y5TGuVNAd';
// Le téléchargement s'ouvre tout seul, dès que la version est sur GitHub.
let SORTI = false;
fetch('https://api.github.com/repos/EuKaTV/kiyomi/releases/latest').then(r => r.ok ? r.json() : null).then(r => { SORTI = !!r?.assets?.some(a => a.name == 'Kiyomi-Setup.exe'); }).catch(() => { });

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const bo = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), me = (a, b, k) => a + (b - a) * k;
const sg = (x, a, b) => bo((x - a) / (b - a)), io = x => x * x * (3 - 2 * x), ex = x => 1 - (1 - x) ** 4, es = (x, a, b) => io(sg(x, a, b));
const hex = l => l.flatMap(h => [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255));

// ---- Textes et langue
const AUSSI = { fr: ['Clic droit', 'Quick Look', 'Curseur', 'Icônes', 'Fonds d’écran', 'Écran du téléphone', 'Envoi de fichiers par QR code', 'Quel titre ?', 'Minuteur', 'Calendrier', 'Presets', 'Partage de style'], en: ['Right-click menu', 'Quick Look', 'Cursor', 'Icons', 'Wallpapers', 'Phone mirroring', 'File transfer by QR code', 'Name that song', 'Timer', 'Calendar', 'Presets', 'Style sharing'] };
const PILL = { fr: ['Votre musique.', 'Vos batteries.', 'Votre semaine.', 'Votre minuteur.', 'Vos appareils.'], en: ['Your music.', 'Your batteries.', 'Your week.', 'Your timer.', 'Your devices.'] };
const BIENTOT = { fr: 'Encore un peu de patience : le téléchargement ouvrira ici le jour de la sortie.', en: 'Almost there: the download opens here on release day.' };
for (const e of $$('[data-en]')) e.dataset.fr = e.textContent;
const doigt = matchMedia('(hover:none)').matches, tel = doigt && innerWidth < 900;
if (doigt) { const e = $('[data-en-doigt]'); e.dataset.fr = e.dataset.fr.replace('la souris', 'le doigt'); e.dataset.en = e.dataset.enDoigt; }
// Kiyomi ne s'installe que sur PC : depuis un téléphone, on emporte le lien.
if (tel) for (const e of $$('.bt.tel')) { e.dataset.fr = 'Copier le lien pour mon PC'; e.dataset.en = 'Copy the link for my PC'; }
let lg = /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en';
try { lg = localStorage.getItem('langue') || lg; } catch { }
const scenes = $$('.sc');
function langue() {
  document.documentElement.lang = lg;
  for (const e of $$('[data-en]')) e.textContent = e.dataset[lg];
  $('.aussi').innerHTML = AUSSI[lg].map(x => `<li>${x}</li>`).join('');
  $('#menu').innerHTML = scenes.slice(1).map(s => `<a href="#${s.id}"${s.id == 'telecharger' ? ' class="tel"' : ''}>${nom(s)}</a>`).join('') + `<button data-essai>${lg == 'fr' ? 'Essayer Kiyomi' : 'Try Kiyomi'}</button>` + `<button id="lg">${lg == 'fr' ? 'English' : 'Français'}</button>`;
  $('#lg').onclick = () => { lg = lg == 'fr' ? 'en' : 'fr'; try { localStorage.setItem('langue', lg); } catch { } langue(); };
  textes = null; ou = null;
}
const nom = s => lg == 'en' && s.dataset.enNom || s.dataset.nom;
let textes = null, ou = null;

// ---- La pilule du haut
const nav = $('nav'), tete = $('#tete');
let vu = false; try { vu = localStorage.getItem('menu') == '1'; } catch { }
const astuce = () => $('#astuce').classList.toggle('on', !vu && scrollY < innerHeight * .8);
setTimeout(astuce, 3600); addEventListener('scroll', astuce, { passive: true });
const ouvrir = on => { if (on && !vu) { vu = true; astuce(); try { localStorage.setItem('menu', '1'); } catch { } } nav.classList.toggle('on', on); tete.setAttribute('aria-expanded', on); };
tete.onclick = () => ouvrir(!nav.classList.contains('on'));
if (matchMedia('(hover:hover)').matches) { let d; nav.onmouseenter = () => { clearTimeout(d); ouvrir(true); }; nav.onmouseleave = () => d = setTimeout(() => ouvrir(false), 220); tete.onclick = () => ouvrir(true); }
addEventListener('keydown', e => e.key == 'Escape' && ouvrir(false));
// Un lien mène au moment où la scène est posée, pas à son bord.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; const s = document.getElementById(a.hash.slice(1)); if (!s) return;
  e.preventDefault(); ouvrir(false); const d = { dock: .5, styles: .5, 'control-center': .3, launcher: .5, search: .6, 'dynamic-pill': .2, bureau: .62 }[s.id] || 0;
  rejoindre(s.offsetTop + (s.offsetHeight - innerHeight) * d, e.clientX || innerWidth / 2, e.clientY || 40);
});
$('#dl').addEventListener('click', e => { if (tel) { e.preventDefault(); const u = location.href.split('#')[0]; navigator.clipboard.writeText(u).then(() => $('#dite').textContent = lg == 'fr' ? 'Lien copié. Envoyez-le-vous, puis ouvrez-le sur votre PC.' : 'Link copied. Send it to yourself, then open it on your PC.').catch(() => $('#dite').textContent = u); } else if (!SORTI) { e.preventDefault(); $('#dite').textContent = BIENTOT[lg]; } });
document.addEventListener('click', async e => { const b = e.target.closest('[data-essai]'); if (!b) return; but = trajet = null; ouvrir(false); const r = b.getBoundingClientRect(); (await import('./essai.js')).ouvrir(lg, r.x + r.width / 2, r.y + r.height / 2); });
if (DISCORD) $('#dc').href = DISCORD; else $('#dc').addEventListener('click', e => { e.preventDefault(); $('#dcd').textContent = lg == 'fr' ? 'Le serveur ouvre ici très bientôt.' : 'The server opens here very soon.'; });

// ---- Le défilement : la molette donne un but, et la page y glisse. Tout ce qui bouge suit la même position, à chaque image.
let but = null, pos = scrollY, trajet = null, coupe = false;
const fond_ = () => document.documentElement.scrollHeight - innerHeight;
addEventListener('wheel', e => { if (document.documentElement.classList.contains('essai')) return; if (e.ctrlKey || calme || !m) return; e.preventDefault(); trajet = null; but = bo((but ?? scrollY) + e.deltaY * (e.deltaMode == 1 ? 34 : e.deltaMode == 2 ? innerHeight : 1), 0, fond_()); }, { passive: false });
for (const x of ['pointerdown', 'keydown', 'touchstart']) addEventListener(x, () => { but = null; }, { passive: true });
function glisser(ms, dt) {
  if (trajet) { const k = bo((ms - trajet.t) / trajet.d), e = k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2; pos = me(trajet.a, trajet.b, e); scrollTo(0, pos); if (k >= 1) trajet = null; return; }
  if (but == null) { pos = scrollY; return; }
  pos += (but - pos) * (1 - Math.exp(-dt * 8)); if (Math.abs(but - pos) < .4) { pos = but; but = null; } scrollTo(0, pos);
}
/// Tout près, on y glisse. Plus loin, un rideau part du bouton, et la scène suivante est déjà là quand il s'ouvre.
function rejoindre(y, x0, y0) {
  but = null; const loin = Math.abs(y - scrollY);
  if (calme || !m) return scrollTo(0, y);
  if (loin < innerHeight * 2) { trajet = { a: scrollY, b: y, t: performance.now(), d: 1300 }; return; }
  const r = $('#rideau'), R = Math.hypot(Math.max(x0, innerWidth - x0), Math.max(y0, innerHeight - y0)) + 20; if (r.classList.contains('on')) return; r.classList.add('on');
  r.animate([{ clipPath: `circle(0px at ${x0}px ${y0}px)` }, { clipPath: `circle(${R}px at ${x0}px ${y0}px)` }], { duration: 620, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }).onfinish = () => {
    scrollTo(0, y); pos = y; coupe = true; $('#rideau img').animate([{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1, offset: .4 }, { opacity: 0, scale: 1.25 }], { duration: 620, easing: 'ease-in-out' });
    setTimeout(() => r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { r.classList.remove('on'); r.getAnimations().forEach(a => a.cancel()); }, 600);
  };
}

// ---- La barre de droite : on la tire, ou on clique où l'on veut aller. Le nom de la scène suit la souris.
{
  const B = $('#barre'), I = B.querySelector('i'), N = B.querySelector('b'), M = 10; let tient = null;
  const long = () => Math.max(46, (innerHeight - 2 * M) * innerHeight / document.documentElement.scrollHeight), course = () => innerHeight - 2 * M - long();
  const placer = () => { const f = fond_(); B.style.visibility = f > 40 ? '' : 'hidden'; I.style.height = long() + 'px'; I.style.transform = `translateY(${M + course() * bo(scrollY / (f || 1))}px)`; };
  const vers = y => bo((y - M - long() / 2) / course()) * fond_(), dire = (y, cle) => { const x = cle + innerHeight * .4; let n = ''; for (const s of document.querySelectorAll('[data-nom]')) if (s.offsetTop <= x) n = lg == 'en' && s.dataset.nomEn || s.dataset.nom; N.textContent = n; N.style.top = bo(y, 24, innerHeight - 24) + 'px'; };
  addEventListener('scroll', placer, { passive: true }); addEventListener('resize', placer); document.fonts.ready.then(placer); new ResizeObserver(placer).observe(document.body); placer();
  B.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); e.stopPropagation(); trajet = null; but = null; B.setPointerCapture(e.pointerId); B.classList.add('tenue'); if (e.target == I) tient = e.clientY - I.getBoundingClientRect().top - long() / 2; else { tient = 0; if (calme || !m) scrollTo(0, vers(e.clientY)); else but = vers(e.clientY); } dire(e.clientY, vers(e.clientY)); });
  B.addEventListener('pointermove', e => { if (tient == null) return dire(e.clientY, vers(e.clientY)); const y = vers(e.clientY - tient); if (calme || !m) scrollTo(0, y); else but = y; dire(e.clientY, y); });
  for (const x of ['pointerup', 'pointercancel']) B.addEventListener(x, () => { tient = null; B.classList.remove('tenue'); });
}

// ---- Les styles du Dock
// Les mêmes couleurs que dans Kiyomi. Puis la demi-largeur, la hauteur et l'arrondi de chaque Dock.
const STYLES = [['aurore', '35F0A0,2AC8E8,7A6BFF,C66BFF,2FE0C0', 338, 62, 23], ['corail', 'FF3B30,FF8A1F,FFD23D,FF5A1F', 338, 62, 8], ['soie', '7A5CFF,C04DFF,FF4FA3,B05CFF', 371, 62, 31], ['lagon', '1FD67A,A8F04A,2BE0B0,14B866', 268, 48, 12], ['brume', 'BFE9FF,FFFFFF,7CC8FF,D8F4FF', 338, 62, 26, 1], ['aube', 'FF2D3D,B02CFF,2D6BFF,B02CFF', 374, 70, 35]];
const MULTI = '4285F4,9B72F2,F0529C,FF7A45,FFC93D,34C77B,35B8F0';
const allume = ([, p, l, h, rond, clair]) => ({ l, h, rond, clair, pal: new Float32Array(hex(p.split(','))) });
const LEDS = STYLES.map(allume), LED0 = allume([0, MULTI, 338, 62, 23]);
const cinq = p => { const l = p.split(','); return hex([0, 1, 2, 3, 4].map(i => l[i % l.length])); };
let style = 0, change = -9;
$('.pas').innerHTML = STYLES.map(([, p], i) => `<button aria-pressed="${!i}" aria-label="Style ${i + 1}" style="--p:${p.split(',').concat(p.split(',')[0]).map(x => '#' + x).join(',')}"></button>`).join('');
$$('.pas button').forEach((b, i) => b.onclick = () => { style = i; change = t; $$('.pas button').forEach((x, j) => x.setAttribute('aria-pressed', i == j)); });
const verre = { flou: .42, force: 1, disp: 1 };
for (const k in verre) { const e = $('#' + k), f = () => { verre[k] = e.value / 100; e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min) * 100 + '%'); }; e.oninput = f; f(); }

// ---- Le moteur
const toile = $('#gl'); let m = null, t = 0;
try { m = new Moteur(toile); } catch (e) { console.warn(e.message); }
langue();
const fini = () => { const b = $('#bonjour'); b.classList.add('fini'); setTimeout(() => b.classList.add('parti'), 900); };
if (calme || scrollY > 200) $('#bonjour').classList.add('parti');

if (!m) { // Sans carte graphique : les peintures et les textes, simplement.
  document.body.style.background = '#3a3cb8 url(i/soie.jpg) center/cover fixed'; setTimeout(fini, 1900);
} else {
  document.documentElement.classList.add('gl');
  const S = { cc: new Suite(m, 'cc', 83, 4), rec: new Suite(m, 'rec', 36, 3), pil: new Suite(m, 'pil', 89, 4), fin: new Suite(m, 'fin', 75, 4, false) };
  /// Une image seule. `t` reste vide tant qu'elle n'est pas arrivée.
  const IM = {}, im = (n, mip = true) => IM[n] ||= (() => { const x = { t: null }; x.la = fetch('i/' + n).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'premultiply' })).then(b => { x.t = m.poser(m.texture(mip), b); b.close(); }).catch(() => { }); return x; })();
  const style_ = i => Promise.all([im(`s${i}.webp`).la, im(`h${i}.png`).la, im('icones.webp').la]);

  // ---- Le Dock, avec le zoom de Kiyomi : la même formule, recalculée à chaque image.
  const MES = [{"e":8,"c":48.0,"ic":41.27,"sol":142.5,"H":88.0,"d":[623.67,95.67,135.33,52.67]},{"e":8,"c":48.0,"ic":41.27,"sol":142.5,"H":88.0,"d":[623.67,95.67,135.33,52.67]},{"e":13,"c":48.0,"ic":41.27,"sol":142.5,"H":87.0,"d":[641.0,95.67,150.0,52.67]},{"e":8,"c":34.0,"ic":32.6,"sol":145.17,"H":72.0,"d":[571.0,107.0,117.0,44.0]},{"e":8,"c":48.0,"ic":41.27,"sol":142.5,"H":86.0,"d":[623.67,95.67,134.33,52.67]},{"e":8,"c":56.0,"ic":47.27,"sol":141.5,"H":88.0,"d":[658.67,88.67,136.33,58.67]}];
  function loupe(l, es, souris, h, gros, portee) {
    const total = l.reduce((a, x) => a + x[0] + es, 0), pose = m0 => {
      let b = 0; const pr = l.map(([w, z]) => { const c = w + es, d = Math.abs((b + c / 2 - m0) / portee); b += c; return z > 0 && d < 1 ? Math.cos(d * Math.PI / 2) ** 2 : 0; });
      const veut = l.reduce((a, x, i) => a + x[0] * (gros - 1) * h * pr[i] * x[1], 0), peut = .62 * es * l.length + l.reduce((a, x, i) => a + x[0] * .11 * (1 - pr[i]) * x[1], 0), k = veut > peut ? peut / veut : 1, f = veut * k / peut, e = es * (1 - .62 * f);
      let base = 0, x = 0, ou = 0; const o = l.map(([w, z], i) => { const s = 1 + ((gros - 1) * h * k * pr[i] - .11 * f * (1 - pr[i])) * z, c = w + es, cx = w * s + e; if (m0 >= base) ou = x + Math.min((m0 - base) / c, 1) * cx; const r = [x + e / 2, w * s, s]; base += c; x += cx; return r; });
      return [ou, o];
    };
    const M = bo(souris, 0, total); let a = 0, b = total; if (h > 0) for (let i = 0; i < 14; i++) { const c = (a + b) / 2; if (pose(c)[0] < M) a = c; else b = c; } else a = b = M;
    return pose((a + b) / 2)[1];
  }
  const NOMS = { fr: ['Launcher', 'Fichiers', 'Internet', 'Messages', 'Musique', 'Photos', 'Jeux', 'Agenda', 'Notes', 'Control Center'], en: ['Launcher', 'Files', 'Internet', 'Messages', 'Music', 'Photos', 'Games', 'Calendar', 'Notes', 'Control Center'] }, ETI = {};
  const toile_ = (w, h, K, f) => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); q.scale(K, K); f(q); return m.poser(m.texture(true), c); };
  const etiquette = n => ETI[n] ||= (() => { const q = document.createElement('canvas').getContext('2d'), F = '400 13.5px Inter, sans-serif'; q.font = F; const w = q.measureText(n).width + 20; return { w: w + 2, h: 29, t: toile_(w + 2, 29, 5, q => { q.beginPath(); q.roundRect(1, 1, w, 27, 8); q.fillStyle = '#2c2c2e'; q.fill(); q.strokeStyle = 'rgba(255,255,255,.13)'; q.stroke(); q.font = F; q.fillStyle = '#f5f5f7'; q.textBaseline = 'middle'; q.fillText(n, 11, 15); }) }; })();
  const carres = ['#f5f5f7', '#1d1d1f'].map(c => toile_(42, 42, 5, q => { q.fillStyle = c; for (const [x, y] of [[5.3, 5.3], [22.3, 5.3], [5.3, 22.3], [22.3, 22.3]]) { q.beginPath(); q.roundRect(x, y, 14.4, 14.4, 3.6); q.fill(); } }));
  /// Le point d'un rectangle vu en perspective qui se trouve sous la souris : la projection, à l'envers.
  function dessous(x, y, [x0, y0], [x1, y1], [x2, y2], [x3, y3]) {
    const a = x1 - x2, b = x3 - x2, c = x0 - x1 + x2 - x3, d = y1 - y2, e = y3 - y2, f = y0 - y1 + y2 - y3, n = a * e - b * d, g = (c * e - b * f) / n, h = (a * f - c * d) / n;
    const A = x1 - x0 + g * x1 - g * x, B = x3 - x0 + h * x3 - h * x, D = y1 - y0 + g * y1 - g * y, E = y3 - y0 + h * y3 - h * y, N = A * E - B * D;
    return [((x - x0) * E - B * (y - y0)) / N, (A * (y - y0) - (x - x0) * D) / N];
  }
  const etat = { h: 0, x: 440, sur: -1, saut: {}, quel: 0 };
  /// Pose le Dock numéro `i` sur un plan, souris comprise. Rend faux tant que ses images ne sont pas là.
  function dock_(i, o, dt, seul) {
    style_(i); const A = IM[`s${i}.webp`].t, B = IM[`h${i}.png`].t, C = IM['icones.webp'].t; if (!A || !B || !C) return false;
    const d = MES[i], L = LEDS[i], l = [[d.c, 1], [5, 0], ...Array(8).fill([d.c, 1]), [5, 0], [30, 0], [d.H, 0]], tot = l.reduce((a, x) => a + x[0] + d.e, 0), g = 440 - tot / 2;
    m.coins(o); // Où est la souris sur le Dock, tel qu'il est penché ?
    const [bg, bd, hg, hd] = o.pts; const [u, v] = dessous(so.x, so.y, hg, hd, bd, bg);
    const X = u * 880, Y = v * 160, haut = 153 - L.h, sur = t - so.vue < (doigt ? 2.2 : 1e9) && so.la && X > g - 7 && X < g + tot + 7 && Y > haut - (d.ic * 1.6 - (L.h + d.ic) / 2 + 4) * etat.h && Y < 170;
    const auto = !sur && seul && t - so.vue > 2.6, vx = sur ? X : 440 + 300 * Math.sin((t - naissance) * .8);
    etat.h += ((sur || auto ? 1 : 0) - etat.h) * (1 - Math.exp(-dt * 16)); if (etat.h < .0012) etat.h = 0;
    if (sur || auto) etat.x = etat.h < .05 ? vx : me(etat.x, vx, 1 - Math.exp(-dt * (sur ? 40 : 9)));
    const P = loupe(l, d.e, etat.x - g, etat.h, 1.6, (d.c + d.e) * 2), pc = [], k0 = d.sol, mx = etat.x - g; let qui = -1, x0 = d.e / 2;
    P.forEach(([x, w, s], n) => {
      const cx = g + x + w / 2, z = d.ic * s; if (sur && mx >= x - d.e / 2 && mx < x + w + d.e / 2) qui = n;
      if (n == 0) pc.push({ t: carres[L.clair ? 1 : 0], uv: [0, 0, 1, 1], x: cx, y: k0 - z / 2, w: z, h: z, op: 1 });
      else if (n > 1 && n < 10) { const a = t - (etat.saut[n] ?? -9), y = a < 1.5 ? Math.abs(Math.sin(a * Math.PI / .5)) * 17 * (1 - a / 1.5) : 0, q = z * 224 / 208; pc.push({ t: C, uv: [(n - 2) / 8, 0, 1 / 8, 1], x: cx, y: k0 - z / 2 - y, w: q, h: q, op: 1 }); }
      else { const r = n == 1 ? d.e / 2 + d.c * 9 + d.e * 10 + 5 : x0, [dx, dy, dw, dh] = d.d, lg = l[n][0] + d.e - .5, a = g + r - d.e / 2 + .25 - dx, a1 = Math.max(0, a), b1 = Math.min(dw, a + lg); if (b1 > a1) pc.push({ t: B, uv: [a1 / dw, 0, (b1 - a1) / dw, 1], x: cx + (a1 + b1) / 2 - (a + lg / 2), y: dy + dh / 2, w: b1 - a1, h: dh, op: 1 }); }
      x0 += l[n][0] + d.e;
    });
    const nomme = qui == 0 ? 0 : qui > 1 && qui < 10 ? qui - 1 : qui == 11 ? 9 : -1; etat.sur = sur ? qui : -1; etat.quel = i;
    if (nomme >= 0 && etat.h > .25) { const e = etiquette(NOMS[lg][nomme]), [x, w, s] = P[qui]; pc.push({ t: e.t, uv: [0, 0, 1, 1], x: g + x + w / 2, y: Math.min(haut, k0 - d.ic * s) - 24, w: e.w, h: e.h, op: es(etat.h, .25, .8) }); }
    plans_.push({ ...o, a: A, verre: 1, led: L, pieces: pc }); return true;
  }
  let plans_ = [];
  // Cliquer une appli la fait sauter ; le bouton du Launcher et le wifi mènent à leur scène.
  addEventListener('click', e => { if (e.target.closest('a,button,input,nav') || etat.sur < 0) return; const n = etat.sur; if (n == 0 || n == 11) { const s = document.getElementById(n ? 'control-center' : 'launcher'); rejoindre(s.offsetTop + (s.offsetHeight - innerHeight) * (n ? .3 : .5), e.clientX, e.clientY); } else etat.saut[n] = t; });
  const debout = () => innerWidth < innerHeight * .85;
  const peintures = {}; const peindre = n => peintures[n] ||= (() => { const x = { t: m.vide }; fetch(`i/${n}${debout() ? '-p' : ''}.jpg`).then(r => r.blob()).then(createImageBitmap).then(b => { const k = m.texture(); m.poser(k, b); b.close(); x.t = k; }).catch(() => { }); return x; })();
  let de = 'soie', vers = 'soie', quand = -9; peindre('soie');
  const pret = Promise.all([style_(0), document.fonts.load('700 100px Inter')]);
  // Le reste arrive tranquillement pendant qu'on regarde l'accueil.
  style_(0).then(async () => { STYLES.forEach((_, i) => style_(i)); for (const n of ['lagon', 'aurore', 'corail', 'cretes', 'aube', 'brume', 'graphite']) peindre(n); for (const n of [0, 1]) im(`lan${debout() ? 'p' : ''}${n}.webp`, false); for (const x of [S.cc, S.rec, S.pil, S.fin]) await x.charger(); });
  Promise.all([pret, new Promise(r => setTimeout(r, calme ? 0 : 1950))]).then(() => { naissance = t; fini(); });
  let naissance = 1e9;

  // La souris, ou le doigt.
  const so = { x: innerWidth * .5, y: innerHeight * .4, vue: -99, la: false, vx: 0, vy: 0 }, ondes = []; let der = [0, 0, 0];
  const bouge = e => { so.x = e.clientX; so.y = e.clientY; so.vue = t; so.la = true; if (Math.hypot(so.x - der[0], so.y - der[1]) > 130 && t - der[2] > .12) { der = [so.x, so.y, t]; ondes.push({ x: so.x / innerWidth, y: so.y / innerHeight, t, f: .55 }); } };
  addEventListener('pointermove', bouge, { passive: true }); addEventListener('pointerdown', e => { bouge(e); ondes.push({ x: e.clientX / innerWidth, y: e.clientY / innerHeight, t, f: 1.5 }); }, { passive: true });
  addEventListener('touchmove', e => bouge(e.touches[0]), { passive: true });

  document.documentElement.addEventListener('pointerleave', () => so.la = false);
  /// Chaque titre devient une image, pour que le verre puisse la déformer.
  function composer() {
    for (const x of textes || []) m.oublier(x.t); const d = Math.min(devicePixelRatio || 1, 2);
    textes = $$('[data-gl]').map(e => {
      const c = getComputedStyle(e), px = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight), l = (e.classList.contains('un') && !debout() ? e.textContent.replace('\n', ' ') : e.textContent).split('\n'), k = document.createElement('canvas'), q = k.getContext('2d'), r = e.getBoundingClientRect(), b = px * .16;
      const regle = () => { q.font = `700 ${px}px Inter, system-ui, sans-serif`; if ('letterSpacing' in q) q.letterSpacing = c.letterSpacing; q.textBaseline = 'alphabetic'; }; regle();
      const larges = l.map(x => q.measureText(x).width), w = Math.max(...larges) + b * 2, h = lh * l.length + b * 2, K = Math.min(d, 4000 / w); k.width = Math.ceil(w * K); k.height = Math.ceil(h * K); q.scale(K, K); regle(); q.fillStyle = getComputedStyle(e.closest('.sc')).getPropertyValue('--ink') || '#fff';
      const mt = q.measureText('H'), as = mt.fontBoundingBoxAscent || px * .97, ds = mt.fontBoundingBoxDescent || px * .24, al = c.textAlign;
      l.forEach((x, i) => q.fillText(x, al == 'center' ? (w - larges[i]) / 2 : al == 'right' ? w - b - larges[i] : b, b + lh * i + (lh - as - ds) / 2 + as));
      const pad = parseFloat(c.paddingTop) || 0;
      return { e, s: e.closest('.sc'), t: m.poser(m.texture(true), k), w, h, x: al == 'center' ? r.width / 2 : al == 'right' ? r.width - w / 2 + b : w / 2 - b, y: pad + h / 2 - b, op: 1 };
    });
  }
  let bout = 1, tour = -1; const mesurer = () => { bout = document.body.scrollHeight - innerHeight; ou = scenes.map(s => ({ s, y: s.offsetTop, h: s.offsetHeight })); };
  addEventListener('resize', () => { textes = ou = null; }); document.fonts.ready.then(() => textes = ou = null);

  let sy = scrollY, avant = 0, ici = -1, goutte = { x: innerWidth * .62, y: innerHeight * .3, vx: 0, vy: 0, r: 0 }, led = 0, pal = cinq(MULTI), lent = 0, compte = 0, vs = 0, mont = '', invite = -1, ancien = 0, arret = 0;
  const P = id => { const i = scenes.findIndex(s => s.id == id), o = ou[i]; return (sy - o.y) / (o.h - innerHeight); };
  const dedans = id => { const o = ou[scenes.findIndex(s => s.id == id)]; return [(sy + innerHeight - o.y) / innerHeight, (o.y + o.h - sy) / innerHeight]; }; // entrée et sortie, en écrans

  function image(ms) {
    requestAnimationFrame(image); if (document.hidden || document.documentElement.classList.contains('essai')) { avant = ms; return; }
    const dt = bo((ms - avant) / 1000, .001, .05); avant = ms; t += calme ? 0.0001 : dt;
    const W = innerWidth, H = innerHeight, p2 = debout();
    // Une carte graphique lente dessine un peu moins fin plutôt que de saccader.
    if (!calme && t > naissance + 1) { if (dt > .0205 && dt < .05) lent++; if (++compte > 45) { if (lent > 18 && m.q > .5) m.q = Math.max(.5, m.q * .84); compte = lent = 0; } }
    m.taille(W, H, Math.min(devicePixelRatio || 1, p2 ? 2 : 1.5, Math.sqrt(2.7e6 / (W * H)))); 
    if (!ou) mesurer(); if (!textes) composer();
    glisser(ms, dt); const cible = but != null || trajet ? pos : scrollY, as = sy; sy = calme || but != null || trajet || Math.abs(cible - sy) > H * 3 ? cible : sy + (cible - sy) * (1 - Math.exp(-dt * 16)); vs = me(vs, (sy - as) / dt / H, .2);

    // Où l'on est : le nom dans la pilule, et la peinture du fond.
    let n = 0; ou.forEach((o, i) => { if (cible >= o.y - H * .5) n = i; }); const a = scenes[n];
    const titre = nom(a); if (titre != mont) { mont = titre; $('#tete span').innerHTML = `<b>${titre}</b>`; }
    if (n != ici) { ici = n; for (const x of [n + 1]) if (scenes[x]) { peindre(scenes[x].dataset.fond); precharger(scenes[x].id); } precharger(a.id); }
    nav.classList.toggle('cede', a.id == 'dynamic-pill' && P('dynamic-pill') > -.12 && P('dynamic-pill') < 1.02);
    const av = Math.round(bo(cible / (bout || 1)) * 80) / 80; if (av != tour) { tour = av; $('#tete circle+circle').setAttribute('stroke-dasharray', `${av} 1`); }
    const veut = a.id == 'styles' ? STYLES[style][0] : a.dataset.fond;
    if (coupe) { coupe = false; sy = cible; de = vers = veut; quand = -9; }
    if (veut != vers && t - quand > .5) { de = vers; vers = veut; quand = calme ? -9 : t; } peindre(vers);

    const plans = plans_ = [], ajoute = o => { plans.push(o); return o; };
    const inclx = calme ? 0 : (so.x / W - .5), incly = calme ? 0 : (so.y / H - .5), nait = calme ? 1 : ex(sg(t - naissance, .1, 1.5));
    // ---- Le Dock : au pied de l'accueil, puis il vient vers nous.
    const pa = P('accueil'), pd = P('dock'), [, sd] = dedans('dock');
    if (sd > .0 && naissance < 1e8) {
      const z = es(pa, .3, 1), loin = es(pd, .72, 1.02), w0 = Math.min(W * (p2 ? 1.27 : .96), 1180), w1 = p2 ? W * 1.9 : Math.min(W * 1.28, 2300), w = me(w0, w1, z);
      const suit = z * (1 - loin) * (p2 ? -(.5 - bo((etat.x - 102) / 676)) * W * -.72 : 0);
      const o = { x: W / 2 - suit, y: me(H * (p2 ? .84 : .79), H * (p2 ? .56 : .63), z) + (1 - nait) * H * .4 + loin * H * .1, w, h: w * .1818, rx: me(0, 20, z) - incly * 9 * z, ry: me(0, -19, z) + inclx * 24 * z + pd * 9, rz: me(0, -4.5, z), e: 1 + loin * .25, op: nait * (1 - es(pd, .84, 1.04)) };
      o.y -= Math.max(0, o.y - (H - 66 - o.h * .3)) * loin * nait; // Jamais sur « Faites défiler ».
      dock_(0, o, dt, !calme && (z > .25 || t - naissance > 2.2));
    } else etat.sur = -1;
    // ---- Ses styles
    const pl = P('styles'), [el, sl] = dedans('styles');
    if (el > .35 && sl > .2) {
      const k = bo(t - change, 0, 2), r = calme || change < 0 ? 1 : 1 - Math.exp(-k * 7) * Math.cos(k * 15) * .22, e = ex(sg(el, .45, 1)), w = p2 ? W * 1.27 : Math.min(W * 1.02, 1650);
      dock_(style, { x: W / 2, y: H * (p2 ? .45 : .53) + (1 - e) * H * .3, w, h: w * .1818, rx: 14 - incly * 16, ry: inclx * 30, rz: -2 + inclx * 3, e: r, op: e * es(sl, .25, .7) }, dt, false);
    }
    // ---- Control Center
    const pc = P('control-center'), [ec, sc] = dedans('control-center');
    if (ec > .2 && sc > .1) { const x = S.cc.paire(sg(pc, .0, .92) * 82), h = p2 ? H * .62 : H * 1.02, e = ex(sg(ec, .3, 1.15)), zo = Math.sin(Math.PI * sg(pc, .38, .78)) ** 2;
      if (x) ajoute({ x: p2 ? W * .5 : me(W * .69, W * .62, zo), y: H * (p2 ? .55 : .53) + (1 - e) * H * .7, w: h * .7778, h, z: zo * (p2 ? 60 : 330), rx: 9 - incly * 14 - zo * 6, ry: me(-34, 26, pc) + inclx * 18, rz: me(5, -3, pc), op: e * es(sc, .2, .75), a: x[0], b: x[1], mel: x[2], verre: 1, flou: 2.2, bas: .5 }); }
    // ---- Launcher
    const pn = P('launcher'), [, sn] = dedans('launcher'), ouvre = es(pn, .2, .44), voile = Math.max(0, ouvre - es(pn, .9, 1.04));
    if (ouvre > 0 && sn > .2) { const s = p2 ? 'p' : '', r = p2 ? .75 : 1.6, x = im(`lan${s}0.webp`, false).t, y = im(`lan${s}1.webp`, false).t; let w = Math.min(W * (p2 ? 1.06 : 1.02), H * .93 * r), h = w / r; const fin = es(pn, .9, 1.04); if (x) ajoute({ x: W / 2 + inclx * -18, y: H * .545 + incly * -14, w, h, z: (1 - ouvre) * 420 + fin * 500, rx: -incly * 5, ry: inclx * 7, rz: 0, op: ouvre * (1 - fin), a: x, b: y || x, gl: y ? es(pn, .56, .8) : 0, band: p2 ? [.09, .935] : [.1, .865], verre: 0 }); }
    $('#l1').style.opacity = 1 - es(pn, .12, .24);
    // ---- Search
    const pr = P('search'), [er, sr] = dedans('search');
    if (er > .2 && sr > .1) { const x = S.rec.paire(pr < .6 ? sg(pr, .02, .6) * 33 : 33 + sg(pr, .6, .7) * 2), e = ex(sg(er, .3, 1.15)), w = p2 ? W * 1.12 : Math.min(W * .76, H * 1.28); if (x) ajoute({ x: p2 ? W * .5 : W * .37, y: H * (p2 ? .56 : .6) + (1 - e) * H * .6, w, h: w * .842, rx: 12 - incly * 12, ry: me(32, -8, pr) + inclx * 20, rz: me(-5, 2, pr), op: e * es(sr, .2, .75), a: x[0], b: x[1], mel: x[2], verre: 1, flou: 1.9 }); }
    // ---- Dynamic Pill
    const pp = P('dynamic-pill'), [ep, sp] = dedans('dynamic-pill');
    if (ep > .3 && sp > .1) { const BO = [[0, 20], [21, 39], [40, 57], [58, 78], [79, 88]], q = bo(pp, 0, .999) * 5, i = Math.floor(q), u = q - i, f = me(BO[i][0], BO[i][1], sg(u, .0, i == 0 || i == 3 ? .6 : .5)), x = S.pil.paire(f), e = ex(sg(ep, .45, 1.1)), w = p2 ? W * 1.12 : Math.min(W * .72, H * 1.12), saut = calme ? 0 : Math.exp(-u * 9) * (i > 2 ? 1 : .25);
      if (x) ajoute({ x: W / 2, y: H * (p2 ? .31 : .35) - (1 - e) * H * .7, w, h: w * .479, z: saut * -260, rx: -16 + incly * 14 + pp * 8, ry: me(-16, 14, pp) + inclx * 24, rz: me(3, -2, pp), op: e * es(sp, .2, .75), a: x[0], b: x[1], mel: x[2], verre: 1, bas: 2 });
      const tx = PILL[lg][i]; if ($('#p1').textContent != tx) $('#p1').textContent = tx; }
    // ---- Le bureau entier : on est dedans, puis on recule.
    const pb = P('bureau'), [eb, sb] = dedans('bureau'); let sombre = 0; const bu = es(pb, .1, .5);
    if (eb > .6 && sb > -.2) { const x = S.fin.paire(sg(pb, .3, .88) * 74), r = 1.6, plein = Math.max(W, H * r) * 1.02, w = me(plein, Math.min(W * (p2 ? .95 : .74), H * .92), bu), h = w / r, o = { x: W / 2, y: H * me(.5, .575, bu) + Math.min(0, (sb - 1) * H), w, h, rx: me(0, 13, bu) - incly * 12 * bu, ry: inclx * 26 * bu + Math.sin(bu * Math.PI) * -22, rz: 0, op: es(eb, .72, 1.05), a: x?.[0], b: x?.[1], mel: x?.[2] || 0, plein: 1, rond: me(0, w * .018, bu), verre: 0 }; if (x) ajoute(o); sombre = bu * .72; }
    for (const e of [$('#b1'), $('#b2')]) e.style.opacity = bu;
    if (a.id == 'telecharger') sombre = Math.max(0, .72 * sg(sb, -.6, .6)) + .12;

    // ---- La goutte de verre : elle flotte sur le nom, et suit la souris.
    const libre = t - so.vue > 1.8 || p2 && pa > .05, G = Math.min(W * (p2 ? .17 : .088), 150) * ex(sg(t - naissance, .5, 1.6)) * (1 - es(pa, .22, .6)), gx = libre ? W * (.5 + .29 * Math.sin(t * .47 + 1)) : so.x, gy = libre ? (textes[0].e.getBoundingClientRect().top + textes[0].y + textes[0].h * .02) + H * .075 * Math.sin(t * .83) : so.y;
    const rai = libre ? 9 : 120, am = libre ? 5 : 17; for (const [k, c] of [['x', gx], ['y', gy]]) { const v = 'v' + k; goutte[v] += ((c - goutte[k]) * rai - goutte[v] * am) * dt; goutte[k] += goutte[v] * dt; }
    const surDock = etat.sur >= 0 ? 0 : 1; const cu = etat.sur == 0 || etat.sur == 11 || etat.sur > 1 && etat.sur < 10 ? 'pointer' : ''; if (document.body.style.cursor != cu) document.body.style.cursor = cu; goutte.r = me(goutte.r, G * surDock, 1 - Math.exp(-dt * 9));
    // ---- Le contour lumineux de l'écran
    const couleur = cinq(a.id == 'styles' ? STYLES[style][1] : MULTI); pal = pal.map((v, i) => me(v, couleur[i], 1 - Math.exp(-dt * 6)));
    const veutled = a.id == 'styles' ? es(el, .7, 1) * 1 : a.id == 'bureau' ? bu * .0 : a.id == 'accueil' ? Math.exp(-Math.max(0, t - naissance - .6) * .55) * .95 * (t > naissance ? 1 : 0) : 0; led = me(led, veutled, 1 - Math.exp(-dt * 6));

    // « Faites défiler » : à l'accueil, puis une petite flèche quand on s'arrête en route.
    if (Math.abs(cible - ancien) > 2) { ancien = cible; arret = t; } const inv = t > naissance + 1 && (cible < 30 ? 2 : t - arret > 3.5 && !['styles', 'telecharger', 'accueil'].includes(a.id) ? 1 : 0); if (inv != invite) { invite = inv; $('#suite').className = ['', 'bref', 'on'][inv]; }
    while (ondes.length > 6 || ondes[0] && t - ondes[0].t > 1.8) ondes.shift();
    const o4 = new Float32Array(24); ondes.forEach((o, i) => o4.set([o.x, o.y, (t - o.t) * .62, o.f * (1 - (t - o.t) / 1.8)], i * 4));
    const visibles = []; for (const x of textes) { const r = x.e.getBoundingClientRect(); const y = r.top + x.y; if (y + x.h / 2 < 0 || y - x.h / 2 > H) continue; let op = 1, e = 1; if (x.s.id == 'accueil') { op = ex(sg(t - naissance, 0, 1)); e = me(1.1, 1, ex(sg(t - naissance, 0, 1.4))); } if (x.s.id == 'launcher') { op = 1 - es(pn, .12, .25); e = 1 + ouvre * .5; } visibles.push({ t: x.t, x: r.left + x.x, y, w: x.w, h: x.h, op, e, ry: 0, rx: 0, rz: 0 }); }
    const mix = io(sg(t - quand, 0, 1.25)), A = peindre(de).t, B = peindre(vers).t;
    m.image({ led_t: t, a: A, b: B, mix: B === m.vide ? 0 : mix, t: t + sy / H * 1.6, haut: bo(vs, -2, 2), onde: o4, textes: visibles, plans, voile, sombre, led, pal: new Float32Array(pal), flou: verre.flou, force: verre.force, disp: verre.disp, goutte: [goutte.x, goutte.y, Math.max(goutte.r, 1), goutte.r > 6 ? 1 : 0], vit: [goutte.vx / 60, goutte.vy / 60] });
  }
  const precharger = id => ({ dock: [], styles: [], 'control-center': [S.cc], launcher: [], search: [S.rec], 'dynamic-pill': [S.pil], bureau: [S.fin] })[id]?.forEach(s => s.charger());
  requestAnimationFrame(image);
}
$('#suite').onclick = () => { but = null; if (calme || !m) return scrollBy(0, innerHeight); trajet = { a: scrollY, b: Math.min(fond_(), scrollY + innerHeight * (scrollY < 30 ? 1.6 : .9)), t: performance.now(), d: 1700 }; };
