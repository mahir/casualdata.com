// 29 Dec 2026: the krill catch in three Antarctic areas, by month.
// Written by a script (make_data.js) from saved files. Not typed by hand.
//
// A SEASON runs from 1 December to 30 November and has the name of the year it ends in, so December of season 2025 is December 2024.
// THE DATA GIVES THE AREA OF EACH CATCH, NOT THE SHIP'S POSITION. Months are printed by area only, zones by season only.
//
// Catch by month and area: CCAMLR (Commission for the Conservation of Antarctic Marine Living Resources), Fishery Reports, Antarctic
//   krill in Area 48, 2019 to 2025; each season below has the address of its own report. Fetched 28 Dec 2026, before 12:37 New York time.
//   Seasons 2024 and 2025 were compared again with a second copy of the 2025 report fetched 28 Dec 2026, 21:11.
// Season totals 2000 to 2025, zones, vessels, members: CCAMLR Fishery Report 2025, https://fishdocs.ccamlr.org/FishRep_48_KRI_2025.html
//   fetched 27 and 28 Dec 2026.
// The caps by area: Conservation Measure 51-07 (2023), https://cm.ccamlr.org/sites/default/files/2023-11/51-07-2023.pdf, opened 28 Dec 2026, 21:26
// Survey: CCAMLR SG-ASAM 2019, paragraph 2.4, https://meetings.ccamlr.org/system/files/e-sc-38-a6.pdf, opened 28 Dec 2026, 21:26
// Why, uses: Inside Climate News, 8 Aug 2025, https://insideclimatenews.org/news/08082025/krill-antarctica-overfishing-climate-change/, opened 28 Dec 2026, 21:26
// October 2026 meeting: Mongabay, 3 Nov 2026, https://news.mongabay.com/2026/11/high-expectations-but-no-agreement-on-antarctic-marine-protection-krill-fishing/, opened 28 Dec 2026, 21:26
// Coast (geo.js): Natural Earth 1:10m (public domain), https://www.naturalearthdata.com/ ; area boundaries: CCAMLR (CC0), https://github.com/ccamlr/data
//
// "printed" is the season total the report prints. In 2020, 2021 and 2022 the South Orkneys months add up to 3,947, 3,831 and 312 t less than
// that total ("short"). The marks are the months, so four marks are missing there in 2020 and in 2021; every written total is the printed one.
// NOT SHOWN BY THIS DATA: any harm to whale or penguin numbers.
window.KRILL = {
	unit: 1000,                                   // tonnes in one mark
	areas: [{"key":"peninsula","code":"48.1","name":"Antarctic Peninsula","cap":155000,"share_pct":25},{"key":"orkneys","code":"48.2","name":"South Orkneys","cap":279000,"share_pct":45},{"key":"georgia","code":"48.3","name":"South Georgia","cap":279000,"share_pct":45}],
	months: ["December","January","February","March","April","May","June","July","August","September","October"],
	// per season: months[area][month] in tonnes, marks[area][month] in thousands of tonnes (rounded from the running total)
	seasons: [
		{"season":2018,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2019.html","total":312745,"printed":[151691,137880,23174],"months":[[204,728,6544,27074,36613,45542,34986,0,0,0,0],[23003,28944,31257,12907,2597,404,1767,135,2820,28088,5957],[0,0,0,0,0,0,0,9687,11909,1577,0]],"marks":[[0,1,6,28,36,46,35,0,0,0,0],[23,29,31,13,3,0,2,0,3,28,6],[0,0,0,0,0,0,0,10,12,1,0]],"short":[0,1,1]},
		{"season":2019,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2020.html","total":390168,"printed":[155795,162574,71799],"months":[[1172,1341,0,5018,51765,37396,40963,18140,0,0,0],[21010,37422,45770,56556,1816,0,0,0,0,0,0],[0,0,0,0,0,0,751,16693,37317,17037,0]],"marks":[[1,2,0,5,51,38,41,18,0,0,0],[21,37,46,57,2,0,0,0,0,0,0],[0,0,0,0,0,0,1,16,38,17,0]],"short":[0,0,1]},
		{"season":2020,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2021.html","total":450781,"printed":[157081,178382,115318],"months":[[0,0,0,27760,52070,77252,0,0,0,0,0],[5371,63067,59221,31377,15160,0,239,0,0,0,0],[0,0,0,0,0,0,18103,35510,43539,18166,0]],"marks":[[0,0,0,28,52,77,0,0,0,0,0],[5,63,60,31,15,0,0,0,0,0,0],[0,0,0,0,0,0,18,36,43,18,0]],"short":[-1,3947,0]},
		{"season":2021,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2022.html","total":371526,"printed":[161772,209754,0],"months":[[3623,4816,1343,23143,58799,54589,15457,0,0,0,0],[11398,30742,66134,20403,0,3518,7033,18989,20272,19925,7509],[0,0,0,0,0,0,0,0,0,0,0]],"marks":[[4,4,2,23,59,54,16,0,0,0,0],[11,31,66,21,0,3,7,19,20,20,8],[0,0,0,0,0,0,0,0,0,0,0]],"short":[2,3831,0]},
		{"season":2022,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2023.html","total":415508,"printed":[143413,192201,79894],"months":[[0,0,0,1116,44529,46266,51501,0,0,0,0],[11427,46587,58974,61209,2167,0,1352,9467,0,0,706],[0,0,0,0,0,0,0,18973,42755,18166,0]],"marks":[[0,0,0,1,45,46,51,0,0,0,0],[11,47,59,61,2,0,2,9,0,0,1],[0,0,0,0,0,0,0,19,43,18,0]],"short":[1,312,0]},
		{"season":2023,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2024.html","total":424203,"printed":[153587,184836,85780],"months":[[0,4,0,6204,60975,63776,22629,0,0,0,0],[17324,59472,61522,45383,0,0,1134,0,0,0,0],[0,0,0,0,0,0,7907,37878,30701,9293,0]],"marks":[[0,0,0,6,61,64,23,0,0,0,0],[17,60,61,46,0,0,1,0,0,0,0],[0,0,0,0,0,0,8,38,30,10,0]],"short":[-1,1,1]},
		{"season":2024,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2024.html","total":498350,"printed":[164641,176789,156920],"months":[[0,0,1050,26330,80067,57194,0,0,0,0,0],[7326,47513,70716,51095,0,28,0,0,0,0,110],[0,0,0,0,0,296,29788,55977,52264,18595,0]],"marks":[[0,0,1,26,80,58,0,0,0,0,0],[7,48,71,51,0,0,0,0,0,0,0],[0,0,0,0,0,0,30,56,52,19,0]],"short":[0,1,0]},
		{"season":2025,"report":"https://fishdocs.ccamlr.org/FishRep_48_KRI_2025.html","total":624918,"printed":[359266,260630,5022],"months":[[23808,20455,46,7064,48712,79986,78577,97741,2878,0,0],[261,31338,79795,105863,39245,0,4127,0,0,0,0],[0,0,0,0,0,0,1392,3471,158,0,0]],"marks":[[24,20,0,7,49,80,79,97,3,0,0],[0,32,79,106,40,0,4,0,0,0,0],[0,0,0,0,0,0,1,4,0,0,0]],"short":[-1,1,1]}
	],
	// tonnes per season since 2000: [Peninsula, South Orkneys, South Georgia, all of Area 48]
	totals: {"2000":[76984,16932,19346,113262],"2001":[52322,4998,35730,93050],"2002":[10700,54973,39912,105585],"2003":[32694,16940,66159,115793],"2004":[15643,48192,56144,119979],"2005":[7096,72262,48460,127818],"2006":[90570,3112,14901,108583],"2007":[15971,68021,20736,104728],"2008":[2582,88805,57629,149016],"2009":[34118,91588,0,125706],"2010":[154330,50492,8834,213656],"2011":[9215,115995,55801,181011],"2012":[75832,28997,56415,161244],"2013":[153252,30577,32221,216050],"2014":[146438,72455,75252,294145],"2015":[154177,17101,54354,225632],"2016":[154441,34301,71407,260149],"2017":[149334,69046,18558,236938],"2018":[151691,137880,23174,312745],"2019":[155795,162574,71799,390168],"2020":[157081,178382,115318,450781],"2021":[161772,209754,0,371526],"2022":[143413,192201,79894,415508],"2023":[153587,184836,85780,424203],"2024":[164641,176789,156920,498350],"2025":[359266,260630,5022,624918]},
	// July to October, tonnes: [Peninsula, South Orkneys, South Georgia]
	julyToOctober: {"2018":[0,37000,23173],"2019":[18140,0,71047],"2020":[0,0,97215],"2021":[0,66695,0],"2022":[0,10173,79894],"2023":[0,0,77872],"2024":[0,110,126836],"2025":[100619,0,3629]},
	// vessels that fished: [Peninsula, South Orkneys, South Georgia, all]
	vessels: {"2018":[9,7,5,9],"2019":[10,10,5,10],"2020":[12,12,9,12],"2021":[12,10,2,12],"2022":[9,10,4,10],"2023":[9,8,5,9],"2024":[12,11,8,12],"2025":[12,11,1,12]},
	// season 2025, tonnes: [Peninsula, South Orkneys, South Georgia, all]
	members2025: [{"member":"Chile","catch":[4225,10788,5022,20035]},{"member":"China","catch":[160344,70739,0,231083]},{"member":"Republic of Korea","catch":[18661,9961,0,28622]},{"member":"Norway","catch":[171003,155304,0,326307]},{"member":"Ukraine","catch":[5033,13838,0,18871]}],
	// catch by CCAMLR's small zones, tonnes; AP… Peninsula, SO… South Orkneys, SG… South Georgia (APW west of the Peninsula, APBSW and APBSE Bransfield Strait)
	zones: {"2024":{"APPA":207,"APW":38111,"APDPW":0,"APDPE":0,"APEI":0,"APBSW":77758,"APBSE":48538,"APE":27,"SOPA":28,"SOW":169817,"SONE":6939,"SOSE":5,"SGPA":null,"SGW":36176,"SGE":120744},"2025":{"APPA":0,"APW":100674,"APDPW":0,"APDPE":303,"APEI":0,"APBSW":157968,"APBSE":100321,"APE":0,"SOPA":271,"SOW":173692,"SONE":86541,"SOSE":126,"SGPA":null,"SGW":276,"SGE":4746}},
	rule: {
		limit: 620000, // for the whole fishery; unchanged in 2025. The split by area dates from 2009 too and ended after season 2024
		lastSeason: 2024, measure: "CM 51-07", url: "https://cm.ccamlr.org/sites/default/files/2023-11/51-07-2023.pdf",
		purpose: "So that fishing would not hit krill's predators too hard in one place, \"particularly land-based predators\"",
		ended: "It expired after the 2024 season because the members did not agree to extend it", endedUrl: "https://fishdocs.ccamlr.org/FishRep_48_KRI_2025.html",
		limitBasis: "The 620,000 t limit adds up the largest past catch of each area. It is not based on how much krill there is",
		now: "The members met again in October 2026 and adopted no new krill rule", nowUrl: "https://news.mongabay.com/2026/11/high-expectations-but-no-agreement-on-antarctic-marine-protection-krill-fishing/"
	},
	closure2025: { reachedByEndOfJuly: 621881, when: "at the start of August 2025", first: true, note: "The first time the whole fishery reached its limit and closed early. It closed early again in August 2026" },
	why: {
		quote: "Because [of] the expiration of CM 51-07, the fleet remained fishing at their preferred fishing ground in the Bransfield Strait",
		who: "Javier Arata, executive officer of the krill companies' association ARK", also: "growing fishing capacity and the ability to operate during winter",
		url: "https://insideclimatenews.org/news/08082025/krill-antarctica-overfishing-climate-change/"
	},
	survey: { year: 2019, tonnes: 62600000, cv_pct: 13, catchShare_pct: 1.00, url: "https://meetings.ccamlr.org/system/files/e-sc-38-a6.pdf" },
	change2024to2025: {"peninsula":194625,"orkneys":83841,"georgia":-151898,"all":126568},
	uses: ["omega-3 supplements", "feed for farmed salmon", "pet food"],       // Inside Climate News
	humpbackDeathsRecorded: { 2021: 3, 2022: 1, 2024: 2, 2025: 1 },             // in krill nets, CCAMLR Fishery Report 2025, section 2.3; not a measure of harm to whale numbers
	julyIsBiggest: { season: 2025, month: "July", peninsula: 97741, since: 2018 }
};
