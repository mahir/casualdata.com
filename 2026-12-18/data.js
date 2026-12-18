/* casualdata daily · 2026-12-18 · Barcelona's 52 La Liga games without a draw.

   Built by .daily/2026-12-18/make_data.py from these downloads, all fetched 2026-12-17 21:35 EST:
   - La Liga 2025–26 results matrix: Wikipedia, "2025–26 La Liga", section Results
     https://en.wikipedia.org/w/index.php?title=2025%E2%80%9326_La_Liga&action=raw
   - La Liga 2026–27 results matrix (updated 14 December 2026): Wikipedia, "Template:2026–27 La Liga table"
     https://en.wikipedia.org/w/index.php?title=Template:2026%E2%80%9327%20La%20Liga%20table&action=raw
     (both matrices cite LaLiga, https://www.laliga.com/en-GB/laliga-easports/standing)
   - Barcelona's dated league games: Wikipedia, "2025–26 FC Barcelona season" and "2026–27 FC Barcelona season"
     https://en.wikipedia.org/w/index.php?title=2025%E2%80%9326_FC_Barcelona_season&action=raw
     https://en.wikipedia.org/w/index.php?title=2026%E2%80%9327_FC_Barcelona_season&action=raw
   - The record ladder (longest league runs without a draw in Europe's top five leagues), as Nogomania's table
     states it, 12 Dec 2026 (its sources: FC Barcelona, GOAL, African Football):
     https://nogomania.com/read/Barcelona-have-broken-a-record-older-than-the-club-itself-Aston-Villa-held-it-for-134-years
   - Barcelona's league draws in 2023–24 and 2024–25: Wikipedia, "2023–24 La Liga" and "2024–25 La Liga", results
     matrices, fetched 2026-12-17 22:33 EST (…/index.php?title=2023%E2%80%9324_La_Liga&action=raw, and 2024%E2%80%9325)
   - Goal minutes for 2023–24 and 2024–25 (the like-for-like baseline: Barcelona's own games level after 80 minutes):
     Wikipedia, "2023–24 FC Barcelona season" and "2024–25 FC Barcelona season", fetched 2026-12-17 22:58 EST
     https://en.wikipedia.org/w/index.php?title=2023%E2%80%9324_FC_Barcelona_season&action=raw (and 2024%E2%80%9325)
     These two seasons are not checked against LaLiga's reports (that check covers four of the run's six late games).
   - Goal minutes: the goals lists in the same Barcelona season pages' La Liga match boxes (each box links LaLiga's
     match report); every box's goals add up to its score. 90+3 is kept as [90, 3].
   Counts are league games only; Barcelona drew in other competitions in this time.
   Next league game: Barcelona v Real Sociedad, 19 Dec 2026 (2026–27 season page).
*/
window.DAY_DATA = {
 "asOf": "14 December 2026",
 "window": "La Liga 2025–26 (all 380 games) and 2026–27 to 14 December 2026",
 "clubs": [
  {
   "code": "BAR",
   "name": "Barcelona",
   "p": 55,
   "w": 47,
   "d": 1,
   "l": 7,
   "seasons": {
    "2025–26": {
     "w": 31,
     "d": 1,
     "l": 6
    },
    "2026–27": {
     "w": 16,
     "d": 0,
     "l": 1
    }
   }
  },
  {
   "code": "RMA",
   "name": "Real Madrid",
   "p": 55,
   "w": 40,
   "d": 6,
   "l": 9,
   "seasons": {
    "2025–26": {
     "w": 27,
     "d": 5,
     "l": 6
    },
    "2026–27": {
     "w": 13,
     "d": 1,
     "l": 3
    }
   }
  },
  {
   "code": "ATM",
   "name": "Atlético Madrid",
   "p": 55,
   "w": 32,
   "d": 8,
   "l": 15,
   "seasons": {
    "2025–26": {
     "w": 21,
     "d": 6,
     "l": 11
    },
    "2026–27": {
     "w": 11,
     "d": 2,
     "l": 4
    }
   }
  },
  {
   "code": "VIL",
   "name": "Villarreal",
   "p": 54,
   "w": 29,
   "d": 9,
   "l": 16,
   "seasons": {
    "2025–26": {
     "w": 22,
     "d": 6,
     "l": 10
    },
    "2026–27": {
     "w": 7,
     "d": 3,
     "l": 6
    }
   }
  },
  {
   "code": "GET",
   "name": "Getafe",
   "p": 54,
   "w": 18,
   "d": 10,
   "l": 26,
   "seasons": {
    "2025–26": {
     "w": 15,
     "d": 6,
     "l": 17
    },
    "2026–27": {
     "w": 3,
     "d": 4,
     "l": 9
    }
   }
  },
  {
   "code": "RAC",
   "name": "Racing Santander",
   "p": 16,
   "w": 6,
   "d": 3,
   "l": 7,
   "seasons": {
    "2026–27": {
     "w": 6,
     "d": 3,
     "l": 7
    }
   }
  },
  {
   "code": "ATH",
   "name": "Athletic Bilbao",
   "p": 54,
   "w": 19,
   "d": 12,
   "l": 23,
   "seasons": {
    "2025–26": {
     "w": 13,
     "d": 6,
     "l": 19
    },
    "2026–27": {
     "w": 6,
     "d": 6,
     "l": 4
    }
   }
  },
  {
   "code": "SEV",
   "name": "Sevilla",
   "p": 54,
   "w": 19,
   "d": 12,
   "l": 23,
   "seasons": {
    "2025–26": {
     "w": 12,
     "d": 7,
     "l": 19
    },
    "2026–27": {
     "w": 7,
     "d": 5,
     "l": 4
    }
   }
  },
  {
   "code": "MLL",
   "name": "Mallorca",
   "p": 38,
   "w": 11,
   "d": 9,
   "l": 18,
   "seasons": {
    "2025–26": {
     "w": 11,
     "d": 9,
     "l": 18
    }
   }
  },
  {
   "code": "OSA",
   "name": "Osasuna",
   "p": 54,
   "w": 16,
   "d": 13,
   "l": 25,
   "seasons": {
    "2025–26": {
     "w": 11,
     "d": 9,
     "l": 18
    },
    "2026–27": {
     "w": 5,
     "d": 4,
     "l": 7
    }
   }
  },
  {
   "code": "RSO",
   "name": "Real Sociedad",
   "p": 55,
   "w": 19,
   "d": 14,
   "l": 22,
   "seasons": {
    "2025–26": {
     "w": 11,
     "d": 13,
     "l": 14
    },
    "2026–27": {
     "w": 8,
     "d": 1,
     "l": 8
    }
   }
  },
  {
   "code": "VAL",
   "name": "Valencia",
   "p": 54,
   "w": 17,
   "d": 15,
   "l": 22,
   "seasons": {
    "2025–26": {
     "w": 13,
     "d": 10,
     "l": 15
    },
    "2026–27": {
     "w": 4,
     "d": 5,
     "l": 7
    }
   }
  },
  {
   "code": "OVD",
   "name": "Oviedo",
   "p": 38,
   "w": 6,
   "d": 11,
   "l": 21,
   "seasons": {
    "2025–26": {
     "w": 6,
     "d": 11,
     "l": 21
    }
   }
  },
  {
   "code": "ALA",
   "name": "Alavés",
   "p": 54,
   "w": 16,
   "d": 16,
   "l": 22,
   "seasons": {
    "2025–26": {
     "w": 11,
     "d": 10,
     "l": 17
    },
    "2026–27": {
     "w": 5,
     "d": 6,
     "l": 5
    }
   }
  },
  {
   "code": "ESP",
   "name": "Espanyol",
   "p": 54,
   "w": 16,
   "d": 16,
   "l": 22,
   "seasons": {
    "2025–26": {
     "w": 12,
     "d": 10,
     "l": 16
    },
    "2026–27": {
     "w": 4,
     "d": 6,
     "l": 6
    }
   }
  },
  {
   "code": "LEV",
   "name": "Levante",
   "p": 54,
   "w": 13,
   "d": 16,
   "l": 25,
   "seasons": {
    "2025–26": {
     "w": 11,
     "d": 9,
     "l": 18
    },
    "2026–27": {
     "w": 2,
     "d": 7,
     "l": 7
    }
   }
  },
  {
   "code": "MAL",
   "name": "Málaga",
   "p": 16,
   "w": 0,
   "d": 5,
   "l": 11,
   "seasons": {
    "2026–27": {
     "w": 0,
     "d": 5,
     "l": 11
    }
   }
  },
  {
   "code": "RAY",
   "name": "Rayo Vallecano",
   "p": 54,
   "w": 17,
   "d": 17,
   "l": 20,
   "seasons": {
    "2025–26": {
     "w": 12,
     "d": 14,
     "l": 12
    },
    "2026–27": {
     "w": 5,
     "d": 3,
     "l": 8
    }
   }
  },
  {
   "code": "ELC",
   "name": "Elche",
   "p": 54,
   "w": 12,
   "d": 19,
   "l": 23,
   "seasons": {
    "2025–26": {
     "w": 10,
     "d": 13,
     "l": 15
    },
    "2026–27": {
     "w": 2,
     "d": 6,
     "l": 8
    }
   }
  },
  {
   "code": "BET",
   "name": "Real Betis",
   "p": 54,
   "w": 24,
   "d": 19,
   "l": 11,
   "seasons": {
    "2025–26": {
     "w": 15,
     "d": 15,
     "l": 8
    },
    "2026–27": {
     "w": 9,
     "d": 4,
     "l": 3
    }
   }
  },
  {
   "code": "GIR",
   "name": "Girona",
   "p": 38,
   "w": 9,
   "d": 14,
   "l": 15,
   "seasons": {
    "2025–26": {
     "w": 9,
     "d": 14,
     "l": 15
    }
   }
  },
  {
   "code": "CEL",
   "name": "Celta Vigo",
   "p": 54,
   "w": 16,
   "d": 20,
   "l": 18,
   "seasons": {
    "2025–26": {
     "w": 14,
     "d": 12,
     "l": 12
    },
    "2026–27": {
     "w": 2,
     "d": 8,
     "l": 6
    }
   }
  },
  {
   "code": "DEP",
   "name": "Deportivo A Coruña",
   "p": 16,
   "w": 4,
   "d": 7,
   "l": 5,
   "seasons": {
    "2026–27": {
     "w": 4,
     "d": 7,
     "l": 5
    }
   }
  }
 ],
 "league": {
  "2025–26": {
   "games": 380,
   "draws": 93
  },
  "2026–27": {
   "games": 162,
   "draws": 43
  }
 },
 "barcelona": {
  "games": [
   {
    "season": "2025–26",
    "opp": "Mallorca",
    "home": false,
    "score": "0–3",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      7,
      0,
      1
     ],
     [
      23,
      0,
      1
     ],
     [
      90,
      4,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-rcd-mallorca-fc-barcelona-1",
    "r": "w",
    "iso": "2025-08-16",
    "decider": [
     7,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Levante",
    "home": false,
    "score": "2–3",
    "gf": 3,
    "ga": 2,
    "goals": [
     [
      15,
      0,
      0
     ],
     [
      45,
      7,
      0
     ],
     [
      49,
      0,
      1
     ],
     [
      52,
      0,
      1
     ],
     [
      90,
      1,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-levante-ud-fc-barcelona-2",
    "r": "w",
    "iso": "2025-08-23",
    "decider": [
     90,
     1
    ]
   },
   {
    "season": "2025–26",
    "opp": "Rayo Vallecano",
    "home": false,
    "score": "1–1",
    "gf": 1,
    "ga": 1,
    "goals": [
     [
      40,
      0,
      1
     ],
     [
      67,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-rayo-vallecano-fc-barcelona-3",
    "r": "d",
    "iso": "2025-08-31",
    "decider": null
   },
   {
    "season": "2025–26",
    "opp": "Valencia",
    "home": true,
    "score": "6–0",
    "gf": 6,
    "ga": 0,
    "goals": [
     [
      29,
      0,
      1
     ],
     [
      53,
      0,
      1
     ],
     [
      56,
      0,
      1
     ],
     [
      66,
      0,
      1
     ],
     [
      76,
      0,
      1
     ],
     [
      86,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-valencia-cf-4",
    "r": "w",
    "iso": "2025-09-14",
    "decider": [
     29,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Getafe",
    "home": true,
    "score": "3–0",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      15,
      0,
      1
     ],
     [
      34,
      0,
      1
     ],
     [
      62,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-getafe-cf-5",
    "r": "w",
    "iso": "2025-09-21",
    "decider": [
     15,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Oviedo",
    "home": false,
    "score": "1–3",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      33,
      0,
      0
     ],
     [
      56,
      0,
      1
     ],
     [
      70,
      0,
      1
     ],
     [
      88,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-oviedo-fc-barcelona-6",
    "r": "w",
    "iso": "2025-09-25",
    "decider": [
     70,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Sociedad",
    "home": true,
    "score": "2–1",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      31,
      0,
      0
     ],
     [
      43,
      0,
      1
     ],
     [
      59,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-real-sociedad-7",
    "r": "w",
    "iso": "2025-09-28",
    "decider": [
     59,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Sevilla",
    "home": false,
    "score": "4–1",
    "gf": 1,
    "ga": 4,
    "goals": [
     [
      13,
      0,
      0
     ],
     [
      37,
      0,
      0
     ],
     [
      45,
      7,
      1
     ],
     [
      90,
      0,
      0
     ],
     [
      90,
      6,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-sevilla-fc-fc-barcelona-8",
    "r": "l",
    "iso": "2025-10-05",
    "decider": [
     13,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Girona",
    "home": true,
    "score": "2–1",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      13,
      0,
      1
     ],
     [
      20,
      0,
      0
     ],
     [
      90,
      3,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-girona-fc-9",
    "r": "w",
    "iso": "2025-10-18",
    "decider": [
     90,
     3
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Madrid",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      22,
      0,
      0
     ],
     [
      38,
      0,
      1
     ],
     [
      43,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-madrid-fc-barcelona-10",
    "r": "l",
    "iso": "2025-10-26",
    "decider": [
     43,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Elche",
    "home": true,
    "score": "3–1",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      9,
      0,
      1
     ],
     [
      11,
      0,
      1
     ],
     [
      42,
      0,
      0
     ],
     [
      61,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-elche-cf-11",
    "r": "w",
    "iso": "2025-11-02",
    "decider": [
     9,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Celta Vigo",
    "home": false,
    "score": "2–4",
    "gf": 4,
    "ga": 2,
    "goals": [
     [
      10,
      0,
      1
     ],
     [
      11,
      0,
      0
     ],
     [
      37,
      0,
      1
     ],
     [
      43,
      0,
      0
     ],
     [
      45,
      4,
      1
     ],
     [
      73,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-rc-celta-fc-barcelona-12",
    "r": "w",
    "iso": "2025-11-09",
    "decider": [
     45,
     4
    ]
   },
   {
    "season": "2025–26",
    "opp": "Athletic Bilbao",
    "home": true,
    "score": "4–0",
    "gf": 4,
    "ga": 0,
    "goals": [
     [
      4,
      0,
      1
     ],
     [
      45,
      3,
      1
     ],
     [
      48,
      0,
      1
     ],
     [
      90,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-athletic-club-13",
    "r": "w",
    "iso": "2025-11-22",
    "decider": [
     4,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Alavés",
    "home": true,
    "score": "3–1",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      1,
      0,
      0
     ],
     [
      8,
      0,
      1
     ],
     [
      26,
      0,
      1
     ],
     [
      90,
      3,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-deportivo-alaves-14",
    "r": "w",
    "iso": "2025-11-29",
    "decider": [
     26,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Atlético Madrid",
    "home": true,
    "score": "3–1",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      19,
      0,
      0
     ],
     [
      26,
      0,
      1
     ],
     [
      65,
      0,
      1
     ],
     [
      90,
      6,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-atletico-de-madrid-19",
    "r": "w",
    "iso": "2025-12-02",
    "decider": [
     65,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Betis",
    "home": false,
    "score": "3–5",
    "gf": 5,
    "ga": 3,
    "goals": [
     [
      6,
      0,
      0
     ],
     [
      11,
      0,
      1
     ],
     [
      13,
      0,
      1
     ],
     [
      31,
      0,
      1
     ],
     [
      40,
      0,
      1
     ],
     [
      59,
      0,
      1
     ],
     [
      85,
      0,
      0
     ],
     [
      90,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-betis-fc-barcelona-15",
    "r": "w",
    "iso": "2025-12-06",
    "decider": [
     13,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Osasuna",
    "home": true,
    "score": "2–0",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      70,
      0,
      1
     ],
     [
      86,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-ca-osasuna-16",
    "r": "w",
    "iso": "2025-12-13",
    "decider": [
     70,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Villarreal",
    "home": false,
    "score": "0–2",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      12,
      0,
      1
     ],
     [
      63,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-villarreal-cf-fc-barcelona-17",
    "r": "w",
    "iso": "2025-12-21",
    "decider": [
     12,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Espanyol",
    "home": false,
    "score": "0–2",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      86,
      0,
      1
     ],
     [
      90,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-rcd-espanyol-de-barcelona-fc-barcelona-18",
    "r": "w",
    "iso": "2026-01-03",
    "decider": [
     86,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Sociedad",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      32,
      0,
      0
     ],
     [
      70,
      0,
      1
     ],
     [
      71,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-sociedad-fc-barcelona-20",
    "r": "l",
    "iso": "2026-01-18",
    "decider": [
     71,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Oviedo",
    "home": true,
    "score": "3–0",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      52,
      0,
      1
     ],
     [
      57,
      0,
      1
     ],
     [
      73,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-real-oviedo-21",
    "r": "w",
    "iso": "2026-01-25",
    "decider": [
     52,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Elche",
    "home": false,
    "score": "1–3",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      6,
      0,
      1
     ],
     [
      29,
      0,
      0
     ],
     [
      40,
      0,
      1
     ],
     [
      72,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-elche-cf-fc-barcelona-22",
    "r": "w",
    "iso": "2026-01-31",
    "decider": [
     40,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Mallorca",
    "home": true,
    "score": "3–0",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      29,
      0,
      1
     ],
     [
      61,
      0,
      1
     ],
     [
      83,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-rcd-mallorca-23",
    "r": "w",
    "iso": "2026-02-07",
    "decider": [
     29,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Girona",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      59,
      0,
      1
     ],
     [
      61,
      0,
      0
     ],
     [
      86,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-girona-fc-fc-barcelona-24",
    "r": "l",
    "iso": "2026-02-16",
    "decider": [
     86,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Levante",
    "home": true,
    "score": "3–0",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      4,
      0,
      1
     ],
     [
      32,
      0,
      1
     ],
     [
      81,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-levante-ud-25",
    "r": "w",
    "iso": "2026-02-22",
    "decider": [
     4,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Villarreal",
    "home": true,
    "score": "4–1",
    "gf": 4,
    "ga": 1,
    "goals": [
     [
      28,
      0,
      1
     ],
     [
      37,
      0,
      1
     ],
     [
      49,
      0,
      0
     ],
     [
      69,
      0,
      1
     ],
     [
      90,
      1,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-villarreal-cf-26",
    "r": "w",
    "iso": "2026-02-28",
    "decider": [
     28,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Athletic Bilbao",
    "home": false,
    "score": "0–1",
    "gf": 1,
    "ga": 0,
    "goals": [
     [
      68,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-athletic-club-fc-barcelona-27",
    "r": "w",
    "iso": "2026-03-07",
    "decider": [
     68,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Sevilla",
    "home": true,
    "score": "5–2",
    "gf": 5,
    "ga": 2,
    "goals": [
     [
      9,
      0,
      1
     ],
     [
      21,
      0,
      1
     ],
     [
      38,
      0,
      1
     ],
     [
      45,
      3,
      0
     ],
     [
      51,
      0,
      1
     ],
     [
      60,
      0,
      1
     ],
     [
      90,
      2,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-sevilla-fc-28",
    "r": "w",
    "iso": "2026-03-15",
    "decider": [
     9,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Rayo Vallecano",
    "home": true,
    "score": "1–0",
    "gf": 1,
    "ga": 0,
    "goals": [
     [
      24,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-rayo-vallecano-29",
    "r": "w",
    "iso": "2026-03-22",
    "decider": [
     24,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Atlético Madrid",
    "home": false,
    "score": "1–2",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      39,
      0,
      0
     ],
     [
      42,
      0,
      1
     ],
     [
      87,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-atletico-de-madrid-fc-barcelona-30",
    "r": "w",
    "iso": "2026-04-04",
    "decider": [
     87,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Espanyol",
    "home": true,
    "score": "4–1",
    "gf": 4,
    "ga": 1,
    "goals": [
     [
      9,
      0,
      1
     ],
     [
      25,
      0,
      1
     ],
     [
      56,
      0,
      0
     ],
     [
      87,
      0,
      1
     ],
     [
      89,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-rcd-espanyol-de-barcelona-31",
    "r": "w",
    "iso": "2026-04-11",
    "decider": [
     9,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Celta Vigo",
    "home": true,
    "score": "1–0",
    "gf": 1,
    "ga": 0,
    "goals": [
     [
      40,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-rc-celta-33",
    "r": "w",
    "iso": "2026-04-22",
    "decider": [
     40,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Getafe",
    "home": false,
    "score": "0–2",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      45,
      0,
      1
     ],
     [
      74,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-getafe-cf-fc-barcelona-32",
    "r": "w",
    "iso": "2026-04-25",
    "decider": [
     45,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Osasuna",
    "home": false,
    "score": "1–2",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      81,
      0,
      1
     ],
     [
      86,
      0,
      1
     ],
     [
      88,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-ca-osasuna-fc-barcelona-34",
    "r": "w",
    "iso": "2026-05-02",
    "decider": [
     81,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Madrid",
    "home": true,
    "score": "2–0",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      9,
      0,
      1
     ],
     [
      18,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-real-madrid-35",
    "r": "w",
    "iso": "2026-05-10",
    "decider": [
     9,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Alavés",
    "home": false,
    "score": "1–0",
    "gf": 0,
    "ga": 1,
    "goals": [
     [
      45,
      1,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-deportivo-alaves-fc-barcelona-36",
    "r": "l",
    "iso": "2026-05-13",
    "decider": [
     45,
     1
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Betis",
    "home": true,
    "score": "3–1",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      28,
      0,
      1
     ],
     [
      62,
      0,
      1
     ],
     [
      69,
      0,
      0
     ],
     [
      74,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-fc-barcelona-real-betis-37",
    "r": "w",
    "iso": "2026-05-17",
    "decider": [
     28,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Valencia",
    "home": false,
    "score": "3–1",
    "gf": 1,
    "ga": 3,
    "goals": [
     [
      61,
      0,
      1
     ],
     [
      66,
      0,
      0
     ],
     [
      71,
      0,
      0
     ],
     [
      90,
      7,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-valencia-cf-fc-barcelona-38",
    "r": "l",
    "iso": "2026-05-23",
    "decider": [
     71,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Elche",
    "home": false,
    "score": "0–5",
    "gf": 5,
    "ga": 0,
    "goals": [
     [
      14,
      0,
      1
     ],
     [
      45,
      3,
      1
     ],
     [
      67,
      0,
      1
     ],
     [
      71,
      0,
      1
     ],
     [
      79,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-elche-cf-fc-barcelona-2",
    "r": "w",
    "iso": "2026-08-23",
    "decider": [
     14,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Athletic Bilbao",
    "home": true,
    "score": "2–0",
    "gf": 2,
    "ga": 0,
    "goals": [
     [
      37,
      0,
      1
     ],
     [
      82,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-athletic-club-1",
    "r": "w",
    "iso": "2026-08-27",
    "decider": [
     37,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Rayo Vallecano",
    "home": true,
    "score": "5–2",
    "gf": 5,
    "ga": 2,
    "goals": [
     [
      12,
      0,
      0
     ],
     [
      19,
      0,
      1
     ],
     [
      21,
      0,
      1
     ],
     [
      51,
      0,
      1
     ],
     [
      59,
      0,
      0
     ],
     [
      71,
      0,
      1
     ],
     [
      90,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-rayo-vallecano-3",
    "r": "w",
    "iso": "2026-08-31",
    "decider": [
     21,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Valencia",
    "home": false,
    "score": "0–5",
    "gf": 5,
    "ga": 0,
    "goals": [
     [
      6,
      0,
      1
     ],
     [
      22,
      0,
      1
     ],
     [
      50,
      0,
      1
     ],
     [
      79,
      0,
      1
     ],
     [
      84,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-valencia-cf-fc-barcelona-4",
    "r": "w",
    "iso": "2026-09-06",
    "decider": [
     6,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Levante",
    "home": false,
    "score": "2–4",
    "gf": 4,
    "ga": 2,
    "goals": [
     [
      5,
      0,
      1
     ],
     [
      19,
      0,
      1
     ],
     [
      48,
      0,
      1
     ],
     [
      79,
      0,
      0
     ],
     [
      88,
      0,
      0
     ],
     [
      90,
      3,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-levante-ud-fc-barcelona-5",
    "r": "w",
    "iso": "2026-09-13",
    "decider": [
     5,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Racing Santander",
    "home": true,
    "score": "7–2",
    "gf": 7,
    "ga": 2,
    "goals": [
     [
      8,
      0,
      1
     ],
     [
      25,
      0,
      1
     ],
     [
      30,
      0,
      0
     ],
     [
      36,
      0,
      1
     ],
     [
      42,
      0,
      1
     ],
     [
      65,
      0,
      0
     ],
     [
      67,
      0,
      1
     ],
     [
      79,
      0,
      1
     ],
     [
      89,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-r-racing-club-6",
    "r": "w",
    "iso": "2026-09-16",
    "decider": [
     8,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Sevilla",
    "home": false,
    "score": "1–3",
    "gf": 3,
    "ga": 1,
    "goals": [
     [
      19,
      0,
      0
     ],
     [
      22,
      0,
      1
     ],
     [
      52,
      0,
      1
     ],
     [
      69,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-sevilla-fc-fc-barcelona-7",
    "r": "w",
    "iso": "2026-09-19",
    "decider": [
     52,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Getafe",
    "home": true,
    "score": "3–0",
    "gf": 3,
    "ga": 0,
    "goals": [
     [
      2,
      0,
      1
     ],
     [
      30,
      0,
      1
     ],
     [
      73,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-getafe-cf-8",
    "r": "w",
    "iso": "2026-10-10",
    "decider": [
     2,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Real Betis",
    "home": false,
    "score": "2–5",
    "gf": 5,
    "ga": 2,
    "goals": [
     [
      10,
      0,
      1
     ],
     [
      27,
      0,
      0
     ],
     [
      41,
      0,
      1
     ],
     [
      51,
      0,
      1
     ],
     [
      53,
      0,
      0
     ],
     [
      62,
      0,
      1
     ],
     [
      81,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-real-betis-fc-barcelona-9",
    "r": "w",
    "iso": "2026-10-17",
    "decider": [
     41,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Real Madrid",
    "home": true,
    "score": "1–2",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      41,
      0,
      0
     ],
     [
      61,
      0,
      1
     ],
     [
      87,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-real-madrid-10",
    "r": "l",
    "iso": "2026-10-25",
    "decider": [
     87,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Alavés",
    "home": true,
    "score": "6–1",
    "gf": 6,
    "ga": 1,
    "goals": [
     [
      8,
      0,
      1
     ],
     [
      23,
      0,
      1
     ],
     [
      41,
      0,
      1
     ],
     [
      45,
      1,
      1
     ],
     [
      64,
      0,
      1
     ],
     [
      81,
      0,
      1
     ],
     [
      84,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-deportivo-alaves-11",
    "r": "w",
    "iso": "2026-10-31",
    "decider": [
     8,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Atlético Madrid",
    "home": false,
    "score": "1–2",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      10,
      0,
      0
     ],
     [
      45,
      0,
      1
     ],
     [
      66,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-atletico-de-madrid-fc-barcelona-12",
    "r": "w",
    "iso": "2026-11-08",
    "decider": [
     66,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Villarreal",
    "home": true,
    "score": "3–2",
    "gf": 3,
    "ga": 2,
    "goals": [
     [
      5,
      0,
      0
     ],
     [
      7,
      0,
      0
     ],
     [
      57,
      0,
      1
     ],
     [
      61,
      0,
      1
     ],
     [
      67,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-villarreal-cf-13",
    "r": "w",
    "iso": "2026-11-22",
    "decider": [
     67,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Deportivo A Coruña",
    "home": false,
    "score": "1–5",
    "gf": 5,
    "ga": 1,
    "goals": [
     [
      2,
      0,
      1
     ],
     [
      9,
      0,
      0
     ],
     [
      20,
      0,
      1
     ],
     [
      50,
      0,
      1
     ],
     [
      83,
      0,
      1
     ],
     [
      90,
      1,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-rc-deportivo-fc-barcelona-14",
    "r": "w",
    "iso": "2026-11-29",
    "decider": [
     20,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Atlético Madrid",
    "home": true,
    "score": "2–1",
    "gf": 2,
    "ga": 1,
    "goals": [
     [
      27,
      0,
      1
     ],
     [
      50,
      0,
      1
     ],
     [
      88,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-atletico-de-madrid-23",
    "r": "w",
    "iso": "2026-12-02",
    "decider": [
     27,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Celta Vigo",
    "home": true,
    "score": "4–1",
    "gf": 4,
    "ga": 1,
    "goals": [
     [
      42,
      0,
      1
     ],
     [
      57,
      0,
      1
     ],
     [
      68,
      0,
      1
     ],
     [
      81,
      0,
      1
     ],
     [
      89,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-rc-celta-15",
    "r": "w",
    "iso": "2026-12-05",
    "decider": [
     42,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Málaga",
    "home": false,
    "score": "0–6",
    "gf": 6,
    "ga": 0,
    "goals": [
     [
      15,
      0,
      1
     ],
     [
      33,
      0,
      1
     ],
     [
      45,
      4,
      1
     ],
     [
      77,
      0,
      1
     ],
     [
      80,
      0,
      1
     ],
     [
      85,
      0,
      1
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-malaga-cf-fc-barcelona-16",
    "r": "w",
    "iso": "2026-12-12",
    "decider": [
     15,
     0
    ]
   }
  ],
  "lastDraw": "2025-08-31",
  "run": {
   "games": 52,
   "w": 45,
   "l": 7,
   "d": 0,
   "from": "2025-09-14",
   "to": "2026-12-12"
  },
  "losses": [
   {
    "season": "2025–26",
    "opp": "Sevilla",
    "home": false,
    "score": "4–1",
    "gf": 1,
    "ga": 4,
    "goals": [
     [
      13,
      0,
      0
     ],
     [
      37,
      0,
      0
     ],
     [
      45,
      7,
      1
     ],
     [
      90,
      0,
      0
     ],
     [
      90,
      6,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-sevilla-fc-fc-barcelona-8",
    "r": "l",
    "iso": "2025-10-05",
    "decider": [
     13,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Madrid",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      22,
      0,
      0
     ],
     [
      38,
      0,
      1
     ],
     [
      43,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-madrid-fc-barcelona-10",
    "r": "l",
    "iso": "2025-10-26",
    "decider": [
     43,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Real Sociedad",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      32,
      0,
      0
     ],
     [
      70,
      0,
      1
     ],
     [
      71,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-real-sociedad-fc-barcelona-20",
    "r": "l",
    "iso": "2026-01-18",
    "decider": [
     71,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Girona",
    "home": false,
    "score": "2–1",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      59,
      0,
      1
     ],
     [
      61,
      0,
      0
     ],
     [
      86,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-girona-fc-fc-barcelona-24",
    "r": "l",
    "iso": "2026-02-16",
    "decider": [
     86,
     0
    ]
   },
   {
    "season": "2025–26",
    "opp": "Alavés",
    "home": false,
    "score": "1–0",
    "gf": 0,
    "ga": 1,
    "goals": [
     [
      45,
      1,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-deportivo-alaves-fc-barcelona-36",
    "r": "l",
    "iso": "2026-05-13",
    "decider": [
     45,
     1
    ]
   },
   {
    "season": "2025–26",
    "opp": "Valencia",
    "home": false,
    "score": "3–1",
    "gf": 1,
    "ga": 3,
    "goals": [
     [
      61,
      0,
      1
     ],
     [
      66,
      0,
      0
     ],
     [
      71,
      0,
      0
     ],
     [
      90,
      7,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2025-2026-laliga-ea-sports-valencia-cf-fc-barcelona-38",
    "r": "l",
    "iso": "2026-05-23",
    "decider": [
     71,
     0
    ]
   },
   {
    "season": "2026–27",
    "opp": "Real Madrid",
    "home": true,
    "score": "1–2",
    "gf": 1,
    "ga": 2,
    "goals": [
     [
      41,
      0,
      0
     ],
     [
      61,
      0,
      1
     ],
     [
      87,
      0,
      0
     ]
    ],
    "report": "https://www.laliga.com/en-GB/match/temporada-2026-2027-laliga-ea-sports-fc-barcelona-real-madrid-10",
    "r": "l",
    "iso": "2026-10-25",
    "decider": [
     87,
     0
    ]
   }
  ],
  "late": {
   "minute": 80,
   "games": [
    "2025-10-18",
    "2026-01-03",
    "2026-02-16",
    "2026-04-04",
    "2026-05-02",
    "2026-10-25"
   ],
   "w": 4,
   "l": 2,
   "levelAfter": {
    "60": 10,
    "70": 8,
    "75": 6,
    "80": 6,
    "85": 5,
    "90": 0
   }
  },
  "before": {
   "seasons": [
    "2023–24",
    "2024–25"
   ],
   "games": [
    {
     "iso": "2023-08-13",
     "season": "2023–24",
     "opp": "Getafe",
     "home": false,
     "score": "0–0",
     "gf": 0,
     "ga": 0,
     "goals": [],
     "r": "d"
    },
    {
     "iso": "2023-08-20",
     "season": "2023–24",
     "opp": "Cádiz",
     "home": true,
     "score": "2–0",
     "gf": 2,
     "ga": 0,
     "goals": [
      [
       82,
       0,
       1
      ],
      [
       90,
       4,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-08-27",
     "season": "2023–24",
     "opp": "Villarreal",
     "home": false,
     "score": "3–4",
     "gf": 4,
     "ga": 3,
     "goals": [
      [
       12,
       0,
       1
      ],
      [
       15,
       0,
       1
      ],
      [
       26,
       0,
       0
      ],
      [
       40,
       0,
       0
      ],
      [
       50,
       0,
       0
      ],
      [
       68,
       0,
       1
      ],
      [
       71,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-09-03",
     "season": "2023–24",
     "opp": "Osasuna",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       45,
       1,
       1
      ],
      [
       76,
       0,
       0
      ],
      [
       85,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-09-16",
     "season": "2023–24",
     "opp": "Real Betis",
     "home": true,
     "score": "5–0",
     "gf": 5,
     "ga": 0,
     "goals": [
      [
       25,
       0,
       1
      ],
      [
       32,
       0,
       1
      ],
      [
       62,
       0,
       1
      ],
      [
       66,
       0,
       1
      ],
      [
       81,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-09-23",
     "season": "2023–24",
     "opp": "Celta Vigo",
     "home": true,
     "score": "3–2",
     "gf": 3,
     "ga": 2,
     "goals": [
      [
       19,
       0,
       0
      ],
      [
       76,
       0,
       0
      ],
      [
       81,
       0,
       1
      ],
      [
       85,
       0,
       1
      ],
      [
       89,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-09-26",
     "season": "2023–24",
     "opp": "Mallorca",
     "home": false,
     "score": "2–2",
     "gf": 2,
     "ga": 2,
     "goals": [
      [
       8,
       0,
       0
      ],
      [
       41,
       0,
       1
      ],
      [
       45,
       3,
       0
      ],
      [
       75,
       0,
       1
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2023-09-29",
     "season": "2023–24",
     "opp": "Sevilla",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       76,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-10-08",
     "season": "2023–24",
     "opp": "Granada",
     "home": false,
     "score": "2–2",
     "gf": 2,
     "ga": 2,
     "goals": [
      [
       1,
       0,
       0
      ],
      [
       29,
       0,
       0
      ],
      [
       45,
       1,
       1
      ],
      [
       85,
       0,
       1
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2023-10-22",
     "season": "2023–24",
     "opp": "Athletic Bilbao",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       80,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-10-28",
     "season": "2023–24",
     "opp": "Real Madrid",
     "home": true,
     "score": "1–2",
     "gf": 1,
     "ga": 2,
     "goals": [
      [
       6,
       0,
       1
      ],
      [
       68,
       0,
       0
      ],
      [
       90,
       2,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2023-11-04",
     "season": "2023–24",
     "opp": "Real Sociedad",
     "home": false,
     "score": "0–1",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       90,
       2,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-11-12",
     "season": "2023–24",
     "opp": "Alavés",
     "home": true,
     "score": "2–1",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       1,
       0,
       0
      ],
      [
       53,
       0,
       1
      ],
      [
       77,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-11-25",
     "season": "2023–24",
     "opp": "Rayo Vallecano",
     "home": false,
     "score": "1–1",
     "gf": 1,
     "ga": 1,
     "goals": [
      [
       39,
       0,
       0
      ],
      [
       82,
       0,
       1
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2023-12-03",
     "season": "2023–24",
     "opp": "Atlético Madrid",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       28,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2023-12-10",
     "season": "2023–24",
     "opp": "Girona",
     "home": true,
     "score": "2–4",
     "gf": 2,
     "ga": 4,
     "goals": [
      [
       12,
       0,
       0
      ],
      [
       19,
       0,
       1
      ],
      [
       40,
       0,
       0
      ],
      [
       80,
       0,
       0
      ],
      [
       90,
       2,
       1
      ],
      [
       90,
       5,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2023-12-16",
     "season": "2023–24",
     "opp": "Valencia",
     "home": false,
     "score": "1–1",
     "gf": 1,
     "ga": 1,
     "goals": [
      [
       55,
       0,
       1
      ],
      [
       70,
       0,
       0
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2023-12-20",
     "season": "2023–24",
     "opp": "Almería",
     "home": true,
     "score": "3–2",
     "gf": 3,
     "ga": 2,
     "goals": [
      [
       33,
       0,
       1
      ],
      [
       41,
       0,
       0
      ],
      [
       60,
       0,
       1
      ],
      [
       71,
       0,
       0
      ],
      [
       83,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-01-04",
     "season": "2023–24",
     "opp": "Las Palmas",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       12,
       0,
       0
      ],
      [
       56,
       0,
       1
      ],
      [
       90,
       3,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-01-21",
     "season": "2023–24",
     "opp": "Real Betis",
     "home": false,
     "score": "2–4",
     "gf": 4,
     "ga": 2,
     "goals": [
      [
       21,
       0,
       1
      ],
      [
       48,
       0,
       1
      ],
      [
       56,
       0,
       0
      ],
      [
       59,
       0,
       0
      ],
      [
       90,
       0,
       1
      ],
      [
       90,
       2,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-01-27",
     "season": "2023–24",
     "opp": "Villarreal",
     "home": true,
     "score": "3–5",
     "gf": 3,
     "ga": 5,
     "goals": [
      [
       41,
       0,
       0
      ],
      [
       54,
       0,
       0
      ],
      [
       60,
       0,
       1
      ],
      [
       68,
       0,
       1
      ],
      [
       72,
       0,
       1
      ],
      [
       84,
       0,
       0
      ],
      [
       90,
       9,
       0
      ],
      [
       90,
       12,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-01-31",
     "season": "2023–24",
     "opp": "Osasuna",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       63,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-02-03",
     "season": "2023–24",
     "opp": "Alavés",
     "home": false,
     "score": "1–3",
     "gf": 3,
     "ga": 1,
     "goals": [
      [
       22,
       0,
       1
      ],
      [
       49,
       0,
       1
      ],
      [
       51,
       0,
       0
      ],
      [
       63,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-02-11",
     "season": "2023–24",
     "opp": "Granada",
     "home": true,
     "score": "3–3",
     "gf": 3,
     "ga": 3,
     "goals": [
      [
       14,
       0,
       1
      ],
      [
       43,
       0,
       0
      ],
      [
       60,
       0,
       0
      ],
      [
       63,
       0,
       1
      ],
      [
       66,
       0,
       0
      ],
      [
       80,
       0,
       1
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2024-02-17",
     "season": "2023–24",
     "opp": "Celta Vigo",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       45,
       0,
       1
      ],
      [
       47,
       0,
       0
      ],
      [
       90,
       7,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-02-24",
     "season": "2023–24",
     "opp": "Getafe",
     "home": true,
     "score": "4–0",
     "gf": 4,
     "ga": 0,
     "goals": [
      [
       20,
       0,
       1
      ],
      [
       53,
       0,
       1
      ],
      [
       61,
       0,
       1
      ],
      [
       90,
       1,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-03-03",
     "season": "2023–24",
     "opp": "Athletic Bilbao",
     "home": false,
     "score": "0–0",
     "gf": 0,
     "ga": 0,
     "goals": [],
     "r": "d"
    },
    {
     "iso": "2024-03-08",
     "season": "2023–24",
     "opp": "Mallorca",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       73,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-03-17",
     "season": "2023–24",
     "opp": "Atlético Madrid",
     "home": false,
     "score": "0–3",
     "gf": 3,
     "ga": 0,
     "goals": [
      [
       38,
       0,
       1
      ],
      [
       47,
       0,
       1
      ],
      [
       65,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-03-30",
     "season": "2023–24",
     "opp": "Las Palmas",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       59,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-04-13",
     "season": "2023–24",
     "opp": "Cádiz",
     "home": false,
     "score": "0–1",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       37,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-04-21",
     "season": "2023–24",
     "opp": "Real Madrid",
     "home": false,
     "score": "3–2",
     "gf": 2,
     "ga": 3,
     "goals": [
      [
       6,
       0,
       1
      ],
      [
       18,
       0,
       0
      ],
      [
       69,
       0,
       1
      ],
      [
       73,
       0,
       0
      ],
      [
       90,
       1,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-04-29",
     "season": "2023–24",
     "opp": "Valencia",
     "home": true,
     "score": "4–2",
     "gf": 4,
     "ga": 2,
     "goals": [
      [
       22,
       0,
       1
      ],
      [
       27,
       0,
       0
      ],
      [
       38,
       0,
       0
      ],
      [
       49,
       0,
       1
      ],
      [
       82,
       0,
       1
      ],
      [
       90,
       3,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-05-04",
     "season": "2023–24",
     "opp": "Girona",
     "home": false,
     "score": "4–2",
     "gf": 2,
     "ga": 4,
     "goals": [
      [
       3,
       0,
       1
      ],
      [
       4,
       0,
       0
      ],
      [
       45,
       1,
       1
      ],
      [
       65,
       0,
       0
      ],
      [
       67,
       0,
       0
      ],
      [
       74,
       0,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-05-13",
     "season": "2023–24",
     "opp": "Real Sociedad",
     "home": true,
     "score": "2–0",
     "gf": 2,
     "ga": 0,
     "goals": [
      [
       40,
       0,
       1
      ],
      [
       90,
       3,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-05-16",
     "season": "2023–24",
     "opp": "Almería",
     "home": false,
     "score": "0–2",
     "gf": 2,
     "ga": 0,
     "goals": [
      [
       14,
       0,
       1
      ],
      [
       67,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-05-19",
     "season": "2023–24",
     "opp": "Rayo Vallecano",
     "home": true,
     "score": "3–0",
     "gf": 3,
     "ga": 0,
     "goals": [
      [
       3,
       0,
       1
      ],
      [
       72,
       0,
       1
      ],
      [
       75,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-05-26",
     "season": "2023–24",
     "opp": "Sevilla",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       15,
       0,
       1
      ],
      [
       31,
       0,
       0
      ],
      [
       59,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-08-17",
     "season": "2024–25",
     "opp": "Valencia",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       44,
       0,
       0
      ],
      [
       45,
       5,
       1
      ],
      [
       49,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-08-24",
     "season": "2024–25",
     "opp": "Athletic Bilbao",
     "home": true,
     "score": "2–1",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       24,
       0,
       1
      ],
      [
       42,
       0,
       0
      ],
      [
       75,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-08-27",
     "season": "2024–25",
     "opp": "Rayo Vallecano",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       9,
       0,
       0
      ],
      [
       60,
       0,
       1
      ],
      [
       82,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-08-31",
     "season": "2024–25",
     "opp": "Valladolid",
     "home": true,
     "score": "7–0",
     "gf": 7,
     "ga": 0,
     "goals": [
      [
       20,
       0,
       1
      ],
      [
       24,
       0,
       1
      ],
      [
       45,
       2,
       1
      ],
      [
       64,
       0,
       1
      ],
      [
       72,
       0,
       1
      ],
      [
       82,
       0,
       1
      ],
      [
       85,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-09-15",
     "season": "2024–25",
     "opp": "Girona",
     "home": false,
     "score": "1–4",
     "gf": 4,
     "ga": 1,
     "goals": [
      [
       30,
       0,
       1
      ],
      [
       37,
       0,
       1
      ],
      [
       47,
       0,
       1
      ],
      [
       64,
       0,
       1
      ],
      [
       80,
       0,
       0
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-09-22",
     "season": "2024–25",
     "opp": "Villarreal",
     "home": false,
     "score": "1–5",
     "gf": 5,
     "ga": 1,
     "goals": [
      [
       20,
       0,
       1
      ],
      [
       35,
       0,
       1
      ],
      [
       38,
       0,
       0
      ],
      [
       58,
       0,
       1
      ],
      [
       75,
       0,
       1
      ],
      [
       83,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-09-25",
     "season": "2024–25",
     "opp": "Getafe",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       19,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-09-28",
     "season": "2024–25",
     "opp": "Osasuna",
     "home": false,
     "score": "4–2",
     "gf": 2,
     "ga": 4,
     "goals": [
      [
       18,
       0,
       0
      ],
      [
       28,
       0,
       0
      ],
      [
       53,
       0,
       1
      ],
      [
       72,
       0,
       0
      ],
      [
       85,
       0,
       0
      ],
      [
       89,
       0,
       1
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-10-06",
     "season": "2024–25",
     "opp": "Alavés",
     "home": false,
     "score": "0–3",
     "gf": 3,
     "ga": 0,
     "goals": [
      [
       7,
       0,
       1
      ],
      [
       22,
       0,
       1
      ],
      [
       32,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-10-20",
     "season": "2024–25",
     "opp": "Sevilla",
     "home": true,
     "score": "5–1",
     "gf": 5,
     "ga": 1,
     "goals": [
      [
       24,
       0,
       1
      ],
      [
       28,
       0,
       1
      ],
      [
       39,
       0,
       1
      ],
      [
       82,
       0,
       1
      ],
      [
       87,
       0,
       0
      ],
      [
       88,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-10-26",
     "season": "2024–25",
     "opp": "Real Madrid",
     "home": false,
     "score": "0–4",
     "gf": 4,
     "ga": 0,
     "goals": [
      [
       54,
       0,
       1
      ],
      [
       56,
       0,
       1
      ],
      [
       77,
       0,
       1
      ],
      [
       84,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-11-03",
     "season": "2024–25",
     "opp": "Espanyol",
     "home": true,
     "score": "3–1",
     "gf": 3,
     "ga": 1,
     "goals": [
      [
       12,
       0,
       1
      ],
      [
       23,
       0,
       1
      ],
      [
       31,
       0,
       1
      ],
      [
       63,
       0,
       0
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-11-10",
     "season": "2024–25",
     "opp": "Real Sociedad",
     "home": false,
     "score": "1–0",
     "gf": 0,
     "ga": 1,
     "goals": [
      [
       33,
       0,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-11-23",
     "season": "2024–25",
     "opp": "Celta Vigo",
     "home": false,
     "score": "2–2",
     "gf": 2,
     "ga": 2,
     "goals": [
      [
       15,
       0,
       1
      ],
      [
       61,
       0,
       1
      ],
      [
       84,
       0,
       0
      ],
      [
       86,
       0,
       0
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2024-11-30",
     "season": "2024–25",
     "opp": "Las Palmas",
     "home": true,
     "score": "1–2",
     "gf": 1,
     "ga": 2,
     "goals": [
      [
       49,
       0,
       0
      ],
      [
       61,
       0,
       1
      ],
      [
       67,
       0,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-12-03",
     "season": "2024–25",
     "opp": "Mallorca",
     "home": false,
     "score": "1–5",
     "gf": 5,
     "ga": 1,
     "goals": [
      [
       12,
       0,
       1
      ],
      [
       43,
       0,
       0
      ],
      [
       56,
       0,
       1
      ],
      [
       74,
       0,
       1
      ],
      [
       79,
       0,
       1
      ],
      [
       84,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2024-12-07",
     "season": "2024–25",
     "opp": "Real Betis",
     "home": false,
     "score": "2–2",
     "gf": 2,
     "ga": 2,
     "goals": [
      [
       39,
       0,
       1
      ],
      [
       68,
       0,
       0
      ],
      [
       82,
       0,
       1
      ],
      [
       90,
       4,
       0
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2024-12-15",
     "season": "2024–25",
     "opp": "Leganés",
     "home": true,
     "score": "0–1",
     "gf": 0,
     "ga": 1,
     "goals": [
      [
       4,
       0,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2024-12-21",
     "season": "2024–25",
     "opp": "Atlético Madrid",
     "home": true,
     "score": "1–2",
     "gf": 1,
     "ga": 2,
     "goals": [
      [
       30,
       0,
       1
      ],
      [
       60,
       0,
       0
      ],
      [
       90,
       6,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2025-01-18",
     "season": "2024–25",
     "opp": "Getafe",
     "home": false,
     "score": "1–1",
     "gf": 1,
     "ga": 1,
     "goals": [
      [
       9,
       0,
       1
      ],
      [
       34,
       0,
       0
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2025-01-26",
     "season": "2024–25",
     "opp": "Valencia",
     "home": true,
     "score": "7–1",
     "gf": 7,
     "ga": 1,
     "goals": [
      [
       3,
       0,
       1
      ],
      [
       8,
       0,
       1
      ],
      [
       14,
       0,
       1
      ],
      [
       24,
       0,
       1
      ],
      [
       45,
       4,
       1
      ],
      [
       59,
       0,
       0
      ],
      [
       66,
       0,
       1
      ],
      [
       75,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-02-02",
     "season": "2024–25",
     "opp": "Alavés",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       61,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-02-09",
     "season": "2024–25",
     "opp": "Sevilla",
     "home": false,
     "score": "1–4",
     "gf": 4,
     "ga": 1,
     "goals": [
      [
       7,
       0,
       1
      ],
      [
       8,
       0,
       0
      ],
      [
       46,
       0,
       1
      ],
      [
       55,
       0,
       1
      ],
      [
       89,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-02-17",
     "season": "2024–25",
     "opp": "Rayo Vallecano",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       28,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-02-22",
     "season": "2024–25",
     "opp": "Las Palmas",
     "home": false,
     "score": "0–2",
     "gf": 2,
     "ga": 0,
     "goals": [
      [
       62,
       0,
       1
      ],
      [
       90,
       5,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-03-02",
     "season": "2024–25",
     "opp": "Real Sociedad",
     "home": true,
     "score": "4–0",
     "gf": 4,
     "ga": 0,
     "goals": [
      [
       25,
       0,
       1
      ],
      [
       29,
       0,
       1
      ],
      [
       56,
       0,
       1
      ],
      [
       60,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-03-16",
     "season": "2024–25",
     "opp": "Atlético Madrid",
     "home": false,
     "score": "2–4",
     "gf": 4,
     "ga": 2,
     "goals": [
      [
       45,
       0,
       0
      ],
      [
       70,
       0,
       0
      ],
      [
       72,
       0,
       1
      ],
      [
       78,
       0,
       1
      ],
      [
       90,
       2,
       1
      ],
      [
       90,
       8,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-03-27",
     "season": "2024–25",
     "opp": "Osasuna",
     "home": true,
     "score": "3–0",
     "gf": 3,
     "ga": 0,
     "goals": [
      [
       11,
       0,
       1
      ],
      [
       21,
       0,
       1
      ],
      [
       77,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-03-30",
     "season": "2024–25",
     "opp": "Girona",
     "home": true,
     "score": "4–1",
     "gf": 4,
     "ga": 1,
     "goals": [
      [
       43,
       0,
       1
      ],
      [
       53,
       0,
       0
      ],
      [
       61,
       0,
       1
      ],
      [
       77,
       0,
       1
      ],
      [
       86,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-04-05",
     "season": "2024–25",
     "opp": "Real Betis",
     "home": true,
     "score": "1–1",
     "gf": 1,
     "ga": 1,
     "goals": [
      [
       7,
       0,
       1
      ],
      [
       17,
       0,
       0
      ]
     ],
     "r": "d"
    },
    {
     "iso": "2025-04-12",
     "season": "2024–25",
     "opp": "Leganés",
     "home": false,
     "score": "0–1",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       48,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-04-19",
     "season": "2024–25",
     "opp": "Celta Vigo",
     "home": true,
     "score": "4–3",
     "gf": 4,
     "ga": 3,
     "goals": [
      [
       12,
       0,
       1
      ],
      [
       15,
       0,
       0
      ],
      [
       52,
       0,
       0
      ],
      [
       62,
       0,
       0
      ],
      [
       64,
       0,
       1
      ],
      [
       68,
       0,
       1
      ],
      [
       90,
       8,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-04-22",
     "season": "2024–25",
     "opp": "Mallorca",
     "home": true,
     "score": "1–0",
     "gf": 1,
     "ga": 0,
     "goals": [
      [
       46,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-05-03",
     "season": "2024–25",
     "opp": "Valladolid",
     "home": false,
     "score": "1–2",
     "gf": 2,
     "ga": 1,
     "goals": [
      [
       6,
       0,
       0
      ],
      [
       54,
       0,
       1
      ],
      [
       60,
       0,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-05-11",
     "season": "2024–25",
     "opp": "Real Madrid",
     "home": true,
     "score": "4–3",
     "gf": 4,
     "ga": 3,
     "goals": [
      [
       5,
       0,
       0
      ],
      [
       14,
       0,
       0
      ],
      [
       19,
       0,
       1
      ],
      [
       32,
       0,
       1
      ],
      [
       34,
       0,
       1
      ],
      [
       45,
       0,
       1
      ],
      [
       70,
       0,
       0
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-05-15",
     "season": "2024–25",
     "opp": "Espanyol",
     "home": false,
     "score": "0–2",
     "gf": 2,
     "ga": 0,
     "goals": [
      [
       53,
       0,
       1
      ],
      [
       90,
       5,
       1
      ]
     ],
     "r": "w"
    },
    {
     "iso": "2025-05-18",
     "season": "2024–25",
     "opp": "Villarreal",
     "home": true,
     "score": "2–3",
     "gf": 2,
     "ga": 3,
     "goals": [
      [
       4,
       0,
       0
      ],
      [
       38,
       0,
       1
      ],
      [
       45,
       5,
       1
      ],
      [
       50,
       0,
       0
      ],
      [
       80,
       0,
       0
      ]
     ],
     "r": "l"
    },
    {
     "iso": "2025-05-25",
     "season": "2024–25",
     "opp": "Athletic Bilbao",
     "home": false,
     "score": "0–3",
     "gf": 3,
     "ga": 0,
     "goals": [
      [
       14,
       0,
       1
      ],
      [
       17,
       0,
       1
      ],
      [
       90,
       4,
       1
      ]
     ],
     "r": "w"
    }
   ],
   "draws": 11,
   "level80": 22,
   "level80Drawn": 8,
   "notDrawn": 65,
   "notDrawnLevel80": 14,
   "notDrawnLevel80W": 11,
   "notDrawnLevel80L": 3,
   "bySeason": {
    "2023–24": {
     "level80": 15,
     "drawn": 5
    },
    "2024–25": {
     "level80": 7,
     "drawn": 3
    }
   }
  },
  "oneGoal": {
   "games": 15,
   "w": 10,
   "l": 5
  },
  "trailed": {
   "games": 17,
   "w": 10
  },
  "goals": {
   "for": 156,
   "against": 51
  },
  "seasons": {
   "2023–24": {
    "games": 38,
    "draws": 7,
    "leagueDraws": 107
   },
   "2024–25": {
    "games": 38,
    "draws": 4,
    "leagueDraws": 97
   },
   "2025–26": {
    "games": 38,
    "draws": 1,
    "leagueDraws": 93
   },
   "2026–27": {
    "games": 17,
    "draws": 0,
    "leagueDraws": 43
   }
  },
  "founded": 1899,
  "next": {
   "date": "2026-12-19",
   "opp": "Real Sociedad",
   "home": true
  }
 },
 "records": [
  {
   "club": "Barcelona",
   "country": "Spain",
   "period": "2025–2026",
   "games": 52
  },
  {
   "club": "Aston Villa",
   "country": "England",
   "period": "1890–1892",
   "games": 51
  },
  {
   "club": "Juventus",
   "country": "Italy",
   "period": "2016–2017",
   "games": 38
  },
  {
   "club": "Lille",
   "country": "France",
   "period": "1948–1950",
   "games": 35
  },
  {
   "club": "Eintracht Frankfurt",
   "country": "Germany",
   "period": "1979–1980",
   "games": 34
  }
 ],
 "odds": {
  "season": {
   "season": "2024–25",
   "draws": 4,
   "games": 38,
   "oneIn": 325
  },
  "two": {
   "season": "2023–25",
   "draws": 11,
   "games": 76,
   "oneIn": 3395
  },
  "league": {
   "season": "2025–26",
   "draws": 93,
   "games": 380,
   "oneIn": 2182169
  }
 },
 "lateLuck": {
  "level80Pre": 22,
  "pre": 76,
  "level80Run": 6,
  "run": 52,
  "drawnPre": 8,
  "drawnRun": 0,
  "settleOld": [
   14,
   22
  ],
  "sixSettled": 0.0664,
  "oneIn": 15
 }
};
