// casualdata daily, 6 December 2026: people who reached the Canary Islands (Spain) by sea, by month,
// January 2017 to November 2026.
// Source: UNHCR Operational Data Portal, Spain, "Sea arrivals via West African
//   Atlantic route" (Canary Islands), monthly, individuals. CSV (UTF-16LE, ';'):
//   https://data.unhcr.org/population/get/timeseries?export=csv&widget_id=703887&geo_id=729&sv_id=100&population_group=5634&frequency=month&fromDate=2017-01-01
//   fetched 2026-12-06T02:36:36Z
// "On record": Spain's Ministry of the Interior, irregular immigration report of 2 December 2026 (to
//   30 November), as reported by El Confidencial, 2 Dec 2026, "Canarias bate su récord de llegadas
//   irregulares en un mes: 15.754 migrantes en noviembre":
//   https://www.elconfidencial.com/espana/islas-canarias/2026-12-02/canarias-record-llegadas-migrantes-noviembre-1tna-1tps_4477099/
//   fetched 2026-12-06T02:38Z. The chart starts in 2017 because UNHCR's monthly series does
//   (asked from 1990, the same CSV starts in January 2017); "on record" is Interior's claim: the article
//   says the month beat October 2023 (14,976 by Interior's count), the highest until now.
// Every bar on the page is UNHCR's figure. Arrivals, not deaths or boats.
// UNHCR's 2026 total, January to November: 29,081 (the same as Interior's year to date).
// The twelve largest months:
//     1. 2026-11  15,754
//     2. 2023-10  15,581
//     3. 2020-11   7,992
//     4. 2024-11   7,563
//     5. 2024-01   7,270
//     6. 2026-10   6,194
//     7. 2020-10   5,359
//     8. 2024-09   5,083
//     9. 2024-12   5,054
//    10. 2024-02   4,883
//    11. 2023-12   4,814
//    12. 2025-01   4,752
// months: ["YYYY-MM", people], in time order. Made by .daily/2026-12-06/make_data.py from the CSV above.
window.CANARIES = {
	asOf: "2026-11-30",
	months: [["2017-01",14],["2017-02",60],["2017-03",0],["2017-04",39],["2017-05",0],["2017-06",0],["2017-07",0],["2017-08",24],["2017-09",0],["2017-10",118],["2017-11",148],["2017-12",15],["2018-01",20],["2018-02",35],["2018-03",16],["2018-04",34],["2018-05",16],["2018-06",300],["2018-07",33],["2018-08",42],["2018-09",106],["2018-10",613],["2018-11",63],["2018-12",27],["2019-01",40],["2019-02",44],["2019-03",95],["2019-04",55],["2019-05",138],["2019-06",83],["2019-07",0],["2019-08",134],["2019-09",386],["2019-10",495],["2019-11",517],["2019-12",711],["2020-01",711],["2020-02",470],["2020-03",445],["2020-04",329],["2020-05",598],["2020-06",223],["2020-07",453],["2020-08",787],["2020-09",2199],["2020-10",5359],["2020-11",7992],["2020-12",3457],["2021-01",2077],["2021-02",264],["2021-03",1135],["2021-04",1277],["2021-05",886],["2021-06",1313],["2021-07",582],["2021-08",1764],["2021-09",3994],["2021-10",3621],["2021-11",3508],["2021-12",2621],["2022-01",3194],["2022-02",2410],["2022-03",415],["2022-04",664],["2022-05",1895],["2022-06",337],["2022-07",755],["2022-08",1089],["2022-09",1760],["2022-10",1938],["2022-11",731],["2022-12",494],["2023-01",573],["2023-02",1311],["2023-03",329],["2023-04",1202],["2023-05",1047],["2023-06",2751],["2023-07",1342],["2023-08",2922],["2023-09",3728],["2023-10",15581],["2023-11",4730],["2023-12",4814],["2024-01",7270],["2024-02",4883],["2024-03",1144],["2024-04",2786],["2024-05",1133],["2024-06",2261],["2024-07",2198],["2024-08",4050],["2024-09",5083],["2024-10",3418],["2024-11",7563],["2024-12",5054],["2025-01",4752],["2025-02",2386],["2025-03",2286],["2025-04",1114],["2025-05",445],["2025-06",338],["2025-07",254],["2025-08",551],["2025-09",752],["2025-10",1221],["2025-11",2708],["2025-12",981],["2026-01",959],["2026-02",315],["2026-03",366],["2026-04",636],["2026-05",908],["2026-06",524],["2026-07",967],["2026-08",488],["2026-09",1970],["2026-10",6194],["2026-11",15754]]
};

