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
  const open = html => { pn.innerHTML = `<button class="x" data-x>✕</button>` + html; ov.classList.add("on"); document.body.classList.add("lock"); refresh(); };
  const close = () => { ov.classList.remove("on"); document.body.classList.remove("lock"); refresh(); };
  ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };

  /* ---------- Armador Visual de Taco ---------- */
  function protSVG(id) {
    if (id === "cerdo") {
      return `<g fill="#c96f3b" stroke="#7d3b18" stroke-width="2">
        <path d="M92 135c16-18 42-22 64-12 18-12 46-12 66 2 18-8 38 0 46 14H86c2-2 4-3 6-4z"/>
        <path d="M112 126c14-10 34-10 48 0M168 124c16-12 36-10 52 2M135 136c22-8 56-8 82 2" fill="none" stroke="#e89b68" stroke-width="2.5" stroke-linecap="round"/>
      </g>`;
    }
    if (id === "pollo") {
      return `<g fill="#eab159" stroke="#9e6619" stroke-width="2">
        <rect x="96" y="114" width="44" height="16" rx="8" transform="rotate(-12 118 122)"/>
        <rect x="136" y="108" width="48" height="17" rx="8" transform="rotate(6 160 116)"/>
        <rect x="180" y="110" width="46" height="16" rx="8" transform="rotate(-7 203 118)"/>
        <rect x="216" y="116" width="42" height="16" rx="8" transform="rotate(11 237 124)"/>
        <path d="M108 119h18M150 115h20M192 116h18" stroke="#78470c" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;
    }
    if (id === "matambre") {
      return `<g fill="#9e5332" stroke="#592813" stroke-width="2">
        <path d="M90 134c10-20 34-26 56-18 22-12 52-10 72 4 18-8 38-2 48 14z"/>
        <path d="M98 124c22-10 46-8 66 2M172 122c22-10 46-8 68 4" fill="none" stroke="#f0c999" stroke-width="3.2" stroke-linecap="round"/>
      </g>`;
    }
    if (id === "veggie") {
      return `<g stroke-width="2">
        <ellipse cx="122" cy="122" rx="18" ry="11" fill="#8d6e63" stroke="#4e342e" transform="rotate(-12 122 122)"/>
        <ellipse cx="234" cy="122" rx="18" ry="11" fill="#8d6e63" stroke="#4e342e" transform="rotate(14 234 122)"/>
        <path d="M138 116c16-12 34-12 48 0" fill="none" stroke="#e53935" stroke-width="8" stroke-linecap="round"/>
        <path d="M174 114c16-12 34-12 48 2" fill="none" stroke="#fb8c00" stroke-width="8" stroke-linecap="round"/>
        <circle cx="158" cy="126" r="10" fill="#43a047" stroke="#1b5e20"/>
        <circle cx="202" cy="126" r="10" fill="#43a047" stroke="#1b5e20"/>
      </g>`;
    }
    // carne (default)
    return `<g fill="#6d3319" stroke="#3d1909" stroke-width="2">
      <rect x="94" y="114" width="46" height="17" rx="8" transform="rotate(-10 117 122)"/>
      <rect x="134" y="107" width="52" height="18" rx="8" transform="rotate(5 160 116)"/>
      <rect x="182" y="109" width="48" height="17" rx="8" transform="rotate(-6 206 117)"/>
      <rect x="218" y="116" width="42" height="17" rx="8" transform="rotate(12 239 124)"/>
      <path d="M106 120h20M148 114h24M194 115h20" stroke="#9c5230" stroke-width="2.2" stroke-linecap="round"/>
    </g>`;
  }

  function openTacoBuilder(p) {
    const TB = N.tacoBuilder;
    let prot = TB.rellenos[0].id;
    const topsSel = new Set(), salsasSel = new Set();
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
      <div class="tstage">
        <svg viewBox="0 0 360 215" aria-label="Vista previa de tu taco">
          <defs>
            <linearGradient id="tortillaBack" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f6cf76"/>
              <stop offset="100%" stop-color="#c9882c"/>
            </linearGradient>
            <linearGradient id="tortillaFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fad986"/>
              <stop offset="65%" stop-color="#e5a943"/>
              <stop offset="100%" stop-color="#b8761e"/>
            </linearGradient>
          </defs>
          <!-- Sombra base -->
          <ellipse cx="180" cy="195" rx="126" ry="12" fill="rgba(0,0,0,0.45)"/>
          <!-- Tortilla trasera -->
          <path d="M56 146 C56 50, 304 50, 304 146 Z" fill="url(#tortillaBack)" stroke="#9c6216" stroke-width="2.5"/>
          <path d="M68 144 C68 64, 292 64, 292 144 Z" fill="#b57622" opacity="0.35"/>

          <!-- Relleno principal (proteína) -->
          <g id="tacoProt" class="tprot drop">${protSVG(prot)}</g>

          <!-- Lechuga -->
          <g class="tlayer" data-ing="lechuga">
            <path d="M84 126c6-16 22-22 36-12 10-14 30-14 40 0 12-14 32-14 42 0 12-12 30-12 40 2 14-8 28 0 34 12H84z" fill="#52b749" stroke="#246b1e" stroke-width="2"/>
            <path d="M98 119c8-8 18-8 26 0M142 117c8-8 20-8 28 0M188 118c8-8 20-8 28 0M232 120c8-6 16-6 22 0" fill="none" stroke="#8ce384" stroke-width="2.2" stroke-linecap="round"/>
          </g>

          <!-- Repollo morado -->
          <g class="tlayer" data-ing="repollo" fill="none" stroke-linecap="round">
            <path d="M96 116c14-16 32-16 46-2" stroke="#8e24aa" stroke-width="5"/>
            <path d="M132 108c18-16 38-14 54 2" stroke="#ab47bc" stroke-width="5"/>
            <path d="M174 108c18-16 38-14 54 2" stroke="#7b1fa2" stroke-width="5"/>
            <path d="M214 114c16-14 32-12 44 2" stroke="#ba68c8" stroke-width="4.5"/>
            <path d="M116 114c16-10 34-10 48 0M162 112c18-10 36-10 52 0" stroke="#e1bee7" stroke-width="2"/>
          </g>

          <!-- Tomate en cubos -->
          <g class="tlayer" data-ing="tomate">
            <rect x="114" y="98" width="17" height="15" rx="4" fill="#e52421" stroke="#8e0e0c" stroke-width="1.8" transform="rotate(-14 122 105)"/>
            <rect x="156" y="92" width="18" height="16" rx="4" fill="#f44336" stroke="#8e0e0c" stroke-width="1.8" transform="rotate(8 165 100)"/>
            <rect x="196" y="94" width="17" height="15" rx="4" fill="#e52421" stroke="#8e0e0c" stroke-width="1.8" transform="rotate(-9 204 101)"/>
            <rect x="232" y="101" width="16" height="14" rx="4" fill="#f44336" stroke="#8e0e0c" stroke-width="1.8" transform="rotate(14 240 108)"/>
            <circle cx="120" cy="103" r="1.5" fill="#ffcdd2"/><circle cx="163" cy="98" r="1.5" fill="#ffcdd2"/><circle cx="202" cy="99" r="1.5" fill="#ffcdd2"/>
          </g>

          <!-- Choclo -->
          <g class="tlayer" data-ing="choclo" fill="#ffd54f" stroke="#b27b00" stroke-width="1.4">
            <circle cx="112" cy="112" r="4.5"/><circle cx="126" cy="106" r="4.5"/><circle cx="144" cy="111" r="4.5"/>
            <circle cx="162" cy="105" r="4.5"/><circle cx="178" cy="110" r="4.5"/><circle cx="194" cy="104" r="4.5"/>
            <circle cx="212" cy="110" r="4.5"/><circle cx="228" cy="106" r="4.5"/><circle cx="244" cy="113" r="4.5"/>
          </g>

          <!-- Cebolla morada -->
          <g class="tlayer" data-ing="cebolla" fill="none" stroke="#ce93d8" stroke-width="3" stroke-linecap="round">
            <path d="M118 102c8-9 22-9 30 0"/>
            <path d="M168 98c10-9 24-9 34 0"/>
            <path d="M214 103c8-8 20-8 28 0"/>
          </g>

          <!-- Queso rallado -->
          <g class="tlayer" data-ing="queso" fill="none" stroke="#ffe082" stroke-width="3.5" stroke-linecap="round">
            <path d="M106 116l18-8M132 108l20 6M158 112l18-9M184 105l22 7M212 112l18-8M236 108l16 7"/>
          </g>

          <!-- Salsas -->
          <g class="tlayer" data-ing="guacamole" fill="none" stroke="#66bb6a" stroke-width="5.5" stroke-linecap="round">
            <path d="M104 108c12-10 22 6 34-4s22 6 34-4 22 6 34-4 22 6 34-4"/>
          </g>
          <g class="tlayer" data-ing="criolla" fill="none" stroke="#43a047" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="6 7">
            <path d="M110 104c24-10 48-10 72 0s48 10 68 0"/>
          </g>
          <g class="tlayer" data-ing="alioli" fill="none" stroke="#fff8e1" stroke-width="5" stroke-linecap="round">
            <path d="M108 112c14-8 24 6 38-2s24 6 38-2 24 6 36-2"/>
          </g>
          <g class="tlayer" data-ing="picante" fill="none" stroke="#ff1744" stroke-width="4.5" stroke-linecap="round">
            <path d="M112 102c12-8 20 6 32-2s20 6 32-2 20 6 32-2 20 6 30-2"/>
          </g>

          <!-- Tortilla delantera -->
          <path d="M48 142 C92 124, 268 124, 312 142 C312 182, 254 195, 180 195 C106 195, 48 182, 48 142 Z" fill="url(#tortillaFront)" stroke="#9c6216" stroke-width="2.5"/>
          <path d="M56 144 C98 128, 262 128, 304 144" fill="none" stroke="#ffecb3" stroke-width="2" opacity="0.75"/>
          <!-- Tostaditos de la masa -->
          <g fill="#a66819" opacity="0.45">
            <circle cx="105" cy="162" r="3"/><circle cx="148" cy="174" r="4"/><circle cx="195" cy="158" r="3.5"/>
            <circle cx="238" cy="172" r="3"/><circle cx="265" cy="156" r="2.5"/><circle cx="132" cy="152" r="2.5"/>
          </g>
        </svg>
        <div class="tbadge" id="tBadge">Taco de <b>Carne</b> · Tocá los ingredientes</div>
      </div>

      <div class="pb">
        <div><h3>${p.nombre}</h3><p class="mu">${p.desc}</p></div>

        <div>
          <small class="lb">1. Elegí tu relleno</small>
          <div class="chips" id="protChips">
            ${TB.rellenos.map((r, i) => `<button class="chip${i === 0 ? " on" : ""}" data-prot="${r.id}">${r.n}${r.p ? ` <small>+${money(r.p)}</small>` : ""}</button>`).join("")}
          </div>
        </div>

        <div>
          <small class="lb">2. Vegetales y toppings</small>
          <div class="chips" id="topChips">
            ${TB.toppings.map(t => `<button class="chip" data-top="${t.id}">${t.n}${t.p ? ` <small>+${money(t.p)}</small>` : ""}</button>`).join("")}
          </div>
        </div>

        <div>
          <small class="lb">3. Salsas</small>
          <div class="chips" id="salsaChips">
            ${TB.salsas.map(s => `<button class="chip" data-salsa="${s.id}">${s.n}${s.p ? ` <small>+${money(s.p)}</small>` : ""}</button>`).join("")}
          </div>
        </div>

        <div><small class="lb">Aclaraciones</small><textarea class="inp" id="nota" rows="2" placeholder="Ej: bien picante, sin sal…"></textarea></div>
        <div class="row sp"><div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div><b class="pr" id="pp">${money(p.precio)}</b></div>
        <button class="btn full" id="addTacoBtn">Agregar taco al pedido</button>
      </div>
    `);

    const syncUI = () => {
      $("#q").textContent = qy;
      $("#pp").textContent = money(totalPrice());
      const totIng = topsSel.size + salsasSel.size;
      $("#tBadge").innerHTML = `Taco de <b>${getProt().n}</b> · ${totIng === 0 ? "Sumá vegetales o salsas" : totIng + (totIng === 1 ? " agregado" : " agregados")}`;
    };

    pn.onclick = e => {
      const b = e.target.closest("[data-q]");
      if (b) { qy = Math.max(1, qy + +b.dataset.q); syncUI(); return; }

      const prBtn = e.target.closest("[data-prot]");
      if (prBtn && prBtn.dataset.prot !== prot) {
        prot = prBtn.dataset.prot;
        pn.querySelectorAll("[data-prot]").forEach(c => c.classList.toggle("on", c.dataset.prot === prot));
        const g = $("#tacoProt");
        g.innerHTML = protSVG(prot);
        g.classList.remove("drop"); void g.offsetWidth; g.classList.add("drop");
        syncUI(); return;
      }

      const tpBtn = e.target.closest("[data-top]");
      if (tpBtn) {
        const id = tpBtn.dataset.top;
        const active = !topsSel.has(id);
        active ? topsSel.add(id) : topsSel.delete(id);
        tpBtn.classList.toggle("on", active);
        const layer = pn.querySelector(`.tlayer[data-ing="${id}"]`);
        if (layer) layer.classList.toggle("on", active);
        syncUI(); return;
      }

      const slBtn = e.target.closest("[data-salsa]");
      if (slBtn) {
        const id = slBtn.dataset.salsa;
        const active = !salsasSel.has(id);
        active ? salsasSel.add(id) : salsasSel.delete(id);
        slBtn.classList.toggle("on", active);
        const layer = pn.querySelector(`.tlayer[data-ing="${id}"]`);
        if (layer) layer.classList.toggle("on", active);
        syncUI(); return;
      }

      if (e.target.id === "addTacoBtn") {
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