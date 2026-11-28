// ============================================================
//  ÚNICO ARCHIVO A EDITAR POR CADA NEGOCIO
//  (+ manifest.webmanifest, <title> del index e /icons)
// ============================================================
window.NEGOCIO = {
  nombre: "Taquería Don Pepe",
  eslogan: "Sabor mexicano en Corrientes",
  titulo: "TACOS",                  // palabra gigante detrás de la mesa
  logo: "🌮",                       // emoji o ruta: "img/logo.png"

  colores: { fondo: "#14100c", acento: "#f2b705", texto: "#f7efe2" },

  whatsapp: "5493794000000",        // código país + área + número
  direccion: "Av. Costanera 1234, Corrientes",
  mapa: "https://maps.google.com/?q=Corrientes+Argentina",
  horarios: "Mar a Dom · 20:00 a 00:30",
  horariosSemana: ["20:00-00:30", null, "20:00-00:30", "20:00-00:30", "20:00-00:30", "20:00-01:00", "20:00-01:00"], // Dom a Sáb, null = cerrado
  envio: 1500,                      // 0 = gratis

  redes: {                          // dejá "" lo que no tenga
    instagram: "@taqueriadonpepe",
    tiktok: "@taqueriadonpepe",
    facebook: "https://facebook.com/taqueriadonpepe"
  },

  info: "Tortillas hechas al momento, carne marinada por 24 horas y salsas caseras. Hace más de 5 años llevamos el sabor de México a cada mesa.",
  destacados: ["Tortilla casera", "Delivery", "Retiro en local", "Salsas picantes"],

  plato: true,                      // true = foto dentro de un plato redondo · false = imagen PNG sin fondo
  pagos: ["Efectivo", "Transferencia", "Tarjeta"],
  extras: [{ n: "Guacamole", p: 1200 }, { n: "Queso extra", p: 900 }, { n: "Salsa brava", p: 400 }, { n: "Bebida 500ml", p: 1800 }],

  // Los primeros 8 giran en la mesa. El resto aparece solo en la carta.
  // color = tono del fondo cuando ese plato está al frente (opcional)
  productos: [
    { id: "pastor", nombre: "Tacos al Pastor", cat: "Tacos", precio: 8500, emoji: "🌮", foto: "img/pastor.png", color: "#c2410c", tag: "Más pedido",
      desc: "Tres tacos de cerdo marinado al achiote con piña asada, cebolla y cilantro." },
    { id: "birria", nombre: "Tacos de Birria", cat: "Tacos", precio: 9800, emoji: "🫕", foto: "img/birria.png", color: "#991b1b",
      desc: "Carne estofada, queso fundido y consomé para mojar." },
    { id: "pollo", nombre: "Tacos de Pollo", cat: "Tacos", precio: 7900, emoji: "🍗", foto: "img/pollo.png", color: "#a16207",
      desc: "Pollo especiado con lechuga, crema y salsa verde." },
    { id: "burrito", nombre: "Burrito Mixto", cat: "Burritos", precio: 9200, emoji: "🌯", foto: "img/burrito.png", color: "#4d7c0f",
      desc: "Carne, pollo, arroz, porotos, queso y guacamole en tortilla grande." },
    { id: "quesadilla", nombre: "Quesadilla", cat: "Otras cosas", precio: 7200, emoji: "🧀", foto: "img/quesadilla.png", color: "#b45309",
      desc: "Tortilla de harina con mix de quesos y pico de gallo." },
    { id: "nachos", nombre: "Nachos con Cheddar", cat: "Otras cosas", precio: 6800, emoji: "🍟", foto: "img/nachos.png", color: "#9a3412",
      desc: "Totopos crocantes, cheddar, jalapeños y guacamole para compartir." }
  ]
};
