// 2026-12-25 — the New York subway on Christmas Day 2025, station by station. It opens on the map: a tower for each of 424 stations, every one
// as tall as 100 usual riders, and red is how many came. Drag along the ranking, tap a tower or type a name to pick a station: its share, its
// hours and, for some, a reason (why.js: from a source, or our guess). A kind of place, or a line, levels its own stations and lays the rest down.
// "Get on" goes down through the roof of a car with 100 places, as many of them red as the station's share; with no station picked, the car
// moves through the hours of the whole system. scene.js draws it (three.js); without WebGL the same map and places are drawn flat.
// ?s=<station id> a station, ?g=<kind> or ?l=<7, 123, ...> a group or a line, ?v=car in the car (with ?s, that station's), ?h=<hour or all>.
(function () {
	const C = CD.colors, D = window.DAY_DATA, H = D.hours, $ = i => document.getElementById(i);
	const stage = $("stage"), cv = $("cv"), panel = $("panel"), bars = $("bars"), hour = $("hour"), go = $("go"), all = $("all"), play = $("play");
	const ORIGINAL = "One New York subway stop by Central Park kept 75% of its usual riders on Christmas Day 2025. One by a Queens college kept 7%.";
	const SMALL = "Each car: 100 usual riders of one station. Red came on Christmas Day, the outlines did not. 5 Av/59 St: 10,918 entries, usually 14,581. 33 St-Rawson St: 651, usually 9,057. Usual: mean of 4, 11, 18 Dec 2025. MTA estimates.";
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
	const night = () => { const m = String(C.paper).trim(); const n = parseInt(m.slice(1), 16); return m[0] === "#" ? ((m.length === 4 ? (n >> 4) & 15 : (n >> 8) & 255) < (m.length === 4 ? 8 : 128)) : false; };
	const clock = h => `${h % 12 || 12}${h % 24 < 12 ? " a.m." : " p.m."}`;
	const span = h => h === 24 ? "all Christmas Day" : h === 0 ? "from midnight to 1 a.m." : h === 11 ? "from 11 a.m. to noon" : h === 12 ? "from noon to 1 p.m." : h === 23 ? "from 11 p.m. to midnight" : `from ${h % 12} to ${clock(h + 1)}`;
	const ST = D.stations.map(a => ({ ...a, fams: (q => D.lines.filter(l => [...l.k].some(c => q.includes(c))).map(l => l.k))([...a.name.matchAll(/\(([^)]*)\)/g)].flatMap(m => m[1].split(",").map(c => c.trim()))), short: a.name.replace(/ \([^)]*\)$/, "") })), lines = i => (ST[i].name.match(/\(([^)]*)\)$/) || [, ""])[1].split(",");
	const NICE = { "8 Av": "8 Av, Brooklyn", "Times Sq-42 St/Port Authority Bus Terminal": "Times Sq-42 St", "Howard Beach-JFK Airport": "Howard Beach-JFK" }, nm = i => NICE[ST[i].short] || (ST.filter(s => s.short === ST[i].short).length > 1 ? ST[i].name.replace(/,/g, " ") : ST[i].short);

	// ---------------------------------------------------------------- the state: where the reader is, and the hour (24: the whole day)
	let where = "city", h = 24, stn = -1, sel = -1, ln = null, gp = null, E = null, flat = false, busy = null, dirty = true;
	const LN = Object.fromEntries(D.lines.map(l => [l.k, l])), onLine = (i, k) => ST[i].fams.includes(k), said = k => k.length < 2 ? k : [...k].slice(0, -1).join(", ") + " and " + k.at(-1);
	// stn: the station whose car we are in; sel: the one picked on the map; ln, gp: the line or the kind of place picked there
	const WHY = window.DAY_WHY, GR = WHY.groups; for (const k in GR) { const g = GR[k]; g.i = g.s.map(n => ST.findIndex(s => s.name === n)); g.x = g.i.reduce((a, i) => a + ST[i].x, 0); g.o = g.i.reduce((a, i) => a + ST[i].o, 0); g.share = Math.round(100 * g.x / g.o); }
	const RANK = ST.map((_, i) => i).sort((a, b) => ST[a].x / ST[a].o - ST[b].x / ST[b].o), PLACE = []; RANK.forEach((i, n) => PLACE[i] = n);
	const key = () => ln || gp || "*", among = i => ln ? onLine(i, ln) : gp ? GR[gp].i.includes(i) : true, one = () => where === "city" ? sel : stn;
	const place = (i, n = PLACE[i]) => n === 0 ? "the lowest share of all 424 stations" : n === 423 ? "the highest share of all 424 stations" : n < 212 ? `${nth(n + 1)} lowest share of 424` : `${nth(424 - n)} highest share of 424`, nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
	const share = () => one() >= 0 ? ST[one()].share : where === "city" && gp ? GR[gp].share : ln ? LN[ln].share : h === 24 ? D.day.share : H.share[h];
	const fmt = n => n.toLocaleString("en-US");
	function reading() {
		if (where === "city") {
			if (sel >= 0) { const s = ST[sel], w = WHY.stations[s.name]; return [`${s.share} per 100`, `${nm(sel)}: ${fmt(s.x)} entries, usually ${fmt(s.o)}. ${place(sel)[0].toUpperCase() + place(sel).slice(1)}.`, w ? (w[2] ? w[2] + " " : "") + (w[0] === "g" ? "Our guess: " : "") + w[1] : ""]; }
			if (gp) return [`${GR[gp].share} per 100`, GR[gp].t, (GR[gp].k === "g" ? "Our guess: " : "") + GR[gp].r];
			if (!ln) return [`${D.day.share} per 100`, `of the subway’s usual riders came: ${(D.day.x / 1e6).toFixed(1)} million entries, usually ${(D.day.o / 1e6).toFixed(1)} million.`, "Tall and red kept more of them, short and blue fewer. Tap a tower, drag along the ranking or pick a kind of place."];
		}
		const n = share(), [a, b] = stn >= 0 ? [ST[stn].x, ST[stn].o] : ln ? [LN[ln].x, LN[ln].o] : h === 24 ? [D.day.x, D.day.o] : [H.x[h], H.o[h]], real = `${fmt(a)} entries against ${fmt(b)}`;
		return [`${n} per 100`, stn >= 0 ? `of ${nm(stn)}’s usual riders, all Christmas Day: ${real}.` : ln ? `of the usual riders at stations on the ${said(ln)}, all day: ${real}.` : `of the usual riders, ${span(h)}: ${real}.`, ""];
	}
	const dek = document.querySelector(".cd-dek"), DEK = dek.innerHTML;
	function words() {
		const [a, b, w] = reading(); $("read").children[0].textContent = a; $("read").children[1].textContent = b; $("read").children[2].textContent = w;
		const st = where === "station", c = where === "city";
		go.textContent = !c ? "Back to the map" : sel >= 0 ? "Get on" : "Inside a car"; go.hidden = c && sel < 0 && key() !== "*"; all.hidden = c ? key() === "*" && sel < 0 : st; play.hidden = st || c; hour.hidden = st || c; panel.classList.toggle("picked", c && sel >= 0); panel.classList.toggle("on-map", c); $("kinds").hidden = !c; $("rank").hidden = $("find").hidden = !c; all.textContent = c ? "All stations" : "All day"; for (const b of $("kinds").children) b.setAttribute("aria-pressed", b.dataset.k === gp);
		if (c) { if (sel >= 0) $("scrub").value = PLACE[sel]; $("scrub").setAttribute("aria-valuetext", sel >= 0 ? `${nm(sel)}: ${a}` : "no station picked"); if (document.activeElement !== $("find")) $("find").value = ""; }
		all.setAttribute("aria-pressed", h === 24 && !c); play.textContent = playing ? "Stop" : "Play the day"; hour.value = h === 24 ? 8 : h; hour.setAttribute("aria-valuetext", `${span(h)}: ${a}`);
		if (c) dek.style.minHeight = ""; else if (dek.innerHTML === DEK) dek.style.minHeight = dek.offsetHeight + "px";
		dek.innerHTML = c ? DEK : "Each figure is one of every 100 usual riders. Red came on Christmas Day, the outlines did not.";
		cv.classList.toggle("city", c); strip(); ranks(); CD.announce(`${a} ${b} ${w}`);
	}
	const url = () => CD.state.set({ s: one() >= 0 ? ST[one()].id : null, h: where === "car" && h !== 8 ? (h === 24 ? "all" : h) : null, v: where === "city" ? null : "car", l: ln, g: gp });
	const sign = () => { if (E) stn >= 0 ? E.drawSign(nm(stn), lines(stn)) : E.drawSign(h === 24 ? "All day" : clock(h), [], "all stations"); };

	// ---------------------------------------------------------------- the hours, as pairs of bars
	function strip() {
		const r = bars.getBoundingClientRect(); if (!r.width) return;
		const k = Math.min(2, devicePixelRatio || 1); bars.width = r.width * k; bars.height = r.height * k;
		const x = bars.getContext("2d"), me = one(), some = me < 0 && where === "city" && key() !== "*" ? ST.filter((s, i) => among(i)) : null, sum = k => H.x.map((_, i) => some.reduce((a, s) => a + s[k][i], 0)), hx = some ? sum("hx") : me >= 0 ? ST[me].hx : H.x, ho = some ? sum("ho") : me >= 0 ? ST[me].ho : H.o, mx = Math.max(...hx, ...ho), w = r.width / 24, base = r.height - 24, top = 17, was = getComputedStyle(document.body).getPropertyValue("--was");
		x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height);
		for (let i = 0; i < 24; i++) {
			const on = me < 0 && !some && where !== "city" && i === h, a = h === 24 || where === "city" || me >= 0 || on ? 1 : 0.6, y = v => (base - top) * v / mx;
			if (on) { x.fillStyle = C.ink; x.beginPath(); x.moveTo((i + 0.5) * w, base + 1); x.lineTo((i + 0.5) * w - 5, base + 8); x.lineTo((i + 0.5) * w + 5, base + 8); x.fill(); }
			x.globalAlpha = a; x.fillStyle = was; x.globalAlpha = a * 0.62; x.fillRect(i * w + w * 0.14, base - y(ho[i]), w * 0.72, y(ho[i])); x.globalAlpha = a; x.fillStyle = C.red; x.fillRect(i * w + w * 0.14, base - y(hx[i]), w * 0.72, y(hx[i])); x.globalAlpha = 1;
		}
		x.fillStyle = C.ink; x.fillRect(0, base, r.width, 1); x.font = `400 12px ${C.sans}`; x.textBaseline = "alphabetic"; x.fillStyle = C.ink2;
		for (const [i, t] of [[0, "midnight"], [8, "8 a.m."], [12, "noon"], [17, "5 p.m."]]) { x.textAlign = i ? "center" : "left"; x.fillText(t, i ? (i + 0.5) * w : 0, r.height - 3); }
		x.textAlign = "left"; x.fillStyle = night() ? C.red : "#C81F0A"; x.font = `600 12px ${C.sans}`; x.fillText("Christmas Day", 0, 10); const q = x.measureText("Christmas Day  ").width; x.fillStyle = C.ink2; x.fillText("Ordinary Thursday", q + 6, 10);
	}

	// every station from the emptiest to the busiest: the full height is its usual riders, red is how many came
	const RAMP = [[14, 76, 127, 196], [33, 244, 227, 207], [56, 232, 52, 28]], heat = v => { const [a, b] = v < 33 ? [RAMP[0], RAMP[1]] : [RAMP[1], RAMP[2]], u = clamp((v - a[0]) / (b[0] - a[0])); return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u))})`; };     // scene.js has the same: blue emptied, red stayed busy
	function ranks() {
		const cr = $("ranks"), r = cr.getBoundingClientRect(); if (!r.width) return;
		const k = Math.min(2, devicePixelRatio || 1); cr.width = r.width * k; cr.height = r.height * k;
		const x = cr.getContext("2d"), n = RANK.length, w = r.width / n, base = r.height - 17, top = 9, y = v => (base - top) * v, was = getComputedStyle(document.body).getPropertyValue("--was");
		x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height); x.globalAlpha = 0.4; x.fillStyle = was; x.fillRect(0, top, r.width, base - top);
		const some = key() !== "*"; x.fillStyle = C.red; RANK.forEach((i, j) => { const v = ST[i].x / ST[i].o; x.globalAlpha = some ? 0.28 : 1; x.fillStyle = some ? C.red : heat(100 * v); x.fillRect(j * w, base - y(v), w + 0.4, y(v)); });
		x.globalAlpha = 1; x.fillStyle = C.red; if (some) RANK.forEach((i, j) => { if (among(i)) { const v = ST[i].x / ST[i].o; x.fillRect((j + 0.5) * w - 1, base - y(v), gp ? 3 : 2, y(v)); } });
		x.fillStyle = C.ink; x.fillRect(0, base, r.width, 1); if (sel >= 0) { const q = (PLACE[sel] + 0.5) * w; x.fillRect(q - 1, top - 1, 2, base - top + 1); x.beginPath(); x.moveTo(q - 6, 0); x.lineTo(q + 6, 0); x.lineTo(q, 9); x.fill(); }
		x.font = `400 12px ${C.sans}`; x.fillStyle = C.ink2; x.textBaseline = "alphabetic"; x.textAlign = "left"; x.fillText("Kept fewest", 0, r.height - 3); x.textAlign = "right"; x.fillText("Kept most", r.width, r.height - 3);
	}

	// ---------------------------------------------------------------- moving
	const ease = u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
	const run = (ms, f) => new Promise(res => { const me = busy = {}; if (still) { f(1); busy = null; dirty = true; return res(true); } const t0 = performance.now(); (function k(n) { if (busy !== me) return res(false); const u = clamp((n - t0) / ms); f(u); dirty = true; if (u < 1) requestAnimationFrame(k); else { busy = null; res(true); } })(t0); });
	let cur = 100, playing = false; const put = n => { cur = n; if (E) E.count(Math.min(100, n)); if (where !== "city") $("read").firstElementChild.textContent = `${Math.round(n)} per 100`; dirty = true; };
	function setHour(n, ms = 420, quiet) {
		if (stn >= 0 || where === "city") return; const from = h, c0 = cur; h = n; words(); sign(); if (!quiet) url();
		if (E) { E.show.a = from; E.show.b = n; E.show.u = 0; }
		const c1 = share(); return run(ms, u => { const e = ease(u); if (E) { E.show.u = e; E.view.hour = n === 24 ? null : from === 24 ? n : from + (n - from) * e; } put(c0 + (c1 - c0) * e); });
	}
	function rise() {
		stop(); const t0 = E ? E.view.t : 0, a = h, from = stn >= 0; where = "city"; sel = stn; if (sel >= 0 && !among(sel)) { ln = gp = null; name(); } stn = -1; h = 24; if (E) { E.show.a = E.show.b = 24; E.view.yaw = E.view.tilt = 0; E.hot = -1; aimLine(); } moving = true; words(); url();
		return run(from ? 4200 : 5200, u => { if (E) E.view.t = t0 + (1 - t0) * u; }).then(ok => { if (ok) { moving = false; put(share()); sign(); dirty = true; } });
	}
	// one line: the camera goes to it, its stations level off and the others lie down
	const aimLine = () => { const f = E.fit(key()); Object.assign(E.view, { panX: f.panX, panY: f.panY, zoom: f.zoom }); E.pick.eq = f.eq; E.pick.a = E.pick.b = key(); E.pick.u = 1; };
	function line(k) {     // a line, a kind of place, or null: every station
		if (moving && !slide || where !== "city") return; opening = null; const was = key(); k = k === was ? null : k; ln = LN[k] ? k : null; gp = GR[k] ? k : null; sel = -1; name(); words(); url(); if (!E || key() === was && !k && E.view.zoom === 1) { dirty = true; return; }
		const f = E.fit(key()), v = { ...E.view }, e0 = E.pick.eq; E.show.red = 1; E.pick.a = E.pick.b; E.pick.b = key(); E.pick.u = 0; E.hot = -1; moving = slide = true; cur = share(); if (innerWidth < 1000 && k) { const y = cv.getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 8, behavior: "smooth" }); }
		return run(1700, u => { const e = ease(u); E.view.panX = v.panX + (f.panX - v.panX) * e; E.view.panY = v.panY + (f.panY - v.panY) * e; E.view.zoom = v.zoom * Math.pow(f.zoom / v.zoom, e); E.pick.eq = e0 + (f.eq - e0) * e; E.pick.u = ease(clamp(u * 1.15)); }).then(ok => { if (ok) { moving = slide = false; dirty = true; } });
	}
	function select(i, quiet) {     // a station on the map: its reading, its hours, its name on its tower
		opening = null; if (E) E.show.red = 1; const back = i >= 0 && !among(i); if (moving && !slide) return; if (back) line(null); sel = i; if (E) E.hot = -1; words(); dirty = true; if (!quiet) url();
	}
	function board(i) {
		stop(); opening = null; if (E) E.show.red = 1; sel = -1; stn = i; where = "station"; moving = true; if (E) { E.at(i); E.hot = i; E.show.a = E.show.b; E.show.u = 1; } sign(); put(100); words(); url();
		const t0 = E ? E.view.t : 1;
		return run(4600, u => { if (E) E.view.t = t0 * (1 - u); put(100 - (100 - share()) * ease(clamp((u - 0.62) / 0.38))); }).then(ok => { if (ok) { moving = false; if (E) { E.hot = -1; E.view.zoom = 1; E.view.panX = E.view.panY = 0; } dirty = true; } });
	}
	function down() {
		stop(); where = "car"; stn = sel = -1; const had = key() !== "*"; ln = gp = null; const t0 = E ? E.view.t : 1; h = 8; if (E) { E.at(-1); E.show.a = E.show.b = 24; } sign(); put(100); moving = true; words(); url();
		return run(4200, u => { if (E) E.view.t = t0 * (1 - u); put(100 - (100 - share()) * ease(clamp((u - 0.62) / 0.38))); }).then(ok => { if (ok) { moving = false; if (E) { E.view.zoom = 1; E.view.panX = E.view.panY = 0; } if (E && had) { E.pick.a = E.pick.b = "*"; name(); } dirty = true; } });
	}
	let slide = false, moving = false, opening = null;
	const stop = () => { opening = null; if (playing) { playing = false; words(); } };
	async function playDay() {
		if (playing) return stop(); playing = true; words();
		for (let i = 0; i < 24 && playing; i++) { await setHour(i, i ? 380 : 700, true); await new Promise(r => setTimeout(r, i === 1 || i === 8 || i === 15 ? 1300 : 260)); }
		if (playing) { playing = false; words(); url(); }
	}
	go.onclick = () => { if (!moving) where === "city" ? sel >= 0 ? board(sel) : down() : rise(); };
	all.onclick = () => { stop(); if (where === "city") return key() === "*" ? select(-1) : line(null); setHour(h === 24 ? 8 : 24); }; play.onclick = playDay;
	hour.oninput = () => { stop(); setHour(+hour.value, 260, true); }; hour.onchange = url;
	hour.onpointerdown = e => { const r = hour.getBoundingClientRect(), n = clamp(Math.floor((e.clientX - r.left) / r.width * 24), 0, 23); stop(); setHour(n, 260, true); hour.setPointerCapture(e.pointerId); hour.onpointermove = m => { const k = clamp(Math.floor((m.clientX - r.left) / r.width * 24), 0, 23); if (k !== h) setHour(k, 200, true); }; e.preventDefault(); hour.focus({ preventScroll: true }); };
	hour.onpointerup = hour.onpointercancel = () => { hour.onpointermove = null; url(); };

	// names on the map: the ones that held, the ones that emptied, and places a reader looks for
	const LIFT = { "5 Av/59": [70, -120], "33 St-Rawson": [70, 60], "86 St (R)": [-70, 40], "Howard Beach": [96, 38] };     // where a name stands clear of the towers, joined to its own by a line
	const CITY = Object.keys(LIFT).map(n => [ST.findIndex(s => s.name.startsWith(n)), LIFT[n]]).filter(a => a[0] >= 0);
	let tags = [];
	function name() {     // a line's own names: its highest and lowest, then the next ones down and up
		tags.forEach(t => t[0].remove()); let L = CITY; if (ln || gp) { const q = ST.map((_, i) => i).filter(among).sort((a, b) => ST[b].share - ST[a].share || ST[b].o - ST[a].o); L = []; for (let a = 0, b = q.length - 1; a <= b; a++, b--) { L.push([q[a], [0, -12]]); if (b > a) L.push([q[b], [0, -12]]); } }
		tags = L.map(([i, by], j) => { const b = document.createElement("button"), e = document.createElement("i"); b.type = "button"; b.className = "tag off"; b.textContent = nm(i); b.tabIndex = -1; e.textContent = ST[i].share + (j ? "" : " per 100"); const l = document.createElement("u"); b.append(e, l); b.onclick = () => { if (!moving && where === "city") select(i); }; $("tags").append(b); return [b, i, by]; });
	}
	name();
	const HUE = { 1: "#D82233", 4: "#009952", 7: "#9A38A1", A: "#0062CF", B: "#EB6800", G: "#799534", J: "#8E5C33", L: "#7C858C", N: "#F6BC26" };
	for (const k in GR) { const b = document.createElement("button"); b.type = "button"; b.dataset.k = k; b.innerHTML = `${GR[k].label} <b>${GR[k].share}</b>`; b.onclick = () => line(k); $("kinds").append(b); }
	$("names").innerHTML = RANK.map(i => ST[i].name).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map(n => `<option value="${n}">`).join("");
	$("find").oninput = () => { const v = $("find").value.trim().toLowerCase(), i = ST.findIndex(s => s.name.toLowerCase() === v); if (i >= 0) { select(i); $("find").blur(); } };
	$("find").onkeydown = e => { if (e.key !== "Enter") return; const v = $("find").value.trim().toLowerCase(), i = v ? [s => s.name.toLowerCase().startsWith(v), s => s.name.toLowerCase().includes(v)].map(f => ST.findIndex(f)).find(i => i >= 0) ?? -1 : -1; if (i >= 0) { select(i); $("find").blur(); } else if (v) { if (sel >= 0) select(-1); $("read").children[2].textContent = "No station by that name."; CD.announce("No station by that name."); } };
	{ const s = $("scrub"), set = x => { const r = s.getBoundingClientRect(), n = clamp(Math.floor((x - r.left) / r.width * 424), 0, 423), i = key() === "*" ? RANK[n] : RANK.filter(among).reduce((a, b) => Math.abs(PLACE[b] - n) < Math.abs(PLACE[a] - n) ? b : a); if (i !== sel) select(i, true); };
		s.oninput = () => select(key() === "*" ? RANK[+s.value] : RANK.filter(among).reduce((a, b) => Math.abs(PLACE[b] - s.value) < Math.abs(PLACE[a] - s.value) ? b : a), true); s.onchange = url;
		s.onpointerdown = e => { if (moving) return; s.setPointerCapture(e.pointerId); set(e.clientX); s.onpointermove = m => set(m.clientX); e.preventDefault(); s.focus({ preventScroll: true }); }; s.onpointerup = s.onpointercancel = () => { s.onpointermove = null; url(); }; }
	// at the end of each line on the map, its letters and its share, as on the station map
	const ENDS = { 123: ["Van Cortlandt", 0, -20], 456: ["Pelham Bay", 26, -20], 7: ["Flushing-Main", 0, -20], ACE: ["Ozone Park-L", 34, 26], BDFM: ["Jamaica-179", 20, -34], G: ["Church Av (F,G", -44, -10], JZ: ["Jamaica Center", 44, 8], L: ["Canarsie", -4, 24], NQRW: ["Bay Ridge-95", -20, 26] };
	const ends = D.lines.map(l => { const [n, x, y] = ENDS[l.k], b = document.createElement("button"); b.type = "button"; b.className = "end off"; b.setAttribute("aria-label", `Stations on the ${said(l.k)}: ${l.share} per 100`); b.innerHTML = `<b style="background:${HUE[l.k[0]]}${l.k[0] === "N" ? ";color:#121212" : ""}">${[...l.k].join(" ")}</b><i>${l.share}</i>`; b.onclick = () => line(l.k); $("tags").append(b); return [b, ST.findIndex(s => s.name.startsWith(n)), x, y]; });
	const hotTag = document.createElement("div"); hotTag.className = "tag off hot"; hotTag.style.pointerEvents = "none"; $("tags").append(hotTag);
	function label() {
		const on = where === "city" && !moving && !!E, ox = cv.offsetLeft, oy = cv.offsetTop, W = cv.clientWidth, most = W < 600 ? 2 : 4, put = [];
		const some = ln || gp, wide = gp ? 5 : ln ? (W < 600 ? 2 : 3) : most, set = (b, i, force, by = [0, 0]) => {
			const [x, y] = E.project(i), s = Math.min(1, W / 920), z = E.view.zoom > 1.6 && !some ? 0 : 1, dx = by[0] * s * z, dy = by[1] * s * z, w = b.offsetWidth, l = clamp(x + dx - w / 2, 6, W - w - 6), t = Math.max(6, y + dy - 36), hit = put.some(q => l < q[0] + q[2] + 6 && l + w + 6 > q[0] && Math.abs(t - q[1]) < 35), ok = force || (x > 0 && x < W && y > 8 && y < cv.clientHeight && !hit && put.length < wide);
			if (!ok && hit && some && by[1] > -160 && (gp || tags.findIndex(t => t[0] === b) < 2)) return set(b, i, force, [by[0], by[1] - 40]);
			b.classList.toggle("off", !ok); if (!ok) return; put.push([l, t, w]); b.style.zIndex = 50 - put.length + (by[1] ? 0 : 20); b.style.transform = `translate(${Math.round(l + ox)}px,${Math.round(t + oy)}px)`;
			const u = b.querySelector("u"); if (u) { const h = b.offsetHeight, px = clamp(x - l, 0, w), py = y - t, top = py > h / 2 ? h + 2 : -4, ex = x - l - px, ey = py - top; u.style.cssText = Math.hypot(ex, ey) < 9 || (py > -4 && py < h + 4 && x > l && x < l + w) ? "display:none" : `left:${px}px;top:${top}px;width:${Math.hypot(ex, ey)}px;transform:rotate(${Math.atan2(ey, ex)}rad)`; }
		};
		const hi = on ? (E.hot >= 0 ? E.hot : sel) : -1; hotTag.classList.toggle("off", hi < 0); if (hi >= 0) { hotTag.innerHTML = ""; const e = document.createElement("i"); e.textContent = ST[hi].share + " per 100"; hotTag.append(nm(hi), e); set(hotTag, hi, true); }
		for (const [b, i, by] of tags.length && some ? [tags[1], tags[0], ...tags.slice(2)] : tags) if (!on || i === hi) b.classList.add("off"); else set(b, i, false, by);
		for (const [b, i, dx, dy] of ends) { if (!on || some || sel >= 0 && W < 600) { b.classList.add("off"); continue; } const [x, y] = E.project(i), k = clamp(W / 920, 0.72, 1), w = b.offsetWidth, h = b.offsetHeight, l = clamp(x + dx * k - w / 2, x < W + 20 && x > -20 ? 5 : -1e4, x < W + 20 ? W - w - 5 : 1e5), t = y + dy * k - h / 2, ok = !put.some(q => l < q[0] + q[2] + 6 && l + w + 6 > q[0] && t < q[1] + 34 && t + h + 6 > q[1]) && l > 4 && l + w < W - 4 && t > 4 && t + h < cv.clientHeight - 4; b.classList.toggle("off", !ok); if (ok) b.style.transform = `translate(${Math.round(l + ox)}px,${Math.round(t + oy)}px)`; }
	}

	// tap, drag and pinch: in the city they pick, slide and zoom; in the car a drag looks around
	const P = new Map(); let moved = 0, order; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	const zoom = k => { E.view.zoom = clamp(E.view.zoom * k, 1, 7); cv.classList.toggle("zoomed", E.view.zoom > 1.05); dirty = true; };
	cv.onpointerdown = e => { if (!E) return; cv.setPointerCapture(e.pointerId); P.set(e.pointerId, pos(e)); if (P.size === 1) moved = 0; };
	cv.onpointermove = e => {
		if (!E || moving) return; const p = P.get(e.pointerId), n = pos(e);
		if (!p) { if (where === "city") { const i = E.near(...n); if (i !== E.hot) { E.hot = i; dirty = true; } cv.style.cursor = i >= 0 ? "pointer" : "grab"; } else cv.style.cursor = "grab"; return; }
		const dx = n[0] - p[0], dy = n[1] - p[1];
		if (where !== "city") { E.view.yaw = clamp(E.view.yaw + dx * 0.004, -0.75, 0.75); E.view.tilt = clamp(E.view.tilt + dy * 0.003, -0.25, 0.3); }
		else if (P.size === 2) { const o = [...P].find(a => a[0] !== e.pointerId)[1]; zoom(Math.hypot(n[0] - o[0], n[1] - o[1]) / (Math.hypot(p[0] - o[0], p[1] - o[1]) || 1)); moved = 99; }
		else { moved += Math.abs(dx) + Math.abs(dy); if (moved > 8) { const k = 640 / (E.view.zoom * cv.clientHeight); E.view.panX = clamp(E.view.panX - dx * k, -420, 420); E.view.panY = clamp(E.view.panY + dy * k * 1.5, -420, 420); } }
		P.set(e.pointerId, n); dirty = true;
	};
	cv.onpointerup = cv.onpointercancel = e => { P.delete(e.pointerId); if (e.type === "pointerup" && E && where === "city" && !moving && moved <= 8) { const i = E.near(...pos(e), 30); if (i >= 0) select(i); } };
	cv.onpointerleave = () => { if (E && where === "city" && !moving && E.hot >= 0) { E.hot = -1; dirty = true; } };
	cv.addEventListener("wheel", e => { if (E && where === "city" && !moving) { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.002)); } }, { passive: false });
	cv.addEventListener("keydown", e => {
		const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (d) { e.preventDefault(); if (where === "car") { stop(); setHour(((h === 24 ? 8 : h) + d + 24) % 24, 240); } else if (where === "city" && E && !moving) { order = RANK.filter(among); const at = order.indexOf(sel); select(order[(at + d + (at < 0 && d < 0 ? 1 : 0) + order.length) % order.length]); } }
		else if (e.key === "Enter" && where === "city" && E && sel >= 0 && !moving) { e.preventDefault(); board(sel); }
		else if (e.key === "Escape" && !moving && (where !== "city" || sel >= 0 || key() !== "*")) { e.preventDefault(); where !== "city" ? rise() : sel >= 0 ? select(-1) : line(null); }
	});

	// ---------------------------------------------------------------- without WebGL: the 100 places as figures, or the map with a bar for each station
	function flatDraw(x, X, Y, W, Hh, city, n) {
		x.fillStyle = C.paper; x.fillRect(X, Y, W, Hh);
		if (!city) { const cols = W > Hh ? 20 : 10, rows = 100 / cols, k = Math.min(W / cols, Hh / rows / 1.9); for (let i = 0; i < 100; i++) { const cx = X + W / 2 + (i % cols - cols / 2 + 0.5) * k, cy = Y + Hh / 2 + ((i / cols | 0) - rows / 2 + 0.5) * k * 1.9; x.fillStyle = i < n ? C.red : C.rule; x.beginPath(); x.arc(cx, cy - k * 0.55, k * 0.19, 0, 7); x.fill(); x.fillRect(cx - k * 0.27, cy - k * 0.3, k * 0.54, k * 0.95); } return; }
		const k = Math.min(W / 860, Hh / 860), px = v => X + W / 2 + (v - 600) * k, py = v => Y + Hh / 2 + (v - 480) * k; x.fillStyle = C.rule;
		for (const v of window.MAP) for (const r of v.p) { x.beginPath(); r.forEach(([a, b], i) => i ? x.lineTo(px(a), py(b)) : x.moveTo(px(a), py(b))); x.fill(); }
		x.lineWidth = 2.4 * k; for (const f in window.LINES) if (!ln || f === ln) { x.strokeStyle = HUE[f[0]] || C.ink2; for (const p of window.LINES[f]) { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(px(a), py(b)) : x.moveTo(px(a), py(b))); x.stroke(); } }
		for (const [i, s] of ST.entries()) if (among(i)) { const a = 24000, b = 240 * s.share, w = Math.max(2, 5 * k); x.globalAlpha = 0.5; x.fillStyle = C.ink2; x.fillRect(px(s.p[0]) - w / 2, py(s.p[1]) - a * k / 900, w, a * k / 900); x.globalAlpha = 1; x.fillStyle = C.red; x.fillRect(px(s.p[0]) - w / 2, py(s.p[1]) - b * k / 900, w, b * k / 900); }
	}
	function layout() {
		const r = stage.getBoundingClientRect(), b = CD.headBox(stage), wide = b && r.width >= 1000, W = r.width, HH = r.height, box = { left: 0, top: 0, width: W, height: HH };
		const css = (e, o) => { for (const k in o) e.style[k] = o[k] === null ? "" : Math.round(o[k]) + "px"; };
		panel.hidden = false;
		if (wide) { box.left = Math.round(b.x + b.w + 28); box.width = W - box.left; css(panel, { left: b.x, top: b.y + b.h + 24, width: b.w, bottom: null, right: null }); }
		else { const gut = parseFloat(getComputedStyle(document.querySelector(".cd-head")).paddingLeft) || 16; css(panel, { left: gut, right: gut, bottom: 8, width: null, top: null }); const ph = panel.offsetHeight; if (HH <= 480) panel.hidden = true; else box.height = HH - ph - 20; }
		css(cv, { left: box.left, top: box.top, width: box.width, height: box.height });
		if (E) { E.size(box.width, box.height, Math.min(2, devicePixelRatio || 1)); if (where === "city" && !moving && E.view.zoom === 1 | key() !== "*") aimLine(); } else if (flat) { const k = Math.min(2, devicePixelRatio || 1); cv.width = box.width * k; cv.height = box.height * k; }
		dirty = true; strip(); ranks();
	}
	(function loop() { if (dirty) { dirty = false; if (E) { if (!busy) E.view.hour = stn >= 0 || h === 24 ? null : h; E.render(); label(); } else if (flat) { const k = Math.min(2, devicePixelRatio || 1), x = cv.getContext("2d"); x.setTransform(k, 0, 0, k, 0, 0); flatDraw(x, 0, 0, cv.width / k, cv.height / k, where === "city", Math.round(cur)); } } requestAnimationFrame(loop); })();
	addEventListener("resize", () => { dek.style.minHeight = ""; }); new ResizeObserver(layout).observe(stage); new ResizeObserver(layout).observe(document.querySelector(".cd-head .cd-text")); Promise.all([`400 16px ${C.sans}`, `600 16px ${C.sans}`].map(f => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready).then(() => { layout(); sign(); if (E) E.drawNames(); dirty = true; });
	document.addEventListener("cd-theme", () => { if (E) E.paint(night()); words(); dirty = true; });

	// ---------------------------------------------------------------- the shared image: the two cars of the title, or where the reader is
	const wrap = (x, t, w) => { const o = []; for (const k of t.replace(/(\d) a\.m\./g, "$1\u00a0a.m.").split(" ")) { const q = o.length ? o[o.length - 1] + " " + k : k; if (o.length && x.measureText(q).width <= w) o[o.length - 1] = q; else o.push(k); } return o; };
	CD.exporter = {
		ready: () => CD.ready,
		readout: () => [reading()[0], reading().slice(1).join(" ").trim()],
		draw(x, X, Y, W, Hh, u) {
			const two = where === "city" && sel < 0 && key() === "*", A = ST.findIndex(s => s.name.startsWith("5 Av/59")), Z = ST.findIndex(s => s.name.startsWith("33 St-Rawson")), wide = W > Hh * 1.3, gap = 12 * u, fs = wide ? 46 * u : Math.min(W / 19.5, 50 * u), fz = 23 * u;
			x.textAlign = "left"; x.textBaseline = "alphabetic"; x.font = `600 ${fs}px ${C.sans}`; x.fillStyle = C.ink; const ls = wrap(x, two ? ORIGINAL : reading().join(" "), W); ls.forEach((t, i) => x.fillText(t, X, Y + fs * 0.9 + i * fs * 1.14));
			x.font = `400 ${fz}px ${C.sans}`; x.fillStyle = C.ink2; const sm = wrap(x, two ? SMALL : (where === "city" ? "Each tower is 100 usual riders, red is how many came. " + (ln ? "Shared stations count for each of their lines. " : "") : "") + "Red: Christmas Day 2025. Pale or grey: an ordinary Thursday, the mean of 4, 11 and 18 Dec 2025. Entries, estimated by the MTA.", W); sm.forEach((t, i) => x.fillText(t, X, Y + Hh - (sm.length - 1 - i) * fz * 1.32 - 2 * u));
			const top = Y + ls.length * fs * 1.14 + 16 * u, bh = Y + Hh - sm.length * fz * 1.32 - 14 * u - top;
			const boxes = !two ? [[X, top, W, bh, share(), 0]] : wide ? [[X, top, (W - gap) / 2, bh, 75, A], [X + (W + gap) / 2, top, (W - gap) / 2, bh, 7, Z]] : [[X, top, W, (bh - gap) / 2, 75, A], [X, top + (bh + gap) / 2, W, (bh - gap) / 2, 7, Z]];
			const keep = E && { ...E.view }, c0 = E && E.shown;
			for (const [bx, by, bw, b2, n0, hr] of boxes) {
				const n = n0; if (!E) { flatDraw(x, bx, by, bw, b2, !two && where === "city", n); continue; }
				if (two) { E.at(hr); E.drawSign(nm(hr), lines(hr)); } E.view.hour = stn >= 0 || h === 24 ? null : h; E.view.t = !two && where === "city" ? 1 : 0; E.view.yaw = E.view.tilt = 0; E.count(Math.min(100, n)); // a low, wide box is cut from a taller picture, or the near walls fill its sides
				const tall = two ? Math.max(b2, bw / 1.3) : b2, cut = (tall - b2) * 0.4; E.size(Math.round(bw), Math.round(tall), 1); if (key() !== "*" && where === "city") aimLine(); E.hot = where === "city" ? sel : -1; E.render(); x.save(); x.beginPath(); x.rect(bx, by, bw, b2); x.clip(); x.drawImage(cv, bx, by - cut, bw, tall); x.restore();
			}
			if (E) { E.at(stn); E.hot = -1; Object.assign(E.view, keep); E.count(c0); sign(); layout(); E.render(); }
		}
	};

	// ---------------------------------------------------------------- start
	const q = { s: CD.state.get("s"), h: CD.state.get("h"), v: CD.state.get("v"), l: CD.state.get("l"), g: CD.state.get("g") }, s0 = q.s ? ST.findIndex(s => s.id === q.s) : -1;
	where = q.v !== "car" ? "city" : s0 >= 0 ? "station" : "car"; if (where === "city") { ln = LN[q.l] ? q.l : null; gp = !ln && GR[q.g] ? q.g : null; sel = s0 >= 0 && among(s0) ? s0 : -1; } else stn = s0;
	h = where !== "car" || q.h === "all" ? 24 : q.h && +q.h >= 0 && +q.h < 24 ? +q.h : 8; cur = share();
	const plain = where === "city" && sel < 0 && key() === "*";
	if (key() !== "*") name(); words();
	window.PLACES.Queens = [690, 490];     // the name stands on open ground, clear of the towers and of the lines' ends
	CD.ready = import("./scene.js").then(m => { E = m.create(cv, D, window.MAP, window.LINES, window.PLACES, night()); for (const k in GR) E.groups[k] = new Set(GR[k].i.map(i => ST[i].id)); E.at(stn); E.show.a = E.show.b = 24; E.view.t = where === "city" ? 1 : 0; E.pick.a = E.pick.b = key(); E.pick.eq = 62; if (plain && !still) E.show.red = 0; }).catch(() => { flat = true; }).then(() => {
		sign(); layout(); if (E) E.count(Math.min(100, cur)); words(); window.SCENE = E; stage.dataset.ready = "1";
		// the opening: every tower stands full, an ordinary Thursday, then falls to the riders who came
		if (!plain || still || !E) return; const me = opening = {}; return new Promise(r => setTimeout(r, 900)).then(() => new Promise(res => { const t0 = performance.now(); (function k(n) { if (opening !== me) { E.show.red = 1; dirty = true; return res(); } const u = clamp((n - t0) / 2600); E.show.red = ease(u); dirty = true; if (u < 1) requestAnimationFrame(k); else { opening = null; res(); } })(t0); }));
	});
})();
