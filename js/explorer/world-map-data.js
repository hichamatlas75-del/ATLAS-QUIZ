/**
 * ATLAS QUIZ — Atlas Explorer Geographic Vector Data, 7 Continents, 37 Country Dossiers & Special Morocco Trail
 * 100% Offline Geographic Projection (Lat/Lon -> SVG Coordinates).
 */

export function projectWorldLatLon(lat, lon) {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((84 - lat) / 174) * 520;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

export function polygonFromLatLonList(coords) {
  return coords
    .map(([lat, lon], idx) => {
      const [x, y] = projectWorldLatLon(lat, lon);
      return `${idx === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ') + ' Z';
}

export function projectMoroccoLatLon(lat, lon) {
  // Bounds: lon [-17.8, -0.6], lat [20.4, 36.2] -> viewBox 440 x 460
  const x = 28 + ((lon - (-17.8)) / 17.2) * 384;
  const y = 24 + ((36.2 - lat) / 15.8) * 412;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
}

export const CONTINENTS = [
  {
    id: 'africa',
    viewBoxFocus: { x: 420, y: 135, scale: 2.15 },
    name: { fr: 'Afrique', en: 'Africa', ar: 'أفريقيا' },
    polygons: [
      // Mainland Africa
      [
        [35.8, -5.9], [37.2, 9.8], [32.9, 13.2], [31.5, 25.2], [31.2, 32.3],
        [27.8, 34.0], [20.0, 37.3], [12.6, 43.4], [11.8, 51.3], [4.5, 48.0],
        [-1.5, 41.6], [-10.5, 40.5], [-19.8, 35.0], [-26.0, 32.8], [-34.2, 25.6],
        [-34.8, 18.5], [-28.6, 16.4], [-18.0, 11.8], [-8.8, 13.2], [-4.5, 11.8],
        [4.0, 9.3], [4.5, 6.0], [6.4, 2.5], [4.8, -2.0], [4.4, -7.5],
        [8.5, -13.3], [12.3, -16.7], [14.7, -17.5], [20.9, -17.0], [27.1, -13.2],
        [30.4, -9.6], [33.6, -7.6], [35.8, -5.9]
      ],
      // Madagascar
      [[-12.2, 49.3], [-16.0, 50.2], [-25.0, 47.0], [-25.4, 44.8], [-19.5, 44.3], [-14.5, 47.8]]
    ]
  },
  {
    id: 'europe',
    viewBoxFocus: { x: 445, y: 40, scale: 2.8 },
    name: { fr: 'Europe', en: 'Europe', ar: 'أوروبا' },
    polygons: [
      // Continental Europe + Scandinavia
      [
        [36.1, -5.6], [37.0, -8.9], [43.3, -9.2], [43.4, -1.8], [48.4, -4.7],
        [49.6, -1.6], [51.0, 1.8], [53.5, 7.0], [57.7, 10.6], [54.5, 11.0],
        [54.4, 18.6], [59.4, 24.7], [60.2, 29.8], [65.8, 24.2], [60.4, 18.0],
        [58.0, 11.6], [59.9, 10.7], [58.9, 5.7], [63.4, 10.4], [69.6, 18.9],
        [71.1, 27.8], [68.9, 33.1], [66.5, 40.5], [60.0, 38.0], [47.2, 39.7],
        [45.0, 36.5], [46.4, 30.7], [42.0, 28.0], [40.6, 23.0], [37.9, 23.7],
        [36.8, 22.0], [40.2, 19.5], [45.4, 13.7], [42.0, 15.0], [38.0, 15.6],
        [41.2, 13.5], [44.4, 8.9], [43.3, 5.4], [42.4, 3.2], [38.3, -0.5], [36.1, -5.6]
      ],
      // Great Britain & Ireland
      [[50.1, -5.5], [51.4, 1.4], [54.6, -1.1], [58.6, -3.1], [57.5, -6.2], [53.4, -3.0]],
      [[51.5, -9.8], [52.2, -6.4], [55.2, -6.2], [54.2, -9.9]]
    ]
  },
  {
    id: 'asia',
    viewBoxFocus: { x: 645, y: 80, scale: 1.95 },
    name: { fr: 'Asie', en: 'Asia', ar: 'آسيا' },
    polygons: [
      // Mainland Asia
      [
        [41.0, 29.0], [41.8, 41.6], [47.0, 40.0], [66.0, 41.0], [70.0, 60.0],
        [73.5, 80.5], [77.6, 104.3], [72.0, 130.0], [66.0, 170.0], [60.0, 162.0],
        [51.0, 156.8], [59.5, 150.8], [53.0, 141.0], [43.1, 131.9], [35.1, 129.0],
        [37.5, 126.6], [39.9, 121.6], [35.0, 119.5], [31.2, 121.5], [22.3, 114.2],
        [20.2, 106.5], [10.8, 106.7], [13.7, 100.5], [1.3, 103.8], [7.9, 98.3],
        [16.8, 96.2], [22.3, 91.8], [21.5, 87.5], [13.1, 80.3], [8.1, 77.5],
        [19.1, 72.9], [24.8, 67.0], [25.3, 60.6], [27.2, 56.3], [29.9, 48.5],
        [24.4, 54.4], [22.5, 59.5], [17.0, 54.1], [12.8, 45.0], [21.5, 39.2],
        [29.5, 35.0], [31.5, 34.4], [36.8, 36.2], [36.9, 27.4], [41.0, 29.0]
      ],
      // Japan
      [[31.5, 130.6], [34.7, 135.5], [35.7, 140.8], [41.5, 141.2], [43.5, 145.0], [43.0, 140.5], [37.0, 136.8], [34.0, 131.0]],
      // Sumatra, Java, Borneo
      [[5.5, 95.3], [-5.9, 105.9], [-3.0, 104.8], [3.6, 98.7]],
      [[-6.1, 106.8], [-7.8, 114.4], [-8.4, 114.0], [-6.9, 107.6]],
      [[1.5, 109.5], [6.0, 117.5], [-1.2, 116.8], [-3.4, 114.5], [-1.8, 109.9]]
    ]
  },
  {
    id: 'north_america',
    viewBoxFocus: { x: 185, y: 65, scale: 2.0 },
    name: { fr: 'Amérique du Nord', en: 'North America', ar: 'أمريكا الشمالية' },
    polygons: [
      // Mainland North America
      [
        [70.2, -160.0], [71.3, -156.7], [69.5, -135.0], [68.5, -105.0], [64.0, -90.0],
        [58.8, -94.2], [52.0, -79.0], [61.0, -77.5], [60.0, -64.5], [52.0, -55.8],
        [44.6, -63.6], [42.3, -71.0], [40.7, -74.0], [35.2, -75.5], [25.8, -80.2],
        [29.9, -90.1], [27.8, -97.4], [19.2, -96.1], [21.2, -86.8], [15.8, -88.5],
        [14.0, -83.4], [8.9, -79.5], [9.9, -84.8], [14.6, -92.2], [16.8, -99.9],
        [23.2, -106.4], [31.3, -113.5], [22.9, -109.9], [32.7, -117.2], [37.8, -122.4],
        [47.6, -122.3], [54.3, -130.3], [61.2, -149.9], [55.3, -162.8], [64.5, -165.4], [70.2, -160.0]
      ],
      // Greenland & Cuba
      [[60.0, -44.0], [68.5, -53.0], [77.5, -69.0], [82.0, -32.0], [76.5, -19.0], [69.0, -25.0]],
      [[23.1, -82.4], [22.0, -79.5], [20.0, -74.2], [20.1, -77.5], [21.9, -84.5]]
    ]
  },
  {
    id: 'south_america',
    viewBoxFocus: { x: 280, y: 265, scale: 2.2 },
    name: { fr: 'Amérique du Sud', en: 'South America', ar: 'أمريكا الجنوبية' },
    polygons: [
      [
        [11.0, -74.8], [10.5, -66.9], [8.5, -60.0], [4.9, -52.3], [-0.1, -48.5],
        [-5.8, -35.2], [-13.0, -38.5], [-22.9, -43.2], [-30.0, -50.2], [-34.9, -56.2],
        [-38.0, -57.5], [-42.8, -65.0], [-51.6, -69.2], [-54.8, -68.3], [-53.1, -70.9],
        [-41.5, -73.0], [-33.0, -71.6], [-23.6, -70.4], [-18.5, -70.3], [-12.0, -77.0],
        [-5.2, -80.6], [-0.2, -80.0], [4.0, -77.4], [8.9, -79.5], [11.0, -74.8]
      ]
    ]
  },
  {
    id: 'oceania',
    viewBoxFocus: { x: 800, y: 295, scale: 2.35 },
    name: { fr: 'Océanie', en: 'Oceania', ar: 'أوقيانوسيا' },
    polygons: [
      // Australia
      [
        [-12.4, 130.8], [-12.2, 136.8], [-16.5, 139.5], [-10.7, 142.5], [-19.3, 146.8],
        [-27.5, 153.0], [-33.9, 151.2], [-37.8, 145.0], [-35.0, 138.6], [-32.0, 133.5],
        [-34.0, 122.0], [-35.0, 117.9], [-32.0, 115.8], [-22.0, 114.1], [-18.0, 122.2], [-12.4, 130.8]
      ],
      // New Zealand & Papua
      [[-35.0, 173.5], [-37.8, 178.3], [-41.3, 174.8], [-46.4, 168.3], [-44.0, 168.5], [-39.0, 174.0]],
      [[-2.5, 140.7], [-6.5, 147.0], [-10.3, 150.5], [-8.5, 143.0], [-5.0, 138.0]]
    ]
  },
  {
    id: 'antarctica',
    viewBoxFocus: { x: 500, y: 445, scale: 1.8 },
    name: { fr: 'Antarctique', en: 'Antarctica', ar: 'القارة القطبية الجنوبية' },
    polygons: [
      [
        [-75.0, -180.0], [-72.0, -130.0], [-74.0, -100.0], [-63.3, -57.9], [-72.5, -45.0],
        [-70.5, -10.0], [-69.0, 35.0], [-67.0, 75.0], [-66.5, 110.0], [-70.0, 150.0],
        [-77.8, 166.7], [-76.0, 180.0], [-84.0, 180.0], [-84.0, -180.0]
      ]
    ]
  }
];

export const WORLD_COUNTRIES = [
  // AFRICA (9)
  {
    code: 'MA',
    continent: 'africa',
    lat: 31.8,
    lon: -7.1,
    hasSpecialTrail: true,
    keywords: ['maroc', 'morocco', 'المغرب', 'rabat', 'marrakech', 'fès', 'casablanca', 'tanger'],
    name: { fr: 'Maroc', en: 'Morocco', ar: 'المغرب' },
    capital: { fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
    language: { fr: 'Arabe, Amazighe', en: 'Arabic, Amazigh', ar: 'العربية، الأمازيغية' },
    currency: { fr: 'Dirham marocain (MAD)', en: 'Moroccan Dirham (MAD)', ar: 'الدرهم المغربي (MAD)' },
    geography: {
      fr: 'Carrefour entre Atlantique, Méditerranée, massif de l’Atlas et Sahara.',
      en: 'Crossroads between the Atlantic, Mediterranean, Atlas Mountains, and Sahara.',
      ar: 'ملتقى المحيط الأطلسي والبحر الأبيض المتوسط وجبال الأطلس والصحراء.'
    },
    culture: {
      fr: 'Cités impériales, artisanat du zellige, musique gnaoua et hospitalité du thé à la menthe.',
      en: 'Imperial cities, zellige craftsmanship, Gnaoua music, and mint tea hospitality.',
      ar: 'المدن العتيقة، فن الزليج المغربي، موسيقى كناوة، وكرم ضيافة الشاي بالنعناع.'
    },
    monument: {
      fr: 'Tour Hassan, Koutoubia, Mosquée Hassan II & Ksar Aït Benhaddou',
      en: 'Hassan Tower, Koutoubia, Hassan II Mosque & Aït Benhaddou',
      ar: 'صومعة حسان، الكتبية، مسجد الحسن الثاني وقصر آيت بن حدو'
    }
  },
  {
    code: 'EG',
    continent: 'africa',
    lat: 26.8,
    lon: 30.8,
    keywords: ['égypte', 'egypt', 'مصر', 'caire', 'cairo', 'nil', 'nile', 'pyramide'],
    name: { fr: 'Égypte', en: 'Egypt', ar: 'مصر' },
    capital: { fr: 'Le Caire', en: 'Cairo', ar: 'القاهرة' },
    language: { fr: 'Arabe', en: 'Arabic', ar: 'العربية' },
    currency: { fr: 'Livre égyptienne (EGP)', en: 'Egyptian Pound (EGP)', ar: 'الجنيه المصري (EGP)' },
    geography: {
      fr: 'Traversée du sud au nord par la vallée fertile et le delta du Nil, bordée par la mer Rouge.',
      en: 'Traversed by the fertile Nile Valley and Delta, bordered by the Mediterranean and Red Sea.',
      ar: 'يعبرها وادي ودلتا النيل الخصيب، وتطل على البحر المتوسط والبحر الأحمر.'
    },
    culture: {
      fr: 'Berceau de la civilisation pharaonique et foyer majeur de la littérature et du cinéma arabes.',
      en: 'Cradle of Pharaonic civilization and major hub of Arabic literature and cinema.',
      ar: 'مهد الحضارة الفرعونية ومركز رائد للأدب والسينما العربية.'
    },
    monument: {
      fr: 'Pyramides de Gizeh et temples de Louxor',
      en: 'Pyramids of Giza and Temples of Luxor',
      ar: 'أهرامات الجيزة ومعابد الأقصر'
    }
  },
  {
    code: 'SN',
    continent: 'africa',
    lat: 14.5,
    lon: -14.4,
    keywords: ['sénégal', 'senegal', 'السنغال', 'dakar', 'gorée'],
    name: { fr: 'Sénégal', en: 'Senegal', ar: 'السنغال' },
    capital: { fr: 'Dakar', en: 'Dakar', ar: 'داكار' },
    language: { fr: 'Français, Wolof (national)', en: 'French, Wolof (national)', ar: 'الفرنسية، الولوفية' },
    currency: { fr: 'Franc CFA (XOF)', en: 'West African CFA Franc (XOF)', ar: 'فرنك غرب أفريقي (XOF)' },
    geography: {
      fr: 'Situé à la pointe occidentale du continent africain face à l’océan Atlantique.',
      en: 'Located on the westernmost tip of mainland Africa along the Atlantic Ocean.',
      ar: 'تقع في أقصى الطرف الغربي للقارة الأفريقية على المحيط الأطلسي.'
    },
    culture: {
      fr: 'Réputé pour la Teranga (hospitalité), le thiéboudienne et ses traditions musicales.',
      en: 'Renowned for Teranga hospitality, thiéboudienne cuisine, and griot musical heritage.',
      ar: 'تشتهر بثقافة التيرانغا (كرم الضيافة) وطبق التيبوديان والتراث الموسيقي.'
    },
    monument: {
      fr: 'Île de Gorée et Monument de la Renaissance africaine',
      en: 'Island of Gorée and African Renaissance Monument',
      ar: 'جزيرة غوريه ونصب النهضة الأفريقية'
    }
  },
  {
    code: 'TN',
    continent: 'africa',
    lat: 34.0,
    lon: 9.5,
    keywords: ['tunisie', 'tunisia', 'تونس', 'tunis', 'carthage'],
    name: { fr: 'Tunisie', en: 'Tunisia', ar: 'تونس' },
    capital: { fr: 'Tunis', en: 'Tunis', ar: 'تونس' },
    language: { fr: 'Arabe', en: 'Arabic', ar: 'العربية' },
    currency: { fr: 'Dinar tunisien (TND)', en: 'Tunisian Dinar (TND)', ar: 'الدينار التونسي (TND)' },
    geography: {
      fr: 'Pays méditerranéen du Maghreb reliant les plaines côtières aux oasis sahariennes.',
      en: 'Mediterranean Maghreb country linking coastal olive plains to Saharan oases.',
      ar: 'بلد مغاربي متوسطي يربط السهول الساحلية بالواحات الصحراوية.'
    },
    culture: {
      fr: 'Héritage punique, romain et arabo-islamique autour de la médina de Tunis et Kairouan.',
      en: 'Punic, Roman, and Arab-Islamic heritage spanning Carthage, Tunis medina, and Kairouan.',
      ar: 'إرث قرطاجي وروماني وعربي إسلامي عريق في مدينة تونس والقيروان.'
    },
    monument: {
      fr: 'Site archéologique de Carthage et amphithéâtre d’El Jem',
      en: 'Archaeological Site of Carthage and Amphitheatre of El Jem',
      ar: 'موقع قرطاج الأثري ومسرح الجم'
    }
  },
  {
    code: 'DZ',
    continent: 'africa',
    lat: 28.0,
    lon: 2.6,
    keywords: ['algérie', 'algeria', 'الجزائر', 'alger', 'tassili', 'casbah'],
    name: { fr: 'Algérie', en: 'Algeria', ar: 'الجزائر' },
    capital: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' },
    language: { fr: 'Arabe, Tamazight', en: 'Arabic, Tamazight', ar: 'العربية، الأمازيغية' },
    currency: { fr: 'Dinar algérien (DZD)', en: 'Algerian Dinar (DZD)', ar: 'الدينار الجزائري (DZD)' },
    geography: {
      fr: 'Plus vaste pays d’Afrique par sa superficie, de la côte méditerranéenne au Hoggar.',
      en: 'Largest country in Africa by land area, stretching from the Mediterranean to the Hoggar.',
      ar: 'أكبر دول أفريقيا مساحةً، تمتد من الساحل المتوسطي إلى جبال الهقار.'
    },
    culture: {
      fr: 'Architecture de la Casbah, art rupestre du Tassili et traditions musicales variées.',
      en: 'Casbah architecture, prehistoric Tassili rock art, and diverse musical traditions.',
      ar: 'عمارة القصبة والفن الصخري في طاسيلي وتقاليد موسيقية متنوعة.'
    },
    monument: {
      fr: 'Casbah d’Alger et ruines romaines de Timgad',
      en: 'Casbah of Algiers and Roman ruins of Timgad',
      ar: 'قصبة الجزائر وآثار تيمقاد'
    }
  },
  {
    code: 'NG',
    continent: 'africa',
    lat: 9.1,
    lon: 8.7,
    keywords: ['nigeria', 'نيجيريا', 'abuja', 'lagos', 'niger'],
    name: { fr: 'Nigeria', en: 'Nigeria', ar: 'نيجيريا' },
    capital: { fr: 'Abuja', en: 'Abuja', ar: 'أبوجا' },
    language: { fr: 'Anglais, Haoussa, Yoruba, Igbo', en: 'English, Hausa, Yoruba, Igbo', ar: 'الإنجليزية، الهوسا، اليوروبا' },
    currency: { fr: 'Naira (NGN)', en: 'Nigerian Naira (NGN)', ar: 'النايرا النيجيرية (NGN)' },
    geography: {
      fr: 'Bassin du fleuve Niger et de la Bénoué ouvrant sur le golfe de Guinée.',
      en: 'Centered on the Niger and Benue river basin opening onto the Gulf of Guinea.',
      ar: 'تقع حول حوض نهري النيجر وبنوي وتطل على خليج غينيا.'
    },
    culture: {
      fr: 'Bronzes historiques du Bénin, littérature contemporaine (Soyinka, Achebe) et cinéma.',
      en: 'Historic Benin Bronzes, Nobel-winning literature, Afrobeats, and vibrant cinema.',
      ar: 'منحوتات بنين البرونزية التاريخية، وأدب عالمي مرموق وصناعة سينمائية نشطة.'
    },
    monument: {
      fr: 'Forêt sacrée d’Osun-Osogbo et Zuma Rock',
      en: 'Osun-Osogbo Sacred Grove and Zuma Rock',
      ar: 'غابة أوسون-أوسوغبو وصخرة زوما'
    }
  },
  {
    code: 'KE',
    continent: 'africa',
    lat: -0.2,
    lon: 37.9,
    keywords: ['kenya', 'كينيا', 'nairobi', 'rift', 'masai'],
    name: { fr: 'Kenya', en: 'Kenya', ar: 'كينيا' },
    capital: { fr: 'Nairobi', en: 'Nairobi', ar: 'نيروبي' },
    language: { fr: 'Swahili, Anglais', en: 'Swahili, English', ar: 'السواحيلية، الإنجليزية' },
    currency: { fr: 'Shilling kényan (KES)', en: 'Kenyan Shilling (KES)', ar: 'الشلن الكيني (KES)' },
    geography: {
      fr: 'Traversé par l’équateur et la vallée du Grand Rift, jusqu’à l’océan Indien.',
      en: 'Bisected by the Equator and the Great Rift Valley, reaching the Indian Ocean.',
      ar: 'يمر بها خط الاستواء والصدع الأفريقي العظيم حتى المحيط الهندي.'
    },
    culture: {
      fr: 'Terre des grands coureurs de fond, de la culture swahilie de Lamu et des traditions maasaï.',
      en: 'Land of legendary distance runners, Lamu Swahili heritage, and Maasai traditions.',
      ar: 'أرض أبطال المسافات الطويلة وتراث لامو السواحيلي وتقاليد الماساي.'
    },
    monument: {
      fr: 'Mont Kenya et Vieille ville de Lamu',
      en: 'Mount Kenya and Lamu Old Town',
      ar: 'جبل كينيا ومدينة لامو القديمة'
    }
  },
  {
    code: 'ZA',
    continent: 'africa',
    lat: -29.0,
    lon: 24.5,
    keywords: ['afrique du sud', 'south africa', 'جنوب أفريقيا', 'pretoria', 'cap', 'mandela'],
    name: { fr: 'Afrique du Sud', en: 'South Africa', ar: 'جنوب أفريقيا' },
    capital: { fr: 'Pretoria (exécutive), Le Cap, Bloemfontein', en: 'Pretoria, Cape Town, Bloemfontein', ar: 'بريتوريا، كيب تاون، بلومفونتين' },
    language: { fr: '12 langues officielles (Zoulou, Anglais, Afrikaans…)', en: '12 official languages (Zulu, English, Afrikaans…)', ar: '12 لغة رسمية (الزولو، الإنجليزية…)' },
    currency: { fr: 'Rand (ZAR)', en: 'South African Rand (ZAR)', ar: 'الراند الجنوب أفريقي (ZAR)' },
    geography: {
      fr: 'Extrémité australe de l’Afrique où se rencontrent les océans Atlantique et Indien.',
      en: 'Southern tip of Africa where the Atlantic and Indian Oceans meet.',
      ar: 'أقصى جنوب القارة الأفريقية حيث يلتقي المحيطان الأطلسي والهندي.'
    },
    culture: {
      fr: 'La « Nation arc-en-ciel », marquée par l’héritage de Nelson Mandela et une grande biodiversité.',
      en: 'The Rainbow Nation shaped by Nelson Mandela’s legacy and remarkable biodiversity.',
      ar: 'أمة قوس قزح التي ارتبطت بإرث نيلسون مانديلا وتنوع ثقافي وبيئي فريد.'
    },
    monument: {
      fr: 'Montagne de la Table et île de Robben Island',
      en: 'Table Mountain and Robben Island',
      ar: 'جبل الطاولة وجزيرة روبن'
    }
  },

  // EUROPE (9)
  {
    code: 'FR',
    continent: 'europe',
    lat: 46.6,
    lon: 2.4,
    keywords: ['france', 'فرنسا', 'paris', 'louvre', 'eiffel', 'seine'],
    name: { fr: 'France', en: 'France', ar: 'فرنسا' },
    capital: { fr: 'Paris', en: 'Paris', ar: 'باريس' },
    language: { fr: 'Français', en: 'French', ar: 'الفرنسية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Ouverte sur la Manche, l’Atlantique et la Méditerranée, bordée par les Alpes et les Pyrénées.',
      en: 'Bordered by the English Channel, Atlantic, Mediterranean, Alps, and Pyrenees.',
      ar: 'تطل على الأطلسي والمتوسط وبحر المانش، وتحدها جبال الألب والبرانس.'
    },
    culture: {
      fr: 'Patrimoine littéraire, philosophique, muséal et gastronomique inscrit à l’UNESCO.',
      en: 'Renowned literary, philosophical, museum, and UNESCO-listed gastronomic heritage.',
      ar: 'تراث أدبي وفلسفي ومتحفي وفن طهي مدرج ضمن تراث اليونسكو.'
    },
    monument: {
      fr: 'Tour Eiffel, Musée du Louvre et Mont-Saint-Michel',
      en: 'Eiffel Tower, Louvre Museum & Mont-Saint-Michel',
      ar: 'برج إيفل ومتحف اللوفر ومون سان ميشيل'
    }
  },
  {
    code: 'ES',
    continent: 'europe',
    lat: 40.3,
    lon: -3.7,
    keywords: ['espagne', 'spain', 'إسبانيا', 'madrid', 'alhambra', 'barcelone'],
    name: { fr: 'Espagne', en: 'Spain', ar: 'إسبانيا' },
    capital: { fr: 'Madrid', en: 'Madrid', ar: 'مدريد' },
    language: { fr: 'Espagnol (Castillan)', en: 'Spanish (Castilian)', ar: 'الإسبانية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Occupe la majeure partie de la péninsule Ibérique face au détroit de Gibraltar.',
      en: 'Occupies most of the Iberian Peninsula facing the Strait of Gibraltar.',
      ar: 'تشغل معظم شبه الجزيرة الإيبيرية قبالة مضيق جبل طارق.'
    },
    culture: {
      fr: 'Architecture d’Al-Andalus, Siècle d’or littéraire (Cervantès), flamenco et art moderne.',
      en: 'Al-Andalus architecture, Cervantes’ literary Golden Age, flamenco, and modern art.',
      ar: 'عمارة الأندلس العريقة وأدب ثيربانتس والفلامنكو والفن الحديث.'
    },
    monument: {
      fr: 'Alhambra de Grenade et Sagrada Família',
      en: 'Alhambra of Granada and Sagrada Família',
      ar: 'قصر الحمراء بغرناطة وساغرادا فاميليا'
    }
  },
  {
    code: 'IT',
    continent: 'europe',
    lat: 42.5,
    lon: 12.5,
    keywords: ['italie', 'italy', 'إيطاليا', 'rome', 'colisée', 'venise', 'renaissance'],
    name: { fr: 'Italie', en: 'Italy', ar: 'إيطاليا' },
    capital: { fr: 'Rome', en: 'Rome', ar: 'روما' },
    language: { fr: 'Italien', en: 'Italian', ar: 'الإيطالية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Péninsule méditerranéenne parcourue par les Apennins, incluant la Sicile et la Sardaigne.',
      en: 'Mediterranean peninsula traversed by the Apennines, including Sicily and Sardinia.',
      ar: 'شبه جزيرة متوسطية تعبرها جبال الأبنين وتضم صقلية وسردينيا.'
    },
    culture: {
      fr: 'Cœur de la Rome antique, berceau de la Renaissance, de l’opéra et de la cuisine méditerranéenne.',
      en: 'Heart of Ancient Rome, cradle of the Renaissance, opera, and Mediterranean cuisine.',
      ar: 'قلب روما القديمة ومهد عصر النهضة وفن الأوبرا والمطبخ المتوسطي.'
    },
    monument: {
      fr: 'Colisée de Rome et centre historique de Florence',
      en: 'Colosseum of Rome and Historic Centre of Florence',
      ar: 'الكولوسيوم في روما ومركز فلورنسا التاريخي'
    }
  },
  {
    code: 'DE',
    continent: 'europe',
    lat: 51.1,
    lon: 10.4,
    keywords: ['allemagne', 'germany', 'ألمانيا', 'berlin', 'rhin', 'gutenberg'],
    name: { fr: 'Allemagne', en: 'Germany', ar: 'ألمانيا' },
    capital: { fr: 'Berlin', en: 'Berlin', ar: 'برلين' },
    language: { fr: 'Allemand', en: 'German', ar: 'الألمانية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Au cœur de l’Europe centrale, des côtes de la mer du Nord et de la Baltique aux Alpes bavaroises.',
      en: 'Central European nation stretching from the North and Baltic Seas to the Bavarian Alps.',
      ar: 'تقع في قلب أوروبا الوسطى من بحر الشمال والبلطيق إلى جبال الألب البافارية.'
    },
    culture: {
      fr: 'Tradition scientifique, musicale (Bach, Beethoven), philosophique et d’ingénierie.',
      en: 'Rich scientific, classical music (Bach, Beethoven), philosophical, and engineering tradition.',
      ar: 'تقاليد عريقة في العلوم والموسيقى الكلاسيكية (باخ وبيتهوفن) والهندسة.'
    },
    monument: {
      fr: 'Porte de Brandebourg et Cathédrale de Cologne',
      en: 'Brandenburg Gate and Cologne Cathedral',
      ar: 'بوابة براندنبورغ وكاتدرائية كولونيا'
    }
  },
  {
    code: 'GB',
    continent: 'europe',
    lat: 54.0,
    lon: -2.0,
    keywords: ['royaume-uni', 'united kingdom', 'المملكة المتحدة', 'londres', 'london', 'shakespeare'],
    name: { fr: 'Royaume-Uni', en: 'United Kingdom', ar: 'المملكة المتحدة' },
    capital: { fr: 'Londres', en: 'London', ar: 'لندن' },
    language: { fr: 'Anglais', en: 'English', ar: 'الإنجليزية' },
    currency: { fr: 'Livre sterling (GBP)', en: 'Pound Sterling (GBP)', ar: 'الجنيه الإسترليني (GBP)' },
    geography: {
      fr: 'Archipel du nord-ouest européen réunissant Angleterre, Écosse, Pays de Galles et Irlande du Nord.',
      en: 'Island nation uniting England, Scotland, Wales, and Northern Ireland.',
      ar: 'دولة جزرية تضم إنجلترا واسكتلندا وويلز وأيرلندا الشمالية.'
    },
    culture: {
      fr: 'Foyer de la révolution industrielle, du théâtre élisabéthain et de grandes universités.',
      en: 'Birthplace of the Industrial Revolution, Shakespearean drama, and historic universities.',
      ar: 'مهد الثورة الصناعية ومسرح شكسبير وأعرق الجامعات العلمية.'
    },
    monument: {
      fr: 'Big Ben (Elizabeth Tower) et Stonehenge',
      en: 'Big Ben (Elizabeth Tower) and Stonehenge',
      ar: 'ساعة بيغ بن وصخور ستونهنج'
    }
  },
  {
    code: 'PT',
    continent: 'europe',
    lat: 39.5,
    lon: -8.1,
    keywords: ['portugal', 'البرتغال', 'lisbonne', 'lisbon', 'tage'],
    name: { fr: 'Portugal', en: 'Portugal', ar: 'البرتغال' },
    capital: { fr: 'Lisbonne', en: 'Lisbon', ar: 'لشبونة' },
    language: { fr: 'Portugais', en: 'Portuguese', ar: 'البرتغالية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Façade atlantique de la péninsule Ibérique incluant les archipels de Madère et des Açores.',
      en: 'Atlantic facade of the Iberian Peninsula including Madeira and the Azores.',
      ar: 'الواجهة الأطلسية لشبه الجزيرة الإيبيرية مع أرخبيلي ماديرا والأزور.'
    },
    culture: {
      fr: 'Histoire maritime des grandes navigations, azulejos et chant traditionnel du fado.',
      en: 'Maritime Age of Discovery heritage, painted azulejo tiles, and soulful Fado music.',
      ar: 'تاريخ ملاحي عريق وفن بلاط الأزوليخوس وموسيقى الفادو التراثية.'
    },
    monument: {
      fr: 'Tour de Belém et Monastère des Hiéronymites',
      en: 'Belém Tower and Jerónimos Monastery',
      ar: 'برج بيليم ودير جيرونيموس'
    }
  },
  {
    code: 'GR',
    continent: 'europe',
    lat: 39.1,
    lon: 22.0,
    keywords: ['grèce', 'greece', 'اليونان', 'athènes', 'athens', 'acropole', 'olymp'],
    name: { fr: 'Grèce', en: 'Greece', ar: 'اليونان' },
    capital: { fr: 'Athènes', en: 'Athens', ar: 'أثينا' },
    language: { fr: 'Grec', en: 'Greek', ar: 'اليونانية' },
    currency: { fr: 'Euro (EUR)', en: 'Euro (EUR)', ar: 'اليورو (EUR)' },
    geography: {
      fr: 'Péninsule montagneuse du sud des Balkans entourée de milliers d’îles en mer Égée et Ionienne.',
      en: 'Mountainous Balkan peninsula surrounded by thousands of Aegean and Ionian islands.',
      ar: 'شبه جزيرة جبلية تحيط بها آلاف الجزر في بحري إيجة والأيوني.'
    },
    culture: {
      fr: 'Berceau de la philosophie antique, du théâtre, de la démocratie athénienne et des Jeux olympiques.',
      en: 'Cradle of ancient philosophy, theater, Athenian democracy, and the Olympic Games.',
      ar: 'مهد الفلسفة القديمة والمسرح والألعاب الأولمبية القديمة.'
    },
    monument: {
      fr: 'Parthénon de l’Acropole d’Athènes et Delphes',
      en: 'Parthenon on the Acropolis of Athens and Delphi',
      ar: 'البارثينون في أكروبوليس أثينا وموقع دلفي'
    }
  },
  {
    code: 'CH',
    continent: 'europe',
    lat: 46.8,
    lon: 8.2,
    keywords: ['suisse', 'switzerland', 'سويسرا', 'berne', 'genève', 'alpes'],
    name: { fr: 'Suisse', en: 'Switzerland', ar: 'سويسرا' },
    capital: { fr: 'Berne (ville fédérale)', en: 'Bern (federal city)', ar: 'برن' },
    language: { fr: 'Allemand, Français, Italien, Romanche', en: 'German, French, Italian, Romansh', ar: 'الألمانية، الفرنسية، الإيطالية، الرومانشية' },
    currency: { fr: 'Franc suisse (CHF)', en: 'Swiss Franc (CHF)', ar: 'الفرنك السويسري (CHF)' },
    geography: {
      fr: 'Confédération alpine château d’eau de l’Europe où naissent le Rhin et le Rhône.',
      en: 'Alpine confederation and water tower of Europe where the Rhine and Rhône originate.',
      ar: 'دولة جبلية في قلب الألب ينبع منها نهرا الراين والرون.'
    },
    culture: {
      fr: 'Haute horlogerie, neutralité diplomatique, siège d’organisations internationales et CERN.',
      en: 'Precision watchmaking, diplomatic neutrality, international organizations, and CERN.',
      ar: 'تشتهر بصناعة الساعات الدقيقة والحياد الدبلوماسي ومراكز البحث مثل سيرن.'
    },
    monument: {
      fr: 'Cervin (Matterhorn) et Vieille ville de Berne',
      en: 'Matterhorn and Old City of Bern',
      ar: 'قمة ماترهورن ومدينة برن القديمة'
    }
  },
  {
    code: 'TR',
    continent: 'europe',
    lat: 39.0,
    lon: 35.2,
    keywords: ['turquie', 'turkey', 'تركيا', 'ankara', 'istanbul', 'bosphore'],
    name: { fr: 'Turquie', en: 'Türkiye', ar: 'تركيا' },
    capital: { fr: 'Ankara', en: 'Ankara', ar: 'أنقرة' },
    language: { fr: 'Turc', en: 'Turkish', ar: 'التركية' },
    currency: { fr: 'Livre turque (TRY)', en: 'Turkish Lira (TRY)', ar: 'الليرة التركية (TRY)' },
    geography: {
      fr: 'Trait d’union transcontinental entre Europe et Asie séparées par le détroit du Bosphore.',
      en: 'Transcontinental bridge linking Europe and Asia across the Bosphorus Strait.',
      ar: 'جسر جغرافي يربط أوروبا وآسيا عبر مضيق البوسفور.'
    },
    culture: {
      fr: 'Stratification historique hittite, byzantine et ottomane, calligraphie et gastronomie.',
      en: 'Rich Hittite, Byzantine, and Ottoman heritage, calligraphy, and culinary artistry.',
      ar: 'تراث تاريخي بيزنطي وعثماني عريق وفنون الخط والمطبخ الشرقي.'
    },
    monument: {
      fr: 'Sainte-Sophie, Mosquée Bleue et Cappadoce',
      en: 'Hagia Sophia, Blue Mosque & Cappadocia',
      ar: 'آيا صوفيا والجامع الأزرق وكابادوكيا'
    }
  },

  // ASIA (8)
  {
    code: 'JP',
    continent: 'asia',
    lat: 36.2,
    lon: 138.2,
    keywords: ['japon', 'japan', 'اليابان', 'tokyo', 'kyoto', 'fuji'],
    name: { fr: 'Japon', en: 'Japan', ar: 'اليابان' },
    capital: { fr: 'Tokyo', en: 'Tokyo', ar: 'طوكيو' },
    language: { fr: 'Japonais', en: 'Japanese', ar: 'اليابانية' },
    currency: { fr: 'Yen (JPY)', en: 'Japanese Yen (JPY)', ar: 'الين الياباني (JPY)' },
    geography: {
      fr: 'Archipel volcanique du Pacifique composé de quatre îles principales dont Honshū et Hokkaidō.',
      en: 'Volcanic Pacific archipelago with four main islands including Honshu and Hokkaido.',
      ar: 'أرخبيل بركاني في المحيط الهادئ يتكون من أربع جزر رئيسية أبرزها هونشو.'
    },
    culture: {
      fr: 'Alliance d’arts millénaires (cérémonie du thé, haïku, estampes) et d’innovation technologique.',
      en: 'Harmony of ancient arts (tea ceremony, haiku, woodblock prints) and high technology.',
      ar: 'مزيج فريد بين الفنون العريقة وطقوس الشاي والابتكار التكنولوجي المتقدم.'
    },
    monument: {
      fr: 'Mont Fuji, temples de Kyoto et château de Himeji',
      en: 'Mount Fuji, Historic Kyoto & Himeji Castle',
      ar: 'جبل فوجي ومعابد كيوتو وقلعة هيميجي'
    }
  },
  {
    code: 'CN',
    continent: 'asia',
    lat: 35.8,
    lon: 104.2,
    keywords: ['chine', 'china', 'الصين', 'pékin', 'beijing', 'muraille'],
    name: { fr: 'Chine', en: 'China', ar: 'الصين' },
    capital: { fr: 'Pékin (Beijing)', en: 'Beijing', ar: 'بكين' },
    language: { fr: 'Chinois mandarin', en: 'Mandarin Chinese', ar: 'الصينية (الماندرين)' },
    currency: { fr: 'Yuan / Renminbi (CNY)', en: 'Yuan / Renminbi (CNY)', ar: 'اليوان الصيني (CNY)' },
    geography: {
      fr: 'Immense territoire allant du plateau tibétain aux bassins du Yangtsé et du fleuve Jaune.',
      en: 'Vast landscape spanning the Tibetan Plateau to the Yangtze and Yellow River basins.',
      ar: 'تمتد من هضبة التبت إلى أحواض نهري اليانغتسي والنهر الأصفر.'
    },
    culture: {
      fr: 'Civilisation multimillénaire à l’origine du papier, de la boussole, de la soie et de la porcelaine.',
      en: 'Millennia-old civilization behind papermaking, the compass, silk, and porcelain.',
      ar: 'حضارة ضاربة في القدم ابتكرت الورق والبوصلة والحرير والخزف.'
    },
    monument: {
      fr: 'Grande Muraille et Cité interdite de Pékin',
      en: 'Great Wall and Forbidden City of Beijing',
      ar: 'سور الصين العظيم والمدينة المحرمة في بكين'
    }
  },
  {
    code: 'IN',
    continent: 'asia',
    lat: 21.0,
    lon: 78.9,
    keywords: ['inde', 'india', 'الهند', 'new delhi', 'taj mahal', 'gange'],
    name: { fr: 'Inde', en: 'India', ar: 'الهند' },
    capital: { fr: 'New Delhi', en: 'New Delhi', ar: 'نيودلهي' },
    language: { fr: 'Hindi, Anglais (+21 langues constitutionnelles)', en: 'Hindi, English (+21 scheduled languages)', ar: 'الهندية، الإنجليزية' },
    currency: { fr: 'Roupie indienne (INR)', en: 'Indian Rupee (INR)', ar: 'الروبية الهندية (INR)' },
    geography: {
      fr: 'Sous-continent encadré au nord par l’Himalaya et baigné par l’océan Indien.',
      en: 'Subcontinent framed by the Himalayas in the north and the Indian Ocean.',
      ar: 'شبه قارة تحدها جبال الهيمالايا شمالاً والمحيط الهندي جنوباً.'
    },
    culture: {
      fr: 'Contributions historiques aux mathématiques (système décimal), épices, musique et cinéma.',
      en: 'Historic contributions to mathematics (decimal system), spices, classical arts, and cinema.',
      ar: 'إسهامات تاريخية كبرى في الرياضيات والأدب والتوابل والفنون.'
    },
    monument: {
      fr: 'Taj Mahal d’Agra et Qutb Minar',
      en: 'Taj Mahal in Agra and Qutb Minar',
      ar: 'تاج محل في أغرا ومنارة قطب منار'
    }
  },
  {
    code: 'KR',
    continent: 'asia',
    lat: 36.5,
    lon: 127.9,
    keywords: ['corée', 'korea', 'كوريا', 'séoul', 'seoul', 'hangul'],
    name: { fr: 'Corée du Sud', en: 'South Korea', ar: 'كوريا الجنوبية' },
    capital: { fr: 'Séoul', en: 'Seoul', ar: 'سيول' },
    language: { fr: 'Coréen', en: 'Korean', ar: 'الكورية' },
    currency: { fr: 'Won sud-coréen (KRW)', en: 'South Korean Won (KRW)', ar: 'الوون الكوري (KRW)' },
    geography: {
      fr: 'Moitié méridionale de la péninsule coréenne entre mer Jaune et mer de l’Est.',
      en: 'Southern half of the Korean Peninsula bordered by rugged mountains and islands.',
      ar: 'تشغل النصف الجنوبي من شبه الجزيرة الكورية وتتميز بتضاريسها الجبلية.'
    },
    culture: {
      fr: 'Alphabet scientifique Hangul créé au XVe siècle, céramique céladon et rayonnement culturel mondial.',
      en: '15th-century Hangul script, celadon ceramics, kimchi heritage, and global cinema/music.',
      ar: 'أبجدية الهانغول المبتكرة في القرن الخامس عشر وتراث خزفي وثقافي عالمي.'
    },
    monument: {
      fr: 'Palais Gyeongbokgung et grotte de Seokguram',
      en: 'Gyeongbokgung Palace and Seokguram Grotto',
      ar: 'قصر غيونغبوك وكهف سوكغورام'
    }
  },
  {
    code: 'SA',
    continent: 'asia',
    lat: 23.9,
    lon: 45.1,
    keywords: ['arabie saoudite', 'saudi arabia', 'السعودية', 'riyad', 'mecque', 'médine', 'hégra'],
    name: { fr: 'Arabie saoudite', en: 'Saudi Arabia', ar: 'المملكة العربية السعودية' },
    capital: { fr: 'Riyad', en: 'Riyadh', ar: 'الرياض' },
    language: { fr: 'Arabe', en: 'Arabic', ar: 'العربية' },
    currency: { fr: 'Riyal saoudien (SAR)', en: 'Saudi Riyal (SAR)', ar: 'الريال السعودي (SAR)' },
    geography: {
      fr: 'Occupe la majeure partie de la péninsule Arabique entre la mer Rouge et le golfe Arabo-Persique.',
      en: 'Spans most of the Arabian Peninsula between the Red Sea and the Persian/Arabian Gulf.',
      ar: 'تمتد على معظم شبه الجزيرة العربية بين البحر الأحمر والخليج العربي.'
    },
    culture: {
      fr: 'Berceau de l’islam, poésie arabe classique, routes caravanières de l’encens et hospitalité.',
      en: 'Birthplace of Islam, classical Arabic poetry, ancient incense trade routes, and hospitality.',
      ar: 'مهبط الوحي ومهد الشعر العربي الفصيح وطرق التجارة القديمة.'
    },
    monument: {
      fr: 'Site nabatéen de Hégra (Al-Ula) et quartier d’At-Turaif à Diriyah',
      en: 'Hegra Archaeological Site (AlUla) and At-Turaif in Diriyah',
      ar: 'موقع الحِجر الأثري في العلا وحي الطريف بالدرعية'
    }
  },
  {
    code: 'AE',
    continent: 'asia',
    lat: 24.3,
    lon: 54.4,
    keywords: ['émirats', 'emirates', 'الإمارات', 'abou dabi', 'abu dhabi', 'dubaï', 'burj'],
    name: { fr: 'Émirats arabes unis', en: 'United Arab Emirates', ar: 'الإمارات العربية المتحدة' },
    capital: { fr: 'Abou Dabi', en: 'Abu Dhabi', ar: 'أبوظبي' },
    language: { fr: 'Arabe', en: 'Arabic', ar: 'العربية' },
    currency: { fr: 'Dirham émirati (AED)', en: 'UAE Dirham (AED)', ar: 'الدرهم الإماراتي (AED)' },
    geography: {
      fr: 'Fédération de sept émirats sur la côte sud-est du golfe Arabo-Persique et du golfe d’Oman.',
      en: 'Federation of seven emirates along the southeastern Arabian Peninsula.',
      ar: 'اتحاد يضم سبع إمارات على الساحل الجنوبي الشرقي للخليج العربي وبحر عُمان.'
    },
    culture: {
      fr: 'Patrimoine maritime perlier, oasis d’Al-Aïn, fauconnerie et architecture contemporaine.',
      en: 'Pearl-diving maritime heritage, Al Ain oases, falconry, and bold contemporary architecture.',
      ar: 'تراث الغوص على اللؤلؤ وواحات العين والصقارة والعمارة الحديثة.'
    },
    monument: {
      fr: 'Grande Mosquée Cheikh Zayed et Burj Khalifa',
      en: 'Sheikh Zayed Grand Mosque and Burj Khalifa',
      ar: 'جامع الشيخ زايد الكبير وبرج خليفة'
    }
  },
  {
    code: 'JO',
    continent: 'asia',
    lat: 31.2,
    lon: 36.5,
    keywords: ['jordanie', 'jordan', 'الأردن', 'amman', 'pétra', 'petra', 'mer morte'],
    name: { fr: 'Jordanie', en: 'Jordan', ar: 'الأردن' },
    capital: { fr: 'Amman', en: 'Amman', ar: 'عمّان' },
    language: { fr: 'Arabe', en: 'Arabic', ar: 'العربية' },
    currency: { fr: 'Dinar jordanien (JOD)', en: 'Jordanian Dinar (JOD)', ar: 'الدينار الأردني (JOD)' },
    geography: {
      fr: 'Entre la vallée du Jourdain, la mer Morte (point émergé le plus bas sur Terre) et le Wadi Rum.',
      en: 'Home to the Jordan Valley, the Dead Sea (lowest land elevation on Earth), and Wadi Rum.',
      ar: 'تضم وادي الأردن والبحر الميت (أخفض نقطة يابسة على الأرض) ووادي رم.'
    },
    culture: {
      fr: 'Carrefour antique des civilisations nabatéenne, romaine et omeyyade, célèbre pour le mansaf.',
      en: 'Crossroads of Nabataean, Roman, and Umayyad heritage, renowned for Mansaf hospitality.',
      ar: 'ملتقى الحضارات النبطية والرومانية والأموية، وتشتهر بطبق المنسف التراثي.'
    },
    monument: {
      fr: 'Cité antique taillée dans la roche de Pétra',
      en: 'Rock-carved Nabataean city of Petra',
      ar: 'مدينة البتراء الوردية المنحوتة في الصخر'
    }
  },
  {
    code: 'ID',
    continent: 'asia',
    lat: -2.5,
    lon: 118.0,
    keywords: ['indonésie', 'indonesia', 'إندونيسيا', 'jakarta', 'borobudur', 'java'],
    name: { fr: 'Indonésie', en: 'Indonesia', ar: 'إندونيسيا' },
    capital: { fr: 'Jakarta', en: 'Jakarta', ar: 'جاكرتا' },
    language: { fr: 'Indonésien (Bahasa Indonesia)', en: 'Indonesian', ar: 'الإندونيسية' },
    currency: { fr: 'Roupie indonésienne (IDR)', en: 'Indonesian Rupiah (IDR)', ar: 'الروبية الإندونيسية (IDR)' },
    geography: {
      fr: 'Plus vaste État archipélagique du monde avec plus de 17 000 îles entre océans Indien et Pacifique.',
      en: 'World’s largest archipelagic state spanning over 17,000 islands across the Equator.',
      ar: 'أكبر دولة أرخبيلية في العالم تضم أكثر من 17 ألف جزيرة بين المحيطين الهندي والهادئ.'
    },
    culture: {
      fr: 'Tissus en batik, orchestres de gamelan, théâtre d’ombres wayang et routes historiques des épices.',
      en: 'Batik textiles, gamelan orchestras, wayang shadow puppetry, and historic Spice Islands.',
      ar: 'فن الباتيك وموسيقى الغاميلان وتاريخ جزر التوابل الشهيرة.'
    },
    monument: {
      fr: 'Ensemble de Borobudur et Prambanan',
      en: 'Borobudur and Prambanan Temple Compounds',
      ar: 'معبدا بوروبودور وبرامبانان'
    }
  },

  // NORTH AMERICA (4)
  {
    code: 'US',
    continent: 'north_america',
    lat: 39.5,
    lon: -98.5,
    keywords: ['états-unis', 'united states', 'الولايات المتحدة', 'washington', 'new york', 'canyon'],
    name: { fr: 'États-Unis', en: 'United States', ar: 'الولايات المتحدة' },
    capital: { fr: 'Washington, D.C.', en: 'Washington, D.C.', ar: 'واشنطن العاصمة' },
    language: { fr: 'Anglais (de facto)', en: 'English (de facto)', ar: 'الإنجليزية' },
    currency: { fr: 'Dollar américain (USD)', en: 'US Dollar (USD)', ar: 'الدولار الأمريكي (USD)' },
    geography: {
      fr: 'De l’Atlantique au Pacifique à travers les Appalaches, le Mississippi et les Rocheuses.',
      en: 'Spans from the Atlantic to the Pacific across the Appalachians, Mississippi, and Rockies.',
      ar: 'تمتد من الأطلسي إلى الهادئ عبر جبال الأبلاش وحوض المسيسيبي وجبال روكي.'
    },
    culture: {
      fr: 'Berceau du jazz, d’Hollywood, de l’exploration spatiale Apollo et de grandes innovations numériques.',
      en: 'Birthplace of jazz, Hollywood cinema, Apollo space exploration, and computing breakthroughs.',
      ar: 'موطن موسيقى الجاز والسينما العالمية وبرنامج أبولو للفضاء وابتكارات الحوسبة.'
    },
    monument: {
      fr: 'Statue de la Liberté et Parc national du Grand Canyon',
      en: 'Statue of Liberty and Grand Canyon National Park',
      ar: 'تمثال الحرية ومنتزه غراند كانيون'
    }
  },
  {
    code: 'CA',
    continent: 'north_america',
    lat: 56.1,
    lon: -106.3,
    keywords: ['canada', 'كندا', 'ottawa', 'montréal', 'niagara'],
    name: { fr: 'Canada', en: 'Canada', ar: 'كندا' },
    capital: { fr: 'Ottawa', en: 'Ottawa', ar: 'أوتاوا' },
    language: { fr: 'Anglais, Français', en: 'English, French', ar: 'الإنجليزية، الفرنسية' },
    currency: { fr: 'Dollar canadien (CAD)', en: 'Canadian Dollar (CAD)', ar: 'الدولار الكندي (CAD)' },
    geography: {
      fr: 'Deuxième plus grand pays du monde par sa superficie, doté du plus long littoral maritime.',
      en: 'Second-largest country by total area, featuring the world’s longest coastline.',
      ar: 'ثاني أكبر دولة في العالم مساحةً وتملك أطول ساحل بحري على الإطلاق.'
    },
    culture: {
      fr: 'Bilinguisme franco-anglais, patrimoines autochtones, hockey sur glace et grands espaces.',
      en: 'English-French bilingualism, Indigenous heritage, ice hockey, and vast national parks.',
      ar: 'تعددية ثقافية وثنائية لغوية وتراث السكان الأصليين والمنتزهات الطبيعية الشاسعة.'
    },
    monument: {
      fr: 'Parc national Banff et Vieux-Québec',
      en: 'Banff National Park and Historic District of Old Québec',
      ar: 'منتزه بانف الوطني وحي كيبيك التاريخي'
    }
  },
  {
    code: 'MX',
    continent: 'north_america',
    lat: 23.6,
    lon: -102.5,
    keywords: ['mexique', 'mexico', 'المكسيك', 'maya', 'aztèque', 'chichén'],
    name: { fr: 'Mexique', en: 'Mexico', ar: 'المكسيك' },
    capital: { fr: 'Mexico', en: 'Mexico City', ar: 'مكسيكو سيتي' },
    language: { fr: 'Espagnol (+ langues autochtones nationales)', en: 'Spanish (+68 Indigenous languages)', ar: 'الإسبانية ولغات أصلية' },
    currency: { fr: 'Peso mexicain (MXN)', en: 'Mexican Peso (MXN)', ar: 'البيزو المكسيكي (MXN)' },
    geography: {
      fr: 'Entre le golfe du Mexique et le Pacifique, dominé par les cordillères de la Sierra Madre.',
      en: 'Framed by the Gulf of Mexico and the Pacific Ocean across high Sierra Madre plateaus.',
      ar: 'تقع بين خليج المكسيك والمحيط الهادئ وتخترقها سلاسل سييرا مادري الجبلية.'
    },
    culture: {
      fr: 'Héritier des civilisations olmèque, maya et aztèque; cuisine traditionnelle classée à l’UNESCO.',
      en: 'Heir to Olmec, Maya, and Aztec civilizations with UNESCO-recognized traditional cuisine.',
      ar: 'وريث حضارات المايا والأزتك، ومطبخه التقليدي مدرج ضمن تراث اليونسكو.'
    },
    monument: {
      fr: 'Chichén Itzá et Cité préhispanique de Teotihuacan',
      en: 'Chichén Itzá and Pre-Hispanic City of Teotihuacan',
      ar: 'تشيتشن إيتزا ومدينة تيوتيهواكان الأثرية'
    }
  },
  {
    code: 'CU',
    continent: 'north_america',
    lat: 21.5,
    lon: -79.5,
    keywords: ['cuba', 'كوبا', 'havane', 'havana', 'caraïbes'],
    name: { fr: 'Cuba', en: 'Cuba', ar: 'كوبا' },
    capital: { fr: 'La Havane', en: 'Havana', ar: 'هافانا' },
    language: { fr: 'Espagnol', en: 'Spanish', ar: 'الإسبانية' },
    currency: { fr: 'Peso cubain (CUP)', en: 'Cuban Peso (CUP)', ar: 'البيزو الكوبي (CUP)' },
    geography: {
      fr: 'Plus grande île des Grandes Antilles, à l’entrée du golfe du Mexique dans la mer des Caraïbes.',
      en: 'Largest island of the Greater Antilles at the confluence of the Caribbean and Gulf of Mexico.',
      ar: 'أكبر جزر الأنتيل الكبرى عند مدخل خليج المكسيك في البحر الكاريبي.'
    },
    culture: {
      fr: 'Riche patrimoine musical (son cubain, mambo), architecture coloniale et littérature caribéenne.',
      en: 'Vibrant musical heritage (Cuban son, mambo), colonial architecture, and Caribbean literature.',
      ar: 'تراث موسيقي غني وعمارة تاريخية عريقة في قلب الكاريبي.'
    },
    monument: {
      fr: 'Vieille ville de La Havane et vallée de Viñales',
      en: 'Old Havana and Viñales Valley',
      ar: 'هافانا القديمة ووادي فيناليس'
    }
  },

  // SOUTH AMERICA (5)
  {
    code: 'BR',
    continent: 'south_america',
    lat: -14.2,
    lon: -51.9,
    keywords: ['brésil', 'brazil', 'البرازيل', 'brasília', 'amazon', 'rio'],
    name: { fr: 'Brésil', en: 'Brazil', ar: 'البرازيل' },
    capital: { fr: 'Brasília', en: 'Brasília', ar: 'برازيليا' },
    language: { fr: 'Portugais', en: 'Portuguese', ar: 'البرتغالية' },
    currency: { fr: 'Réal brésilien (BRL)', en: 'Brazilian Real (BRL)', ar: 'الريال البرازيلي (BRL)' },
    geography: {
      fr: 'Plus vaste pays d’Amérique du Sud, abritant la majeure partie du bassin et de la forêt amazonienne.',
      en: 'Largest South American nation, home to most of the Amazon River basin and rainforest.',
      ar: 'أكبر دول أمريكا الجنوبية وتضم الجزء الأكبر من حوض وغابات الأمازون.'
    },
    culture: {
      fr: 'Musique bossa nova et samba, architecture moderniste d’Oscar Niemeyer et passion du football.',
      en: 'Bossa nova and samba music, Oscar Niemeyer’s modernist architecture, and football history.',
      ar: 'موسيقى البوسا نوفا والسامبا وعمارة أوسكار نيماير وتاريخ كروي عريق.'
    },
    monument: {
      fr: 'Christ Rédempteur de Rio et Chutes d’Iguaçu',
      en: 'Christ the Redeemer in Rio and Iguaçu Falls',
      ar: 'تمثال المسيح الفادي في ريو وشلالات إيغواسو'
    }
  },
  {
    code: 'AR',
    continent: 'south_america',
    lat: -38.4,
    lon: -63.6,
    keywords: ['argentine', 'argentina', 'الأرجنتين', 'buenos aires', 'patagonie', 'andes'],
    name: { fr: 'Argentine', en: 'Argentina', ar: 'الأرجنتين' },
    capital: { fr: 'Buenos Aires', en: 'Buenos Aires', ar: 'بوينس آيرس' },
    language: { fr: 'Espagnol', en: 'Spanish', ar: 'الإسبانية' },
    currency: { fr: 'Peso argentin (ARS)', en: 'Argentine Peso (ARS)', ar: 'البيزو الأرجنتيني (ARS)' },
    geography: {
      fr: 'Des plaines fertiles de la Pampa aux glaciers de Patagonie et au sommet de l’Aconcagua (6 961 m).',
      en: 'Spans fertile Pampas plains, Patagonian glaciers, and Aconcagua (6,961 m) in the Andes.',
      ar: 'تمتد من سهول البامبا إلى أنهار باتاغونيا الجليدية وقمة أكونكاغوا في الأنديز.'
    },
    culture: {
      fr: 'Tango du Río de la Plata, littérature (Borges, Cortázar), culture gaucho et maté.',
      en: 'Río de la Plata tango, Jorge Luis Borges’ literature, gaucho traditions, and mate.',
      ar: 'رقصة التانغو وأدب خورخي لويس بورخيس وثقافة المتة التقليدية.'
    },
    monument: {
      fr: 'Glacier Perito Moreno et Parc national d’Iguazú',
      en: 'Perito Moreno Glacier and Iguazú National Park',
      ar: 'نهر بيريتو مورينو الجليدي وشلالات إجوازو'
    }
  },
  {
    code: 'PE',
    continent: 'south_america',
    lat: -9.2,
    lon: -75.0,
    keywords: ['pérou', 'peru', 'بيرو', 'lima', 'machu picchu', 'inca', 'cusco'],
    name: { fr: 'Pérou', en: 'Peru', ar: 'بيرو' },
    capital: { fr: 'Lima', en: 'Lima', ar: 'ليما' },
    language: { fr: 'Espagnol, Quechua, Aymara', en: 'Spanish, Quechua, Aymara', ar: 'الإسبانية، الكيتشوا، الأيمارا' },
    currency: { fr: 'Sol péruvien (PEN)', en: 'Peruvian Sol (PEN)', ar: 'السول البيروفي (PEN)' },
    geography: {
      fr: 'Réunit la côte pacifique aride, les hauts sommets andins et les sources de l’Amazone.',
      en: 'Unites an arid Pacific coast, soaring Andean peaks, and Amazon headwaters.',
      ar: 'تجمع بين ساحل المحيط الهادئ الجاف وقمم الأنديز الشاهقة ومنابع الأمازون.'
    },
    culture: {
      fr: 'Foyer des civilisations Caral, Nazca et Inca, réputé aujourd’hui pour sa gastronomie variée.',
      en: 'Heartland of Caral, Nazca, and Inca civilizations with world-renowned culinary diversity.',
      ar: 'موطن حضارات كارال ونازكا والإنكا وتشتهر اليوم بتنوع مطبخها.'
    },
    monument: {
      fr: 'Sanctuaire historique de Machu Picchu et Cusco',
      en: 'Historic Sanctuary of Machu Picchu and Cusco',
      ar: 'مدينة ماتشو بيتشو التاريخية وكوسكو'
    }
  },
  {
    code: 'CL',
    continent: 'south_america',
    lat: -33.4,
    lon: -70.6,
    keywords: ['chili', 'chile', 'تشيلي', 'santiago', 'atacama', 'pâques'],
    name: { fr: 'Chili', en: 'Chile', ar: 'تشيلي' },
    capital: { fr: 'Santiago', en: 'Santiago', ar: 'سانتياغو' },
    language: { fr: 'Espagnol', en: 'Spanish', ar: 'الإسبانية' },
    currency: { fr: 'Peso chilien (CLP)', en: 'Chilean Peso (CLP)', ar: 'البيزو التشيلي (CLP)' },
    geography: {
      fr: 'Ruban long de plus de 4 200 km entre les Andes et le Pacifique, du désert d’Atacama au cap Horn.',
      en: 'Over 4,200 km strip between the Andes and Pacific, from the Atacama Desert to Cape Horn.',
      ar: 'شريط ساحلي يتجاوز طوله 4200 كم بين جبال الأنديز والهادئ من صحراء أتاكاما إلى كيب هورن.'
    },
    culture: {
      fr: 'Poésie récompensée par deux prix Nobel (Gabriela Mistral, Pablo Neruda) et grands observatoires astronomiques.',
      en: 'Two Nobel Literature laureates (Mistral, Neruda) and world-leading astronomical observatories.',
      ar: 'تشتهر بشعرائها الحائزين على نوبل ومراصدها الفلكية العالمية في أتاكاما.'
    },
    monument: {
      fr: 'Parc national de Rapa Nui (Île de Pâques) et Torres del Paine',
      en: 'Rapa Nui National Park (Easter Island) and Torres del Paine',
      ar: 'تماثيل جزيرة القيامة ومنتزه توريس ديل باين'
    }
  },
  {
    code: 'CO',
    continent: 'south_america',
    lat: 4.6,
    lon: -74.1,
    keywords: ['colombie', 'colombia', 'كولومبيا', 'bogota', 'carthagène', 'garcía márquez'],
    name: { fr: 'Colombie', en: 'Colombia', ar: 'كولومبيا' },
    capital: { fr: 'Bogotá', en: 'Bogotá', ar: 'بوغوتا' },
    language: { fr: 'Espagnol', en: 'Spanish', ar: 'الإسبانية' },
    currency: { fr: 'Peso colombien (COP)', en: 'Colombian Peso (COP)', ar: 'البيزو الكولومبي (COP)' },
    geography: {
      fr: 'Seul pays d’Amérique du Sud bordé à la fois par l’océan Pacifique et la mer des Caraïbes.',
      en: 'Only South American nation with coastlines on both the Pacific Ocean and Caribbean Sea.',
      ar: 'الدولة الوحيدة في أمريكا الجنوبية التي تطل على المحيط الهادئ والبحر الكاريبي معاً.'
    },
    culture: {
      fr: 'Réalisme magique de Gabriel García Márquez, culture du café andin et orfèvrerie précolombienne.',
      en: 'Gabriel García Márquez’s magical realism, Andean coffee landscape, and pre-Columbian goldwork.',
      ar: 'أدب غابرييل غارسيا ماركيز ومزارع البن الأنديزية وصياغة الذهب التاريخية.'
    },
    monument: {
      fr: 'Ville fortifiée de Carthagène des Indes',
      en: 'Walled Port City of Cartagena de Indias',
      ar: 'مدينة قرطاجنة التاريخية المحصنة'
    }
  },

  // OCEANIA (2)
  {
    code: 'AU',
    continent: 'oceania',
    lat: -25.3,
    lon: 133.8,
    keywords: ['australie', 'australia', 'أستراليا', 'canberra', 'sydney', 'barrière de corail'],
    name: { fr: 'Australie', en: 'Australia', ar: 'أستراليا' },
    capital: { fr: 'Canberra', en: 'Canberra', ar: 'كانبرا' },
    language: { fr: 'Anglais (de facto)', en: 'English (de facto)', ar: 'الإنجليزية' },
    currency: { fr: 'Dollar australien (AUD)', en: 'Australian Dollar (AUD)', ar: 'الدولار الأسترالي (AUD)' },
    geography: {
      fr: 'État-continent entouré par les océans Indien et Pacifique, abritant l’Outback et la Grande Barrière.',
      en: 'Island continent framed by the Indian and Pacific Oceans, home to the Outback and Great Barrier Reef.',
      ar: 'دولة قارة تحيط بها مياه المحيطين الهندي والهادئ وتضم الحيد المرجاني العظيم.'
    },
    culture: {
      fr: 'Cultures aborigènes parmi les plus anciennes continues de l’humanité et vie côtière dynamique.',
      en: 'Home to Earth’s oldest continuous Indigenous cultures alongside vibrant modern cities.',
      ar: 'تحتضن واحدة من أقدم الثقافات الأصلية المستمرة في التاريخ إلى جانب مدنها الحديثة.'
    },
    monument: {
      fr: 'Opéra de Sydney, Uluru et Grande Barrière de corail',
      en: 'Sydney Opera House, Uluru & Great Barrier Reef',
      ar: 'دار أوبرا سيدني وصخرة أولورو والحيد المرجاني العظيم'
    }
  },
  {
    code: 'NZ',
    continent: 'oceania',
    lat: -41.3,
    lon: 174.8,
    keywords: ['nouvelle-zélande', 'new zealand', 'نيوزيلندا', 'wellington', 'maori', 'auckland'],
    name: { fr: 'Nouvelle-Zélande', en: 'New Zealand', ar: 'نيوزيلندا' },
    capital: { fr: 'Wellington', en: 'Wellington', ar: 'ويلينغتون' },
    language: { fr: 'Anglais, Māori, Langue des signes NZ', en: 'English, Māori, NZ Sign Language', ar: 'الإنجليزية، الماورية' },
    currency: { fr: 'Dollar néo-zélandais (NZD)', en: 'New Zealand Dollar (NZD)', ar: 'الدولار النيوزيلندي (NZD)' },
    geography: {
      fr: 'Deux grandes îles du Pacifique Sud mêlant volcans géothermiques, fjords et Alpes du Sud.',
      en: 'Two main South Pacific islands combining geothermal volcanoes, fjords, and Southern Alps.',
      ar: 'جزيرتان رئيسيتان في جنوب المحيط الهادئ تجمعان البراكين والمضائق وجبال الألب الجنوبية.'
    },
    culture: {
      fr: 'Culture māorie (Aotearoa, haka), pionnière du droit de vote des femmes (1893) et du rugby.',
      en: 'Māori heritage (Aotearoa, haka), first nation to enact women’s suffrage (1893), and rugby legend.',
      ar: 'تراث الماوري العريق وأول دولة منحت المرأة حق التصويت عام 1893.'
    },
    monument: {
      fr: 'Fjord de Milford Sound et Parc national de Tongariro',
      en: 'Milford Sound (Te Wahipounamu) and Tongariro National Park',
      ar: 'مضيق ميلفورد ومنتزه تونغاريرو الوطني'
    }
  },

  // ANTARCTICA (1)
  {
    code: 'AQ',
    continent: 'antarctica',
    lat: -77.8,
    lon: 166.7,
    keywords: ['antarctique', 'antarctica', 'القطبية الجنوبية', 'pôle sud', 'south pole', 'amundsen', 'vinson'],
    name: { fr: 'Territoire du Traité sur l’Antarctique', en: 'Antarctic Treaty Territory', ar: 'إقليم معاهدة القارة القطبية الجنوبية' },
    capital: { fr: 'Aucune (stations scientifiques internationales)', en: 'None (international research stations)', ar: 'لا توجد عاصمة (محطات أبحاث علمية دولية)' },
    language: { fr: 'Coopération internationale (FR, EN, ES, RU…)', en: 'International cooperation (EN, FR, ES, RU…)', ar: 'لغات البعثات العلمية الدولية' },
    currency: { fr: 'Aucune monnaie officielle', en: 'No official currency', ar: 'لا توجد عملة رسمية' },
    geography: {
      fr: 'Continent glacé du pôle Sud renfermant près de 70 % des réserves mondiales d’eau douce.',
      en: 'Ice-covered South Pole continent holding roughly 70% of Earth’s freshwater reserves.',
      ar: 'قارة جليدية حول القطب الجنوبي تختزن نحو 70% من المياه العذبة على كوكب الأرض.'
    },
    culture: {
      fr: 'Réserve naturelle dédiée à la paix et à la science par le Traité sur l’Antarctique (signé en 1959).',
      en: 'Natural reserve devoted to peace and science under the 1959 Antarctic Treaty.',
      ar: 'محمية طبيعية مكرسة للسلام والبحث العلمي بموجب معاهدة أنتاركتيكا عام 1959.'
    },
    monument: {
      fr: 'Pôle Sud géographique (Amundsen-Scott) et Massif Vinson (4 892 m)',
      en: 'Geographic South Pole Station and Mount Vinson (4,892 m)',
      ar: 'محطة القطب الجنوبي الجغرافي وقمة جبل فينسون (4892 م)'
    }
  }
];

/**
 * Complete undivided coastal & terrestrial outline of the Kingdom of Morocco (Tangier/Saïdia to Dakhla/Lagouira)
 */
export const MOROCCO_OUTLINE_COORDS = [
  [35.79, -5.92], // Cap Spartel / Tangier
  [35.89, -5.32], // Strait of Gibraltar
  [35.25, -3.93], // Al Hoceïma
  [35.17, -2.93], // Nador
  [35.09, -2.21], // Saïdia
  [34.68, -1.91], // Oujda
  [32.11, -1.23], // Figuig
  [31.05, -3.98], // Merzouga / Tafilalet
  [29.82, -5.72], // M'Hamid El Ghizlane
  [28.70, -8.67], // Draa border
  [27.67, -8.67], // Tindouf sector border
  [26.00, -8.67],
  [26.00, -12.00],
  [21.34, -13.00],
  [21.34, -16.95],
  [20.77, -17.05], // Lagouira
  [22.10, -16.75],
  [23.71, -15.93], // Dakhla Peninsula
  [26.13, -14.48], // Cap Boujdour
  [27.15, -13.20], // Laâyoune
  [27.94, -12.92], // Tarfaya
  [29.38, -10.17], // Sidi Ifni
  [30.42, -9.60],  // Agadir
  [31.51, -9.77],  // Essaouira
  [32.30, -9.24],  // Safi
  [33.25, -8.50],  // El Jadida
  [33.59, -7.62],  // Casablanca
  [34.02, -6.84],  // Rabat
  [34.26, -6.58],  // Kénitra
  [35.19, -6.15],  // Larache
  [35.79, -5.92]   // Close at Cap Spartel
];

export const MOROCCO_TRAIL_STAGES = [
  {
    id: 'stage_nord',
    lat: 35.57,
    lon: -5.55,
    subcategories: ['morocco_geography', 'personalities'],
    keywords: ['tanger', 'tangier', 'طنجة', 'tétouan', 'chefchaouen', 'spartel', 'battuta', 'rif', 'gibraltar'],
    title: { fr: '1. Tanger, Tétouan & Chefchaouen', en: '1. Tangier, Tétouan & Chefchaouen', ar: '1. طنجة وتطوان وشفشاون' },
    subtitle: { fr: 'Porte du Détroit, perle bleue du Rif et voyage d’Ibn Battuta', en: 'Gateway of the Strait, Blue Pearl of the Rif & Ibn Battuta', ar: 'بوابة المضيق والجوهرة الزرقاء ومسقط رأس ابن بطوطة' }
  },
  {
    id: 'stage_rabat',
    lat: 34.02,
    lon: -6.84,
    subcategories: ['imperial_cities', 'monuments'],
    keywords: ['rabat', 'الرباط', 'salé', 'hassan', 'oudaya', 'chellah', 'bouregreg', 'capitale'],
    title: { fr: '2. Rabat-Salé — Capitale Royale', en: '2. Rabat-Salé — Royal Capital', ar: '2. الرباط وسلا — عاصمة المملكة' },
    subtitle: { fr: 'Tour Hassan, Kasbah des Oudayas, Chellah et estuaire du Bouregreg', en: 'Hassan Tower, Kasbah of the Udayas, Chellah & Bouregreg', ar: 'صومعة حسان وقصبة الأوداية وشالة ومصب أبي رقراق' }
  },
  {
    id: 'stage_fes',
    lat: 34.03,
    lon: -5.00,
    subcategories: ['dynasties', 'morocco_history', 'heritage'],
    keywords: ['fès', 'fez', 'فاس', 'meknès', 'مكناس', 'quaraouiyine', 'القرويين', 'volubilis', 'وليلي', 'idriss'],
    title: { fr: '3. Fès, Meknès & Volubilis', en: '3. Fez, Meknès & Volubilis', ar: '3. فاس ومكناس ووليلي' },
    subtitle: { fr: 'Université Al Quaraouiyine, Bab Mansour et cités impériales millénaires', en: 'Al Quaraouiyine University, Bab Mansour & ancient Volubilis', ar: 'جامعة القرويين وباب المنصور وآثار وليلي العريقة' }
  },
  {
    id: 'stage_casa',
    lat: 33.59,
    lon: -7.62,
    subcategories: ['monuments', 'morocco_sport'],
    keywords: ['casablanca', 'الدار البيضاء', 'hassan ii', 'el jadida', 'mazagan', 'atlantique'],
    title: { fr: '4. Casablanca & Littoral Atlantique', en: '4. Casablanca & Atlantic Coast', ar: '4. الدار البيضاء والساحل الأطلسي' },
    subtitle: { fr: 'Mosquée Hassan II, métropole économique et cité portugaise de Mazagan', en: 'Hassan II Mosque, economic metropolis & historic Mazagan', ar: 'مسجد الحسن الثاني والحاضرة الاقتصادية ومدينة الجديدة' }
  },
  {
    id: 'stage_marrakech',
    lat: 31.63,
    lon: -8.00,
    subcategories: ['imperial_cities', 'morocco_music', 'morocco_gastronomy'],
    keywords: ['marrakech', 'مراكش', 'koutoubia', 'jemaa', 'essaouira', 'الصويرة', 'toubkal', 'توبقال', 'gnaoua'],
    title: { fr: '5. Marrakech, Essaouira & Haut Atlas', en: '5. Marrakech, Essaouira & High Atlas', ar: '5. مراكش والصويرة والأطلس الكبير' },
    subtitle: { fr: 'Koutoubia, Jemaa el-Fna, Mogador et sommet du Jbel Toubkal (4 167 m)', en: 'Koutoubia, Jemaa el-Fna, Essaouira & Mount Toubkal (4,167 m)', ar: 'الكتبية وجامع الفنا والصويرة وقمة جبل توبقال' }
  },
  {
    id: 'stage_draa',
    lat: 30.92,
    lon: -6.90,
    subcategories: ['heritage', 'traditions'],
    keywords: ['ouarzazate', 'ورزازات', 'benhaddou', 'بن حدو', 'drâa', 'tafilalet', 'merzouga', 'kasbah', 'oasis'],
    title: { fr: '6. Ouarzazate & Oasis du Drâa-Tafilalet', en: '6. Ouarzazate & Drâa-Tafilalet Oases', ar: '6. ورزازات وواحات درعة تافيلالت' },
    subtitle: { fr: 'Ksar Aït Benhaddou, route des mille kasbahs et palmeraies historiques', en: 'Ksar Aït Benhaddou, Route of a Thousand Kasbahs & palm oases', ar: 'قصر آيت بن حدو وطريق القصبات وواحات النخيل' }
  },
  {
    id: 'stage_souss',
    lat: 30.42,
    lon: -9.60,
    subcategories: ['amazigh_culture', 'morocco_gastronomy'],
    keywords: ['agadir', 'أكادير', 'souss', 'سوس', 'argan', 'أركان', 'amazigh', 'tifinagh', 'taliouine', 'amlou'],
    title: { fr: '7. Agadir, Souss-Massa & Arganeraie', en: '7. Agadir, Souss-Massa & Argan Biosphere', ar: '7. أكادير وسوس ماسة ومجال الأركان' },
    subtitle: { fr: 'Patrimoine amazigh, réserve biosphère de l’arganier et safran de Taliouine', en: 'Amazigh heritage, UNESCO Argan biosphere & Taliouine saffron', ar: 'التراث الأمازيغي ومحمية شجر الأركان وزعفران تالوين' }
  },
  {
    id: 'stage_sahara',
    lat: 25.4,
    lon: -14.6,
    subcategories: ['regions', 'traditions', 'morocco_geography'],
    keywords: ['laâyoune', 'العيون', 'dakhla', 'الداخلة', 'sahara', 'الصحراء', 'tarfaya', 'hassani', 'lagouira'],
    title: { fr: '8. Laâyoune, Dakhla & Sahara Marocain', en: '8. Laâyoune, Dakhla & Moroccan Sahara', ar: '8. العيون والداخلة والصحراء المغربية' },
    subtitle: { fr: 'Culture hassanie, lagune de Dakhla et grands horizons atlantiques du Sud', en: 'Hassani heritage, Dakhla lagoon & southern Atlantic horizons', ar: 'الثقافة الحسانية وخليج الداخلة وآفاق الأقاليم الجنوبية' }
  }
];
