// Posición de la cámara en cada zona (x a lo largo del estudio)
export const ZONES = {
  reception: { x: -10.7 },
  waiting: { x: -0.55 },
  styling: { x: 8.65 },
  wash: { x: 16.1 },
  services: { x: 25.4 },
  overview: { x: 6.9 }
};

export const PROFILE = {
  name: 'Brigette Taipe',
  role: 'Especialista en Belleza Integral · Bachiller en Ciencias',
  intro:
    'Recorre mi estudio: la recepción con mis trofeos y estudios, la sala de espera con Docky y Boby, el estilismo, el lavado y la cabina. Haz clic en lo que te llame la atención.',
  tags: ['Estilismo', 'Colorimetría', 'Manicura', 'Facial', 'Depilación', 'Maquillaje']
};

// Las 5 zonas del recorrido, en orden
export const ZONE_INFO = [
  {
    key: 'reception',
    short: 'Recepción',
    name: 'Recepción, Trofeos & Estudios',
    desc: 'Brigette te recibe con un buen café, rodeada de sus trofeos y de sus títulos en Ciencias y Belleza Integral.'
  },
  {
    key: 'waiting',
    short: 'Espera',
    name: 'Espera, TV & Comida',
    desc: 'Sillones rosa pálido, lookbooks en la TV, café y postres, y Docky y Boby descansando en sus camitas.'
  },
  {
    key: 'styling',
    short: 'Estilismo',
    name: 'Estilismo & Habilidades',
    desc: 'Dos estaciones con espejos de tiras LED y sillas negras, y sus seis habilidades flotando en 3D.'
  },
  {
    key: 'wash',
    short: 'Lavado',
    name: 'Lavado & Insumos',
    desc: 'Dos lavacabezas con agua caliente, buena ventilación, tablero eléctrico y un estante completo de insumos.'
  },
  {
    key: 'services',
    short: 'Manicura',
    name: 'Manicura & Cabina',
    desc: 'Esmaltes en la pared y en el mostrador, pedicura spa y una cabina privada para facial y depilación.'
  }
];

