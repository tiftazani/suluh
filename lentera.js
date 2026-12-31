// Lentera, tema, video, dan hitungan unduhan. Tanpa pustaka.
const akar = document.documentElement, $ = (s, a = document) => a.querySelector(s), $$ = (s, a = document) => [...a.querySelectorAll(s)];
const D = JSON.parse($('#data').textContent), tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
const warna = n => { const h = getComputedStyle(akar).getPropertyValue(n).trim().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3'); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };

/* ---- Cahaya lentera di dinding ---- */
const kanvas = $('#cahaya'), gantung = $('.gantung');
const cahaya = kanvas && (() => {
  const gl = kanvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { kanvas.remove(); return null; }
  const muat = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram();
  gl.attachShader(p, muat(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(p, muat(gl.FRAGMENT_SHADER, `precision highp float;
uniform vec2 r,l;uniform float h,putar,api,terang;uniform vec3 bg,dalam,pijar,emas;
float bintang(vec2 p,float s){p=abs(p);return min(max(p.x,p.y),(p.x+p.y)*.70711)-s;}
// 1 = cahaya lolos dari lubang ukiran, 0 = tertahan logam. Kisi bintang dan salib seperti ubin girih.
float ukiran(vec2 q,float w){
  vec2 c=fract(q)-.5;vec2 k=vec2(c.x*.92388-c.y*.38268,c.x*.38268+c.y*.92388);
  float g=min(abs(bintang(c,.3536)),min(abs(bintang(k,.185)),abs(length(c)-.085)));
  vec2 s=fract(q+.5)-.5;g=min(g,abs(bintang(s,.1)));
  return smoothstep(.018-w*.5,.03+w,g);}
void main(){
  vec2 p=(gl_FragCoord.xy-l)/h;float D=.62,j=length(p);
  float sudut=atan(p.x,D)+putar,naik=atan(p.y,sqrt(D*D+p.x*p.x));
  float u=ukiran(vec2(sudut,naik)*vec2(2.546,2.7),.012+.03*j);
  float jatuh=pow(D/sqrt(D*D+j*j),1.55);
  jatuh*=smoothstep(1.5,.7,abs(naik));
  vec3 w=mix(emas,pijar,smoothstep(.15,1.1,j));
  vec3 malam=bg+dalam*jatuh*.42+w*u*jatuh*.4*api+emas*exp(-j*j*7.)*.3*api;
  vec3 siang=mix(bg,pijar,(1.-u)*jatuh*.34);siang=mix(siang,vec3(1.),u*jatuh*.55);siang=mix(siang,emas,exp(-j*j*9.)*.16);
  gl_FragColor=vec4(mix(malam,siang,terang)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1);}`));
  gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(p, n), U = Object.fromEntries(['r', 'l', 'h', 'putar', 'api', 'terang', 'bg', 'dalam', 'pijar', 'emas'].map(n => [n, u(n)]));
  let skala = 1, cx = 0, cy = 0, tinggi = 1, ayun = 34 * 16;
  const o = {
    ukur() {
      const k = kanvas.getBoundingClientRect(), b = $('.bintang').getBoundingClientRect(), g = gantung.offsetHeight;
      skala = Math.min(devicePixelRatio, 1.25); kanvas.width = k.width * skala; kanvas.height = k.height * skala;
      cx = b.left - k.left + b.width / 2; cy = b.top - k.top + b.height * .89 - g * .42; tinggi = g;
      gl.viewport(0, 0, kanvas.width, kanvas.height);
    },
    warna() {
      gl.uniform1f(U.terang, akar.dataset.tema.endsWith('light') ? 1 : 0);
      for (const n of ['bg', 'dalam', 'pijar', 'emas']) gl.uniform3fv(U[n], warna('--' + n));
    },
    gambar(sudut, putar, api) {
      gl.uniform2f(U.r, kanvas.width, kanvas.height);
      gl.uniform2f(U.l, (cx - Math.sin(sudut) * (ayun + tinggi * .58)) * skala, kanvas.height - cy * skala);
      gl.uniform1f(U.h, tinggi * skala); gl.uniform1f(U.putar, putar); gl.uniform1f(U.api, api);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
  return o;
})();

if (gantung) {
  let a = tenang ? 0 : .05, v = 0, putar = 0, t0 = 0, tampak = true, jalan = 0, gambar = 0;
  const lukis = t => {
    gantung.style.transform = `rotate(${a}rad)`;
    cahaya?.gambar(a, putar + a * 1.6, tenang ? 1 : .93 + .05 * Math.sin(t * .0021) + .03 * Math.sin(t * .0113));
  };
  const langkah = t => {
    jalan = requestAnimationFrame(langkah);
    if (t - gambar < 30) return; gambar = t;               // cukup 30 gambar per detik
    const dt = Math.min((t - t0) / 1000, .05); t0 = t;
    v += (-9 * Math.sin(a) - .45 * v) * dt; a += v * dt; putar += dt * .012; lukis(t);
  };
  const atur = () => { cancelAnimationFrame(jalan); if (!tenang && tampak && !document.hidden) { t0 = performance.now(); jalan = requestAnimationFrame(langkah); } };
  const ulang = () => { cahaya?.ukur(); cahaya?.warna(); lukis(performance.now()); };
  ulang(); atur(); addEventListener('resize', ulang); addEventListener('load', ulang); document.fonts?.ready.then(ulang);
  document.addEventListener('visibilitychange', atur);
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; atur(); }).observe($('.ruang'));
  let x0 = null;
  $('.ruang').addEventListener('pointermove', e => { if (x0 !== null) v = Math.max(-.7, Math.min(.7, v - (e.clientX - x0) * .0006)); x0 = e.clientX; }, { passive: true });
  addEventListener('temaganti', () => { cahaya?.warna(); lukis(performance.now()); });
}

/* ---- Tema ---- */
const TEMA = Object.keys(D.tema), kipas = $$('.kipas button'), gambarTema = $$('img[data-layar]');
const alamat = (i, t) => `${D.akar}layar/${i.dataset.bhs || D.bahasa}/${i.dataset.layar}-${t}.webp`;
function pasang(t) {
  akar.dataset.tema = t;
  for (const i of gambarTema) if (!i.src.endsWith(alamat(i, t).replace(/^\.\.\//, ''))) i.src = alamat(i, t);
  const l = $('.gantung img'); if (l) l.src = `${D.akar}aset/lentera-${t.split('-')[0]}.webp`;
  const n = $('.nama-tema'); if (n) n.innerHTML = `<b>${D.tema[t][0]}</b><span>${D.tema[t][1]}</span>`;
  for (const r of $$('.bintang input')) r.checked = r.value === t;
  const k = TEMA.indexOf(t);
  kipas.forEach((b, i) => { const o = (i - k + 12) % 8 - 4; b.style.setProperty('--o', o); b.style.setProperty('--j', Math.abs(o)); b.toggleAttribute('data-jauh', o === -4); b.setAttribute('aria-pressed', i === k); b.tabIndex = o === -4 ? -1 : 0; });
  $('meta[name=theme-color]').content = getComputedStyle(akar).getPropertyValue('--bg').trim();
  dispatchEvent(new Event('temaganti'));
}
async function ganti(t) {
  if (t === akar.dataset.tema) return;
  try { localStorage.setItem('tema', t); } catch {}
  const dekat = [`${D.akar}aset/lentera-${t.split('-')[0]}.webp`, ...gambarTema.filter(i => { const b = i.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; }).map(i => alamat(i, t))];
  await Promise.race([Promise.allSettled(dekat.map(s => { const i = new Image; i.src = s; return i.decode(); })), new Promise(r => setTimeout(r, 700))]);
  if (tenang || !document.startViewTransition) return pasang(t);
  // Cahaya baru menyebar dari nyala lentera, atau dari ponsel yang ditekan.
  const s = ($('.gantung img')?.getBoundingClientRect().bottom > 80 ? $('.gantung img') : $('.kipas')).getBoundingClientRect(), x = s.left + s.width / 2, y = s.top + s.height * .6;
  const j = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(() => pasang(t));
  vt.ready.then(() => akar.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${j}px at ${x}px ${y}px)`] }, { duration: 950, easing: 'cubic-bezier(.45,0,.15,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
pasang(akar.dataset.tema);
for (const r of $$('.bintang input')) r.addEventListener('change', () => ganti(r.value));
kipas.forEach((b, i) => b.addEventListener('click', () => ganti(TEMA[i])));

/* ---- Satu hari ---- */
const babak = $$('.babak'), hp = $$('.langit .hp img'), nama = $$('.langit text'), jalan = $('.jalan'), bola = $('.bola');
if (babak.length) {
  const io = new IntersectionObserver(E => E.forEach(e => {
    if (!e.isIntersecting) return;
    const i = babak.indexOf(e.target);
    [hp, nama].forEach(L => L.forEach((x, k) => x.classList.toggle('kini', k === i)));
    jalan.style.strokeDashoffset = 1 - i / 4; bola.style.transform = `rotate(${i * 52}deg)`;
  }), { rootMargin: '-50% 0px -50% 0px' });
  babak.forEach(b => io.observe(b));
}

/* ---- Bahasa: arahkan ke nama bahasanya untuk melihat Beranda dalam bahasa itu ---- */
const layarBahasa = $('.bahasa .hp img');
$$('.bahasa li a').forEach(a => ['pointerenter', 'focus'].forEach(k => a.addEventListener(k, () => {
  $$('.bahasa li a').forEach(b => b.classList.toggle('kini', a === b));
  layarBahasa.dataset.bhs = a.lang; layarBahasa.src = alamat(layarBahasa, akar.dataset.tema);
})));

/* ---- Gerakan ibadah: videonya mengikuti tema; langkah yang sedang diperagakan disorot dan bisa ditekan ---- */
const peraga = $('.peraga video');
if (peraga) {
  const tombol = $('.putar'), pilih = $$('.gerak .pilih button');
  let g = 'prayer', mau = !tenang, tampak = false, kini = null;
  const sorot = () => {
    const x = $$(`.gerak ol[data-gerak=${g}] button`).findLast(b => peraga.currentTime >= b.dataset.mulai - .05);
    if (!x || x === kini) return;
    kini?.classList.remove('kini'); x.classList.add('kini'); $('.isi-langkah').textContent = x.dataset.isi; kini = x;
  };
  const atur = () => { if (mau && tampak) peraga.play().catch(() => {}); else peraga.pause(); };
  const muat = detik => {
    peraga.preload = 'auto'; peraga.src = `${D.akar}video/gerak/${g}-${akar.dataset.tema}.mp4`;
    peraga.addEventListener('loadedmetadata', () => { peraga.currentTime = detik; sorot(); }, { once: true });
    atur();
  };
  pilih.forEach(b => b.addEventListener('click', () => {
    g = b.dataset.gerak; pilih.forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.gerak ol').forEach(o => { o.hidden = o.dataset.gerak !== g; });
    $('.mazhab').hidden = g !== 'prayer'; peraga.setAttribute('aria-label', b.textContent); muat(0);
  }));
  $$('.gerak li button').forEach(b => b.addEventListener('click', () => { peraga.currentTime = +b.dataset.mulai; sorot(); }));
  tombol.addEventListener('click', () => { mau = peraga.paused; atur(); });
  for (const k of ['play', 'pause']) peraga.addEventListener(k, () => { const p = !peraga.paused; tombol.classList.toggle('jalan', p); tombol.setAttribute('aria-label', p ? tombol.dataset.jeda : tombol.dataset.putar); });
  peraga.addEventListener('timeupdate', sorot);
  addEventListener('temaganti', () => { if (peraga.src) muat(peraga.currentTime); });
  new IntersectionObserver(([e]) => { tampak = e.isIntersecting; if (tampak && !peraga.src) muat(0); else atur(); }).observe(peraga);
}

/* ---- Daftar jadi tester: alamatnya masuk ke Google Sheets, undangannya dikirim dari sana ---- */
const daftar = $('.daftar');
if (daftar) {
  const surel = daftar.elements.surel, [salah, gagal] = $$('.salah span', daftar), masuk = $('.masuk');
  const bersih = () => { salah.hidden = gagal.hidden = true; surel.removeAttribute('aria-invalid'); };
  surel.addEventListener('input', bersih);
  daftar.addEventListener('submit', async e => {
    e.preventDefault();
    if (daftar.ariaBusy === 'true') return;
    bersih();
    if (!surel.checkValidity() || !/\.[a-z]{2,}$/i.test(surel.value.trim())) { salah.hidden = false; surel.setAttribute('aria-invalid', 'true'); surel.focus(); return; }
    daftar.ariaBusy = 'true';
    const ok = await fetch(daftar.action, { method: 'POST', body: new URLSearchParams(new FormData(daftar)) }).then(r => r.json()).then(r => r.ok).catch(() => false);
    daftar.ariaBusy = 'false';
    if (!ok) { gagal.hidden = false; return; }
    $('b', masuk).textContent = surel.value.trim(); daftar.hidden = true; masuk.hidden = false; masuk.focus();
  });
}

/* ---- Video ---- */
const film = $('.film video');
$$('.pilih-film button').forEach(b => b.addEventListener('click', () => {
  $$('.pilih-film button').forEach(x => x.setAttribute('aria-pressed', x === b));
  const l = b.dataset.film; film.poster = `${D.akar}video/sampul-${l}.webp`; film.src = `${D.akar}video/tur-${l}.mp4`;
  const t = $('track', film); t.src = `${D.akar}video/tur-${l}.vtt`; t.srclang = l; t.label = b.dataset.nama; film.play();
}));

/* ---- Unduhan: jumlahnya langsung dari GitHub. unduhan.json, yang ditulis berkala oleh alur/unduhan.yml, berisi catatan harian dan menjadi cadangan ---- */
(async () => {
  if (!$('#unduh')) return;
  const ambil = (url, o) => fetch(url, o).then(r => r.ok ? r.json() : null).catch(() => null);
  const [J, G] = await Promise.all([
    ambil(D.akar + 'unduhan.json', { cache: 'no-cache' }),
    ambil('https://api.github.com/repos/tiftazani/suluh/releases', { signal: AbortSignal.timeout(5000) }),
  ]);
  if (!J?.rilis.length) return;
  for (const g of G ?? []) {
    const r = J.rilis.find(r => 'v' + r.versi === g.tag_name);
    if (r) r.unduhan = Math.max(r.unduhan, g.assets.filter(a => a.name.endsWith('.apk')).reduce((s, a) => s + a.download_count, 0));
  }
  const total = J.rilis.reduce((s, r) => s + r.unduhan, 0);
  J.harian[new Date().toISOString().slice(0, 10)] = total;
  const b = D.bahasa, R = J.rilis, angka = new Intl.NumberFormat(b), hari = (t, o) => new Intl.DateTimeFormat(b, o).format(new Date(t));
  $('.hitung').hidden = false;
  $('.angka').textContent = angka.format(total);
  $('.hitung tbody').replaceChildren(...R.slice(0, 6).map(r => { const tr = document.createElement('tr'); for (const x of [r.versi, hari(r.tanggal, { dateStyle: 'medium' }), angka.format(Math.round(r.ukuran / 1e5) / 10) + ' MB', angka.format(r.unduhan)]) tr.insertCell().textContent = x; return tr; }));
  // Yang tercatat tiap hari adalah jumlah total, jadi unduhan sehari sama dengan selisihnya dari catatan sebelumnya.
  const H = Object.entries(J.harian).sort().slice(-31), N = H.slice(1).map(([t, n], i) => [t, Math.max(0, n - H[i][1])]);
  if (N.length < 2) return;
  const puncak = Math.max(1, ...N.map(x => x[1])), o = { day: 'numeric', month: 'short', timeZone: 'UTC' };
  $('.tren').hidden = false;
  $('.tren ol').replaceChildren(...N.map(([t, n]) => { const li = document.createElement('li'), s = document.createElement('span'); li.style.setProperty('--t', n / puncak * 100 + '%'); li.title = s.textContent = `${hari(t, o)}: ${angka.format(n)}`; s.className = 'samar'; li.append(s); return li; }));
  $$('.tren div span').forEach((s, i) => { s.textContent = hari(N.at(-i)[0], o); });
})();
