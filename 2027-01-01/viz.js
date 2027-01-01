// 2027-01-01: eleven years of Germany's air on one scale. Each cell is a year: the red post is its first hour, the low range along the ground
// is every later day's highest hour, and the thin line carries the highest of them back to the post. In the sky over the range stands Germany at
// the hour on the clock, with a puff of smoke at every monitor; a puff's area is its reading, the same scale in every year and view.
(function () {
	const C = CD.colors, D = window.AIR, Y = D.years, ST = D.stations, N = D.nights, T0 = 4, $ = id => document.getElementById(id);
	const stage = $("stage"), cv = $("cv"), ctx = cv.getContext("2d"), panel = $("panel"), read = $("read"), slider = $("t"), tabs = $("tabs");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, q) => a + (b - a) * q, ease = q => q < .5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2;
	const num = v => v.toLocaleString("en-US"), EN = { "München": "Munich", "Nürnberg": "Nuremberg", "Köln": "Cologne", "Hannover": "Hanover", "Frankfurt am Main": "Frankfurt" }, place = s => EN[s[5]] || s[5];
	const P = () => C.dark ? { land: "#1D262F", edge: "#5E6C78", smoke: "#CFC9BF", sa: .3, lamp: "#10161C", hill: "#567086", sand: "#E6AE45", on: "#14181C" } : { land: "#FBFBF8", edge: "#778591", smoke: "#2C2B31", sa: .34, lamp: "#FFFFFF", hill: "#7389A0", sand: "#B5780F", on: "#FFFFFF" };
	const KW = 640, KH = 870, PUFF = 2.7;        // km across Germany; a puff's radius in km is PUFF × the square root of its reading

	// each year's days: the highest hourly middle reading of each, without the first hour
	const dayOf = (y, s) => Math.round((Date.parse(s.slice(0, 10)) - Date.parse(y + "-01-01")) / 864e5), DAYS = {}, OTHER = {}, CO = D.countryside;
	for (const y of Y) { const h = D.hours[y], a = []; for (let d = 0; d * 24 < h.length; d++) { let m = null; for (let i = d * 24 + (d ? 0 : 1); i < d * 24 + 24; i++) if (h[i] != null && (m == null || h[i] > m)) m = h[i]; a.push(m); } DAYS[y] = a; OTHER[y] = dayOf(y, N[y].other.at); }

	const DUST = { 2021: [52, 57], 2024: [88, 92] };        // the agency's dates for its two Saharan episodes: 22 to 26 February 2021, 29 March to 1 April 2024

	// ---------- smoke: six lobed puffs of one exact area ----------
	let puffs = null, puffDark = null;
	function makePuffs() {
		if (puffs && puffDark === C.dark) return; puffDark = C.dark; let z = 11; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647;
		puffs = [0, 1, 2, 3, 4, 5].map(() => {
			const c = document.createElement("canvas"), S = 160; c.width = c.height = S; const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = P().smoke;
			const soft = (X, Y, r) => { const g = x.createRadialGradient(X, Y, r * .35, X, Y, r); g.addColorStop(0, P().smoke); g.addColorStop(1, P().smoke + "00"); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }; soft(S / 2, S / 2, 60); const n = 5, a0 = rnd() * 7;
			for (let i = 0; i < n; i++) { const a = a0 + (i + rnd() * .5) / n * 6.283, r = 22 + rnd() * 16, d = 26 + rnd() * 12; soft(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, r); }
			const d = x.getImageData(0, 0, S, S).data; let area = 0; for (let i = 3; i < d.length; i += 4) area += d[i] / 255;
			const sm = document.createElement("canvas"); sm.width = sm.height = 48; sm.getContext("2d").drawImage(c, 0, 0, 48, 48);        // a small copy, quicker to draw many of
			return { c, sm, f: S / Math.sqrt(area / Math.PI) };        // drawn width for a disc of radius 1 with the same area
		});
	}
	const path = new Path2D(); for (const R of D.map.de) { for (let j = 0; j < R.length; j += 2) j ? path.lineTo(R[j], R[j + 1]) : path.moveTo(R[j], R[j + 1]); path.closePath(); }
	const at = (v, t) => { const i = Math.min(15, Math.floor(t)), a = v[i], b = v[i + 1]; return a == null ? (t - i > .999 ? b : null) : b == null ? a : mix(a, b, t - i); };

	// ---------- one year ----------
	// r = { x, y, w, h }: post at the left, range along the bottom, map in the sky, the year under the ground line
	function cell(c, y, r, t, o) {
		const p = P(), n0 = N[y], cy = CO[y], q0 = o.town, country = q0 < .5, n = { ...n0, first: q0 === 1 ? n0.first : q0 === 0 ? cy.first : mix(cy.first, n0.first, q0), rank: country ? cy.rank : n0.rank, other: country ? { value: cy.otherTop, at: cy.otherAt, why: n0.other.why } : n0.other }, fs = o.fs, big = r.w > 250 * o.s && !o.small, lab = o.bare ? fs * 1.35 : fs * 1.5, gy = r.y + r.h - lab, pw = clamp(r.w * .042, 3.2, 11 * o.s), top = r.y + fs * 1.15, u = (gy - top) / 205, x0 = r.x + pw + Math.max(2, r.w * .015), rw = r.x + r.w - x0, days = q0 === 1 ? DAYS[y] : DAYS[y].map((v, i) => mix(cy.days[i] || 0, v || 0, q0)), dx = rw / 366;
		const k = Math.min((rw - 2) / (KW * 1.04), (gy - top) * (big ? .74 : .8) / KH), mx = mix(x0 + rw / 2 + 1, r.x + r.w - KW * k / 2, big ? .7 : .9), my = top + KH * k / 2 - (o.bare ? 1 : 0) + Math.max(0, ((gy - top) * .8 - KH * k) * .25);
		c.globalAlpha = o.a;
		// the map
		c.save(); c.translate(mx, my); c.scale(k, k); c.fillStyle = p.land; c.fill(path); c.strokeStyle = n.ban ? C.ink : p.edge; c.lineWidth = (n.ban ? 1.1 : .8) * o.s / k; c.lineJoin = "round"; c.stroke(path); c.restore();
		const R = D.readings[y], dry = n.medians[3] == null && t < T0, none = dry && t <= 3, pts = [];        // 2016 has nothing before midnight: its smoke fades in at its measured size
		if (!none) {
			c.globalAlpha = o.a * p.sa * (dry ? t - 3 : 1);
			for (let i = 0; i < ST.length; i++) { const v = R[i]; if (!v) continue; const w = ST[i][6] === "country" ? 1 : o.town; if (w < .01) continue; const q = at(v, dry ? T0 : t); if (!q) continue; const s = puffs[i % 6], d = PUFF * Math.sqrt(Math.max(0, q) * w) * k * s.f, X = mx + ST[i][0] * k, YY = my + ST[i][1] * k; c.drawImage(d * o.px < 60 ? s.sm : s.c, X - d / 2, YY - d / 2, d, d); }
		}
		c.globalAlpha = o.a; c.fillStyle = p.lamp; const l = clamp(k * 4.5, .7 * o.s, 2.6 * o.s);
		for (let i = 0; i < ST.length; i++) { if (!R[i]) continue; const w = ST[i][6] === "country" ? 1 : o.town; if (w < .5) continue; const X = mx + ST[i][0] * k, YY = my + ST[i][1] * k; if (none || PUFF * Math.sqrt(at(R[i], dry ? T0 : t) || 0) * k > l * 4) c.fillRect(X - l / 2, YY - l / 2, l, l); if (big || o.hit) pts.push([X, YY, i]); }
		// the rest of the year, and the day that came nearest or won
		const g = o.g, show = d => clamp((g * 1.25 - d / 366) * 8, 0, 1), ot = country ? dayOf(y, cy.otherAt) : OTHER[y], yo = gy - n.other.value * u;
		const hills = (a, b, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x0 + a * dx, gy); for (let d = a; d < b; d++) { const h = (days[d] || 0) * u * show(d); c.lineTo(x0 + d * dx, gy - h); c.lineTo(x0 + (d + 1) * dx, gy - h); } c.lineTo(x0 + b * dx, gy); c.fill(); };
		c.globalAlpha = o.a; c.strokeStyle = C.paper; hills(1, days.length, p.hill); if (DUST[y]) { hills(...DUST[y], p.sand); const w = Math.max(dx, 2.2 * o.s), v = (days[ot] || 0) * u * show(ot); c.fillRect(x0 + (ot + .5) * dx - w / 2, gy - v, w, v); }
		c.globalAlpha = o.a * clamp(g * 3 - 2, 0, 1); c.strokeStyle = n.other.why ? p.sand : C.ink; c.lineWidth = Math.max(1, o.s * (big ? 1.4 : 1)); c.setLineDash([2.5 * o.s, 2.5 * o.s]); c.beginPath(); c.moveTo(r.x, yo); c.lineTo(x0 + (ot + .5) * dx, yo); c.stroke(); c.setLineDash([]);
		c.globalAlpha = o.a; c.fillStyle = C.ink; c.fillRect(r.x, gy, r.w, Math.max(1, o.s));
		// the first hour
		const rise = clamp((t - 3) / 1, 0, 1), grown = o.first ?? rise; c.fillStyle = C.red; const ph = n.first * u * grown; c.fillRect(r.x, gy - ph, pw, ph);
		if (!o.bare || r.w > 60) {
			const sm = o.bare; c.font = `600 ${fs}px ${C.sans}`; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = C.ink; c.fillText(y, r.x, gy + fs * 1.15);
			c.globalAlpha = o.a * clamp(grown * 4 - 3, 0, 1);
			const nar = r.w < (o.bare ? 175 : 120) * o.s, say = big ? n.rank === 1 ? "The dirtiest hour of the year" : `${num(n.rank - 1)} later hours were dirtier` : country ? "" : n.ban ? nar ? "banned" : "sales banned" : n.other.why ? nar ? "Sahara" : "Sahara dust won" : n.rank > 1 ? "" : n.first - n.other.value < 5 ? nar ? "close" : "dirtiest, barely" : nar ? "dirtiest" : "the year’s dirtiest";
			if (say && (!sm || o.small)) { c.font = `500 ${Math.max(11.5 * o.s, fs * .86)}px ${C.sans}`; c.textAlign = "right"; c.fillStyle = C.ink2; c.fillText(say, r.x + r.w, gy + fs * 1.15); }
			// the first hour's number, on top of its post; beside it where a later day's line runs just over the post
			c.textAlign = "left"; c.font = `600 ${fs * (big ? 1.5 : 1)}px ${C.sans}`; const s = num(Math.round(n.first * 10) / 10), tight = yo < gy - n.first * u && yo > gy - n.first * u - fs * 1.5 && n.first * u > fs * 2, tx = tight ? r.x + pw + 3 * o.s : r.x, ty = gy - n.first * u + (tight ? fs * .95 : -fs * .32); c.lineJoin = "round"; c.strokeStyle = C.paper; c.lineWidth = 3.5 * o.s; c.strokeText(s, tx, ty); c.fillStyle = C.ink; c.fillText(s, tx, ty);
			if (big) { c.font = `500 ${fs}px ${C.sans}`; const w = `${n.other.why ? "Dust from the Sahara" : "Highest later day"}: ${num(n.other.value)}, ${when(n.other.at)}`, right = x0 + (ot + .5) * dx + c.measureText(w).width + 8 > r.x + r.w; const X = right ? r.x + r.w : x0 + (ot + .5) * dx + 6 * o.s; c.textAlign = right ? "right" : "left"; if (r.w > 320 * o.s || !o.pair) { c.strokeText(w, X, yo - fs * .35); c.fillText(w, X, yo - fs * .35); } }
			c.textAlign = "left";
		}
		c.globalAlpha = o.a;
		if (none) { c.fillStyle = C.ink2; c.font = `500 ${Math.max(11.5 * o.s, fs * .9)}px ${C.sans}`; c.textAlign = "center"; c.fillText("no data", mx, my); c.textAlign = "left"; }
		// names a reader may know: the highest monitor of each place at this hour
		if (o.names && !none) {
			const best = {}; for (let i = 0; i < ST.length; i++) { const v = R[i] && at(R[i], t); if (v == null || (o.town < .5 && ST[i][6] !== "country")) continue; const q = place(ST[i]); if (!(q in best) || v > best[q][0]) best[q] = [v, i]; }
			const want = o.town < .5 || o.names === 1 ? Object.keys(best) : ["Bremen", "Berlin", "Munich", "Nuremberg", "Hamburg", "Cologne", "Leipzig", "Mainz", "Dresden", "Freiburg", "Stuttgart", "Augsburg", "Hanover", "Neuglobsow", "Frankfurt"], L = [];
			const f2 = Math.max(11.5 * o.s, fs * .92); c.font = `600 ${f2}px ${C.sans}`;
			want.filter(q => best[q]).sort((a, b) => o.names < want.length ? best[b][0] - best[a][0] : 0).slice(0, o.names).forEach(q => {
				const [v, i] = best[q], s = `${q} ${num(Math.round(v))}`, w = c.measureText(s).width, X = clamp(mx + ST[i][0] * k, r.x + pw + w / 2 + 4, r.x + r.w - w / 2), YY = my + ST[i][1] * k; const b = { x: X - w / 2 - 4, y: YY - f2 * 1.55 - (i === o.mark ? 7 : 0), w: w + 8, h: f2 * 1.35 };
				if (b.y + b.h > yo - fs * 1.4 && big || L.some(a => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y)) return; L.push(b);
				c.fillStyle = C.paper; c.globalAlpha = o.a * .9; c.fillRect(b.x, b.y, b.w, b.h); c.globalAlpha = o.a; c.fillStyle = C.ink; c.textAlign = "center"; c.fillText(s, X, b.y + f2 * 1.02); c.textAlign = "left"; c.fillStyle = p.lamp; c.beginPath(); c.arc(mx + ST[i][0] * k, YY, Math.max(l, 2.2 * o.s), 0, 7); c.fill();
			});
		}
		if (o.mark != null && R[o.mark]) { const X = mx + ST[o.mark][0] * k, YY = my + ST[o.mark][1] * k; c.strokeStyle = C.paper; c.lineWidth = 6; c.beginPath(); c.arc(X, YY, 8, 0, 7); c.stroke(); c.strokeStyle = C.ink; c.lineWidth = 2.5; c.stroke(); }
		c.globalAlpha = 1; return { pts, k };
	}
	const MO = "January February March April May June July August September October November December".split(" ");
	const when = s => `${+s.slice(8, 10)} ${MO[+s.slice(5, 7) - 1]}`;

	// the twelfth cell says how to read the other eleven
	function legend(c, r, k, fs, s, a, o = {}) {
		if (a < .01) return; c.globalAlpha = a; const p = P(), f = Math.max(11.5 * s, fs * .88), X = r.x + 2 * s; let yy = r.y + f * 1.3; makePuffs(); c.textAlign = "left";
		if (o.bare) { [[C.red, "first hour"], [p.hill, "later days"], [p.sand, "Sahara"]].forEach(([col, t]) => { c.font = `500 ${f}px ${C.sans}`; c.fillStyle = col; c.fillRect(X, yy - f * .82, 5 * s, f); c.fillStyle = C.ink; c.fillText(t, X + 9 * s, yy); yy += f * 1.5; }); c.globalAlpha = 1; return; }
		const line = (t, x = 0, w = 400) => { c.font = `${w} ${f}px ${C.sans}`; c.fillStyle = C.ink; for (const l of CD.wrap(c, t, r.w - x - 2 * s)) { c.fillText(l, X + x, yy); yy += f * 1.18; } };
		const d = 2 * PUFF * 10 * k, pf = puffs[2], w = PUFF * 10 * k * pf.f; c.globalAlpha = a * p.sa * 2.2; c.drawImage(pf.c, X + d / 2 - w / 2, yy - f * .35 - w / 2, w, w); c.globalAlpha = a; c.fillStyle = p.lamp; c.fillRect(X + d / 2 - 1, yy - f * .35 - 1, 2, 2);
		line("A monitor reading 100", Math.max(d + 6 * s, 13 * s)); yy += f * .45;
		const key = (col, t) => { c.fillStyle = col; c.fillRect(X, yy - f * .82, 5 * s, f); line(t, 11 * s); yy += f * .3; };
		key(C.red, "First hour, middle monitor, µg/m³"); key(p.hill, "Later days at their worst"); key(p.sand, "Dust from the Sahara"); if (o.named) { yy += f * .15; line("Names: the highest monitor"); }
		c.globalAlpha = 1;
	}

	// ---------- where the cells go ----------
	function grid(r, n, gapX, gapY) {        // the columns that give the largest map
		let best = null; for (let m = n === 2 ? 1 : 3; m <= (n === 2 ? 2 : 6); m++) { const q = Math.ceil(n / m), w = (r.w - (m - 1) * gapX) / m, h = (r.h - (q - 1) * gapY) / q, k = Math.min(w * .92 / KW, h * .68 / KH); if (!best || k > best.k) best = { k, m, w, h }; }
		const six = n === 12 && best.m === 6;        // six across, the key goes first, so that 2021 and 2022 stand side by side
		return j => { const i = six ? (j + 1) % 12 : j; return { x: r.x + (i % best.m) * (best.w + gapX), y: r.y + Math.floor(i / best.m) * (best.h + gapY), w: best.w, h: best.h }; };
	}

	// ---------- the views: all, a year, a pair, the countryside, and a monitor in a year ----------
	const PAIR = [[2020, 2021], [2022, 2024]], A = Y.length, VIEW = [...Y.map(y => ({ ys: [y] })), ...PAIR.map(ys => ({ ys })), { ys: Y, rural: true }], RURAL = A + PAIR.length, NV = VIEW.length, S = ST.length;
	const view = i => i < 0 ? { ys: Y } : i < NV ? VIEW[i] : { ys: [Y[Math.floor((i - NV) / S)]], st: (i - NV) % S }, mark = (y, s) => NV + Y.indexOf(y) * S + s;
	const encode = i => { const v = view(i); return v.rural ? "countryside" : v.st != null ? v.ys[0] + "-" + ST[v.st][8] : v.ys.join("-"); };
	const decode = s => { if (!s) return -1; for (let i = 0; i < NV; i++) if (encode(i) === s) return i; const [y, c] = s.split("-"), q = ST.findIndex(a => a[8] === c); return Y.includes(+y) && q >= 0 && D.readings[y][q] ? mark(+y, q) : -1; };
	let pick = decode(CD.state.get("night")), t = still || pick >= 0 ? T0 : 2, g = still || pick >= 0 ? 1 : 0, firstShown = null, geo = { r: null, cells: {}, pts: [], fs: 12 }, now = null, raf = 0, playing = false;

	function region() {
		const b = stage.getBoundingClientRect(), W = b.width, H = b.height, hb = CD.headBox(stage), tile = !hb && H < 500; stage.classList.toggle("tile", tile); stage.classList.toggle("side", !!hb);
		if (tile) return { W, H, tile, fs: W > 600 ? 14 : 13, r: { x: 8, y: 2, w: W - 16, h: H - 4 }, gx: W > 600 ? 16 : 10, gy: 6 };
		if (hb) { const x0 = hb.x + hb.w + 52; panel.style.left = hb.x + "px"; panel.style.top = hb.y + hb.h + 24 + "px"; panel.style.width = Math.min(hb.w, 420) + "px"; return { W, H, fs: clamp(H / 52, 13, 17), r: { x: x0, y: 14, w: W - x0 - Math.max(24, hb.x * .7), h: H - 24 }, gx: 30, gy: 14 }; }
		const big = W > 620; panel.style.left = panel.style.top = panel.style.width = ""; return { W, H, fs: big ? 16 : 12.5, r: { x: big ? 36 : 14, y: 4, w: W - (big ? 72 : 28), h: H - panel.offsetHeight - 14 }, gx: big ? 26 : 12, gy: big ? 12 : 7 };
	}
	function target() {
		const q = region(), v = view(pick), all = grid(q.r, 12, q.gx, q.gy), out = { q, leg: all(11), la: v.ys === Y ? 1 : 0, town: v.rural ? 0 : 1, c: {} }, sub = v.ys === Y ? null : v.ys.length === 1 ? () => q.r : grid(q.r, 2, q.gx, q.gy);
		Y.forEach((y, i) => { const j = v.ys.indexOf(y); out.c[y] = sub ? j >= 0 ? { ...sub(j), a: 1 } : { ...all(i), a: 0 } : { ...all(i), a: 1 }; }); return out;
	}
	function paint(f) {
		const { W, H } = f.q, dpr = Math.min(f.still && !playing ? 3 : 2, devicePixelRatio || 1); if (!W || !H) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); makePuffs(); const v = view(pick); geo = { pts: [], cells: {}, f }; let k = .1;
		for (const y of [...Y].sort((a, b) => f.c[a].a - f.c[b].a)) { const r = f.c[y]; if (r.a < .01) continue; const on = v.ys !== Y && v.ys.includes(y), w = cell(ctx, y, r, t, { s: 1, px: dpr, fs: f.q.fs, a: r.a, g, town: f.town, bare: f.q.tile, first: firstShown, hit: on, pair: v.ys.length === 2, names: f.still && on ? r.w > 300 ? 12 : 4 : f.still && !f.q.tile && r.w > 150 && !v.rural && t === T0 ? 1 : 0, mark: on ? v.st : null }); k = w.k; if (r.a === 1) geo.cells[y] = r; if (on) geo.pts.push(...w.pts.map(a => [...a, y])); }
		legend(ctx, f.leg, k, f.q.fs, 1, f.la, { bare: f.q.tile, named: !f.q.tile && f.c[Y[0]].w > 150 && f.town > .5 });
	}
	const draw = () => { now = target(); now.still = true; paint(now); };

	// ---------- words ----------
	const ROW = { 2016: "Only 2020 began dirtier.", 2017: "", 2018: "It was nearly a tie. The evening of 8 February came within two.", 2019: "", 2020: "It is the highest of the eleven. Only a light wind was there to carry the smoke away.", 2021: "Firework sales were banned, and gatherings too. The year’s worst hour came in February, with dust from the Sahara.", 2022: "Sales were banned again, and this was the cleanest start of the eleven.", 2023: "The first New Year after the bans.", 2024: "Then, on 30 March, dust blew in from the Sahara. Eleven hours that day were worse.", 2025: "", 2026: "Two hours later it was back under 20." };
	const HOUR = ["8 to 9 p.m.", "9 to 10 p.m.", "10 to 11 p.m.", "11 p.m. to midnight", "Midnight to 1 a.m.", "1 to 2 a.m.", "2 to 3 a.m.", "3 to 4 a.m.", "4 to 5 a.m.", "5 to 6 a.m.", "6 to 7 a.m.", "7 to 8 a.m.", "8 to 9 a.m.", "9 to 10 a.m.", "10 to 11 a.m.", "11 a.m. to noon", "Noon to 1 p.m."];
	const go1 = (code, y, name) => `<button type="button" data-go="${y}-${code}">${name}</button>`, first = (code, y) => num(D.readings[y][ST.findIndex(a => a[8] === code)][T0]);
	const PULL = [`Berlin’s own first hour of 2027 read ${D.berlin2027.first}, after ${D.berlin2027.yearBefore.first} in 2026. Early figures.`, `${go1("DEHB001", 2020, "Bremen-Mitte")} read ${first("DEHB001", 2020)} in 2020, then ${first("DEHB001", 2021)} a year later.`, `${go1("DEBE065", 2021, "Frankfurter Allee")} in Berlin still read ${first("DEBE065", 2021)} in 2021, the most of any monitor.`, `${go1("DEUB030", 2020, "Neuglobsow")}, out in the country, read ${first("DEUB030", 2020)} in 2020.`].map(s => `<li>${s}</li>`).join("");
	const USUAL = (a => a[a.length >> 1])(Y.flatMap(y => D.hours[y]).filter(v => v != null).sort((a, b) => a - b));
	function words() {
		const v = view(pick), B = D.berlin2027;
		if (pick < 0) return `<h2>Was it the weather?</h2><p>2020 and 2021 began with almost the same light wind. The middle monitor read <b>${N[2020].first}</b>, then <b>${N[2021].first}</b> with sales banned and gatherings limited. An ordinary hour reads about ${USUAL}.</p>`;
		if (v.rural) return `<h2>Out in the country, nothing special</h2><p>These are the rural monitors alone. In <b>none</b> of the eleven years was the first hour their dirtiest. The smoke stays where the people are.</p>`;
		if (v.ys.length === 2) return pick === A ? `<h2>Almost the same wind, a year apart</h2><p>With fireworks on sale, the middle monitor read <b>${N[2020].first}</b>. With sales banned and gatherings limited, <b>${N[2021].first}</b>. The hour before midnight was worse in 2020 too, ${N[2020].before} against ${N[2021].before}. <button type="button" class="ln" data-view="${A + 1}">See 2022 and 2024</button></p>` : `<h2>And again, two years apart</h2><p>In 2022, with sales banned, the middle monitor read <b>${N[2022].first}</b>. In 2024, with fireworks back and almost the same wind, <b>${N[2024].first}</b>. <button type="button" class="ln" data-view="${A}">See 2020 and 2021</button></p>`;
		const y = v.ys[0], n = N[y];
		if (v.st != null) { const s = ST[v.st], a = Y.map(q => D.readings[q][v.st] ? D.readings[q][v.st][T0] : null), m = Math.max(...a); return `<h2>${s[4].replace("München", "Munich").replace("Nürnberg", "Nuremberg").replace("Köln", "Cologne").replace("/", ", ")}</h2><p>It read <b>${num(a[Y.indexOf(y)])}</b> in the first hour of ${y}.</p><div id="bars">${Y.map((q, i) => `<button type="button" data-y="${q}" class="${q === y ? "on" : ""}" ${a[i] == null ? "disabled" : ""} aria-label="${q}: ${a[i] == null ? "no reading" : num(a[i])}">${a[i] == null ? "<span>none</span>" : `<i style="height:${(a[i] / m * 36).toFixed(1)}px"></i>`}’${String(q).slice(2)}</button>`).join("")}</div>`; }
		return `<h2>New Year ${y}</h2><p>From midnight to 1 a.m. the middle monitor read <b>${num(n.first)}</b>. ${ROW[y] || "No later hour of the year was as bad."}</p>`;
	}
	const ICON = { play: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>', stop: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor"/></svg>' };
	function tell() { read.innerHTML = words() + `<ul id="pull">${PULL}</ul>`; fit(); for (const b of tabs.children) b.setAttribute("aria-pressed", String(+b.dataset.v === pick)); clock(); }
	// where the panel is taller than the room under the title, the extra lines go, the last first
	function fit() { const li = [...read.querySelectorAll("#pull li")]; li.forEach(a => a.hidden = false); while (li.length && panel.offsetTop + Math.max(panel.scrollHeight, panel.offsetHeight) > stage.clientHeight + 1) li.pop().hidden = true; }
	const speak = () => { const d = document.createElement("div"); d.innerHTML = words(); CD.announce([...d.querySelectorAll("h2, p")].map(a => a.textContent).join(". ")); };
	function clock() { const i = clamp(Math.round(t), 2, 16); $("hour").textContent = HOUR[i]; slider.value = t; slider.setAttribute("aria-valuetext", HOUR[i]); $("play").innerHTML = playing ? ICON.stop : ICON.play; $("play").setAttribute("aria-label", playing ? "Pause" : "Play the night"); }

	// ---------- motion ----------
	const stop = () => { cancelAnimationFrame(raf); playing = false; };
	function settle() { stop(); t = T0; g = 1; firstShown = 1; clock(); draw(); }
	// the opening: the clock goes to midnight, the smoke and the posts rise together, then the rest of each year runs out beside them
	function open() { firstShown = null; const t0 = performance.now(); playing = true; const f = ms => { const s = (ms - t0) / 1000; t = s < .5 ? 2.6 : s < 1.1 ? mix(2.6, 3, (s - .5) / .6) : 3 + ease(clamp((s - 1.1) / 1.7, 0, 1)); g = clamp((s - 2.5) / 1.8, 0, 1); if (s > 4.4) return settle(); clock(); draw(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
	function night() { stop(); playing = true; firstShown = null; g = 1; const a = t >= 15.9 || t === T0 ? 2 : t, t0 = performance.now(); const f = ms => { const s = (ms - t0) / 1000; t = a + s * 1.15; if (t > 3 && a < 4) t = t < 4.25 ? 3 + (t - 3) * .8 : t - .25; if (t >= 16) return settle(); clock(); draw(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
	function go() {        // to another view: the cells travel
		stop(); g = 1; firstShown = 1; const from = now; tell(); if (still || !from || from.q.W !== region().W) return draw(); const to = target(), t0 = performance.now(), fade = (a, b, q) => b < a ? mix(a, b, Math.min(1, q * 5)) : b > a ? mix(a, b, Math.max(0, q * 2 - 1)) : b, lerp = (a, b, q) => Object.fromEntries(Object.keys(b).map(k => [k, mix(a[k], b[k], q)]));
		const f = ms => { const q = ease(clamp((ms - t0) / 620, 0, 1)); now = q === 1 ? to : { q: to.q, leg: to.leg, la: fade(from.la, to.la, q), town: mix(from.town, to.town, q), c: Object.fromEntries(Y.map(y => [y, { ...lerp(from.c[y], to.c[y], q), a: fade(from.c[y].a, to.c[y].a, q) }])) }; now.still = q === 1; paint(now); if (q < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
	}

	// ---------- the reader ----------
	const sel = CD.selection({ initial: pick, key: "night", encode, onChange(i) { const a = view(pick), b = view(i); pick = i; if (a.ys[0] === b.ys[0] && a.ys.length === b.ys.length && !a.rural && !b.rural) { if (playing) stop(); g = 1; tell(); draw(); } else go(); speak(); } });
	CD.bindSelection(cv, sel, {
		at(e) {
			const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, v = view(sel.pinned), press = e.type === "pointerdown" || e.buttons;
			if (v.ys === Y || v.rural) { if (!press || e.type !== "pointerdown") return sel.pinned; for (const q of Y) { const r = geo.cells[q]; if (r && x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y && y <= r.y + r.h + 6) return Y.indexOf(q); } return sel.pinned; }
			let best = null, bd = e.pointerType === "mouse" ? 16 : 26; for (const q of geo.pts) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q; } }
			if (v.ys.length === 2) { if (e.type !== "pointerdown") return sel.pinned; for (const q of v.ys) { const r = geo.cells[q]; if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return Y.indexOf(q); } return sel.pinned; }
			return best ? mark(best[3], best[2]) : e.type === "pointerdown" ? Y.indexOf(v.ys[0]) : sel.pinned;
		},
		step: (i, d) => { const v = view(i); return i < 0 || v.ys.length > 1 ? d > 0 ? 0 : A - 1 : (Y.indexOf(v.ys[0]) + d + A) % A; }
	});
	tabs.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const v = +b.dataset.v; sel.pin(v); });
	read.addEventListener("click", e => { const w = e.target.closest("[data-view]"); if (w) return sel.pin(+w.dataset.view); const j = e.target.closest("[data-go]"); if (j) { sel.pin(decode(j.dataset.go)); if (!stage.classList.contains("side") && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }); return; } const b = e.target.closest("[data-y]"); if (b) { const q = view(pick).st; sel.pin(mark(+b.dataset.y, q)); } });
	slider.addEventListener("input", () => { stop(); g = 1; firstShown = null; t = +slider.value; if (Math.abs(t - T0) < .25) t = T0; $("hour").textContent = HOUR[Math.round(t)]; $("play").innerHTML = ICON.play; draw(); });
	slider.addEventListener("change", clock);
	$("play").addEventListener("click", () => { if (playing) { stop(); clock(); } else night(); });

	// ---------- shared images: the sentence, the eleven years, one small line ----------
	const S1 = "Germany’s dirtiest hour of air is usually the first one of the year. In 2021 and 2022, with firework sales banned, it wasn’t.", S2 = "PM10 particles at each air monitor, midnight to 1 a.m. In 2021 and 2022 gatherings were limited too";
	function drawExport(c, x, y, w, h, s) {
		makePuffs(); const wide = w > h * 1.25, v = view(pick), ys = v.ys, colW = wide ? w * .31 : w, fs = wide ? Math.min(44 * s, colW / 8.2) : 38 * s;
		c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; c.font = `600 ${fs}px ${C.sans}`; const L = CD.balance(c, S1, colW); L.forEach((l, i) => c.fillText(l, x, y + fs * .9 + i * fs * 1.13)); let yy = y + L.length * fs * 1.13;
		const f2 = (wide ? 24 : 20) * s, l2 = f2 * 1.28; c.font = `400 ${f2}px ${C.sans}`; c.fillStyle = C.ink2; const M = CD.balance(c, S2, colW); M.forEach((l, i) => c.fillText(l, x, yy + (i + 1.1) * l2)); yy += M.length * l2 + 30 * s;
		if (wide && pick < 0) return drawWide(c, x, y, w, h, s, colW, yy); const r = wide ? { x: x + colW + 34 * s, y, w: w - colW - 34 * s, h } : { x, y: yy, w, h: y + h - yy }, gr = ys === Y ? grid(r, 12, 20 * s, 12 * s) : ys.length === 1 ? () => r : grid(r, 2, 26 * s, 12 * s); let k = .1;
		ys.forEach((q, i) => { k = cell(c, q, gr(i), T0, { s, px: 9, fs: (ys === Y ? wide ? 16 : 19 : 19) * s, a: 1, g: 1, first: 1, town: v.rural ? 0 : 1, names: ys === Y ? gr(0).w > 150 * s && !v.rural ? 1 : 0 : ys.length === 1 ? 12 : 4, mark: v.st, pair: ys.length === 2 }).k; }); if (ys === Y) legend(c, gr(11), k, (wide ? 16 : 19) * s, s, 1, { named: !v.rural && gr(0).w > 150 * s });
	}
	// a wide image of all eleven: 2020, 2021 and 2022 large and side by side, the other eight small under them
	function drawWide(c, x, y, w, h, s, colW, yy) {
		const X = x + colW + 34 * s, W = w - colW - 34 * s, h1 = h * .635, g1 = 20 * s, g2 = 11 * s, w1 = (W - 2 * g1) / 3, w2 = (W - 7 * g2) / 8; let i = 0, j = 0, k = .1;
		for (const q of Y) { const top = q > 2019 && q < 2023, r = top ? { x: X + i++ * (w1 + g1), y, w: w1, h: h1 } : { x: X + j++ * (w2 + g2), y: y + h1 + 12 * s, w: w2, h: h - h1 - 12 * s }; const z = cell(c, q, r, T0, { s, px: 9, fs: (top ? 23 : 17) * s, a: 1, g: 1, first: 1, town: 1, names: 0, bare: !top, small: true }); if (top) k = z.k; }
		legend(c, { x, y: yy + 6 * s, w: colW, h: 200 * s }, k, 27 * s, s, 1);
	}
	CD.exporter = { draw: drawExport, readout() { const n = pick < 0 ? null : view(pick).ys; if (!n) return ["8 of 11 years", "had their dirtiest hour of air first, from midnight to 1 a.m."]; const d = document.createElement("div"); d.innerHTML = words(); return [d.querySelector("h2").textContent, d.querySelector("p").textContent]; } };

	const again = () => { if (!playing) draw(); fit(); }; new ResizeObserver(again).observe(stage); new ResizeObserver(again).observe(document.querySelector(".cd-text")); addEventListener("cd-theme", again); stage.addEventListener("cd:chart", again);
	Promise.all([`400 16px ${C.sans}`, `500 16px ${C.sans}`, `600 16px ${C.sans}`].map(f => document.fonts.load(f))).then(() => { tell(); speak(); if (still || pick >= 0) settle(); else open(); });
	window.YEARS11 = { get geo() { return geo; }, get t() { return t; } };        // where things are, for the checks
})();
