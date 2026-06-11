/**
 * Dados reais astronômicos do Sistema Solar.
 * Escalas e distâncias reais usadas para os cálculos orbitais físicos.
 */

const SOLAR_SYSTEM_DATA = {
  sun: {
    id: "sun",
    name: "Sun",
    displayName: "Sol",
    type: "star",
    mass: "1.989 × 10³⁰ kg",
    diameter: 1392700, // km
    temperature: "5.500 °C (Superfície)",
    color: "#ffcc00",
    gradientColors: ["#ff3300", "#ffaa00", "#ffffcc"],
    description: "O Sol é a estrela no centro do Sistema Solar. Ele é uma esfera quase perfeita de plasma quente, aquecida ao incandescência por reações de fusão nuclear em seu núcleo.",
    funFact: "O Sol representa cerca de 99,86% de toda a massa do Sistema Solar.",
    moons: []
  },
  planets: [
    {
      id: "mercury",
      name: "Mercury",
      displayName: "Mercúrio",
      type: "planet",
      mass: "3.285 × 10²³ kg",
      diameter: 4879, // km
      semiMajorAxis: 0.387, // AU
      eccentricity: 0.2056,
      orbitalPeriod: 87.97, // dias terrestres
      rotationPeriod: 1407.6, // horas (58.6 dias)
      inclination: 7.0, // graus
      temperature: "-173 a 427 °C",
      color: "#9e9e9e",
      gradientColors: ["#4a4a4a", "#8a8a8a", "#bebebe"],
      description: "Mercúrio é o menor planeta do Sistema Solar e o mais próximo do Sol. Sua órbita é a mais excêntrica de todos os planetas.",
      funFact: "Apesar de ser o mais próximo do Sol, não é o planeta mais quente (esse título vai para Vênus).",
      moons: []
    },
    {
      id: "venus",
      name: "Venus",
      displayName: "Vênus",
      type: "planet",
      mass: "4.867 × 10²⁴ kg",
      diameter: 12104, // km
      semiMajorAxis: 0.723, // AU
      eccentricity: 0.0068,
      orbitalPeriod: 224.7, // dias
      rotationPeriod: -5832.5, // horas (retrogrado!)
      inclination: 3.39, // graus
      temperature: "462 °C",
      color: "#e6b800",
      gradientColors: ["#805500", "#cc9933", "#ffe680"],
      description: "Vênus é o segundo planeta a partir do Sol. Possui uma atmosfera extremamente densa e tóxica de dióxido de carbono que retém o calor em um efeito estufa descontrolado.",
      funFact: "Vênus gira em sentido horário em torno do seu eixo (retrogrado), ao contrário da maioria dos planetas.",
      moons: []
    },
    {
      id: "earth",
      name: "Earth",
      displayName: "Terra",
      type: "planet",
      mass: "5.972 × 10²⁴ kg",
      diameter: 12742, // km
      semiMajorAxis: 1.0, // AU
      eccentricity: 0.0167,
      orbitalPeriod: 365.25, // dias
      rotationPeriod: 24.0, // horas
      inclination: 0.0, // referência
      temperature: "-89 a 58 °C",
      color: "#2b82c9",
      gradientColors: ["#1a3c5c", "#2b82c9", "#7ec0ee"],
      description: "A Terra é o terceiro planeta a partir do Sol e o único objeto astronômico conhecido por abrigar vida. Cerca de 70,8% da superfície é coberta por oceanos.",
      funFact: "A Terra é o planeta mais denso do Sistema Solar.",
      moons: [
        {
          id: "moon",
          name: "Moon",
          displayName: "Lua",
          diameter: 3474, // km
          semiMajorAxis: 0.00257, // AU (cerca de 384.400 km)
          orbitalPeriod: 27.3, // dias
          color: "#cccccc",
          description: "A Lua é o único satélite natural da Terra. É a quinta maior lua do Sistema Solar.",
          funFact: "A Lua está se afastando da Terra a uma taxa de aproximadamente 3,8 cm por ano."
        }
      ]
    },
    {
      id: "mars",
      name: "Mars",
      displayName: "Marte",
      type: "planet",
      mass: "6.39 × 10²³ kg",
      diameter: 6779, // km
      semiMajorAxis: 1.524, // AU
      eccentricity: 0.0934,
      orbitalPeriod: 686.98, // dias
      rotationPeriod: 24.6, // horas
      inclination: 1.85, // graus
      temperature: "-143 a 35 °C",
      color: "#c1440e",
      gradientColors: ["#451804", "#c1440e", "#e77d11"],
      description: "Marte é o quarto planeta a partir do Sol e o segundo menor do Sistema Solar. Conhecido como o 'Planeta Vermelho' devido ao óxido de ferro em sua superfície.",
      funFact: "Marte abriga o Monte Olimpo, o vulcão mais alto conhecido no Sistema Solar, com 21,9 km de altura.",
      moons: [
        {
          id: "phobos",
          name: "Phobos",
          displayName: "Fobos",
          diameter: 22.2, // km
          semiMajorAxis: 0.000062, // AU
          orbitalPeriod: 0.32, // dias
          color: "#a18d84",
          description: "Fobos é a maior e mais interna das duas luas de Marte. Orbita tão perto do planeta que nasce no oeste e se põe no leste duas vezes por dia.",
          funFact: "Em cerca de 50 milhões de anos, Fobos colidirá com Marte ou se despedaçará em um anel."
        },
        {
          id: "deimos",
          name: "Deimos",
          displayName: "Deimos",
          diameter: 12.6, // km
          semiMajorAxis: 0.000156, // AU
          orbitalPeriod: 1.26, // dias
          color: "#8c7c74",
          description: "Deimos é a menor e mais externa das luas marcianas. Tem uma aparência muito suave devido ao acúmulo de poeira e regolito.",
          funFact: "Deimos tem uma velocidade de escape tão baixa (5,6 m/s) que uma pessoa correndo poderia escapar dela."
        }
      ]
    },
    {
      id: "jupiter",
      name: "Jupiter",
      displayName: "Júpiter",
      type: "planet",
      mass: "1.898 × 10²⁷ kg",
      diameter: 139820, // km
      semiMajorAxis: 5.203, // AU
      eccentricity: 0.0489,
      orbitalPeriod: 4332.59, // dias (~11.86 anos)
      rotationPeriod: 9.9, // horas
      inclination: 1.30, // graus
      temperature: "-108 °C",
      color: "#d8ca9d",
      gradientColors: ["#5c3d24", "#bc8f6f", "#e3d1b5"],
      hasRings: true,
      ringColor: "rgba(227, 209, 181, 0.15)",
      description: "Júpiter é o maior planeta do Sistema Solar, um gigante gasoso composto principalmente de hidrogênio e hélio. Possui a famosa 'Grande Mancha Vermelha'.",
      funFact: "Júpiter tem um campo magnético 14 vezes mais forte que o da Terra.",
      moons: [
        {
          id: "io",
          name: "Io",
          displayName: "Io",
          diameter: 3643, // km
          semiMajorAxis: 0.00282, // AU
          orbitalPeriod: 1.77, // dias
          color: "#f3e03b",
          description: "Io é o corpo geologicamente mais ativo no Sistema Solar, com mais de 400 vulcões ativos.",
          funFact: "As erupções de Io criam colunas de enxofre que sobem até 500 km no espaço."
        },
        {
          id: "europa",
          name: "Europa",
          displayName: "Europa",
          diameter: 3122, // km
          semiMajorAxis: 0.00449, // AU
          orbitalPeriod: 3.55, // dias
          color: "#9fb9c9",
          description: "Europa é coberta por uma camada de gelo de água de quilômetros de espessura. Cientistas acreditam que há um oceano líquido gigante sob o gelo.",
          funFact: "O oceano sob a crosta de Europa pode conter o dobro de água de todos os oceanos da Terra combinados."
        },
        {
          id: "ganymede",
          name: "Ganymede",
          displayName: "Ganimedes",
          diameter: 5268, // km
          semiMajorAxis: 0.00716, // AU
          orbitalPeriod: 7.15, // dias
          color: "#7f7a76",
          description: "Ganimedes é a maior lua do Sistema Solar (maior até que o planeta Mercúrio). É a única lua conhecida a ter seu próprio campo magnético gerado internamente.",
          funFact: "Se Ganimedes orbitasse o Sol em vez de Júpiter, seria classificado como um planeta."
        },
        {
          id: "callisto",
          name: "Callisto",
          displayName: "Calisto",
          diameter: 4821, // km
          semiMajorAxis: 0.01259, // AU
          orbitalPeriod: 16.69, // dias
          color: "#464850",
          description: "Calisto é a terceira maior lua do Sistema Solar e possui a superfície com o maior número de crateras de impacto de todo o sistema.",
          funFact: "A superfície de Calisto não mudou muito em quase 4 bilhões de anos."
        }
      ]
    },
    {
      id: "saturn",
      name: "Saturn",
      displayName: "Saturno",
      type: "planet",
      mass: "5.683 × 10²⁶ kg",
      diameter: 116460, // km
      semiMajorAxis: 9.582, // AU
      eccentricity: 0.0565,
      orbitalPeriod: 10759.22, // dias (~29.45 anos)
      rotationPeriod: 10.7, // horas
      inclination: 2.49, // graus
      temperature: "-139 °C",
      color: "#ead6b2",
      gradientColors: ["#6c593f", "#cbb18a", "#f6e6cb"],
      hasRings: true,
      rings: {
        innerRadius: 1.2, // multiplicador do raio do planeta
        outerRadius: 2.3,
        color: "rgba(234, 214, 178, 0.4)",
        ringLayers: [
          { color: "rgba(180, 160, 130, 0.6)", width: 0.1 },
          { color: "rgba(100, 80, 60, 0.1)", width: 0.05 },
          { color: "rgba(220, 200, 170, 0.5)", width: 0.65 }
        ]
      },
      description: "Saturno é o sexto planeta a partir do Sol e o segundo maior. É famoso por seu espetacular e vasto sistema de anéis formados por partículas de gelo e rocha.",
      funFact: "Saturno é tão pouco denso que, se houvesse uma banheira grande o suficiente, ele flutuaria na água.",
      moons: [
        {
          id: "titan",
          name: "Titan",
          displayName: "Titã",
          diameter: 5150, // km
          semiMajorAxis: 0.00817, // AU
          orbitalPeriod: 15.95, // dias
          color: "#e6a13b",
          description: "Titã é a segunda maior lua do Sistema Solar. Possui uma densa atmosfera rica em nitrogênio e lagos estáveis de metano e etano líquidos.",
          funFact: "Titã é o único corpo celeste fora a Terra a ter evidências claras de corpos líquidos estáveis em sua superfície."
        },
        {
          id: "enceladus",
          name: "Enceladus",
          displayName: "Encélado",
          diameter: 504, // km
          semiMajorAxis: 0.00159, // AU
          orbitalPeriod: 1.37, // dias
          color: "#e6f2f7",
          description: "Encélado é uma pequena lua congelada famosa pelos gêiseres de água que brotam de sua região polar sul a partir de um oceano subterrâneo.",
          funFact: "Os gêiseres de Encélado ejetam vapor de água e partículas de gelo que alimentam diretamente o anel E de Saturno."
        }
      ]
    },
    {
      id: "uranus",
      name: "Uranus",
      displayName: "Urano",
      type: "planet",
      mass: "8.681 × 10²⁵ kg",
      diameter: 50724, // km
      semiMajorAxis: 19.201, // AU
      eccentricity: 0.0472,
      orbitalPeriod: 30687.15, // dias (~84 anos)
      rotationPeriod: -17.2, // horas (retrogrado e muito inclinado)
      inclination: 0.77, // graus
      temperature: "-224 °C",
      color: "#b0e0e6",
      gradientColors: ["#1d4e5c", "#70b5c3", "#b0e0e6"],
      hasRings: true,
      rings: {
        innerRadius: 1.4,
        outerRadius: 1.7,
        color: "rgba(176, 224, 230, 0.2)",
        ringLayers: [
          { color: "rgba(112, 181, 195, 0.3)", width: 0.05 },
          { color: "rgba(176, 224, 230, 0.15)", width: 0.25 }
        ]
      },
      description: "Urano é o sétimo planeta a partir do Sol. É um 'gigante de gelo' com uma característica única: seu eixo de rotação é inclinado quase 98 graus, fazendo-o girar praticamente 'de lado'.",
      funFact: "Urano tem a atmosfera mais fria de todos os planetas do Sistema Solar, chegando a -224 °C.",
      moons: [
        {
          id: "titania",
          name: "Titania",
          displayName: "Titânia",
          diameter: 1578, // km
          semiMajorAxis: 0.00291, // AU
          orbitalPeriod: 8.71, // dias
          color: "#9bb0b5",
          description: "Titânia é a maior lua de Urano. Possui enormes cânions e escarpas de falhas geológicas em sua superfície.",
          funFact: "Foi descoberta por William Herschel em 1787, no mesmo ano em que descobriu a lua Oberon."
        }
      ]
    },
    {
      id: "neptune",
      name: "Neptune",
      displayName: "Netuno",
      type: "planet",
      mass: "1.024 × 10²⁶ kg",
      diameter: 49244, // km
      semiMajorAxis: 30.047, // AU
      eccentricity: 0.0086,
      orbitalPeriod: 60190.03, // dias (~164.8 anos)
      rotationPeriod: 16.1, // horas
      inclination: 1.77, // graus
      temperature: "-214 °C",
      color: "#274687",
      gradientColors: ["#0a183d", "#274687", "#4b70dd"],
      hasRings: true,
      rings: {
        innerRadius: 1.3,
        outerRadius: 1.6,
        color: "rgba(75, 112, 221, 0.15)",
        ringLayers: [
          { color: "rgba(75, 112, 221, 0.2)", width: 0.05 }
        ]
      },
      description: "Netuno é o oitavo e mais distante planeta conhecido a partir do Sol. É um gigante de gelo intensamente azul e lar dos ventos mais velozes do Sistema Solar.",
      funFact: "Os ventos em Netuno podem atingir velocidades supersônicas de até 2.100 km/h.",
      moons: [
        {
          id: "triton",
          name: "Triton",
          displayName: "Tritão",
          diameter: 2707, // km
          semiMajorAxis: 0.00237, // AU
          orbitalPeriod: -5.88, // dias (órbita retrógrada!)
          color: "#aac7bd",
          description: "Tritão é a maior lua de Netuno. Ela orbita no sentido oposto à rotação do planeta (retrógrada), o que sugere que foi capturada pelo campo de gravidade de Netuno.",
          funFact: "A superfície de Tritão possui criovulcões que cospem nitrogênio líquido, poeira e compostos de metano."
        }
      ]
    },
    {
      id: "pluto",
      name: "Pluto",
      displayName: "Plutão",
      type: "dwarf",
      mass: "1.303 × 10²² kg",
      diameter: 2376, // km
      semiMajorAxis: 39.482, // AU
      eccentricity: 0.2488, // Extremamente elíptico!
      orbitalPeriod: 90560, // dias (~248 anos)
      rotationPeriod: -153.3, // horas (6.4 dias)
      inclination: 17.16, // Muito inclinado!
      temperature: "-230 a -220 °C",
      color: "#9c8c7c",
      gradientColors: ["#3e352f", "#7c6c5f", "#c0b1a0"],
      description: "Plutão é o maior planeta anão conhecido no Sistema Solar. Classificado anteriormente como o nono planeta, foi reclassificado em 2006. Possui uma órbita inclinada e oval.",
      funFact: "Plutão possui uma grande região em forma de coração feita de nitrogênio congelado em sua superfície chamada Tombaugh Regio.",
      moons: [
        {
          id: "charon",
          name: "Charon",
          displayName: "Caronte",
          diameter: 1212, // km
          semiMajorAxis: 0.000131, // AU
          orbitalPeriod: 6.38, // dias
          color: "#887b73",
          description: "Caronte é a maior lua de Plutão. Tem metade do tamanho de Plutão, formando um sistema planetário duplo real onde orbitam um centro de gravidade mútuo.",
          funFact: "Plutão e Caronte estão em acoplamento de maré mútuo, o que significa que sempre mostram a mesma face um para o outro."
        }
      ]
    }
  ],
  consts: {
    AU_TO_KM: 149597870.7,
    G: 6.6743e-11
  }
};
