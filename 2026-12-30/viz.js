// 2026-12-30: a dial of 53 rings, one for each economy, the longest outside. Twelve o'clock is an economy's inflation rate in January 2026;
// a ring turns right (red) by the points gained since and left (blue) by the points lost. The months run and all 53 turn together, twice, with
// the oil price in black bars under them. Pick an economy and its ring is drawn in ink, with its own rates, month by month, over the oil.
(function () {
	const C = CD.colors, D = window.PRICES, F = 84, MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October"], S3 = MON.map(m => m.slice(0, 3));
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d"), $ = id => document.getElementById(id), read = $("read"), month = $("month"), play = $("play"), nrg = $("energy"), plate = $("plate"), find = $("find");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), one = v => v.toFixed(1).replace("-", "−"), TAU = Math.PI * 2;
	const P = () => C.dark ? { face: "#1B1A17", rim: "#EDEBE6", slow: "#6CB6EE", same: "#A8A59E" } : { face: "#F5EFE0", rim: "#121212", slow: "#1F6FB5", same: "#6B6860" };
	const oil = D.brent.slice(F, F + 10), all = D.economies.map(e => ({ ...e, r: e.yoy.slice(F) }));
	const E = all.filter(e => e.in53).sort((a, b) => (a.r[9] - a.r[0]) - (b.r[9] - b.r[0])), N = E.length;                       // inside to outside: from the most points lost to the most gained
	const rest = all.filter(e => !e.in53), PICK = [...E, ...rest], slug = e => e.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/[^a-z]+/g, "-");
	const at = (e, t) => { const i = clamp(Math.floor(t), 0, 8); return e.r[i] + (e.r[i + 1] - e.r[i]) * (t - i); };
	const step = (e, m) => Math.sign(+e.r[m].toFixed(1) - +e.r[0].toFixed(1));                                                        // as printed, to one decimal
	const tally = m => E.reduce((o, e) => { o[step(e, m) + 1]++; return o; }, [0, 0, 0]);
	// the EU's 27, Eurostat's rates: with energy (z = 0) and with it taken out (z = 1)
	const r1 = v => +v.toFixed(1), U = D.eu.map(u => ({ name: u.name, a: r1(u.all[9] - u.all[0]), b: r1(u.withoutEnergy[9] - u.withoutEnergy[0]), from: u.withoutEnergy[0], to: u.withoutEnergy[9] })).sort((p, q) => q.b - p.b || q.a - p.a);                      // the biggest falls outside
	const count = v => v.reduce((o, d) => { o[Math.sign(d) + 1]++; return o; }, [0, 0, 0]);
	const DEG = 20, ang = p => (p * DEG - 90) * Math.PI / 180;
	const ease = f => f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2;

	// ---------- the dial ----------
	function dial(c, X, Y, R, t, pick, o) {
		const p = P(), s = R / 170, pt = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r], r0 = R * .24, rim = R * .85, eu = o.eu != null, L0 = eu ? U.map(u => ({ e: u, d: u.a + (u.b - u.a) * o.eu })) : E.map(e => ({ e, d: at(e, t) - e.r[0] })), st = (rim - r0) / L0.length, m = Math.round(t), sel = pick == null ? null : PICK[pick], out = sel && !sel.in53;
		c.textBaseline = "alphabetic"; c.lineCap = "butt";
		c.fillStyle = p.face; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); c.strokeStyle = p.rim; c.lineWidth = Math.max(2.5, 4 * s); c.beginPath(); c.arc(X, Y, R - c.lineWidth / 2, 0, TAU); c.stroke();
		for (let v = -3; v <= 8; v += .5) { const big = v % 1 === 0, a = ang(v); c.strokeStyle = p.rim; c.lineWidth = (big ? 2 : 1) * Math.sqrt(s); c.beginPath(); c.moveTo(...pt(a, R * .965)); c.lineTo(...pt(a, R * (big ? .915 : .94))); c.stroke(); }
		// the rings
		L0.forEach(({ e, d }, k) => {
			const r = r0 + (k + .5) * st, sg = !eu && Math.abs(t - m) < .001 ? step(e, m) : Math.abs(d) < .05 ? 0 : Math.sign(d), on = sel === e, a = ang(0), b = ang(d);
			c.strokeStyle = sg > 0 ? C.red : sg < 0 ? p.slow : p.same; c.globalAlpha = sel && !on ? (C.dark ? .5 : .42) : 1; c.lineWidth = st * .7;
			c.beginPath(); c.arc(X, Y, r, Math.min(a, b) - (sg ? 0 : .012), Math.max(a, b) + (sg ? 0 : .012)); c.stroke(); c.globalAlpha = 1;
		});
		c.strokeStyle = p.rim; c.lineWidth = 2 * Math.sqrt(s); c.beginPath(); c.moveTo(...pt(ang(0), r0 - 4 * s)); c.lineTo(...pt(ang(0), R * .965)); c.stroke();
		// the picked economy: its ring in ink, and a needle to where it is
		if (sel && sel.r[0] != null) {
			const last = out ? lastOf(sel) : t, d = (out ? sel.r[last] : at(sel, t)) - sel.r[0], b = ang(d), a = ang(0), k = E.indexOf(sel), r = out ? rim : r0 + (k + .5) * st;
			c.strokeStyle = p.rim; c.lineWidth = Math.max(st * 1.25, 3.6 * Math.sqrt(s)); if (out) c.setLineDash([5 * s, 4 * s]); c.beginPath(); c.arc(X, Y, r, Math.min(a, b), Math.max(a, b) + .001); c.stroke(); c.setLineDash([]);
			c.lineWidth = 3 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(X, Y); c.lineTo(...pt(b, R * .9)); c.stroke(); c.lineCap = "butt";
		}
		// the hub says the month
		c.fillStyle = p.rim; c.beginPath(); c.arc(X, Y, R * .2, 0, TAU); c.fill(); c.fillStyle = p.face; c.textAlign = "center"; const hm = sel && out && lastOf(sel) > 0 ? lastOf(sel) : m; c.font = `500 ${R * .076}px ${C.sans}`; c.fillText(`oil $${Math.round(D.brent[F + hm])}`, X, Y + R * .095); c.font = `600 ${R * .1}px ${C.sans}`; c.fillText(sel && out ? ([...S3, "Nov"][lastOf(sel)] || "–") : S3[m], X, Y - R * .015);
		// the scale
		c.fillStyle = p.rim; c.font = `400 ${o.fs * .95}px ${C.mono}`;
		const box = (txt, x, y) => { const w = c.measureText(txt).width; c.fillStyle = p.face; c.fillRect(x - w / 2 - 2, y - o.fs * .8, w + 4, o.fs); c.fillStyle = p.rim; c.fillText(txt, x, y); };
		if (o.scale) for (const v of [-2, 2, 4, 6]) { const q = pt(ang(v), R + o.fs * 1.05); c.fillStyle = C.ink; c.textAlign = v < 0 ? "right" : v < 5 ? "left" : "left"; c.fillText((v < 0 ? "−" : "+") + Math.abs(v) + (v === 2 && !o.bare ? " points" : ""), q[0] + (v < 0 ? o.fs * .5 : -o.fs * .5), q[1] + o.fs * .35); }
		if (o.scale) { c.textAlign = "center"; c.fillText(o.top || "January’s rate", X, Y - R - o.fs * .55); }
		// names at the ends of the longest rings, once the year is over
		if (m === 9 && t > 8.6 && !sel && (!eu || o.eu === 0 || o.eu === 1)) {
			c.globalAlpha = clamp((t - 8.6) / .4, 0, 1); c.font = `500 ${o.fs}px ${C.sans}`; c.fillStyle = p.rim;
			for (const n of eu ? o.eu ? ["Slovakia", "Cyprus"] : [] : o.names) {
				const k = L0.findIndex(q => q.e.name === n), { e, d } = L0[k], r = r0 + (k + .5) * st, q = pt(ang(d), r), beside = !eu && k >= L0.length - 2, right = eu;
				let x = q[0] - 6 * s, y = q[1] + o.fs * .4;                                                                      // the first line's foot; beside the end of the two longest rings, else under it
				if (beside) { x -= 4 * s; y = q[1] - o.fs * .15; } else if (eu) { x = q[0] + (d < 0 ? 3 : 10) * s; y = q[1] + (d < 0 ? o.fs * 1.35 : -o.fs * .5); }
				else if (d > 0) { y = q[1] + o.fs * 1.2; x = Math.min(q[0], X + Math.sqrt(Math.max(0, (r - 8 * s) ** 2 - (y + o.fs * 1.3 - Y) ** 2))); }
				c.textAlign = right ? "left" : "right"; c.font = `600 ${o.fs}px ${C.sans}`; c.fillText(n === "Algiers" ? "Algiers city" : n, x, y); c.font = `400 ${o.fs}px ${C.sans}`; c.fillText(eu ? `${one(e.from)} → ${one(e.to)}%` : `${one(e.r[0])} → ${one(e.r[9])}%`, x, y + o.fs * 1.2); }
			c.globalAlpha = 1;
		}
		// how many went which way, in the empty lower left of the face
		const x = X - R * .7, y = Y + R * .2, big = R * .27;
		c.textAlign = "left";
		if (!sel) { const [dn, eq, up] = eu ? count(L0.map(q => o.eu % 1 ? Math.abs(q.d) < .05 ? 0 : q.d : r1(q.d))) : tally(m); [[up, "higher", C.red], [dn, "lower", p.slow], [eq, "the same", p.rim]].forEach(([n, w, col], i) => {
			const f = i ? big * .52 : big, yy = y + (i ? big * .8 + (i - 1) * big * .56 : 0); c.fillStyle = col; c.font = `600 ${f}px ${C.sans}`; c.fillText(n, x, yy + f * .36); const nw = c.measureText(n).width; c.fillStyle = p.rim; c.font = `500 ${i ? o.fs * 1.08 : o.fs * 1.25}px ${C.sans}`; c.fillText(w, x + nw + 5 * s, yy + f * .36); }); }
		else if (sel.r[0] != null) { const l = out ? lastOf(sel) : m, a = +sel.r[0].toFixed(1), b = +sel.r[l].toFixed(1); c.fillStyle = p.rim; c.font = `600 ${big * (one(b).length > 3 ? .68 : .84)}px ${C.sans}`; c.fillText(one(b) + "%", x - R * .06, y + big * .36);
			c.font = `500 ${o.fs * 1.08}px ${C.sans}`; c.fillText(`in ${[...MON, "November"][l]}`, x - R * .06, y + big * .36 + o.fs * 1.5); c.fillText(l ? `${a === b ? "the same as in" : b > a ? `up from ${one(a)}% in` : `down from ${one(a)}% in`} January` : "", x - R * .06, y + big * .36 + o.fs * 2.85); }
	}
	const bt = (y, h, fs) => y + fs * 5 + Math.max(24, h * .24);                       // where the tallest oil bar can start
	const cols = e => e && !e.in53 && lastOf(e) > 9 ? 11 : 10;                       // the United States: no October, but a November
	const lastOf = e => e.r.reduce((p, v, i) => v != null ? i : p, -1);

	// ---------- oil by month, and over it the rate of the picked economy or of the middle one of the 53 ----------
	function strip(c, x, y, w, h, t, pick, fs, z) {
		const eu = z != null, off = eu && z > .5;
		const p = P(), sel = pick == null ? null : PICK[pick], n = cols(sel), v = eu ? D.euMedian[off ? "withoutEnergy" : "all"].slice(0, 10) : sel ? sel.r.slice(0, n) : D.median53.rate2026, w2 = off ? D.euMedian.all.slice(0, 10) : null, tint = off ? C.ink : C.red, cw = w / n, m = Math.round(t), base = y + h - fs * 1.7, lh = Math.max(24, h * .24), ly = y + fs * 2.5, top = bt(y, h, fs), u = (base - top) / 124;
		c.fillStyle = C.ink; c.font = `500 ${fs}px ${C.sans}`; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(eu ? off ? "EU median without energy, %" : "EU median, all prices, %" : sel ? `${sel.name}: inflation, %` : "Typical (median) inflation, %", x, y + fs * .85);
		const ok = v.map((q, i) => [q, i]).filter(q => q[0] != null), lo = Math.min(...ok.map(q => q[0]), ...(w2 || [])), hi = Math.max(...ok.map(q => q[0]), ...(w2 || [])), sp = Math.max(1.6, hi - lo), Y = q => ly + lh - (q - lo) / sp * lh, X = i => x + (i + .5) * cw;
		// oil
		c.fillText(n > 10 ? "Oil, dollars a barrel" : "Oil, dollars a barrel ($96 in November)", x, top - fs * .75);
		const O = D.brent.slice(F, F + n), M3 = [...S3, "Nov"].slice(0, n), end = n > 10 ? 10 : t; O.forEach((q, i) => { const on = i <= end + .5; c.fillStyle = C.ink; c.globalAlpha = on ? 1 : .16; c.fillRect(X(i) - cw * .36, base - q * u, cw * .72, q * u); c.globalAlpha = 1; });
		c.font = `600 ${fs * .95}px ${C.sans}`; c.textAlign = "center"; c.fillStyle = C.paper;
		O.forEach((q, i) => { if (i <= end + .5 && q * u > fs * 1.5) c.fillText("$" + Math.round(q), X(i), base - q * u + fs * 1.15, cw * .7); });
		c.font = `400 ${fs * .92}px ${C.mono}`; M3.forEach((s, i) => { const on = i === (n > 10 ? 10 : m); c.fillStyle = on ? C.ink : C.ink2; c.fillText(cw < 26 ? s[0] : s, X(i), base + fs * 1.25); if (on) c.fillRect(X(i) - cw * .36, base + fs * 1.55, cw * .72, 2); });
		if (t > 1.3) { const lx = x + 2 * cw; c.fillStyle = C.ink; for (let q = ly - fs * .4; q < base; q += 5) if (q < top - fs * 1.8 || q > top - fs * .4) c.fillRect(lx - .5, q, 1, 2.5); c.textAlign = "right"; c.font = `400 ${fs * .92}px ${C.mono}`; c.fillText("1 March", lx - 5, top + fs * 1.05); c.textAlign = "center"; }
		// the rate
		if (!ok.length) return;
		if (w2) { c.strokeStyle = C.red; c.lineWidth = Math.max(1.5, fs * .13); c.lineJoin = "round"; c.beginPath(); w2.forEach((q, i) => c[i ? "lineTo" : "moveTo"](X(i), Y(q))); c.stroke(); c.fillStyle = C.ink; c.font = `500 ${fs * .95}px ${C.sans}`; c.textAlign = "right"; c.fillText("all prices 3.7", X(9) + cw * .4, Y(w2[9]) + fs * 1.65); c.textAlign = "center"; }
		c.strokeStyle = tint; c.lineWidth = Math.max(2, fs * .2); c.lineJoin = "round"; c.beginPath(); let st = false; ok.forEach(([q, i]) => { if (i > end + .001) return; c[st && v[i - 1] != null ? "lineTo" : "moveTo"](X(i), Y(q)); st = true; }); const i0 = Math.floor(t); if (i0 < 9 && t > i0 && v[i0] != null && v[i0 + 1] != null) c.lineTo(X(t), Y(v[i0] + (v[i0 + 1] - v[i0]) * (t - i0))); c.stroke();
		const li = ok[ok.length - 1][1]; for (const [q, i] of ok) { if (i > end + .1) continue; c.fillStyle = tint; c.beginPath(); c.arc(X(i), Y(q), fs * .2, 0, TAU); c.fill(); if (w2 ? i === 0 || i === li : cw > (ok.some(k => one(k[0]).length > 3) ? 40 : 30) || i === 0 || i === li || q === hi) { c.fillStyle = C.ink; c.font = `500 ${fs * .95}px ${C.sans}`; if (i === 2 && !w2 && Y(q) < ly + lh - fs * .6) c.fillText(one(q), X(i) + fs * .8, Y(q) + fs * 1.25); else c.fillText(one(q), X(i) - (v[i + 1] - q > sp * .3 ? fs * .7 : v[i - 1] - q > sp * .3 ? -fs * .7 : 0), Y(q) + (w2 && i ? fs * 1.35 : -fs * .5)); } }
	}

	// ---------- words ----------
	const WHY = {
		"Philippines": "Petrol was 51% dearer than a year before, and rice 21%.", "Thailand": "Fuel made up more than half of October’s 3.9%.",
		"Malaysia": "Subsidised petrol stayed at 1.99 ringgit a litre all year.", "Romania": "The 2025 jump in power prices and taxes is now out of the comparison.", "Algiers": "Fresh food was 20% dearer than a year before. This is the city only.", "Lima": "This is the city only, not all of Peru."
	};
	const energy = e => { const q = D.eu.find(u => u.name === e.country), v = q && q.energy[9]; if (v == null) return ""; const n = Math.abs(v) < 10 ? one(Math.abs(v)) : Math.round(Math.abs(v)); return v === 0 ? "Its energy prices were the same as a year before (Eurostat)." : `Its energy prices were ${n}% ${v > 0 ? "higher" : "lower"} than a year before (Eurostat).`; };
	function words(i) {
		if (i == null) { const m = Math.round(t); if (playing && m < 2) return m ? "<b>February: 21 higher, 22 lower.</b>" : "<b>January: all 53 start at the top.</b>";
			const cap = m < 5 ? "<b>From 1 March, war largely closes the Strait of Hormuz,</b> a main route for oil." : m < 7 ? "<b>By July, oil is down to $84</b> and typical inflation eases to 2.9%." : "<b>Then the second wave:</b> oil climbs to $124, and inflation climbs again.";
			return playing && m < 9 ? cap : "In February, 21 were higher and 22 lower. From 1 March, war largely closed the Strait of Hormuz, a main route for oil."; }
		const e = PICK[i], lv = e.level[82], l = lastOf(e), A = `What cost 100 in December 2019 cost <b>${lv == null ? "" : Math.round(lv).toLocaleString("en-US")}</b> in October 2026.`;
		if (e.in53) return `${A} ${WHY[e.name] || energy(e)}`;
		if (e.name === "United States") return `Not in the 53: no price index was published for October 2025, so October 2026 has no yearly rate. The rings are October’s.`;
		if (l < 0) return "Not in the 53: no rates for 2026 in the BIS file of 22 December.";
		return `Not in the 53: ${MON[l]} is its last rate in the BIS file of 22 December. The rings are October’s.`;
	}

	// ---------- the stage ----------
	let z = null, t = still ? 9 : 0, pick = null, raf = 0, hit = null, playing = false;
	const NAMES = ["Algiers", "Philippines", "Romania"];
	function draw() {
		const b = stage.getBoundingClientRect(), W = b.width, H = b.height, dpr = Math.min(3, devicePixelRatio || 1); if (!W || !H) return;
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		const hb = CD.headBox(stage), put = (el, x, y, w, h) => { el.style.left = x + "px"; el.style.top = y + "px"; if (w) el.style.width = w + "px"; if (h) el.style.height = h + "px"; };
		let X, Y, R, sx, sy, sw, sh, fs, tile = !hb && H < 490; stage.classList.toggle("tile", tile); stage.classList.toggle("tall", !hb);
		if (tile) { R = H * .47; X = W / 2; Y = H / 2; dial(ctx, X, Y, R, t, pick, { eu: z, fs: Math.max(12.5, R * .085), names: NAMES }); hit = { X, Y, R }; return; }
		if (hb) {
			const x0 = hb.x + hb.w; R = Math.min((H - 50) / 2, (W - x0 - 110) / 2); X = x0 + (W - x0) / 2 + 6; Y = R + 30; fs = clamp(R * .043, 13, 17);
			sx = hb.x; sw = Math.min(hb.w, 430); const top = hb.y + hb.h + 26; put(read, sx, top, sw); const rh = sw < 380 ? 98 : 74; sy = top + rh + 16; sh = clamp(H - sy - 56, 130, 250); put(nrg, sx, sy + sh + 10); put(play, sx + nrg.offsetWidth + 10, sy + sh + 10);
			dial(ctx, X, Y, R, t, pick, { eu: z, fs, scale: true, names: [...NAMES, "Thailand", "India"] }); strip(ctx, sx, sy, sw, sh, t, pick, 13.5, z);
		} else {
			const big = W > 620 && H > 760; sw = Math.min(W - 40, 640); sx = (W - sw) / 2; sh = big ? 230 : H < 600 ? 172 : 186; const rh = big ? 50 : 66;
			R = Math.min(W / 2 - (big ? 60 : 24), (H - sh - rh - (big ? 90 : 62)) / 2); X = W / 2; Y = R + (big ? 28 : 20); fs = big ? 16 : 12.5; dial(ctx, X, Y, R, t, pick, { eu: z, fs, scale: true, names: NAMES });
			const y = Y + R + 24; put(read, sx, y, sw); sy = y + rh + 6; strip(ctx, sx, sy, sw, sh, t, pick, big ? 15 : 12.5, z);
			const ew = nrg.offsetWidth, fw = Math.min(250, sw - ew + 2), x0 = X - (fw - 2 + ew) / 2; put(plate, x0, Y + R - 26, fw); put(nrg, x0 + fw - 2, Y + R - 26); put(play, W - sx - play.offsetWidth, sy - 18);
		}
		if (hb) { const pw = clamp(R * 1.02, 196, 250); put(plate, X - pw / 2, Y + R - 26, pw); } put(month, sx, sy + 24, sw * 10 / cols(pick == null ? null : PICK[pick]), sh - 24); hit = { X, Y, R };
	}
	const h1 = document.querySelector(".cd-title"), dek = document.querySelector(".cd-dek"), HEAD = [h1.textContent, dek.textContent];
	const heading = on => { const T = on ? ["Take energy out, and inflation fell in 16 of the EU’s 27 countries from January to October 2026", "One ring is one EU country. Right: its inflation rate without energy is higher than in January 2026. Left: lower."] : HEAD; if (h1.textContent !== T[0]) { h1.textContent = T[0]; dek.textContent = T[1]; } };
	const EUW = ["Eurostat splits the rate for the EU’s 27 countries. With all prices, <b>22 were higher than in January.</b>", "Take energy out, and only <b>9 of the EU’s 27</b> were higher than in January and 16 were lower. Food helped: its typical rate fell from 3.2% to 0.6%."];
	function settle() { heading(z === 1); read.innerHTML = z == null ? words(pick) : EUW[z ? 1 : 0]; nrg.textContent = z == null ? "Take out energy" : "Back to all 53"; nrg.setAttribute("aria-pressed", z != null); stage.classList.toggle("eu", z != null); play.textContent = playing && z == null ? "Stop" : "▶ Play the year"; month.value = Math.round(t); month.setAttribute("aria-valuetext", `${MON[Math.round(t)]}, oil $${Math.round(oil[Math.round(t)])}`); find.value = pick == null ? "" : pick; draw(); }
	// the year runs, each month arriving and resting a moment
	const AT = [0, .5, 2.6, 3.4, 4.2, 5, 5.7, 7.9, 8.8, 9.7], MOVE = .62;                                                              // when each month starts to arrive, in seconds; February and July rest
	function run() {
		cancelAnimationFrame(raf); playing = true; const t0 = performance.now(); let was = -1; t = 0; settle();
		const f = now => { const q = (now - t0) / 1000; let i = 0; while (i < 9 && q >= AT[i + 1]) i++; t = i ? i - 1 + ease(clamp((q - AT[i]) / MOVE, 0, 1)) : 0;
			if (q < AT[9] + MOVE) { const m = Math.round(t); if (m !== was) { was = m; read.innerHTML = words(pick); month.value = m; } draw(); raf = requestAnimationFrame(f); } else stop(9); }; raf = requestAnimationFrame(f);
	}
	// one link for the view and the pinned economy, set after the kit has set its own part
	const link = () => setTimeout(() => CD.state.set({ view: z == null ? null : "without-energy", economy: z != null || sel.pinned < 0 ? null : slug(PICK[sel.pinned]) }));
	// the EU's rings first as they are, then with energy taken out of every one
	function energy27(on, quick) {
		cancelAnimationFrame(raf); playing = false; t = 9; link(); if (!on) { z = null; settle(); say(); return; }
		if (pick != null) sel.pin(-1); if (still || quick) { z = 1; settle(); say(); return; }
		z = 0; settle(); playing = true; const t0 = performance.now(), f = now => { const q = clamp((now - t0 - 2600) / 1900, 0, 1); if (q && z === 0) { read.innerHTML = EUW[1]; heading(true); } z = q < 1 ? ease(q) : 1; if (q < 1) { draw(); raf = requestAnimationFrame(f); } else { playing = false; settle(); say(); } }; raf = requestAnimationFrame(f);
	}
	function stop(at) { cancelAnimationFrame(raf); raf = 0; playing = false; if (at != null) t = at; settle(); }

	const from = PICK.findIndex(e => slug(e) === CD.state.get("economy"));
	const say = () => { const m = Math.round(t); if (z != null) return CD.announce(read.textContent); if (pick == null) { const [d, s, u] = tally(m); CD.announce(`${MON[m]}: ${u} higher than in January, ${d} lower, ${s} the same.`); } else { const e = PICK[pick], l = lastOf(e); CD.announce(`${e.name}: ${e.r[0] == null ? "" : `${one(e.r[0])}% in January, ${one(e.r[l > 9 && e.in53 ? 9 : l])}% in ${[...MON, "November"][l > 9 && e.in53 ? 9 : l]}. `}${read.textContent}`); } };
	const sel = CD.selection({ initial: from, key: "economy", encode: i => slug(PICK[i]), onChange(i) { pick = i < 0 ? null : i; if (z != null && pick != null) z = null; link(); if (playing) stop(9); else settle(); say(); } });
	CD.bindSelection(cv, sel, {
		at(e) {
			if (z != null) return sel.pinned; if (playing && e.pointerType === "mouse" && e.type === "pointermove" && !e.buttons) return sel.pinned;
			const b = cv.getBoundingClientRect(), x = e.clientX - b.left - hit.X, y = e.clientY - b.top - hit.Y, r = Math.hypot(x, y), R = hit.R; if (r > R || r < R * .2) return e.type === "pointerdown" ? -1 : sel.pinned;
			let a = Math.atan2(y, x) * 180 / Math.PI + 90; if (a > 200) a -= 360; const p = a / DEG, st = R * .61 / N; let best = -1, bd = 1e9;
			E.forEach((q, k) => { const d = at(q, t) - q.r[0], over = Math.max(0, p - Math.max(0, d), Math.min(0, d) - p), g = Math.hypot(r - R * .24 - (k + .5) * st, over * DEG * Math.PI / 180 * r); if (g < bd) { bd = g; best = k; } });
			return bd < 16 ? best : e.type === "pointerdown" ? -1 : sel.pinned;
		},
		step: (i, d) => i < 0 ? (d > 0 ? N - 1 : 0) : (i - d + PICK.length) % PICK.length                                                         // from the ring that turned furthest, inwards
	});
	cv.addEventListener("keydown", e => { if (z != null && (e.key === "Escape" || e.key === "Home")) energy27(false); });
	find.innerHTML = `<option value="">Find your economy</option>` + PICK.map((e, i) => [e, i]).sort((a, b) => a[0].name.localeCompare(b[0].name, "en")).map(([e, i]) => `<option value="${i}">${e.name}${e.name === "Algiers" ? " (Algeria)" : e.name === "Lima" ? " (Peru)" : ""}</option>`).join("");
	find.addEventListener("change", () => sel.pin(find.value === "" ? -1 : +find.value));
	month.addEventListener("input", () => { if (z != null) energy27(false); stop(+month.value); say(); });
	play.addEventListener("click", () => { if (z != null) energy27(false); playing ? stop(9) : run(); });
	nrg.addEventListener("click", () => energy27(z == null));

	// ---------- the shared image: the finished year ----------
	const SAY = "Inflation rose in 43 of 53 economies from January to October 2026, and oil went from $67 to $124 a barrel";
	const the = e => (/^(Philippines|United|Netherlands)/.test(e.name) ? "the " : "") + e.name;
	const EUSAY = "Take energy out, and inflation fell in 16 of the EU’s 27 countries from January to October 2026";
	const sayFor = i => { if (i == null || PICK[i].r[0] == null) return SAY; const e = PICK[i], l = Math.min(9, lastOf(e)), q = e.in53 ? 9 : lastOf(e), a = one(e.r[0]), b = one(e.r[q]); return a === b ? `Inflation in ${the(e)} was ${b}% in January 2026 and in ${[...MON, "November"][q]}` : `Inflation in ${the(e)} went from ${a}% in January 2026 to ${b}% in ${[...MON, "November"][q]}`; };
	function drawExport(c, x, y, w, h, s) {
		const wide = w > h * 1.2, eu = z == null ? null : 1, i = pick, tw = wide ? w * .42 : w, f = 50 * s; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; c.font = `500 ${f}px ${C.sans}`;
		const T = CD.balance(c, eu ? EUSAY : sayFor(i), tw); T.forEach((l, k) => c.fillText(l, x, y + f * .8 + k * f * 1.1)); let ty = y + T.length * f * 1.1 + 2 * s;
		c.font = `400 ${25 * s}px ${C.sans}`; c.fillStyle = C.ink2; const n = CD.balance(c, `One ring is one ${eu ? "country" : "economy"}. It turns by the points its inflation rate has gained (red) or lost (blue) from January to October. From 1 March, war largely closed the Strait of Hormuz. Sources: ` + (eu ? "Eurostat, EIA" : "BIS, EIA"), tw); n.forEach((l, k) => c.fillText(l, x, ty + (28 + k * 32) * s)); ty += (28 + n.length * 32) * s;
		if (wide) { const R = Math.min(h / 2, (w - tw - 90 * s) / 2); dial(c, x + w - R - 30 * s, y + h / 2, R, 9, i, { eu, fs: 23 * s, names: NAMES, scale: true }); const sh = y + h - ty - 20 * s; if (sh > 170 * s) strip(c, x, ty + 20 * s, tw, sh, 9, i, 21 * s, eu); }
		else { const sh = 330 * s, H = y + h - ty - sh - 40 * s, R = Math.min(H / 2 - 14 * s, w / 2 - 56 * s); dial(c, x + w / 2, ty + H / 2 + 16 * s, R, 9, i, { eu, fs: 26 * s, names: NAMES, scale: true }); strip(c, x, y + h - sh, w, sh, 9, i, 25 * s, eu); }
	}
	CD.exporter = { draw: drawExport, readout() { if (z != null) return ["16 of the EU’s 27", "had lower inflation in October than in January 2026, once energy is taken out"]; if (pick == null) return ["43 of 53", "economies had higher inflation in October 2026 than in January"]; const e = PICK[pick]; return [e.name, sayFor(pick)]; } };

	new ResizeObserver(draw).observe(stage); new ResizeObserver(draw).observe(document.querySelector(".cd-text"));
	addEventListener("cd-theme", draw); stage.addEventListener("cd:chart", draw);
	Promise.all([`400 16px ${C.sans}`, `500 16px ${C.sans}`, `600 16px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(() => { if (CD.state.get("view") === "without-energy") energy27(true, true); else if (from >= 0) { pick = from; stop(9); } else if (still) stop(9); else run(); say(); });
})();