// Context for the day's film (added 6 Dec 2026, daytime, with the owner; the page does not draw these).
// Each fact with its source, fetched 2026-12-06 about 11:20 UTC:
// - hierroPop: El Hierro's residents, INE municipal register (Padrón) at 1 January 2025, the latest official
//   figure: 11,993 (INE table 68534, https://ine.es/jaxiT3/Datos.htm?t=68534; also El Día, 28 May 2026,
//   https://eldia.es/islas/2026/05/28/hierro-isla-verde-calma-apenas-130775838.html).
// - hierroNov: people who reached El Hierro in November 2026, "more than 14,000" (a floor; Interior publishes no
//   island split): RTVE, 30 Nov 2026, "Han llegado más de 14.000 personas cuando la isla tiene una población de
//   apenas 12.000", https://www.rtve.es/noticias/20261130/llega-hierro-cayuco-80-personas-noviembre-record/17337910.shtml
//   (Antena 3, 1 Dec, says "más de 14.800"; the film uses the lower floor).
// - origins: "Most of the migrants came from West African countries such as Senegal, Gambia, and Guinea" (of the
//   1,580 who landed on 14 Nov): DW, 15 Nov 2026, https://www.dw.com/en/nearly-1600-migrants-arrive-on-spains-canary-islands-in-one-day/a-79952941
// - departures, daysAtSea: the boats that landed on El Hierro on 15 Nov 2026 had left Mboro and Dakar (Senegal) and
//   Bakau, Brufut and Banjul (The Gambia) five to eight days earlier: EFE, 15 Nov 2026,
//   https://efe.com/canarias/2026-11-15/hierro-supera-mil-migrantes-dia/ (coordinates: the towns' centres).
// - patrols, further: "An increase in patrols off Senegal, Mauritania and Morocco has pushed migrants to leave from
//   further south, from Gambia, Guinea-Bissau and Guinea, making the crossings longer": AFP via RFI, 2 Dec 2026,
//   https://www.rfi.fr/en/international-news/20261202-record-monthly-migrant-arrivals-in-canary-islands-in-november
// - landing: La Restinga, El Hierro's southern port, where most boats were brought in (RTVE, EFE above).
window.CANARIES_CONTEXT = {
	hierroPop: 11993, hierroPopAsOf: "2025-01-01",
	hierroNov: 14000, hierroNovFloor: true,
	origins: ["Senegal", "The Gambia", "Guinea"],
	departures: [
		{ name: "Dakar", country: "Senegal", lon: -17.44, lat: 14.69 },
		{ name: "Mboro", country: "Senegal", lon: -16.89, lat: 15.15 },
		{ name: "Banjul", country: "The Gambia", lon: -16.58, lat: 13.45 },
		{ name: "Bakau", country: "The Gambia", lon: -16.68, lat: 13.48 },
		{ name: "Brufut", country: "The Gambia", lon: -16.75, lat: 13.38 }
	],
	departuresOn: "2026-11-15", daysAtSea: [5, 8],
	patrols: ["Morocco", "Mauritania", "Senegal"],
	further: [
		{ name: "The Gambia", lon: -16.58, lat: 13.45 },
		{ name: "Guinea-Bissau", lon: -15.6, lat: 11.86 },
		{ name: "Guinea", lon: -13.71, lat: 9.51 }
	],
	landing: { name: "La Restinga", lon: -17.98, lat: 27.64 }
};
