// ============================================================
//  ÚNICO ARCHIVO A EDITAR POR CADA NEGOCIO
//  (además de manifest.webmanifest, <title> del index e /icons)
// ============================================================
window.NEGOCIO = {
  nombre: "TAKI'S TACOS",
  eslogan: "Hamburguesas · Lomitos · Milas · Tacos",
  logo: "img/logo.png",

  // Los 3 colores de la marca
  colores: {
    fondo:  "#111111",
    acento: "#e52421",
    texto:  "#fafaf8"
  },

  // Número real del local: "5493794902626" (dejá el tuyo mientras probás)
  whatsapp: "5493794048564",
  direccion: "Corrientes Capital, Argentina",
  mapa: "https://www.google.com/maps/search/?api=1&query=Takis+Tacos+Corrientes",
  horarios: "Martes a Domingos · desde 20:00 hs",
  instagram: "@takistacos.corrientes",
  envio: 3500,

  // Configuración del Armador Visual de Tacos
  tacoBuilder: {
    rellenos: [
      { id: "carne",    n: "Carne",    p: 0 },
      { id: "cerdo",    n: "Cerdo",    p: 0 },
      { id: "pollo",    n: "Pollo",    p: 0 },
      { id: "matambre", n: "Matambre", p: 500 },
      { id: "veggie",   n: "Veggie",   p: 0 }
    ],
    toppings: [
      { id: "repollo",  n: "Repollo morado", p: 0 },
      { id: "choclo",   n: "Choclo",         p: 0 },
      { id: "lechuga",  n: "Lechuga",        p: 0 },
      { id: "tomate",   n: "Tomate",         p: 0 },
      { id: "cebolla",  n: "Cebolla morada", p: 0 },
      { id: "queso",    n: "Queso rallado",  p: 600 }
    ],
    salsas: [
      { id: "guacamole", n: "Guacamole",     p: 500 },
      { id: "criolla",   n: "Salsa criolla", p: 0 },
      { id: "alioli",    n: "Salsa alioli",  p: 0 },
      { id: "picante",   n: "Picante",       p: 0 }
    ]
  },

  // Productos de la carta (los de arriba rotan en la portada)
  productos: [
    {
      id: "tacos",
      nombre: "Tacos (x2 unidades)",
      tag: "Armá el tuyo",
      builder: "taco",
      precio: 9500,
      emoji: "🌮",
      desc: "Elegí tu relleno (Carne, Cerdo, Pollo, Matambre o Veggie) y sumale vegetales y salsas en vivo."
    },
    {
      id: "promo-burgers",
      nombre: "Promo 5 Hamburguesas",
      tag: "Promo IG",
      precio: 12000,
      emoji: "🍔",
      foto: "img/hamburguesa.png",
      desc: "La promo clásica de Taki's: 5 hamburguesas completas ideales para compartir."
    },
    {
      id: "hamburguesa",
      nombre: "Hamburguesa Completa",
      precio: 8500,
      emoji: "🍔",
      foto: "img/hamburguesa.png",
      desc: "Medallón casero, cheddar fundido, lechuga, tomate, huevo y salsas de la casa."
    },
    {
      id: "lomito",
      nombre: "Lomito Completo",
      precio: 11000,
      emoji: "🥖",
      foto: "img/lomito.png",
      desc: "Lomo tierno a la plancha, jamón, queso, huevo, lechuga, tomate y papas."
    },
    {
      id: "napolitana",
      nombre: "Milanesa Napolitana",
      precio: 12000,
      emoji: "🥩",
      foto: "img/napolitana.png",
      desc: "Milanesa crocante con salsa de tomate, mozzarella gratinada y guarnición de papas."
    }
  ],

  // Dom a Sáb (null = cerrado). Lunes cerrado según IG
  horariosSemana: ["20:00-01:30", null, "20:00-01:30", "20:00-01:30", "20:00-01:30", "20:00-02:30", "20:00-02:30"],
  resenas: null,
  pagos: ["Efectivo", "Transferencia", "Tarjeta"],
  extras: [{ n: "Bacon extra", p: 1200 }, { n: "Cheddar extra", p: 900 }, { n: "Huevo frito", p: 800 }, { n: "Papas extra", p: 2500 }]
};