export const INTERACTIVE_ITEMS = {
  brigette: {
    category: 'Anfitriona & Fundadora',
    title: 'Brigette Taipe',
    description:
      '¡Hola! Soy Brigette Taipe, especialista en Belleza Integral y Bachiller en Ciencias. Desde la recepción —rodeada de mis trofeos y estudios— coordino cada cita con un buen café.',
    list: [
      'Atención personalizada y asesoría de imagen',
      'Gestión de citas y diagnóstico capilar/facial',
      'Apasionada por la lectura, la ciencia y la estética'
    ]
  },
  dogs: {
    category: 'Compañeros del Estudio',
    title: 'Docky & Boby en sus Camitas',
    description:
      'Mis dos perritos, Docky y Boby, descansan cómodamente en sus propias camitas en la sala de espera para dar la bienvenida con calidez.',
    list: [
      'Docky: juguetón, curioso y el primero en saludar',
      'Boby: tranquilo, cariñoso y amante de su camita acogedora',
      'Ambiente pet-friendly, limpio y relajante'
    ]
  },
  tv: {
    category: 'Sala de Espera',
    title: 'Televisor & Lookbook Visual',
    description:
      'Pantalla de alta definición frente a los sillones rosa pálido para disfrutar de música ambiental, tendencias de belleza y guías de cuidado.',
    list: [
      'Contenido visual relajante durante la espera',
      'Inspiración de cortes, color y manicura',
      'Iluminación LED posterior sutil'
    ]
  },
  foodZone: {
    category: 'Sala de Espera',
    title: 'Zona de Comida & Snacks',
    description:
      'Barra de cortesía con postres, bocaditos, café recién hecho e infusiones para hacer de tu visita un momento delicioso.',
    list: [
      'Postres y bocaditos artesanales bajo cúpula',
      'Café de especialidad, té e infusiones',
      'Espacio limpio y siempre abastecido'
    ]
  },
  reading: {
    category: 'Pasión Personal',
    title: 'Rincón de Lectura & Café',
    description:
      'Leer es una de mis grandes pasiones. Tanto en estudios como en la sala de espera siempre hay libros de cuidado personal, ciencia cosmética y literatura.',
    list: [
      'Lectura continua en dermatocosmética y tendencias',
      'Libros seleccionados para clientes en espera',
      'Inspiración diaria entre páginas y café'
    ]
  },
  retail: {
    category: 'Venta de Productos',
    title: 'Estante Minimalista de Cuidado',
    description:
      'Exhibidor iluminado con líneas profesionales seleccionadas para prolongar en casa los resultados de salón.',
    list: [
      'Sérums reparadores y protectores térmicos',
      'Línea facial hidratante post-cabina',
      'Esmaltes y aceites nutritivos para cutículas'
    ]
  },
  stylingStation: {
    category: 'Estilismo & Corte',
    title: 'Estaciones con Sillas Negras',
    description:
      'Tocadores con espejos de tiras LED finas, sillas negras ergonómicas, carritos auxiliares rodantes y tomacorrientes accesibles para secadores y planchas.',
    list: [
      'Sillas profesionales color negro de alto confort',
      'Carritos auxiliares con herramientas organizadas',
      'Tomacorrientes accesibles para secador y plancha'
    ]
  },
  skillHair: {
    category: 'Habilidad 3D • 01',
    title: 'Estilismo, Corte & Brushing',
    description:
      'Dominio técnico de visagismo, cortes modernos y moldeado térmico protegiendo siempre la fibra capilar.',
    list: ['Visagismo personalizado', 'Cortes de precisión', 'Ondas, brushing y planchado']
  },
  skillColor: {
    category: 'Habilidad 3D • 02',
    title: 'Colorimetría & Tratamientos',
    description:
      'Base científica aplicada al color: diagnósticos de porosidad, balayage, matización y reconstrucción capilar.',
    list: ['Balayage e iluminaciones', 'Formulación exacta de color', 'Botox e hidratación profunda']
  },
  skillNails: {
    category: 'Habilidad 3D • 03',
    title: 'Manicura & Pedicura Integral',
    description:
      'Cuidado estético y saludable de manos y pies con técnicas limpias, esmaltado semipermanente y spa.',
    list: ['Manicura rusa / combinada', 'Esmaltado semipermanente', 'Pedicura spa revitalizante']
  },
  skillFacial: {
    category: 'Habilidad 3D • 04',
    title: 'Estética Facial & Piel',
    description:
      'Protocolos faciales adaptados a cada biotipo cutáneo: limpieza profunda, hidratación, luminosidad y cuidado preventivo.',
    list: ['Limpieza facial profunda', 'Peeling suave y mascarillas', 'Drenaje y masaje facial']
  },
  skillWax: {
    category: 'Habilidad 3D • 05',
    title: 'Depilación Profesional',
    description:
      'Técnicas higiénicas y delicadas con ceras de baja fusión y cuidado calmante post-depilatorio en cabina privada.',
    list: ['Depilación facial y corporal', 'Ceras suaves para piel sensible', 'Protocolo calmante post-sesión']
  },
  skillMakeup: {
    category: 'Habilidad 3D • 06',
    title: 'Maquillaje Social & Editorial',
    description:
      'Realce natural y sofisticado con acabados luminosos, duraderos y adaptados a cada ocasión.',
    list: ['Piel luminosa y natural', 'Maquillaje social y de eventos', 'Diseño y perfilado de cejas']
  },
  washArea: {
    category: 'Área de Lavado',
    title: 'Lavacabezas, Agua Caliente & Desagüe',
    description:
      'Dos lavacabezas ergonómicos con sillones negros reclinables, grifería mezcladora de agua caliente/fría, desagüe directo optimizado y estante para champús y tratamientos.',
    list: [
      '2 lavacabezas completos con buen desagüe',
      'Sistema de agua caliente regulable',
      'Espacio dedicado para champús y tratamientos'
    ]
  },
  electricalPanel: {
    category: 'Infraestructura & Seguridad',
    title: 'Tablero Eléctrico & Ventilación',
    description:
      'Tablero eléctrico de alta capacidad diseñado para operar secadoras, planchas y lámparas simultáneamente sin sobrecargas, acompañado de extractor de aire y tomacorrientes estratégicos.',
    list: [
      'Tablero eléctrico independiente sin cortes de luz',
      'Ventilación y extracción continua de aire',
      'Tomacorrientes bien ubicados en cada estación'
    ]
  },
  supplyShelf: {
    category: 'Almacén Técnico',
    title: 'Estante Completo de Insumos',
    description:
      'Estantería organizada con todo lo necesario para servicios profesionales de color, lavado, protección e higiene.',
    list: [
      'Tintes, decolorantes y peróxidos',
      'Champús y tratamientos capilares',
      'Capas, toallas, guantes y gorros'
    ]
  },
  manicureZone: {
    category: 'Zona de Servicios Específicos',
    title: 'Manicura, Pedicura & Esmaltes',
    description:
      'Mostrador con sillas negras, lámpara UV/LED, colección de esmaltes tanto en el mostrador como en un gran exhibidor en la pared, y sillón de pedicura spa.',
    list: [
      'Esmaltes exhibidos en la pared y en el mostrador',
      'Sillas negras cómodas y ergonómicas',
      'Sillón de pedicura spa con tina integrada'
    ]
  },
  facialCabin: {
    category: 'Zona de Servicios Específicos',
    title: 'Cabina Facial & Depilación',
    description:
      'Espacio privado delimitado con tabiques ligeros tipo drywall y vidrio esmerilado. Equipado con camilla anatómica, lupa LED y carrito auxiliar.',
    list: [
      'Privacidad mediante tabiques ligeros (drywall)',
      'Camilla spa cómoda y lupa LED profesional',
      'Ambiente silencioso con aromaterapia'
    ]
  },
  trophies: {
    category: 'Sección de Trofeos (Inicio)',
    title: 'Vitrina de Reconocimientos',
    description:
      'Ubicada junto a la recepción, esta vitrina exhibe trofeos y distinciones obtenidos por excelencia técnica y dedicación en belleza integral.',
    list: [
      'Trofeo Excelencia en Belleza Integral',
      'Reconocimiento a la Innovación en Estilismo',
      'Distinción por Atención y Estética'
    ]
  },
  studiesScience: {
    category: 'Sección de Estudios (Inicio)',
    title: 'Bachiller en Ciencias',
    description:
      'Formación académica sólida en ciencias junto a la recepción, clave para comprender la química cosmética y el cuidado de la piel.',
    list: [
      'Título de Bachiller en Ciencias',
      'Base en química, biología y anatomía',
      'Pensamiento analítico aplicado a la estética'
    ]
  },
  studiesBeauty: {
    category: 'Sección de Estudios (Inicio)',
    title: 'Títulos en Belleza Integral',
    description:
      'Certificaciones completas en todas las secciones de la belleza integral: cabello, rostro, manos, pies, depilación y maquillaje.',
    list: [
      'Peluquería, Estilismo y Colorimetría',
      'Cosmetología Facial y Depilación',
      'Manicura, Pedicura y Maquillaje Profesional'
    ]
  }
};
