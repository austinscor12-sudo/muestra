// ============================================================
//  ÚNICO ARCHIVO A EDITAR POR CADA NEGOCIO
//  (+ manifest.webmanifest, <title> del index e /icons)
// ============================================================
window.NEGOCIO = {
  nombre: "🌮 𝗧𝗔𝗞𝗜'𝗦 𝗧𝗔𝗖𝗢𝗦 🌮",
  eslogan: "HAMBURGUESERÍA 🍔🍕🌮🇦🇷🇲🇽",
  titulo: "𝗧𝗔𝗞𝗜'𝗦 𝗧𝗔𝗖𝗢𝗦",                  // palabra gigante detrás de la mesa
  logo: "img/logo.png",                       // emoji o ruta: "img/logo.png"

  colores: { fondo: "#14100c", acento: "#f2b705", texto: "#f7efe2" },

  whatsapp: "5493794860604",        // código país + área + número
  direccion: "Resoagli 1935, W3408 Corrientes",
  mapa: "https://maps.app.goo.gl/LoZmtz6MgJbWmQ7Z7",
  horarios: "Lun a Dom · 08:00p.m. a 00:00a.m.",
  horariosSemana: ["08:00p.m.-12:30a.m.", "08:00p.m.-12:00a.m.", "08:00p.m.-12:00a.m.", "08:00p.m.-12:00a.m.", "08:00p.m.-12:00a.m.", "08:00p.m.-12:00a.m.", "08:00p.m.-12:00a.m."], // Dom a Sáb, null = cerrado
  envio: 4000,                      // 0 = gratis

  redes: {                          // dejá "" lo que no tenga
    instagram: "@takistacos.corrientes",
    tiktok: "@takistacos.corrientes",
    facebook: "https://www.facebook.com/p/Takis-Tacos-100091667988614/"
  },

  info: "Restaurante mexicano",
  destacados: ["Hamburguesas,lomitos,milas", "Delivery", "Retiro en local", "Come aca"],

  plato: true,                      // true = foto dentro de un plato redondo · false = imagen PNG sin fondo
  pagos: ["Efectivo", "Transferencia", "Tarjeta"],
  extras: [{ n: "Guacamole", p: 1200 }, { n: "Queso extra", p: 900 }, { n: "Salsa brava", p: 400 }, { n: "Bebida 500ml", p: 1800 }],

  // Los primeros 8 giran en la mesa. El resto aparece solo en la carta.
  // color = tono del fondo cuando ese plato está al frente (opcional)
  productos: [
    { id: "tacos", nombre: "Tacos", cat: "Tacos", precio: 8500, emoji: "🌮", foto: "img/tacos.png", color: "#c2410c", tag: "Más pedido",
      desc: "Carne, Cerdo, Pollo, Matambre, Veggie." },
    { id: "quesadillas", nombre: "Quesadillas", cat: "Quesadillas", precio: 9800, emoji: "", foto: "img/quesadillas.png", color: "#991b1b",
      desc: "Carne, Cerdo, Pollo, Matambre, Veggie." },
    { id: "burritos", nombre: "Burritos", cat: "Burritos", precio: 7900, emoji: "", foto: "img/burritos.png", color: "#a16207",
      desc: "Carne, Cerdo, Pollo, Matambre, Veggie." },
  ]
};
