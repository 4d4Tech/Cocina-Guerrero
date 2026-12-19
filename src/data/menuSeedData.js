// Official Cocina Guerrero menu catalog (seeded into Firestore `menuItems` and used as immediate fallback)
export const GLOBAL_PROTEINS = ['Pollo', 'Asada', 'Al Pastor'];
export const GLOBAL_WING_FLAVORS = ['Buffalo', 'Lemon Pepper', 'Al Pastor', 'Hot Honey'];
export const GLOBAL_SALSAS = ['Salsa Verde', 'Salsa Roja', 'Habanero Crema'];
export const GLOBAL_CHIPS = ['Doritos Nacho Cheese', 'Fritos Original', 'Takis Fuego', 'House Tortilla Chips'];

export const SEED_MENU_ITEMS = [
  {
    id: 'taco-plate',
    name: 'Taco Plate',
    category: 'entree',
    filterGroup: 'plates',
    price: 14.0,
    description:
      '4 handcrafted tacos served with a side of homemade Mexican rice and refried beans, plus your choice of scratch-made salsa.',
    imageUrl: '/images/menu/taco-plate.jpg',
    badge: 'Most Popular',
    sealText: '01',
    isSignature: true,
    isAvailable: true,
    sortOrder: 1,
    tagSummary: 'Asada • Pollo • Al Pastor',
    modifiers: {
      required: [
        {
          key: 'protein',
          label: 'Choice of Protein',
          options: GLOBAL_PROTEINS,
        },
        {
          key: 'salsa',
          label: 'Choice of Salsa',
          options: GLOBAL_SALSAS,
        },
      ],
      addOns: [
        { name: 'Extra Salsa', price: 1.5 },
        { name: 'Side of Guacamole', price: 2.5 },
      ],
    },
  },
  {
    id: 'quesadilla',
    name: 'Quesadilla',
    category: 'entree',
    filterGroup: 'quesadillas',
    price: 15.0,
    description:
      '12-inch golden-griddled quesadilla with your choice of protein, served with homemade rice, beans, and smoky crema chipotle.',
    imageUrl: '/images/menu/quesadilla-plate.jpg',
    badge: "Chef's Specialty",
    sealText: '02',
    isSignature: true,
    isAvailable: true,
    sortOrder: 2,
    tagSummary: 'Asada • Pollo • Al Pastor',
    modifiers: {
      required: [
        {
          key: 'protein',
          label: 'Choice of Protein',
          options: GLOBAL_PROTEINS,
        },
      ],
      addOns: [
        { name: 'Extra Crema Chipotle', price: 1.5 },
        { name: 'Fresh House Guacamole', price: 2.5 },
      ],
    },
  },
  {
    id: 'wing-plate',
    name: 'Wing Plate',
    category: 'entree',
    filterGroup: 'wings-skewers',
    price: 20.0,
    description:
      '5 crispy wings tossed in your choice of house glaze, served with a generous side of nacho cajeros (beans, queso, fresh pico).',
    imageUrl: '/images/menu/wing-plate.jpg',
    badge: 'Fan Favorite',
    sealText: '03',
    isSignature: true,
    isAvailable: true,
    sortOrder: 3,
    tagSummary: 'Al Pastor • Hot Honey • Lemon Pepper • Buffalo',
    modifiers: {
      required: [
        {
          key: 'flavor',
          label: 'Wing Flavor',
          options: GLOBAL_WING_FLAVORS,
        },
      ],
      addOns: [
        { name: 'Add Protein to Nacho Cajeros', price: 3.0, hasProteinChoice: true },
        { name: 'Extra House Queso', price: 2.5 },
      ],
    },
  },
  {
    id: 'seafood-boil-skewers',
    name: 'Seafood Boil Skewers',
    category: 'entree',
    filterGroup: 'wings-skewers',
    price: 20.0,
    description:
      '4 char-grilled skewers with jumbo shrimp, smoked sausage, sweet corn, and baby potato brushed in garlic butter; served with Cajun garlic butter sauce and queso.',
    imageUrl: '/images/menu/seafood-skewers.jpg',
    badge: 'House Special',
    sealText: '04',
    isSignature: true,
    isAvailable: true,
    sortOrder: 4,
    tagSummary: 'Cajun Garlic Butter • House Queso',
    modifiers: {
      required: [],
      addOns: [
        { name: 'Extra Cajun Garlic Butter Sauce', price: 2.0 },
        { name: 'Extra House Queso', price: 2.5 },
      ],
    },
  },
  {
    id: 'walking-tacos',
    name: 'Walking Tacos',
    category: 'entree',
    filterGroup: 'plates',
    price: 12.0,
    description:
      'Your choice of chips and slow-seared protein, loaded with velvety house-made queso, charred elote, scratch salsa, fresh cilantro, and cebolla.',
    imageUrl: '/images/menu/walking-tacos.jpg',
    badge: 'Street Classic',
    sealText: '05',
    isSignature: false,
    isAvailable: true,
    sortOrder: 5,
    tagSummary: 'Choice of Chips • Protein • Elote • Queso',
    modifiers: {
      required: [
        {
          key: 'chips',
          label: 'Choice of Chips',
          options: GLOBAL_CHIPS,
        },
        {
          key: 'protein',
          label: 'Choice of Protein',
          options: GLOBAL_PROTEINS,
        },
        {
          key: 'salsa',
          label: 'Choice of Salsa',
          options: GLOBAL_SALSAS,
        },
      ],
      addOns: [{ name: 'Extra House Queso', price: 2.0 }],
    },
  },
  {
    id: 'chips-and-queso',
    name: 'Chips & Queso',
    category: 'side',
    filterGroup: 'sides',
    price: 9.0,
    description:
      'Crisp, warm house-fried tortilla chips paired with a generous bowl of Chef Guerrero’s velvety scratch-made queso.',
    imageUrl: '/images/menu/chips-queso.jpg',
    badge: 'Scratch Made',
    sealText: 'S1',
    isSignature: false,
    isAvailable: true,
    sortOrder: 6,
    tagSummary: 'House-Fried Chips • Velvety Queso',
    modifiers: {
      required: [],
      addOns: [
        { name: 'Add Protein (Pollo / Asada / Al Pastor)', price: 3.0 },
        { name: 'Add House Salsa', price: 1.5 },
      ],
    },
  },
  {
    id: 'homemade-rice',
    name: 'Homemade Rice',
    category: 'side',
    filterGroup: 'sides',
    price: 3.0,
    description:
      'Traditional Mexican tomato-toasted rice simmered from scratch with aromatic garlic, onion, and warm spices.',
    imageUrl: '/images/gallery/real-quesadilla.jpg',
    badge: 'Side',
    sealText: 'S2',
    isSignature: false,
    isAvailable: true,
    sortOrder: 7,
    tagSummary: 'Traditional Scratch Recipe',
    modifiers: { required: [], addOns: [] },
  },
  {
    id: 'homemade-beans',
    name: 'Homemade Beans',
    category: 'side',
    filterGroup: 'sides',
    price: 3.0,
    description:
      'Slow-simmered, richly seasoned homemade refried pinto beans prepared fresh daily.',
    imageUrl: '/images/gallery/real-quesadilla.jpg',
    badge: 'Side',
    sealText: 'S3',
    isSignature: false,
    isAvailable: true,
    sortOrder: 8,
    tagSummary: 'Slow-Simmered Daily',
    modifiers: { required: [], addOns: [] },
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'g-tacos',
    title: 'Blue-Corn Street Tacos & Jalapeño Poppers',
    category: 'Pop-Up & Bar Takeover',
    imageUrl: '/images/gallery/real-bluecorn-tacos.jpg',
    caption: 'Handmade blue-corn tortillas loaded with asada and pollo, paired with bacon-wrapped jalapeños and Tajín margaritas.',
  },
  {
    id: 'g-quesadilla',
    title: 'Signature Chipotle Crema Quesadilla',
    category: 'Food-on-the-Go Favorite',
    imageUrl: '/images/gallery/real-quesadilla.jpg',
    caption: 'Crisp griddled 12-inch quesadilla drizzled with house chipotle crema, fresh guacamole, rice, and beans.',
  },
  {
    id: 'g-brunch',
    title: 'Bespoke Sunday Brunch Spread',
    category: 'Private Catering',
    imageUrl: '/images/gallery/real-brunch-spread.jpg',
    caption: 'Brioche French toast with fresh berries, savory chilaquiles bowls, and hibiscus cocktails for private gatherings.',
  },
  {
    id: 'g-plate',
    title: 'Chef’s Artisanal Marinated Plate',
    category: 'Private Dining',
    imageUrl: '/images/gallery/real-artisanal-plate.jpg',
    caption: 'Citrus-marinated seared meats over crisp masa with queso fresco, crema, cilantro, and sliced avocado.',
  },
];

export const TESTIMONIALS = [
  {
    id: 't-1',
    name: 'Elena Martinez',
    event: 'Private 45-Guest Birthday Dinner',
    rating: 5,
    quote:
      'Chef Guerrero turned our backyard celebration into a five-star dining experience. The blue-corn asada tacos and seafood boil skewers had every single guest asking for seconds.',
  },
  {
    id: 't-2',
    name: 'Marcus & Danielle R.',
    event: 'Weekly Food-on-the-Go Regulars',
    rating: 5,
    quote:
      'The Hot Honey and Al Pastor wings with nacho cajeros are unmatched. Everything tastes genuinely homemade from scratch—never rushed, always piping hot.',
  },
  {
    id: 't-3',
    name: 'Sofia Delgado',
    event: 'Executive Team Brunch Catering',
    rating: 5,
    quote:
      'From booking to final cleanup, Cocina Guerrero was effortless. The brunch spread and artisanal quesadilla platter elevated our entire company retreat.',
  },
];
