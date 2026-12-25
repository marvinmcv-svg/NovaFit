/* Nova Fit: verified facts only.
   Sources (scraped Dec 2026): Instagram bios of @novafit.premium, @novafitpremiumsantosdumont,
   @novafit_moscu, @novafit.plan3k; official flyers posted by @novafit.premium (Oct 2026 welcome carousel:
   hours, disciplines, class schedule, plans & prices; Aug 2026 "Nos mudamos" carousel: branch names,
   new building). Facebook page "NovaFit Premium - Gimnasio" (email). See SOURCES.md. */
window.NF = {
  tagline: 'La cadena de gimnasios más grande en la zona sur de Santa Cruz, con siete sucursales diseñadas para entrenar con clase y donde te quede mejor.',
  email: 'novafitcentral@gmail.com',
  mainWa: '59177880898',

  branches: [
    {
      id: 'doble-via', name: 'Premium Doble Vía', tier: 'Premium',
      addr: '3er anillo interno, Doble Vía La Guardia, frente a Plaza Oruro',
      hours: [[1,5,'05:00','23:00'],[6,6,'08:00','16:00'],[0,0,'09:00','14:00']],
      holidays: 'Domingos y feriados 09:00 a 14:00',
      wa: '59177880898', ig: 'novafit.premium',
      maps: 'https://maps.app.goo.gl/qmKdtuD7yHkPbszc8', img: 'building-old.jpg'
    },
    {
      id: 'santos-dumont', name: 'Premium Santos Dumont', tier: 'Premium',
      addr: 'Av. Santos Dumont, entre 6to y 7mo anillo',
      hours: [[1,5,'05:00','23:00'],[6,6,'08:00','16:00'],[0,0,'09:00','14:00']],
      holidays: 'Domingos y feriados 09:00 a 14:00',
      wa: '59175632354', ig: 'novafitpremiumsantosdumont',
      maps: 'https://maps.app.goo.gl/jVTX2SULvVYPg9Dt6', img: 'branch-santos-dumont.jpg'
    },
    {
      id: 'moscu', name: 'Moscú', tier: 'Sucursal',
      addr: 'Av. Moscú, calle Rosario, 8vo anillo',
      hours: [[1,5,'05:00','23:00'],[6,6,'09:00','17:00']],
      holidays: 'Domingos y feriados: cerrado',
      wa: '59176750319', ig: 'novafit_moscu',
      maps: 'https://maps.app.goo.gl/RAZTLLVpcDyXUhx57', img: 'branch-moscu.jpg'
    },
    {
      id: 'plan-3000', name: 'Plan 3000', tier: 'Sucursal',
      addr: 'Avenida Paurito, entre la curva y el Hipermaxi',
      hours: [[1,5,'05:00','23:00'],[6,6,'07:00','15:00']],
      holidays: 'Domingos: consultá por WhatsApp',
      wa: '59169087657', ig: 'novafit.plan3k',
      maps: 'https://maps.app.goo.gl/5LqJ5Lo4mnSM8SpK8', img: 'branch-plan-3000.jpg'
    },
    { id: 'express-sd', name: 'Express Santos Dumont', tier: 'Express', img: 'branch-express-sd.jpg' },
    { id: 'express-asp', name: 'Express Alto San Pedro', tier: 'Express', img: 'branch-express-asp.jpg' }
  ],

  newSite: {
    name: 'Nueva Premium Doble Vía',
    addr: 'Doble Vía La Guardia, entre 5to y 6to anillo, a media cuadra del nuevo Mall Ventura Sur',
    img: 'building-new.jpg'
  },

  disciplines: [
    { n: 'CrossFit', d: 'Circuitos de alta intensidad con barra, kettlebell y peso corporal.', img: 'athlete-pullup.jpg' },
    { n: 'Funcional', d: 'Fuerza, movilidad y resistencia para el movimiento de todos los días.', img: 'athlete-cable.jpg' },
    { n: 'Zumba', d: 'Cardio al ritmo de la música, en turnos de mañana, tarde y noche.', img: 'coach-pink.jpg' },
    { n: 'Bailoterapia', d: 'Baile para soltar el estrés y quemar calorías sin darte cuenta.', img: 'coach-white.jpg' },
    { n: 'Calistenia', d: 'Dominá tu propio peso: dominadas, fondos, control y técnica.', img: 'gym-floor.jpg' },
    { n: 'Kick boxing / Boxeo', d: 'Golpeo, desplazamiento y acondicionamiento de contacto.', img: 'coach-grey.jpg' },
    { n: 'Aeróbicos', d: 'La clase clásica para mover el cuerpo y subir pulsaciones.', img: 'interior.jpg' }
  ],

  /* Premium Doble Vía class schedule (official flyer, Oct 2026) */
  schedule: {
    'Mañana': [['Funcional','05:30','06:30'],['CrossFit','06:30','07:30'],['Zumba','08:30','09:30'],['CrossFit','09:00','10:00'],['Aeróbicos','09:30','10:30'],['Funcional','10:00','11:00']],
    'Tarde': [['Kick boxing / Boxeo','16:00','17:00'],['Zumba','16:00','17:00'],['Zumba','17:00','18:00'],['Calistenia','17:00','18:00'],['CrossFit','18:00','19:00']],
    'Noche': [['Bailoterapia','19:00','20:00'],['Calistenia','19:00','20:00'],['Zumba','20:00','21:00'],['CrossFit','20:00','21:00'],['CrossFit','21:00','22:00']]
  },

  /* Prices: Premium Doble Vía flyer (Oct 2026). Each branch may differ. */
  plans: {
    solo: [
      { n: 'Diario', p: 50, inc: '1 ingreso al día' },
      { n: 'Semanal', p: 120, inc: 'Aparatos, cardio y una disciplina' },
      { n: 'Quincenal', p: 180, inc: 'Aparatos, cardio y una disciplina' },
      { n: 'Mensual', p: 290, inc: 'Aparatos, cardio y una disciplina', hot: true },
      { n: 'Trimestral', p: 750, inc: 'Aparatos, cardio y una disciplina' },
      { n: 'Semestral', p: 1200, inc: 'Aparatos, cardio y una disciplina' },
      { n: 'Anual', p: 2200, inc: 'Aparatos, cardio y una disciplina' }
    ],
    group: [
      { n: 'Plan Mejor Amigo', p: 265, inc: 'Por persona, inscribiéndose 2 personas. Aparatos, cardio y una disciplina' },
      { n: 'Plan Amigos del Gym', p: 230, inc: 'Por persona, inscribiéndose 3 personas. Aparatos, cardio y una disciplina' }
    ],
    meganova: { n: 'Plan Meganova', p: 350, inc: 'Aparatos, cardio, una disciplina y acceso a todas las sucursales NovaFit' }
  },

  moments: [
    { t: 'Cena navideña NovaFit', d: 'Todas las sucursales juntas: competencias, cena y música.', date: 'Dic 2026' },
    { t: 'Zumba Benéfica', d: 'Clase abierta para todos en Premium Doble Vía.', date: '22 dic 2026' },
    { t: 'Clases vacacionales', d: 'Boxeo en Doble Vía y MMA en Santos Dumont para las vacaciones.', date: 'Dic 2026' },
    { t: 'Expo Fitness Bolivia 2026', d: 'Entradas disponibles en las sucursales NovaFit. Fexpocruz, Pabellón Brasil.', date: '21–22 nov 2026' }
  ]
};
