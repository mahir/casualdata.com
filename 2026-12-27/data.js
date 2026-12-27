// 27 Dec 2026: South Korea's births, and the women who will be in their early thirties in ten years.
// Written by a script from the files fetched on 26 Dec 2026, 21:12 to 21:40 New York time. Not typed by hand.
//
// Women and men by single year of age: Ministry of the Interior and Safety, resident register, November 2026,
//   https://jumin.mois.go.kr (population by age, single years, by sex). KOREAN CITIZENS on the register only, in
//   completed years of age. Foreign residents are not counted, so this is not "all women in South Korea".
//   We looked for the same count for all residents in the ministry's projections of 9 Dec 2026
//   (https://mods.go.kr/boardDownload.es?bid=207&list_no=448251&seq=1): we found no table by five-year age and sex in it.
// Births, birth rates by age, marriages: Ministry of Data and Statistics, October 2026, published 23 Dec 2026 (2026 is preliminary),
//   https://mods.go.kr/boardDownload.es?bid=204&list_no=448427&seq=1
// Births and fertility 2015-2025, final: https://mods.go.kr/boardDownload.es?bid=11773&list_no=447264&seq=1
// Girls born each year 1988-2008: https://theme.archives.go.kr/next/populationPolicy/statisticsPopup_15.do
// Reasons: https://en.sedaily.com/economy/2026/12/23/marriages-plunge-13-percent-in-october-as-couples-delay and
//   https://keia.org/analysis/why-south-koreas-rising-birth-rate-may-not-last
//
// NOT A FORECAST. "years" is today's register moved forward: the same people, older. It leaves out deaths, people leaving and people arriving.
window.KOREA = {
	asOf: "November 2026",
	// women and girls by age, 0 to 49; men and boys the same
	women: [138647, 125535, 118484, 115425, 125262, 132024, 137880, 152068, 164262, 178585, 204807, 217612, 215188, 217048, 238577, 232686, 228729, 218107, 228335, 239878, 216060, 211266, 229497, 235395, 238842, 271319, 305105, 296102, 307433, 322615, 326976, 331210, 333664, 334489, 343138, 328698, 306437, 299147, 298437, 301898, 305087, 314216, 326473, 367645, 402090, 402291, 413820, 399560, 356787, 378131],
	men: [145251, 132694, 124118, 121130, 130777, 138802, 144630, 160135, 172897, 189213, 213951, 228615, 225654, 227470, 251350, 245185, 242698, 230407, 240942, 252075, 229800, 224966, 245172, 253293, 258137, 293192, 330360, 320903, 332358, 344906, 359758, 369482, 376590, 375984, 378723, 359383, 337033, 327450, 320645, 315615, 324140, 331459, 340845, 381353, 415242, 420731, 425850, 408129, 371080, 385023],
	// five-year groups: how many, how many for every 100 women aged 30-34 today, and the year they are 30-34
	bands: [
		{"ages": [30, 34], "women": 1669477, "per100": 100.0, "whole": 100, "reach": 2026},
		{"ages": [25, 29], "women": 1502574, "per100": 90.0, "whole": 90, "reach": 2031},
		{"ages": [20, 24], "women": 1131060, "per100": 67.75, "whole": 68, "reach": 2036},
		{"ages": [15, 19], "women": 1147735, "per100": 68.75, "whole": 69, "reach": 2041},
		{"ages": [10, 14], "women": 1093232, "per100": 65.48, "whole": 65, "reach": 2046},
		{"ages": [5, 9], "women": 764819, "per100": 45.81, "whole": 46, "reach": 2051},
		{"ages": [0, 4], "women": 623353, "per100": 37.34, "whole": 37, "reach": 2056}
	],
	// who is 30-34 in each year, among today's women and girls
	years: [
		{"year": 2026, "women": 1669477, "per100": 100.0, "whole": 100},
		{"year": 2027, "women": 1648954, "per100": 98.77, "whole": 99},
		{"year": 2028, "women": 1621898, "per100": 97.15, "whole": 97},
		{"year": 2029, "women": 1584336, "per100": 94.9, "whole": 95},
		{"year": 2030, "women": 1558231, "per100": 93.34, "whole": 93},
		{"year": 2031, "women": 1502574, "per100": 90.0, "whole": 90},
		{"year": 2032, "women": 1418801, "per100": 84.98, "whole": 85},
		{"year": 2033, "women": 1346763, "per100": 80.67, "whole": 81},
		{"year": 2034, "women": 1280158, "per100": 76.68, "whole": 77},
		{"year": 2035, "women": 1186319, "per100": 71.06, "whole": 71},
		{"year": 2036, "women": 1131060, "per100": 67.75, "whole": 68},
		{"year": 2037, "women": 1132096, "per100": 67.81, "whole": 68},
		{"year": 2038, "women": 1125036, "per100": 67.39, "whole": 67},
		{"year": 2039, "women": 1113646, "per100": 66.71, "whole": 67},
		{"year": 2040, "women": 1131109, "per100": 67.75, "whole": 68},
		{"year": 2041, "women": 1147735, "per100": 68.75, "whole": 69},
		{"year": 2042, "women": 1146434, "per100": 68.67, "whole": 69},
		{"year": 2043, "women": 1135147, "per100": 67.99, "whole": 68},
		{"year": 2044, "women": 1132228, "per100": 67.82, "whole": 68},
		{"year": 2045, "women": 1121111, "per100": 67.15, "whole": 67},
		{"year": 2046, "women": 1093232, "per100": 65.48, "whole": 65},
		{"year": 2047, "women": 1033240, "per100": 61.89, "whole": 62},
		{"year": 2048, "women": 980454, "per100": 58.73, "whole": 59},
		{"year": 2049, "women": 917334, "per100": 54.95, "whole": 55},
		{"year": 2050, "women": 837602, "per100": 50.17, "whole": 50},
		{"year": 2051, "women": 764819, "per100": 45.81, "whole": 46},
		{"year": 2052, "women": 711496, "per100": 42.62, "whole": 43},
		{"year": 2053, "women": 662659, "per100": 39.69, "whole": 40},
		{"year": 2054, "women": 629075, "per100": 37.68, "whole": 38},
		{"year": 2055, "women": 616730, "per100": 36.94, "whole": 37},
		{"year": 2056, "women": 623353, "per100": 37.34, "whole": 37}
	],
	// drawn figures by single year of age, 0 to 34: one is a hundredth of today's 30-34s
	perFigure: 16695, figures: [8, 8, 7, 7, 7, 8, 8, 9, 10, 11, 12, 13, 13, 13, 14, 14, 14, 13, 14, 14, 13, 13, 14, 14, 14, 16, 18, 18, 19, 19, 20, 20, 20, 20, 20],
	// our arithmetic: for the 20-24s to have as many children as the 30-34s, each would need this many times as many
	catchUp: 1.48,
	births: { jan_oct_2026: 243312, jan_oct_2025: 213587, oct_2026: 24417, rise_pct: 13.9, year: {"2015": 438420, "2020": 272337, "2021": 260562, "2022": 249186, "2023": 230028, "2024": 238317, "2025": 254341},
		note: "fastest growth for January to October since the statistics began in 1981 (Seoul Economic Daily, 23 Dec 2026)" },
	fertility: { year: {"2015": 1.24, "2016": 1.17, "2017": 1.05, "2018": 0.98, "2019": 0.92, "2020": 0.84, "2021": 0.81, "2022": 0.78, "2023": 0.72, "2024": 0.75, "2025": 0.8}, oct_2026: 0.90 },
	// births per 1,000 women of that age, October 2026
	rates: {"25-29": 22.9, "30-34": 81.4, "35-39": 61.5},
	meanAge2025: 33.8,
	// our sum: rates above x women on the register; "a little under half", never "most"
	shareOfBirths3034_pct: 47,
	// 2023 to 2025, our sum from https://data.worldbank.org/indicator/SP.POP.3034.FE.5Y and the ministry's births
	growth2023to2025: { women3034_pct: 3.4, births_pct: 10.6 },
	marriages: { oct_2026: 17043, change_pct: -12.9, why: "the ministry thinks couples are waiting for a payment of 1 million won for those who register from 1 January 2027" },
	// babies and girls born each year
	born: {"1988": {"all": 633092, "girls": 296889}, "1989": {"all": 639431, "girls": 301956}, "1990": {"all": 649738, "girls": 300121}, "1991": {"all": 709275, "girls": 333999}, "1992": {"all": 730678, "girls": 342105}, "1993": {"all": 715826, "girls": 332461}, "1994": {"all": 721185, "girls": 335105}, "1995": {"all": 715020, "girls": 335416}, "1996": {"all": 691226, "girls": 326793}, "1997": {"all": 668344, "girls": 320853}, "1998": {"all": 634790, "girls": 301987}, "1999": {"all": 614233, "girls": 293039}, "2000": {"all": 634501, "girls": 301854}, "2001": {"all": 554895, "girls": 265434}, "2002": {"all": 492111, "girls": 234290}, "2003": {"all": 490543, "girls": 235028}, "2004": {"all": 472761, "girls": 227056}, "2005": {"all": 435031, "girls": 209346}, "2006": {"all": 448153, "girls": 215980}, "2007": {"all": 493189, "girls": 239190}, "2008": {"all": 465892, "girls": 225773}},
	// average yearly births 2002-06 (now about 20-24) against 1992-96 (now about 30-34), our sum from the table above
	birthsFell_pct: 35,
	reasons: [
		{ text: "weddings put off during Covid-19", source: "Korea Economic Institute, 3 Dec 2026" },
		{ text: "a larger generation, born 1991-95, now in its early thirties", source: "Korea Economic Institute, 3 Dec 2026" },
		{ text: "more people saying people should marry: 55% in 2026, 52.5% in 2024", source: "2026 Social Survey, in Korea Economic Institute, 3 Dec 2026" }
	],
	// of Korean adults whose ideal was at least one child, why they did not have the number they wanted
	survey: { money_pct: 58, housing_pct: 31, jobs_pct: 26, source: "UN Population Fund survey, in Korea Economic Institute, 3 Dec 2026" },
	// women aged 20-24 for every 100 aged 30-34, by region. Students and workers move, so this is not explained here
	regions: [
		{"name": "Ulsan", "w30": 30717, "w20": 18595, "per100": 60.5},
		{"name": "Incheon", "w30": 107499, "w20": 66250, "per100": 61.6},
		{"name": "Seoul", "w30": 406329, "w20": 253352, "per100": 62.4},
		{"name": "Sejong", "w30": 13116, "w20": 8179, "per100": 62.4},
		{"name": "Gyeonggi", "w30": 473144, "w20": 306763, "per100": 64.8},
		{"name": "Jeju", "w30": 19277, "w20": 12818, "per100": 66.5},
		{"name": "South Gyeongsang", "w30": 77759, "w20": 54395, "per100": 70.0},
		{"name": "Busan", "w30": 97391, "w20": 70652, "per100": 72.5},
		{"name": "North Chungcheong", "w30": 45320, "w20": 32893, "per100": 72.6},
		{"name": "Daegu", "w30": 70263, "w20": 52352, "per100": 74.5},
		{"name": "North Gyeongsang", "w30": 55613, "w20": 41676, "per100": 74.9},
		{"name": "Jeonnam-Gwangju", "w30": 86043, "w20": 65264, "per100": 75.9},
		{"name": "South Chungcheong", "w30": 56580, "w20": 43244, "per100": 76.4},
		{"name": "Gangwon", "w30": 37771, "w20": 29237, "per100": 77.4},
		{"name": "Daejeon", "w30": 50026, "w20": 39725, "per100": 79.4},
		{"name": "North Jeolla", "w30": 42629, "w20": 35665, "per100": 83.7}
	]
};
