// casualdata daily, 12 December 2026: who was Israel's prime minister on each of its 28,699 days,
// 14 May 1948 to 10 December 2026. Made by .daily/2026-12-12/make_data.py; nothing is typed by hand.
//
// SOURCES
// 1. Wikipedia, "List of prime ministers of Israel", raw wikitext, fetched 2026-12-12T02:35:58Z:
//    https://en.wikipedia.org/w/index.php?title=List_of_prime_ministers_of_Israel&action=raw
//    The dates are those of its "Timeline of prime ministers" block, with three rules, all from the list itself:
//    - An acting spell while the prime minister was still in office counts for the outgoing one: Ben-Gurion until
//      26 January 1954 (Sharett acted from 7 December 1953), Sharon until 14 April 2006 (Olmert acted from 4 January),
//      Rabin until 21 June 1977. Peres's 1995 spell starts on 4 November, including 18 days as acting prime minister.
//    - Bars split only by a change of party (Eshkol in 1968, Sharon in 2005) are one stretch.
//    - The list ends Bennett on 30 June 2022 and starts Lapid on 1 July; that day is counted for Bennett, so the
//      stretches leave no gap. Bennett is therefore 383 days here (1 year 18 days; the list says 1 year 17 days).
//    days = to minus from. years and plusDays = whole calendar years and the days left over, per stretch; a person's
//    total adds their stretches (365 days carry to a year), which gives the list's own 19 years 73 days for
//    Netanyahu and 13 years 127 days for Ben-Gurion. The list's tenure figures for Meir, Eshkol and Begin differ
//    from its own dates by a few days (Meir by 59); the dates are used here.
//    The stretches end on 10 December 2026, the day Gadi Eisenkot took office; his own time is not counted.
// 2. The Times of Israel, "Gadi Eisenkot sworn in as Israel's 15th prime minister, ousting Netanyahu",
//    dated 11 December 2026, read on 12 Dec 2026 about 02:40 UTC:
//    https://www.timesofisrael.com/gadi-eisenkot-sworn-in-as-israels-15th-prime-minister-ending-netanyahu-era/amp
//    The Knesset approved the government 58 to 50 on Thursday 10 December 2026; it followed the election of
//    27 October 2026 and is a minority government (its factions hold no majority of the 120 seats).
//
// passed: Netanyahu's running total equalled Ben-Gurion's 4,875 days on 2019-07-19 and was larger from 2019-07-20.
// since2009: from 31 March 2009 to 10 December 2026, 6,463 days, of which he held 5,899.
// out: the 3,556 days between his first and second stretches. gap: the 564 days between his second and third.
window.ILPM = {
	"start": "1948-05-14",
	"end": "2026-12-10",
	"totalDays": 28699,
	"years": 78.6,
	"stretches": [
		{
			"slug": "ben-gurion",
			"n": 1,
			"id": "ben-gurion-1",
			"who": "David Ben-Gurion",
			"short": "Ben-Gurion",
			"from": "1948-05-14",
			"to": "1954-01-26",
			"days": 2083,
			"years": 5,
			"plusDays": 257,
			"acting": false
		},
		{
			"slug": "sharett",
			"n": 1,
			"id": "sharett-1",
			"who": "Moshe Sharett",
			"short": "Sharett",
			"from": "1954-01-26",
			"to": "1955-11-03",
			"days": 646,
			"years": 1,
			"plusDays": 281,
			"acting": false
		},
		{
			"slug": "ben-gurion",
			"n": 2,
			"id": "ben-gurion-2",
			"who": "David Ben-Gurion",
			"short": "Ben-Gurion",
			"from": "1955-11-03",
			"to": "1963-06-26",
			"days": 2792,
			"years": 7,
			"plusDays": 235,
			"acting": false
		},
		{
			"slug": "eshkol",
			"n": 1,
			"id": "eshkol-1",
			"who": "Levi Eshkol",
			"short": "Eshkol",
			"from": "1963-06-26",
			"to": "1969-02-26",
			"days": 2072,
			"years": 5,
			"plusDays": 245,
			"acting": false
		},
		{
			"slug": "allon",
			"n": 1,
			"id": "allon-1",
			"who": "Yigal Allon",
			"short": "Allon",
			"from": "1969-02-26",
			"to": "1969-03-17",
			"days": 19,
			"years": 0,
			"plusDays": 19,
			"acting": true
		},
		{
			"slug": "meir",
			"n": 1,
			"id": "meir-1",
			"who": "Golda Meir",
			"short": "Meir",
			"from": "1969-03-17",
			"to": "1974-06-03",
			"days": 1904,
			"years": 5,
			"plusDays": 78,
			"acting": false
		},
		{
			"slug": "rabin",
			"n": 1,
			"id": "rabin-1",
			"who": "Yitzhak Rabin",
			"short": "Rabin",
			"from": "1974-06-03",
			"to": "1977-06-21",
			"days": 1114,
			"years": 3,
			"plusDays": 18,
			"acting": false
		},
		{
			"slug": "begin",
			"n": 1,
			"id": "begin-1",
			"who": "Menachem Begin",
			"short": "Begin",
			"from": "1977-06-21",
			"to": "1983-10-10",
			"days": 2302,
			"years": 6,
			"plusDays": 111,
			"acting": false
		},
		{
			"slug": "shamir",
			"n": 1,
			"id": "shamir-1",
			"who": "Yitzhak Shamir",
			"short": "Shamir",
			"from": "1983-10-10",
			"to": "1984-09-13",
			"days": 339,
			"years": 0,
			"plusDays": 339,
			"acting": false
		},
		{
			"slug": "peres",
			"n": 1,
			"id": "peres-1",
			"who": "Shimon Peres",
			"short": "Peres",
			"from": "1984-09-13",
			"to": "1986-10-20",
			"days": 767,
			"years": 2,
			"plusDays": 37,
			"acting": false
		},
		{
			"slug": "shamir",
			"n": 2,
			"id": "shamir-2",
			"who": "Yitzhak Shamir",
			"short": "Shamir",
			"from": "1986-10-20",
			"to": "1992-07-13",
			"days": 2093,
			"years": 5,
			"plusDays": 267,
			"acting": false
		},
		{
			"slug": "rabin",
			"n": 2,
			"id": "rabin-2",
			"who": "Yitzhak Rabin",
			"short": "Rabin",
			"from": "1992-07-13",
			"to": "1995-11-04",
			"days": 1209,
			"years": 3,
			"plusDays": 114,
			"acting": false
		},
		{
			"slug": "peres",
			"n": 2,
			"id": "peres-2",
			"who": "Shimon Peres",
			"short": "Peres",
			"from": "1995-11-04",
			"to": "1996-06-18",
			"days": 227,
			"years": 0,
			"plusDays": 227,
			"acting": false
		},
		{
			"slug": "netanyahu",
			"n": 1,
			"id": "netanyahu-1",
			"who": "Benjamin Netanyahu",
			"short": "Netanyahu",
			"from": "1996-06-18",
			"to": "1999-07-06",
			"days": 1113,
			"years": 3,
			"plusDays": 18,
			"acting": false
		},
		{
			"slug": "barak",
			"n": 1,
			"id": "barak-1",
			"who": "Ehud Barak",
			"short": "Barak",
			"from": "1999-07-06",
			"to": "2001-03-07",
			"days": 610,
			"years": 1,
			"plusDays": 244,
			"acting": false
		},
		{
			"slug": "sharon",
			"n": 1,
			"id": "sharon-1",
			"who": "Ariel Sharon",
			"short": "Sharon",
			"from": "2001-03-07",
			"to": "2006-04-14",
			"days": 1864,
			"years": 5,
			"plusDays": 38,
			"acting": false
		},
		{
			"slug": "olmert",
			"n": 1,
			"id": "olmert-1",
			"who": "Ehud Olmert",
			"short": "Olmert",
			"from": "2006-04-14",
			"to": "2009-03-31",
			"days": 1082,
			"years": 2,
			"plusDays": 351,
			"acting": false
		},
		{
			"slug": "netanyahu",
			"n": 2,
			"id": "netanyahu-2",
			"who": "Benjamin Netanyahu",
			"short": "Netanyahu",
			"from": "2009-03-31",
			"to": "2021-06-13",
			"days": 4457,
			"years": 12,
			"plusDays": 74,
			"acting": false
		},
		{
			"slug": "bennett",
			"n": 1,
			"id": "bennett-1",
			"who": "Naftali Bennett",
			"short": "Bennett",
			"from": "2021-06-13",
			"to": "2022-07-01",
			"days": 383,
			"years": 1,
			"plusDays": 18,
			"acting": false
		},
		{
			"slug": "lapid",
			"n": 1,
			"id": "lapid-1",
			"who": "Yair Lapid",
			"short": "Lapid",
			"from": "2022-07-01",
			"to": "2022-12-29",
			"days": 181,
			"years": 0,
			"plusDays": 181,
			"acting": false
		},
		{
			"slug": "netanyahu",
			"n": 3,
			"id": "netanyahu-3",
			"who": "Benjamin Netanyahu",
			"short": "Netanyahu",
			"from": "2022-12-29",
			"to": "2026-12-10",
			"days": 1442,
			"years": 3,
			"plusDays": 346,
			"acting": false
		}
	],
	"totals": [
		{
			"slug": "netanyahu",
			"who": "Benjamin Netanyahu",
			"short": "Netanyahu",
			"days": 7012,
			"stretches": 3,
			"years": 19,
			"plusDays": 73
		},
		{
			"slug": "ben-gurion",
			"who": "David Ben-Gurion",
			"short": "Ben-Gurion",
			"days": 4875,
			"stretches": 2,
			"years": 13,
			"plusDays": 127
		},
		{
			"slug": "shamir",
			"who": "Yitzhak Shamir",
			"short": "Shamir",
			"days": 2432,
			"stretches": 2,
			"years": 6,
			"plusDays": 241
		},
		{
			"slug": "rabin",
			"who": "Yitzhak Rabin",
			"short": "Rabin",
			"days": 2323,
			"stretches": 2,
			"years": 6,
			"plusDays": 132
		},
		{
			"slug": "begin",
			"who": "Menachem Begin",
			"short": "Begin",
			"days": 2302,
			"stretches": 1,
			"years": 6,
			"plusDays": 111
		},
		{
			"slug": "eshkol",
			"who": "Levi Eshkol",
			"short": "Eshkol",
			"days": 2072,
			"stretches": 1,
			"years": 5,
			"plusDays": 245
		},
		{
			"slug": "meir",
			"who": "Golda Meir",
			"short": "Meir",
			"days": 1904,
			"stretches": 1,
			"years": 5,
			"plusDays": 78
		},
		{
			"slug": "sharon",
			"who": "Ariel Sharon",
			"short": "Sharon",
			"days": 1864,
			"stretches": 1,
			"years": 5,
			"plusDays": 38
		},
		{
			"slug": "olmert",
			"who": "Ehud Olmert",
			"short": "Olmert",
			"days": 1082,
			"stretches": 1,
			"years": 2,
			"plusDays": 351
		},
		{
			"slug": "peres",
			"who": "Shimon Peres",
			"short": "Peres",
			"days": 994,
			"stretches": 2,
			"years": 2,
			"plusDays": 264
		},
		{
			"slug": "sharett",
			"who": "Moshe Sharett",
			"short": "Sharett",
			"days": 646,
			"stretches": 1,
			"years": 1,
			"plusDays": 281
		},
		{
			"slug": "barak",
			"who": "Ehud Barak",
			"short": "Barak",
			"days": 610,
			"stretches": 1,
			"years": 1,
			"plusDays": 244
		},
		{
			"slug": "bennett",
			"who": "Naftali Bennett",
			"short": "Bennett",
			"days": 383,
			"stretches": 1,
			"years": 1,
			"plusDays": 18
		},
		{
			"slug": "lapid",
			"who": "Yair Lapid",
			"short": "Lapid",
			"days": 181,
			"stretches": 1,
			"years": 0,
			"plusDays": 181
		},
		{
			"slug": "allon",
			"who": "Yigal Allon",
			"short": "Allon",
			"days": 19,
			"stretches": 1,
			"years": 0,
			"plusDays": 19
		}
	],
	"netanyahu": {
		"days": 7012,
		"share": 0.2443,
		"years": 19,
		"plusDays": 73,
		"yearsDecimal": 19.2,
		"stretches": [
			1113,
			4457,
			1442
		],
		"firstDay": "1996-06-18",
		"daysBefore1996": 17567
	},
	"rival": {
		"who": "David Ben-Gurion",
		"days": 4875,
		"years": 13,
		"plusDays": 127
	},
	"passed": {
		"tied": "2019-07-19",
		"date": "2019-07-20",
		"note": "the first day his total (4,876) was larger than Ben-Gurion's 4,875"
	},
	"longest": {
		"id": "netanyahu-2",
		"days": 4457,
		"next": [
			{
				"id": "ben-gurion-2",
				"days": 2792
			},
			{
				"id": "begin-1",
				"days": 2302
			}
		]
	},
	"out": {
		"from": "1999-07-06",
		"to": "2009-03-31",
		"days": 3556,
		"primeMinisters": [
			"Ehud Barak",
			"Ariel Sharon",
			"Ehud Olmert"
		]
	},
	"since2009": {
		"from": "2009-03-31",
		"days": 6463,
		"held": 5899,
		"share": 0.9127
	},
	"gap": {
		"from": "2021-06-13",
		"to": "2022-12-29",
		"days": 564,
		"primeMinisters": [
			"Naftali Bennett",
			"Yair Lapid"
		]
	},
	"who": {
		"primeMinistersBeforeEisenkot": 14,
		"acting": {
			"who": "Yigal Allon",
			"days": 19,
			"year": 1969
		},
		"onlyWoman": "Golda Meir",
		"shortest": {
			"who": "Yair Lapid",
			"days": 181,
			"note": "apart from the acting Yigal Allon"
		}
	},
	"successor": {
		"who": "Gadi Eisenkot",
		"since": "2026-12-10",
		"ordinal": 15
	},
	"vote": {
		"for": 58,
		"against": 50,
		"date": "2026-12-10",
		"seats": 120,
		"election": "2026-10-27",
		"minorityGovernment": true,
		"url": "https://www.timesofisrael.com/gadi-eisenkot-sworn-in-as-israels-15th-prime-minister-ending-netanyahu-era/amp"
	}
};
