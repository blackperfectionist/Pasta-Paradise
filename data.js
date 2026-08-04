const recipes = [
  {
    id: "carbonara",
    name: "Spaghetti Carbonara",
    category: "Carbonara",
    prepTime: "20 min",
    difficulty: "Mediu",
    calories: 640,
    servingsBase: 2,
    image:
      "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=1200&q=80",
    description: "Paste cremoase cu pancetta, pecorino si piper proaspat rasnit.",
    ingredients: [
      { name: "Spaghetti", qty: 200, unit: "g" },
      { name: "Pancetta", qty: 120, unit: "g" },
      { name: "Galbenusuri", qty: 3, unit: "buc" },
      { name: "Pecorino", qty: 60, unit: "g" },
      { name: "Piper negru", qty: 2, unit: "lingurite" }
    ],
    steps: [
      "Fierbe pastele in apa cu sare pana devin al dente.",
      "Rumenește pancetta intr-o tigaie fara ulei suplimentar.",
      "Amesteca galbenusurile cu pecorino ras si piper.",
      "Combina pastele fierbinti cu pancetta si ia tigaia de pe foc.",
      "Adauga crema de ou si amesteca rapid pana devine catifelat."
    ]
  },
  {
    id: "bolognese",
    name: "Tagliatelle Bolognese",
    category: "Bolognese",
    prepTime: "45 min",
    difficulty: "Usor",
    calories: 710,
    servingsBase: 2,
    image:
      "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1200&q=80",
    description: "Sos bogat cu carne tocata, rosii si ierburi aromatice.",
    ingredients: [
      { name: "Tagliatelle", qty: 220, unit: "g" },
      { name: "Carne tocata vita", qty: 250, unit: "g" },
      { name: "Suc de rosii", qty: 300, unit: "ml" },
      { name: "Ceapa", qty: 1, unit: "buc" },
      { name: "Morcov", qty: 1, unit: "buc" }
    ],
    steps: [
      "Caleste ceapa si morcovul tocate fin.",
      "Adauga carnea si gateste pana se rumeneste uniform.",
      "Toarna sucul de rosii si lasa sa fiarba 25 de minute.",
      "Fierbe pastele separat si scurge-le.",
      "Serveste sosul peste tagliatelle cu parmezan."
    ]
  },
  {
    id: "alfredo",
    name: "Fettuccine Alfredo",
    category: "Alfredo",
    prepTime: "25 min",
    difficulty: "Usor",
    calories: 690,
    servingsBase: 2,
    image:
      "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=1200&q=80",
    description: "Reteta clasica cu unt, smantana si parmesan.",
    ingredients: [
      { name: "Fettuccine", qty: 220, unit: "g" },
      { name: "Unt", qty: 60, unit: "g" },
      { name: "Smantana pentru gatit", qty: 200, unit: "ml" },
      { name: "Parmezan", qty: 80, unit: "g" },
      { name: "Usturoi", qty: 2, unit: "catei" }
    ],
    steps: [
      "Fierbe pastele conform instructiunilor de pe pachet.",
      "Topeste untul cu usturoiul maruntit.",
      "Adauga smantana si lasa 3-4 minute la foc mic.",
      "Incorporeaza parmezanul ras.",
      "Amesteca pastele in sos si serveste imediat."
    ]
  },
  {
    id: "arrabbiata",
    name: "Penne Arrabbiata",
    category: "Arrabbiata",
    prepTime: "15 min",
    difficulty: "Usor",
    calories: 520,
    servingsBase: 2,
    image:
      "https://images.unsplash.com/photo-1556761223-4c4282c73f77?auto=format&fit=crop&w=1200&q=80",
    description: "Sos picant de rosii cu usturoi si ardei iute.",
    ingredients: [
      { name: "Penne", qty: 220, unit: "g" },
      { name: "Rosii cuburi", qty: 350, unit: "g" },
      { name: "Usturoi", qty: 3, unit: "catei" },
      { name: "Fulgi chili", qty: 1, unit: "lingurita" },
      { name: "Patrunjel", qty: 10, unit: "g" }
    ],
    steps: [
      "Fierbe penne pana devin al dente.",
      "Caleste usturoiul si fulgii de chili in ulei de masline.",
      "Adauga rosiile si lasa sosul sa scada 8 minute.",
      "Amesteca pastele cu sosul.",
      "Decoreaza cu patrunjel tocat."
    ]
  },
  {
    id: "lasagna",
    name: "Lasagna Classica",
    category: "Lasagna",
    prepTime: "60 min",
    difficulty: "Mediu",
    calories: 780,
    servingsBase: 4,
    image:
      "https://images.unsplash.com/photo-1619895092538-128341789043?auto=format&fit=crop&w=1200&q=80",
    description: "Straturi de foi, ragu bolognese si sos bechamel.",
    ingredients: [
      { name: "Foi lasagna", qty: 12, unit: "buc" },
      { name: "Ragu bolognese", qty: 700, unit: "g" },
      { name: "Sos bechamel", qty: 500, unit: "ml" },
      { name: "Mozzarella", qty: 250, unit: "g" },
      { name: "Parmezan", qty: 70, unit: "g" }
    ],
    steps: [
      "Pregateste tava si preincalzeste cuptorul la 180 grade.",
      "Alterneaza straturi de foi, ragu, bechamel si mozzarella.",
      "Repeta pana termini ingredientele.",
      "Presara parmezan deasupra.",
      "Coace 35-40 de minute."
    ]
  },
  {
    id: "vegetarian",
    name: "Pasta Primavera",
    category: "Vegetariene",
    prepTime: "20 min",
    difficulty: "Usor",
    calories: 480,
    servingsBase: 2,
    image:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1200&q=80",
    description: "Paste cu legume crocante si sos usor de lamaie.",
    ingredients: [
      { name: "Fusilli", qty: 220, unit: "g" },
      { name: "Dovlecel", qty: 1, unit: "buc" },
      { name: "Ardei gras", qty: 1, unit: "buc" },
      { name: "Rosii cherry", qty: 150, unit: "g" },
      { name: "Suc de lamaie", qty: 2, unit: "linguri" }
    ],
    steps: [
      "Fierbe pastele al dente.",
      "Soteaza legumele 4-5 minute la foc mare.",
      "Adauga rosii cherry si suc de lamaie.",
      "Incorporeaza pastele in tigaie.",
      "Serveste cu busuioc proaspat."
    ]
  }
];

if (typeof module !== "undefined") {
  module.exports = { recipes };
}
