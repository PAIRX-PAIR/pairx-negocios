/* Absurda Burger House · datos reales (carta de su Google Sites, nov. 2026; sedes y horario de Google Maps e Instagram).
   Los 3 borradores leen de aquí: window.ABSURDA */
window.ABSURDA = {
  nombre: "Absurda Burger House",
  corto: "Absurda",
  lema: "Como Absurda, solo Absurda",
  whatsapp: "573217619176",
  telefono: "321 761 9176",
  instagram: "https://www.instagram.com/absurda.buga/",
  ig: "@absurda.buga",
  rating: { google: "5,0", resenas: 4 },
  sedes: [
    { id: "julia", nombre: "La Julia", dir: "Calle 5 Sur #13C-126, barrio La Julia", ciudad: "Guadalajara de Buga", mapa: "https://www.google.com/maps/search/?api=1&query=Absurda+Burger+House+Buga" },
    { id: "sport", nombre: "Guadalajara Sport Club", dir: "Calle 14 Sur con Carrera 12", ciudad: "Guadalajara de Buga", mapa: "https://www.google.com/maps/search/?api=1&query=Guadalajara+Sport+Club+Buga" },
    { id: "yumbo", nombre: "Yumbo", dir: "Sede Yumbo", ciudad: "Yumbo, Valle", mapa: null }
  ],
  /* horario de la sede La Julia según Google Maps (martes cerrado) */
  horario: [
    ["Lunes", "5:00 p. m. – 10:30 p. m."], ["Martes", "Cerrado"], ["Miércoles", "5:00 p. m. – 10:30 p. m."],
    ["Jueves", "5:00 p. m. – 10:30 p. m."], ["Viernes", "5:00 p. m. – 12:00 a. m."], ["Sábado", "5:00 p. m. – 11:30 p. m."],
    ["Domingo", "5:00 p. m. – 10:30 p. m."]
  ],
  /* [día de la semana 0=dom..6=sáb] -> [abre, cierra] en minutos */
  horas: { 0: [1020, 1350], 1: [1020, 1350], 2: null, 3: [1020, 1350], 4: [1020, 1350], 5: [1020, 1440], 6: [1020, 1410] },
  carta: [
    { id: "burgers", nombre: "Hamburguesas", nota: "Todas en pan artesanal y carne angus. Elige si la quieres con papas.", items: [
      { id: "la-absurda", nombre: "La Absurda", desc: "200 g de carne angus, queso americano, vegetales frescos, tocineta y salsa de la casa.", precios: [["Sin papas", 26000], ["Con papas", 28000]], img: "la-absurda", tag: "La de la casa" },
      { id: "ligera", nombre: "Ligera", desc: "100 g de carne angus, queso americano, tocineta, vegetales frescos y salsa de la casa.", precios: [["Sin papas", 19000], ["Con papas", 21000]], ilus: "3d-ligera" },
      { id: "fest", nombre: "Absurda Fest", desc: "200 g de carne angus, queso americano, vegetales frescos, cebolla crispy, tocineta y salsa de la casa.", precios: [["Sin papas", 28000], ["Con papas", 30000]], ilus: "3d-fest" },
      { id: "mixta", nombre: "Absurda Mixta", desc: "100 g de carne angus, 100 g de pulled pork, queso americano, vegetales frescos y salsa de la casa.", precios: [["Sin papas", 28000], ["Con papas", 30000]], ilus: "3d-mixta" },
      { id: "gemelas", nombre: "Las Gemelas", desc: "Dos burgers iguales: 100 g de carne angus, queso americano, tocineta, vegetales frescos y salsa de la casa.", precios: [["Sin papas", 33000], ["Con papas", 37000]], tag: "Para dos", ilus: "3d-gemelas" },
      { id: "mexicanisima", nombre: "Mexicanísima", desc: "200 g de carne angus, queso americano, tocineta, guacamole, pico de gallo, nachos, jalapeños y salsa de la casa.", precios: [["Sin papas", 29000], ["Con papas", 31000]], tag: "Picante", ilus: "3d-mexicanisima" },
      { id: "smash", nombre: "Absurda Smash", desc: "300 g de carne angus, triple queso americano, pepinillos encurtidos, vegetales frescos y salsa de la casa.", precios: [["Sin papas", 33000], ["Con papas", 35000]], img: "smash", tag: "La más grande" },
      { id: "crispy", nombre: "Absurda Crispy Chicken", desc: "Pechuga apanada, tocineta, queso americano, pepinillos encurtidos, vegetales frescos y salsa de la casa.", precios: [["Sin papas", 27000], ["Con papas", 29000]], img: "crispy" },
      { id: "keto", nombre: "Absurda Keto", desc: "Sin pan, envuelta en lechuga: 200 g de carne angus, tocineta, queso americano, cebolla, tomate y salsa de la casa.", precios: [["Sin papas", 27000]], tag: "Sin pan", ilus: "3d-keto" }
    ]},
    { id: "perros", nombre: "Perros", nota: "Pan perro y salchicha americana.", items: [
      { id: "perro-sencillo", nombre: "Perro Sencillo", desc: "Queso mozzarella, cebolla picada, ripio de papa, cebolla crispy y salsa de la casa.", precios: [["Sin papas", 21500], ["Con papas", 23500]], ref: "ref-perro-sencillo" },
      { id: "perro-callejero", nombre: "Perro Callejero", desc: "Carne angus, queso mozzarella, tocineta, ripio de papa, cebolla picada y salsa de la casa.", precios: [["Sin papas", 27000], ["Con papas", 29000]], ref: "ref-perro-callejero" },
      { id: "perro-absurdo", nombre: "Perro Absurdo", desc: "Pulled pork, queso mozzarella, ripio de papa, pico de gallo y salsa de la casa.", precios: [["Sin papas", 29500], ["Con papas", 31500]], tag: "El favorito", ref: "ref-perro-absurdo" },
      { id: "perro-mexicanisimo", nombre: "Perro Mexicanísimo", desc: "Tocineta, guacamole, pico de gallo, totopos y salsa de la casa.", precios: [["Sin papas", 25000], ["Con papas", 27000]], img: "perro" }
    ]},
    { id: "salchipapas", nombre: "Salchipapas", nota: "Para compartir (o no).", items: [
      { id: "salchiabsurda", nombre: "Salchiabsurda", desc: "Papa francesa, salchicha ranchera, pulled pork, mozzarella fundido, pico de gallo y salsa de la casa.", precios: [["Porción", 40000]], tag: "Para compartir", ref: "ref-salchiabsurda" },
      { id: "choripapa", nombre: "Choripapa", desc: "Papa francesa, chorizo de pollo, carne angus, guacamole, cebolla crispy, salsa de cheddar y salsa de la casa.", precios: [["Porción", 31000]] },
      { id: "costipapa", nombre: "Costipapa", desc: "Costilla San Luis ahumada en salsa BBQ con papas a la francesa y salsa de la casa.", precios: [["Porción", 33000]], img: "costipapa" },
      { id: "salchiligera", nombre: "Salchiligera", desc: "Papa francesa artesanal, salchicha ranchera, tocineta ahumada, queso cheddar y salsa de la casa.", precios: [["Porción", 18000]] }
    ]}
  ]
};
