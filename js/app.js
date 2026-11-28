(() => {
  const N = window.NEGOCIO, P = N.productos;
  const $ = s => document.querySelector(s);
  const money = n => "$" + Math.round(n).toLocaleString("es-AR");
  const KEY = "cart2-" + N.nombre;
  const EXTRAS = N.extras || [{ n: "Bacon extra", p: 1200 }, { n: "Cheddar extra", p: 900 }, { n: "Huevo frito", p: 800 }, { n: "Papas chicas", p: 2000 }];
  const PAGOS = N.pagos || ["Efectivo", "Transferencia", "Tarjeta"];
  const HORAS = ["Lo antes posible", "En 30 min", "En 1 hora"];
  const R = N.resenas;
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    pin: ic('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    wa: ic('<path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.6A9 9 0 1 1 21 12z"/><path d="M9 9c.5 3 2.5 5 6 6l1.2-1.5-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/>'),
    ig: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>')
  };
  const G = `<svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.1 29.3 36 24 36a12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.7-.4-4z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 31.9 15l5.7-5.7A20 20 0 0 0 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z"/><path fill="#1976D2" d="M43.6 20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C41 35.2 44 30 44 24c0-1.3-.1-2.7-.4-4z"/></svg>`;

  /* ---------- Tema ---------- */
  const st = document.documentElement.style;
  st.setProperty("--bg", N.colores.fondo); st.setProperty("--ac", N.colores.acento); st.setProperty("--tx", N.colores.texto);
  document.title = N.nombre + " · " + N.eslogan;
  $("meta[name=theme-color]").content = N.colores.fondo;
  $("#logo").innerHTML = /[./]/.test(N.logo) ? `<img src="${N.logo}" alt="">` : N.logo;
  $("#brand").textContent = N.nombre;
  $("#eslogan").textContent = N.eslogan;

  /* ---------- Estado ---------- */
  let cart = [], f = { entrega: "retiro", cliente: "", dir: "", ref: "", pago: PAGOS[0], hora: HORAS[0] };
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const byId = id => P.find(p => p.id === id);
  cart = cart.filter(l => byId(l.id));
  const unit = l => byId(l.id).precio + (l.extraPrice || 0) + l.ex.reduce((a, i) => a + (EXTRAS[i] ? EXTRAS[i].p : 0), 0);
  const count = () => cart.reduce((a, l) => a + l.q, 0);
  const totals = () => { const sub = cart.reduce((a, l) => a + unit(l) * l.q, 0), env = f.entrega === "envio" ? (N.envio || 0) : 0; return { sub, env, total: sub + env }; };
  const art = p => `<div class="art${p.foto ? "" : " noimg"}" data-e="${p.emoji || "🍔"}">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy" onerror="this.parentNode.classList.add('noimg')">` : ""}</div>`;
  let tt;
  const toast = (m, ms = 1800) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms); };
  function addLine(id, q, ex, nota, customLabel = "", extraPrice = 0) {
    const k = id + "|" + ex.join(",") + "|" + customLabel + "|" + nota, l = cart.find(x => x.k === k);
    l ? l.q += q : cart.push({ k, id, q, ex, nota, customLabel, extraPrice }); save(); refresh();
  }

  /* ---------- Horarios / abierto ahora ---------- */
  const HS = N.horariosSemana;
  const mins = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  function estado() {
    if (!HS) return null;
    const n = new Date(), d = n.getDay(), cur = n.getHours() * 60 + n.getMinutes();
    const rg = i => HS[i] ? HS[i].split("-").map(mins) : null;
    const t = rg(d), y = rg((d + 6) % 7);
    if (t && (t[1] > t[0] ? cur >= t[0] && cur < t[1] : cur >= t[0])) return { open: true, txt: "Abierto ahora · hasta " + HS[d].split("-")[1] };
    if (y && y[1] < y[0] && cur < y[1]) return { open: true, txt: "Abierto ahora · hasta " + HS[(d + 6) % 7].split("-")[1] };
    for (let k = 0; k < 7; k++) { const i = (d + k) % 7, r = rg(i); if (r && (k > 0 || cur < r[0])) return { open: false, txt: "Cerrado · abre " + (k === 0 ? "hoy" : k === 1 ? "mañana" : DIAS[i].toLowerCase()) + " " + HS[i].split("-")[0] }; }
    return { open: false, txt: "Cerrado" };
  }

  /* ---------- Hero ---------- */
  const tops = P.slice(0, 5); let cur = 0, timer;
  $("#slides").innerHTML = tops.map((p, i) => `<div class="slide${i ? "" : " on"}">${art(p)}</div>`).join("");
  $("#dots").innerHTML = tops.map((_, i) => `<i data-i="${i}"></i>`).join("");
  function show(i) {
    cur = (i + tops.length) % tops.length;
    const p = tops[cur], box = document.querySelector(".hero-in");
    document.querySelectorAll(".slide").forEach((s, k) => { s.classList.toggle("on", k === cur); const im = s.querySelector("img"); if (im) { im.style.animation = "none"; im.offsetWidth; im.style.animation = ""; } });
    document.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === cur));
    box.classList.add("fade");
    setTimeout(() => { $("#hName").textContent = p.nombre; $("#hDesc").textContent = p.desc; $("#hPrice").textContent = money(p.precio); box.classList.remove("fade"); }, 250);
  }
  const play = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 5500); };
  $("#dots").onclick = e => { if (e.target.dataset.i) { show(+e.target.dataset.i); play(); } };
  $("#hBtn").onclick = () => openItem(tops[cur].id);
  show(0); play();

  /* ---------- Franja de datos ---------- */
  const es = estado();
  $("#hero").insertAdjacentHTML("afterend", `<div class="strip rv"><div class="sw">
    ${R ? `<a href="#resenas"><b class="big"><span id="cnt" data-v="${R.puntaje}">0</span> ★</b><small>${R.total} opiniones en Google</small></a>` : ""}
    ${es ? `<div><b class="st ${es.open ? "ok" : "no"}"><i></i>${es.txt}</b><small>${N.horarios}</small></div>` : `<div><b>${N.horarios}</b><small>Horarios</small></div>`}
    <div><b>${N.envio ? money(N.envio) : "Gratis"}</b><small>Delivery en la zona</small></div></div></div>`);

  /* ---------- Carta ---------- */
  $("#grid").innerHTML = P.map((p, i) => `
    <article class="card rv" style="--d:${i * 70}ms" data-id="${p.id}">${p.tag ? `<span class="tag">${p.tag}</span>` : ""}${art(p)}
      <div class="cb"><h3>${p.nombre}</h3><p>${p.desc}</p>
        <div class="cf"><b>${money(p.precio)}</b><button class="add" data-add="${p.id}" aria-label="Agregar">+</button></div></div></article>`).join("");
  $("#grid").onclick = e => {
    const a = e.target.closest("[data-add]");
    if (a) {
      e.stopPropagation();
      const prod = byId(a.dataset.add);
      if (prod && prod.builder === "taco") { openItem(prod.id); return; }
      addLine(a.dataset.add, 1, [], ""); toast("Agregado ✓"); return;
    }
    const c = e.target.closest(".card"); if (c) openItem(c.dataset.id);
  };

  /* ---------- Reseñas ---------- */
  if (R) {
    const mx = Math.max(...Object.values(R.dist), 1);
    $("#info").insertAdjacentHTML("beforebegin", `<section class="wrap" id="resenas"><h2>Lo que dicen de nosotros</h2>
      <div class="rev rv"><div class="rsum"><div class="rbig">${R.puntaje.toFixed(1)}</div><div class="stars" style="--p:${R.puntaje / 5 * 100}%">★★★★★</div><small>${R.total} opiniones en Google</small></div>
      <div class="bars">${[5, 4, 3, 2, 1].map(n => `<div><span>${n}</span><i><u style="--w:${Math.max(R.dist[n] / mx * 100, 3)}%"></u></i></div>`).join("")}</div></div>
      <div class="coms">${(R.comentarios || []).map((c, i) => `<blockquote class="rv" style="--d:${i * 90}ms"><div class="stars sm" style="--p:100%">★★★★★</div>“${c.texto}”<footer><span class="av">${c.autor[0]}</span>${c.autor}<em>Google</em></footer></blockquote>`).join("")}</div>
      <div class="rate rv"><h3>¿Qué te pareció <em>${N.nombre}</em>?</h3><p>Tu opinión nos ayuda a crecer. ¡Tardás 10 segundos!</p>
      <div class="pick" id="pick">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div>
      <a class="gbtn" href="${R.link}" target="_blank" rel="noopener">${G} Calificanos en Google</a></div></section>`);
    const pk = $("#pick"), paint = n => [...pk.children].forEach((b, i) => b.classList.toggle("on", i < n));
    pk.onmouseover = e => e.target.dataset.n && paint(+e.target.dataset.n);
    pk.onmouseleave = () => paint(0);
    pk.onclick = e => { if (e.target.dataset.n) { paint(+e.target.dataset.n); setTimeout(() => window.open(R.link, "_blank"), 350); } };
  }

  /* ---------- Contacto ---------- */
  const wa = `https://wa.me/${N.whatsapp}`, ig = N.instagram.replace("@", "");
  const q = encodeURIComponent(N.direccion);
  const hoy = new Date().getDay();
  $("#infoBox").innerHTML = `
    <div class="map rv"><iframe title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&z=15&output=embed"></iframe>
      <div class="mapc"><span class="ico">${IC.pin}</span><div><b>${N.direccion}</b><small>Te esperamos</small></div><a class="btn sm" href="${N.mapa}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
    <div class="side">
      <div class="box rv"><div class="bh"><span class="ico">${IC.clock}</span><b>Horarios</b>${es ? `<em class="st ${es.open ? "ok" : "no"}"><i></i>${es.open ? "Abierto" : "Cerrado"}</em>` : ""}</div>
        ${HS ? `<ul class="hrs">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === hoy ? "td" : ""}"><span>${DIAS[d]}</span><span>${HS[d] ? HS[d].replace("-", " – ") : "Cerrado"}</span></li>`).join("")}</ul>` : `<p class="mu">${N.horarios}</p>`}</div>
      <a class="box lnk rv" href="${wa}" target="_blank" rel="noopener" style="--d:80ms"><span class="ico">${IC.wa}</span><div><b>WhatsApp</b><small>Consultas y pedidos al toque</small></div><span class="ar">→</span></a>
      <a class="box lnk rv" href="https://instagram.com/${ig}" target="_blank" rel="noopener" style="--d:160ms"><span class="ico">${IC.ig}</span><div><b>${N.instagram}</b><small>Seguinos en Instagram</small></div><span class="ar">→</span></a>
    </div>`;
  $("#foot").innerHTML = `<b>${N.nombre}</b><br>© ${new Date().getFullYear()} · Demo interactiva`;

  /* ---------- Paneles ---------- */
  const ov = $("#ov"), pn = $("#pn");
  const open = (html, isCinema = false) => {
    pn.classList.toggle("cinema", isCinema);
    pn.innerHTML = `<button class="x" data-x>✕</button>` + html;
    ov.classList.add("on");
    document.body.classList.add("lock");
    refresh();
  };
  const close = () => {
    ov.classList.remove("on");
    pn.classList.remove("cinema");
    document.body.classList.remove("lock");
    refresh();
  };
  ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };

  /* ---------- Piezas de Proteína que caen del cielo ---------- */
  function protPieces(id) {
    if (id === "cerdo") {
      return `
        <g class="fpiece" style="--stagger:0ms;--r0:-24deg;--r1:4deg">
          <path d="M96 154c18-22 44-24 64-10l-12 22H96z" fill="#c96f3b" stroke="#7d3b18" stroke-width="2.2"/>
          <path d="M112 146c14-10 30-10 42 0" fill="none" stroke="#f0ab7d" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:65ms;--r0:20deg;--r1:-3deg">
          <path d="M150 142c24-18 54-16 74 4l-16 20h-62z" fill="#d97d48" stroke="#7d3b18" stroke-width="2.2"/>
          <path d="M168 138c16-8 34-8 48 2" fill="none" stroke="#f5be98" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:130ms;--r0:-16deg;--r1:2deg">
          <path d="M214 146c22-14 48-10 66 10l-14 14h-56z" fill="#bf6330" stroke="#7d3b18" stroke-width="2.2"/>
          <path d="M230 144c14-6 28-4 38 4" fill="none" stroke="#e89b68" stroke-width="2.2" stroke-linecap="round"/>
        </g>`;
    }
    if (id === "pollo") {
      return `
        <g class="fpiece" style="--stagger:0ms;--r0:-28deg;--r1:5deg">
          <rect x="98" y="132" width="54" height="21" rx="10" transform="rotate(-11 125 142)" fill="#eab159" stroke="#9e6619" stroke-width="2.2"/>
          <path d="M110 139h24" stroke="#78470c" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:60ms;--r0:24deg;--r1:-4deg">
          <rect x="148" y="125" width="60" height="22" rx="11" transform="rotate(6 178 136)" fill="#f2bf6b" stroke="#9e6619" stroke-width="2.2"/>
          <path d="M162 133h28" stroke="#78470c" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:120ms;--r0:-20deg;--r1:3deg">
          <rect x="202" y="127" width="58" height="21" rx="10" transform="rotate(-7 231 137)" fill="#e3a549" stroke="#9e6619" stroke-width="2.2"/>
          <path d="M216 135h26" stroke="#78470c" stroke-width="2.6" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:175ms;--r0:26deg;--r1:-2deg">
          <rect x="250" y="135" width="50" height="20" rx="10" transform="rotate(12 275 145)" fill="#eab159" stroke="#9e6619" stroke-width="2.2"/>
        </g>`;
    }
    if (id === "matambre") {
      return `
        <g class="fpiece" style="--stagger:0ms;--r0:-22deg;--r1:4deg">
          <path d="M94 156c14-24 44-30 70-18l-10 24H94z" fill="#a85332" stroke="#592813" stroke-width="2.2"/>
          <path d="M104 144c22-10 42-8 56 2" fill="none" stroke="#f5d2a4" stroke-width="3.6" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:70ms;--r0:18deg;--r1:-3deg">
          <path d="M156 142c28-18 62-16 84 4l-14 20h-74z" fill="#b85f3c" stroke="#592813" stroke-width="2.2"/>
          <path d="M168 136c24-10 48-8 64 4" fill="none" stroke="#f5d2a4" stroke-width="3.6" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:140ms;--r0:-19deg;--r1:3deg">
          <path d="M226 146c22-14 48-8 64 12l-16 12h-52z" fill="#964627" stroke="#592813" stroke-width="2.2"/>
          <path d="M236 142c16-6 32-4 44 4" fill="none" stroke="#f5d2a4" stroke-width="3.2" stroke-linecap="round"/>
        </g>`;
    }
    if (id === "veggie") {
      return `
        <g class="fpiece" style="--stagger:0ms;--r0:-30deg;--r1:5deg">
          <ellipse cx="128" cy="144" rx="24" ry="14" fill="#8d6e63" stroke="#4e342e" stroke-width="2.2" transform="rotate(-12 128 144)"/>
          <ellipse cx="128" cy="142" rx="14" ry="7" fill="#bcaaa4"/>
        </g>
        <g class="fpiece" style="--stagger:55ms;--r0:22deg;--r1:-4deg">
          <path d="M148 136c22-16 46-16 64 2" fill="none" stroke="#e53935" stroke-width="10" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:110ms;--r0:-20deg;--r1:3deg">
          <path d="M196 134c22-16 46-14 64 4" fill="none" stroke="#fb8c00" stroke-width="10" stroke-linecap="round"/>
        </g>
        <g class="fpiece" style="--stagger:165ms;--r0:28deg;--r1:-3deg">
          <ellipse cx="274" cy="144" rx="22" ry="13" fill="#8d6e63" stroke="#4e342e" stroke-width="2.2" transform="rotate(14 274 144)"/>
          <circle cx="176" cy="148" r="12" fill="#43a047" stroke="#1b5e20" stroke-width="2"/>
          <circle cx="228" cy="148" r="12" fill="#43a047" stroke="#1b5e20" stroke-width="2"/>
        </g>`;
    }
    // carne (default)
    return `
      <g class="fpiece" style="--stagger:0ms;--r0:-26deg;--r1:4deg">
        <rect x="98" y="132" width="56" height="21" rx="10" transform="rotate(-10 126 142)" fill="#7a3b1e" stroke="#3d1909" stroke-width="2.2"/>
        <path d="M110 139h26" stroke="#a85c38" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g class="fpiece" style="--stagger:60ms;--r0:22deg;--r1:-4deg">
        <rect x="148" y="124" width="62" height="22" rx="11" transform="rotate(5 179 135)" fill="#8a4424" stroke="#3d1909" stroke-width="2.2"/>
        <path d="M162 132h30" stroke="#b56742" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g class="fpiece" style="--stagger:120ms;--r0:-22deg;--r1:3deg">
        <rect x="204" y="126" width="58" height="21" rx="10" transform="rotate(-6 233 136)" fill="#6d3319" stroke="#3d1909" stroke-width="2.2"/>
        <path d="M218 134h26" stroke="#a85c38" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <g class="fpiece" style="--stagger:180ms;--r0:25deg;--r1:-3deg">
        <rect x="252" y="134" width="50" height="21" rx="10" transform="rotate(11 277 144)" fill="#7a3b1e" stroke="#3d1909" stroke-width="2.2"/>
      </g>`;
  }

  /* ---------- Armador Cinemático de Tacos ---------- */
  function openTacoBuilder(p) {
    const TB = N.tacoBuilder;
    let prot = TB.rellenos[0].id;
    const topsSel = new Set(["repollo", "choclo"]);
    const salsasSel = new Set(["criolla"]);
    let qy = 1;

    const getProt = () => TB.rellenos.find(x => x.id === prot) || TB.rellenos[0];
    const extraUnit = () => {
      let sum = getProt().p || 0;
      topsSel.forEach(id => { const it = TB.toppings.find(x => x.id === id); if (it) sum += it.p || 0; });
      salsasSel.forEach(id => { const it = TB.salsas.find(x => x.id === id); if (it) sum += it.p || 0; });
      return sum;
    };
    const totalPrice = () => (p.precio + extraUnit()) * qy;

    open(`
      <header class="cnav">
        <button class="cbtn-ic sq" data-x aria-label="Cerrar">✕</button>
        <div class="cnav-t">
          <small>TAKI'S TACOS · STUDIO</small>
          <b>Armá tu Taco en vivo</b>
        </div>
        <button class="cbtn-ic" id="replayBtn">🎬 Repetir caída</button>
      </header>

      <div class="cmain">
        <div class="cleft">
          <div class="cstage">
            <div class="cstage-grid"></div>
            <svg viewBox="0 0 400 245" aria-label="Vista previa interactiva de tu taco">
              <defs>
                <linearGradient id="tBack" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#f7d37c"/>
                  <stop offset="100%" stop-color="#c48126"/>
                </linearGradient>
                <linearGradient id="tFront" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#fce094"/>
                  <stop offset="62%" stop-color="#e6a83e"/>
                  <stop offset="100%" stop-color="#b57119"/>
                </linearGradient>
              </defs>

              <!-- Sombra en mesa -->
              <ellipse cx="200" cy="224" rx="146" ry="14" fill="rgba(0,0,0,0.55)"/>

              <g id="tacoRig" class="shell-enter">
                <!-- Tortilla trasera -->
                <path d="M56 168 C56 56, 344 56, 344 168 Z" fill="url(#tBack)" stroke="#965c12" stroke-width="2.8"/>
                <path d="M70 165 C70 72, 330 72, 330 165 Z" fill="#b3731e" opacity="0.34"/>

                <!-- Capa 1: Proteína (piezas que caen del cielo) -->
                <g id="tacoProt" class="flayer on">${protPieces(prot)}</g>

                <!-- Capa 2: Lechuga -->
                <g class="flayer" data-ing="lechuga">
                  <path class="fpiece" style="--stagger:0ms;--r0:-18deg" d="M84 146c10-20 30-26 48-12 14-16 38-16 52 0H84z" fill="#52b749" stroke="#246b1e" stroke-width="2.2"/>
                  <path class="fpiece" style="--stagger:65ms;--r0:16deg" d="M172 144c16-18 42-18 58 0 16-16 42-14 56 2 14-8 26 0 32 10H172z" fill="#46a63e" stroke="#246b1e" stroke-width="2.2"/>
                  <path class="fpiece" style="--stagger:110ms;--r0:-10deg" d="M102 138c12-9 26-9 38 0M194 136c14-9 30-9 44 0M254 139c12-8 24-8 34 0" fill="none" stroke="#98eb90" stroke-width="2.4" stroke-linecap="round"/>
                </g>

                <!-- Capa 3: Repollo morado -->
                <g class="flayer" data-ing="repollo" fill="none" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:-25deg" d="M98 134c18-20 40-20 58-2" stroke="#8e24aa" stroke-width="6"/>
                  <path class="fpiece" style="--stagger:55ms;--r0:20deg" d="M144 124c22-20 46-18 66 2" stroke="#ab47bc" stroke-width="6"/>
                  <path class="fpiece" style="--stagger:110ms;--r0:-22deg" d="M196 124c22-20 46-18 66 2" stroke="#7b1fa2" stroke-width="6"/>
                  <path class="fpiece" style="--stagger:165ms;--r0:18deg" d="M244 132c18-18 38-16 52 2" stroke="#ba68c8" stroke-width="5.5"/>
                  <path class="fpiece" style="--stagger:190ms;--r0:-12deg" d="M122 130c20-12 42-12 58 0M182 128c22-12 44-12 62 0" stroke="#e1bee7" stroke-width="2.2"/>
                </g>

                <!-- Capa 4: Tomate en cubos -->
                <g class="flayer" data-ing="tomate">
                  <g class="fpiece" style="--stagger:0ms;--r0:-35deg">
                    <rect x="116" y="114" width="21" height="19" rx="5" fill="#e52421" stroke="#8e0e0c" stroke-width="2" transform="rotate(-14 126 123)"/>
                    <circle cx="123" cy="120" r="2" fill="#ffcdd2"/>
                  </g>
                  <g class="fpiece" style="--stagger:60ms;--r0:28deg">
                    <rect x="166" y="106" width="22" height="20" rx="5" fill="#f44336" stroke="#8e0e0c" stroke-width="2" transform="rotate(9 177 116)"/>
                    <circle cx="174" cy="113" r="2" fill="#ffcdd2"/>
                  </g>
                  <g class="fpiece" style="--stagger:120ms;--r0:-28deg">
                    <rect x="216" y="108" width="21" height="19" rx="5" fill="#e52421" stroke="#8e0e0c" stroke-width="2" transform="rotate(-8 226 117)"/>
                    <circle cx="223" cy="114" r="2" fill="#ffcdd2"/>
                  </g>
                  <g class="fpiece" style="--stagger:175ms;--r0:32deg">
                    <rect x="260" y="116" width="20" height="18" rx="5" fill="#f44336" stroke="#8e0e0c" stroke-width="2" transform="rotate(15 270 125)"/>
                  </g>
                </g>

                <!-- Capa 5: Choclo dulce -->
                <g class="flayer" data-ing="choclo" fill="#ffd54f" stroke="#b27b00" stroke-width="1.6">
                  <g class="fpiece" style="--stagger:0ms;--r0:-30deg"><circle cx="116" cy="128" r="5.5"/><circle cx="134" cy="121" r="5.5"/><circle cx="154" cy="127" r="5.5"/></g>
                  <g class="fpiece" style="--stagger:65ms;--r0:25deg"><circle cx="176" cy="120" r="5.5"/><circle cx="196" cy="126" r="5.5"/><circle cx="216" cy="119" r="5.5"/></g>
                  <g class="fpiece" style="--stagger:130ms;--r0:-25deg"><circle cx="238" cy="126" r="5.5"/><circle cx="258" cy="121" r="5.5"/><circle cx="276" cy="129" r="5.5"/></g>
                </g>

                <!-- Capa 6: Cebolla morada -->
                <g class="flayer" data-ing="cebolla" fill="none" stroke="#ce93d8" stroke-width="3.6" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:-24deg" d="M122 118c10-12 28-12 38 0"/>
                  <path class="fpiece" style="--stagger:70ms;--r0:22deg" d="M180 113c12-12 30-12 42 0"/>
                  <path class="fpiece" style="--stagger:140ms;--r0:-20deg" d="M236 119c10-11 26-11 36 0"/>
                </g>

                <!-- Capa 7: Queso rallado -->
                <g class="flayer" data-ing="queso" fill="none" stroke="#ffe082" stroke-width="4.2" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:-22deg" d="M110 132l24-10M142 122l26 8"/>
                  <path class="fpiece" style="--stagger:65ms;--r0:20deg" d="M174 128l24-11M206 119l28 9"/>
                  <path class="fpiece" style="--stagger:130ms;--r0:-18deg" d="M240 128l24-10M268 122l20 9"/>
                </g>

                <!-- Capa 8: Salsas -->
                <g class="flayer" data-ing="guacamole" fill="none" stroke="#66bb6a" stroke-width="6.5" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:-12deg" d="M108 122c15-12 28 8 42-4s28 8 42-4 28 8 42-4 28 8 42-4"/>
                </g>
                <g class="flayer" data-ing="criolla" fill="none" stroke="#43a047" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="7 8">
                  <path class="fpiece" style="--stagger:0ms;--r0:10deg" d="M114 117c28-12 56-12 84 0s56 12 80 0"/>
                </g>
                <g class="flayer" data-ing="alioli" fill="none" stroke="#fff8e1" stroke-width="6" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:-10deg" d="M112 127c18-10 30 8 46-2s30 8 46-2 30 8 44-2"/>
                </g>
                <g class="flayer" data-ing="picante" fill="none" stroke="#ff1744" stroke-width="5.5" stroke-linecap="round">
                  <path class="fpiece" style="--stagger:0ms;--r0:14deg" d="M118 114c15-10 25 8 40-2s25 8 40-2 25 8 38-2"/>
                </g>

                <!-- Tortilla delantera -->
                <path d="M46 164 C98 142, 302 142, 354 164 C354 210, 286 225, 200 225 C114 225, 46 210, 46 164 Z" fill="url(#tFront)" stroke="#965c12" stroke-width="2.8"/>
                <path d="M56 166 C106 147, 294 147, 344 166" fill="none" stroke="#ffecb3" stroke-width="2.4" opacity="0.8"/>

                <!-- Tostaditos artesanales de la masa -->
                <g fill="#9e6014" opacity="0.45">
                  <circle cx="112" cy="186" r="3.6"/><circle cx="162" cy="200" r="4.5"/><circle cx="216" cy="182" r="4"/>
                  <circle cx="268" cy="198" r="3.8"/><circle cx="302" cy="180" r="3"/><circle cx="144" cy="174" r="3"/>
                </g>
              </g>
            </svg>
          </div>

          <!-- Vista Previa Detallada en Vivo -->
          <div class="chud">
            <div class="chud-top">
              <b id="hudTitle">Taco de Carne</b>
              <span>${TB.porcion || "Porción x2"}</span>
            </div>
            <div class="chud-tags" id="hudTags"></div>
          </div>
        </div>

        <div class="cright">
          <div class="cbody">
            <div>
              <div class="csec-hd"><small>1 · Proteína principal</small><span>Elegí 1 base</span></div>
              <div class="cgrid">
                ${TB.rellenos.map((r, i) => `
                  <button class="ccard${i === 0 ? " on" : ""}" data-prot="${r.id}">
                    <div class="ccard-top"><span class="cdot" style="background:${r.color}"></span></div>
                    <b>${r.n}</b>
                    <small>${r.d}</small>
                    <em>${r.p ? "+" + money(r.p) : "Incluido"}</em>
                  </button>`).join("")}
              </div>
            </div>

            <div>
              <div class="csec-hd"><small>2 · Vegetales & Toppings</small><span>Tocá para sumar</span></div>
              <div class="cgrid">
                ${TB.toppings.map(t => `
                  <button class="ccard${topsSel.has(t.id) ? " on" : ""}" data-top="${t.id}">
                    <div class="ccard-top"><span class="cdot" style="background:${t.color}"></span></div>
                    <b>${t.n}</b>
                    <small>${t.d}</small>
                    <em>${t.p ? "+" + money(t.p) : "Sin cargo"}</em>
                  </button>`).join("")}
              </div>
            </div>

            <div>
              <div class="csec-hd"><small>3 · Salsas de la casa</small><span>Toque final</span></div>
              <div class="cgrid">
                ${TB.salsas.map(s => `
                  <button class="ccard${salsasSel.has(s.id) ? " on" : ""}" data-salsa="${s.id}">
                    <div class="ccard-top"><span class="cdot" style="background:${s.color}"></span></div>
                    <b>${s.n}</b>
                    <small>${s.d}</small>
                    <em>${s.p ? "+" + money(s.p) : "Sin cargo"}</em>
                  </button>`).join("")}
              </div>
            </div>

            <div>
              <div class="csec-hd"><small>4 · Aclaraciones para cocina</small><span>Opcional</span></div>
              <textarea class="inp" id="nota" rows="2" placeholder="Ej: salsa aparte, bien picante, sin sal…"></textarea>
            </div>
          </div>
        </div>
      </div>

      <footer class="cfoot">
        <div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div>
        <button class="btn" id="addTacoBtn">Agregar al pedido · <span id="pp">${money(totalPrice())}</span></button>
      </footer>
    `, true);

    const rig = $("#tacoRig");
    const bounceRig = (delay = 280) => {
      setTimeout(() => {
        rig.classList.remove("shell-enter", "impact");
        void rig.offsetWidth;
        rig.classList.add("impact");
      }, delay);
    };

    const dropLayer = (layerEl) => {
      if (!layerEl) return;
      layerEl.classList.remove("on");
      void layerEl.offsetWidth;
      layerEl.classList.add("on");
      bounceRig(300);
    };

    const runCascade = () => {
      rig.classList.remove("shell-enter", "impact");
      pn.querySelectorAll(".flayer").forEach(l => l.classList.remove("on"));
      void rig.offsetWidth;
      rig.classList.add("shell-enter");

      let step = 240;
      setTimeout(() => {
        const gProt = $("#tacoProt");
        gProt.innerHTML = protPieces(prot);
        dropLayer(gProt);
      }, step);

      [...topsSel, ...salsasSel].forEach(id => {
        step += 170;
        setTimeout(() => {
          dropLayer(pn.querySelector(`.flayer[data-ing="${id}"]`));
        }, step);
      });
    };

    const syncUI = () => {
      $("#q").textContent = qy;
      $("#pp").textContent = money(totalPrice());
      const prObj = getProt();
      $("#hudTitle").textContent = `Taco de ${prObj.n}`;

      const tags = [`<span class="ctag base">Base: ${prObj.n}</span>`];
      topsSel.forEach(id => {
        const it = TB.toppings.find(x => x.id === id);
        if (it) tags.push(`<span class="ctag">${it.n} <button data-rm-top="${id}" aria-label="Quitar">×</button></span>`);
      });
      salsasSel.forEach(id => {
        const it = TB.salsas.find(x => x.id === id);
        if (it) tags.push(`<span class="ctag">${it.n} <button data-rm-salsa="${id}" aria-label="Quitar">×</button></span>`);
      });
      $("#hudTags").innerHTML = tags.join("");
    };

    // Inicia automáticamente la cinemática de caída
    syncUI();
    runCascade();

    pn.onclick = e => {
      if (e.target.id === "replayBtn") { runCascade(); return; }

      const b = e.target.closest("[data-q]");
      if (b) { qy = Math.max(1, qy + +b.dataset.q); syncUI(); return; }

      const prBtn = e.target.closest("[data-prot]");
      if (prBtn) {
        prot = prBtn.dataset.prot;
        pn.querySelectorAll("[data-prot]").forEach(c => c.classList.toggle("on", c.dataset.prot === prot));
        const gProt = $("#tacoProt");
        gProt.innerHTML = protPieces(prot);
        dropLayer(gProt);
        syncUI(); return;
      }

      const rmTop = e.target.closest("[data-rm-top]");
      if (rmTop) {
        const id = rmTop.dataset.rmTop;
        topsSel.delete(id);
        pn.querySelector(`[data-top="${id}"]`)?.classList.remove("on");
        pn.querySelector(`.flayer[data-ing="${id}"]`)?.classList.remove("on");
        syncUI(); return;
      }

      const rmSalsa = e.target.closest("[data-rm-salsa]");
      if (rmSalsa) {
        const id = rmSalsa.dataset.rmSalsa;
        salsasSel.delete(id);
        pn.querySelector(`[data-salsa="${id}"]`)?.classList.remove("on");
        pn.querySelector(`.flayer[data-ing="${id}"]`)?.classList.remove("on");
        syncUI(); return;
      }

      const tpBtn = e.target.closest("[data-top]");
      if (tpBtn) {
        const id = tpBtn.dataset.top;
        const active = !topsSel.has(id);
        active ? topsSel.add(id) : topsSel.delete(id);
        tpBtn.classList.toggle("on", active);
        const layer = pn.querySelector(`.flayer[data-ing="${id}"]`);
        active ? dropLayer(layer) : layer?.classList.remove("on");
        syncUI(); return;
      }

      const slBtn = e.target.closest("[data-salsa]");
      if (slBtn) {
        const id = slBtn.dataset.salsa;
        const active = !salsasSel.has(id);
        active ? salsasSel.add(id) : salsasSel.delete(id);
        slBtn.classList.toggle("on", active);
        const layer = pn.querySelector(`.flayer[data-ing="${id}"]`);
        active ? dropLayer(layer) : layer?.classList.remove("on");
        syncUI(); return;
      }

      if (e.target.closest("#addTacoBtn")) {
        const nombresTops = [...topsSel].map(id => TB.toppings.find(x => x.id === id)?.n).filter(Boolean);
        const nombresSalsas = [...salsasSel].map(id => TB.salsas.find(x => x.id === id)?.n).filter(Boolean);
        const resumen = [getProt().n, ...nombresTops, ...nombresSalsas].join(" · ");
        addLine(p.id, qy, [], $("#nota").value.trim(), resumen, extraUnit());
        close();
        toast("Taco agregado ✓");
      }
    };
  }

  function openItem(id) {
    const p = byId(id);
    if (p.builder === "taco") return openTacoBuilder(p);
    const ex = new Set(); let qy = 1;
    const price = () => (p.precio + [...ex].reduce((a, i) => a + EXTRAS[i].p, 0)) * qy;
    open(`${art(p)}<div class="pb"><h3>${p.nombre}</h3><p class="mu">${p.desc}</p>
      <div><small class="lb">Sumale algo (opcional)</small><div class="chips">${EXTRAS.map((x, i) => `<button class="chip" data-ex="${i}">${x.n} <small>+${money(x.p)}</small></button>`).join("")}</div></div>
      <div><small class="lb">Aclaraciones</small><textarea class="inp" id="nota" rows="2" placeholder="Ej: sin cebolla, carne bien cocida…"></textarea></div>
      <div class="row sp"><div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div><b class="pr" id="pp">${money(p.precio)}</b></div>
      <button class="btn full" id="addBtn">Agregar al pedido</button></div>`);
    const upd = () => { $("#q").textContent = qy; $("#pp").textContent = money(price()); };
    pn.onclick = e => {
      const b = e.target.closest("[data-q]"), c = e.target.closest("[data-ex]");
      if (b) { qy = Math.max(1, qy + +b.dataset.q); upd(); }
      if (c) { const i = +c.dataset.ex; ex.has(i) ? ex.delete(i) : ex.add(i); c.classList.toggle("on"); upd(); }
      if (e.target.id === "addBtn") { addLine(id, qy, [...ex].sort(), $("#nota").value.trim()); close(); toast("Agregado ✓"); }
    };
  }

  function msg() {
    const t = totals();
    const items = cart.map(l => `• ${l.q}x ${byId(l.id).nombre} — ${money(unit(l) * l.q)}` +
      (l.customLabel ? `\n   Armado: ${l.customLabel}` : "") +
      (l.ex.length ? `\n   + ${l.ex.map(i => EXTRAS[i].n).join(", ")}` : "") +
      (l.nota ? `\n   Nota: ${l.nota}` : "")).join("\n");
    return `Hola ${N.nombre}! Quiero hacer un pedido${f.cliente ? " a nombre de " + f.cliente : ""}:\n\n${items}\n\n` +
      `Entrega: ${f.entrega === "envio" ? "Delivery" + (f.dir ? " → " + f.dir : "") + (f.ref ? " (" + f.ref + ")" : "") : "Retiro en local"}\nPago: ${f.pago}\nHora: ${f.hora}\n\n` +
      `Subtotal: ${money(t.sub)}\n` + (t.env ? `Envío: ${money(t.env)}\n` : "") + `*Total: ${money(t.total)}*`;
  }

  function openCart() {
    if (!cart.length) { open(`<div class="pb"><h3>Tu pedido</h3><div class="empty">Todavía no agregaste nada 🌮<br><button class="btn" style="margin-top:16px" data-x>Ver la carta</button></div></div>`); pn.onclick = null; return; }
    const t = totals(), ch = (arr, k) => arr.map(v => `<button class="chip${f[k] === v ? " on" : ""}" data-k="${k}" data-v="${v}">${v}</button>`).join("");
    open(`<div class="pb"><h3>Tu pedido</h3>
      <div>${cart.map((l, i) => `<div class="line"><div class="li"><b>${byId(l.id).nombre}</b>
        ${l.customLabel ? `<small>${l.customLabel}</small>` : ""}
        ${l.ex.length ? `<small>+ ${l.ex.map(x => EXTRAS[x].n).join(", ")}</small>` : ""}${l.nota ? `<small>“${l.nota}”</small>` : ""}<small>${money(unit(l))} c/u</small></div>
        <div class="qty"><button data-c="${i}" data-d="-1">−</button><span>${l.q}</span><button data-c="${i}" data-d="1">+</button></div><b class="lp">${money(unit(l) * l.q)}</b></div>`).join("")}</div>
      <div><small class="lb">Entrega</small><div class="opts"><button class="opt${f.entrega === "retiro" ? " on" : ""}" data-k="entrega" data-v="retiro">🏪 Retiro<br><small>Gratis</small></button>
        <button class="opt${f.entrega === "envio" ? " on" : ""}" data-k="entrega" data-v="envio">🛵 Delivery<br><small>${N.envio ? "+" + money(N.envio) : "Gratis"}</small></button></div></div>
      <input class="inp" id="nom" data-f="cliente" placeholder="Tu nombre" value="${f.cliente}">
      ${f.entrega === "envio" ? `<input class="inp" id="dir" data-f="dir" placeholder="Dirección de entrega" value="${f.dir}"><input class="inp" id="ref" data-f="ref" placeholder="Referencia (opcional)" value="${f.ref}">` : ""}
      <div><small class="lb">Pago</small><div class="chips">${ch(PAGOS, "pago")}</div></div>
      <div><small class="lb">¿Para cuándo?</small><div class="chips">${ch(HORAS, "hora")}</div></div>
      <div><small class="lb">Vista previa del mensaje</small><pre class="prev" id="prev">${msg()}</pre></div>
      <div class="sub"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.env ? `<div class="sub"><span>Envío</span><span>${money(t.env)}</span></div>` : ""}
      <div class="tot"><span>Total</span><span>${money(t.total)}</span></div>
      <button class="btn full" id="send">Enviar pedido por WhatsApp →</button></div>`);
    pn.oninput = e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value.trim(); $("#prev").textContent = msg(); } };
    pn.onclick = e => {
      const c = e.target.closest("[data-c]"), k = e.target.closest("[data-k]");
      if (c) { const l = cart[+c.dataset.c]; l.q += +c.dataset.d; if (l.q < 1) cart.splice(+c.dataset.c, 1); save(); refresh(); openCart(); }
      if (k) { f[k.dataset.k] = k.dataset.v; openCart(); }
      if (e.target.id === "send") {
        if (!f.cliente) { toast("Ponele tu nombre al pedido"); $("#nom").focus(); return; }
        if (f.entrega === "envio" && !f.dir) { toast("Falta la dirección de entrega"); $("#dir").focus(); return; }
        window.open(`${wa}?text=${encodeURIComponent(msg())}`, "_blank");
      }
    };
  }
  $("#cartBtn").onclick = openCart;

  /* ---------- Barra flotante del pedido ---------- */
  document.body.insertAdjacentHTML("beforeend", `<button class="fbar" id="fbar"><span><b id="fN"></b></span><span>Ver pedido · <b id="fT"></b></span></button>`);
  $("#fbar").onclick = openCart;
  function refresh() {
    const n = count(); $("#cartN").textContent = n;
    $("#fN").textContent = n + (n === 1 ? " producto" : " productos"); $("#fT").textContent = money(totals().total);
    $("#fbar").classList.toggle("on", n > 0 && !ov.classList.contains("on"));
  }
  refresh();

  /* ---------- Movimiento ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); if (e.target.querySelector("#cnt")) countUp(); } }), { threshold: .15 });
  document.querySelectorAll(".rv").forEach(el => reduce ? el.classList.add("in") : io.observe(el));
  function countUp() { const el = $("#cnt"), v = +el.dataset.v, t0 = performance.now(); const s = now => { const k = Math.min((now - t0) / 1200, 1); el.textContent = (v * (1 - Math.pow(1 - k, 3))).toFixed(1); k < 1 && requestAnimationFrame(s); }; reduce ? el.textContent = v.toFixed(1) : requestAnimationFrame(s); }
  let tk = false;
  addEventListener("scroll", () => { if (tk) return; tk = true; requestAnimationFrame(() => { const y = scrollY; document.querySelector(".top").classList.toggle("solid", y > 40); if (!reduce && y < innerHeight) $("#slides").style.transform = `translateY(${y * .25}px)`; tk = false; }); }, { passive: true });

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  let dp; const ib = $("#install");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; ib.hidden = false; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) ib.hidden = false;
  ib.onclick = async () => { if (dp) { dp.prompt(); await dp.userChoice; dp = null; ib.hidden = true; } else toast("Tocá Compartir y luego «Agregar a inicio»", 4500); };
  addEventListener("appinstalled", () => { ib.hidden = true; });
})();