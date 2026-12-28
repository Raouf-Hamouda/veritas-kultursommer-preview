/* Everything the pages show that repeats: days, events, exhibitions, artists, places, spaces.
   Each text stands twice, first English, then German: ["English", "Deutsch"].
   The back office (the folder back-office) writes this file. It can also be changed by hand: every page follows. */
window.FESTIVAL = {

/* true: events, exhibitions, artists and prices are marked as examples on every page. When the real ones are in, false */
"examples": true,

/* the site behaves as if today were this day, so that everybody can see it during the festival. "" = the real calendar */
"preview": "2027-05-22",

/* the address that gets the e-mails */
"mail": "contact@veritas-park.eu",

/* the first day of the festival. With the month only ("2027-05") the countdown counts months, with a whole date ("2027-05-17") it counts days */
"opens": "2027-05",

/* the address that takes the forms of the site. Empty: a form opens the mail program of the visitor, filled in */
"send": "https://veritas-park.eu/wp-content/plugins/veritas-receiver/",

/* THE BOX OFFICE. shop: the address of the ticket shop (pretix), for example "https://pretix.eu/veritas/kultursommer/". While it is empty, the site shows a preview and charges nothing.
   dates: the number of each date in the shop, { "concert": { "2027-05-22": "12345" }, "pass": { "all": "12399" } }. demo: the public demonstration shop of the platform */
"platform": {
  "shop": "",
  "dates": {},
  "demo": "https://pretix.eu/demo/democon/",
  "demoItems": { "full": "6424", "reduced": "6425", "student": "6425", "child": "6425" }
},

/* k: the part of the full price. item: the number of the ticket in the shop */
"rates": [
  {
    "id": "full",
    "k": 1,
    "item": "",
    "name": ["Full price", "Vollpreis"],
    "who": ["For everybody", "Für alle"]
  },
  {
    "id": "reduced",
    "k": 0.5,
    "item": "",
    "name": ["Reduced", "Ermäßigt"],
    "who": [
      "Pupils, trainees, out of work or with a disability, with proof",
      "In Schule oder Ausbildung, arbeitslos oder mit Behinderung, bitte mit Nachweis"
    ]
  },
  {
    "id": "student",
    "k": 0.5,
    "item": "",
    "name": ["Student", "Studierende"],
    "who": ["With your student card", "Mit Studierendenausweis"]
  },
  {
    "id": "child",
    "k": 0,
    "item": "",
    "name": ["Child", "Kind"],
    "who": ["Up to six years", "Bis sechs Jahre"]
  }
],

/* the full price of each event, in euros */
"prices": {
  "morning-yoga": 8,
  "guided-tour": 9,
  "workshop": 12,
  "reading": 8,
  "tasting": 29,
  "fashion-show": 16,
  "film-night": 9,
  "concert": 22,
  "dance-evening": 18,
  "closing-night": 20
},

/* the ticket for the whole festival */
"pass": {
  "price": 95,
  "item": "",
  "name": ["Festival pass", "Festivalpass"],
  "days": ["17 to 23 May 2027", "17. bis 23. Mai 2027"],
  "text": ["Every event, all seven days", "Alle Veranstaltungen, alle sieben Tage"]
},

/* the ticket window opens at the first of these that is still to come */
"first": ["fashion-show", "dance-evening", "concert"],

/* the events a school class can book */
"school": ["guided-tour", "workshop", "reading", "film-night"],

/* THE SHOP. of: the motifs. pic: a picture in img/, canvas: a drawing, {v} is the motif */
"shop": [
  {
    "id": "bag",
    "of": [
      "photography",
      "fine-arts",
      "art-installations",
      "music",
      "dance",
      "fashion",
      "literature",
      "culinary-arts",
      "film",
      "theatre",
      "creative-workshops",
      "sports",
      "health-wellness"
    ],
    "pic": "bag/{v}.webp",
    "price": 18,
    "name": ["Bag", "Tasche"],
    "text": [
      "Black cotton, 38 × 42 cm, printed to the seams. A white double stitch closes the hem.",
      "Schwarze Baumwolle, 38 × 42 cm, bis an die Nähte bedruckt. Eine weiße Doppelnaht schließt den Saum."
    ]
  },
  {
    "id": "poster",
    "of": [
      "photography",
      "fine-arts",
      "art-installations",
      "music",
      "dance",
      "fashion",
      "literature",
      "culinary-arts",
      "film",
      "theatre",
      "creative-workshops",
      "sports",
      "health-wellness"
    ],
    "price": 15,
    "name": ["Poster", "Plakat"],
    "text": ["A2, 42 × 59 cm, with the same drawing. It comes rolled up.", "A2, 42 × 59 cm, mit derselben Zeichnung. Es kommt gerollt."]
  },
  {
    "id": "cards",
    "price": 12,
    "light": "eve",
    "canvas": "cards36",
    "name": ["Postcards", "Postkarten"],
    "text": [
      "Thirty-six cards in a box: the lights, the disciplines and the tower.",
      "Sechsunddreißig Karten in einer Schachtel: die Lichter, die Sparten und der Turm."
    ]
  },
  {
    "id": "books",
    "price": 36,
    "light": 4,
    "pic": "obj/books.webp",
    "name": ["Notebooks", "Notizbücher"],
    "text": ["Twelve, one for each hour from noon to midnight.", "Zwölf, eines für jede Stunde von Mittag bis Mitternacht."]
  },
  {
    "id": "camera",
    "price": 24,
    "light": 2,
    "pic": "obj/camera.webp",
    "name": ["Camera", "Kamera"],
    "text": ["Thirty-six pictures. We develop them at the festival.", "Sechsunddreißig Bilder. Wir entwickeln sie auf dem Festival."]
  },
  {
    "id": "scarf",
    "price": 29,
    "light": "dusk",
    "pic": "obj/scarf.webp",
    "name": ["Scarf", "Tuch"],
    "text": ["Black, with twelve arcs of light.", "Schwarz, mit zwölf Bögen aus Licht."]
  },
  {
    "id": "pins",
    "price": 14,
    "light": 5,
    "pic": "obj/pins.webp",
    "name": ["Pins", "Buttons"],
    "text": ["Thirteen on one card, one for each discipline.", "Dreizehn auf einer Karte, einer für jede Sparte."]
  },
  {
    "id": "stickers",
    "price": 4,
    "light": "back",
    "pic": "obj/stickers.webp",
    "name": ["Stickers", "Aufkleber"],
    "text": ["One sheet with all the signs of the festival.", "Ein Bogen mit allen Zeichen des Festivals."]
  },
  {
    "id": "stamps",
    "price": 5,
    "light": 3,
    "canvas": "site.stamp",
    "name": ["Stamps", "Briefmarken"],
    "text": ["Ten on a sheet, 25 mm wide.", "Zehn auf einem Bogen, 25 mm breit."]
  },
  {
    "id": "tape",
    "price": 7,
    "light": 0,
    "pic": "obj/tape.webp",
    "name": ["Tape", "Klebeband"],
    "text": ["50 mm wide, for boxes, floors and posters without a nail.", "50 mm breit, für Kisten, Böden und Plakate ohne Nagel."]
  },
  {
    "id": "disc",
    "gift": true,
    "light": 3,
    "pic": "obj/disc.webp",
    "name": ["Programme disc", "Programm­scheibe"],
    "text": ["Turn it to the hour, and the window says what is on.", "Drehen Sie sie auf die Stunde, und das Fenster zeigt, was läuft."]
  }
],

/* HOW THE ARTICLES REACH PEOPLE. Without lands: one collects them there. lands: sent to these countries, ["*"] = to all others. price: what the way costs, in euros. off: true = not offered */
"ways": [
  {
    "id": "park",
    "price": 0,
    "name": ["At the festival", "Auf dem Festival"],
    "text": ["At the Park in Wittenberge, during the festival.", "Im Park in Wittenberge, während des Festivals."]
  },
  {
    "id": "berlin",
    "price": 0,
    "name": ["In Berlin", "In Berlin"],
    "text": ["We write to you when and where.", "Wir schreiben Ihnen, wann und wo."]
  },
  {
    "id": "de",
    "price": 5.9,
    "lands": ["DE"],
    "name": ["Germany", "Deutschland"]
  },
  {
    "id": "eu",
    "price": 12.9,
    "lands": [
      "AT",
      "BE",
      "BG",
      "CY",
      "CZ",
      "DK",
      "EE",
      "ES",
      "FI",
      "FR",
      "GR",
      "HR",
      "HU",
      "IE",
      "IT",
      "LT",
      "LU",
      "LV",
      "MT",
      "NL",
      "PL",
      "PT",
      "RO",
      "SE",
      "SI",
      "SK"
    ],
    "name": ["European Union", "Europäische Union"]
  },
  {
    "id": "world",
    "price": 19.9,
    "lands": ["*"],
    "name": ["Other countries", "Andere Länder"]
  }
],

/* PAYING IN THE SHOP. "" = a test: nothing is charged, and the order goes to the back office as a trial. "test" = the test page of Stripe, "live" = real money. The back office sets it */
"pay": "",

/* THE DAYS of the festival */
"days": ["2027-05-17", "2027-05-18", "2027-05-19", "2027-05-20", "2027-05-21", "2027-05-22", "2027-05-23"],

/* THE THIRTEEN DISCIPLINES, in their fixed order. lead: the first sentence on the page of the discipline. text: what follows. set: the title with / where a new line may begin */
"disciplines": {
  "photography": {
    "name": ["Photography", "Fotografie"],
    "lead": [
      "The first summer belongs to photography. Pictures hang in the halls, on the walls and outside, from morning until dark.",
      "Der erste Sommer gehört der Fotografie. Die Bilder hängen in den Hallen, an den Wänden und draußen, vom Morgen bis zur Dunkelheit."
    ],
    "text": [
      "See them by daylight and come back in the evening. The halls change colour with the sky, and the pictures with them.",
      "Kommen Sie bei Tageslicht und am Abend noch einmal. Die Hallen wechseln mit dem Himmel die Farbe, und die Bilder auch."
    ]
  },
  "fine-arts": {
    "name": ["Fine Arts", "Bildende Kunst"],
    "set": ["Fine Arts", "Bildende/Kunst"],
    "lead": [
      "Paintings, drawings, prints and sculptures stand in real daylight. The windows are tall and the walls are long.",
      "Malerei, Zeichnung, Druck und Skulptur, alles bei echtem Tageslicht. Die Fenster sind hoch, die Wände lang."
    ],
    "text": [
      "On some days the artists are there themselves. Ask them about it.",
      "An manchen Tagen sind die Künstlerinnen und Künstler selbst da. Fragen Sie nach."
    ]
  },
  "art-installations": {
    "name": ["Art Installations", "Installationen"],
    "set": ["Art/Installations", "Installationen"],
    "lead": [
      "You walk through these works, around them and sometimes into them. They look different every hour.",
      "Durch diese Arbeiten geht man hindurch, um sie herum und manchmal in sie hinein. Sie sehen zu jeder Stunde anders aus."
    ],
    "text": [
      "The guided tour passes by all of them. With the plan you also find them on your own.",
      "Die Führung kommt an allen vorbei. Mit dem Plan finden Sie auch allein hin."
    ]
  },
  "music": {
    "name": ["Music", "Musik"],
    "lead": [
      "One evening it is a single voice in the courtyard, the next a full stage in the power house. Sometimes you sit, sometimes you dance.",
      "An einem Abend singt eine einzelne Stimme im Hof, am nächsten ist die Bühne im Kraftwerk voll. Mal sitzt man, mal wird getanzt."
    ],
    "text": ["Come a little early, and you hear the musicians tune up.", "Kommen Sie etwas früher, dann hören Sie, wie die Instrumente gestimmt werden."]
  },
  "dance": {
    "name": ["Dance", "Tanz"],
    "lead": [
      "The dancers use the whole hall, with its floor, its columns and its windows. You stand close.",
      "Getanzt wird in der ganzen Halle, auf dem Boden, um die Säulen und an den Fenstern. Sie stehen nah dabei."
    ],
    "text": ["Some evenings end with an open floor. Then it is your turn.", "Manche Abende enden mit freier Tanzfläche. Dann sind Sie dran."]
  },
  "fashion": {
    "name": ["Fashion", "Mode"],
    "lead": [
      "Millions of sewing machines left this factory. Now the clothes come back to it.",
      "Millionen Nähmaschinen haben dieses Werk verlassen. Jetzt kommen die Kleider zurück."
    ],
    "text": [
      "You see how a jacket is made, and in the evening you see it walk.",
      "Sie sehen, wie eine Jacke entsteht, und am Abend ist sie auf dem Laufsteg zu sehen."
    ]
  },
  "literature": {
    "name": ["Literature", "Literatur"],
    "lead": [
      "Authors read from their books in halls that were once full of machines. Afterwards there is time to talk.",
      "Autorinnen und Autoren lesen aus ihren Büchern, in Hallen, die früher voller Maschinen standen. Danach bleibt Zeit für Gespräche."
    ],
    "text": ["The programme says in which language each reading is held.", "Im Programm steht, in welcher Sprache gelesen wird."]
  },
  "culinary-arts": {
    "name": ["Culinary Arts", "Kulinarik"],
    "set": ["Culinary/Arts", "Kulinarik"],
    "lead": [
      "Cooks from the region lay a long table in the courtyard. You taste, ask, and stay for one more plate.",
      "Köchinnen und Köche aus der Region decken eine lange Tafel im Hof. Sie probieren, fragen nach und bleiben noch auf einen Teller."
    ],
    "text": [
      "The kitchen stands in the open, so you see what happens to your dinner.",
      "Die Küche ist offen, Sie sehen also, was mit Ihrem Abendessen passiert."
    ]
  },
  "film": {
    "name": ["Film", "Film"],
    "lead": [
      "We show short films and long ones, on the end wall of a hall or outside under the sky.",
      "Wir zeigen kurze und lange Filme, auf der Stirnwand einer Halle oder draußen unter freiem Himmel."
    ],
    "text": [
      "Outside we start when it is dark enough. In May that gives you time for dinner first.",
      "Draußen geht es los, wenn es dunkel genug ist. Im Mai bleibt vorher noch Zeit für ein Abendessen."
    ]
  },
  "theatre": {
    "name": ["Theatre", "Theater"],
    "lead": [
      "The factory is the stage set. The actors play on stairs, at windows and between columns, and you follow them.",
      "Die Fabrik ist das Bühnenbild. Gespielt wird auf Treppen, an Fenstern und zwischen Säulen, und Sie gehen mit."
    ],
    "text": [
      "Wear shoes you like to stand in. The best place changes every ten minutes.",
      "Ziehen Sie Schuhe an, in denen Sie gern stehen. Der beste Platz wechselt alle zehn Minuten."
    ]
  },
  "creative-workshops": {
    "name": ["Creative Workshops", "Workshops"],
    "set": ["Creative/Workshops", "Workshops"],
    "lead": [
      "You build, print, sew or develop something, and in the evening you take it home.",
      "Sie bauen, drucken, nähen oder entwickeln etwas, und am Abend nehmen Sie es mit nach Hause."
    ],
    "text": [
      "Every workshop says from which age it works. Material and tools are there.",
      "Bei jedem Workshop steht, ab welchem Alter er geeignet ist. Material und Werkzeug liegen bereit."
    ]
  },
  "sports": {
    "name": ["Sports", "Sport"],
    "lead": [
      "The courtyard is the playing field, for people who train every day and for people who start today.",
      "Der Hof ist das Spielfeld, für alle, die täglich trainieren, und für alle, die heute anfangen."
    ],
    "text": ["Join in where you see people moving. That is the whole rule.", "Machen Sie dort mit, wo sich andere bewegen. Mehr Regeln braucht es nicht."]
  },
  "health-wellness": {
    "name": ["Health & Wellness", "Gesundheit"],
    "set": ["Health &/Wellness", "Gesundheit"],
    "lead": [
      "You start the day beside the river, with yoga, a slow walk or an hour of quiet.",
      "Sie beginnen den Tag am Fluss, mit Yoga, einem langsamen Spaziergang oder einer Stunde Ruhe."
    ],
    "text": [
      "The river is a few steps from the halls. Bring something warm for the morning.",
      "Vom Fluss zu den Hallen sind es nur ein paar Schritte. Bringen Sie für den Morgen etwas Warmes zum Anziehen mit."
    ]
  }
},

/* THE PROGRAMME. d: the discipline. on: the days of the month it takes place. from, to: the hours. free: true = no ticket. by: the artists. acts: other artists on single days. word: the handwritten word on the home page. off: true = not shown */
"events": [
  {
    "id": "morning-yoga",
    "d": "health-wellness",
    "from": "10:00",
    "to": "11:00",
    "doors": "09:45",
    "on": [17, 21, 22, 23],
    "place": "river",
    "name": ["Morning yoga", "Morgenyoga"],
    "set": ["Morning/Yoga", "Morgenyoga"],
    "lead": ["An hour beside the river", "Eine Stunde am Fluss"],
    "text": [
      [
        "The day starts on the bank of the river, on mats, with a view of the water. You stretch, breathe and slowly wake up.",
        "Der Tag beginnt am Ufer, auf der Matte, mit Blick aufs Wasser. Sie dehnen sich, atmen durch und werden langsam wach."
      ],
      [
        "The hour suits everybody, whether you practise every day or start today. Wear something warm over something light. Mats are there.",
        "Die Stunde ist für alle, ob Sie täglich üben oder heute anfangen. Ziehen Sie etwas Leichtes an und etwas Warmes darüber. Matten liegen bereit."
      ]
    ],
    "length": ["60 minutes", "60 Minuten"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["In the grass, beside the path", "Auf der Wiese neben dem Weg"],
    "word": 0
  },
  {
    "id": "guided-tour",
    "d": "art-installations",
    "from": "11:30",
    "to": "13:00",
    "doors": "11:20",
    "on": [18, 20, 21, 22, 23],
    "place": "tower",
    "img": "tower",
    "name": ["Guided tour", "Führung"],
    "set": ["Guided/Tour", "Führung"],
    "lead": ["Through the factory in ninety minutes", "In neunzig Minuten durch das Werk"],
    "text": [
      [
        "The tour starts at the foot of the clock tower and covers a hundred and twenty years in ninety minutes. You see the power house, the long halls and the courtyards in between.",
        "Die Führung beginnt am Fuß des Uhrenturms und legt in neunzig Minuten hundertzwanzig Jahre zurück. Sie sehen das Kraftwerk, die langen Hallen und die Höfe dazwischen."
      ],
      [
        "On the way you pass the installations that stand in the Park this summer. You are on your feet the whole time, partly on old paving, so good shoes help.",
        "Unterwegs kommen Sie an den Installationen vorbei, die in diesem Sommer im Park stehen. Sie sind die ganze Zeit zu Fuß, zum Teil auf altem Pflaster. Gute Schuhe helfen."
      ]
    ],
    "length": ["90 minutes", "90 Minuten"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["At the foot of the tower", "Am Fuß des Turms"],
    "word": 2
  },
  {
    "id": "workshop",
    "d": "creative-workshops",
    "from": "14:00",
    "to": "15:15",
    "doors": "13:50",
    "on": [17, 19, 20, 22, 23],
    "place": "7",
    "img": "sun",
    "name": ["Workshop", "Workshop"],
    "lead": ["Build a camera from a tin", "Eine Kamera aus einer Dose bauen"],
    "text": [
      [
        "A tin, a pinhole and a sheet of photographic paper make a camera. You build one in an hour and hang it up in the Park. The sun does the rest, for as long as the festival lasts.",
        "Eine Dose, ein Nadelloch und ein Blatt Fotopapier ergeben eine Kamera. Sie bauen sie in einer Stunde und hängen sie im Park auf. Den Rest macht die Sonne, solange das Festival dauert."
      ],
      [
        "Children from eight work on their own, younger ones together with a grown-up. All the material is there.",
        "Kinder ab acht Jahren arbeiten allein, jüngere zusammen mit einem Erwachsenen. Das Material liegt bereit."
      ]
    ],
    "length": ["75 minutes, from 8 years", "75 Minuten, ab 8 Jahren"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["On the ground floor, at the long tables", "Im Erdgeschoss, an den langen Tischen"],
    "word": 4
  },
  {
    "id": "reading",
    "d": "literature",
    "from": "15:30",
    "to": "16:30",
    "doors": "15:15",
    "on": [17, 18, 20, 21, 22, 23],
    "place": "13",
    "img": "blue",
    "by": "the-author",
    "name": ["Reading", "Lesung"],
    "lead": ["An hour between the columns", "Eine Stunde zwischen den Säulen"],
    "text": [
      [
        "An author reads from a new book, on a chair in the middle of the hall. You sit all around, close enough to hear the pages turn.",
        "Gelesen wird aus einem neuen Buch, auf einem Stuhl mitten in der Halle. Sie sitzen ringsum, so nah, dass Sie das Umblättern hören."
      ],
      [
        "Afterwards there is time for questions, and the books lie on the table by the door.",
        "Danach bleibt Zeit für Fragen, und auf dem Tisch an der Tür liegen die Bücher."
      ]
    ],
    "length": ["60 minutes", "60 Minuten"],
    "lang": ["German", "Deutsch"],
    "note": ["Beside the blue door", "Neben der blauen Tür"]
  },
  {
    "id": "open-training",
    "d": "sports",
    "from": "17:00",
    "to": "17:45",
    "doors": "17:00",
    "on": [18, 19, 21, 22, 23],
    "place": "court",
    "free": true,
    "name": ["Open training", "Offenes Training"],
    "set": ["Open/Training", "Offenes/Training"],
    "lead": ["Forty-five minutes for everybody", "Fünfundvierzig Minuten für alle"],
    "text": [
      [
        "The courtyard becomes a gym under the open sky. One person shows, everybody follows, each at their own speed.",
        "Der Hof wird zur Turnhalle unter freiem Himmel. Eine Person macht es vor, und alle machen mit, in ihrem eigenen Tempo."
      ],
      [
        "Bring sports shoes and water, and join in for five minutes or for all forty-five.",
        "Bringen Sie Turnschuhe und Wasser mit, und bleiben Sie fünf Minuten oder alle fünfundvierzig."
      ]
    ],
    "length": ["45 minutes", "45 Minuten"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["In the middle of the courtyard", "In der Mitte des Hofs"]
  },
  {
    "id": "exhibition-opening",
    "d": "photography",
    "from": "18:00",
    "to": "22:00",
    "doors": "18:00",
    "on": [22],
    "place": "4",
    "img": "four",
    "alt": ["Building 4 and the factory from above", "Gebäude 4 und die Fabrik von oben"],
    "free": true,
    "by": "the-photographers",
    "show": "the-factory",
    "name": ["Exhibition opening", "Vernissage"],
    "set": ["Exhibition/Opening", "Vernissage"],
    "lead": ["The first pictures on the wall", "Die ersten Bilder an der Wand"],
    "text": [
      [
        "At six the doors of Building 4 open, and the photographs of the first summer hang for the first time. The photographers are there, so ask them.",
        "Um sechs öffnen sich die Türen von Gebäude 4, und die Fotografien des ersten Sommers sind zum ersten Mal zu sehen. Wer sie gemacht hat, ist da. Fragen Sie nach."
      ],
      [
        "Come when you like and stay as long as you want. Towards nine the evening light moves across the pictures.",
        "Kommen Sie, wann Sie möchten, und bleiben Sie, solange Sie wollen. Gegen neun wandert das Abendlicht über die Bilder."
      ]
    ],
    "length": ["Open until 22:00", "Geöffnet bis 22:00 Uhr"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["Through the main door", "Durch den Haupteingang"]
  },
  {
    "id": "tasting",
    "d": "culinary-arts",
    "from": "19:00",
    "to": "20:30",
    "doors": "18:45",
    "on": [19, 21, 22],
    "place": "court",
    "by": "the-cooks",
    "name": ["Tasting", "Verkostung"],
    "lead": ["Six plates from the Prignitz", "Sechs Teller aus der Prignitz"],
    "text": [
      [
        "Six small plates come to one long table in the courtyard. The people who cooked them bring them out themselves and tell you what is on them.",
        "An eine lange Tafel im Hof kommen sechs kleine Teller, einer nach dem anderen. Wer gekocht hat, bringt sie selbst und erzählt, was darauf liegt."
      ],
      [
        "There are vegetarian plates too. Tell us about allergies when you book.",
        "Es gibt auch vegetarische Teller. Allergien nennen Sie uns bitte bei der Buchung."
      ]
    ],
    "length": ["90 minutes", "90 Minuten"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["At the long table", "An der langen Tafel"],
    "word": 3
  },
  {
    "id": "fashion-show",
    "d": "fashion",
    "from": "19:30",
    "to": "20:45",
    "doors": "19:15",
    "on": [20, 22],
    "place": "7",
    "img": "long",
    "by": "the-labels",
    "name": ["Fashion show", "Modenschau"],
    "set": ["Fashion/Show", "Modenschau"],
    "lead": ["Sewn where sewing machines were built", "Genäht, wo Nähmaschinen entstanden"],
    "text": [
      [
        "The catwalk runs the whole length of the hall, past the windows where the machines once stood. Young labels show what they have cut and sewn for this evening.",
        "Der Laufsteg zieht sich durch die ganze Halle, an den Fenstern entlang, unter denen früher die Maschinen standen. Junge Labels zeigen, was sie für diesen Abend zugeschnitten und genäht haben."
      ],
      ["There are two rows of seats, both right beside the catwalk.", "Es gibt zwei Sitzreihen, beide direkt am Laufsteg."]
    ],
    "length": ["75 minutes", "75 Minuten"],
    "lang": ["German and English", "Deutsch und Englisch"],
    "note": ["First floor, along the windows", "Im ersten Stock, entlang der Fenster"],
    "word": 8
  },
  {
    "id": "film-night",
    "d": "film",
    "from": "20:00",
    "to": "22:00",
    "doors": "19:30",
    "on": [17, 22, 23],
    "place": "4",
    "img": "roofs",
    "name": ["Film night", "Filmnacht"],
    "set": ["Film/Night", "Filmnacht"],
    "lead": ["Six short films on a tall wall", "Sechs Kurzfilme auf einer hohen Wand"],
    "text": [
      [
        "At eight we close the curtains, and the projector starts. Six short films run one after the other on the end wall of the hall.",
        "Um acht ziehen wir die Vorhänge zu, und der Projektor läuft an. Sechs Kurzfilme laufen nacheinander auf der Stirnwand der Halle."
      ],
      [
        "Take any seat you like. Between the third film and the fourth there is time to talk about the first three.",
        "Den Platz suchen Sie sich aus. Zwischen dem dritten und dem vierten Film ist Zeit, über die ersten drei zu reden."
      ]
    ],
    "length": ["Two hours", "Zwei Stunden"],
    "lang": ["Original with German subtitles", "Original mit deutschen Untertiteln"],
    "note": ["At the end of the hall", "Am Ende der Halle"],
    "word": 9
  },
  {
    "id": "concert",
    "img": "power-night",
    "d": "music",
    "from": "20:30",
    "to": "22:30",
    "doors": "20:00",
    "on": [18, 19, 21, 22],
    "place": "2",
    "acts": { "2027-05-18": "the-choir", "2027-05-19": "the-brass", "2027-05-21": "the-trio", "2027-05-22": "the-sextet" },
    "name": ["Concert", "Konzert"],
    "lead": ["Two hours of music in the power house", "Zwei Stunden Musik im Kraftwerk"],
    "text": [
      [
        "The musicians play in the middle of the hall. You sit all around them, close enough to read the notes.",
        "Gespielt wird in der Mitte der Halle. Sie sitzen ringsum, nah genug, um die Noten mitzulesen."
      ],
      [
        "The power house once supplied the whole factory. Tonight a few people are enough to fill it.",
        "Das Kraftwerk hat früher die ganze Fabrik versorgt. Heute Abend reichen ein paar Menschen, um es zu füllen."
      ]
    ],
    "length": ["Two hours, with one break", "Zwei Stunden, mit einer Pause"],
    "lang": ["Music", "Musik"],
    "note": ["In the large hall", "In der großen Halle"],
    "word": 5
  },
  {
    "id": "dance-evening",
    "d": "dance",
    "from": "21:15",
    "to": "22:45",
    "doors": "21:00",
    "on": [20, 22],
    "place": "4",
    "by": "two-dancers",
    "name": ["Dance evening", "Tanzabend"],
    "set": ["Dance/Evening", "Tanzabend"],
    "lead": ["Two dancers, one long hall", "Zu zweit durch eine lange Halle"],
    "text": [
      [
        "Two dancers use the whole hall, with its floor, its columns and its windows. You stand close and move along with them.",
        "Getanzt wird in der ganzen Halle, auf dem Boden, um die Säulen und an den Fenstern. Sie stehen nah dabei und gehen mit."
      ],
      [
        "The music is played live from the middle of the room. For the last half hour the floor belongs to everybody.",
        "Die Musik wird live in der Mitte des Raums gespielt. In der letzten halben Stunde gehört die Tanzfläche allen."
      ]
    ],
    "length": ["90 minutes, live music", "90 Minuten, Livemusik"],
    "lang": ["Dance", "Tanz"],
    "note": ["Between the two rows of columns", "Zwischen den beiden Säulenreihen"],
    "word": 10
  },
  {
    "id": "closing-night",
    "d": "theatre",
    "from": "23:00",
    "to": "24:00",
    "doors": "22:45",
    "on": [22],
    "place": "2",
    "img": "power-night",
    "alt": ["The power house at night, with light in its windows", "Das Kraftwerk bei Nacht, mit Licht in den Fenstern"],
    "name": ["Closing night", "Finale"],
    "set": ["Closing/Night", "Finale"],
    "lead": ["The last hour of the day", "Die letzte Stunde des Tages"],
    "text": [
      [
        "Twelve lamps burn in the tall windows of the power house. One after another they go out, and with each of them a short scene ends.",
        "In den hohen Fenstern des Kraftwerks brennen zwölf Lampen. Eine nach der anderen geht aus, und mit jeder endet eine kurze Szene."
      ],
      [
        "At midnight the last one goes dark, and you walk home under the stars.",
        "Um Mitternacht erlischt die letzte, und Sie gehen unter den Sternen nach Hause."
      ]
    ],
    "length": ["One hour, until midnight", "Eine Stunde, bis Mitternacht"],
    "lang": ["German", "Deutsch"],
    "note": ["On the lawn in front of the power house", "Auf dem Rasen vor dem Kraftwerk"],
    "word": 11
  }
],

/* EXHIBITIONS stay for the whole festival. pic: the picture in the lists and at the top. open: "figure" puts the moving figure of the discipline there. pics: the pictures on the page, with what they show */
"exhibitions": [
  {
    "id": "the-factory",
    "d": "photography",
    "place": "4",
    "free": true,
    "hours": ["Every day, 10:00 to 22:00", "Täglich, 10:00 bis 22:00 Uhr"],
    "by": "the-photographers",
    "event": "exhibition-opening",
    "name": ["The factory in pictures", "Das Werk im Bild"],
    "set": ["The Factory/in Pictures", "Das Werk/im Bild"],
    "pic": "window",
    "lead": [
      "Photographs of the halls, made in the years when nobody worked there",
      "Fotografien der Hallen, aus den Jahren, in denen hier niemand gearbeitet hat"
    ],
    "text": [
      [
        "For thirty years the halls belonged to the light and the plants. The photographs in this exhibition were taken in that time, often in the first hour of the day.",
        "Dreißig Jahre lang gehörten die Hallen dem Licht und den Pflanzen. Die Fotografien dieser Ausstellung sind in dieser Zeit entstanden, oft in der ersten Stunde des Tages."
      ],
      [
        "Some of the rooms are being rebuilt now. You can stand in others and compare.",
        "Einige der Räume werden gerade umgebaut. In anderen können Sie stehen und vergleichen."
      ]
    ],
    "pics": [
      ["ivy", ["Red leaves on the brick", "Rotes Laub auf Backstein"]],
      ["letters", ["The letters on the roof", "Die Buchstaben auf dem Dach"]],
      ["sun", ["Morning on the fourth floor of Building 7", "Morgen im vierten Stock von Gebäude 7"]],
      ["tower", ["The clock tower", "Der Uhrenturm"]]
    ]
  },
  {
    "id": "daylight",
    "d": "fine-arts",
    "place": "7",
    "free": true,
    "hours": ["Every day, 10:00 to 20:00", "Täglich, 10:00 bis 20:00 Uhr"],
    "by": "the-painters",
    "name": ["Daylight", "Tageslicht"],
    "pic": "white",
    "lead": ["Large paintings in a hall without lamps", "Große Bilder in einer Halle ohne Lampen"],
    "text": [
      [
        "The paintings hang in the white hall, and the sun is the only light. In the morning you see other colours than in the evening.",
        "Die Bilder hängen in der weißen Halle, und die Sonne ist das einzige Licht. Am Morgen sehen Sie andere Farben als am Abend."
      ],
      ["Come twice on the same day, if you can. The entry is free.", "Kommen Sie zweimal am selben Tag, wenn Sie können. Der Eintritt ist frei."]
    ],
    "pics": [
      ["long", ["The hall from its far end", "Die Halle, vom anderen Ende aus gesehen"]],
      ["wood", ["The next room, with its old floor", "Der Raum daneben, mit seinem alten Boden"]]
    ]
  },
  {
    "id": "twelve-rooms",
    "d": "art-installations",
    "place": "110",
    "hours": ["Every day, 12:00 to 22:00", "Täglich, 12:00 bis 22:00 Uhr"],
    "by": "the-builders",
    "name": ["Twelve rooms", "Zwölf Räume"],
    "set": ["Twelve/Rooms", "Zwölf/Räume"],
    "pic": "steel",
    "open": "figure",
    "lead": ["Twelve rooms of cloth and light in the steel hall", "Zwölf Räume aus Stoff und Licht in der Stahlhalle"],
    "text": [
      [
        "Curtains divide the steel hall into twelve rooms, one behind the other. You walk through them and find a different light in each.",
        "Vorhänge teilen die Stahlhalle in zwölf Räume, die hintereinander liegen. Sie gehen hindurch und finden in jedem ein anderes Licht."
      ],
      [
        "We let in thirty people at a time, so that it stays quiet inside.",
        "Wir lassen höchstens dreißig Menschen gleichzeitig hinein, damit es drinnen ruhig bleibt."
      ]
    ],
    "pics": [["steel", ["The steel hall, still empty", "Die Stahlhalle, noch leer"]]]
  }
],

/* THE LIST OF AN EVENING, on the page of its discipline: DJs under Music, films under Film. who: the real name or title. While it is empty, a number stands there */
"lists": {
  "music": {
    "name": ["DJs", "DJs"],
    "one": ["DJ", "DJ"],
    "nights": [
      {
        "day": "2027-05-18",
        "place": "2",
        "rows": [
          { "from": "22:30", "who": "", "sub": ["After the choir", "Nach dem Chor"] },
          { "from": "23:30", "who": "", "sub": ["Until half past midnight", "Bis halb eins"] }
        ]
      },
      {
        "day": "2027-05-19",
        "place": "2",
        "rows": [
          { "from": "22:30", "who": "", "sub": ["After the brass band", "Nach den Bläsern"] },
          { "from": "23:30", "who": "", "sub": ["Until half past midnight", "Bis halb eins"] }
        ]
      },
      {
        "day": "2027-05-21",
        "place": "2",
        "rows": [
          { "from": "22:30", "who": "", "sub": ["After the trio", "Nach dem Trio"] },
          { "from": "23:30", "who": "", "sub": ["Until half past midnight", "Bis halb eins"] }
        ]
      }
    ]
  },
  "film": {
    "name": ["Films", "Filme"],
    "one": ["Film", "Film"],
    "nights": [
      {
        "days": ["2027-05-17", "2027-05-22", "2027-05-23"],
        "place": "4",
        "rows": [
          { "from": "20:00", "who": "", "sub": ["Short film", "Kurzfilm"] },
          { "from": "20:15", "who": "", "sub": ["Short film", "Kurzfilm"] },
          { "from": "20:30", "who": "", "sub": ["Short film, then time to talk", "Kurzfilm, danach Zeit zum Reden"] },
          { "from": "21:05", "who": "", "sub": ["Short film", "Kurzfilm"] },
          { "from": "21:20", "who": "", "sub": ["Short film", "Kurzfilm"] },
          { "from": "21:35", "who": "", "sub": ["Short film", "Kurzfilm"] }
        ]
      }
    ]
  }
},

/* ARTISTS. players: who plays in the group, [name, instrument]. While there is no name, the instrument stands in its place */
"artists": {
  "the-photographers": {
    "d": "photography",
    "name": ["The photographers", "Die Fotografen"],
    "set": ["The Photo-/graphers", "Die Foto-/grafen"],
    "text": [
      "They came to Wittenberge with their cameras while the halls stood empty, and they kept coming back for years. At the opening they tell you where each picture was taken.",
      "Sie kamen mit der Kamera nach Wittenberge, als die Hallen leer standen, und sie kamen jahrelang wieder. Bei der Vernissage erzählen sie, wo jedes Bild entstanden ist."
    ]
  },
  "the-painters": {
    "d": "fine-arts",
    "name": ["The painters", "Die Malerinnen"],
    "set": ["The/Painters", "Die/Malerinnen"],
    "text": [
      "They hung their paintings in the white hall and watched for a whole day what the sun does to them. At the weekend they are there themselves.",
      "Sie haben ihre Bilder in die weiße Halle gehängt und einen ganzen Tag lang zugesehen, was die Sonne mit ihnen macht. Am Wochenende sind sie selbst da."
    ]
  },
  "the-builders": {
    "d": "art-installations",
    "name": ["The builders", "Die Baumeister"],
    "set": ["The/Builders", "Die/Baumeister"],
    "text": [
      "They build with cloth, light and a lot of rope. The twelve rooms were made for the steel hall and fit nowhere else.",
      "Sie bauen mit Stoff, Licht und viel Seil. Die zwölf Räume sind für die Stahlhalle gemacht und passen nirgendwo sonst hinein."
    ]
  },
  "the-sextet": {
    "d": "music",
    "name": ["The sextet", "Das Sextett"],
    "set": ["The/Sextet", "Das/Sextett"],
    "lead": ["A sextet in the power house", "Ein Sextett im Kraftwerk"],
    "short": ["Two violins, two violas, two cellos", "Zwei Geigen, zwei Bratschen, zwei Celli"],
    "text": [
      "They play two violins, two violas and two cellos, in the middle of the hall and without a stage. Before the first note you hear them breathe.",
      "Sie spielen zwei Geigen, zwei Bratschen und zwei Celli, mitten in der Halle und ohne Bühne. Vor dem ersten Ton hört man sie atmen."
    ],
    "players": [
      ["", ["First violin", "Erste Geige"]],
      ["", ["Second violin", "Zweite Geige"]],
      ["", ["First viola", "Erste Bratsche"]],
      ["", ["Second viola", "Zweite Bratsche"]],
      ["", ["First cello", "Erstes Cello"]],
      ["", ["Second cello", "Zweites Cello"]]
    ]
  },
  "the-choir": {
    "d": "music",
    "name": ["The choir", "Der Chor"],
    "set": ["The/Choir", "Der/Chor"],
    "lead": ["A choir in the power house", "Ein Chor im Kraftwerk"],
    "short": ["Twenty voices", "Zwanzig Stimmen"],
    "text": [
      "Twenty people from the region stand in a circle around you and sing without microphones. The high hall carries every voice up to the windows.",
      "Zwanzig Menschen aus der Region stehen im Kreis um Sie herum und singen ohne Mikrofon. Die hohe Halle trägt jede Stimme bis zu den Fenstern."
    ],
    "players": [
      ["", ["Soprano", "Sopran"], ["Six voices", "Sechs Stimmen"]],
      ["", ["Alto", "Alt"], ["Six voices", "Sechs Stimmen"]],
      ["", ["Tenor", "Tenor"], ["Four voices", "Vier Stimmen"]],
      ["", ["Bass", "Bass"], ["Four voices", "Vier Stimmen"]]
    ]
  },
  "the-brass": {
    "d": "music",
    "name": ["The brass band", "Die Bläser"],
    "set": ["The Brass/Band", "Die/Bläser"],
    "lead": ["Five brass players in the power house", "Fünf Bläser im Kraftwerk"],
    "short": ["Two trumpets, horn, trombone, tuba", "Zwei Trompeten, Horn, Posaune, Tuba"],
    "text": [
      "They start outside in front of the door and walk in while they play. Between the brick walls five people sound like twenty.",
      "Sie fangen draußen vor der Tür an und kommen spielend herein. Zwischen den Backsteinwänden klingen fünf Leute wie zwanzig."
    ],
    "players": [
      ["", ["First trumpet", "Erste Trompete"]],
      ["", ["Second trumpet", "Zweite Trompete"]],
      ["", ["Horn", "Horn"]],
      ["", ["Trombone", "Posaune"]],
      ["", ["Tuba", "Tuba"]]
    ]
  },
  "the-trio": {
    "d": "music",
    "name": ["The trio", "Das Trio"],
    "set": ["The/Trio", "Das/Trio"],
    "lead": ["A trio in the power house", "Ein Trio im Kraftwerk"],
    "short": ["Piano, double bass, drums", "Klavier, Kontrabass, Schlagzeug"],
    "text": [
      "A piano, a double bass and a set of drums stand under the tall windows. The three of them play until it is dark outside.",
      "Ein Klavier, ein Kontrabass und ein Schlagzeug stehen unter den hohen Fenstern. Die drei spielen, bis es draußen dunkel ist."
    ],
    "players": [["", ["Piano", "Klavier"]], ["", ["Double bass", "Kontrabass"]], ["", ["Drums", "Schlagzeug"]]]
  },
  "two-dancers": {
    "d": "dance",
    "name": ["The two dancers", "Das Tanzpaar"],
    "set": ["The two/Dancers", "Das/Tanzpaar"],
    "text": [
      "They have danced together for years and need no stage, only a long floor. In Building 4 you walk beside them from one end of the hall to the other.",
      "Die beiden tanzen seit Jahren zusammen und brauchen keine Bühne, nur einen langen Boden. In Gebäude 4 gehen Sie neben ihnen her, von einem Ende der Halle zum anderen."
    ]
  },
  "the-labels": {
    "d": "fashion",
    "name": ["The labels", "Die Labels"],
    "set": ["The/Labels", "Die/Labels"],
    "text": [
      "The labels are small, and they cut and sew everything themselves. Some of them still work on a VERITAS machine.",
      "Es sind kleine Labels, die alles selbst zuschneiden und nähen. Manche nähen bis heute auf einer VERITAS."
    ]
  },
  "the-author": {
    "d": "literature",
    "name": ["The author", "Die Autorin"],
    "set": ["The/Author", "Die/Autorin"],
    "text": [
      "The new book is about a town beside a river and the people who stay there. After the reading there is time for questions.",
      "Das neue Buch handelt von einer Stadt am Fluss und von den Menschen, die dort bleiben. Nach der Lesung ist Zeit für Fragen."
    ]
  },
  "the-cooks": {
    "d": "culinary-arts",
    "name": ["The cooks", "Die Köchinnen"],
    "set": ["The/Cooks", "Die/Köchinnen"],
    "text": [
      "They cook in the Prignitz all year round, with what grows there. In May that means asparagus, rhubarb and a lot of herbs.",
      "Sie kochen das ganze Jahr in der Prignitz, mit dem, was dort wächst. Im Mai sind das Spargel, Rhabarber und viele Kräuter."
    ]
  }
},

/* THE PLACES of the Park. n: the number of the building. at: where it stands on the plan. pics: [picture, what it shows] */
"places": {
  "2": {
    "n": 2,
    "name": ["Building 2", "Gebäude 2"],
    "what": ["The power house", "Das Kraftwerk"],
    "to": ["to the power house", "ins Kraftwerk"],
    "in": ["in the power house", "im Kraftwerk"],
    "pic": "power",
    "lead": [
      "The old power house stands in the middle of the Park, with tall windows and a chimney of its own.",
      "Das alte Kraftwerk steht mitten im Park, mit hohen Fenstern und einem eigenen Schornstein."
    ],
    "text": [
      "It once supplied the whole factory. It is meant for concerts, club nights and photo shoots.",
      "Es hat früher die ganze Fabrik versorgt. Vorgesehen ist es für Konzerte, Clubnächte und Fotoaufnahmen."
    ],
    "pics": [["power", ["The front with its tall windows", "Die Front mit ihren hohen Fenstern"]]],
    "spaces": ["indoor-festivals", "event-venues", "production-spaces"]
  },
  "4": {
    "n": 4,
    "name": ["Building 4", "Gebäude 4"],
    "what": ["The house for art and culture", "Das Haus für Kunst und Kultur"],
    "to": ["to Building 4", "zu Gebäude 4"],
    "in": ["in the house for art and culture", "im Haus für Kunst und Kultur"],
    "pic": "four",
    "lead": ["The main house of VERITAS Arts & Culture stands right beside the water.", "Das Haupthaus von VERITAS Arts & Culture steht direkt am Wasser."],
    "text": [
      "From its roof you look over the whole factory, with the two chimneys, the power house and the clock tower behind them. The photographs of the first summer hang here.",
      "Vom Dach sehen Sie die ganze Fabrik, die beiden Schornsteine, das Kraftwerk und dahinter den Uhrenturm. Hier hängen die Fotografien des ersten Sommers."
    ],
    "pics": [["roofs", ["The view from the roof", "Der Blick vom Dach"]]],
    "spaces": ["exhibition-spaces", "event-venues", "art-studios"]
  },
  "7": {
    "n": 7,
    "name": ["Building 7", "Gebäude 7"],
    "what": ["The long halls", "Die langen Hallen"],
    "to": ["to the white hall", "in die weiße Halle"],
    "in": ["in the long halls", "in den langen Hallen"],
    "pic": "white",
    "lead": [
      "The first large building of the factory dates from 1907. Its halls run the whole length of the house, floor above floor.",
      "Das erste große Gebäude der Fabrik stammt von 1907. Seine Hallen gehen über die ganze Länge des Hauses, Stockwerk über Stockwerk."
    ],
    "text": [
      "Two rows of columns stand in every hall, with windows on both sides. On the fourth floor the morning sun lies on the floor in squares.",
      "In jeder Halle stehen zwei Säulenreihen, mit Fenstern auf beiden Seiten. Im vierten Stock liegt die Morgensonne in Quadraten auf dem Boden."
    ],
    "pics": [
      ["long", ["The white hall, seen from its end", "Die weiße Halle, vom anderen Ende aus gesehen"]],
      ["wood", ["The wooden floor", "Der Holzboden"]],
      ["sun", ["The fourth floor", "Der vierte Stock"]],
      ["window", ["The clock tower from a window", "Der Uhrenturm, vom Fenster aus gesehen"]]
    ],
    "spaces": ["exhibition-spaces", "workshop-spaces", "art-studios"]
  },
  "13": {
    "n": 13,
    "name": ["Building 13", "Gebäude 13"],
    "what": ["The house under the letters", "Das Haus unter den Buchstaben"],
    "to": ["to the blue door", "zur blauen Tür"],
    "pic": "sign",
    "lead": [
      "The letters VERITAS stand on its roof, and the clock tower stands beside it.",
      "Auf dem Dach stehen die Buchstaben VERITAS, und gleich daneben steht der Uhrenturm."
    ],
    "text": [
      "A hotel, offices and a conference centre are being built here. The upper halls still look the way the factory left them.",
      "Hier entstehen ein Hotel, Büros und ein Konferenzzentrum. Die oberen Hallen sehen noch so aus, wie die Fabrik sie verlassen hat."
    ],
    "pics": [["blue", ["The blue door", "Die blaue Tür"]], ["wide", ["The second floor", "Der zweite Stock"]], ["letters", ["On the roof", "Auf dem Dach"]]],
    "spaces": ["event-venues", "exhibition-spaces"]
  },
  "14": {
    "n": 14,
    "name": ["Building 14", "Gebäude 14"],
    "what": ["The old canteen", "Die alte Kantine"],
    "to": ["to the old canteen", "in die alte Kantine"],
    "in": ["in the old canteen", "in der alten Kantine"],
    "pic": "canteen",
    "lead": [
      "The workers of the factory ate here, in a low house between birch trees.",
      "Hier hat die Belegschaft gegessen, in einem flachen Haus zwischen Birken."
    ],
    "text": [
      "It is meant for conferences and performances. You reach it by a path of its own.",
      "Vorgesehen ist es für Tagungen und Aufführungen. Ein eigener Weg führt zur Tür."
    ],
    "pics": [["canteen", ["The way to the door", "Der Weg zur Tür"]]],
    "spaces": ["event-venues"]
  },
  "110": {
    "n": 110,
    "name": ["Building 110", "Gebäude 110"],
    "what": ["The steel hall", "Die Stahlhalle"],
    "to": ["to the steel hall", "in die Stahlhalle"],
    "in": ["in the steel hall", "in der Stahlhalle"],
    "pic": "steel",
    "lead": [
      "One wide room lies under steel beams, without a single column in the middle.",
      "Ein einziger weiter Raum liegt unter Stahlträgern, ohne eine Säule in der Mitte."
    ],
    "text": [
      "Light comes in along the whole side. Large installations fit in here, and so does a film set.",
      "Das Licht kommt über die ganze Länge herein. Große Installationen passen hinein, und auch ein Filmset."
    ],
    "pics": [["steel", ["The hall from its entrance", "Die Halle vom Eingang aus"]]],
    "spaces": ["production-spaces", "indoor-festivals", "exhibition-spaces"]
  },
  "tower": {
    "name": ["Clock tower", "Uhrenturm"],
    "what": ["The meeting point", "Der Treffpunkt"],
    "to": ["to the clock tower", "zum Uhrenturm"],
    "pic": "window",
    "at": [301, 80],
    "lead": ["You see it from everywhere in the Park, so we meet here.", "Man sieht ihn von überall im Park, deshalb treffen wir uns hier."],
    "text": [
      "It was built in 1928 and 1929 to hold water for the factory. Its clock is one of the largest tower clocks on the European mainland.",
      "Er wurde 1928 und 1929 als Wasserturm für das Werk gebaut. Seine Uhr zählt zu den größten Turmuhren auf dem europäischen Festland."
    ],
    "pics": [["tower", ["The clock from below", "Die Uhr von unten"]], ["sign", ["Beside the letters on the roof", "Neben den Buchstaben auf dem Dach"]]],
    "spaces": []
  },
  "court": {
    "name": ["Courtyard", "Hof"],
    "what": ["Grass and old trees", "Wiese und alte Bäume"],
    "to": ["to the courtyard", "in den Hof"],
    "in": ["in the courtyard", "im Hof"],
    "pic": "court",
    "at": [338, 213],
    "lead": [
      "Between the brick walls grows grass, with old trees and a stair that leads up to them.",
      "Zwischen den Backsteinmauern wächst Gras, mit alten Bäumen und einer Treppe, die hinaufführt."
    ],
    "text": [
      "We train here in the afternoon and lay the long table in the evening.",
      "Am Nachmittag wird hier trainiert, und am Abend steht hier die lange Tafel."
    ],
    "pics": [["court", ["The stair", "Die Treppe"]]],
    "spaces": ["open-air-festivals"]
  },
  "river": {
    "name": ["Riverside", "Am Fluss"],
    "what": ["The bank beside the Park", "Das Ufer neben dem Park"],
    "to": ["to the river", "an den Fluss"],
    "in": ["by the river", "am Fluss"],
    "pic": "river",
    "at": [424, 248],
    "lead": [
      "The water begins where the Park ends. From the bank you see the chimneys behind the trees.",
      "Wo der Park aufhört, beginnt das Wasser. Vom Ufer sehen Sie die Schornsteine hinter den Bäumen."
    ],
    "text": [
      "In the morning it is quiet here. Bring a blanket and stay until the first event.",
      "Am Morgen ist es hier still. Bringen Sie eine Decke mit und bleiben Sie bis zur ersten Veranstaltung."
    ],
    "pics": [["river", ["The view back to the factory", "Der Blick zurück zur Fabrik"]]],
    "spaces": ["open-air-festivals"]
  }
},

/* THE SEVEN KINDS OF SPACES for rent, all year. fit: the places that suit */
"spaces": {
  "art-studios": {
    "name": ["Art studios", "Ateliers"],
    "set": ["Art/Studios", "Ateliers"],
    "a": ["an art studio", "ein Atelier"],
    "pic": "sun",
    "pics": ["red", "window", "wood"],
    "fit": ["7", "4"],
    "lead": ["Daylight, a wall of your own, and a door you can close", "Tageslicht, eine eigene Wand und eine Tür, die Sie schließen können"],
    "text": [
      "The rooms suit everybody who paints, photographs or shapes things and needs some quiet for it. Your neighbours are working on something too.",
      "Die Räume sind für alle, die malen, fotografieren oder formen und dafür etwas Ruhe brauchen. Nebenan wird auch gerade an etwas gearbeitet."
    ],
    "uses": ["Painting, photography, sculpture, sound and design", "Malerei, Fotografie, Skulptur, Ton und Gestaltung"],
    "eg": ["paint for a season", "eine Saison lang malen"]
  },
  "exhibition-spaces": {
    "name": ["Exhibition spaces", "Ausstellungsräume"],
    "set": ["Exhibition/Spaces", "Ausstellungs-/Räume"],
    "a": ["an exhibition space", "einen Ausstellungsraum"],
    "pic": "white",
    "pics": ["long", "wide", "steel"],
    "fit": ["4", "7", "110"],
    "lead": ["Long walls between two rows of white columns", "Lange Wände zwischen zwei Reihen weißer Säulen"],
    "text": [
      "There are windows on both sides. A picture gets the distance it needs here, and so does the person in front of it.",
      "Auf beiden Seiten sind Fenster. Hier bekommt ein Bild den Abstand, den es braucht, und der Mensch davor auch."
    ],
    "uses": ["Exhibitions, installations, art fairs and showrooms", "Ausstellungen, Installationen, Kunstmessen und Showrooms"],
    "eg": ["show forty photographs", "vierzig Fotografien zeigen"]
  },
  "event-venues": {
    "name": ["Event venues", "Eventräume"],
    "set": ["Event/Venues", "Eventräume"],
    "a": ["an event venue", "einen Eventraum"],
    "pic": "red",
    "pics": ["canteen", "blue", "power"],
    "fit": ["14", "2", "4"],
    "lead": ["For company events and for private parties", "Für Firmenveranstaltungen und für private Feste"],
    "text": [
      "Give your guests a room they talk about the next day. Tell us how many you are, and we show you the hall that fits.",
      "Geben Sie Ihren Gästen einen Raum, von dem sie am nächsten Tag noch reden. Sagen Sie uns, wie viele Sie sind, und wir zeigen Ihnen die passende Halle."
    ],
    "uses": ["Dinners, weddings, conferences and company parties", "Abendessen, Hochzeiten, Tagungen und Firmenfeste"],
    "eg": ["celebrate a wedding", "eine Hochzeit feiern"]
  },
  "production-spaces": {
    "name": ["Film and photo production", "Film- und Fotoproduktion"],
    "set": ["Film and Photo/Production", "Film- und/Fotoproduktion"],
    "a": ["a location for film or photos", "einen Drehort"],
    "pic": "steel",
    "pics": ["ivy", "power", "letters"],
    "fit": ["110", "2", "13"],
    "lead": ["Your set is already built", "Ihr Set steht schon"],
    "text": [
      "We have steel halls, brick walls, an overgrown yard and a clock tower. Send us your scene, and we show you where it could play.",
      "Wir haben Stahlhallen, Backsteinmauern, einen verwilderten Hof und einen Uhrenturm. Schicken Sie uns Ihre Szene, und wir zeigen Ihnen, wo sie spielen könnte."
    ],
    "uses": ["Feature films, series, fashion pictures and music videos", "Spielfilme, Serien, Modestrecken und Musikvideos"],
    "eg": ["shoot a music video", "ein Musikvideo drehen"]
  },
  "workshop-spaces": {
    "name": ["Workshop spaces", "Werkstätten"],
    "set": ["Workshop/Spaces", "Werkstätten"],
    "a": ["a workshop space", "eine Werkstatt"],
    "pic": "wood",
    "pics": ["wide", "sun", "long"],
    "fit": ["7", "4"],
    "lead": ["Room for everything hands can do", "Platz für alles, was Hände können"],
    "text": [
      "Set up your tables for a weekend, or stay for the season. The floors have carried heavier things than your press.",
      "Stellen Sie Ihre Tische für ein Wochenende auf, oder bleiben Sie die ganze Saison. Die Böden haben schon Schwereres getragen als Ihre Druckpresse."
    ],
    "uses": ["Courses, rehearsals, crafts and repair days", "Kurse, Proben, Handwerk und Reparaturtage"],
    "eg": ["teach screen printing", "Siebdruck unterrichten"]
  },
  "indoor-festivals": {
    "name": ["Indoor festivals and events", "Indoor-Festivals und Events"],
    "set": ["Indoor/Festivals", "Festival-/Hallen"],
    "a": ["a hall for a festival", "eine Festivalhalle"],
    "pic": "power",
    "pics": ["steel", "white", "wide"],
    "fit": ["2", "110", "7"],
    "lead": ["A roof over everything loud", "Ein Dach für alles Laute"],
    "text": [
      "The halls come without a stage, so that yours fits in. The columns set the rhythm.",
      "In den Hallen steht keine Bühne, damit Ihre hineinpasst. Die Säulen geben den Takt vor."
    ],
    "uses": ["Concerts, festivals, markets and fairs", "Konzerte, Festivals, Märkte und Messen"],
    "eg": ["put on two nights of music", "zwei Nächte Musik veranstalten"]
  },
  "open-air-festivals": {
    "name": ["Open-air festivals and events", "Open-Air-Festivals und Events"],
    "set": ["Open-Air/Festivals", "Open Air"],
    "a": ["an open-air ground", "eine Fläche im Freien"],
    "pic": "river",
    "pics": ["court", "roofs", "aerial"],
    "fit": ["court", "river"],
    "lead": ["The Park has sixteen hectares and a river", "Der Park hat sechzehn Hektar und einen Fluss"],
    "text": [
      "Courtyards, meadows and the bank lie between the halls, and two chimneys stand behind your stage. The sunset is included.",
      "Höfe, Wiesen und das Ufer liegen zwischen den Hallen, und hinter Ihrer Bühne stehen zwei Schornsteine. Der Sonnenuntergang ist inklusive."
    ],
    "uses": ["Festivals, open-air cinema, markets and sports", "Festivals, Freiluftkino, Märkte und Sport"],
    "eg": ["show films under the sky", "Filme unter freiem Himmel zeigen"]
  }
},

/* THE PHOTOGRAPHS in img/, with width and height. Each one has a small version (-800) and one in the evening light (-soft) */
"pictures": {
  "aerial": [1600, 876],
  "blue": [1600, 1068],
  "canteen": [1600, 1067],
  "court": [1000, 664],
  "four": [1300, 867],
  "ivy": [1600, 1067],
  "letters": [1600, 1067],
  "long": [1600, 1067],
  "power": [1600, 1068],
  "red": [1600, 1068],
  "river": [1600, 1067],
  "roofs": [1600, 1067],
  "sign": [1600, 1067],
  "steel": [1600, 1068],
  "sun": [1600, 1067],
  "tower": [1600, 1148],
  "white": [1600, 1068],
  "wide": [1600, 1067],
  "window": [1600, 1202],
  "wood": [1600, 1068]
}
};
;window.VACV&&VACV('281603',document.currentScript);
