(() => {
  const N = window.NEGOCIO, ALL = N.productos, T = ALL.slice(0, 8), n = T.length, step = 360 / n;
  const $ = s => document.querySelector(s);
  const money = v => "$" + Math.round(v).toLocaleString("es-AR");
  const KEY = "cart3-" + N.nombre;
  const EXTRAS = N.extras || [], PAGOS = N.pagos || ["Efectivo", "Transferencia"], HORAS = ["Lo antes posible", "En 30 min", "En 1 hora"];
  const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ic = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const IC = {
    pin: ic('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    wa: ic('<path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.6A9 9 0 1 1 21 12z"/><path d="M9 9c.5 3 2.5 5 6 6l1.2-1.5-2-1-1 .8c-1-.5-1.8-1.3-2.3-2.3l.8-1-1-2z"/>'),
    ig: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>'),
    tt: ic('<path d="M16 3v11.5a4.5 4.5 0 1 1-4.5-4.5"/><path d="M16 3c.4 2.6 2.1 4.3 5 4.5"/>'),
    fb: ic('<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/>')
  };

  /* ---------- Tema ---------- */
  const st = document.documentElement.style;
  st.setProperty("--bg", N.colores.fondo); st.setProperty("--ac", N.colores.acento); st.setProperty("--tx", N.colores.texto);
  document.title = N.nombre + " · " + N.eslogan;
  $("meta[name=theme-color]").content = N.colores.fondo;
  $("#logo").innerHTML = /[./]/.test(N.logo) ? `<img src="${N.logo}" alt="">` : N.logo;
  $("#brand").textContent = N.nombre; $("#eslogan").textContent = N.eslogan; $("#titulo").textContent = N.titulo || N.nombre;
  function fit() { const h = $("#titulo"); h.style.fontSize = ""; const lim = h.parentNode.clientWidth * (innerWidth >= 900 ? 1.08 : .94), w = h.getBoundingClientRect().width; if (w > lim) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * lim / w + "px"; }
  fit(); addEventListener("resize", fit); addEventListener("load", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ---------- Estado ---------- */
  let cart = [], f = { entrega: "retiro", cliente: "", dir: "", ref: "", pago: PAGOS[0], hora: HORAS[0] };
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const byId = id => ALL.find(p => p.id === id);
  cart = cart.filter(l => byId(l.id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const exs = p => p.extras || EXTRAS;
  const unit = l => byId(l.id).precio + l.ex.reduce((a, i) => a + (exs(byId(l.id))[i] ? exs(byId(l.id))[i].p : 0), 0);
  const count = () => cart.reduce((a, l) => a + l.q, 0);
  const totals = () => { const sub = cart.reduce((a, l) => a + unit(l) * l.q, 0), env = f.entrega === "envio" ? (N.envio || 0) : 0; return { sub, env, total: sub + env }; };
  const art = p => `<div class="art${p.foto ? "" : " noimg"}" data-e="${p.emoji || "🌮"}">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" loading="lazy" onerror="this.parentNode.classList.add('noimg')">` : ""}</div>`;
  let tt;
  const toast = (m, ms = 1800) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), ms); };
  function addLine(id, q, ex, nota) { const k = id + "|" + ex.join(",") + "|" + nota, l = cart.find(x => x.k === k); l ? l.q += q : cart.push({ k, id, q, ex, nota }); save(); refresh(); }

  /* ---------- Horarios ---------- */
  const HS = N.horariosSemana, mins = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  function estado() {
    if (!HS) return null;
    const w = new Date(), d = w.getDay(), cur = w.getHours() * 60 + w.getMinutes(), rg = i => HS[i] ? HS[i].split("-").map(mins) : null, t = rg(d), y = rg((d + 6) % 7);
    if (t && (t[1] > t[0] ? cur >= t[0] && cur < t[1] : cur >= t[0])) return { open: true };
    if (y && y[1] < y[0] && cur < y[1]) return { open: true };
    return { open: false };
  }

  /* ---------- Mesa giratoria ---------- */
  const stage = $("#stage"), table = $("#table");
  stage.style.setProperty("--pk", Math.min(.3, .6 * Math.sin(Math.PI / n)));
  if (N.plato === false) table.classList.add("free");
  table.innerHTML = T.map((p, i) => `<div class="plate" data-i="${i}" style="--a:${i * step}deg"><div class="ct"><div class="lf"><div class="pi${p.foto ? "" : " noimg"}" data-e="${p.emoji || "🌮"}">${p.foto ? `<img src="${p.foto}" alt="${p.nombre}" draggable="false" onerror="this.parentNode.classList.add('noimg')">` : ""}</div></div></div></div>`).join("");
  $("#dots").innerHTML = T.map((_, i) => `<i data-i="${i}"></i>`).join("");
  const plates = [...table.children];
  let idx = 0, rot = 180, gi = 0, gc = "";
  stage.insertAdjacentHTML("afterbegin", '<div class="gl"></div><div class="gl"></div>');
  const gls = stage.querySelectorAll(".gl");
  function glow(c) { if (c === gc) return; gc = c; gi = 1 - gi; gls[gi].style.setProperty("--g", c); gls[gi].classList.add("on"); gls[1 - gi].classList.remove("on"); }
  function place() {
    table.style.transform = `rotateX(55deg) rotateZ(${rot}deg)`;
    plates.forEach((el, k) => { el.firstChild.style.transform = `rotateZ(${-(k * step + rot)}deg)`; });
  }
  function apply() {
    const p = T[idx], c = $("#dcard");
    place();
    plates.forEach((el, k) => el.classList.toggle("on", k === idx));
    glow(p.color || N.colores.acento);
    document.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === idx));
    c.classList.add("fade");
    setTimeout(() => {
      $("#num").textContent = String(idx + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
      $("#cat").textContent = p.cat || ""; $("#dName").textContent = p.nombre; $("#dDesc").textContent = p.desc; $("#dPrice").textContent = money(p.precio);
      c.classList.remove("fade");
    }, 220);
  }
  function go(i) { let d = ((i - idx) % n + n) % n; if (d > n / 2) d -= n; if (!d) return; rot -= d * step; idx = ((i % n) + n) % n; apply(); }
  const next = () => go(idx + 1), prev = () => go(idx - 1);
  $("#next").onclick = next; $("#prev").onclick = prev;
  $("#dots").onclick = e => e.target.dataset.i && go(+e.target.dataset.i);
  addEventListener("keydown", e => { if (ov.classList.contains("on")) return; if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); });
  let x0 = null, moved = false;
  const sc = $("#scene");
  sc.addEventListener("pointerdown", e => { x0 = e.clientX; moved = false; });
  sc.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; dx < 0 ? next() : prev(); } });
  sc.addEventListener("click", e => { if (moved) return; const pl = e.target.closest(".plate"); if (!pl) return; +pl.dataset.i === idx ? openItem(T[idx].id) : go(+pl.dataset.i); });
  $("#dAdd").onclick = () => { addLine(T[idx].id, 1, [], ""); toast("Agregado ✓"); };
  $("#dMore").onclick = () => openItem(T[idx].id);
  $("#embers").innerHTML = Array.from({ length: 12 }, () => `<i style="left:${Math.random() * 100}%;width:${2 + Math.random() * 4}px;height:${2 + Math.random() * 4}px;animation-duration:${6 + Math.random() * 8}s;animation-delay:${-Math.random() * 10}s"></i>`).join("");

  /* ---------- Carta ---------- */
  const cats = ["Todo", ...new Set(ALL.map(p => p.cat).filter(Boolean))];
  $("#filtros").innerHTML = cats.map((c, i) => `<button class="chip${i ? "" : " on"}" data-c="${c}">${c}</button>`).join("");
  function grid(c) {
    $("#grid").innerHTML = ALL.filter(p => c === "Todo" || p.cat === c).map((p, i) => `<article class="pc rv" style="--d:${i * 60}ms" data-id="${p.id}">${p.tag ? `<span class="tag">${p.tag}</span>` : ""}${art(p)}
      <div class="cb"><h3>${p.nombre}</h3><p>${p.desc}</p><div class="cf"><b>${money(p.precio)}</b><button class="add" data-add="${p.id}" aria-label="Agregar">+</button></div></div></article>`).join("");
    document.querySelectorAll("#grid .rv").forEach(el => reduce ? el.classList.add("in") : io.observe(el));
  }
  $("#filtros").onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; document.querySelectorAll("#filtros .chip").forEach(x => x.classList.toggle("on", x === b)); grid(b.dataset.c); };
  $("#grid").onclick = e => {
    const a = e.target.closest("[data-add]");
    if (a) { e.stopPropagation(); addLine(a.dataset.add, 1, [], ""); toast("Agregado ✓"); return; }
    const c = e.target.closest(".pc"); if (c) openItem(c.dataset.id);
  };

  /* ---------- Nosotros + Contacto ---------- */
  $("#infoBox").innerHTML = `<p class="about rv">${N.info || ""}</p><div class="chips rv">${(N.destacados || []).map(d => `<span class="chip on">${d}</span>`).join("")}</div>`;
  const wa = `https://wa.me/${N.whatsapp}`, R = N.redes || {}, es = estado(), hoy = new Date().getDay();
  const clean = h => h.replace(/^@/, "");
  const redes = [
    ["wa", "WhatsApp", "Pedidos y consultas al toque", wa],
    R.instagram && ["ig", "Instagram", R.instagram, "https://instagram.com/" + clean(R.instagram)],
    R.tiktok && ["tt", "TikTok", R.tiktok, "https://tiktok.com/@" + clean(R.tiktok)],
    R.facebook && ["fb", "Facebook", "Seguinos en Facebook", R.facebook]
  ].filter(Boolean);
  $("#contBox").innerHTML = `
    <div class="map rv"><iframe title="Mapa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(N.direccion)}&z=16&output=embed"></iframe>
      <div class="mapc"><span class="ico">${IC.pin}</span><div><b>${N.direccion}</b><small>Te esperamos</small></div><a class="btn sm" href="${N.mapa}" target="_blank" rel="noopener">Cómo llegar</a></div></div>
    <div class="side">
      <div class="box rv"><div class="bh"><span class="ico">${IC.clock}</span><b>Horarios</b>${es ? `<em class="st ${es.open ? "ok" : ""}"><i></i>${es.open ? "Abierto ahora" : "Cerrado"}</em>` : ""}</div>
        ${HS ? `<ul class="hrs">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === hoy ? "td" : ""}"><span>${DIAS[d]}</span><span>${HS[d] ? HS[d].replace("-", " – ") : "Cerrado"}</span></li>`).join("")}</ul>` : `<p class="mu">${N.horarios}</p>`}</div>
      ${redes.map((r, i) => `<a class="box lnk rv" style="--d:${(i + 1) * 70}ms" href="${r[3]}" target="_blank" rel="noopener"><span class="ico">${IC[r[0]]}</span><div><b>${r[1]}</b><small>${r[2]}</small></div><span class="ar">→</span></a>`).join("")}
    </div>`;
  $("#foot").innerHTML = `<b>${N.nombre}</b><br>${N.direccion}<br>© ${new Date().getFullYear()} · Versión de prueba`;

  /* ---------- Paneles ---------- */
  const ov = $("#ov"), pn = $("#pn");
  const open = html => { pn.innerHTML = `<button class="x" data-x>✕</button>` + html; ov.classList.add("on"); document.body.classList.add("lock"); refresh(); };
  const close = () => { ov.classList.remove("on"); document.body.classList.remove("lock"); refresh(); };
  ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };

  function openItem(id) {
    const p = byId(id), X = exs(p), ex = new Set(); let qy = 1;
    const price = () => (p.precio + [...ex].reduce((a, i) => a + X[i].p, 0)) * qy;
    open(`${art(p)}<div class="pb"><h3>${p.nombre}</h3><p class="mu">${p.desc}</p>
      ${X.length ? `<div><small class="lb">Sumale algo (opcional)</small><div class="chips">${X.map((x, i) => `<button class="chip" data-ex="${i}">${x.n} <small>+${money(x.p)}</small></button>`).join("")}</div></div>` : ""}
      <div><small class="lb">Aclaraciones</small><textarea class="inp" id="nota" rows="2" placeholder="Ej: sin cebolla, bien picante…"></textarea></div>
      <div class="row"><div class="qty"><button data-q="-1">−</button><span id="q">1</span><button data-q="1">+</button></div><b class="pr" id="pp">${money(p.precio)}</b></div>
      <button class="btn full" id="addBtn">Agregar al pedido</button></div>`);
    const upd = () => { $("#q").textContent = qy; $("#pp").textContent = money(price()); };
    pn.oninput = null;
    pn.onclick = e => {
      const b = e.target.closest("[data-q]"), c = e.target.closest("[data-ex]");
      if (b) { qy = Math.max(1, qy + +b.dataset.q); upd(); }
      if (c) { const i = +c.dataset.ex; ex.has(i) ? ex.delete(i) : ex.add(i); c.classList.toggle("on"); upd(); }
      if (e.target.id === "addBtn") { addLine(id, qy, [...ex].sort(), $("#nota").value.trim()); close(); toast("Agregado ✓"); }
    };
  }

  function msg() {
    const t = totals();
    const items = cart.map(l => `• ${l.q}x ${byId(l.id).nombre} — ${money(unit(l) * l.q)}` + (l.ex.length ? `\n   + ${l.ex.map(i => exs(byId(l.id))[i].n).join(", ")}` : "") + (l.nota ? `\n   Nota: ${l.nota}` : "")).join("\n");
    return `Hola ${N.nombre}! Quiero hacer un pedido${f.cliente ? " a nombre de " + f.cliente : ""}:\n\n${items}\n\nEntrega: ${f.entrega === "envio" ? "Delivery" + (f.dir ? " → " + f.dir : "") + (f.ref ? " (" + f.ref + ")" : "") : "Retiro en local"}\nPago: ${f.pago}\nHora: ${f.hora}\n\nSubtotal: ${money(t.sub)}\n` + (t.env ? `Envío: ${money(t.env)}\n` : "") + `*Total: ${money(t.total)}*`;
  }

  function openCart() {
    if (!cart.length) { open(`<div class="pb"><h3>Tu pedido</h3><div class="empty">Todavía no agregaste nada 🌮<br><button class="btn" style="margin-top:16px" data-x>Ver la carta</button></div></div>`); pn.onclick = pn.oninput = null; return; }
    const t = totals(), ch = (arr, k) => arr.map(v => `<button class="chip${f[k] === v ? " on" : ""}" data-k="${k}" data-v="${v}">${v}</button>`).join("");
    open(`<div class="pb"><h3>Tu pedido</h3>
      <div>${cart.map((l, i) => `<div class="line"><div class="li"><b>${byId(l.id).nombre}</b>${l.ex.length ? `<small>+ ${l.ex.map(x => exs(byId(l.id))[x].n).join(", ")}</small>` : ""}${l.nota ? `<small>“${l.nota}”</small>` : ""}<small>${money(unit(l))} c/u</small></div>
        <div class="qty"><button data-c="${i}" data-d="-1">−</button><span>${l.q}</span><button data-c="${i}" data-d="1">+</button></div><b class="lp">${money(unit(l) * l.q)}</b></div>`).join("")}</div>
      <div><small class="lb">Entrega</small><div class="opts"><button class="opt${f.entrega === "retiro" ? " on" : ""}" data-k="entrega" data-v="retiro">🏪 Retiro<br><small>Gratis</small></button>
        <button class="opt${f.entrega === "envio" ? " on" : ""}" data-k="entrega" data-v="envio">🛵 Delivery<br><small>${N.envio ? "+" + money(N.envio) : "Gratis"}</small></button></div></div>
      <input class="inp" id="nom" data-f="cliente" placeholder="Tu nombre" value="${f.cliente}">
      ${f.entrega === "envio" ? `<input class="inp" id="dir" data-f="dir" placeholder="Dirección de entrega" value="${f.dir}"><input class="inp" data-f="ref" placeholder="Referencia (opcional)" value="${f.ref}">` : ""}
      <div><small class="lb">Pago</small><div class="chips">${ch(PAGOS, "pago")}</div></div>
      <div><small class="lb">¿Para cuándo?</small><div class="chips">${ch(HORAS, "hora")}</div></div>
      <div><small class="lb">Vista previa del mensaje</small><pre class="prev" id="prev2">${msg()}</pre></div>
      <div class="sub"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.env ? `<div class="sub"><span>Envío</span><span>${money(t.env)}</span></div>` : ""}
      <div class="tot"><span>Total</span><span>${money(t.total)}</span></div>
      <button class="btn full" id="send">Enviar pedido por WhatsApp →</button></div>`);
    pn.oninput = e => { const k = e.target.dataset.f; if (k) { f[k] = e.target.value.trim(); $("#prev2").textContent = msg(); } };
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
  document.body.insertAdjacentHTML("beforeend", `<button class="fbar" id="fbar"><b id="fN"></b><span>Ver pedido · <b id="fT"></b></span></button>`);
  $("#fbar").onclick = openCart;
  function refresh() {
    const c = count(); $("#cartN").textContent = c;
    $("#fN").textContent = c + (c === 1 ? " producto" : " productos"); $("#fT").textContent = money(totals().total);
    $("#fbar").classList.toggle("on", c > 0 && !ov.classList.contains("on"));
  }

  /* ---------- Movimiento + arranque ---------- */
  const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll(".rv").forEach(el => reduce ? el.classList.add("in") : io.observe(el));
  grid("Todo"); refresh(); rot = 100; place(); void table.offsetWidth; rot = 180; apply();
  addEventListener("scroll", () => $(".top").classList.toggle("solid", scrollY > 40), { passive: true });

  /* ---------- PWA ---------- */
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  let dp; const ib = $("#install");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); dp = e; ib.hidden = false; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) ib.hidden = false;
  ib.onclick = async () => { if (dp) { dp.prompt(); await dp.userChoice; dp = null; ib.hidden = true; } else toast("Tocá Compartir y luego «Agregar a inicio»", 4500); };
  addEventListener("appinstalled", () => { ib.hidden = true; });
})();