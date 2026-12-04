/* data.js – Kotten och minnesraden. Allt innehåll på ett ställe.
   Nivå 1: tre saker. Nivå 2: fyra saker. Nivå 3: fem saker och två lockbeten i lådan. */
window.KM = {
  typer: ['ekollon', 'lingon', 'blabar', 'svamp', 'lov', 'kotte', 'blomma', 'sten'],

  nivaer: [
    { nr: 1, antal: 3, intervall: 620, hall: 1000, extra: 0,
      intro: 'Nivå ett. Tre saker. Titta noga.' },
    { nr: 2, antal: 4, intervall: 520, hall: 800, extra: 0,
      intro: 'Nivå två. Fyra saker. Titta noga.' },
    { nr: 3, antal: 5, intervall: 430, hall: 600, extra: 2,
      intro: 'Nivå tre. Fem saker. Titta riktigt noga.' }
  ],

  /* 15 rundor, fem per nivå. Alla saker i en rad är olika, så ordningen
     är den enda lösningen. */
  rundor: [
    { niva: 1, rad: ['ekollon', 'lingon', 'svamp'] },
    { niva: 1, rad: ['lov', 'kotte', 'blomma'] },
    { niva: 1, rad: ['blabar', 'svamp', 'ekollon'] },
    { niva: 1, rad: ['sten', 'lingon', 'lov'] },
    { niva: 1, rad: ['kotte', 'blomma', 'blabar'] },

    { niva: 2, rad: ['ekollon', 'svamp', 'lov', 'lingon'] },
    { niva: 2, rad: ['kotte', 'sten', 'blomma', 'svamp'] },
    { niva: 2, rad: ['blabar', 'ekollon', 'kotte', 'lov'] },
    { niva: 2, rad: ['lingon', 'blomma', 'sten', 'ekollon'] },
    { niva: 2, rad: ['svamp', 'blabar', 'lov', 'kotte'] },

    { niva: 3, rad: ['ekollon', 'lingon', 'svamp', 'lov', 'kotte'] },
    { niva: 3, rad: ['blomma', 'sten', 'blabar', 'ekollon', 'svamp'] },
    { niva: 3, rad: ['kotte', 'lov', 'lingon', 'blomma', 'sten'] },
    { niva: 3, rad: ['svamp', 'ekollon', 'blabar', 'kotte', 'lov'] },
    { niva: 3, rad: ['sten', 'blomma', 'ekollon', 'lingon', 'blabar'] }
  ],

  fraser: {
    start: 'Kotten och minnesraden. Titta på raden. När den försvinner trycker du på samma saker i samma ordning.',
    titta: 'Titta noga.',
    dinTur: 'Nu är det din tur.',
    ratt: 'Rätt! Precis samma ordning.',
    nästan: 'Nästan. Titta igen.',
    klar1: 'Nivå ett är klar!',
    klar2: 'Nivå två är klar!',
    klar3: 'Nivå tre är klar!',
    slut: 'Alla nivåer är klara! Du kommer ihåg hela raden.',
    ordning: 'Första, andra, tredje. Ordningen spelar roll.'
  }
};
