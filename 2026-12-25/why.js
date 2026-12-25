// Why some stations emptied and others did not. A group is a kind of place; its share is counted from its stations' entries (data.js).
// A station: [k, the reason, a fact from the counts]. k: "s" = what a source says, "g" = our guess. The MTA counts entries, not reasons, so no source can prove why a person rode or stayed home.
// Every station here but Grand Central (35, 26 and 27 per 100) was low, or high, in the same way on Christmas Day 2023 and 2024 (.daily/2026-12-25/verify.py).
//   colleges   LaGuardia CC 2025-26 calendar (session I ended 19 Dec 2025), Hunter 2025-26 calendar and Baruch's Bearcat Buzz of 12 Dec 2025 (both: term ended 22 Dec)
//   chinatowns Gothamist, 25 Dec 2025, "Dispatches from NYC's bustling Chinatown on Christmas Day"
//   lights     Brooklyn Paper, 16 Dec 2025, Dyker Heights guide; the R to 86 St and the D to 79 St are the usual ways there
//   Hunters Point Av: the LIRR station beside it is served in weekday rush hours only. Union Sq: the holiday market closed on 24 Dec (amNewYork, 11 Nov 2025)
window.DAY_WHY = {
	// entries at 86 St (R) from 7 to 8 p.m.: Christmas Day, and the mean of 4, 11 and 18 December that year (the film)
	evening: { station: "86 St (R)", hour: 19, years: { 2023: [1028, 508], 2024: [1130, 352], 2025: [1488, 654] } },
	groups: {
		college: { label: "Colleges", s: ["33 St-Rawson St (7)", "68 St-Hunter College (6)", "23 St-Baruch College (6)"], t: "of the usual riders at the three stops with the lowest shares. Each serves a college.", r: "There were no classes: the fall term had ended by 22 December.", k: "s" },
		work: { label: "Offices", s: ["Borough Hall/Court St (2,3,4,5,R)", "Chambers St (1,2,3)", "Jay St-MetroTech (A,C,F,R)", "Hunters Point Av (7)"], t: "of the usual riders at four stops by courts, offices and a rush-hour train station.", r: "most work was closed.", k: "g" },
		china: { label: "Chinatowns", s: ["Canal St (6,J,Z,N,Q,R,W)", "Grand St (B,D)", "Flushing-Main St (7)", "8 Av (N)", "Fort Hamilton Pkwy (N)"], t: "of the usual riders at five stops in three Chinatowns.", r: "many of their restaurants stay open on Christmas Day.", k: "g" },
		out: { label: "Days out", s: ["5 Av/59 St (N,R,W)", "72 St (C,B)", "47-50 Sts-Rockefeller Ctr (B,D,F,M)", "York St (F)", "High St (A,C)"], t: "of the usual riders at five stops by Central Park, the Rockefeller Center tree and the Brooklyn Bridge. 5 Av/59 St was about as busy as on a December Sunday.", r: "places people go on a day off.", k: "g" },
		air: { label: "Airport", s: ["Howard Beach-JFK Airport (A)", "Sutphin Blvd-Archer Av-JFK Airport (E,J,Z)"], t: "of the usual riders at the two stops for the train to JFK.", r: "planes fly on Christmas Day, and staff work.", k: "g" },
		lights: { label: "Christmas lights", s: ["86 St (R)", "79 St (D)"], t: "of the usual riders at two Brooklyn stops that beat an ordinary Thursday after dark.", r: "people heading home from the Dyker Heights Christmas lights.", k: "g" }
	},
	stations: {
		"33 St-Rawson St (7)": ["s", "LaGuardia Community College is beside it, and its term ended on 19 December."],
		"68 St-Hunter College (6)": ["s", "Hunter College’s term ended on 22 December."],
		"23 St-Baruch College (6)": ["s", "Baruch College’s term ended on 22 December."],
		"Hunters Point Av (7)": ["s", "The commuter trains next door stop only in weekday rush hours."],
		"Borough Hall/Court St (2,3,4,5,R)": ["g", "Brooklyn’s courts and offices were closed."],
		"Chambers St (1,2,3)": ["g", "city offices, courts and schools were closed."],
		"Jay St-MetroTech (A,C,F,R)": ["g", "offices and colleges were closed."],
		"Grand Central-42 St (4,5,6,7,S)": ["g", "the commuters stayed home.", "It lost more riders than any other stop."],
		"Times Sq-42 St/Port Authority Bus Terminal (1,2,3,7,A,C,E,N,Q,R,W,S)": ["g", "visitors came, commuters did not.", "The most entries of any station."],
		"14 St-Union Sq (4,5,6,L,N,Q,R,W)": ["s", "Its holiday market had closed the day before."],
		"5 Av/59 St (N,R,W)": ["g", "Central Park is across the street.", "About as busy as on a December Sunday."],
		"72 St (C,B)": ["g", "Central Park is across the street."],
		"47-50 Sts-Rockefeller Ctr (B,D,F,M)": ["g", "the Rockefeller Center tree.", "Only Times Sq had more entries."],
		"York St (F)": ["g", "Dumbo, for the view between the bridges.", "Early in the afternoon it beat an ordinary Thursday."],
		"High St (A,C)": ["g", "the walk over the Brooklyn Bridge.", "Early in the afternoon it beat an ordinary Thursday."],
		"Howard Beach-JFK Airport (A)": ["g", "planes fly on Christmas Day, and airport staff work."],
		"Sutphin Blvd-Archer Av-JFK Airport (E,J,Z)": ["g", "planes fly on Christmas Day, and airport staff work."],
		"Canal St (6,J,Z,N,Q,R,W)": ["s", "Chinatown’s restaurants were open and packed, Gothamist reported that day."],
		"Grand St (B,D)": ["g", "Chinatown’s restaurants and shops were open."],
		"Flushing-Main St (7)": ["g", "Flushing’s Chinatown, where many restaurants stay open."],
		"8 Av (N)": ["g", "Sunset Park’s Chinatown, where many restaurants stay open."],
		"Fort Hamilton Pkwy (N)": ["g", "the edge of Sunset Park’s Chinatown, where many restaurants stay open."],
		"86 St (R)": ["g", "people heading home from the Dyker Heights lights.", "From 7 to 8 p.m. entries were over twice the usual, as in 2023 and 2024."],
		"79 St (D)": ["g", "people heading home from the Dyker Heights lights.", "From 7 to 8 p.m. entries were over twice the usual."]
	}
};
