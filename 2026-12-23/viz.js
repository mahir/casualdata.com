// casualdata daily, 23 December 2026: the stage of the Teatro Real from the royal box, with all 100,000 numbers of Spain's
// Christmas lottery on it as balls. One layer, one spacing, so area is count: a sea that won nothing, a ring that got its
// €20 back, a gold island that won more, and El Gordo in red. Opera glasses magnify the balls round one number until their
// numbers can be read. On the stage's front edge: one ticket a year, 19 Christmases, or the reader's own run until one pays.
// Everything is drawn on a 2D canvas with a small camera of its own; no library. The balls are baked once per size and theme.
(function () {
	const D = window.DAY_DATA, C = CD.colors, G = D.groups, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
	const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3);
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
	const nf = n => n.toLocaleString("en-GB"), eur = n => "€" + nf(n), pad5 = n => String(n).padStart(5, "0");
	const SENTENCE = `Buy one ticket a year in Spain’s Christmas lottery and you would make money about once in ${Math.floor(D.odds.oneIn)} years. Most of those wins are €100`;
	const GORDO = +D.main[0].n;

	// ---------- the balls: what each won, and where it rests ----------
	const N = 1e5, prize = new Uint32Array(N); for (let n = 0; n < N; n++) prize[n] = D.prizeOf(n);
	const grp = n => prize[n] > 120 ? 0 : prize[n] > 20 ? 1 : prize[n] === 20 ? 2 : 3;
	const groups = [[], [], [], []]; for (let n = 0; n < N; n++) groups[grp(n)].push(n);
	{ const r = rng(23); groups.forEach(g => { for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; } }); groups[0].sort((a, b) => prize[b] - prize[a]); }   // the biggest prizes at the heart
	const S = 0.018;                                             // a ball is 18 mm across; so is the spacing
	const layouts = {};
	function layout(Wf, OX) {
		const key = Wf.toFixed(2) + OX.toFixed(2); if (layouts[key]) return layouts[key];
		const dz = S * 0.866, X = new Float32Array(N), Z = new Float32Array(N), Df = N * S * dz / Wf * 1.5, r = rng(7), cells = [];
		const ic = Wf < 5.5 ? Df * 0.33 : Df * 0.36, st = Wf < 5.5 ? 1.1 : 1.22;
		for (let j = 0, z = 0; z < Df; j++, z = j * dz) for (let i = 0; i < Wf / S; i++) {
			const x = (i + (j % 2) * 0.5) * S - Wf / 2, ux = x / st, uz = (z - ic) * st, a = Math.atan2(uz, ux);
			cells.push([Math.hypot(ux, uz) / (1 + 0.03 * Math.sin(a * 3 + 1) + 0.018 * Math.sin(a * 7)), x, z]);
		}
		cells.sort((a, b) => a[0] - b[0]);
		let c = 0; const edge = [];
		for (let g = 0; g < 3; g++) {
			for (const n of groups[g]) { X[n] = cells[c][1]; Z[n] = cells[c][2]; c++; }
			const e = cells[c - 1][0]; edge.push(e); const gap = S * [1.6, 2.2, 3.2][g]; while (cells[c][0] < e + gap) c++;
		}
		// the rest is the spill: narrow where it left the drum, wide at the front, a few strays rolled clear of it
		const far = q => {
			const w = q[2] / Df, half = Wf / 2 * (w > 0.42 ? lerp(1, 0.2, Math.pow((w - 0.42) / 0.58, 0.85)) : lerp(0.8, 1, Math.sin(w / 0.42 * 1.5708))), a = q[1] - (w > 0.42 ? OX * (w - 0.42) / 0.58 : 0);
			const u = Math.abs(a) / half, f = w < 0.12 ? 1 + (0.12 - w) * 1.4 : 1, n = 1 + 0.035 * Math.sin(q[2] * 5.1 + q[1] * 0.7) + 0.007 * Math.sin(q[2] * 13 + q[1] * 3) + 0.03 * Math.sin(q[1] * 4.3 + 1) * (w < 0.2 ? 1 : 0);
			return Math.pow(Math.pow(u, 3) + Math.pow(Math.max(0, 1 - w * 3.2), 3), 1 / 3) * n * f + (w < 0.95 ? 0 : (w - 0.95) * 1.2);
		};
		const rest = cells.slice(c).map(q => [far(q), q[1], q[2]]).sort((a, b) => a[0] - b[0]);
		const settled = groups[3].length - 420;                       // these few rolled clear of the edge
		groups[3].forEach((n, k) => {
			if (k < settled) { X[n] = rest[k][1]; Z[n] = rest[k][2]; return; }
			const q = rest[settled - 1 - Math.floor(r() * 2500)], roll = 0.03 + 0.75 * Math.pow(r(), 3), sx = q[1] - OX * 0.5, sz = q[2] - Df * 0.45, l = Math.hypot(sx, sz) || 1;
			X[n] = clamp(q[1] + sx / l * roll, -Wf / 2 - 0.5, Wf / 2 + 0.5); Z[n] = Math.max(-0.22, q[2] + (sz > 0 ? 0 : sz / l * roll));
		});
		for (let n = 0; n < N; n++) { const J = S * ([0.05, 0.14, 0.14, 0.24][grp(n)] + (grp(n) > 2 ? 0.4 * clamp((Z[n] / Df - 0.45) / 0.4, 0, 1) : 0)); X[n] += (r() - 0.5) * J; Z[n] += (r() - 0.5) * Math.max(J, S * [0, 0.45, 0.55, 0.8][grp(n)]); }
		const ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => Z[b] - Z[a]);
		const B = 0.05, bins = new Map(), bk = (x, z) => Math.floor(x / B) * 4096 + Math.floor(z / B);
		for (let n = 0; n < N; n++) { const k = bk(X[n], Z[n]); (bins.get(k) || bins.set(k, []).get(k)).push(n); }
		const near = (x, z, reach) => { let b = -1, bd = reach; const m = Math.ceil(reach / B); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (const n of bins.get(bk(x + i * B, z + j * B)) || []) { const d = Math.hypot(X[n] - x, Z[n] - z); if (d < bd) { bd = d; b = n; } } return b; };
		const around = (x, z, R) => { const o = [], m = Math.ceil(R / B) + 1; for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (const n of bins.get(bk(x + i * B, z + j * B)) || []) if (Math.hypot(X[n] - x, Z[n] - z) < R) o.push(n); return o; };
		return layouts[key] = { X, Z, Df, Wf, ic, st, edge, ord, near, around };
	}

	// ---------- the camera, and its way back from the screen to the floor ----------
	function camera(v) {
		const s = Math.sin(v.pitch), c = Math.cos(v.pitch);
		const f = (x, y, z) => { const dy = y - v.Hc, dz = z + v.Zc, dx = x - v.X, d = dz * c - dy * s, u = dy * c + dz * s; return [v.cx + v.F * dx / d, v.cy - v.F * u / d, v.F / d]; };
		f.back = (px, py) => { const a = (v.cy - py) / v.F, den = s + a * -c, d = v.Hc / (s - a * c), dz = d * c + a * d * s; return den > 0 && d > 0 ? [(px - v.cx) / v.F * d + v.X, dz - v.Zc] : null; };
		return f;
	}

	// ---------- colours: house lights up by day, the stage lit in a dark house by night ----------
	const PAL = {
		day: { wall: [238, 229, 212], deep: 0.13, valance: [214, 196, 164], boards: ["#76522E", "#634324"], line: "rgba(80,55,25,.20)", bed: "#7D5F3B", tones: [[14, 128, 104], [240, 164, 0], [116, 72, 34], [232, 212, 176]], gold: ["#FFF1BE", "#E0AE38", "#8A5F12"], ink: "#17110A", halo: "rgba(246,236,216,.9)", apron: ["#5E3E22", "#44290F"], on: "#FFF6E3", row: [232, 212, 176], shadow: "rgba(60,38,8,.32)", red: [226, 46, 22], vig: 0.12, lit: "rgba(255,236,200,.10)", lamp: "#FFF3CC", dark: "rgba(60,34,8,.13)", cream: ["#FBF3E0", "#D9C49A"], box: "#5A2F22", head: "#2C130C" },
		night: { wall: [52, 44, 66], deep: 0.42, valance: [66, 50, 44], boards: ["#3A291A", "#20150B"], line: "rgba(0,0,0,.35)", bed: "#160E07", tones: [[38, 178, 146], [255, 188, 36], [140, 90, 46], [206, 180, 142]], gold: ["#FFEBB0", "#CE9C31", "#523710"], ink: "#FFF8EA", halo: "rgba(24,16,8,.82)", apron: ["#1D130A", "#0E0905"], on: "#F6ECD8", row: [206, 180, 142], shadow: "rgba(0,0,0,.55)", red: [255, 82, 54], vig: 0.62, lit: "rgba(255,206,130,.20)", lamp: "#FFE9AE", dark: "rgba(8,4,0,.40)", cream: ["#4A3B2C", "#251A12"], box: "#1C0D0A", head: "#060302" }
	};
	const pal = () => PAL[C.dark ? "night" : "day"];
	const rgb = (c, k = 1, a = 1) => `rgba(${c.map(v => Math.round(clamp(v * k, 0, 255))).join(",")},${a})`;
	const dim = (c, k) => `rgb(${Math.round(c[0] * k)},${Math.round(c[1] * Math.pow(k, 1.35))},${Math.round(c[2] * Math.pow(k, 1.6))})`;   // shade warms a colour: gold goes to amber, not olive
	const tone = (P, n) => n === GORDO ? P.red : P.tones[grp(n)];

	function ball(c, x, y, r, col, text, o = {}) {
		if (o.shadow) { c.fillStyle = "rgba(0,0,0,.34)"; c.beginPath(); c.ellipse(x + r * 0.2, y + r * 0.92, r * 0.95, r * 0.3, 0, 0, 7); c.fill(); }
		const g = c.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.05, x, y, r * 1.02);
		g.addColorStop(0, rgb(col.map(v => lerp(v, 255, 0.6)))); g.addColorStop(0.38, rgb(col, 1.03)); g.addColorStop(0.8, dim(col, 0.8)); g.addColorStop(1, dim(col, 0.52));
		c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
		if (text) {
			const fs = r * 0.66; c.font = `700 ${fs}px ${C.sans}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = o.ink || "rgba(38,20,4,.94)";
			const k = Math.min(1, r * 1.66 / c.measureText(text).width); c.save(); c.translate(x, y + fs * 0.36); c.scale(k, 1); c.fillText(text, 0, 0); c.restore();
		}
	}
	const spr = {};
	const sprites = P => { const k = C.dark ? "n" : "d"; return spr[k] || (spr[k] = P.tones.map(t => [0.88, 0.96, 1.03, 1.1].map(b => { const v = document.createElement("canvas"); v.width = v.height = 24; ball(v.getContext("2d"), 12, 12, 11.6, t.map(q => Math.min(255, q * b))); return v; }))); };
	const poly = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
	const goldAcross = (c, P, a, b) => { const g = c.createLinearGradient(a, 0, b, 0); [[0, 1], [0.1, 0], [0.24, 1], [0.34, 0], [0.55, 1], [0.86, 2], [1, 2]].forEach(([t, k]) => g.addColorStop(t, P.gold[k])); return g; };

	const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), shade = (P, k) => { const [a, b] = k > 0.5 ? [P.gold[1], P.gold[0]] : [P.gold[2], P.gold[1]], f = k > 0.5 ? (k - 0.5) * 2 : k * 2, u = hex(a), v = hex(b); return rgb(u.map((q, i) => lerp(q, v[i], f))); };
	// the drum: a cage of gold bars between two posts, 2.64 m tall, to the balls' own scale
	function block(c, cam0, ox, DS, zd, x0, x1, y0, y1, z0, z1, P) {
		const cam = (x, y, z) => cam0(ox + (x - ox) * DS, y * DS, zd + (z - zd) * DS), q = pts => pts.map(p => cam(ox + p[0], p[1], p[2])), m = (x0 + x1) / 2;
		const f = q([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]);
		if (Math.abs(m) > 0.01) { const x = m > 0 ? x0 : x1; poly(c, q([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]), P.gold[2]); }
		poly(c, f, goldAcross(c, P, f[0][0], f[1][0])); const tp = q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]), tg = c.createLinearGradient(tp[0][0], 0, tp[1][0], 0); tg.addColorStop(0, P.gold[0]); tg.addColorStop(0.35, P.gold[0]); tg.addColorStop(1, P.gold[1]); poly(c, tp, tg);
	}
	function drum(c, cam0, ox, zd, P, spin, full, k0, DS) {
		const cam = (x, y, z) => { const p = cam0(ox + (x - ox) * DS, y * DS, zd + (z - zd) * DS); return [p[0], p[1], p[2] * DS]; };
		const R = 0.79, cy = 1.72, b = cam(ox, 0, zd), k = b[2];
		const sg = c.createRadialGradient(b[0], b[1], 0.2 * k, b[0], b[1], 1.75 * k); sg.addColorStop(0, P.shadow); sg.addColorStop(1, "rgba(0,0,0,0)");
		c.save(); c.translate(0, b[1]); c.scale(1, 0.42); c.translate(0, -b[1]); c.fillStyle = sg; c.fillRect(b[0] - 2 * k, b[1] - 2 * k, 4 * k, 4 * k); c.restore();
		{ const q = [[1.0, -0.6], [2.5, -0.1], [2.75, 0.5], [1.0, 0.6]].map(p => cam0(ox + p[0] * DS, 0, zd + p[1] * DS)), g = c.createLinearGradient(q[0][0], 0, q[2][0], 0); g.addColorStop(0, P.shadow); g.addColorStop(1, "rgba(0,0,0,0)"); poly(c, q, g); }
		const sa = Math.sin(spin), ca = Math.cos(spin);
		const pt = (la, lo) => { const x = R * Math.cos(la) * Math.sin(lo), y = R * Math.sin(la), z = -R * Math.cos(la) * Math.cos(lo); return [ox + x, cy + y * ca - z * sa, zd + y * sa + z * ca, y * sa + z * ca, (y * ca - z * sa) / R, x / R]; };
		const segs = [[], []], add = (p, q, w) => { segs[(p[3] + q[3]) / 2 < 0 ? 1 : 0].push([p, q, w]); };
		for (let m = 0; m < 40; m++) for (let j = 0; j < 12; j++) { const lo = m / 40 * 6.28319; add(pt(-1.42 + j * 0.23667, lo), pt(-1.42 + (j + 1) * 0.23667, lo), 0.015); }
		for (const la of [-1.42, -0.95, -0.32, 0.32, 0.95, 1.42]) for (let j = 0; j < 48; j++) add(pt(la, j / 48 * 6.28319), pt(la, (j + 1) / 48 * 6.28319), 0.042);
		const run = i => { for (const [p, q, w] of segs[i]) { const a = cam(p[0], p[1], p[2]), e = cam(q[0], q[1], q[2]), li = clamp(i ? 0.56 + p[4] * 0.3 - p[5] * 0.42 : 0.16 - p[5] * 0.12, 0, 1); c.strokeStyle = shade(P, li); c.lineWidth = Math.max(0.6 * k0, w * k); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke(); } };
		c.lineCap = "round";
		const st = (x, y0, y1, z) => block(c, cam0, ox, DS, zd, -x, x, y0, y1, zd - z, zd + z, P), seam = (x, y, z) => { const a = cam(ox - x, y, zd - z), e = cam(ox + x, y, zd - z); c.strokeStyle = P.gold[2]; c.lineWidth = Math.max(0.7 * k0, 0.02 * k); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke(); };
		st(1.1, 0, 0.09, 0.62); st(1.05, 0.09, 0.15, 0.55); st(0.98, 0.15, 0.52, 0.44); st(1.04, 0.52, 0.62, 0.5); seam(1.04, 0.52, 0.5); seam(1.05, 0.09, 0.55); seam(0.98, 0.15, 0.44);
		for (const [a, b] of [[-0.9, -0.42], [0.42, 0.9]]) { const q = [[a, 0.21], [b, 0.21], [b, 0.46], [a, 0.46]].map(p => cam(ox + p[0], p[1], zd - 0.44)); c.strokeStyle = P.gold[2]; c.lineWidth = Math.max(0.7 * k0, 0.022 * k); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.stroke(); }
		{                                                         // the hatch and the chute the balls ran down
			const h = [[-0.3, 0.2], [0.3, 0.2], [0.3, 0.5], [-0.3, 0.5]].map(p => cam(ox + p[0], p[1], zd - 0.445)); poly(c, h, C.dark ? "#120A03" : "#4A3009");
			const u = [[-0.3, 0.24, 0.44], [0.3, 0.24, 0.44], [0.42, 0.03, 1.02], [-0.42, 0.03, 1.02]].map(p => cam(ox + p[0], p[1], zd - p[2])), g = c.createLinearGradient(0, u[0][1], 0, u[2][1]); g.addColorStop(0, P.gold[2]); g.addColorStop(1, P.gold[1]); poly(c, u, g);
			c.strokeStyle = P.gold[0]; c.lineWidth = Math.max(1 * k0, 0.045 * k); c.beginPath(); c.moveTo(u[0][0], u[0][1]); c.lineTo(u[3][0], u[3][1]); c.moveTo(u[1][0], u[1][1]); c.lineTo(u[2][0], u[2][1]); c.stroke();
		}
		run(0);
		if (full > 0.01) {                                         // the balls still inside
			const o = cam(ox, cy, zd), rr = R * o[2] * 0.95; c.save(); c.beginPath(); c.arc(o[0], o[1], rr, 0, 7); c.clip(); const r = rng(5), lev = o[1] + rr - 2 * rr * 0.62 * full, q = Math.max(1.6 * k0, S * k * 1.5);
			for (let i = 0; i < 700; i++) { const x = o[0] + (r() * 2 - 1) * rr, y = lev + r() * (o[1] + rr - lev); c.fillStyle = rgb(P.tones[3], 0.72 + r() * 0.4); c.beginPath(); c.arc(x, y + Math.sin(spin * 3 + x) * q, q, 0, 7); c.fill(); } c.restore();
		}
		block(c, cam0, ox, DS, zd, -1.06, -0.8, 0.6, 1.98, zd - 0.24, zd + 0.24, P); block(c, cam0, ox, DS, zd, 0.8, 1.06, 0.6, 1.98, zd - 0.24, zd + 0.24, P);
		run(1);
		for (const s of [-1, 1]) { const a = cam(ox + s * 0.93, 1.72, zd - 0.24), g = c.createRadialGradient(a[0] - 0.03 * k, a[1] - 0.03 * k, 0, a[0], a[1], 0.1 * k); g.addColorStop(0, P.gold[0]); g.addColorStop(1, P.gold[2]); c.fillStyle = g; c.beginPath(); c.arc(a[0], a[1], 0.095 * k, 0, 7); c.fill(); }
	}

	// the house: curtain in soft folds, a swagged valance with a gold fringe, gilded pillars, boards
	function house(c, B, s, hor, cam, zb, P, o) {
		const w = B.w, fw = clamp(w / 15, 24 * s, 74 * s), n = Math.ceil(w / (2 * s));
		for (let i = 0; i < n; i++) { const x = i * 2 * s, f = Math.sin(x / fw * 6.283 + 0.9 * Math.sin(x / fw * 1.3)), k = 1 - P.deep * (0.5 - 0.5 * f) * (0.75 + 0.25 * Math.sin(x / fw * 2.1)); c.fillStyle = rgb(P.wall, k); c.fillRect(B.x + x, B.y, 2 * s + 0.6, hor - B.y); }
		const foot = c.createLinearGradient(0, hor - 60 * s, 0, hor); foot.addColorStop(0, "rgba(0,0,0,0)"); foot.addColorStop(1, `rgba(20,10,0,${P.vig * 0.8})`); c.fillStyle = foot; c.fillRect(B.x, hor - 60 * s, w, 60 * s);
		const g = c.createLinearGradient(0, hor, 0, B.y + B.h); g.addColorStop(0, P.boards[1]); g.addColorStop(0.5, P.boards[0]); g.addColorStop(1, P.boards[1]); c.fillStyle = g; c.fillRect(B.x, hor, w, B.y + B.h - hor);
		const m = cam(0, 0, zb * 0.42), lt = c.createRadialGradient(0, 0, 0.15, 0, 0, 1); lt.addColorStop(0, P.lit); lt.addColorStop(1, P.lit.replace(/[\d.]+\)$/, "0)")); c.save(); c.beginPath(); c.rect(B.x, hor, w, B.h); c.clip(); c.translate(m[0], m[1]); c.scale(w * 0.62, (B.y + B.h - hor) * 0.7); c.fillStyle = lt; c.fillRect(-3, -3, 6, 6); c.restore();
		c.strokeStyle = P.line; c.lineWidth = Math.max(0.6, 0.8 * s); for (let x = -14; x < 14; x += 0.3) { const p = cam(x, 0, -0.6), q = cam(x, 0, zb); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
		const sp = o.spot; for (const f of [1.05, 1]) { c.fillStyle = P.dark; c.beginPath(); c.rect(B.x, hor, w, B.y + B.h - hor); c.ellipse(sp.x, sp.y, sp.rx * f, sp.ry * f, 0, 0, 6.2832); c.fill("evenodd"); }
		c.fillStyle = `rgba(20,10,0,${0.14 + P.vig * 0.4})`; c.fillRect(B.x, hor - 1.5 * s, w, 3 * s);
	}
	function piers(c, B, s, hor, P, pz) {
		const y0 = B.y, H = hor - y0;
		for (const side of [0, 1]) {
			c.save(); if (side) { c.translate(2 * B.x + B.w, 0); c.scale(-1, 1); }
			const x = B.x, pw = pz > 48 * s ? pz * 0.36 : pz, bw = pz - pw, gp = (a, b) => { const g = c.createLinearGradient(a, 0, b, 0), m = side ? [2, 1, 0, 1] : [1, 0, 1, 2]; m.forEach((k, i) => g.addColorStop([0, 0.3, 0.62, 1][side ? 3 - i : i] , P.gold[m[side ? 3 - i : i]])); return g; };
			if (bw > 0) {                                            // three tiers of boxes, cream and gold
				c.fillStyle = P.cream[1]; c.fillRect(x, y0, bw, H); const th = H / 3;
				for (let i = 0; i < 3; i++) {
					const ty = y0 + i * th, oy = ty + th * 0.16, oh = th * 0.52, r = rng(31 + i + side * 7), m = bw * 0.07;
					c.fillStyle = P.box; c.beginPath(); c.moveTo(x, oy + oh); c.lineTo(x, oy + th * 0.06); c.quadraticCurveTo(x + bw * 0.5, oy - th * 0.1, x + bw - m, oy + th * 0.06); c.lineTo(x + bw - m, oy + oh); c.fill();
					c.strokeStyle = P.gold[1]; c.lineWidth = Math.max(1, 1.6 * s); c.beginPath(); c.moveTo(x, oy + th * 0.06); c.quadraticCurveTo(x + bw * 0.5, oy - th * 0.1, x + bw - m, oy + th * 0.06); c.lineTo(x + bw - m, oy + oh); c.stroke();
					for (let j = 0; j < 3; j++) { const hx = x + bw * (0.17 + j * 0.29 + r() * 0.06), hr = bw * 0.085, hy = oy + oh - hr * (1.5 + r() * 0.8); c.fillStyle = P.head; c.beginPath(); c.arc(hx, hy, hr, 0, 7); c.fill(); c.beginPath(); c.ellipse(hx, hy + hr * 2.3, hr * 1.7, hr * 1.4, 0, 0, 7); c.fill(); }
					const fy = oy + oh, fh = th * 0.3, g = c.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, P.cream[0]); g.addColorStop(1, P.cream[1]); c.fillStyle = g; c.beginPath(); c.moveTo(x, fy); c.lineTo(x + bw, fy); c.lineTo(x + bw, fy + fh * 0.8); c.quadraticCurveTo(x + bw * 0.5, fy + fh * 1.15, x, fy + fh * 0.8); c.fill();
					c.fillStyle = P.gold[1]; c.fillRect(x, fy - 1.5 * s, bw, 3 * s); c.strokeStyle = P.gold[1]; c.lineWidth = Math.max(0.8, 1.2 * s);
					for (let j = 0; j < 3; j++) { const cx = x + bw * (0.18 + j * 0.32), cy = fy + fh * 0.48; c.beginPath(); c.ellipse(cx, cy, bw * 0.1, fh * 0.22, 0, 0, 7); c.stroke(); c.fillStyle = P.gold[1]; c.beginPath(); c.arc(cx, cy, Math.max(1, bw * 0.026), 0, 7); c.fill(); }
					c.beginPath(); c.moveTo(x + bw, fy + fh * 0.8); c.quadraticCurveTo(x + bw * 0.5, fy + fh * 1.15, x, fy + fh * 0.8); c.stroke();
				}
			}
			const px = x + bw; c.fillStyle = gp(px, px + pw); c.fillRect(px, y0, pw, H);
			const mw = pw * 0.44, mx = px + pw * 0.28; c.fillStyle = "rgba(70,40,0,.26)"; c.fillRect(mx, y0 + 8 * s, mw, H - 26 * s); c.strokeStyle = P.gold[0]; c.lineWidth = Math.max(0.6, 0.9 * s); c.strokeRect(mx, y0 + 8 * s, mw, H - 26 * s);
			if (pw > 16 * s) for (let y = y0 + 20 * s + mw; y < hor - 26 * s; y += mw * 2.1) { c.beginPath(); c.moveTo(mx + mw / 2, y - mw * 0.8); c.bezierCurveTo(mx + mw * 1.05, y - mw * 0.35, mx + mw * 0.95, y + mw * 0.3, mx + mw / 2, y + mw * 0.8); c.bezierCurveTo(mx + mw * 0.05, y + mw * 0.3, mx - mw * 0.05, y - mw * 0.35, mx + mw / 2, y - mw * 0.8); c.stroke(); c.fillStyle = P.gold[0]; c.beginPath(); c.arc(mx + mw / 2, y, mw * 0.13, 0, 7); c.fill(); }
			c.fillStyle = "rgba(30,14,0,.30)"; c.fillRect(px + pw, y0, 5 * s, H);
			c.fillStyle = gp(x, px + pw); c.fillRect(x, hor - 10 * s, pz + 4 * s, 11 * s); c.fillStyle = P.gold[2]; c.fillRect(x, hor - 10 * s, pz + 4 * s, 1.2 * s);
			c.restore();
		}
	}
	function valance(c, B, s, P, o, y0, pz) {
		const x0 = B.x + pz, w = B.w - 2 * pz, h = (o.hb ? clamp(B.h * 0.029, 15 * s, 26 * s) : clamp(B.h * 0.034, 11 * s, 30 * s)), n = Math.max(3, Math.round(w / (h * 5))), q = w / n;
		if (y0 > B.y) { const g = c.createLinearGradient(0, B.y, 0, y0); g.addColorStop(0, P.apron[1]); g.addColorStop(1, P.apron[0]); c.fillStyle = g; c.fillRect(B.x, B.y, B.w, y0 - B.y); c.fillStyle = goldAcross(c, P, B.x, B.x + B.w); c.fillRect(B.x, y0 - 3 * s, B.w, 3.5 * s); }
		c.save(); c.beginPath(); c.rect(x0, y0, w, B.h); c.clip();
		for (let i = 0; i < n; i++) { const a = x0 + i * q; c.fillStyle = "rgba(20,8,0,.22)"; c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo(a + q / 2 + 5 * s, y0 + h * 2 + 14 * s, a + q + 6 * s, y0); c.fill(); }
		for (let i = 0; i < n; i++) {
			const a = x0 + i * q; for (let k = 6; k >= 0; k--) { const g = c.createLinearGradient(a, 0, a + q, 0); g.addColorStop(0, rgb(P.valance, 0.66 + 0.02 * k)); g.addColorStop(0.36, rgb(P.valance, k % 2 ? 1.08 : 0.86)); g.addColorStop(1, rgb(P.valance, 0.6 + 0.02 * k)); c.fillStyle = g; c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo(a + q / 2, y0 + h * 2 * (0.2 + 0.8 * (k + 1) / 7), a + q, y0); c.fill(); }
			c.strokeStyle = P.gold[1]; c.lineWidth = Math.max(0.7, 1.1 * s); for (let f = 0.04; f < 1; f += 0.04) { const x = a + q * f, y = y0 + 2 * f * (1 - f) * h * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h * 0.24); c.stroke(); }
			c.strokeStyle = P.gold[0]; c.lineWidth = Math.max(1.2, 1.8 * s); c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo(a + q / 2, y0 + h * 2, a + q, y0); c.stroke();
		}
		c.restore();
	}

	// ---------- the frame: where things go at this size ----------
	function frame(B, s, o) {
		const wide = !!o.hb, asp = B.w / B.h, mini = !!o.mini || !!o.few, bare = !!o.mini, head = !!o.form && !wide, rowQ = Math.min((B.w - 24 * s) / 19, 40 * s), ap = bare ? 0 : head ? 36 * s : 104 * s;
		const fb = B.y + B.h - ap, top = B.y + (head ? 62 * s + rowQ + 27 * s : 0), Wf = wide ? (asp > 1.75 ? 8.2 : 7.2) : asp > 1.25 ? 6.4 : asp > 0.8 ? 5.4 : 4.7, ox = wide ? 0 : -Wf * 0.10, L = layout(Wf, ox), DS = wide ? 1.85 : mini ? 1.5 : 1.55;
		const cxp = wide ? B.x + B.w * 0.565 : B.x + B.w / 2, fw = wide ? B.w * 0.74 : B.w * (asp > 1.25 ? 0.90 : 0.985), zd = L.Df + 0.95, hTop = top + (wide ? B.h * 0.065 : mini ? 16 * s : B.h * 0.045);
		const v = { Hc: wide ? 6.4 : 7.2, Zc: wide ? 5.4 : 5.2, X: 0, pitch: 0.6, F: 1, cx: cxp, cy: 0 };
		let lo = 0.25, hi = 1.25, cam; const front = fb - (mini ? 5 : 10) * s;
		for (let i = 0; i < 26; i++) {
			v.pitch = (lo + hi) / 2; v.F = 1; v.cy = 0; cam = camera(v); v.F = fw / (cam(Wf / 2, 0, 0.35)[0] - cam(-Wf / 2, 0, 0.35)[0]); cam = camera(v); v.cy = front - cam(0, 0, 0)[1]; cam = camera(v);
			if (cam(0, 2.55 * DS, zd)[1] > hTop) lo = v.pitch; else hi = v.pitch;
		}
		const tall = front - cam(0, 2.55 * DS, zd)[1]; if (tall > front - hTop + 2) { v.F *= (front - hTop) / tall; cam = camera(v); v.cy += front - cam(0, 0, 0)[1]; cam = camera(v); }
		const d = cam(ox + 1.1 * DS, 1.72 * DS, zd), hor = cam(0, 0, zd + 1.15)[1];
		const pz = wide ? clamp(B.w * 0.076, 56 * s, 150 * s) : clamp(B.w * 0.045, 12 * s, 30 * s), right = B.x + B.w - (wide ? pz + 6 * s : 14 * s);
		const sf = cam(0, 0, 0), sb = cam(0, 0, zd + 0.7), spot = { x: cxp, y: (sf[1] + sb[1]) / 2 - 2 * s, rx: fw * (wide ? 0.5 : 0.56), ry: Math.max(20 * s, (sf[1] - sb[1]) / 2 + 12 * s) };
		let lr = wide ? clamp(B.h * 0.145, 62 * s, 128 * s) : clamp(Math.min(B.w * 0.165, (cam(0, 0, L.Df)[1] - top) * 0.36), 34 * s, 96 * s), lx = right - lr - (wide ? 40 * s : 8 * s), ly = top + lr + (wide ? 62 * s : mini ? 14 * s : 26 * s);
		if (!wide && lx - lr < d[0] + 6 * s) { lr = Math.max(30 * s, (right - 8 * s - d[0] - 6 * s) / 2); lx = right - 8 * s - lr; }
		return { B, s, wide, mini, fb, ap, L, cam, zd, ox, hor, lens: { x: lx, y: ly, r: lr }, zb: zd + 1.15, DS, pz, spot, top, right, head, rowQ, fs: (o.few ? 17.5 : mini ? 12.5 : wide ? 16 : 14.5) * s };
	}

	// ---------- baked layers: the house, and the 100,000 balls ----------
	const bakes = new Map();
	function bake(F, k, o) {
		const { B, s, L, cam } = F, P = pal(), id = [B.w, B.h, k, s, C.dark, !!o.hb && Math.round(o.hb.w), F.ap].join("|"); if (bakes.has(id)) return bakes.get(id);
		if (bakes.size > 3) bakes.clear();
		const mk = () => { const v = document.createElement("canvas"); v.width = Math.ceil(B.w * k); v.height = Math.ceil(B.h * k); const c = v.getContext("2d"); c.scale(k, k); c.translate(-B.x, -B.y); return [v, c]; };
		const [hv, hc] = mk(); house(hc, B, s, F.hor, cam, F.zb, P, { spot: F.spot }); valance(hc, B, s, P, o, F.top, F.pz); piers(hc, F.top > B.y ? { x: B.x, y: F.top, w: B.w, h: B.h } : B, s, F.hor, P, F.pz);
		const [bv, bc] = mk(), sp = sprites(P);
		// the bed: the dark between the balls, so that they sit on the boards
		bc.fillStyle = P.bed; const seen = new Set();
		for (const n of L.ord) { const q = cam(L.X[n], 0, L.Z[n]), r = Math.max(q[2] * S * 0.62, 0.55 / k); bc.globalAlpha = 0.5; bc.fillRect(q[0] - r + 0.25 * s, q[1] - r * 0.4 + 0.5 * s, 2 * r, 1.5 * r); }
		bc.globalAlpha = 1;
		for (const n of L.ord) { const q = cam(L.X[n], S / 2, L.Z[n]), r = Math.max(q[2] * S * 0.53, 0.55 / k); bc.drawImage(sp[grp(n)][n * 7 % 4], q[0] - r, q[1] - r, r * 2, r * 2); }
		// one light on the floor, falling off to the sides
		const m = cam(0, 0, L.ic), vg = bc.createRadialGradient(0, 0, 0.2, 0, 0, 1); vg.addColorStop(0, "rgba(20,10,0,0)"); vg.addColorStop(0.55, "rgba(20,10,0,0)"); vg.addColorStop(1, `rgba(14,7,0,${P.vig})`);
		bc.save(); bc.globalCompositeOperation = "source-atop"; bc.translate(m[0], m[1]); bc.scale(B.w * 0.62, (F.fb - B.y) * 0.62); bc.fillStyle = vg; bc.fillRect(-3, -3, 6, 6); bc.restore();
		const R = { house: hv, balls: bv }; bakes.set(id, R); return R;
	}

	// ---------- words ----------
	function said(c, t, x, y, font, P, align = "left", col, F) { c.font = font; if (F) { const m = c.measureText(t).width / 2 + 13 * F.s; x = clamp(x, F.B.x + m, F.B.x + F.B.w - m); } c.textAlign = align; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.strokeStyle = P.halo; c.lineWidth = parseFloat(font.split(" ")[1]) * 0.36; c.strokeText(t, x, y); c.fillStyle = col || P.ink; c.fillText(t, x, y); }
	const NAME = { 1: "El Gordo", 2: "the second prize", 3: "the third prize", 4: "a fourth prize", 5: "a fifth prize" }, rankOf = k => D.main.find(m => m.n === k).rank;
	function why(n) {
		const [p, w] = D.whyOf(n), k = pad5(n); if (!p) return `So did ${nf(G.nothing - 1)} other numbers.`;
		const says = { main: g => rankOf(g) === 1 ? "El Gordo, the first prize" : NAME[rankOf(g)][0].toUpperCase() + NAME[rankOf(g)].slice(1), small: () => `One of the ${nf(1794)} small prizes`, next: g => `Right beside ${NAME[rankOf(g)]}, ${g}`, hundred: g => `It starts with ${k.slice(0, 3)}, like ${NAME[rankOf(g)]}`, last2: g => `It ends in ${k.slice(3)}, like ${NAME[rankOf(g)]}`, last1: () => "It ends in 6, like El Gordo, so the price comes back" };
		const main = w.filter(q => q[1] !== "last1").sort((a, b) => b[0] - a[0]); if (!main.length) return says.last1() + ".";
		return says[main[0][1]](main[0][2]) + (main.length > 1 ? `, plus another ${eur(main.slice(1).reduce((q, m) => q + m[0], 0))}` : "") + (w.length > main.length ? ", plus €20 for the 6" : "") + ".";
	}
	const head = n => `${pad5(n)} won ${prize[n] ? eur(prize[n]) : "nothing"}`;

	// the opera glasses: the balls round one number, close enough to read
	function pointer(c, F, n, P, open, run) {
		const { x, y, r } = F.lens, s = F.s, L = F.L, R = r * open; if (R < 4 * s) return;
		const col = n === GORDO ? rgb(P.red) : P.ink, at = F.cam(L.X[n], S / 2, L.Z[n]), a = F.wide ? Math.atan2(at[1] - y, at[0] - x) : Math.PI * 0.93, rim = r * 0.095, bw = Math.max(r * 2.1, 104 * s) / 2 + 8 * s, bx = Math.min(x, F.right - bw + 8 * s) - bw, bend = !F.wide && at[0] > bx ? [bx, Math.min(at[1], y + r + rim + F.fs * (F.mini ? 2.8 : 5.4))] : null;
		c.strokeStyle = P.halo; c.lineWidth = 4.5 * s; const seg = () => { c.beginPath(); c.moveTo(x + Math.cos(a) * (R + rim), y + Math.sin(a) * (R + rim)); if (bend) c.lineTo(bend[0], bend[1]); c.lineTo(at[0], at[1]); c.stroke(); }; const quiet = run && run.done; c.lineCap = "round"; if (!quiet) { seg(); c.strokeStyle = col; c.lineWidth = 1.8 * s; seg(); }
		const mr = Math.max((n === GORDO ? 2.7 : 3.6) * s, at[2] * S * 0.7); if (!quiet) { c.fillStyle = P.halo; c.beginPath(); c.arc(at[0], at[1], mr + 1.4 * s, 0, 7); c.fill(); ball(c, at[0], at[1], mr, tone(P, n)); }
	}
	function lens(c, F, n, P, open, run) {
		const { x, y, r } = F.lens, s = F.s, L = F.L, R = r * open; if (R < 4 * s) return;
		const rim = r * 0.095;
		c.save(); c.shadowColor = "rgba(0,0,0,.4)"; c.shadowBlur = 14 * s; c.shadowOffsetY = 5 * s; c.fillStyle = P.gold[2]; c.beginPath(); c.arc(x, y, R + rim, 0, 7); c.fill(); c.restore();
		c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); c.fillStyle = P.bed; c.fillRect(x - R, y - R, 2 * R, 2 * R);
		const br = r * 0.345, zoom = br * 2 / S * 1.0, list = L.around(L.X[n], L.Z[n], r / zoom + S);
		list.sort((p, q) => (p === n) - (q === n) || L.Z[q] - L.Z[p]);
		F.glass = []; const at = list.map(m => ({ m, x: (L.X[m] - L.X[n]) * zoom, y: -(L.Z[m] - L.Z[n]) * zoom })), gap = br * 1.98;
		for (let k = 0; k < 14; k++) for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
			const p = at[i], q = at[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01; if (d >= gap) continue;
			const f = (gap - d) / d, pf = p.m === n ? 0 : q.m === n ? 1 : 0.5; p.x -= dx * f * pf; p.y -= dy * f * pf; q.x += dx * f * (1 - pf); q.y += dy * f * (1 - pf);
		}
		for (const { m, x: ax, y: ay } of at) {
			const big = m === n, whole = Math.abs(ay) + br * 0.3 < R && Math.abs(ax) + br * 0.8 < Math.sqrt(R * R - Math.pow(Math.abs(ay) + br * 0.24, 2));
			F.glass.push([m, x + ax, y + ay, br]);
			ball(c, x + ax, y + ay, br * (big ? 1.03 : 0.95), tone(P, m), whole ? pad5(m) : "", { shadow: true, ink: m === GORDO || grp(m) === 0 ? "#fff" : grp(m) === 2 ? "#FFF3DC" : null });
			if (big && n !== GORDO) { c.strokeStyle = P === PAL.day ? "#17110A" : "#FFF8EA"; c.lineWidth = 2.4 * s; c.beginPath(); c.arc(x, y, br * 1.03 + 1 * s, 0, 7); c.stroke(); }
		}
		const sh = c.createRadialGradient(x, y, R * 0.6, x, y, R); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(20,8,0,.38)"); c.fillStyle = sh; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
		const g = c.createLinearGradient(x - R, y - R, x + R, y + R); g.addColorStop(0, P.gold[0]); g.addColorStop(0.35, P.gold[1]); g.addColorStop(0.7, P.gold[2]); g.addColorStop(1, P.gold[1]); c.strokeStyle = g; c.lineWidth = rim; c.beginPath(); c.arc(x, y, R + rim / 2, 0, 7); c.stroke();
		if (open < 0.98) return;
		// what it says: the number, its prize, one plain sentence
		const f1 = F.fs * 1.12, f2 = F.fs * 0.93, w = F.wide ? 250 * s : Math.max(r * 2.1, 104 * s); let ty = y + r + rim + f1 * 1.25; const right = F.right + (F.wide ? 0 : 0), cx = Math.min(x, right - w / 2);
		const yr = run && run.shown, top = run && !run.done ? [`Year ${yr}`] : F.wide ? [head(n)] : [pad5(n), `won ${prize[n] ? eur(prize[n]) : "nothing"}`];
		top.forEach((l, i) => said(c, l, cx, ty + i * f1 * 1.16, `600 ${f1}px ${C.sans}`, P, "center")); ty += (top.length - 1) * f1 * 1.16;
		const small = run && !run.done ? `${eur(yr * 20)} spent` : why(n);
		if (!F.mini) { c.font = `400 ${f2}px ${C.sans}`; for (const l of CD.balance(c, small, w)) { ty += f2 * 1.24; said(c, l, cx, ty, `400 ${f2}px ${C.sans}`, P, "center"); } }
	}

	// the names of the three groups, off the small ones, each on a leader
	function labels(c, F, P, a, pinned, dek) {
		const { cam, L, s, fs } = F, B0 = F.B; c.globalAlpha = a; const e = L.edge, f1 = `600 ${fs * 1.12}px ${C.sans}`, f2 = `400 ${fs * 0.95}px ${C.sans}`, lh = fs * 1.2;
		const tie = (fx, fz, x, y, al) => { const p = cam(fx, 0, fz); c.lineCap = "round"; for (const [st, w] of [[P.halo, 4 * s], [P.ink, 1.3 * s]]) { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x, y); c.stroke(); } c.fillStyle = P.ink; c.beginPath(); c.arc(p[0], p[1], 2.4 * s, 0, 7); c.fill(); };
		const isl = cam(0, 0, L.ic - e[2] * 1.04 / L.st), lo = isl[1] + (F.mini ? fs * 1.45 : fs * 1.9), mid = cam(0, 0, L.ic)[0], apart = fs * 5.9, xl = F.wide ? Math.min(cam(-e[2] * L.st * 1.02, 0, L.ic)[0], mid - apart) : F.B.x + F.B.w * 0.245, xr = F.wide ? Math.max(cam(e[2] * L.st * 1.02, 0, L.ic)[0], mid + apart) : F.B.x + F.B.w * 0.755;   // the two names never touch
		tie(-e[1] * 0.42 * L.st, L.ic - e[1] * 0.45 / L.st, xl, lo - fs * 1.05); tie(e[2] * 0.62 * L.st, L.ic - e[2] * 0.52 / L.st, xr, lo - fs * 1.05);
		said(c, `${nf(G.more)} made money`, xl, lo, f1, P, "center", null, F); if (!F.mini) said(c, `${nf(D.counts.find(q => q.prize === 100).numbers)} of them won €100`, xl, lo + lh, f2, P, "center", null, F);
		said(c, `${nf(G.back)} got €20 back`, xr, lo, f1, P, "center", null, F);
		const nz = L.ic + (L.Df - L.ic) * (F.wide ? 0.42 : 0.5), no = F.wide ? cam(-L.Wf * 0.2, 0, nz) : [B0.x + B0.w * 0.24, cam(0, 0, nz)[1]];
		if (pinned && !F.wide) { c.globalAlpha = 1; return; }
		if (!F.wide) tie(F.ox * 0.5 - 0.1, nz - 0.1, no[0] + 62 * s, no[1] - fs * 0.35);
		said(c, `${nf(G.nothing)} won nothing`, no[0], no[1], f1, P, "center", null, F); if (!F.mini && !dek) said(c, "Each ball is one number", no[0], no[1] + lh, f2, P, "center", null, F);
		if (!F.mini) { const cx = F.wide ? cam(-e[2] * L.st * 1.6, 0, L.ic)[0] : F.B.x + F.B.w * 0.2, cy = Math.max(cam(0, 0, L.ic + e[2] * (F.wide ? 0.15 : 1.05))[1], no[1] + lh + fs * 1.6); tie(-e[0] * 0.95 * L.st, L.ic, cx + (F.wide ? 74 : 36) * s, cy + (F.wide ? -4 : 6) * s); said(c, `${G.over120} won €200 or more`, cx, cy, f1, P, "center", null, F); }
		c.globalAlpha = 1;
	}

	// the front of the stage: one ticket a year
	const TYP = i => i === 18 ? 1 : i === 5 || i === 13 ? 2 : 3;     // 19 average Christmases: one win, about two tickets that pay for themselves
	function apron(c, F, P, st, o) {
		const { B, s, fb, ap, wide } = F; if (!ap) return;
		const g = c.createLinearGradient(0, fb, 0, fb + ap); g.addColorStop(0, P.apron[0]); g.addColorStop(1, P.apron[1]); c.fillStyle = g; c.fillRect(B.x, fb, B.w, ap); c.fillStyle = goldAcross(c, P, B.x, B.x + B.w); c.fillRect(B.x, fb, B.w, 3.5 * s);
		const fn = Math.max(9, Math.round(B.w / (54 * s))), fq = B.w / fn;                    // the footlights, in gilt shells
		for (let i = 0; i < fn; i++) { const x = B.x + fq * (i + 0.5), y = fb + 2 * s, rr = 7 * s; c.fillStyle = P.lamp; c.beginPath(); c.arc(x, y - 0.5 * s, rr * 0.62, Math.PI, 0); c.fill(); c.fillStyle = goldAcross(c, P, x - rr, x + rr); c.beginPath(); c.arc(x, y, rr, 0, Math.PI); c.fill(); }
		const px = wide ? 24 * s : 12 * s, x0 = B.x + px, w = wide ? B.w - 2 * px - (o.form ? 460 * s : 0) : B.w - 2 * px, run = st.run, q = Math.min(w / 19, (o.form ? 40 : 54) * s), y = F.head ? B.y + 63 * s + q * 0.5 : fb + 14 * s + q * 0.55, r = q * 0.46;
		const n = run ? run.shown : 19, from = Math.max(0, n - 19);
		for (let i = 0; i < 19; i++) {
			const x = x0 + q * (i + 0.5);
			if (i >= n) { c.strokeStyle = "rgba(255,240,210,.28)"; c.lineWidth = 1 * s; c.beginPath(); c.arc(x, y, r * 0.8, 0, 7); c.stroke(); continue; }
			const t = run ? 1 : out(clamp(st.row * 1.7 - i * 0.037, 0, 1)); if (t <= 0) continue;
			const m = run ? run.nums[from + i] : -1, k = run ? grp(m) : TYP(i), col = k === 3 ? P.row : k === 2 ? P.tones[2].map(v => v * 1.35) : run && m === GORDO ? P.red : P.tones[1];
			ball(c, lerp(B.x + B.w + r, x, t), y, r, col, r > 15 * s && run ? pad5(m) : "", { shadow: true });
		}
		const f1 = 15.5 * s, f2 = 14.5 * s; let ty = y + r + f1 * 1.45, a, b;
		if (run) {
			const yr = run.shown, last = run.nums[yr - 1], won = run.done && prize[last] > 20;
			a = won ? (st.runs.length > 1 ? `Your waits so far: ${st.runs.slice(-6).join(", ")} years` : "Half of all players win within 13 years") : `Year ${yr}: ${eur(yr * 20)} spent, no win yet`;
			b = won && st.runs.length === 1 ? "Over a third are still waiting after 19" : "Simulated: a random number a year, 2026’s prizes";
		} else { a = "19 Christmases, €380 spent: on average, one ticket pays"; b = "After 19 years, over a third of players still wait"; }
		const put = (t, f, wt, yy) => { c.font = `${wt} ${f}px ${C.sans}`; const m = c.measureText(t).width; if (m > w) { f *= w / m; c.font = `${wt} ${f}px ${C.sans}`; } c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = P.on; c.fillText(t, x0, yy); };
		c.globalAlpha = run ? 1 : clamp(st.row * 3 - 2, 0, 1);
		if (F.head) { put(a, f1, 600, y + r + f1 * 1.12); put(b, f2, 400, fb + ap * 0.68); }
		else if (wide && !o.stack) { put(a, f1, 600, ty); const aw = c.measureText(a).width; if (aw + 24 * s + c.measureText(b).width < w) { c.font = `400 ${f2}px ${C.sans}`; c.fillText(b, x0 + aw + 18 * s, ty); } else put(b, f2, 400, ty + f2 * 1.32); } else { put(a, f1, 600, ty); put(b, f2, 400, ty + f2 * 1.42); }
		c.globalAlpha = 1;
	}

	// ---------- the scene.  st: { pour, row, glass (0..1 each), n, run, runs } ----------
	function scene(c, B, s, k, st, o) {
		const F = frame(B, s, o), P = pal(), L = F.L, K = bake(F, k, o), cam = F.cam;
		c.save(); c.beginPath(); c.rect(B.x, B.y, B.w, B.h); c.clip();
		c.drawImage(K.house, B.x, B.y, B.w, B.h);
		const e = ease(clamp(st.pour, 0, 1));
		drum(c, cam, F.ox, F.zd, P, 0.42 + (1 - out(clamp(st.pour, 0, 1))) * -9, st.pour < 1 ? clamp(1 - st.pour * 1.25, 0, 1) : 0, s, F.DS);
		if (st.pour >= 1) c.drawImage(K.balls, B.x, B.y, B.w, B.h);
		else if (st.pour > 0) {                                    // the pour: a front of real balls rolls out from the drum, the settled floor behind it
			const o0 = cam(F.ox, 0, F.zd - 0.6), rx = B.w * 0.78, ry = (F.fb - o0[1]) * 1.25, rad = e * 1.06, wob = a => 1 + 0.05 * Math.sin(a * 9) + 0.03 * Math.sin(a * 23 + 1);
			const how = (x, y) => Math.hypot((x - o0[0]) / rx, (y - o0[1]) / ry);
			c.save(); c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, rr = Math.max(0.001, rad - 0.05) * wob(a); c.lineTo(o0[0] + Math.cos(a) * rr * rx, o0[1] + Math.sin(a) * rr * ry); } c.closePath(); c.clip(); c.drawImage(K.balls, B.x, B.y, B.w, B.h); c.restore();
			const mouth = [F.ox, 0.9, F.zd - 0.7];
			for (let i = 0; i < 1500; i++) { const n = i * 7919 % N, rest = cam(L.X[n], 0, L.Z[n]), t = clamp((rad + 0.06 - how(rest[0], rest[1])) / 0.13 + (i % 13) / 26, 0, 1); if (t <= 0 || t >= 1) continue; const h = Math.abs(Math.sin(t * 7)) * (1 - t) * 0.5, u = 0.35 + 0.65 * t, q = cam(lerp(mouth[0], L.X[n], u), h + S / 2, lerp(mouth[2], L.Z[n], u)); ball(c, q[0], q[1], Math.max(1.3 * s, q[2] * S * 0.8), tone(P, n)); }
		}
		apron(c, F, P, st, o);
		const la = clamp(st.glass * 2 - 0.6, 0, 1); 
		const pn = st.n < 0 ? GORDO : st.n, po = out(clamp(st.glass, 0, 1)), pr = st.run && st.run.shown ? st.run : null;
		if (st.glass > 0) pointer(c, F, pn, P, po, pr);
		if (la > 0 && !st.run) { labels(c, F, P, la, pn !== GORDO, o.form); if (pn === GORDO) { const g = cam(L.X[GORDO], S / 2, L.Z[GORDO]); ball(c, g[0], g[1], Math.max(2.7 * s, g[2] * S * 0.7), P.red); } }
		if (st.run && st.run.done) {                                // the reader's own wait, large, with the stage dimmed behind it
			const yr = st.run.shown, p = prize[st.run.nums[yr - 1]], fs = F.wide ? 62 * s : Math.min(46 * s, B.w * 0.112), x = F.wide ? cam(0, 0, L.ic)[0] : B.x + 18 * s, y = cam(0, 0, L.ic)[1] - fs * (F.wide ? 1.1 : 0.75);
			c.fillStyle = C.dark ? "rgba(10,6,2,.66)" : "rgba(250,241,222,.74)"; c.fillRect(B.x, F.top, B.w, F.fb - F.top); c.textAlign = F.wide ? "center" : "left"; c.textBaseline = "alphabetic"; c.fillStyle = P.ink; c.font = `600 ${fs}px ${C.sans}`;
			[`${yr} ${yr === 1 ? "year" : "years"}.`, `${eur(yr * 20)} spent.`, `${eur(p)} won.`].forEach((l, i) => c.fillText(l, x, y + i * fs * 1.12));
			const rf = st.run.nums.slice(0, yr).filter(n => prize[n] === 20).length, note = (rf ? `Plus ${eur(rf * 20)} back on the way. ` : "") + "Simulated on 2026’s prizes."; let nfs = F.fs * 1.05; c.font = `400 ${nfs}px ${C.sans}`; const nw = c.measureText(note).width, room = F.wide ? 1e9 : B.w - 34 * s; if (nw > room) nfs *= room / nw; c.font = `400 ${nfs}px ${C.sans}`; c.fillText(note, x, y + 2 * fs * 1.12 + F.fs * 2.1);
		}
		if (st.glass > 0) lens(c, F, pn, P, po, pr);
		c.restore(); return F;
	}

	// ---------- the page ----------
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d"), form = document.getElementById("ask"), num = document.getElementById("num"), playB = document.getElementById("play");
	const q0 = new URLSearchParams(location.search).get("n"), init = /^\d{1,5}$/.test(q0 || "") ? +q0 : -1, still = reduced || init >= 0;
	const st = { pour: still ? 1 : 0, row: still ? 1 : 0, glass: still ? 1 : 0, n: init, run: null, runs: [] };
	let F = null, raf = 0, last = 0, W = 0, H = 0, wait = 0, seen = 0;
	num.placeholder = "Your 5 digits"; 
	const settle = () => { st.pour = st.row = st.glass = 1; };
	function draw(now) {
		raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
		const r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (r.width < 10 || r.height < 10) return;
		if (r.width !== W || r.height !== H) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		let hb = CD.headBox(stage); const mini = !hb && H < 520; form.hidden = mini;
		let moving = false;
		if (st.pour < 1) { st.pour = Math.min(1, st.pour + dt / 2.6); moving = true; }
		if (st.pour > 0.72 && st.row < 1) { st.row = Math.min(1, st.row + dt / 1.3); moving = true; }
		if (st.pour >= 1 && st.glass < 1) { st.glass = Math.min(1, st.glass + dt / 0.7); moving = true; }
		const R = st.run;
		if (R && !R.done) { moving = true; wait -= dt; if (wait <= 0) { R.shown++; if (now - seen > 330) { st.n = R.nums[R.shown - 1]; seen = now; } wait = clamp(0.34 - R.shown * 0.012, 3 / R.nums.length, 0.32); if (R.shown >= R.nums.length) finish(); } }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		F = scene(ctx, { x: 0, y: 0, w: W, h: H }, 1, Math.max(2, dpr), st, { hb, mini, form: !mini });
		if (moving) schedule();
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
	const tell = () => CD.announce(readout().join(" "));
	const readout = () => { if (st.run && st.run.done) { const m = st.run.nums.length, l = st.run.nums[m - 1]; return [`Year ${m}: ${pad5(l)} wins ${eur(prize[l])}`, `After ${eur(m * 20)} in tickets, in a simulation on 2026’s prizes.`]; } return st.n < 0 ? [SENTENCE + "."] : [head(st.n) + ".", why(st.n)]; };
	function finish() { const R = st.run; R.shown = R.nums.length; R.done = true; st.n = R.nums[R.shown - 1]; st.runs.push(R.shown); sync(); playB.textContent = "Play again"; tell(); }
	function play() {
		pick.pin(-1); settle(); num.value = ""; start(1 + Math.floor(Math.random() * 999999)); if (reduced) finish(); schedule();
	}
	function start(seed) {
		const r = rng(seed), nums = []; do nums.push(Math.floor(r() * N)); while (prize[nums[nums.length - 1]] <= 20 && nums.length < 400);
		st.run = { seed, nums, shown: 0, done: false }; wait = 0;
	}
	function clearRun() { st.run = null; st.n = pick.pinned; sync(); schedule(); }
	// the link holds one thing: the pinned number, or the finished run. Written once the kit's own delayed write is past.
	let syncT; function sync() { clearTimeout(syncT); syncT = setTimeout(() => { const u = new URL(location.href), R = st.run && st.run.done; R ? u.searchParams.set("run", st.run.seed) : u.searchParams.delete("run"); !R && pick.pinned >= 0 ? u.searchParams.set("n", pad5(pick.pinned)) : u.searchParams.delete("n"); history.replaceState(null, "", u); }, 190); }
	const pick = CD.selection({ initial: init, key: "n", encode: pad5, onChange: n => { if (st.run && !st.run.done) return; st.n = n; if (n >= 0 && st.run) { st.run = null; sync(); } settle(); tell(); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!F) return pick.pinned; if (st.run && !st.run.done) return -1;
			const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, press = e.type === "pointerdown", L = F.lens;
			if (st.run && !press) return pick.pinned;                // a finished run stays until a press, a key or a number
			if (st.run && press) clearRun();
			if (Math.hypot(x - L.x, y - L.y) < L.r) { if (!press) return pick.pinned; const g = (F.glass || []).find(q => Math.hypot(q[1] - x, q[2] - y) < q[3]); return g ? g[0] : pick.pinned; }
			const f = y < F.fb && y > F.hor && y > F.top ? F.cam.back(x, y) : null, n = f ? F.L.near(f[0], f[1], 0.12) : -1; return n >= 0 ? n : press ? -1 : pick.pinned;
		},
		step: (from, dir) => { if (st.run && !st.run.done) return -1; if (st.run) clearRun(); const m = D.main.map(q => +q.n), i = m.indexOf(from); return i < 0 ? (dir > 0 ? m[from < 0 ? 1 : 0] : m[m.length - 1]) : m[(i + dir + m.length) % m.length]; }
	});
	const find = () => { const v = num.value.replace(/\D/g, ""); if (!v) { num.focus(); return; } if (st.run) clearRun(); const n = +v.slice(0, 5); num.value = pad5(n); pick.pin(n); tell(); schedule(); };
	form.addEventListener("submit", e => { e.preventDefault(); find(); num.blur(); });
	num.addEventListener("input", () => { num.value = num.value.replace(/\D/g, "").slice(0, 5); if (num.value.length === 5) find(); });
	playB.addEventListener("click", play);
	cv.addEventListener("keydown", e => { if (e.key === "Escape" || e.key === "Home") { if (st.run) clearRun(); num.value = ""; tell(); schedule(); } });
	if (init >= 0) num.value = pad5(init);
	const seed0 = +new URLSearchParams(location.search).get("run"); if (init < 0 && seed0 >= 1 && seed0 < 1e6 && Number.isInteger(seed0)) { settle(); start(seed0); finish(); } else tell();
	cv.style.cursor = "crosshair";
	new ResizeObserver(schedule).observe(stage); document.addEventListener("cd-theme", schedule); stage.addEventListener("cd:chart", schedule);
	Promise.all([`600 20px ${C.sans}`, `400 15px ${C.sans}`, `700 15px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule); schedule();

	// ---------- the shared image: the finished stage with the sentence written in ----------
	function exportDraw(c, x, y, w, h, u) {
		const s = u * 1.62, wide = w > h * 1.3, est = { pour: 1, row: 1, glass: 1, n: st.n, run: st.run && st.run.done ? st.run : null, runs: [0] }, P = pal(); if (st.run && !st.run.done) est.n = -1;
		if (wide) {
			const tw = w * 0.35, fs = clamp(w / 26.5, 18 * s, 62 * s); c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink; c.textAlign = "left"; c.textBaseline = "alphabetic";
			CD.wrap(c, SENTENCE, tw).forEach((l, i) => c.fillText(l, x, y + fs * 0.86 + i * fs * 1.12));
			scene(c, { x: x + tw + 14 * s, y, w: w - tw - 14 * s, h }, s, 2.4, est, { form: false, few: true });
		} else {
			const fs = clamp(w / 20.5, 18 * s, 48 * s); c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink; c.textAlign = "left"; c.textBaseline = "alphabetic"; const lines = CD.balance(c, SENTENCE, w);
			lines.forEach((l, i) => c.fillText(l, x, y + fs * 0.86 + i * fs * 1.14)); const top = y + lines.length * fs * 1.14 + 14 * s;
			scene(c, { x, y: top, w, h: y + h - top }, s, 2.4, est, { form: false });
		}
	}
	CD.exporter = { readout, draw: exportDraw };
})();
