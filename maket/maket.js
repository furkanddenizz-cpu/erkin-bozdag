{
const P = PROJE, $ = s => document.querySelector(s), kok = document.documentElement;
const sahne = $('#sahne'), panel = $('#panel'), oda = $('#oda'), tuval = $('#tuval'), ipucu = $('#ipucu'), etk = $('#etiketler');
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches, bekle = ms => new Promise(r => setTimeout(r, sakin ? 0 : ms));
const say = x => x.toLocaleString('tr'), RAD = Math.PI / 180;
const OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
const [KX, KY, KW, KH] = KESIK, KATMAN = { bina: [$('#kBina'), 1080, 1920], plan: [$('#kPlan'), KW / 2, KH / 2], zemin: [$('#kZemin'), P.zemin.en, P.zemin.boy] };
for (const [e, w, h] of Object.values(KATMAN)) e.style.cssText = `width:${w}px;height:${h}px`;

/* --- Daireler: plan pikselinden (1 piksel = 1 cm) sayfadaki yerine */
const DAIRE = {};
for (const k of P.katlar) for (const [no, tip, ayna] of k.daire) {
  const y = YERLER[tip], [kx, ky] = k.kay ? P.kayma[tip] : [0, 0], X = x => ayna ? P.eksen - x - kx : x + kx, Y = v => v + ky;
  const kutu = ([a, b, c, d]) => [Math.min(X(a), X(c)), Y(b), Math.max(X(a), X(c)), Y(d)];
  const d = DAIRE[no] = { no, tip, ayna: !!ayna, kat: k, ad: y.ad, m2: y.m2, kx, ky, X, Y, kutu: kutu(y.kutu) };
  d.odalar = y.oda.map(o => { const p = [...o.alan.flatMap(r => [[r[0], r[1]], [r[2], r[3]]]), ...o.sinir].map(q => [X(q[0]), Y(q[1])]), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return { id: o.id, ad: o.ad, m2: o.m2, alan: o.alan.map(kutu), sinir: o.sinir.map(q => [X(q[0]), Y(q[1])]), kutu: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; });
}
const katBul = n => P.katlar.find(k => k.no === n), odaBul = (d, id) => d.odalar.find(o => o.id === id);
const B = { dugme: 'Bilgi alın', mesaj: d => `Merhaba, ${P.ad} projesinde ${d ? `${d.kat.no}. kattaki ${d.no} numaralı daire (${d.ad}, ${say(d.m2)} m²)` : 'daireler'} hakkında bilgi almak istiyorum.`, dip: `Mimari tasarım: ${P.mimar}.`, ...P.bilgi };
let hal = null, sira = 0, isik = 0, gezilen = [];

/* --- Adres: #kat-2, #zemin, #daire-9, #daire-9-salon. Geri tuşu bir önceki ekrana döner */
function oku() {
  const h = location.hash, k = h.match(/^#kat-(\d+)/), d = h.match(/^#daire-(\d+)(?:-([a-z0-9]+))?$/);
  if (h === '#zemin') return { ek: 'zemin' };
  if (d && DAIRE[d[1]]) { const x = DAIRE[d[1]]; return { ek: 'daire', kat: x.kat, daire: x, oda: d[2] && odaBul(x, d[2]) ? d[2] : '' }; }
  if (k && katBul(+k[1])) return { ek: 'kat', kat: katBul(+k[1]) };
  return { ek: 'bina' };
}
const git = h => { if (location.hash !== '#' + h) location.hash = h; };
const katmanAdi = h => h.ek === 'bina' ? 'bina' : h.ek === 'zemin' ? 'zemin' : 'plan';

/* --- Kamera: istenen bölgeyi panelin dışında kalan alana oturtur */
function alan() {
  const W = innerWidth, H = innerHeight, r = panel.getBoundingClientRect(), yan = r.top <= 1 && r.width < W;
  return yan ? { w: W - r.width, h: H, u: 66 } : { w: W, h: Math.min(H, r.top + 18), u: 62, alt: 1 };
}
const kamlar = {}; let kamT = 0;
function hedef(h) {
  const a = alan(), ad = katmanAdi(h), [, w, g] = KATMAN[ad], dar = a.alt, ih = a.h - a.u - (dar ? 26 : 30);
  let [x0, y0, x1, y1] = ad === 'bina' ? P.binaOdak : [0, 0, w, g];
  if (h.daire) { const [p, q, r, t] = h.daire.kutu, b = 40; [x0, y0, x1, y1] = [(p - KX - b) / 2, (q - KY - b) / 2, (r - KX + b) / 2, (t - KY + b) / 2]; }
  let s = Math.min((a.w - (ad === 'bina' ? 0 : 12)) / (x1 - x0), ih / (y1 - y0));
  if (ad === 'bina') s = Math.max(s, dar ? a.w / w : 0);
  let x = a.w / 2 - s * (x0 + x1) / 2, y = a.u + ih / 2 - s * (y0 + y1) / 2;
  if (ad === 'bina') { if (w * s >= a.w) x = Math.min(0, Math.max(a.w - w * s, x)); if (g * s >= a.h) y = Math.min(0, Math.max(a.h - g * s, y)); sahne.classList.toggle('genis', w * s < a.w - 2); }
  return { x, y, s };
}
function koy(ad, k) { kamlar[ad] = k; const e = KATMAN[ad][0]; e.style.transform = `translate(${k.x}px,${k.y}px) scale(${k.s})`; e.style.setProperty('--ters', 1 / k.s); }
function kamera(ms = 0, b = hedef(hal), ad = katmanAdi(hal)) {
  const a = kamlar[ad], t0 = performance.now(), no = ++kamT;
  if (!ms || sakin || !a) return koy(ad, b), Promise.resolve();
  return new Promise(bit => (function adim(t) {
    if (no !== kamT) return bit();
    const q = Math.min(1, Math.max(0, (t - t0) / ms)), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, s = a.s * (b.s / a.s) ** e, f = Math.abs(b.s - a.s) > 1e-6 ? (s - a.s) / (b.s - a.s) : e;
    koy(ad, { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, s });
    q < 1 ? requestAnimationFrame(adim) : bit();
  })(t0));
}

/* --- Ekran değişimi */
async function uygula() {
  const eski = hal, yeni = oku(), no = ++sira;
  if (eski && eski.ek === yeni.ek && eski.kat === yeni.kat && eski.daire === yeni.daire && eski.oda === yeni.oda) return;
  hal = yeni; const ad = katmanAdi(yeni), once = eski && katmanAdi(eski), d = yeni.daire;
  if (d) { const n = yeni.oda ? odaBul(d, yeni.oda).ad : ''; if (gezilen.daire !== d.no) { gezilen = []; gezilen.daire = d.no; } if (n && !gezilen.includes(n)) gezilen.push(n); }
  else renkKapat();
  if (ad === 'plan') planKoy(yeni.kat); if (ad === 'zemin') { const i = $('#kZemin img'); if (!i.src) i.src = P.zemin.plan; }
  cizPanel(); baslik(); $('#bekle').hidden = true;
  if (d && eski && eski.daire === d && ucAcik) { yeni.oda ? uc.odaya(yeni.oda) : uc.kusa(); ipucuYaz(); return; }
  odaKapat();
  if (once && once !== ad && !sakin) { // binadan kata: seçilen kata yaklaşırken plan belirir
    if (once === 'bina' && (yeni.kat || ad === 'zemin')) { const s = (yeni.kat || P.zemin).sinir, a = alan(), k = kamlar.bina, cx = s.reduce((t, p) => t + p[0], 0) / s.length, cy = s.reduce((t, p) => t + p[1], 0) / s.length, z = k.s * 1.7; kamera(650, { x: a.w / 2 - cx * z, y: a.h / 2 - cy * z, s: z }, 'bina'); await bekle(330); if (no !== sira) return; }
    koy(ad, hedef(yeni.daire ? { ek: 'kat', kat: yeni.kat } : yeni));
  }
  sahne.dataset.ek = ad; cizNokta();
  const yol = kamera(eski ? 650 : 0);
  if (yeni.kat) ucHazirla().catch(() => {});
  if (d) daireAc(d, no, !!eski, yol);
}
function planKoy(k) { const i = $('#kPlan img'); if (i.getAttribute('src') !== k.plan) i.src = k.plan; i.alt = `${k.no}. kat taslak planı`; }

/* --- 3D daire (3b/daire3b.js) */
let uc = null, ucIs = null, ucYok = false, ucAcik = false;
function ucHazirla() {
  return ucIs ||= (async () => {
    const m = await import('./3b/daire3b.js');
    uc = await m.motorKur({ tuval, kok: './3b/', olay: { odaSec: id => git(`daire-${hal.daire.no}-${id}`), dokun: () => ipucu.classList.add('git'), kip: ipucuYaz, kare: ucKare } });
    uc.saat(isik, true); renkKur(m.RENKLER);
    tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); ucBozuldu(); });
    return uc;
  })().catch(e => { ucBozuldu(e); throw e; });
}
function ucBozuldu(e) { if (e) console.warn('3D açılamadı', e); ucYok = true; odaKapat(); $('#bekle').hidden = true; if (hal.daire) { cizPanel(); kamera(); } }
async function daireAc(d, no, yumusak, yol) {
  if (ucYok) return;
  const zam = setTimeout(() => { if (no === sira) $('#bekle').hidden = false; }, 500);
  try { await ucHazirla(); const v = await uc.yukle(d.tip, d.ayna); if (no !== sira || !v) return; await yol; if (no !== sira) return; }
  catch (e) { if (no === sira) { if (!ucYok) { console.warn('Daire açılamadı', e); $('#panel .alt').textContent = 'Daire açılamadı. İnternetinizi kontrol edip sayfayı yenileyin.'; } } return; }
  finally { clearTimeout(zam); if (no === sira) $('#bekle').hidden = true; }
  ucAcik = true; oda.hidden = false; boyut(); uc.saat(isik, true);
  if (hal.oda) uc.odaya(hal.oda, true);
  else if (yumusak && !sakin) { // plan resmiyle aynı yerden başlar, sonra eğilir
    const a = alan(), k = kamlar.plan, v = uc.daire(), px = (a.w / 2 - k.x) / k.s * 2 + KX, py = (a.h / 2 - k.y) / k.s * 2 + KY, t = ((d.ayna ? P.eksen - px : px) - d.kx - v.ox) / 100;
    uc.yuksel({ x: d.ayna ? v.en - t : t, y: (v.oy - (py - d.ky)) / 100, ppm: 50 * k.s });
  }
  uc.goster(); etk.dataset.k = ''; oda.offsetWidth; oda.classList.add('on'); ipucuYaz();
}
function odaKapat() { if (!ucAcik) return; ucAcik = false; oda.classList.remove('on'); etk.innerHTML = ''; etk.dataset.k = ''; setTimeout(() => { if (!ucAcik) { oda.hidden = true; uc && uc.gizle(); } }, sakin ? 0 : 420); }
function ipucuYaz() { if (!ucAcik) return; ipucu.textContent = hal.oda ? 'Yere dokunun, yürüyün' : 'Bir odaya dokunun, içine girin'; const n = sira; ipucu.classList.add('git'); setTimeout(() => { if (n === sira && ucAcik) ipucu.classList.remove('git'); }, 2100); setTimeout(() => { if (n === sira) ipucu.classList.add('git'); }, 7500); }
function boyut() { const a = alan(); oda.style.width = a.w + 'px'; oda.style.height = a.h + 'px'; if (uc && ucAcik) uc.boyut(Math.round(a.w), Math.round(a.h)); }
// Her karede: oda / kapı etiketleri, haritadaki yön, yürüyünce değişen oda
function ucKare({ ic, kip, gecis, yuruyor }) {
  if (!ucAcik || !hal.daire) return; const v = uc.daire(), d = hal.daire, i = uc.odaNo();
  if (kip === 'ic' && !gecis && !yuruyor && v.oda[i].id !== hal.oda) { hal = { ...hal, oda: v.oda[i].id }; const n = odaBul(d, hal.oda).ad; if (!gezilen.includes(n)) gezilen.push(n); history.replaceState(null, '', `#daire-${d.no}-${hal.oda}`); cizPanel(); baslik(); }
  const k = kip === 'kus' ? 'kus' : 'ic' + i;
  if (etk.dataset.k !== k) { etk.dataset.k = k;
    etk._n = kip === 'kus' ? v.oda.map(o => ({ id: o.id, ad: o.ad, p: [...o.orta, .7], m: o.m2 })).sort((a, b) => b.m - a.m) : v.gec.filter(g => (g[2] === i || g[3] === i) && g[2] >= 0 && g[3] >= 0 && g[3] < v.oda.length).map(g => { const o = v.oda[g[2] === i ? g[3] : g[2]]; return { id: o.id, ad: o.ad, p: [g[0], g[1], 1.45], m: 9 }; });
    etk.innerHTML = etk._n.map(o => `<button type="button" data-oda="${o.id}" class="${kip === 'kus' ? o.m < 5.5 ? 'ufak' : 'yer' : 'kapi'}">${kip === 'kus' ? '' : OK}${kip === 'kus' ? o.ad.replace(' odası', '') : o.ad}</button>`).join(''); }
  const W = oda.clientWidth, H = oda.clientHeight, dolu = [];
  [...etk.children].forEach((b, n) => {
    const o = etk._n[n], e = uc.ekran(...o.p); let g = e.on && !gecis && !(kip === 'ic' && yuruyor);
    if (g) { const w = b.offsetWidth, h = b.offsetHeight, x = Math.max(8, Math.min(W - w - 8, e.x - w / 2)); let y = Math.max(66, Math.min(H - 100, e.y - h / 2)); const c = () => dolu.find(r => x < r[2] + 4 && x + w > r[0] - 4 && y < r[3] + 3 && y + h > r[1] - 3);
      if (c()) { if (kip === 'kus') { const r = c(), a = r[3] + 4, u = r[1] - h - 4; y = Math.abs(a - y) < Math.abs(u - y) ? a : u; if (c() || Math.abs(y + h / 2 - e.y) > 34) g = false; } else { y = c()[3] + 5; if (c()) g = false; } }
      if (g) { dolu.push([x, y, x + w, y + h]); b.style.transform = `translate(${x}px,${y}px)`; } }
    b.style.visibility = g ? 'visible' : 'hidden';
  });
  const y = $('#yon'); if (y) { const x = v.ox + uc.planX(ic.x) * 100; y.setAttribute('transform', `translate(${d.X(x)},${d.Y(v.oy - ic.y * 100)}) rotate(${-ic.yaw / RAD})`); }
}
function renkKur(R) {
  const k = $('#renkler');
  k.innerHTML = Object.entries(R).map(([ad, [m, s]]) => `<div role="group" aria-label="${ad}"><span>${ad}</span>${s.map(([n, r, g], i) => `<button type="button" data-m="${m}" data-i="${i}" aria-label="${n}" title="${n}" aria-pressed="${!i}"><i style="background:${g || r}"></i></button>`).join('')}</div>`).join('');
  k.onclick = e => { const b = e.target.closest('button'); if (!b || !uc) return; uc.renk(b.dataset.m, Object.values(R).find(x => x[0] === b.dataset.m)[1][b.dataset.i][1]); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
}
const renkKapat = () => { $('#renkler').hidden = true; $('#renkAc').setAttribute('aria-expanded', false); };
$('#renkAc').onclick = () => { const k = $('#renkler'); k.hidden = !k.hidden; $('#renkAc').setAttribute('aria-expanded', !k.hidden); if (!k.hidden) ipucu.classList.add('git'); };

/* --- Yazılar */
function baslik() {
  const g = $('#geri'), h = hal; g.hidden = h.ek === 'bina' && !P.don;
  g.querySelector('span').textContent = h.oda ? `Daire ${h.daire.no}` : h.daire ? `${h.kat.no}. kat` : h.ek !== 'bina' ? 'Bina' : P.don ? P.don.ad : '';
  g.onclick = () => h.oda ? git('daire-' + h.daire.no) : h.daire ? git('kat-' + h.kat.no) : h.ek !== 'bina' ? git('bina') : location.assign(P.don.adres);
  $('#dis').hidden = h.ek !== 'bina';
}
function cizNokta() {
  if (hal.ek === 'bina') { const e = $('#kBina'), L = [...P.katlar.map(k => ['kat-' + k.no, k.no + '. kat', k]), ['zemin', 'Zemin', P.zemin]];
    e.querySelector('svg').innerHTML = L.map(([a, , k]) => `<polygon data-git="${a}" points="${k.sinir.join(' ')}"/>`).join('');
    e.querySelector('.noktalar').innerHTML = L.map(([a, n, k]) => `<button type="button" class="kat" data-git="${a}" style="left:${k.etiket[0]}px;top:${k.etiket[1]}px">${n}</button>`).join(''); }
  else if (hal.kat) { const e = $('#kPlan'), s = e.querySelector('svg'); s.setAttribute('viewBox', `${KX} ${KY} ${KW} ${KH}`);
    const D = hal.kat.daire.map(d => DAIRE[d[0]]), p = 9;
    s.innerHTML = D.map(d => `<g data-git="daire-${d.no}">${d.odalar.map(o => o.alan.map(r => `<rect x="${r[0] - p}" y="${r[1] - p}" width="${r[2] - r[0] + 2 * p}" height="${r[3] - r[1] + 2 * p}"/>`).join('') + (o.sinir.length ? `<polygon points="${o.sinir.join(' ')}"/>` : '')).join('')}</g>`).join('');
    e.querySelector('.noktalar').innerHTML = D.map(d => `<button type="button" data-git="daire-${d.no}" style="left:${((d.kutu[0] + d.kutu[2]) / 2 - KX) / 2}px;top:${((d.kutu[1] + d.kutu[3]) / 2 - KY) / 2}px">Daire ${d.no}</button>`).join(''); }
}
const parca = (plan, [x0, y0, x1, y1]) => { const w = x1 - x0, h = y1 - y0, z = Math.max(104 / w, 74 / h); return `background:url(${plan}) ${-(x0 - KX + w / 2) * z + 52}px ${-(y0 - KY + h / 2) * z + 37}px/${KW * z}px auto`; };
const butun = (plan, [x0, y0, x1, y1]) => { const w = x1 - x0, h = y1 - y0, z = Math.min(100 / w, 70 / h); return `background:#fff url(${plan}) ${-(x0 - KX + w / 2) * z + 52}px ${-(y0 - KY + h / 2) * z + 37}px/${KW * z}px auto`; };
function cizPanel() {
  const { ek, kat: k, daire: d } = hal, o = hal.oda && odaBul(d, hal.oda), uy = `<p class="uyari">${P.uyari}</p>`, bilgi = `<button type="button" class="ana" data-bilgi>${B.dugme}</button>`;
  const l0 = panel.querySelector('.odalar'), kay = l0 && l0.dataset.d === String(d && d.no) ? l0.scrollLeft : null;
  if (ek === 'bina') panel.innerHTML = `<div><h1>${P.ad}</h1><p class="alt">${P.tanim}</p></div><div class="katlar">${P.katlar.map(k => `<button type="button" data-git="kat-${k.no}"><b>${k.no}. kat</b><span>${[...new Set(k.daire.map(x => YERLER[x[1]].ad))].join(', ')}</span><span class="durum">${k.daire.length} daire</span></button>`).join('')}<button type="button" data-git="zemin"><b>Zemin</b><span></span><span class="durum">${P.zemin.dukkan.length} dükkân</span></button></div>${uy}`;
  else if (ek === 'zemin') panel.innerHTML = `<div><h1>${P.zemin.ad}</h1><p class="alt">Dükkânlar caddeye bakar. Bina ve araç girişi arka tarafta.</p></div><div class="katlar">${P.zemin.dukkan.map(([a, m]) => `<p><b>${a}</b><span class="durum">${say(m)} m²</span></p>`).join('')}</div><div class="sira"><button type="button" class="ana" data-git="kat-1">1. kata çıkın</button></div>${uy}`;
  else if (!d) panel.innerHTML = `<div class="bas"><div><h1>${k.no}. kat</h1><p class="alt">${k.daire.length} daire. İçine girmek için birine dokunun.</p></div></div>
    <div class="secim" role="group" aria-label="Kat"><button type="button" data-git="zemin">Zemin</button>${[...P.katlar].reverse().map(x => `<button type="button" data-git="kat-${x.no}" aria-pressed="${x === k}">${x.no}. kat</button>`).join('')}</div>
    <div class="odalar">${k.daire.map(x => DAIRE[x[0]]).map(x => `<button type="button" data-git="daire-${x.no}"><span class="res" style="${butun(k.plan, x.kutu)}"></span>Daire ${x.no}<small>${x.ad}, ${say(x.m2)} m²</small></button>`).join('')}</div>${uy}`;
  else {
    const kaydirici = ucYok ? '' : `<label class="isik"><span>Gündüz</span><input id="isik" type="range" min="0" max="100" value="${isik * 100}" aria-label="Gündüzden akşama ışık" aria-valuetext="${saat(isik)}"><span id="saat">Akşam</span></label>`;
    const liste = `<div class="odalar" data-d="${d.no}">${d.odalar.map(x => `<button type="button" ${ucYok ? 'disabled' : `data-oda="${x.id}"`} class="${x.id === hal.oda ? 'sec' : ''}"><span class="res" style="${parca(k.plan, x.kutu)}"></span>${x.ad}<small>${say(x.m2)} m²</small></button>`).join('')}</div>`;
    panel.innerHTML = o ? `<div class="bas"><div><h1>${o.ad}</h1><p class="alt">${say(o.m2)} m². Daire ${d.no}, ${k.no}. kat.</p><div class="sira" style="margin-top:12px">${bilgi}</div></div>${harita(d)}</div>${kaydirici}${liste}${uy}`
      : `<div class="bas"><div><h1>Daire ${d.no}</h1><p class="alt">${ucYok ? 'Bu cihazda 3D görünüm açılamadı. Daireyi planda görebilirsiniz.' : `${k.no}. kat, ${d.ad}, ${say(d.m2)} m²`}</p></div>${bilgi}</div>${kaydirici}${liste}${uy}`;
  }
  panel.scrollTop = 0; const l = panel.querySelector('.odalar'), s = l && l.querySelector('.sec'); if (l && kay != null) l.scrollLeft = kay; if (s) l.scrollTo({ left: s.offsetLeft - l.offsetLeft - 60, behavior: kay != null && !sakin ? 'smooth' : 'auto' });
}
function harita(d) {
  const p = 30, [a, b, c, e] = d.kutu, x0 = a - p, y0 = b - p, w = c - a + 2 * p, h = e - b + 2 * p, r = Math.max(w, h) / 990;
  return `<button type="button" class="harita" data-git="daire-${d.no}" aria-label="Daireye yukarıdan bakın" style="aspect-ratio:${w}/${h};${h > w ? `width:auto;height:${Math.min(150, 104 * h / w)}px` : ''}"><img src="${d.kat.plan}" alt="" style="width:${KW / w * 100}%;left:${(KX - x0) / w * 100}%;top:${(KY - y0) / h * 100}%"><svg viewBox="${x0} ${y0} ${w} ${h}"><g id="yon"><g transform="scale(${r})"><path d="M0 0L-150 -270A310 310 0 0 1 150 -270Z" fill="#ff9169" fill-opacity=".72"/><circle r="40" fill="#fff" stroke="#232326" stroke-width="14"/></g></g></svg></button>`;
}
const saat = v => v < .25 ? 'gündüz' : v < .75 ? 'gün batımı' : 'akşam';

/* --- Pencereler */
const ga = $('#galeri'), bi = $('#bilgi');
function galeriAc() {
  if (!ga.firstChild) {
    ga.innerHTML = `<div class="kay" tabindex="0">${P.disaridan.map(([s, a]) => `<figure><img src="${s}" alt="${P.ad}, ${a.toLocaleLowerCase('tr')}"></figure>`).join('')}</div><div class="altbar"><button type="button" data-y="-1" aria-label="Önceki">←</button><p></p><button type="button" data-y="1" aria-label="Sonraki">→</button><button type="button" data-kapat>Kapatın</button></div>`;
    const kay = ga.querySelector('.kay'), i = () => Math.round(kay.scrollLeft / kay.clientWidth) || 0, yaz = () => ga.querySelector('p').textContent = P.disaridan[i()][1];
    const gec = y => kay.scrollTo({ left: ((i() + y + P.disaridan.length) % P.disaridan.length) * kay.clientWidth, behavior: sakin ? 'auto' : 'smooth' });
    kay.addEventListener('scroll', yaz); ga.addEventListener('click', e => { const b = e.target.closest('[data-y]'); if (b) gec(+b.dataset.y); });
    ga.addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); gec(e.key === 'ArrowLeft' ? -1 : 1); } });
    yaz();
  }
  ga.showModal();
}
function bilgiAc() {
  const m = `${B.mesaj(hal.daire)}${hal.daire && gezilen.length ? ` Gezdiğim yerler: ${gezilen.join(', ').toLocaleLowerCase('tr')}.` : ''}`;
  bi.innerHTML = `<div class="ic"><h2>Mesajınız hazır</h2><p class="balon"></p>
    ${P.telefon ? `<a class="ana" style="display:grid;place-items:center;text-decoration:none" href="https://wa.me/${P.telefon}?text=${encodeURIComponent(m)}">WhatsApp'ta gönderin</a>` : '<p>Bu mesaj, sitede WhatsApp hattına gider. Burada kimseye gönderilmez.</p>'}
    <div class="sira"><button type="button" class="yan" data-kapat>Geziye dönün</button></div>
    <p class="kucukyazi">${B.dip}</p></div>`;
  bi.querySelector('.balon').textContent = m; bi.showModal();
}
for (const d of [ga, bi]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); });
$('#dis').onclick = galeriAc;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-git],[data-oda],[data-bilgi]'); if (!b) return;
  if (b.dataset.git) git(b.dataset.git); else if (b.dataset.oda) { const h = `#daire-${hal.daire.no}-${b.dataset.oda}`; if (location.hash === h && ucAcik) uc.odaya(b.dataset.oda); else location.hash = h; } else bilgiAc();
});
panel.addEventListener('input', e => { if (e.target.id !== 'isik') return; isik = e.target.value / 100; e.target.setAttribute('aria-valuetext', saat(isik)); if (uc) uc.saat(isik); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]') && hal.ek !== 'bina') $('#geri').click(); });

/* --- Başlangıç */
const yerles = () => { kok.style.setProperty('--panel', innerWidth - alan().w + 'px'); if (!ucAcik || !hal.daire) kamera(); else koy('plan', hedef(hal)); if (!oda.hidden) boyut(); };
addEventListener('resize', yerles); let panelH = 0; new ResizeObserver(() => { const h = panel.offsetHeight + '/' + panel.offsetWidth; if (h !== panelH) { panelH = h; yerles(); } }).observe(panel);
addEventListener('hashchange', uygula);
sahne.classList.add('anlik'); uygula(); setTimeout(() => sahne.classList.remove('anlik'), 400);
addEventListener('load', () => setTimeout(() => { for (const s of new Set(P.katlar.map(k => k.plan))) new Image().src = s; }, 500));
}
