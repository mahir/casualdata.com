// 2026-12-24: Antarctic blue whales (Balaenoptera musculus intermedia), alive and killed, season by season.
// Made by a script from the files below; nothing is typed by hand except the context facts, which are checked against the saved extracts.
// The two season files were fetched 23 Dec 2026, 21:35 EST; the paper at 21:11; the FAO, Time and University of Washington pages at about 21:26.
//
// Seasons: https://github.com/zoer27/ABWPopulationAssessment (MIT licence, Zoe Rand)
//   killed: data/ABW_catch_series_2024.csv; alive: supplemental projections/S3_PosteriorProjectionsCredibleIntervals.csv
//   the data of Rand, Olson, Kinzey, Double, Miller, Matsuoka, Findlay and Branch, "Critically Endangered Antarctic blue whales are increasing but
//   still far from pre-whaling levels", Endangered Species Research 61, 5 Nov 2026, CC BY: https://doi.org/10.3354/esr01557
// A season is named by its first year: 1930 is the southern summer of 1930–31. "alive" is the model's estimate as the season starts (median, then
// the 95% range); "killed" is the paper's catch series, built from the International Whaling Commission's records. Catches end in 1973.
// Rows after 2024 in the authors' file are projections and are left out.
// The file has its lowest median, 418, in the 1972 row; the paper gives 418 "after the last reported catch in 1973". Follow the paper.
//
// Context (WHALES.context):
//   who, why, pause, war: S. Holt for FAO, https://fao.org/4/y2684e/y2684e23.pdf (its ships and shares are for ALL whale species). It gives the oil
//     price as £25 then £12; its unit looks like a slip, so only "about half" is used here.
//   pause, barrelsPerBlueWhale: Time, https://content.time.com/time/subscriber/article/0,33009,754169-2,00.html
//   ban, size: University of Washington, 5 Nov 2026,
//     https://www.washington.edu/news/2026/11/05/as-antarctic-blue-whales-advance-along-the-road-to-recovery-continued-oversight-is-key/
//     (the paper itself says the Commission's moratorium was adopted in 1963)
//   shareKilledPct, timesAlive2024, killedFrom1964: our arithmetic on the rows below
window.WHALES = {
	unit: 400,   // one drawn whale stands for 400 whales
	// [season, alive, low, high, killed]
	seasons: [
		[1904, 205905, 168473, 276342, 11],
		[1905, 205894, 168462, 276331, 51],
		[1906, 205849, 168420, 276282, 139],
		[1907, 205738, 168324, 276153, 121],
		[1908, 205701, 168324, 276066, 148],
		[1909, 205656, 168297, 275967, 176],
		[1910, 205605, 168264, 275857, 409],
		[1911, 205346, 168025, 275534, 1476],
		[1912, 204148, 166911, 274200, 2448],
		[1913, 202543, 165674, 272118, 3121],
		[1914, 200961, 164630, 269686, 5276],
		[1915, 197846, 162101, 265439, 5595],
		[1916, 195470, 160671, 261383, 4377],
		[1917, 194987, 161145, 258943, 3083],
		[1918, 195923, 162694, 257999, 2151],
		[1919, 197545, 164400, 258060, 1992],
		[1920, 198864, 165296, 258275, 2976],
		[1921, 198784, 164645, 257490, 4559],
		[1922, 197147, 162824, 255179, 6702],
		[1923, 193874, 159910, 250883, 4876],
		[1924, 193289, 160218, 248657, 6666],
		[1925, 191049, 158604, 244745, 6120],
		[1926, 189823, 158194, 241531, 8488],
		[1927, 186455, 155570, 236047, 10275],
		[1928, 181824, 152024, 228897, 14172],
		[1929, 173819, 145467, 217937, 18518],
		[1930, 161970, 135549, 202663, 30405],
		[1931, 138379, 114206, 175441, 6614],
		[1932, 137938, 115853, 171654, 18994],
		[1933, 125099, 105220, 155431, 17441],
		[1934, 113282, 95449, 140506, 16601],
		[1935, 101788, 85829, 126176, 17853],
		[1936, 88526, 74262, 110314, 14631],
		[1937, 77890, 65072, 97424, 15143],
		[1938, 66262, 54696, 83834, 14159],
		[1939, 55093, 44545, 71040, 11902],
		[1940, 45678, 35907, 60271, 4994],
		[1941, 42744, 33544, 56276, 65],
		[1942, 44608, 35937, 57144, 127],
		[1943, 46493, 38443, 57917, 349],
		[1944, 48242, 40911, 58471, 1048],
		[1945, 49368, 42861, 58345, 3605],
		[1946, 47986, 42396, 55743, 9227],
		[1947, 40922, 36276, 47385, 6945],
		[1948, 35817, 31989, 41161, 7647],
		[1949, 29781, 26685, 34174, 6204],
		[1950, 24920, 22437, 28501, 7061],
		[1951, 18978, 17020, 21930, 5127],
		[1952, 14709, 13138, 17121, 3862],
		[1953, 11514, 10240, 13518, 2716],
		[1954, 9320, 8275, 11045, 2177],
		[1955, 7564, 6705, 9044, 1589],
		[1956, 6316, 5607, 7595, 1506],
		[1957, 5092, 4511, 6216, 1669],
		[1958, 3652, 3173, 4653, 1083],
		[1959, 2732, 2321, 3657, 535],
		[1960, 2319, 1953, 3176, 484],
		[1961, 1939, 1611, 2745, 610],
		[1962, 1418, 1117, 2183, 342],
		[1963, 1139, 857, 1876, 94],
		[1964, 1097, 825, 1819, 114],
		[1965, 1031, 771, 1733, 256],
		[1966, 821, 570, 1511, 265],
		[1967, 592, 346, 1276, 53],
		[1968, 565, 316, 1244, 95],
		[1969, 496, 243, 1166, 41],
		[1970, 477, 219, 1154, 72],
		[1971, 426, 162, 1107, 27],
		[1972, 418, 147, 1103, 3],
		[1973, 434, 154, 1120, 1],
		[1974, 453, 164, 1141, 0],
		[1975, 474, 174, 1157, 0],
		[1976, 495, 188, 1178, 0],
		[1977, 517, 199, 1201, 0],
		[1978, 542, 213, 1222, 0],
		[1979, 565, 227, 1256, 0],
		[1980, 589, 242, 1273, 0],
		[1981, 614, 258, 1300, 0],
		[1982, 642, 277, 1334, 0],
		[1983, 670, 295, 1368, 0],
		[1984, 702, 315, 1403, 0],
		[1985, 735, 335, 1443, 0],
		[1986, 768, 358, 1481, 0],
		[1987, 802, 381, 1517, 0],
		[1988, 838, 406, 1557, 0],
		[1989, 878, 431, 1596, 0],
		[1990, 917, 456, 1640, 0],
		[1991, 957, 485, 1694, 0],
		[1992, 1000, 516, 1748, 0],
		[1993, 1044, 548, 1808, 0],
		[1994, 1090, 581, 1857, 0],
		[1995, 1138, 615, 1918, 0],
		[1996, 1188, 651, 1995, 0],
		[1997, 1238, 693, 2069, 0],
		[1998, 1291, 733, 2151, 0],
		[1999, 1348, 772, 2241, 0],
		[2000, 1409, 813, 2326, 0],
		[2001, 1475, 854, 2413, 0],
		[2002, 1538, 906, 2509, 0],
		[2003, 1604, 953, 2597, 0],
		[2004, 1676, 1000, 2703, 0],
		[2005, 1747, 1048, 2823, 0],
		[2006, 1823, 1086, 2958, 0],
		[2007, 1898, 1124, 3104, 0],
		[2008, 1985, 1168, 3255, 0],
		[2009, 2075, 1212, 3432, 0],
		[2010, 2168, 1258, 3627, 0],
		[2011, 2265, 1299, 3827, 0],
		[2012, 2372, 1349, 4040, 0],
		[2013, 2476, 1397, 4281, 0],
		[2014, 2585, 1441, 4548, 0],
		[2015, 2705, 1485, 4795, 0],
		[2016, 2824, 1534, 5105, 0],
		[2017, 2953, 1570, 5403, 0],
		[2018, 3078, 1612, 5743, 0],
		[2019, 3220, 1658, 6091, 0],
		[2020, 3371, 1702, 6492, 0],
		[2021, 3527, 1754, 6916, 0],
		[2022, 3687, 1795, 7358, 0],
		[2023, 3847, 1835, 7872, 0],
		[2024, 4018, 1874, 8395, 0]
	],
	context: {
		"before": {
			"alive": 205905,
			"lo": 168473,
			"hi": 276342,
			"season": 1904
		},
		"peak": {
			"season": "1930–31",
			"killed": 30405,
			"aliveAtStart": 161970,
			"shareKilledPct": 18.8,
			"timesAlive2024": 7.6,
			"timesAlive2024AtTopOfRange": 3.6
		},
		"totalKilled": {
			"n": 347662,
			"first": 1904,
			"last": 1973
		},
		"who": {
			"season": "1930–31",
			"species": "all whales",
			"factoryShips": 41,
			"catcherBoats": 200,
			"norwegianPct": 62,
			"britishPct": 30
		},
		"why": {
			"products": [
				"soap",
				"margarine"
			],
			"tastelessMargarineFrom": 1929,
			"barrelsPerBlueWhale": 100
		},
		"pause": {
			"season": "1931–32",
			"killed": 6614,
			"reason": "too much oil had been made; its price fell by about half, and the Norwegian fleet stayed home",
			"nextSeasonKilled": 18994
		},
		"war": {
			"season": "1941–42",
			"killed": 65,
			"reason": "the world was at war; before it ended, most factory ships were sunk or converted",
			"postwarSeason": "1946–47",
			"postwarKilled": 9227
		},
		"ban": {
			"year": 1964,
			"aliveThen": 1097,
			"killedFrom1964": 927,
			"illegalBy": "Soviet fleets"
		},
		"low": {
			"after": 1973,
			"alive": 418,
			"lo": 147,
			"hi": 1099,
			"pctOfBefore": 0.2
		},
		"now": {
			"year": 2024,
			"alive": 4018,
			"lo": 1874,
			"hi": 8395,
			"growthPctAYear": 4.5,
			"pctOfBefore": 1.9,
			"status": "Critically Endangered"
		},
		"size": {
			"weightPoundsMoreThan": 400000
		}
	}
};
