// 2027-01-02: the Earth as the Sun sees it. The globe is cut into 2,592 blocks, 5 degrees a side; a block stands as far above or below
// January's surface as its place has warmed or cooled since January (average of 1961 to 1990). The year line under it is the whole planet's
// temperature (ERA5) and is the handle: drag it and the Earth changes, tips towards us and moves 3.4% away.
(function () {
	const C = CD.colors, D = window.SUN, N = D.normals, PL = D.planet, O = D.sun.orbit, $ = id => document.getElementById(id), rad = Math.PI / 180;
	const stage = $("stage"), cv = $("cv"), ctx = cv.getContext("2d"), panel = $("panel"), read = $("read"), find = $("find");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, q) => a + (b - a) * q, ease = q => q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
	const JAN = 1, JUL = 185, LON = D.sun.lonUnderSunAtClosest, UP = .78 / 61.3;        // day of the year (0 = 1 January); the longitude facing us; radius gained a degree C
	const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), P = () => C.dark
		? { sea: hex("#34505F"), land: hex("#8A836F"), hot: hex("#FF5A3D"), top: hex("#FFB199"), cold: hex("#6DB4F0"), edge: "#0C1016", band: "#5A6673", sun: "#FFC83D", dim: .56 }
		: { sea: hex("#B9CED3"), land: hex("#E9DDBD"), hot: hex("#E8341C"), top: hex("#9E1A0A"), cold: hex("#1B5FA6"), edge: "#FFFFFF", band: "#918C80", sun: "#F2A900", dim: .76 };
	const num = (v, n = 0) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(n), signed = v => (Math.round(v) > 0 ? "+" : "") + num(Math.round(v)).replace("−0", "0");

	// ---------- the blocks ----------
	const tem = (c, m) => N.tem[c * 12 + m] / 10, isLand = c => N.landShare[c] >= 50, cellAt = (la, lo) => clamp(Math.floor((la + 90) / 5), 0, 35) * 72 + (Math.floor((lo + 180) / 5) % 72 + 72) % 72, latOf = c => -87.5 + 5 * Math.floor(c / 72), lonOf = c => -177.5 + 5 * (c % 72);
	const START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365], MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const monthOf = d => { let m = 0; while (d >= START[m + 1] && m < 11) m++; return m; };
	// a month's average holds for its first ten days, then moves to the next month's
	const mixAt = d => { const m = monthOf(d), L = START[m + 1] - START[m], q = clamp((d - START[m] - 10) / (L - 10), 0, 1); return [m, (m + 1) % 12, ease(q)]; };
	const change = (c, M) => mix(tem(c, M[0]), tem(c, M[1]), M[2]) - tem(c, 0);
	// the real coast, cut into the blocks it crosses, so the map lies on top of them
	const PIECES = Array.from({ length: 2592 }, () => []);
	(function () {
		const cut = (p, ax, v, keep) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = keep * (a[ax] - v) >= 0, B = keep * (b[ax] - v) >= 0; if (A) o.push(a); if (A !== B) { const t = (v - a[ax]) / (b[ax] - a[ax]); o.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } } return o; };
		for (const r of D.coast) {
			const p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]);
			const la = p.map(q => q[1]), y0 = Math.floor((Math.min(...la) + 90) / 5), y1 = Math.min(35, Math.floor((Math.max(...la) + 90) / 5));
			for (let y = y0; y <= y1; y++) {
				const s = cut(cut(p, 1, -90 + 5 * y, 1), 1, -85 + 5 * y, -1); if (s.length < 3) continue;
				const lo = s.map(q => q[0]), x0 = Math.max(0, Math.floor((Math.min(...lo) + 180) / 5)), x1 = Math.min(71, Math.floor((Math.max(...lo) + 180) / 5));
				for (let x = x0; x <= x1; x++) { const t = cut(cut(s, 0, -180 + 5 * x, 1), 0, -175 + 5 * x, -1); if (t.length > 2) PIECES[y * 72 + x].push(t); }
			}
		}
	})();
	const rgb = (a, l) => `rgb(${a[0] * l | 0},${a[1] * l | 0},${a[2] * l | 0})`, mixc = (a, b, q) => [mix(a[0], b[0], q), mix(a[1], b[1], q), mix(a[2], b[2], q)];
	const tint = (p, base, d) => d >= 0 ? d > 36 ? mixc(p.hot, p.top, (d - 36) / 30) : mixc(base, p.hot, Math.pow(d / 36, .8)) : mixc(base, p.cold, Math.pow(clamp(-d / 26, 0, 1), .62));

	// one Earth. o = { day, lon, land, sea (0 to 1: how much of each may move), pin, s }. Returns the tops and walls, nearest last, for the pointer.
	function earth(c, cx, cy, R0, o) {
		const p = P(), M = mixAt(o.day), q = O[Math.round(clamp(o.day, 0, 364))], R = R0 * O[JAN][0] / q[0], sl = Math.sin(q[1] * rad), cl = Math.cos(q[1] * rad), tops = [], L = [];
		const at = (lo, la, r) => { const a = (lo - o.lon) * rad, b = la * rad, cb = Math.cos(b), sb = Math.sin(b), ca = Math.cos(a); return [cx + R * r * cb * Math.sin(a), cy - R * r * (cl * sb - sl * cb * ca), sl * sb + cl * cb * ca]; };
		for (let i = 0; i < 2592; i++) { const z = at(lonOf(i), latOf(i), 1)[2]; if (z > -.62) L.push([z, i]); }
		L.sort((a, b) => a[0] - b[0]); c.lineJoin = "round";
		const poly = (pts, f) => { c.fillStyle = c.strokeStyle = f; c.beginPath(); pts.forEach((a, i) => i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.closePath(); c.fill(); c.stroke(); };
		let pinned = null;
		for (const [z, i] of L) {
			const ld = isLand(i), d = change(i, M) * (ld ? o.land : o.sea), r = 1 + d * UP, la = latOf(i), lo = lonOf(i), sun = mix(p.dim, 1, Math.sqrt(clamp(z, 0, 1)));
			const K = [[lo - 2.5, la - 2.5], [lo + 2.5, la - 2.5], [lo + 2.5, la + 2.5], [lo - 2.5, la + 2.5]], T = K.map(a => at(a[0], a[1], r)), B = K.map(a => at(a[0], a[1], .62));
			if (z < -.05 && Math.hypot(T[0][0] - cx, T[0][1] - cy) < R * .9) continue;
			c.lineWidth = .6 * o.s;
			// walls that face us, down to the globe's inside; nearer blocks cover what should be hidden
			const wall = tint(p, ld ? p.land : p.sea, d);
			for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((T[f][0] - T[e][0]) * (B[e][1] - T[e][1]) - (T[f][1] - T[e][1]) * (B[e][0] - T[e][0]) > 0) { const Q = [T[e], T[f], B[f], B[e]]; poly(Q, rgb(wall, sun * (e % 2 ? .62 : .74))); if (z > -.1) tops.push([i, Q]); } }
			poly(T, rgb(tint(p, p.sea, d), sun)); const F = rgb(tint(p, p.land, d), sun);
			if (N.landShare[i] > 99) poly(T, F);
			else { c.fillStyle = F; for (const g of PIECES[i]) { c.beginPath(); g.forEach((a, k) => { const q = at(a[0], a[1], r); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.fill(); } }
			if (Math.abs(d) > 4) { c.strokeStyle = `rgba(${C.dark ? "0,0,0" : "60,10,0"},${clamp(Math.abs(d) / 60, 0, .32)})`; c.lineWidth = .5 * o.s; c.beginPath(); T.forEach((a, k) => k ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.closePath(); c.stroke(); }
			if (z > -.1) tops.push([i, T]); if (i === o.pin) pinned = T;
		}
		// January's outline
		c.strokeStyle = C.ink; c.lineWidth = 1.1 * o.s; c.setLineDash([1.5 * o.s, 4 * o.s]); c.lineCap = "round"; if (o.ghost === 0) { c.setLineDash([]); c.strokeStyle = C.ink2; } c.beginPath(); c.arc(cx, cy, R0, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.lineCap = "butt";
		if (pinned) { c.strokeStyle = C.paper; c.lineWidth = 5 * o.s; c.beginPath(); pinned.forEach((a, k) => k ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1])); c.closePath(); c.stroke(); c.strokeStyle = C.ink; c.lineWidth = 2.4 * o.s; c.stroke(); }
		return { tops, at: (la, lo) => { const i = cellAt(la, lo), d = change(i, M) * (isLand(i) ? o.land : o.sea); return at(lo, la, 1 + d * UP); }, pinned };
	}

	// ---------- the planet's year ----------
	const Y = Object.keys(PL.days), leap = y => +y % 4 === 0, val = (y, d) => PL.days[y][leap(y) && d > 58 ? d + 1 : d], LO = [], HI = [];
	for (let d = 0; d < 365; d++) { const a = Y.map(y => val(y, d)).filter(v => v != null); LO.push(Math.min(...a) / 100); HI.push(Math.max(...a) / 100); }
	const T26 = d => { const v = val("2026", Math.round(clamp(d, 0, 364))); return v == null ? null : v / 100; };
	const text = (c, s, x, y, f, w, col, al = "left", halo) => { c.font = `${w} ${f}px ${C.sans}`; c.textAlign = al; if (halo) { c.strokeStyle = C.paper; c.lineWidth = halo; c.lineJoin = "round"; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return c.measureText(s).width; };
	function year(c, x, y, w, h, o) {
		const p = P(), s = o.s, fs = o.fs, X = d => x + d / 364 * w, lo = 11, hi = 17.6, V = v => y + h - (v - lo) / (hi - lo) * h;
		c.fillStyle = p.band; c.beginPath(); for (let d = 0; d < 365; d++) c.lineTo(X(d), V(HI[d])); for (let d = 364; d >= 0; d--) c.lineTo(X(d), V(LO[d])); c.fill();
		c.strokeStyle = C.ink; c.lineWidth = 2 * s; c.lineJoin = "round"; c.beginPath(); for (let d = 0; d < 365; d++) { const v = T26(d); if (v != null) c.lineTo(X(d), V(v)); } c.stroke();
		return { X, V, x, y, w, h };
	}
	const api = { earth, year };

	// ---------- the drawing ----------
	const S = { day: still ? JUL : JAN, lon: LON, land: 1, sea: 1, pin: -1, mode: "all", name: "" };
	const dateOf = d => { d = Math.round(d); const m = monthOf(d); return `${d - START[m] + 1} ${MON[m]}`; };
	// the distance, true to scale: the Sun at its real size at the left, the Earth's place at the right
	function ruler(c, x, y, w, o) {
		const s = o.s, k = w / D.sun.farthest.millionKm, p = P(), q = O[Math.round(o.day)][0], sr = Math.max(1.6 * s, .696 * k);
		c.strokeStyle = C.ink2; c.lineWidth = s; c.beginPath(); c.moveTo(x + sr, y); c.lineTo(x + q * k, y); c.stroke();
		c.fillStyle = p.sun; c.beginPath(); c.arc(x + sr, y, sr, 0, 7); c.fill();
		for (const v of [D.sun.closest.millionKm, D.sun.farthest.millionKm]) { c.beginPath(); c.moveTo(x + v * k, y - 4 * s); c.lineTo(x + v * k, y + 4 * s); c.stroke(); }
		c.fillStyle = C.ink; c.beginPath(); c.arc(x + q * k, y, 3.4 * s, 0, 7); c.fill();
		text(c, "Sun", x, y + o.fs * 1.5, o.fs, 500, C.ink2); text(c, `${q.toFixed(1)} million km`, x + w, y + o.fs * 1.5, o.fs, 600, C.ink, "right");
	}
	// what each part of the Earth adds to the planet's change: width is its share of the surface, height its own change, so area is what it adds
	const box = $("parts"), SHORT = { northLand: "Northern land", northSea: "Northern sea", southSea: "Southern sea", southLand: "Southern land", antarctica: "Antarctica" };
	function parts(M, o) {
		const w = box.clientWidth, h = 190, y0 = 94, u = 76 / 23.5, p = P(); if (!w) return; let x = 0, t = "";
		for (const q of N.parts) {
			const land = !q.key.endsWith("Sea"), d = (mix(q.months[M[0]], q.months[M[1]], M[2]) - q.months[0]) * (land ? o.land : o.sea), bw = q.share / 100 * w, hh = Math.abs(d) * u, on = (land ? o.land : o.sea) > .5;
			const f = rgb(tint(p, land && d >= 0 ? p.land : p.sea, d), 1), cx = x + bw / 2, up = d >= 0;
			t += `<rect x="${x + .5}" y="${up ? y0 - hh : y0}" width="${Math.max(1, bw - 1)}" height="${Math.max(hh, .1)}" fill="${f}"/>`;
			if (bw > 50 && !on) {} else if (bw > 50) { const a = SHORT[q.key].split(" "); t += `<g opacity="${on ? 1 : .45}" text-anchor="${x ? "middle" : "start"}"><text x="${x ? cx : 0}" y="${up ? y0 + 16 : y0 - 22}">${a[0]}</text><text x="${x ? cx : 0}" y="${up ? y0 + 31 : y0 - 7}">${a[1]}</text>` + (Math.abs(d) > 1.5 ? `<text class="n" x="${x ? cx : bw / 2}" y="${up ? y0 - hh + (hh > 30 ? 19 : -6) : y0 + hh + 17}" text-anchor="middle"${hh > 30 ? ' fill="#fff"' : ""}>${signed(d)}°</text>` : "") + "</g>"; }
			else if (d < -2) { const nm = `${SHORT[q.key]} ${signed(d)}°`; t += `<text x="${q.key === "antarctica" ? x - 6 : x + bw - 7}" y="${q.key === "antarctica" ? y0 + hh : y0 + hh + 24}" text-anchor="end">${nm}</text>`; }
			x += bw;
		}
		box.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M0 ${y0}H${w}" stroke="currentColor"/>${t}</svg>`;
	}
	const tag = (c, g, la, lo, s1, dx, dy, o, al) => { const a = g.at(la, lo); if (a[2] < -.25) return; const fs = o.fs; if (al === "right" && o.min != null) { c.font = `600 ${fs}px ${C.sans}`; dx = Math.max(dx, o.min + c.measureText(s1).width + 4 - a[0]); } if (al === "left" && o.max != null) { c.font = `600 ${fs}px ${C.sans}`; dx = Math.min(dx, o.max - c.measureText(s1).width - 4 - a[0]); } c.strokeStyle = C.ink; c.lineWidth = o.s; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + dx, a[1] + dy); c.stroke(); text(c, s1, a[0] + dx + (al === "right" ? -4 : al === "center" ? 0 : 4) * o.s, a[1] + dy + (dy < -2 * fs ? -fs * .4 : fs * .35), fs, 600, C.ink, al, 4 * o.s); };
	let geo = null;

	function page(c, W, H, head) {
		const wide = !!head, tile = H < 500 && W < 740, s = 1, o = { ...S, s, fs: wide ? 15 : 13.5 };
		stage.classList.toggle("tile", tile); stage.classList.toggle("side", wide);
		if (tile) { pair(c, 0, 0, W, H, { s: 1, fs: W > 600 ? 17 : 15, tile: true }); return; }
		const gut = Math.max(20, document.querySelector('.cd-text').getBoundingClientRect().left - stage.getBoundingClientRect().left), x0 = wide ? head.x + head.w + 40 : gut, x1 = W - (wide ? 44 : gut), w = x1 - x0, yh = wide ? clamp(H * .15, 84, 130) : 92, yy = wide ? H - 52 - yh : 46 + Math.min(w * .775, 470), top = wide ? 54 : 46;
		const off = clamp(Math.abs(((S.lon - LON + 540) % 360 + 360) % 360 - 180) / 50, 0, 1), R = Math.min((yy - top - 30) / 2.45, w / (wide ? 2.5 : 2.62)) * mix(1, .86, off), cx = (x0 + x1) / 2, cy = top + (yy - 26 - top) * mix(.55, .605, off);
		ruler(c, x0, wide ? 26 : 14, w, { ...o, fs: wide ? 14 : 12.5 });
		o.min = x0; o.max = x1; const g = earth(c, cx, cy, R, o), M = mixAt(o.day), moved = (i) => change(i, M) * (isLand(i) ? o.land : o.sea);
		const sib = cellAt(67.5, 132.5), q = moved(sib);
		if (S.pin < 0 && Math.abs(S.lon - LON) < 12) {
			if (q > 12) tag(c, g, 67.5, 132.5, `${w < 500 ? "NE" : "Northeast"} Siberia ${signed(q)} °C`, -R * .52, -R * .1, o, "right");
			if (S.mode === "sea" && o.day > 120 && o.day < 260) tag(c, g, 77.5, 162.5, `Arctic Ocean ${signed(moved(cellAt(77.5, 162.5)))} °C`, -R * .6, -R * .24, o, "right");
			if (o.day > 150 && o.day < 235 && o.land > .9) tag(c, g, -25, 132.5, `Central Australia ${signed(moved(cellAt(-24, 132.5)))} °C`, R * .8, R * .34, o, "left");
		}
		if (o.day > 60 && o.day < 320) { const e = -R * .84; text(c, "January’s", cx + e, cy + R * .78, o.fs - 1, 500, C.ink2, "right", 4); text(c, "surface", cx + e, cy + R * .78 + o.fs * 1.15, o.fs - 1, 500, C.ink2, "right", 4); }
		parts(M, o);
		// the year
		const a = year(c, x0, yy, w, yh, o), d = o.day, v = T26(d), X = a.X(d), fs = o.fs;
		c.strokeStyle = C.ink2; c.lineWidth = 1; c.beginPath(); c.moveTo(X, a.V(v ?? 12.9)); c.lineTo(X, v == null ? yy + yh : a.V(T26(JAN))); c.stroke();
		// the rule, drawn: the warmest January day on record runs under every July day there has been
		const wj = PL.warmestJanuaryDay, yj = a.V(wj.t); c.strokeStyle = C.ink; c.lineWidth = 1.2; c.setLineDash([5, 3]); c.beginPath(); c.moveTo(a.X(+wj.date.slice(8) - 1), yj); c.lineTo(a.X(270), yj); c.stroke(); c.setLineDash([]);
		text(c, wide || w > 500 ? "Warmest January day. Every July day beat it" : "January’s warmest day", a.X(JUL) + 9, yj + (wide ? 18 : 15), wide ? 14 : 12.5, 500, C.ink, "left", 4);
		// how far the planet has warmed since 2 January
		const rise = v == null ? 0 : v - T26(JAN); if (rise > .8) { c.strokeStyle = C.red; c.lineWidth = 3; c.beginPath(); c.moveTo(X, a.V(v)); c.lineTo(X, a.V(T26(JAN))); c.moveTo(X - 5, a.V(T26(JAN))); c.lineTo(X + 5, a.V(T26(JAN))); c.stroke(); const lf = d > 250; text(c, `+${rise.toFixed(1)} °C since 2 Jan`, X + (lf ? -8 : 8), a.V(14.05), wide ? 17 : 15, 600, C.ink, lf ? "right" : "left", 4); }
		if (v != null) { c.fillStyle = C.paper; c.beginPath(); c.arc(X, a.V(v), 9, 0, 7); c.fill(); c.fillStyle = C.red; c.beginPath(); c.arc(X, a.V(v), 7, 0, 7); c.fill(); }
		const big = wide ? 28 : 23, tw = v == null ? 0 : text(c, `${v.toFixed(1)} °C`, x0, yy - 8, big, 600, C.ink, "left", 4) + 9;
		text(c, v == null ? `No figure yet for ${dateOf(d)} 2026` : `the whole planet on ${dateOf(d)} 2026`, x0 + tw, yy - 8, fs - .5, 500, C.ink, "left", 4);
		const by = yy + yh + fs * 1.35, f1 = wide ? fs - .5 : 12.5; text(c, "January", x0, by, f1, 500, C.ink); text(c, "July", a.X(196), by, f1, 500, C.ink, "center"); text(c, w > 760 ? "Line: 2026. Grey: every year since 1940" : "Grey: since 1940", x1, by, f1, 400, C.ink2, "right");
		// this year's two moments, in a line of their own: the temperatures above are last year's
		if (wide) text(c, w > 690 ? "This year, 2027: closest on 2 January at 9:33 p.m. in New York, farthest on 5 July" : "In 2027: closest 2 January, 9:33 p.m. in New York, farthest 5 July", x0, by + fs * 1.45, f1, 600, C.ink);
		else { text(c, "Closest in 2027: 2 January, 9:33 p.m. in New York", x0, by + fs * 1.6, f1, 600, C.ink); text(c, "Farthest in 2027: 5 July", x0, by + fs * 2.8, f1, 600, C.ink); }
		geo = { g, a, cx, cy, R, yy: yy - 6 };
	}
	// two Earths side by side, for the shared images and the home grid
	function pair(c, x, y, w, h, o) {
		const s = o.s, fs = o.fs, tall = h > w * .85, lh = fs * 1.25;
		const one = (cx, cy, R, day, big, l2, al, lx, ly) => { const g = earth(c, cx, cy, R, { day, lon: LON, land: 1, sea: 1, pin: -1, s, ghost: day === JAN ? 0 : 1 }); text(c, big, lx, ly, fs * 1.3, 600, day === JAN ? C.ink : C.ink, al); text(c, l2, lx, ly + lh, fs, 400, C.ink2, al); return g; };
		const t = [PL.jan2026, PL.jul2026];
		if (tall) {
			// on the diagonal, as large as the two can be without touching
			let R = w / 2.6, dx, dy; for (; R > 20; R -= 1) { dx = w - R * 2.35; dy = h - R * 2.15; if (dx > 0 && dy > 0 && Math.hypot(dx, dy) > R * 2.38 && dy > R * .9) break; }
			const ax = x + R * 1.02, ay = y + R * 1.02, bx = x + w - R * 1.3, by = y + h - R * 1.08;
			one(ax, ay, R, JAN, `January: ${t[0].toFixed(0)} °C`, "closest to the Sun", "left", x, ay + R + fs * 2);
			const g = one(bx, by, R, JUL, `July: ${t[1].toFixed(0)} °C`, "farthest away", "left", x, by + R * .42);
			tag(c, g, 67.5, 132.5, "Northeast Siberia +61 °C", R * .42, -R * .34, { s, fs }, "center");
		} else {
			const gap = o.tile ? lh * 2.3 : lh * 2.5, R = Math.min(w / 4.7, (h - gap) / 2.56) * (o.tile ? .95 : 1), cy = y + R * 1.5, ly = y + h - lh * (o.tile ? 1.5 : .9), free = w - R * 4.7, c1 = x + R * 1.02 + free * .36, c2 = x + w - R * 1.3 - free * .36;
			one(c1, cy, R, JAN, `January: ${t[0].toFixed(0)} °C`, "closest to the Sun", "center", c1, ly); const g = one(c2, cy, R, JUL, `July: ${t[1].toFixed(0)} °C`, "farthest away", "center", c2, ly);
			tag(c, g, 67.5, 132.5, "Northeast Siberia +61 °C", -R * .52, -R * .1, { s, fs }, "right");
		}
	}
	const SAY = "Earth is closest to the Sun in January. It is about 4 °C warmer in July, when it is farthest away.";
	function image(c, x, y, w, h, u) {
		const wide = w > h * 1.05, fs = (wide ? 47 : 58) * u, tw = wide ? w : w; c.font = `600 ${fs}px ${C.sans}`;
		const L = CD.balance(c, SAY, tw); L.forEach((l, i) => text(c, l, x, y + fs * .86 + i * fs * 1.1, fs, 600, C.ink)); const b = y + L.length * fs * 1.1, f2 = (wide ? 24 : 27) * u;
		const K = CD.wrap(c, "", 1); c.font = `400 ${f2}px ${C.sans}`; const sub = CD.balance(c, "The whole planet’s average. Each block of July’s Earth rises or sinks by how far that place has warmed or cooled since January.", w); sub.forEach((l, i) => text(c, l, x, b + f2 * 1.1 + i * f2 * 1.3, f2, 400, C.ink2));
		const t = b + f2 * (1.3 * sub.length + .9); pair(c, x, t, w, y + h - t, { s: 1.9 * u, fs: (wide ? 27 : 32) * u });
	}

	// ---------- places ----------
	const PLACES = [["yakutsk", "Yakutsk", 62, 129.7], ["winnipeg", "Winnipeg", 49.9, -97.1], ["beijing", "Beijing", 39.9, 116.4], ["moscow", "Moscow", 55.8, 37.6], ["chicago", "Chicago", 41.9, -87.6], ["new-york", "New York", 40.7, -74], ["tokyo", "Tokyo", 35.7, 139.7], ["istanbul", "Istanbul", 41, 29], ["delhi", "Delhi", 28.6, 77.2], ["cairo", "Cairo", 30, 31.2], ["london", "London", 51.5, -.1], ["los-angeles", "Los Angeles", 34, -118.2], ["lagos", "Lagos", 6.5, 3.4], ["singapore", "Singapore", 1.3, 103.8], ["nairobi", "Nairobi", -1.3, 36.8], ["sao-paulo", "São Paulo", -23.5, -46.6], ["cape-town", "Cape Town", -33.9, 18.4], ["sydney", "Sydney", -33.9, 151.2], ["south-pole", "South Pole", -89, 0]].map(p => ({ id: p[0], name: p[1], cell: cellAt(p[2], p[3]) }));
	const placeOf = c => PLACES.find(p => p.cell === c), coord = c => { const a = latOf(c), b = lonOf(c); return `${Math.abs(a)}° ${a < 0 ? "S" : "N"}, ${Math.abs(b)}° ${b < 0 ? "W" : "E"}`; };
	function saying() {
		if (S.pin >= 0) {
			const c = S.pin, p = placeOf(c), a = tem(c, 0), b = tem(c, 6), d = Math.round(b - a), nm = p ? (p.id === "south-pole" ? "The South Pole" : `Around ${p.name}`) : `This ${isLand(c) ? "land" : "sea"}`, r = N.sameLatitude.find(v => v.lat === latOf(c)), f = v => Math.round(b) - Math.round(a) === d ? num(Math.round(v)) : num(v, 1);
			return [`${nm}: ${d === 0 ? "no change" : `${Math.abs(d)} °C ${d > 0 ? "warmer" : "colder"} in July`}`, `${p && p.id !== "south-pole" ? "The wide area around it" : p ? "It" : `The block at ${coord(c)}`} averages ${f(a)} °C in January and ${f(b)} °C in July.` + (r && isLand(c) && r.lat > 22 ? ` The sea at the same latitude warms by only ${Math.round(r.sea)}.` : "")];
		}
		if (S.mode === "sea") return [`The sea adds ${N.sea.adds.toFixed(1)} °C`, "Its north and south almost cancel each other out."];
		if (S.mode === "land") return [`The land adds ${N.land.adds.toFixed(1)} °C`, "Land heats up fast, and most of it is in the north."];
		return null;
	}
	const SUM = "Closest to the Sun in January, yet about 4 °C warmer in July, when it is farthest away";

	// ---------- running ----------
	let W = 0, H = 0, raf = 0, run = 0, need = 0;
	function paint() {
		raf = 0; const dpr = Math.min(3, devicePixelRatio || 1), r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		const head = CD.headBox(stage), hd = document.querySelector(".cd-head"), tx = document.querySelector(".cd-text").getBoundingClientRect(), gut = Math.max(20, tx.left - r.left);
		if (head) { panel.style.left = head.x + "px"; panel.style.right = "auto"; panel.style.top = head.y + head.h + 26 + "px"; panel.style.width = head.w + "px"; }
		else { panel.style.width = "auto"; panel.style.left = panel.style.right = gut + "px"; panel.style.top = 46 + Math.min((W - 2 * gut) * .775, 470) + 92 + 76 + "px"; }
		// the stage is at least as tall as what stands in it; the page scrolls where the screen is shorter
		const n = Math.ceil(panel.offsetTop + panel.offsetHeight + 8 - (head ? hd.offsetHeight : 0)); if (panel.offsetHeight && n !== need && (head || n > need)) { need = n; document.body.style.setProperty("--stage-min", n + "px"); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); page(ctx, W, H, head);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	function words() {
		const s = saying(); read.innerHTML = s ? "<h2></h2><p></p>" : ""; if (s) { read.children[0].textContent = s[0]; read.children[1].textContent = s[1]; } else read.innerHTML = `<p>Sunlight is ${Math.round(D.sun.moreSunlightPct)}% stronger in January. But in July the north tips towards the Sun, and its land heats far faster than the sea.</p>`; $("sum").textContent = S.pin >= 0 || S.mode !== "all" ? "" : `The land in the north, a fifth of the Earth, adds ${N.parts[0].adds.toFixed(1)} °C by itself. All the rest together takes ${(N.parts[0].adds - N.change).toFixed(1)} back.`;
		for (const b of $("tabs").children) b.setAttribute("aria-pressed", String(b.dataset.v === S.mode)); const p = S.pin >= 0 && placeOf(S.pin); find.value = p ? p.id : ""; CD.announce(s ? s.join(". ") : SUM);
		CD.state.set({ p: S.pin < 0 ? null : p ? p.id : S.pin, v: S.mode === "all" ? null : S.mode });
	}
	// moves the picture to new values over ms; a new move replaces the old one
	function go(to, ms) {
		const me = ++run, from = { day: S.day, lon: S.lon, land: S.land, sea: S.sea }, t0 = performance.now(); if (to.lon != null) { to.lon = from.lon + ((to.lon - from.lon + 540) % 360 + 360) % 360 - 180; }
		if (still || !ms) { Object.assign(S, to); schedule(); return; }
		const step = t => { if (me !== run) return; const q = clamp((t - t0) / ms, 0, 1), e = ease(q); for (const k in to) S[k] = mix(from[k], to[k], e); paint(); if (q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
	}
	const settle = { day: JUL };
	function pin(c, turn) { S.pin = c; if (c >= 0) { S.mode = "all"; go({ ...(opened ? {} : settle), land: 1, sea: 1, ...(turn ? { lon: lonOf(c), day: S.day < 120 || S.day > 260 ? JUL : S.day } : {}) }, 900); } else go({ lon: LON, land: 1, sea: 1, day: JUL }, 700); opened = true; words(); }
	function mode(m) { S.pin = -1; S.mode = m; opened = true; go({ day: JUL, land: m === "sea" ? 0 : 1, sea: m === "land" ? 0 : 1, lon: LON }, 900); words(); }
	let opened = still;
	find.innerHTML = '<option value="">Find a place</option>' + PLACES.slice().sort((a, b) => a.name.localeCompare(b.name)).map(p => `<option value="${p.id}">${p.name}</option>`).join("");
	find.addEventListener("change", () => { const p = PLACES.find(q => q.id === find.value); pin(p ? p.cell : -1, true); });
	$("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) mode(b.dataset.v); });
	// the year line scrubs, the globe turns under a sideways drag, a tap picks a place
	let dn = null; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	const scrub = x => { ++run; opened = true; S.land = S.mode === "sea" ? 0 : 1; S.sea = S.mode === "land" ? 0 : 1; S.day = clamp((x - geo.a.x) / geo.a.w * 364, 0, 364); schedule(); };
	cv.addEventListener("pointerdown", e => { if (!geo) return; const [x, y] = pos(e); dn = { x, y, lon: S.lon, year: y > geo.yy && y < geo.a.y + geo.a.h + 40, moved: false }; cv.setPointerCapture(e.pointerId); if (dn.year) scrub(x); });
	cv.addEventListener("pointermove", e => {
		if (!geo) return; const [x, y] = pos(e); if (!dn) { cv.style.cursor = y > geo.yy ? "ew-resize" : Math.hypot(x - geo.cx, y - geo.cy) < geo.R * 1.3 ? "grab" : "default"; return; }
		if (dn.year) { scrub(x); return; } if (!dn.moved && Math.hypot(x - dn.x, y - dn.y) < 6) return; if (!dn.moved && !opened) { opened = true; S.day = JUL; } dn.moved = true; ++run; S.lon = dn.lon - (x - dn.x) / geo.R * 57; schedule();
	});
	cv.addEventListener("pointerup", e => {
		if (dn && !dn.moved && !dn.year) { let hit = -1; for (const [i, T] of geo.g.tops) { let ins = false; for (let a = 0, b = 3; a < 4; b = a++) if (T[a][1] > dn.y !== T[b][1] > dn.y && dn.x < (T[b][0] - T[a][0]) * (dn.y - T[a][1]) / (T[b][1] - T[a][1]) + T[a][0]) ins = !ins; if (ins) hit = i; } if (hit >= 0 || S.pin >= 0) pin(hit === S.pin ? -1 : hit); }
		dn = null;
	});
	cv.addEventListener("pointercancel", () => { dn = null; });
	cv.addEventListener("keydown", e => {
		const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const i = PLACES.findIndex(p => p.cell === S.pin), n = PLACES.length; pin(PLACES[i < 0 ? d > 0 ? 0 : n - 1 : (i + d + n) % n].cell, true); }
		if (e.key === "Escape" || e.key === "Home") { e.preventDefault(); mode("all"); }
	});
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(panel); new ResizeObserver(schedule).observe(document.querySelector(".cd-text"));
	document.addEventListener("cd-theme", schedule); document.fonts.ready.then(schedule);

	const q0 = CD.state.get("p"), v0 = CD.state.get("v"), p0 = PLACES.find(p => p.id === q0), c0 = p0 ? p0.cell : q0 && /^\d+$/.test(q0) && +q0 < 2592 ? +q0 : -1;
	if (c0 >= 0) { S.pin = c0; S.lon = lonOf(c0); S.day = JUL; opened = true; } else if (v0 === "sea" || v0 === "land") { S.mode = v0; S.land = v0 === "sea" ? 0 : 1; S.sea = v0 === "land" ? 0 : 1; S.day = JUL; opened = true; }
	words(); paint(); Promise.all([document.fonts.load(`400 16px ${C.sans}`), document.fonts.load(`500 16px ${C.sans}`), document.fonts.load(`600 16px ${C.sans}`)]).then(schedule);
	// the opening: January's smooth Earth, then the year runs to July
	if (!opened) setTimeout(() => { if (!opened) { go({ day: JUL }, 6000); setTimeout(() => { opened = true; }, 6100); } }, 500);
	CD.exporter = { readout: () => saying() || [SUM], draw: (c, x, y, w, h, u) => image(c, x, y, w, h, u) };
})();
