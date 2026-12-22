/* Kovalent - levels. MIT license.
 *
 * map:       '#' is a wall, '.' is floor
 * atoms:     element, column, row - position in the finished molecule
 * bonds:     bonds between atoms by index: - single, = double, # triple
 * start:     column, row on the board for each atom, in the same order as atoms
 * solution:  column, row of the atom to push and direction (U up, R right, D down, L left)
 */
const LEVELS = [
  {
    id: 'voda', formula: 'H2O',
    name: { en: "Water", sr: "Voda" },
    fact: {
      en: "Ice floats because water becomes less dense when it freezes.",
      sr: "Led pluta jer je voda ređa kad se zamrzne nego kad je tečna."
    },
    atoms: 'H0,1 O1,0 H2,1',
    bonds: '0-1 1-2',
    map: [
      '########',
      '###..###',
      '#.#..#.#',
      '#......#',
      '#......#',
      '#.#..#.#',
      '###..###',
      '########'
    ],
    start: '4,3 2,3 4,5',
    solution: '2,3D 4,3L 1,3D 4,5L'
  },
  {
    id: 'co2', formula: 'CO2',
    name: { en: "Carbon dioxide", sr: "Ugljen-dioksid" },
    fact: {
      en: "The bubbles in sparkling water. Frozen, it becomes dry ice, which turns straight into gas without melting.",
      sr: "Mehurići u kiseloj vodi. Kad se zamrzne, postaje suvi led i ne topi se, već odmah isparava."
    },
    atoms: 'O0,0 C1,0 O2,0',
    bonds: '0=1 1=2',
    map: [
      '########',
      '#..##..#',
      '#..##..#',
      '#..##..#',
      '#.####.#',
      '#..##..#',
      '#......#',
      '########'
    ],
    start: '2,5 1,3 5,5',
    solution: '1,3D 5,5D 1,6R 2,5D 2,6R'
  },
  {
    id: 'hcn', formula: 'HCN',
    name: { en: "Hydrogen cyanide", sr: "Cijanovodonik" },
    fact: {
      en: "It smells of bitter almonds, but many people cannot smell it at all.",
      sr: "Miriše na gorki badem, ali taj miris mnogi ljudi uopšte ne osećaju."
    },
    atoms: 'H0,0 C1,0 N2,0',
    bonds: '0-1 1#2',
    map: [
      '#########',
      '#..###..#',
      '#.......#',
      '#.#...#.#',
      '###...###',
      '#.#...#.#',
      '#.......#',
      '#..###..#',
      '#########'
    ],
    start: '6,7 4,5 5,5',
    solution: '6,7U 6,6L 4,5D 1,6R 5,5D'
  },
  {
    id: 'so2', formula: 'SO2',
    name: { en: "Sulfur dioxide", sr: "Sumpor-dioksid" },
    fact: {
      en: "Winemakers add it to keep wine fresh. It is also the sharp smell of a struck match.",
      sr: "Vinari ga dodaju da vino ostane sveže. Oseti se i kad kresneš šibicu."
    },
    atoms: 'O0,1 S1,0 O2,1',
    bonds: '0=1 1=2',
    map: [
      '#########',
      '###.#.###',
      '##..#...#',
      '#.......#',
      '#..#.#..#',
      '#.......#',
      '#...#..##',
      '###.#.###',
      '#########'
    ],
    start: '2,4 4,4 6,5',
    solution: '2,4D 2,6R 4,4D 6,5D 6,6L'
  },
  {
    id: 'hocl', formula: 'HClO',
    name: { en: "Hypochlorous acid", sr: "Hipohlorasta kiselina" },
    fact: {
      en: "It keeps swimming pools clean. Your white blood cells make it too, to kill germs.",
      sr: "Čisti vodu u bazenima. Prave je i tvoja bela krvna zrnca, da ubiju bakterije."
    },
    atoms: 'H0,1 O1,0 Cl2,1',
    bonds: '0-1 1-2',
    map: [
      '#########',
      '#..###..#',
      '#.#.#.#.#',
      '#.#...#.#',
      '#.......#',
      '#.......#',
      '#.#...#.#',
      '#.#.#.#.#',
      '#..###..#',
      '#########'
    ],
    start: '4,4 6,1 7,3',
    solution: '4,4U 4,3R 5,3U 6,1R 7,3U 7,1L'
  },
  {
    id: 'amonijak', formula: 'NH3',
    name: { en: "Ammonia", sr: "Amonijak" },
    fact: {
      en: "The basis of synthetic fertilizer. Without it, harvests would be far smaller.",
      sr: "Osnova za veštačko đubrivo, bez kog bi žetve bile mnogo manje."
    },
    atoms: 'H0,0 N1,0 H2,0 H1,1',
    bonds: '0-1 1-2 1-3',
    map: [
      '########',
      '#####..#',
      '#......#',
      '#..#...#',
      '#......#',
      '#...#..#',
      '#......#',
      '#..#####',
      '########'
    ],
    start: '5,5 3,5 5,3 2,5',
    solution: '5,5U 5,4L 3,5U 1,4R 5,3L 4,3D 2,5R'
  },
  {
    id: 'metan', formula: 'CH4',
    name: { en: "Methane", sr: "Metan" },
    fact: {
      en: "The main component of natural gas. Saturn's moon Titan has lakes of it.",
      sr: "Glavni sastojak zemnog gasa. Na Saturnovom mesecu Titanu od njega postoje jezera."
    },
    atoms: 'H1,0 H0,1 C1,1 H2,1 H1,2',
    bonds: '0-2 1-2 2-3 2-4',
    map: [
      '#########',
      '#...#...#',
      '#.......#',
      '#.......#',
      '#.#.#...#',
      '#...#.#.#',
      '#.......#',
      '#.......#',
      '#...#...#',
      '#########'
    ],
    start: '6,2 2,2 4,3 6,4 5,5',
    solution: '4,3U 4,2R 2,2R 5,5U 6,2U 6,4U 6,1L'
  },
  {
    id: 'formaldehid', formula: 'CH2O',
    name: { en: "Formaldehyde", sr: "Formaldehid" },
    fact: {
      en: "One of the first organic molecules discovered in interstellar space.",
      sr: "Jedan od prvih organskih molekula pronađenih u međuzvezdanom prostoru."
    },
    atoms: 'O1,0 C1,1 H0,2 H2,2',
    bonds: '0=1 1-2 1-3',
    map: [
      '#########',
      '##..##..#',
      '##..##..#',
      '###.....#',
      '#..#....#',
      '##.....##',
      '#....#..#',
      '#.....###',
      '#..##..##',
      '#..##..##',
      '#########'
    ],
    start: '5,4 3,6 2,8 2,7',
    solution: '5,4L 3,6R 4,4D 2,8L 1,8U 1,6R 2,7R 3,6D'
  },
  {
    id: 'freon', formula: 'CCl2F2',
    name: { en: "Freon-12", sr: "Freon-12" },
    fact: {
      en: "It was once in almost every fridge, then banned because it was destroying the ozone layer.",
      sr: "Nekad je bio u skoro svakom frižideru, a onda zabranjen jer je uništavao ozonski omotač."
    },
    atoms: 'F1,0 Cl0,1 C1,1 Cl2,1 F1,2',
    bonds: '0-2 1-2 2-3 2-4',
    map: [
      '##########',
      '#......###',
      '#....#...#',
      '#..#.#..##',
      '##.......#',
      '#.......##',
      '##..#.#..#',
      '#...#....#',
      '###......#',
      '##########'
    ],
    start: '6,3 5,7 6,7 8,7 6,8',
    solution: '6,8R 6,7D 8,8L 6,8U 6,7R 6,3R 7,3D 5,7R'
  },
  {
    id: 'peroksid', formula: 'H2O2',
    name: { en: "Hydrogen peroxide", sr: "Vodonik-peroksid" },
    fact: {
      en: "A common household disinfectant: water with one extra oxygen atom.",
      sr: "U apoteci ga kupuješ kao hidrogen: voda sa jednim atomom kiseonika viška."
    },
    atoms: 'H0,0 O1,1 O2,1 H3,2',
    bonds: '0-1 1-2 2-3',
    map: [
      '##########',
      '#..###...#',
      '##.##....#',
      '#..##....#',
      '#........#',
      '#........#',
      '#....##..#',
      '#....##.##',
      '#...###..#',
      '##########'
    ],
    start: '2,7 6,3 8,3 7,5',
    solution: '2,7R 4,7U 6,3L 5,3D 7,5R 8,5D 8,3D 8,5L 8,6L'
  },
  {
    id: 'acetilen', formula: 'C2H2',
    name: { en: "Acetylene", sr: "Acetilen" },
    fact: {
      en: "Burned with oxygen it reaches over 3000 °C, hot enough to weld steel.",
      sr: "Sa kiseonikom gori na preko 3000 stepeni, pa se njime zavaruje čelik."
    },
    atoms: 'H0,0 C1,0 C2,0 H3,0',
    bonds: '0-1 1#2 2-3',
    map: [
      '##########',
      '###....###',
      '#...##...#',
      '#........#',
      '#..#..#..#',
      '#..#..#..#',
      '#........#',
      '#...##...#',
      '###....###',
      '##########'
    ],
    start: '1,5 2,3 7,3 7,6',
    solution: '1,5U 1,2R 2,3R 3,2D 6,3L 7,3L 7,6U 7,2L 6,2D'
  },
  {
    id: 'ugljena', formula: 'H2CO3',
    name: { en: "Carbonic acid", sr: "Ugljena kiselina" },
    fact: {
      en: "It forms when carbon dioxide dissolves in water, and gives sparkling water its slight tang.",
      sr: "Nastaje kad se ugljen-dioksid rastvori u vodi. Od nje kisela voda blago pecka."
    },
    atoms: 'O2,0 C2,1 O1,2 O3,2 H0,2 H4,2',
    bonds: '0=1 1-2 1-3 2-4 3-5',
    map: [
      '#########',
      '##.....##',
      '##.....##',
      '#.......#',
      '#.#...#.#',
      '#.#...#.#',
      '#.##.##.#',
      '#..#.#..#',
      '#.......#',
      '#.......#',
      '#########'
    ],
    start: '4,6 6,8 2,8 5,9 4,8 7,8',
    solution: '4,6D 2,8R 7,8D 7,9L 4,8D 4,9L 6,8L 3,8D 1,9R'
  },
  {
    id: 'hloroform', formula: 'CHCl3',
    name: { en: "Chloroform", sr: "Hloroform" },
    fact: {
      en: "Used as an anesthetic in the 19th century, until safer ones were found.",
      sr: "U 19. veku se koristio kao anestetik, dok nisu nađena bezbednija sredstva."
    },
    atoms: 'H1,0 Cl0,1 C1,1 Cl2,1 Cl1,2',
    bonds: '0-2 1-2 2-3 2-4',
    map: [
      '##########',
      '###.##...#',
      '###......#',
      '#.#....#.#',
      '#.##.....#',
      '#........#',
      '#.....##.#',
      '#.#....#.#',
      '#......###',
      '#...##.###',
      '##########'
    ],
    start: '5,4 4,3 4,7 2,5 2,9',
    solution: '4,7L 2,5D 2,6R 2,9R 5,6D 5,4D 4,3D 4,8L 3,7D 5,8L 5,7L 1,8R'
  },
  {
    id: 'metanol', formula: 'CH4O',
    name: { en: "Methanol", sr: "Metanol" },
    fact: {
      en: "The simplest alcohol. It is poisonous, which is why home distilling is risky.",
      sr: "Najjednostavniji alkohol. Otrovan je i zato rakija mora pažljivo da se peče."
    },
    atoms: 'H1,0 H0,1 C1,1 H1,2 O2,1 H3,1',
    bonds: '0-2 1-2 2-3 2-4 4-5',
    map: [
      '###########',
      '##...#.##.#',
      '#....#....#',
      '#........##',
      '#.........#',
      '#...#.#...#',
      '#.........#',
      '##........#',
      '#....#....#',
      '#.##.#...##',
      '###########'
    ],
    start: '6,7 2,7 4,7 2,5 5,5 7,8',
    solution: '2,7R 2,5R 7,8L 3,5D 6,7U 6,8U 6,6L 3,6U 3,1L 2,1D 2,8R 5,5D'
  },
  {
    id: 'hidrazin', formula: 'N2H4',
    name: { en: "Hydrazine", sr: "Hidrazin" },
    fact: {
      en: "A rocket fuel: small thrusters that steer satellites and space probes run on it.",
      sr: "Raketno gorivo: mali motori na njega okreću satelite i svemirske sonde."
    },
    atoms: 'H0,0 H0,2 N1,1 N2,1 H3,0 H3,2',
    bonds: '0-2 1-2 2-3 3-4 3-5',
    map: [
      '#########',
      '###...###',
      '###...###',
      '#.......#',
      '###...###',
      '##.....##',
      '#.......#',
      '#..###..#',
      '#.......#',
      '#.......#',
      '#########'
    ],
    start: '4,2 3,5 5,5 4,4 2,3 6,7',
    solution: '5,5U 4,4R 2,3R 5,1D 7,3L 6,7U 5,3U 5,1L 3,1D 4,2L 3,2D 3,4R'
  },
  {
    id: 'mravlja', formula: 'CH2O2',
    name: { en: "Formic acid", sr: "Mravlja kiselina" },
    fact: {
      en: "First obtained by distilling ants. Its name comes from formica, Latin for ant.",
      sr: "Prvi put je dobijena destilacijom mrava, otuda i ime."
    },
    atoms: 'O1,0 H0,1 C1,1 O2,1 H3,1',
    bonds: '0=2 1-2 2-3 3-4',
    map: [
      '#########',
      '#....#..#',
      '#.......#',
      '#...#.###',
      '##..#..##',
      '###.#...#',
      '#.......#',
      '#..#....#',
      '#########'
    ],
    start: '6,6 5,2 7,5 2,2 2,6',
    solution: '6,6R 5,2D 7,5L 7,6U 2,6R 2,2D 2,4R 3,4D 3,6R 5,5D 5,7L 4,7U 7,5L'
  },
  {
    id: 'etilen', formula: 'C2H4',
    name: { en: "Ethylene", sr: "Etilen" },
    fact: {
      en: "A plant hormone: a ripe banana gives it off and speeds up the ripening of fruit nearby.",
      sr: "Biljni hormon: zrela banana ga ispušta i ubrzava zrenje voća oko sebe."
    },
    atoms: 'H0,0 H0,2 C1,1 C2,1 H3,0 H3,2',
    bonds: '0-2 1-2 2=3 3-4 3-5',
    map: [
      '###########',
      '#.##...##.#',
      '#.........#',
      '#.#.....#.#',
      '#.#.....#.#',
      '#.........#',
      '#.........#',
      '#.#.....#.#',
      '#.#.....#.#',
      '#.........#',
      '#.##...##.#',
      '###########'
    ],
    start: '4,3 5,8 6,7 6,2 5,6 8,5',
    solution: '5,6R 9,6U 8,5R 6,7R 5,8D 5,10R 4,3U 6,10U 6,2R 9,5U 7,7U 9,2L 4,1R'
  },
  {
    id: 'sumporna', formula: 'H2SO4',
    name: { en: "Sulfuric acid", sr: "Sumporna kiselina" },
    fact: {
      en: "Found in every lead-acid car battery. The clouds of Venus are made of it.",
      sr: "Nalazi se u svakom olovnom akumulatoru. Oblaci na Veneri su od nje."
    },
    atoms: 'H0,1 O1,1 S2,1 O2,0 O2,2 O3,1 H4,1',
    bonds: '0-1 1-2 2=3 2=4 2-5 5-6',
    map: [
      '###########',
      '#.........#',
      '#.........#',
      '#.........#',
      '#...###...#',
      '#...###...#',
      '#.........#',
      '#.........#',
      '#.........#',
      '###########'
    ],
    start: '2,6 2,2 8,3 4,2 4,7 2,4 7,2',
    solution: '2,4U 8,3L 4,7U 7,2L 4,6L 4,2L 2,2L 2,6L 1,6U 3,2U 1,2R 5,2D 4,2D 3,1D 3,6U'
  },
  {
    id: 'acetaldehid', formula: 'C2H4O',
    name: { en: "Acetaldehyde", sr: "Acetaldehid" },
    fact: {
      en: "Your body makes it while breaking down alcohol. It is partly to blame for hangovers.",
      sr: "Nastaje kad telo razgrađuje alkohol i delom je zaslužan za mamurluk."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 O3,0 H3,2',
    bonds: '0-3 1-3 2-3 3-4 4=5 4-6',
    map: [
      '##########',
      '##......##',
      '#..####..#',
      '#........#',
      '#........#',
      '#........#',
      '###....###',
      '#.#....#.#',
      '#........#',
      '#........#',
      '##########'
    ],
    start: '4,7 3,4 6,5 6,9 6,6 1,8 6,8',
    solution: '6,6L 3,6D 6,9L 6,8D 1,8R 3,4D 4,9U 6,9R 8,8U 3,9R 6,5D 7,9U 4,8R 4,7R 3,8R'
  },
  {
    id: 'metilamin', formula: 'CH5N',
    name: { en: "Methylamine", sr: "Metilamin" },
    fact: {
      en: "It smells of fish. Closely related compounds give fish its smell.",
      sr: "Miriše na ribu. Slična jedinjenja daju ribi njen miris."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 N2,1 H3,0 H3,2',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6',
    map: [
      '##########',
      '#.....#.##',
      '#.....#.##',
      '#........#',
      '#...####.#',
      '#........#',
      '#........#',
      '#.####...#',
      '#........#',
      '##.#.....#',
      '##.#.....#',
      '##########'
    ],
    start: '2,4 2,2 3,8 4,6 7,6 8,4 6,8',
    solution: '4,6L 2,4D 2,6R 6,6U 1,6R 2,2D 2,6R 6,8R 7,6R 8,4D 3,8R 8,8U 8,6L 7,8U 7,7L'
  },
  {
    id: 'oksalna', formula: 'C2H2O4',
    name: { en: "Oxalic acid", sr: "Oksalna kiselina" },
    fact: {
      en: "Found in spinach and rhubarb. It is why your teeth feel rough after eating spinach.",
      sr: "Ima je u spanaću i rabarbari. Od nje su zubi hrapavi posle spanaća."
    },
    atoms: 'H0,1 O1,1 C2,1 O2,0 C3,1 O3,2 O4,1 H5,1',
    bonds: '0-1 1-2 2=3 2-4 4=5 4-6 6-7',
    map: [
      '##########',
      '###....###',
      '###....###',
      '#.#....#.#',
      '#........#',
      '#........#',
      '#........#',
      '#........#',
      '#.#....#.#',
      '###....###',
      '###....###',
      '##########'
    ],
    start: '2,6 7,5 5,5 5,3 5,9 5,7 5,8 7,7',
    solution: '2,6D 5,7U 5,8U 5,7L 5,6D 5,5D 5,3D 5,9R 3,7R 2,7R 6,9U 5,8R 6,1D 7,7R 7,5D'
  },
  {
    id: 'sircetna', formula: 'C2H4O2',
    name: { en: "Acetic acid", sr: "Sirćetna kiselina" },
    fact: {
      en: "Dilute it with water and you have the vinegar on your salad.",
      sr: "Sirće za salatu je ova kiselina razblažena vodom."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 O2,0 O3,1 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4=5 4-6 6-7',
    map: [
      '###########',
      '#...###...#',
      '#.........#',
      '#..#...#..#',
      '#..#...#..#',
      '#...###...#',
      '#.........#',
      '#...###...#',
      '#..#...#..#',
      '#..#...#..#',
      '#.........#',
      '#...###...#',
      '###########'
    ],
    start: '2,4 5,3 2,7 2,10 4,6 2,2 6,6 8,6',
    solution: '2,4D 5,3U 4,6L 2,2D 6,6L 5,2L 1,2D 2,10L 8,6L 2,5L 1,10U 2,6U 1,6R 1,11U 1,5R 2,1D'
  },
  {
    id: 'urea', formula: 'CH4N2O',
    name: { en: "Urea", sr: "Urea" },
    fact: {
      en: "The first organic compound made from inorganic ones, in 1828.",
      sr: "Prvo organsko jedinjenje dobijeno iz neorganskih, 1828. godine."
    },
    atoms: 'O2,0 C2,1 N1,2 N3,2 H0,2 H1,3 H4,2 H3,3',
    bonds: '0=1 1-2 1-3 2-4 2-5 3-6 3-7',
    map: [
      '###########',
      '#.....#..##',
      '#.........#',
      '#.#..#....#',
      '#.#..#....#',
      '#.........#',
      '#....#..#.#',
      '#....#..#.#',
      '#.........#',
      '##..#.....#',
      '###########'
    ],
    start: '3,6 3,8 4,5 6,8 3,3 1,3 7,2 7,5',
    solution: '3,8U 4,5D 7,5D 3,7R 7,2D 1,3D 6,8L 3,3U 1,8R 7,8L 3,1L 1,1D 1,8R 3,8D 4,8L 3,6R 7,9L'
  },
  {
    id: 'etan', formula: 'C2H6',
    name: { en: "Ethane", sr: "Etan" },
    fact: {
      en: "The second most abundant component of natural gas, right after methane.",
      sr: "Drugi po količini sastojak zemnog gasa, odmah posle metana."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 H2,2 H3,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 4-7',
    map: [
      '############',
      '#..##..##..#',
      '#.#......#.#',
      '#.#......#.#',
      '#....##....#',
      '#..........#',
      '#..........#',
      '#....##....#',
      '#.#......#.#',
      '#.#......#.#',
      '#..##..##..#',
      '############'
    ],
    start: '4,6 2,6 8,6 4,3 6,9 7,8 4,8 7,5',
    solution: '4,8U 4,3D 4,6L 7,5L 3,6U 8,6L 7,8U 7,2L 3,2D 4,5D 3,6D 5,5D 6,9U 6,8L 3,8U 3,9U 4,2D'
  },
  {
    id: 'fosforna', formula: 'H3PO4',
    name: { en: "Phosphoric acid", sr: "Fosforna kiselina" },
    fact: {
      en: "It gives cola its tang, and it is also used to remove rust.",
      sr: "Daje koli kiselkast ukus, a koristi se i za skidanje rđe."
    },
    atoms: 'H0,1 O1,1 P2,1 O2,0 O2,2 H2,3 O3,1 H4,1',
    bonds: '0-1 1-2 2=3 2-4 4-5 2-6 6-7',
    map: [
      '###########',
      '##......###',
      '#.......###',
      '#.......#.#',
      '#...#.##..#',
      '#......#..#',
      '#..#......#',
      '#..##.#...#',
      '#.#.......#',
      '###.......#',
      '###......##',
      '###########'
    ],
    start: '2,4 1,2 3,2 1,3 2,6 5,6 6,2 6,3',
    solution: '1,3R 5,6U 6,3R 5,3U 2,6L 3,2R 1,6U 7,3U 1,3R 7,1D 2,4U 2,1R 4,1D 7,3L 4,3L 1,2R 1,3U 1,2R'
  },
  {
    id: 'dms', formula: 'C2H6S',
    name: { en: "Dimethyl sulfide", sr: "Dimetil-sulfid" },
    fact: {
      en: "Part of the smell of the sea. It comes from plankton, and seabirds follow it to find food.",
      sr: "Deo mirisa mora. Potiče od planktona, a morske ptice po njemu nalaze hranu."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 S2,1 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 5-6 5-7 5-8',
    map: [
      '###########',
      '##...#...##',
      '#.........#',
      '#.........#',
      '#...#.#...#',
      '#...#.#...#',
      '#..#...#..#',
      '#.........#',
      '#.........#',
      '##.......##',
      '###########'
    ],
    start: '5,3 2,5 5,8 8,5 8,7 3,8 5,6 7,8 7,2',
    solution: '5,6D 5,7R 7,8D 8,7R 9,7D 9,8L 5,8D 8,5R 9,5D 3,8R 2,5L 1,5D 1,8R 5,3D 9,8L 7,2R 9,2D 9,8L'
  },
  {
    id: 'etar', formula: 'C2H6O',
    name: { en: "Dimethyl ether", sr: "Dimetil-etar" },
    fact: {
      en: "Same formula as ethanol, but arranged differently, so it is a gas at room temperature.",
      sr: "Ista formula kao etanol, ali drugačiji raspored, pa je na sobnoj temperaturi gas."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 O2,1 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 5-6 5-7 5-8',
    map: [
      '############',
      '#..........#',
      '#.##....##.#',
      '#..#....#..#',
      '#..........#',
      '####....####',
      '#..........#',
      '##........##',
      '#..........#',
      '#..........#',
      '############'
    ],
    start: '4,2 6,4 3,7 3,4 6,6 8,7 6,2 5,7 6,8',
    solution: '3,4R 6,4D 5,4D 6,5L 4,2R 5,2D 6,2D 3,7R 4,5D 8,7R 6,8U 6,5R 6,7R 9,7U 5,7D 4,7R 9,6L 5,9U 8,7U'
  },
  {
    id: 'propilen', formula: 'C3H6',
    name: { en: "Propylene", sr: "Propilen" },
    fact: {
      en: "It is turned into the plastic used for food containers, ropes and car parts.",
      sr: "Od njega se pravi plastika za posude za hranu, užad i delove automobila."
    },
    atoms: 'H0,0 H0,2 C1,1 C2,1 H2,0 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-2 1-2 2=3 3-4 3-5 5-6 5-7 5-8',
    map: [
      '##########',
      '#........#',
      '#.....##.#',
      '#.....#..#',
      '#..#..#.##',
      '##.#..#..#',
      '#..#.....#',
      '#.##.....#',
      '#........#',
      '##########'
    ],
    start: '4,3 5,2 4,7 5,4 7,4 8,8 5,7 8,6 6,7',
    solution: '8,6U 8,5L 8,8U 6,7R 7,5D 8,5L 7,5D 5,7R 4,3D 6,7U 4,7R 7,4D 5,4D 5,2D 5,8R 5,7L 6,7L 6,8U 4,7D'
  },
  {
    id: 'etanol', formula: 'C2H6O',
    name: { en: "Ethanol", sr: "Etanol" },
    fact: {
      en: "The alcohol in wine, beer and spirits. Yeast makes it from sugar.",
      sr: "Alkohol iz vina, piva i rakije. Kvasac ga pravi od šećera."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 H2,2 O3,1 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 4-7 7-8',
    map: [
      '###########',
      '#.....##..#',
      '#......#..#',
      '#.........#',
      '#.......#.#',
      '#..#......#',
      '#......#..#',
      '#.#.......#',
      '#.........#',
      '#..#......#',
      '#..##.....#',
      '###########'
    ],
    start: '4,3 5,6 6,7 3,2 4,8 5,4 8,8 6,9 3,1',
    solution: '6,7D 6,8L 6,9U 3,2R 3,1D 5,4U 3,4R 5,6U 8,8U 5,8U 8,5L 6,2D 5,4L 4,8U 5,3R 5,2D 5,5L 9,3L 1,4R 6,5L'
  },
  {
    id: 'ciklopropan', formula: 'C3H6',
    name: { en: "Cyclopropane", sr: "Ciklopropan" },
    fact: {
      en: "The smallest possible ring of carbon atoms. It was once an anesthetic, but it exploded too easily.",
      sr: "Najmanji mogući prsten od ugljenika. Bio je anestetik, ali je lako eksplodirao."
    },
    atoms: 'H0,1 H1,0 C1,1 C2,1 H3,0 H3,1 C1,2 H1,3 H0,3',
    bonds: '0-2 1-2 2-3 3-4 3-5 3-6 2-6 6-7 6-8',
    map: [
      '###########',
      '###.....###',
      '##..#.#..##',
      '#...#.#...#',
      '#...#.#...#',
      '#.........#',
      '#.........#',
      '#...#.#...#',
      '#...#.#...#',
      '##..#.#..##',
      '###.....###',
      '###########'
    ],
    start: '2,2 2,4 2,5 6,5 2,7 8,6 2,8 2,9 4,6',
    solution: '6,5D 2,7U 4,6R 2,8U 2,6R 4,6U 5,6L 2,5D 6,6L 8,6L 2,9U 1,6D 2,2D 2,4D 2,6L 2,3L 1,8U 1,6R 1,3D 1,7D'
  },
  {
    id: 'glicin', formula: 'C2H5NO2',
    name: { en: "Glycine", sr: "Glicin" },
    fact: {
      en: "The smallest amino acid. It has even been found in the dust of a comet.",
      sr: "Najmanja aminokiselina. Pronađena je i u prašini jedne komete."
    },
    atoms: 'H0,1 H1,0 N1,1 C2,1 H2,0 H2,2 C3,1 O3,0 O4,1 H5,1',
    bonds: '0-2 1-2 2-3 3-4 3-5 3-6 6=7 6-8 8-9',
    map: [
      '############',
      '#......##..#',
      '#....#.##..#',
      '#..#.......#',
      '##.........#',
      '#.......##.#',
      '#..........#',
      '#.##.......#',
      '#.........##',
      '#.......#..#',
      '#..##.#....#',
      '#..##......#',
      '############'
    ],
    start: '3,5 6,3 7,11 8,7 6,8 5,5 9,3 7,4 3,6 10,2',
    solution: '6,8U 6,3L 8,7L 4,7U 6,4L 5,4U 7,4U 3,5U 9,3D 4,4R 7,11U 7,4L 8,4L 9,4L 7,3R 3,6R 10,6U 10,2L 10,4L 9,2D 9,4L 10,3L'
  },
  {
    id: 'aceton', formula: 'C3H6O',
    name: { en: "Acetone", sr: "Aceton" },
    fact: {
      en: "It removes nail polish, and your own body makes small amounts of it.",
      sr: "Skida lak sa noktiju, a male količine pravi i ljudsko telo."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 O2,0 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4=5 4-6 6-7 6-8 6-9',
    map: [
      '############',
      '###.......##',
      '###.#......#',
      '#...#......#',
      '#...#..#...#',
      '#...#......#',
      '#..........#',
      '#......#...#',
      '#...#..#...#',
      '#......#...#',
      '#......#.###',
      '##.......###',
      '############'
    ],
    start: '7,2 9,6 6,3 2,4 5,6 3,11 5,10 2,9 2,6 6,5',
    solution: '5,6L 3,6D 5,10L 6,3L 5,3D 6,5L 5,5D 7,2L 5,2D 2,9R 2,6D 9,6L 1,6D 5,11L 3,10L 3,11U 2,10R 2,4D 4,9L 3,1D 1,9R 5,9L'
  },
  {
    id: 'propan', formula: 'C3H8',
    name: { en: "Propane", sr: "Propan" },
    fact: {
      en: "The gas in camping and barbecue cylinders, often mixed with butane.",
      sr: "Gas iz plinske boce, zajedno sa butanom."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 H2,2 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 4-7 7-8 7-9 7-10',
    map: [
      '############',
      '###...##...#',
      '#..........#',
      '#..#..#....#',
      '#..#..#....#',
      '#..........#',
      '#..........#',
      '#..........#',
      '#....#..#..#',
      '#....#..#..#',
      '#..........#',
      '#...##...###',
      '############'
    ],
    start: '4,2 5,5 7,6 4,7 7,8 8,3 2,7 5,10 2,10 3,8 7,10',
    solution: '2,10L 5,5L 5,10L 1,10U 7,8U 4,7L 7,7L 7,10U 7,6L 4,2D 8,3L 7,3D 4,6L 7,6L 7,7L 2,7D 2,6D 1,6R 2,8L 1,5D 2,9R 2,10U 1,8R 4,9U'
  },
  {
    id: 'ciklobutan', formula: 'C4H8',
    name: { en: "Cyclobutane", sr: "Ciklobutan" },
    fact: {
      en: "Four carbon atoms in a square. Ultraviolet light creates rings like this in DNA, which damages it.",
      sr: "Četiri ugljenika u kvadratu. UV zraci prave ovakve prstenove u DNK i tako je oštećuju."
    },
    atoms: 'H1,0 H2,0 H0,1 C1,1 C2,1 H3,1 H0,2 C1,2 C2,2 H3,2 H1,3 H2,3',
    bonds: '0-3 1-4 2-3 3-4 4-5 3-7 4-8 6-7 7-8 8-9 7-10 8-11',
    map: [
      '############',
      '##........##',
      '##........##',
      '#.....#....#',
      '#......##..#',
      '#......#...#',
      '#..........#',
      '#...#......#',
      '#..##......#',
      '#....#.....#',
      '##........##',
      '##........##',
      '############'
    ],
    start: '10,6 9,9 7,8 3,6 8,9 8,2 8,11 7,6 4,10 9,7 2,3 7,10',
    solution: '7,8D 8,11U 2,3D 10,6L 2,11R 7,10D 7,9L 7,6D 3,6R 7,6D 8,2R 9,9U 9,8L 9,7D 9,11L 7,10L 8,10L 8,6D 5,8R 6,10D 5,10R 4,10R 6,11U 9,2D'
  },
  {
    id: 'izopropanol', formula: 'C3H8O',
    name: { en: "Isopropanol", sr: "Izopropanol" },
    fact: {
      en: "The alcohol in many hand sanitizers and screen cleaners.",
      sr: "Alkohol iz sredstava za dezinfekciju ruku i čišćenje ekrana."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 O2,2 H2,3 C3,1 H3,0 H3,2 H4,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 6-7 4-8 8-9 8-10 8-11',
    map: [
      '###########',
      '#.####....#',
      '#.#.......#',
      '#.#.......#',
      '#......##.#',
      '#.........#',
      '#.##......#',
      '#.......#.#',
      '#.......#.#',
      '#....####.#',
      '###########'
    ],
    start: '2,5 3,4 6,5 8,2 5,4 6,6 6,2 6,7 8,5 8,6 6,8 3,8',
    solution: '2,5U 6,6L 4,6U 6,5D 6,6L 6,2D 6,6L 5,4D 3,4D 8,6L 8,2L 5,5L 5,2D 4,2D 6,6U 8,5L 6,1D 4,4R 2,4R 6,8L 4,8U 3,8R 7,8U 4,7R 6,7U'
  },
  {
    id: 'mlecna', formula: 'C3H6O3',
    name: { en: "Lactic acid", sr: "Mlečna kiselina" },
    fact: {
      en: "It gives yogurt and sauerkraut their sour taste.",
      sr: "Daje kiselkast ukus jogurtu i kiselom kupusu."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 O2,2 H2,3 C3,1 O3,0 O4,1 H5,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 6-7 4-8 8=9 8-10 10-11',
    map: [
      '############',
      '###........#',
      '###........#',
      '#...##.....#',
      '#..#.....###',
      '#..........#',
      '#....##....#',
      '#..........#',
      '###.....#..#',
      '#.....##...#',
      '#........###',
      '#........###',
      '############'
    ],
    start: '9,3 4,1 5,5 5,1 10,6 5,4 10,8 6,7 9,9 9,2 8,6 7,2',
    solution: '10,8U 10,7L 9,9R 10,9U 10,7L 7,7U 6,7R 7,7U 9,2L 9,3U 5,4R 6,4U 9,1L 8,2U 5,1D 7,2R 8,6U 5,2R 10,6U 10,5L 5,5U 6,5U 5,4R 6,4U 4,1R 8,2R 5,1D 8,7U'
  },
  {
    id: 'benzen', formula: 'C6H6',
    name: { en: "Benzene", sr: "Benzen" },
    fact: {
      en: "A ring of six carbons. Kekulé said he dreamed of it as a snake biting its own tail.",
      sr: "Prsten od šest ugljenika. Kekule je pričao da ga je sanjao kao zmiju koja grize svoj rep."
    },
    atoms: 'H1,0 C2,1 C3,1 H4,0 C4,2 H5,2 C3,3 H4,4 C2,3 H1,4 C1,2 H0,2',
    bonds: '0-1 1=2 2-3 2-4 4-5 4=6 6-7 6-8 8-9 8=10 10-11 10-1',
    map: [
      '############',
      '##........##',
      '##........##',
      '#..#....#..#',
      '#..........#',
      '#..........#',
      '#....##....#',
      '###......###',
      '#..........#',
      '#..........#',
      '#.#......#.#',
      '#.#......#.#',
      '############'
    ],
    start: '7,1 7,10 1,3 7,5 8,8 6,3 6,9 9,5 7,7 4,3 5,1 5,5',
    solution: '1,3D 1,6R 5,5L 4,3D 7,5L 5,1L 7,7L 7,10U 2,1D 7,1L 5,5U 7,2L 2,6U 9,5L 4,5L 8,8U 1,5U 2,1R 4,6U 6,9U 6,7L 3,7U 2,2R 4,1L 8,4L 4,4U 4,7U 4,3R'
  },
  {
    id: 'glicerol', formula: 'C3H8O3',
    name: { en: "Glycerol", sr: "Glicerol" },
    fact: {
      en: "A by-product of making soap. It tastes sweet and keeps skin creams moist.",
      sr: "Nastaje pri pravljenju sapuna. Sladak je i čuva vlagu u kremama za kožu."
    },
    atoms: 'H0,1 H1,0 C1,1 O1,2 H1,3 C2,1 H2,0 O2,2 H2,3 C3,1 H3,0 O3,2 H3,3 H4,1',
    bonds: '0-2 1-2 2-3 3-4 2-5 5-6 5-7 7-8 5-9 9-10 9-11 11-12 9-13',
    map: [
      '############',
      '#..........#',
      '#..........#',
      '#..##..##..#',
      '#..........#',
      '##........##',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..........#',
      '#..#....#..#',
      '##.##..##.##',
      '############'
    ],
    start: '4,6 8,1 2,2 6,6 5,7 2,4 3,5 7,7 9,7 3,7 5,10 2,8 9,9 6,3',
    solution: '2,8L 1,8U 4,6L 2,4D 8,1R 10,1D 6,3D 3,5U 2,5R 2,2D 2,5R 10,4L 5,7L 7,7L 9,9L 1,9U 3,7U 1,7R 2,6U 6,6L 5,7U 2,1D 2,6R 5,10R 7,10U 9,7L 7,4L 1,6R'
  },
  {
    id: 'butan', formula: 'C4H10',
    name: { en: "Butane", sr: "Butan" },
    fact: {
      en: "The fuel in cigarette lighters. Slight pressure keeps it liquid, so you can see it slosh around.",
      sr: "Gorivo u upaljačima. Pod blagim pritiskom je tečan, pa se vidi kako se bućka."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 H2,2 C3,1 H3,0 H3,2 C4,1 H4,0 H4,2 H5,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 4-7 7-8 7-9 7-10 10-11 10-12 10-13',
    map: [
      '############',
      '#.##....##.#',
      '#.##....##.#',
      '#....##....#',
      '#....##....#',
      '#..#....#..#',
      '#..........#',
      '#..#....#..#',
      '#....##....#',
      '#....##....#',
      '#.##....##.#',
      '#.##....##.#',
      '############'
    ],
    start: '8,3 3,6 5,7 10,3 5,5 2,4 3,8 5,6 7,6 8,9 9,8 10,10 5,11 10,5',
    solution: '3,8R 5,11R 7,11U 5,6L 8,3L 8,9L 7,3D 4,8U 5,5D 2,4R 7,7L 7,9U 9,8R 10,8U 7,6L 4,4D 10,10U 10,6L 10,5D 10,6L 7,5L 6,6U 7,6L 10,7U 10,3L 7,3D 10,4L 7,4D'
  },
  {
    id: 'alanin', formula: 'C3H7NO2',
    name: { en: "Alanine", sr: "Alanin" },
    fact: {
      en: "An amino acid. Together with glycine, it makes up most of silk.",
      sr: "Aminokiselina od koje je, zajedno sa glicinom, najvećim delom satkana svila."
    },
    atoms: 'H1,0 H0,1 H1,2 C1,1 C2,1 H2,0 N2,2 H1,3 H3,3 C3,1 O3,0 O4,1 H5,1',
    bonds: '0-3 1-3 2-3 3-4 4-5 4-6 6-7 6-8 4-9 9=10 9-11 11-12',
    map: [
      '############',
      '##........##',
      '##........##',
      '#..#....#..#',
      '#..##..##..#',
      '#...#..#...#',
      '#.#......#.#',
      '#....##....#',
      '#..........#',
      '#..........#',
      '#..........#',
      '############'
    ],
    start: '1,4 8,10 2,5 5,5 8,9 1,5 3,7 2,7 5,9 9,9 7,7 6,9 9,8',
    solution: '8,10L 2,5R 3,7D 3,5D 5,9L 2,7D 6,9L 4,9D 5,9U 5,5D 7,7U 1,10U 5,6L 3,6D 1,5R 3,9L 1,6D 8,9L 3,10U 7,6L 3,6D 1,4D 1,7R 3,7R 2,9U 9,9L 3,5D 4,9U 1,9R 9,8L'
  }
];
