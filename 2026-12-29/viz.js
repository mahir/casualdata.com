// 2026-12-29: three places on the surface of the sea, a trawl net hanging under each. One krill is 1,000 t caught, so a net's
// depth is its catch. The months run and the krill swim in; each season leaves the line where its net ended. The one red thing is
// the Peninsula's catch beyond 155,000 t, its cap until 2024. A second row hangs all eight seasons of one place side by side.
(function () {
	const C = CD.colors, D = window.KRILL, G = window.KRILLGEO, S = D.seasons, N = S.length, LAST = N - 1;
	const cv = document.getElementById("cv"), stage = document.getElementById("stage"), ctx = cv.getContext("2d");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, END = 11.7;
	const P = () => C.dark
		? { top: "#1C4B5B", land: "#DCE5E0", coast: "#123642", deep: "#0E2C38", krill: "#CFE4E1", net: "#8DB5BE", old: "#54828E", hull: "#EDEBE6", cabin: "#A9C3C7", text: "#EDEBE6", soft: "#B4CBCF" }
		: { top: "#83B7C4", land: "#FBF8F1", coast: "#2F6575", deep: "#D6EAEC", krill: "#1A4F63", net: "#2F6575", old: "#568B99", hull: "#121212", cabin: "#FFFFFF", text: "#121212", soft: "#33535D" };
	const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), t3 = n => n.toLocaleString("en-US"), sum = a => a.reduce((p, q) => p + q, 0);
	const CAP = D.areas.map(a => a.cap / D.unit), SHORT = D.months.map(m => m.slice(0, 3));
	const count = S.map(s => s.marks.map(sum));
	// how many marks are in by month m (0 = 1 December), and when each mark came
	const cum = S.map(s => s.marks.map(r => { const o = [0]; r.forEach(v => o.push(o[o.length - 1] + v)); return o; }));
	const upTo = (o, m) => { m = clamp(m, 0, 11); const i = Math.min(10, Math.floor(m)); return o[i] + (o[i + 1] - o[i]) * (m - i); };
	const when = S.map(s => s.marks.map(r => r.flatMap((v, j) => [...Array(v).keys()].map(k => j + (k + 0.5) / v))));

	// a krill facing right, 20 units long
	const BODY = new Path2D("M9.5-1.6Q3.5-5.4-3.6-3.1Q-8-1.2-9.4 3.2L-11.6 5.2L-7.2 4.9Q-5 1.5-1 1.7Q6 2.5 9.5-1.6Z"), LEGS = new Path2D("M5.6 1L4 5M3.4 1.5L1.6 5.4M1.2 1.7L-.6 5.3M-1.4 1.6L-3 4.8M8.6-2.4Q12-4.6 10.4-7.6");
	function krill(c, x, y, L, a, flip) { c.save(); c.translate(x, y); c.rotate(a); c.scale(flip * L / 20, L / 20); c.fill(BODY); if (L > 6.5) c.stroke(LEGS); c.restore(); }

	// where 380 krill lie in a net w wide with u px of depth for each: filled from the mouth down, always to a sagging line
	const packs = new Map();
	function pack(w, u) {
		const key = w.toFixed(1) + "/" + u.toFixed(3); if (packs.has(key)) return packs.get(key);
		const cols = Math.max(4, Math.round(Math.sqrt(w / u / 0.94))), px = w / cols, py = u * cols, k = w * 0.2, g = rng(29), at = [];
		for (let r = 0; r * py < u * 420 + k; r++) for (let q = 0; q < cols; q++) {
			const x = (q + (r % 2 ? 0.72 : 0.28)) * px - w / 2, key = (r + 0.5) * py + (g() - 0.5) * py * 0.5, y = key - k * (2 * x / w) ** 2;
			if (y < py * 0.35) continue;
			at.push({ x: x + (g() - 0.5) * px * 0.3, y, key, a: -Math.atan(4 * k * 2 * x / w / w) * 0.8 + (g() - 0.5) * 0.7, flip: g() < 0.5 ? -1 : 1, d: g() - 0.5 });
		}
		at.sort((p, q) => p.key - q.key);
		const K = n => { if (n <= 0) return 0; const i = Math.min(at.length - 2, Math.floor(n)); const f = n - i, a = i ? at[i - 1].key : 0, b = at[i].key; return a + (b - a) * f + py * 0.62; };
		// a smooth depth: the sagging line under n krill
		const depth = n => n > 24 ? n * u + k / 3 + py * 0.15 : K(n);
		const o = { at, depth, k, L: Math.min(px * 1.2, py * 1.45), w }; if (packs.size > 24) packs.clear(); packs.set(key, o); return o;
	}
	function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
	const sagTo = (c, cx, hw, y, k) => c.quadraticCurveTo(cx, y + k, cx + hw, y - k);         // from the left end, through y in the middle
	const sag = (c, cx, hw, y, k) => { c.beginPath(); c.moveTo(cx - hw, y - k); sagTo(c, cx, hw, y, k); };

	function boat(c, x, y, s, p) {
		c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = p.hull;
		c.beginPath(); c.moveTo(-25, -9); c.lineTo(12, -9); c.lineTo(27, -14); c.quadraticCurveTo(24, -3, 18, 2); c.lineTo(-22, 2); c.closePath(); c.fill();
		c.fillRect(-22, -23, 2.4, 15); c.fillRect(-14, -23, 2.4, 15); c.fillRect(-23, -24, 12.5, 2.4);                    // the gantry at the stern
		c.fillStyle = p.cabin; c.strokeStyle = p.hull; c.lineWidth = 1.8; c.beginPath(); c.rect(0, -20, 14, 11); c.rect(3, -27, 9, 7); c.fill(); c.stroke();
		c.fillStyle = p.hull; c.fillRect(6.8, -36, 1.6, 9); for (const q of [2.6, 6.6, 10.2]) c.fillRect(q, -16.6, 2, 2.6);
		c.restore();
	}

	// one place: net, krill, the lines of earlier seasons and the cap. m = month, q = arrivals still swimming
	function net(c, L, i, si, m, focus) {
		const p = P(), s = L.s, cx = L.cx[i], w = L.w, hw = w / 2 + 3.5 * s, y0 = L.y0, k = L.pk.k, o = cum[si][i], n = upTo(o, m - 0.15), full = count[si][i], done = m >= END - 0.01;
		const Y = v => y0 + L.pk.depth(v), end = Y(Math.max(n, 0));
		// earlier seasons, where they reach below this one: an empty net as deep as the deepest, and the line where each one ended
		let before = S.slice(0, si).map((_, j) => count[j][i]).filter(v => v > n + 3 && (!done || v > full + 12));
		if (done && i && before.length && (CAP[i] - Math.max(...before)) * L.u < L.fs * 2.65 + k * 0.7) before = [];      // no room to name it above the cap: leave it out
		if (before.length) {
			const deep = Math.max(...before); c.strokeStyle = p.old; c.lineWidth = 1.2 * s;
			c.beginPath(); c.moveTo(cx - hw, y0); c.lineTo(cx - hw, Y(deep) - k); c.moveTo(cx + hw, y0); c.lineTo(cx + hw, Y(deep) - k); c.stroke();
			const lines = i === 2 && !L.lines && done ? [deep] : before; for (const v of lines) { sag(c, cx, hw, Y(v), k); c.stroke(); }
		}
		// the ropes, the mouth, and sides that swell between the hoops at the end of each month
		c.strokeStyle = p.net; c.lineWidth = 1.5 * s; c.lineJoin = "round";
		c.beginPath(); c.moveTo(L.bx[i] - 21 * L.bs, L.water - 6 * s); c.lineTo(cx - hw, y0); c.moveTo(L.bx[i] - 14 * L.bs, L.water - 6 * s); c.lineTo(cx + hw, y0); c.moveTo(cx - hw, y0); c.lineTo(cx + hw, y0); c.stroke();
		const hoops = []; o.forEach((v, j) => { if (j && v > o[j - 1] && j <= m) hoops.push({ j: j - 1, v, from: o[j - 1] }); });
		if (n > 0.5) {
			const stops = [y0, ...hoops.filter(h => h.v < n - 4).map(h => Y(h.v) - k), Math.max(y0 + 2 * s, end - k)];
			for (const d of [-1, 1]) { c.beginPath(); c.moveTo(cx + d * hw, y0); for (let j = 1; j < stops.length; j++) { const h = Math.max(0, stops[j] - stops[j - 1]); c.quadraticCurveTo(cx + d * (hw + Math.min(5 * s, h * 0.11)), (stops[j] + stops[j - 1]) / 2, cx + d * hw, stops[j]); } c.stroke(); }
			sag(c, cx, hw, Math.max(end, y0 + k), k); c.lineWidth = 2.2 * s; c.stroke();
			c.lineWidth = 1 * s; for (const h of hoops) if (h.v < n - 4) { sag(c, cx, hw, Y(h.v), k); c.stroke(); }
		}
		// the krill
		c.lineWidth = 1.15; c.lineCap = "round";
		const T = when[si][i], len = L.pk.L;
		for (const red of [false, true]) { c.fillStyle = c.strokeStyle = red ? C.red : p.krill;
			for (let j = red ? 155 : 0; j < (red || i ? T.length : Math.min(155, T.length)); j++) {
				if (red && i) break; const f = clamp((m - T[j]) / 0.55, 0, 1); if (!f) break;
				const h = L.pk.at[j], e = done ? 0 : (1 - f) ** 2;
				if (e) c.globalAlpha = 1 - e; krill(c, cx + h.x + e * h.d * 190 * s, y0 + h.y + e * 110 * s, len, h.a - e * h.flip * 0.9, h.flip); c.globalAlpha = 1;
			} }
		// the cap
		const cy = Y(CAP[i]), live = si < LAST; c.strokeStyle = p.text; c.lineWidth = 2 * s; if (!live) c.setLineDash([5 * s, 4 * s]);
		sag(c, cx, hw + 6 * s, cy, k * 1.05); c.stroke(); c.setLineDash([]);
		c.fillStyle = p.text; c.font = `400 ${L.fs * 0.92}px ${C.mono}`;
		if (i === 0) { c.textAlign = "left"; const x = cx + hw + 9 * s; c.fillText(live ? "cap" : "old cap", x, cy - k + 2 * s); c.fillText(L.roomy ? "155,000 t" : "155,000", x, cy - k + 2 * s + L.fs * 1.2); }
		else if (L.roomy || (i === 2 && (CAP[2] - 157) * L.u > L.fs * 4.3 + k * 0.55)) { c.textAlign = "center"; const two = L.roomy || (CAP[2] - 157) * L.u > L.fs * 5.6 + k * 0.55, by = cy + (L.roomy ? L.fs * 1.35 : -k * 0.55 - 5 * s - (two ? L.fs * 1.1 : 0));
			c.fillText(live ? "cap" : "old cap", cx, by); if (two) c.fillText(t3(D.areas[i].cap) + (L.roomy ? " t" : ""), cx, by + L.fs * 1.15); }
		// the months, beside the first net (beside all where there is room)
		if ((i === 0 && !L.tile) || L.allMonths) { c.fillStyle = p.soft; c.textAlign = "right"; let was = -99; for (const h of hoops) { const ly = Y((h.v + h.from) / 2) - k + L.fs * 0.3; if ((h.v - h.from) * L.u > L.fs * 0.8 && ly - was > L.fs * 1.02) { c.fillText(SHORT[h.j], cx - hw - 11 * s, ly); was = ly; } } }
		// the deepest earlier net says whose it is
		if (before.length && done && i) { const deep = Math.max(...before), j = count.findIndex(r => r[i] === deep); c.fillStyle = p.text; c.textAlign = "center"; c.font = `400 ${L.fs * 0.92}px ${C.mono}`;
			c.fillText(`${S[j].season}:`, cx, Y(deep) + L.fs * 1.3); c.fillText(`${t3(S[j].printed[i])} t`, cx, Y(deep) + L.fs * 2.45);
			// and the widest gap between the lines says what they are
			const v = [full, ...before].sort((p, q) => p - q), g = v.slice(1).map((q, z) => [q - v[z], (q + v[z]) / 2]).sort((p, q) => q[0] - p[0])[0];
			if (before.length > 1 && g[0] * L.u > L.fs * 2.5) { const y = Y(g[1]) + L.fs * 0.05; if (g[0] * L.u < L.fs * 4) { c.fillStyle = p.deep; c.fillRect(cx - c.measureText("earlier").width / 2 - 3 * s, y - L.fs * 1.05, c.measureText("earlier").width + 6 * s, L.fs * 2.25); } c.fillStyle = p.soft; c.fillText("earlier", cx, y - L.fs * 0.15); c.fillText("seasons", cx, y + L.fs * 0.95); } }
		if (focus === i) { c.fillStyle = p.text; c.fillRect(cx - hw, y0 - 5 * s, 2 * hw, 3.5 * s); }
		// name and tonnes over the boat
		const now = done ? S[si].printed[i] : Math.min(S[si].printed[i], Math.round(sum(S[si].months[i].slice(0, Math.floor(clamp(m, 0, 11)))) + (S[si].months[i][Math.floor(clamp(m, 0, 11))] || 0) * (clamp(m, 0, 11) % 1)));
		c.fillStyle = p.text; c.textAlign = "center"; c.font = `500 ${L.fs * 1.06}px ${C.sans}`; c.fillText(D.areas[i].name, L.tx[i], L.y + L.lab + L.fs * 1.1);
		c.font = `600 ${L.fs * 1.5}px ${C.sans}`; c.fillText(t3(now) + " t", L.tx[i], L.y + L.lab + L.fs * 2.65);
	}

	// the surface: each place's own coast, laid flat. Where there is room it is one map; on a phone the sea between the places is shortened
	function surface(c, L) {
		const p = P(); c.fillStyle = p.top; c.fillRect(L.x, L.y, L.W, L.water - L.y); c.fillStyle = p.deep; c.fillRect(L.x, L.water, L.W, L.bottom - L.water);
		c.fillStyle = p.land;
		G.places.forEach((pl, i) => { const lo = i ? (pl[0] + G.places[i - 1][0]) / 2 : -400, hi = i < 2 ? (pl[0] + G.places[i + 1][0]) / 2 : 400;
			for (const r of G.land) { const x0 = r[0][0]; if ((x0 < lo || x0 >= hi) || r[0][1] < -52) continue;
				c.save(); c.beginPath(); c.rect(L.x, L.y + L.lab + L.fs * 2.9, L.W, L.water - L.y - L.lab - L.fs * 2.9); c.clip(); c.beginPath();
				r.forEach((q, j) => c[j ? "lineTo" : "moveTo"](L.bx[i] + L.mdx[i] + (q[0] - pl[0]) * L.ms, L.my + (q[1] - pl[1]) * L.ms * 0.6)); c.closePath(); c.fill(); c.strokeStyle = p.coast; c.lineWidth = 0.9 * L.s; c.lineJoin = "round"; c.stroke(); c.restore(); } });
		for (let i = 0; i < 3; i++) boat(c, L.bx[i], L.water, L.bs, p);
	}

	// eight seasons of one place, side by side
	function row(c, x, y, w, h, s, a, si, shown, fs, mo = END) {
		const p = P(), cw = w / N, bw = Math.min(cw * 0.66, 46 * s), top = y + fs * 2.9, u = (h - fs * 2.9 - 5 * s) / 372;
		c.textAlign = "left"; c.fillStyle = p.text; c.font = `500 ${fs * 1.06}px ${C.sans}`; c.fillText(`${D.areas[a].name}, season by season`, x, y + fs * 0.95);
		const bar = (cx, from, to) => c.fillRect(cx - bw / 2, top + from * u, bw, (to - from) * u);
		S.forEach((_, j) => { const cx = x + (j + 0.5) * cw, on = j === si, n = on && mo < END ? upTo(cum[j][a], mo - 0.15) : count[j][a];
			c.textAlign = "center"; c.font = `400 ${fs * 0.92}px ${C.mono}`;
			if (on) { c.fillStyle = p.text; c.fillRect(cx - cw * 0.47, y + fs * 1.45, cw * 0.94, fs * 1.25); c.fillStyle = p.deep; } else c.fillStyle = p.text;
			c.fillText(S[j].season, cx, y + fs * 2.42);
			if (j > shown && !on) return;
			const red = !a && n > 155; c.fillStyle = p.krill;
			if (n) bar(cx, 0, red ? 155 : n); else if (count[j][a]) return; else { c.fillRect(cx - bw / 2, top, bw, 1.5 * s); c.fillText("0", cx, top + fs * 1.3); }
			if (red) { c.fillStyle = C.red; bar(cx, 155, n); }
		});
		c.strokeStyle = p.text; c.lineWidth = 1.5 * s; const cy = top + CAP[a] * u; c.beginPath(); c.moveTo(x, cy); c.lineTo(x + cw * 7, cy); c.stroke(); c.setLineDash([4 * s, 3 * s]); c.beginPath(); c.moveTo(x + cw * 7, cy); c.lineTo(x + w, cy); c.stroke(); c.setLineDash([]);
		return { x, y, w, h, cw };
	}

	// one number and one plain sentence
	const lastMonth = r => D.months[r.reduce((p, v, j) => v > 0 ? j : p, -1)], firstMonth = r => D.months[r.findIndex(v => v > 0)];
	function info(si, a) {
		const q = S[si], y = q.season, m = q.months;
		if (y === 2025) return [[`${t3(q.total)} t in all`, "Countries did not agree to renew the caps. The total limit stayed."],
			[`${t3(m[0][7])} t in July alone`, "The industry’s reasons: no cap, more capacity, winter fishing."],
			[`${t3(q.printed[1])} t`, "The most here since 2000, but under the old cap."],
			[`${t3(q.printed[2])} t`, "One vessel fished here. In 2024, eight did."]][a + 1];
		return [[`${t3(q.total)} t in all`, `At the Peninsula, nothing was caught after ${lastMonth(m[0])}.`],
			[`${t3(q.printed[0])} t`, `The last catch came in ${lastMonth(m[0])}.`],
			[`${t3(q.printed[1])} t`, `The biggest month was ${D.months[m[1].indexOf(Math.max(...m[1]))]}. The cap was 279,000 t.`],
			q.printed[2] ? [`${t3(q.printed[2])} t`, `Caught from ${firstMonth(m[2])} to ${lastMonth(m[2])}.`] : ["0 t", "No krill was caught here this season."]][a + 1];
	}
	function reading(c, x, y, w, si, a, fs, s) {
		if (m < 11) return;                                              // the season says its number when it is over
		const p = P(), [v, line] = info(si, a); c.textAlign = "left"; c.fillStyle = p.text; c.font = `600 ${fs * 1.35}px ${C.sans}`; c.fillText(`${S[si].season}: ${v}`, x, y + fs * 1.1);
		c.font = `400 ${fs * 1.12}px ${C.sans}`; CD.balance(c, line, w).forEach((l, j) => c.fillText(l, x, y + fs * (2.6 + j * 1.36)));
	}

	// the scene in a box: surface, three nets, the year in the empty water under South Georgia
	function layout(x, y, W, H, s, o) {
		const L = { x, y, W, s, bottom: y + H, fs: o.fs * s, ...o }; L.fs = o.fs * s;
		L.water = y + o.surface * s; L.y0 = L.water + o.rope * s; L.u = (y + H - o.pad * s - L.y0 - L.w * 0.09) / 362; L.pk = pack(L.w, L.u); L.lines = 49 * L.u > L.fs * 2.5; return L;      // lines: room to say what the earlier seasons' lines are
	}
	function scene(c, L, si, m, a) {
		c.save(); c.beginPath(); c.rect(L.x, L.y, L.W, L.bottom - L.y); c.clip(); c.textBaseline = "alphabetic"; surface(c, L); for (let i = 0; i < 3; i++) net(c, L, i, si, m, a);
		// the season, in the open water under the caps, away from any one net
		if (m < 11 || !L.quiet) { const p = P(), x = (L.cx[1] + L.cx[2]) / 2, top = L.y0 + L.pk.depth(279) + (L.roomy ? L.fs * 3 : 5 * L.s), mo = m < 11 ? L.fs * 1.4 : 0, fs = Math.min(64 * L.s, (L.bottom - top - mo) * 0.86), y = (top + L.bottom - mo) / 2 + fs * 0.35;
			c.textAlign = "center"; c.fillStyle = p.text; c.font = `600 ${fs}px ${C.sans}`; c.fillText(S[si].season, x, y);
			if (mo) { c.font = `400 ${L.fs * 1.05}px ${C.mono}`; c.fillText(D.months[Math.floor(clamp(m, 0, 10))], x, y + L.fs * 1.35); } }
		c.restore();
	}

	let si = still ? LAST : 0, area = -1, m = still ? END : 0, shown = still ? LAST : -1, hit = null;
	function drawStage() {
		const r = stage.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(3, devicePixelRatio || 1); if (!W || !H) return;
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.textBaseline = "alphabetic";
		const box = CD.headBox(stage), a = Math.max(0, area), p = P(); let L, R;
		if (box) {
			const x = Math.round(box.x + box.w + 44), w = W - x, ms = Math.min(3.1, w / 330), mid = x + w * 0.5, at = G.places.map(q => mid + (q[0] + 2) * ms), nw = Math.min(118, w * 0.145);
			L = layout(x, 0, w, H, 1, { fs: H > 700 ? 14 : 13, lab: 10, surface: clamp(H * 0.23, 132, 190), rope: clamp(H * 0.045, 24, 38), pad: 16, w: nw, cx: at, bx: at, tx: at, mdx: [-36, -36, -36], ms, my: clamp(H * 0.23, 132, 190) * 0.60, bs: 1.1, roomy: true, allMonths: ms > 2.3 });
			const ry = box.y + box.h + 30, rh = clamp(H - ry - 116, 100, 360); 
			scene(ctx, L, si, m, area); R = row(ctx, box.x, ry, box.w, rh, 1, a, si, shown, 13, m); if (H - ry - rh > 90) reading(ctx, box.x, ry + rh + 16, box.w, si, area, 14, 1);
		} else {
			const wide = W > 620 && H > 700, short = H < 490,                 // short: the home page's picture, the scene alone
				 k = wide ? 1.3 : 1, rh = short ? -6 : wide ? 190 : clamp(H * 0.215, 100, 130), m0 = 20, sw = wide ? Math.min(150, W * 0.18) : W * 0.172, cx = wide ? [W * 0.2, W * 0.53, W * 0.83] : [W * 0.225, W * 0.588, W * 0.866];
			ctx.fillStyle = p.deep; ctx.fillRect(0, 0, W, H);
			L = layout(0, 0, W, H - rh - 10, 1, { lab: wide ? 10 : 5, fs: 12.5 * k, surface: wide ? 176 : short ? H * 0.29 : 104, rope: wide ? 34 : short ? 14 : 20, pad: 4, w: sw, cx, bx: cx, tx: [Math.max(cx[0], 68 * k), cx[1], Math.min(cx[2], W - 46 * k)], mdx: wide ? [-30, -30, -30] : [-14, -26, -36], ms: wide ? 3 : short ? 2.1 : 1.9, my: wide ? 104 : short ? H * 0.18 : 62, bs: wide ? 1.2 : 0.72, quiet: !short, tile: short, roomy: wide });
			scene(ctx, L, si, m, area); const x = cx[0] + sw / 2 + 18 * k; if (short) { hit = { L, R: { x: -99, y: -99, w: 0, h: 0, cw: 1 } }; return; }
			reading(ctx, x, L.y0 + L.u * 279 + (wide ? 74 : L.pk.k + 8), W - x - 12, si, area, 12.5 * k, 1);
			R = row(ctx, m0, H - rh, W - 2 * m0, rh - 8, 1, a, si, shown, 12.5 * k, m);
		}
		hit = { L, R };
	}

	const SAY = "The krill catch off the Antarctic Peninsula more than doubled in 2025, the first season after its cap ended";
	const sayFor = (j, a) => { const i = Math.max(0, a), q = S[j]; return j === LAST && a < 1 ? SAY : i === 0 ? `Off the Antarctic Peninsula, the ${q.season} krill catch was ${t3(q.printed[0])} tonnes. The cap was 155,000` : `The ${q.season} krill catch at ${i === 2 ? "South Georgia" : "the South Orkneys"} was ${t3(q.printed[i])} tonnes`; };
	function drawExport(c, x, y, w, h, s) {
		const j = opening ? LAST : si, a = opening ? -1 : area, i = Math.max(0, a), wide = w > h * 1.2, tw = wide ? w * 0.34 : w, fs = (wide ? 50 : 50) * s, p = P();
		c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; c.font = `500 ${fs}px ${C.sans}`;
		const T = CD.balance(c, sayFor(j, a), tw); T.forEach((l, q) => c.fillText(l, x, y + fs * 0.8 + q * fs * 1.1)); let ty = y + T.length * fs * 1.1 + 4 * s;
		c.font = `400 ${25 * s}px ${C.sans}`; c.fillStyle = C.ink2; const NT = CD.balance(c, "One krill is 1,000 tonnes caught. The total limit for all areas did not change. Source: CCAMLR", tw); NT.forEach((l, q) => c.fillText(l, x, ty + (28 + q * 32) * s)); ty += (28 + NT.length * 32) * s;
		const put = (X, Y, W, H, rh) => { const k = W / 390, u = wide ? 1 : 1;
			const cx = [X + W * 0.225, X + W * 0.588, X + W * 0.866], L = layout(X, Y, W, H, k, { lab: 6, fs: 12 * u, surface: 104, rope: 20, pad: 8, w: W * 0.172, cx, bx: cx, tx: [X + W * 0.19, cx[1], X + W * 0.855], mdx: [-14 * k, -26 * k, -36 * k], ms: 1.9 * k, my: Y + 62 * k, bs: 0.72 * k, roomy: false });
			scene(c, L, j, END, -1); };
		if (wide) { const X = x + tw + 46 * s; put(X, y, w - tw - 46 * s, h); const rh = Math.min(480 * s, y + h - ty - 34 * s); if (rh > 130 * s) { c.save(); row(c, x, y + h - rh, tw, rh, 1.8 * s, i, j, LAST, 23 * s); c.restore(); } }
		else { const rh = 200 * s, H = y + h - ty - rh - 26 * s; put(x, ty, w, H); row(c, x, y + h - rh, w, rh, 2 * s, i, j, LAST, 25 * s); }
	}

	// ---------- the months run ----------
	let raf = 0, t0 = 0, dur = 0, queue = [], opening = false;          // while the opening runs, a shared image is still the finished 2025
	function tick(now) {
		const f = clamp((now - t0) / dur, 0, 1); m = f * END; if (f > 0.75 || shown >= si) shown = Math.max(shown, si); drawStage();
		if (f < 1) raf = requestAnimationFrame(tick); else { raf = 0; m = END; if (queue.length) { const [n, d] = queue.shift(); run(n, d); } else { opening = false; drawStage(); } }
	}
	function run(n, d) { cancelAnimationFrame(raf); si = n; dur = d; m = 0; t0 = performance.now(); raf = requestAnimationFrame(tick); }
	function rest(n) { cancelAnimationFrame(raf); raf = 0; queue = []; si = n; m = END; shown = LAST; drawStage(); }

	const KEYS = D.areas.map(a => a.key), enc = i => S[i >> 2].season + (i & 3 ? "-" + KEYS[(i & 3) - 1] : "");
	const all = [...Array(N * 4).keys()], first = all.findIndex(i => enc(i) === CD.state.get("season"));
	const say = () => { const j = opening ? LAST : si, [v, l] = info(j, area); CD.announce(`${S[j].season}${area < 0 ? "" : ", " + D.areas[area].name}: ${v}. ${l}`); };
	const sel = CD.selection({ initial: first, key: "season", encode: enc, onChange(i) {
		const n = i < 0 ? LAST : i >> 2, was = si; area = i < 0 ? -1 : (i & 3) - 1; shown = LAST; const busy = opening; opening = false; queue = [];
		if (n === was && !busy) { if (!raf) drawStage(); } else { const e = window.event; if (still || (e && e.pointerType === "mouse" && e.type !== "pointerdown")) rest(n); else run(n, n === LAST ? 2600 : 1500); }      // a passing mouse shows the season at once; a click, tap or key plays it
		say();
	} });
	CD.bindSelection(cv, sel, {
		at(e) {
			if (opening && e.pointerType === "mouse" && e.type === "pointermove" && !e.buttons) return sel.pinned;             // a resting mouse does not cut the opening short
			const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (!hit) return -1; const { L, R } = hit;
			if (x > R.x - 8 && x < R.x + R.w + 8 && y > R.y + 8 && y < R.y + R.h + 12) return clamp(Math.floor((x - R.x) / R.cw), 0, LAST) * 4 + area + 1;
			const i = L.cx.reduce((b, q, j) => Math.abs(q - x) < Math.abs(L.cx[b] - x) ? j : b, 0);
			if (y < L.bottom && Math.abs(L.cx[i] - x) < L.w * 0.8) return si * 4 + i + 1;
			return e.type === "pointerdown" ? -1 : sel.pinned;
		},
		step: (i, d) => ((i < 0 ? LAST : i >> 2) + d + N) % N * 4 + (i < 0 ? 0 : i & 3)
	});
	// a click on the season the mouse is already showing plays it
	cv.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && !still && !raf && hit && sel.pinned >= 0 && e.clientY - cv.getBoundingClientRect().top > hit.R.y && e.clientX - cv.getBoundingClientRect().left < hit.R.x + hit.R.w) run(si, si === LAST ? 2600 : 1500); });
	CD.exporter = { draw: drawExport, readout() { const j = opening ? LAST : si, [v, l] = info(j, opening ? -1 : area); return [`${S[j].season}: ${v}`, l]; } };

	new ResizeObserver(drawStage).observe(stage);
	addEventListener("cd-theme", drawStage); stage.addEventListener("cd:chart", drawStage);
	Promise.all([`400 16px ${C.sans}`, `500 16px ${C.sans}`, `600 16px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(() => {
		if (first >= 0) { area = (first & 3) - 1; rest(first >> 2); } else if (still) rest(LAST);
		else { opening = true; queue = [1, 2, 3, 4, 5, 6].map(n => [n, 900]).concat([[LAST, 4200]]); run(0, 1500); }
		say();
	});
})();
