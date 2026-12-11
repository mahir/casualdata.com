// 2026-12-11 — the grocery shelf. Every grocery item in the US consumer price index (the most detailed rows under
// Food at home in BLS table 2, November 2026) stands on one of six shelves, the six BLS groups. Each item is a small
// flat drawing of the product, lifted above its shelf by its price rise from November 2025 to November 2026, or hung
// below it by its fall, on one scale for every shelf. Its width follows its weight in the index (square root); items
// BLS publishes no weight for are drawn narrow. A dashed line on every shelf is the whole basket, +3.1%. One red
// thing: tomatoes. Eggs and butter, the deepest falls, are in ink. Each aisle has its own colour, named by the
// shelf labels (and the key under the title on wide screens). Picking an item reads it; only the pinned one goes in
// the URL (?i=tomatoes).
(function () {
	const C = CD.colors, D = window.SHELF;
	const IT = D.items, n = IT.length, BASKET = D.basket.y;
	const TOM = IT.findIndex(o => o.id === "tomatoes");
	const INK_ITEMS = new Set(["eggs", "butter"]);
	// each aisle's colour, by day and by night (DESIGN.md, "The Colour and Medium Rule"); named on every shelf label
	const AISLE = {
		bakery: ["#94690F", "#DDB45A"], meat: ["#8E4A7E", "#D193C3"], dairy: ["#3D6FAE", "#8DB6E4"],
		produce: ["#3B8546", "#7DC583"], drinks: ["#7A5434", "#C99D74"], pantry: ["#66627A", "#ABA7BF"]
	};
	const col = sh => AISLE[sh][C.dark ? 1 : 0];
	const SHELVES = D.shelves.map(sh => ({ ...sh, items: IT.map((o, i) => o.shelf === sh.id ? i : -1).filter(i => i >= 0) }));
	const WMAX = Math.max(...IT.map(o => o.w || 0));
	const fw = o => o.w == null ? 0.42 : 0.5 + 0.5 * Math.sqrt(o.w / WMAX);     // width share of the slot
	const pct = v => (v > 0 ? "+" : v < 0 ? "−" : "") + (Math.abs(v) >= 20 ? Math.round(Math.abs(v)) : Math.abs(v).toFixed(1)) + "%";
	const SENTENCE = "Tomatoes +24%, the biggest rise of any US grocery item in the year to November 2026. Eggs −12%. The basket +3.1%.";
	const SMALL = "Every grocery item in the US consumer price index on its shelf, lifted or sunk by its price change from November 2025 to November 2026. Dashed line: the whole basket. US Bureau of Labor Statistics.";

	// the items that always carry a label (the rest on touch): tomatoes, eggs, butter, and each shelf's highest and lowest
	const ALWAYS = new Set([TOM, ...IT.map((o, i) => INK_ITEMS.has(o.id) ? i : -1).filter(i => i >= 0)]);
	for (const sh of SHELVES) {
		const by = [...sh.items].sort((a, b) => IT[b].y - IT[a].y);
		ALWAYS.add(by[0]); if (by[1] != null && IT[by[1]].y >= 7) ALWAYS.add(by[1]);
		if (IT[by[by.length - 1]].y <= -2) ALWAYS.add(by[by.length - 1]);
	}
	// label priority: the further from zero, the sooner
	const PRIO = [...ALWAYS].sort((a, b) => (b === TOM) - (a === TOM) || Math.abs(IT[b].y) - Math.abs(IT[a].y));

	let sel = -1;
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
	const ease = t => 1 - Math.pow(1 - t, 3);

	function reading(i) {
		const o = IT[i];
		const head = `${o.name} ${pct(o.y)} in a year`;
		const m = o.sa != null ? o.sa : o.m, adj = o.sa != null ? "seasonally adjusted" : "not seasonally adjusted";
		let body = m === 0 ? `No change from October to November (${adj}).`
			: `${m > 0 ? "Up" : "Down"} ${Math.abs(m).toFixed(1)}% from October to November ${i === TOM ? "alone " : ""}(${adj}).`;
		if (o.partOf) body += ` Part of “${o.partOf}”, from a smaller sample.`;
		else if (o.special) body += " Measured from a smaller sample.";
		return [head, body];
	}
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel);

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}

	// ---------- the products ----------
	// (x, b): the centre of the bottom edge; w, h: the box; f: fill; p: the detail colour
	function product(ctx, kind, x, b, w, h, f, p, s) {
		const L = x - w / 2, T = b - h, R = x + w / 2;
		const lw = Math.max(1, 1.1 * s);
		ctx.fillStyle = f; ctx.strokeStyle = p; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = "round";
		const rr = (x0, y0, ww, hh, r) => { ctx.beginPath(); ctx.roundRect(x0, y0, ww, hh, Math.min(r, ww / 2, hh / 2)); };
		const line = (...pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) ctx.lineTo(pts[k], pts[k + 1]); ctx.stroke(); };
		switch (kind) {
			case "bag": {             // a paper bag, folded top
				ctx.beginPath(); ctx.moveTo(L + w * 0.08, b); ctx.lineTo(L, T + h * 0.18); ctx.lineTo(L + w * 0.12, T); ctx.lineTo(R - w * 0.12, T); ctx.lineTo(R, T + h * 0.18); ctx.lineTo(R - w * 0.08, b); ctx.closePath(); ctx.fill();
				line(L + w * 0.06, T + h * 0.24, R - w * 0.06, T + h * 0.24); break;
			}
			case "box": rr(L, T, w, h, 1.5 * s); ctx.fill(); line(L + w * 0.2, T + h * 0.35, R - w * 0.2, T + h * 0.35); line(L + w * 0.2, T + h * 0.55, R - w * 0.35, T + h * 0.55); break;
			case "loaf": {            // a loaf with a domed top and score marks
				ctx.beginPath(); ctx.moveTo(L, b); ctx.lineTo(L, T + h * 0.4); ctx.quadraticCurveTo(L, T, x, T); ctx.quadraticCurveTo(R, T, R, T + h * 0.4); ctx.lineTo(R, b); ctx.closePath(); ctx.fill();
				for (const k of [0.3, 0.5, 0.7]) line(L + w * k - w * 0.05, T + h * 0.22, L + w * k + w * 0.05, T + h * 0.42); break;
			}
			case "cake": rr(L, T + h * 0.3, w, h * 0.7, 2 * s); ctx.fill(); rr(L + w * 0.15, T, w * 0.7, h * 0.36, 2 * s); ctx.fill(); line(L, T + h * 0.62, R, T + h * 0.62); break;
			case "tray": {            // a meat tray: a shallow tray and a cut on it
				rr(L, b - h * 0.32, w, h * 0.32, 1.5 * s); ctx.fill();
				ctx.beginPath(); ctx.moveTo(L + w * 0.1, b - h * 0.3); ctx.bezierCurveTo(L, T + h * 0.1, x, T - h * 0.05, R - w * 0.12, T + h * 0.25); ctx.bezierCurveTo(R + w * 0.02, T + h * 0.5, R - w * 0.1, b - h * 0.3, R - w * 0.1, b - h * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
				ctx.beginPath(); ctx.moveTo(L + w * 0.25, b - h * 0.42); ctx.quadraticCurveTo(x, T + h * 0.2, R - w * 0.25, T + h * 0.35); ctx.stroke(); break;
			}
			case "fish": {
				ctx.beginPath(); ctx.ellipse(x - w * 0.08, b - h * 0.5, w * 0.38, h * 0.34, 0, 0, Math.PI * 2); ctx.fill();
				ctx.beginPath(); ctx.moveTo(x + w * 0.22, b - h * 0.5); ctx.lineTo(R, b - h * 0.85); ctx.lineTo(R, b - h * 0.15); ctx.closePath(); ctx.fill();
				ctx.fillStyle = p; ctx.beginPath(); ctx.arc(x - w * 0.3, b - h * 0.56, Math.max(1, 1.3 * s), 0, 7); ctx.fill(); break;
			}
			case "can": rr(L, T, w, h, 2 * s); ctx.fill(); line(L, T + h * 0.15, R, T + h * 0.15); line(L, b - h * 0.15, R, b - h * 0.15); rr(L + w * 0.18, T + h * 0.36, w * 0.64, h * 0.28, 1 * s); ctx.stroke(); break;
			case "eggs": {            // an egg box, its lid open on a row of eggs
				rr(L, b - h * 0.45, w, h * 0.45, 2 * s); ctx.fill();
				const m = Math.max(2, Math.round(w / (7 * s))), r = Math.min(w / m / 2 * 0.9, h * 0.3);
				for (let k = 0; k < m; k++) { ctx.beginPath(); ctx.ellipse(L + (k + 0.5) * w / m, b - h * 0.45, r, r * 1.25, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
				break;
			}
			case "carton": {          // a milk or juice carton, gable top
				ctx.beginPath(); ctx.moveTo(L, b); ctx.lineTo(L, T + h * 0.3); ctx.lineTo(L + w * 0.25, T + h * 0.05); ctx.lineTo(R - w * 0.25, T + h * 0.05); ctx.lineTo(R, T + h * 0.3); ctx.lineTo(R, b); ctx.closePath(); ctx.fill();
				rr(L + w * 0.3, T - h * 0.02, w * 0.4, h * 0.1, 0.5 * s); ctx.fill(); line(L, T + h * 0.3, R, T + h * 0.3); break;
			}
			case "wedge": ctx.beginPath(); ctx.moveTo(L, b); ctx.lineTo(L, T + h * 0.45); ctx.lineTo(R, T + h * 0.1); ctx.lineTo(R, b); ctx.closePath(); ctx.fill();
				for (const [a, c] of [[0.3, 0.7], [0.65, 0.55], [0.5, 0.85]]) { ctx.beginPath(); ctx.arc(L + w * a, T + h * c, Math.max(1, w * 0.07), 0, 7); ctx.stroke(); } break;
			case "tub": ctx.beginPath(); ctx.moveTo(L, T + h * 0.2); ctx.lineTo(L + w * 0.1, b); ctx.lineTo(R - w * 0.1, b); ctx.lineTo(R, T + h * 0.2); ctx.closePath(); ctx.fill();
				rr(L - w * 0.03, T, w * 1.06, h * 0.22, 1.5 * s); ctx.fill(); line(L + w * 0.1, T + h * 0.22, R - w * 0.1, T + h * 0.22); break;
			case "round": {           // loose produce: a round fruit with a stalk and a leaf
				const r = Math.min(w / 2, h * 0.45);
				ctx.beginPath(); ctx.arc(x, b - r, r, 0, Math.PI * 2); ctx.fill();
				ctx.strokeStyle = f; line(x, b - 2 * r + r * 0.1, x - r * 0.1, b - 2 * r - r * 0.3);
				ctx.beginPath(); ctx.ellipse(x + r * 0.3, b - 2 * r - r * 0.12, r * 0.3, r * 0.13, -0.5, 0, Math.PI * 2); ctx.fill();
				ctx.strokeStyle = p; ctx.beginPath(); ctx.arc(x - r * 0.35, b - r * 1.2, r * 0.3, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke(); break;
			}
			case "banana": ctx.beginPath(); ctx.moveTo(L, T + h * 0.25); ctx.quadraticCurveTo(L + w * 0.1, b, R, b - h * 0.2); ctx.quadraticCurveTo(L + w * 0.35, b - h * 0.32, L + w * 0.25, T + h * 0.15); ctx.closePath(); ctx.fill();
				line(L, T + h * 0.25, L + w * 0.1, T + h * 0.05); break;
			case "leaf": {            // a head of lettuce or leafy veg
				ctx.beginPath(); ctx.ellipse(x, b - h * 0.45, w / 2, h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
				line(x, b - h * 0.05, x, b - h * 0.75); line(x, b - h * 0.35, x - w * 0.25, b - h * 0.6); line(x, b - h * 0.3, x + w * 0.25, b - h * 0.55); break;
			}
			case "bottle": {
				const nw = w * 0.32;
				ctx.beginPath(); ctx.moveTo(L, b); ctx.lineTo(L, T + h * 0.45); ctx.quadraticCurveTo(L, T + h * 0.25, x - nw / 2, T + h * 0.18); ctx.lineTo(x - nw / 2, T); ctx.lineTo(x + nw / 2, T); ctx.lineTo(x + nw / 2, T + h * 0.18); ctx.quadraticCurveTo(R, T + h * 0.25, R, T + h * 0.45); ctx.lineTo(R, b); ctx.closePath(); ctx.fill();
				rr(L + w * 0.12, T + h * 0.55, w * 0.76, h * 0.25, 1 * s); ctx.stroke(); break;
			}
			case "jar": rr(L, T + h * 0.18, w, h * 0.82, 3 * s); ctx.fill(); rr(L + w * 0.08, T, w * 0.84, h * 0.2, 1 * s); ctx.fill(); ctx.stroke(); rr(L + w * 0.15, T + h * 0.45, w * 0.7, h * 0.3, 1 * s); ctx.stroke(); break;
			case "bar": rr(L, T + h * 0.35, w, h * 0.65, 1.5 * s); ctx.fill(); line(L + w * 0.33, T + h * 0.35, L + w * 0.33, b); line(L + w * 0.66, T + h * 0.35, L + w * 0.66, b); break;
			default: rr(L, T, w, h, 2 * s); ctx.fill();
		}
	}

	// ---------- the layout ----------
	// cap: the most items on one shelf line (Infinity: one line per shelf). Returns the lines and the scale.
	function layout(X, Y, W, H, s, cap, uWant) {
		const lines = [];
		// on a phone the produce shelf comes first, so tomatoes is on the first screen
		const order = cap < Infinity ? [SHELVES[3], ...SHELVES.filter((_, k) => k !== 3)] : SHELVES;
		for (const sh of order) {
			const k = Math.ceil(sh.items.length / Math.min(cap, sh.items.length)), per = Math.ceil(sh.items.length / k);
			for (let j = 0; j < k; j++) {
				const its = sh.items.slice(j * per, (j + 1) * per);
				lines.push({ sh, first: j === 0, its, up: Math.max(BASKET, ...its.map(i => IT[i].y)), down: Math.max(0, ...its.map(i => -IT[i].y)) });
			}
		}
		const most = Math.max(...lines.map(l => l.its.length));
		const slot = W / most;
		let iconH = clamp(slot * 0.72, 11 * s, 42 * s);
		const top = 32 * s, plank = 4 * s, gap = 6 * s, under = 34 * s;
		const fixedOf = l => top + iconH + plank + (l.down > 0 ? iconH * 0.9 + under : 0) + gap;
		let fixed = lines.reduce((a, l) => a + fixedOf(l), 0), range = lines.reduce((a, l) => a + l.up + l.down, 0);
		let u = uWant != null ? uWant : (H - fixed) / range;
		if (uWant == null && u < 2.2 * s) {
			// a small picture (the home grid): shrink the products and the room for words until the lift has room
			// the products keep most of their size; the room for words and gaps gives way first
			iconH *= 0.72;
			const icons = lines.reduce((a, l) => a + 16 * s + iconH + (l.down > 0 ? iconH * 0.9 : 0), 0);   // 16 px each for the shelf's name
			const pads = lines.reduce((a, l) => a + plank + gap + (l.down > 0 ? under : 0), 0);
			const sq = clamp((H - 1.4 * s * range - icons) / pads, 0.08, 1);
			fixed = icons + pads * sq; u = Math.max(0.5 * s, (H - fixed) / range);
			lines.forEach(l => l.sq = sq);
		}
		u = Math.min(u, 7.5 * s);
		const need = fixed + u * range;
		let y = Y + Math.max(0, (H - need) / 2) * (uWant != null ? 0 : 0.5);
		for (const l of lines) {
			const sq = l.sq || 1;
			l.top = y; l.plank = y + (l.sq ? 16 * s : top) + iconH + u * l.up;
			l.bottom = l.plank + plank * sq + (l.down > 0 ? u * l.down + iconH * 0.9 + under * sq : 0) + gap * sq;
			l.x0 = X; l.x1 = X + W; l.slot = slot;
			y = l.bottom;
		}
		return { lines, u, iconH, slot, need, s, plankW: plank, y0: lines[0].top, y1: lines[lines.length - 1].bottom };
	}

	// ---------- the drawing ----------
	function plot(ctx, L, s, pick, g, opts = {}) {
		const P = [];                       // where each item is drawn: {cx, b (bottom), w, h, hang}
		const dim = pick >= 0;
		const labels = [];                  // placed label boxes
		const avoid = [];
		// shelves: plank, the shelf name with its colour, the basket line
		ctx.textBaseline = "alphabetic";
		for (const l of L.lines) {
			const c = col(l.sh.id);
			ctx.fillStyle = C.ink3; ctx.fillRect(l.x0, l.plank, l.x1 - l.x0, Math.max(1, L.plankW * (l.sq || 1)));
			if (l.first) {
				const fs = Math.max(11.5 * s, 11.5 * s * (l.sq || 1));
				ctx.font = `400 ${fs}px ${C.mono}`; ctx.textAlign = "left";
				const tx = l.x0 + 14 * s, ty = l.top + (l.sq ? 12.5 * s : 16 * s);
				ctx.fillStyle = c; ctx.fillRect(l.x0, ty - fs * 0.72, 9 * s, 9 * s);
				ctx.fillStyle = C.ink2; const name = l.sh.name.toUpperCase();
				ctx.fillText(name, tx, ty);
				avoid.push({ x: l.x0, y: ty - fs, w: ctx.measureText(name).width + 14 * s + 6 * s, h: fs * 1.3 });
			}
			// the whole basket, +3.1%: a dashed line across the shelf
			const by = l.plank - L.u * BASKET * ease(clamp(g * 1.3, 0, 1));
			ctx.strokeStyle = C.ink2; ctx.lineWidth = Math.max(1, s); ctx.setLineDash([4 * s, 4 * s]);
			ctx.beginPath(); ctx.moveTo(l.x0, by); ctx.lineTo(l.x1, by); ctx.stroke(); ctx.setLineDash([]);
		}
		// the items
		for (const l of L.lines) {
			l.its.forEach((i, j) => {
				const o = IT[i], sp = Math.min((l.x1 - l.x0) / l.its.length, l.slot * 1.9), cx = l.x0 + (j + 0.5) * sp;
				const ord = (L.lines.indexOf(l) * 0.04 + j / l.its.length * 0.25);
				const t = ease(clamp((g - ord) / 0.6, 0, 1));
				const v = o.y * t;
				const w = l.slot * 0.84 * fw(o), h = L.iconH * (0.72 + 0.28 * fw(o));
				const hang = v < 0;
				const b = hang ? l.plank + L.plankW * (l.sq || 1) + L.u * -v + h : l.plank - L.u * v;
				P[i] = { cx, b, w, h, hang, l, top: b - h, sp };
				const fill = i === TOM ? C.red : INK_ITEMS.has(o.id) ? C.ink : col(o.shelf);
				ctx.globalAlpha = dim && i !== pick ? 0.28 : 1;
				// the stem from the shelf to the item
				if (Math.abs(v) * L.u > 1.5 * s) {
					ctx.strokeStyle = fill; ctx.lineWidth = Math.max(1, 1.2 * s);
					ctx.beginPath(); ctx.moveTo(cx, hang ? l.plank + L.plankW : l.plank); ctx.lineTo(cx, hang ? b - h : b); ctx.stroke();
				}
				product(ctx, o.shape, cx, b, w, h, fill, C.paper, s * (l.sq || 1));
				avoid.push({ x: cx - w / 2, y: b - h, w, h });
			});
		}
		ctx.globalAlpha = 1;
		// labels: a name and a number over the item (under it for a fall), never on another label or product
		const lab = clamp((g - 0.75) / 0.25, 0, 1);
		const tight = (L.lines[0].sq || 1) < 0.6;          // a small picture: only the red item is named
		if (lab > 0 && !opts.noLabels) {
			ctx.globalAlpha = lab;
			const order = tight ? [TOM] : pick >= 0 ? [pick, ...PRIO.filter(i => i !== pick)] : PRIO;
			for (const i of order) {
				const o = IT[i], p = P[i], red = i === TOM;
				if (!p) continue;
				const nf = Math.max(11.5 * s, (red ? 14 : 12.5) * s), vf = red ? Math.max(14 * s, Math.min(28 * s, L.iconH * 0.9)) : nf;
				ctx.font = `600 ${nf}px ${C.sans}`; const wn = ctx.measureText(o.name).width;
				ctx.font = `${red ? 600 : 400} ${vf}px ${C.sans}`; const val = red ? "+24%" : pct(o.y), wv = ctx.measureText(val).width;
				const bw = Math.max(wn, wv), bh = nf * 1.15 + vf * 1.1;
				const tries = p.hang ? [p.b + 4 * s, p.b + 4 * s + bh * 0.5] : [p.top - bh - 3 * s, p.top - bh - 3 * s - bh * 0.6];
				const xs = [p.cx - bw / 2, p.cx + p.w / 2 + 4 * s, p.cx - p.w / 2 - 4 * s - bw];
				let at = null;
				for (const y0 of tries) {
					for (const x0 of xs) {
						const r = { x: clamp(x0, p.l.x0, p.l.x1 - bw), y: y0, w: bw, h: bh };
						const hit = r.y < L.y0 || r.y + r.h > L.y1 || [...labels, ...avoid].some(a => r.x < a.x + a.w && a.x < r.x + r.w && r.y < a.y + a.h && a.y < r.y + r.h);
						if (!hit) { at = r; break; }
					}
					if (at) break;
				}
				if (!at && (red || i === pick || INK_ITEMS.has(o.id))) at = { x: clamp(p.cx - bw / 2, p.l.x0, p.l.x1 - bw), y: clamp(tries[0], L.y0, L.y1 - bh), w: bw, h: bh };
				if (!at) continue;
				at.i = i; labels.push(at);
				const tx = at.x + bw / 2;
				ctx.textAlign = "center";
				ctx.font = `600 ${nf}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(o.name, tx, at.y + nf * 0.9);
				ctx.font = `${red ? 600 : 400} ${vf}px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink2; ctx.fillText(val, tx, at.y + nf * 1.15 + vf * 0.92);
			}
			ctx.globalAlpha = 1;
		}
		// the basket's own label, once, at the right end of the first shelf
		if (!opts.noLabels && !tight) {
			const l = L.lines[0], by = l.plank - L.u * BASKET;
			ctx.globalAlpha = lab; ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.textAlign = "right"; ctx.fillStyle = C.ink2;
			const t = "BASKET +3.1%", tw = ctx.measureText(t).width;
			const r = { x: l.x1 - tw, y: by - 16 * s, w: tw, h: 13 * s };
			if (![...labels, ...avoid].some(a => r.x < a.x + a.w && a.x < r.x + r.w && r.y < a.y + a.h && a.y < r.y + r.h)) ctx.fillText(t, l.x1, by - 5 * s);
			ctx.globalAlpha = 1;
		}
		return { P, L, labels };
	}

	// the reading: a chip beside the item, its name and change, then one plain sentence
	function chip(ctx, lay, i, s, box) {
		const p = lay.P[i]; if (!p) return;
		const r = reading(i), pad = 10 * s, maxw = Math.min(300 * s, box.w - 8 * s);
		ctx.font = `400 ${14 * s}px ${C.sans}`; const body = wrap(ctx, r[1], maxw - pad * 2);
		ctx.font = `600 ${17 * s}px ${C.sans}`; const head = wrap(ctx, r[0], maxw - pad * 2);
		const w = Math.min(maxw, Math.max(...head.map(t => ctx.measureText(t).width), ...(ctx.font = `400 ${14 * s}px ${C.sans}`, body.map(t => ctx.measureText(t).width))) + pad * 2);
		const h = pad * 2 + head.length * 21 * s + 4 * s + body.length * 19 * s;
		const cy = p.hang ? p.b - p.h / 2 : p.top + p.h / 2;
		const spots = [{ x: p.cx + p.w / 2 + 12 * s, y: cy - h / 2 }, { x: p.cx - p.w / 2 - 12 * s - w, y: cy - h / 2 },
			{ x: p.cx - w / 2, y: p.top - h - 10 * s }, { x: p.cx - w / 2, y: p.b + 10 * s }]
			.map(c => ({ x: clamp(c.x, box.x + 4 * s, box.x + box.w - w - 4 * s), y: clamp(c.y, box.y + 4 * s, box.y + box.h - h - 4 * s) }));
		const covers = c => (p.cx + p.w / 2 > c.x && p.cx - p.w / 2 < c.x + w && p.b > c.y && p.top < c.y + h ? 100 : 0)
			+ 2 * lay.labels.filter(a => a.i === i && c.x < a.x + a.w && a.x < c.x + w && c.y < a.y + a.h && a.y < c.y + h).length + lay.labels.filter(a => a.i !== i && c.x < a.x + a.w && a.x < c.x + w && c.y < a.y + a.h && a.y < c.y + h).length;
		const at = spots.find(c => covers(c) === 0) || spots.reduce((b, c) => covers(c) < covers(b) ? c : b);
		ctx.fillStyle = C.ink; ctx.fillRect(at.x, at.y, w, h);
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = C.paper;
		ctx.font = `600 ${17 * s}px ${C.sans}`; head.forEach((t, k) => ctx.fillText(t, at.x + pad, at.y + pad + 15 * s + k * 21 * s));
		ctx.font = `400 ${14 * s}px ${C.sans}`; body.forEach((t, k) => ctx.fillText(t, at.x + pad, at.y + pad + head.length * 21 * s + 4 * s + 13 * s + k * 19 * s));
	}

	// the key under the title on wide screens: the six aisles and the dashed line
	function key(ctx, x, y, w, s) {
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `400 ${11.5 * s}px ${C.mono}`;
		let yy = y;
		ctx.strokeStyle = C.ink2; ctx.lineWidth = Math.max(1, s); ctx.setLineDash([4 * s, 4 * s]);
		ctx.beginPath(); ctx.moveTo(x, yy - 4 * s); ctx.lineTo(x + 26 * s, yy - 4 * s); ctx.stroke(); ctx.setLineDash([]);
		ctx.fillStyle = C.ink2; ctx.fillText("THE WHOLE BASKET, +3.1%", x + 34 * s, yy);
		yy += 22 * s;
		ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x + 13 * s, yy - 4 * s, 6 * s, 0, 7); ctx.fill();
		ctx.fillStyle = C.ink2; ctx.fillText("TOMATOES, +24%", x + 34 * s, yy);
		yy += 22 * s;
		ctx.fillStyle = C.ink; ctx.fillRect(x + 7 * s, yy - 10 * s, 12 * s, 12 * s);
		ctx.fillStyle = C.ink2; ctx.fillText("EGGS AND BUTTER, THE DEEPEST FALLS", x + 34 * s, yy);
		return yy;
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		if (!page) {
			// a shared image: the sentence, one small line, and the shelves
			const wide = w > h * 1.3, cw = wide ? w * 0.3 : w;
			const fs = wide ? Math.min(32 * s, w / 26) : Math.max(20 * s, Math.min(30 * s, w / 22));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			const lines = wrap(ctx, SENTENCE, cw);
			lines.forEach((l, i) => {
				ctx.fillStyle = i === 0 || l.startsWith("Tomatoes") ? C.ink : C.ink;
				ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.18);
			});
			let used = lines.length * fs * 1.18 + 12 * s;
			ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
			const sm = wrap(ctx, SMALL, cw);
			sm.forEach((l, i) => ctx.fillText(l, x, y + used + 12 * s + i * 16 * s));
			used += sm.length * 16 * s + 26 * s;
			const L = wide ? layout(x + cw + 28 * s, y, w - cw - 28 * s, h, s, Infinity) : layout(x, y + used, w, h - used, s, Infinity);
			plot(ctx, L, s, -1, 1);
			return null;
		}
		const head = page.head;
		let L, box;
		if (head) {
			// wide: the shelves beside the title block, the key under it
			const ax = head.x + head.w + 36 * s, aw = x + w - ax - 16 * s;
			key(ctx, head.x, head.y + head.h + 34 * s, head.w, s);
			L = layout(ax, y + 10 * s, aw, h - 20 * s, s, Infinity);
			box = { x: ax, y, w: aw, h };
		} else {
			const gut = Math.max(12 * s, page.gut);
			const cap = w >= 440 * s ? Infinity : Math.max(5, Math.floor((w - 2 * gut) / (46 * s)));
			if (cap === Infinity) L = layout(x + gut, y + 6 * s, w - 2 * gut, h - 12 * s, s, cap);
			else {
				const probe = layout(x + gut, y + 6 * s, w - 2 * gut, h - 12 * s, s, cap, 3.4 * s);
				// the stage is about to grow to fit: draw nothing now, the next frame draws at the new height
				if (page.need && page.need(probe.need + 12 * s) && h < probe.need) return null;
				L = layout(x + gut, y + 6 * s, w - 2 * gut, h - 12 * s, s, cap);
			}
			box = { x, y, w, h };
		}
		const lay = plot(ctx, L, s, sel, grow);
		if (sel >= 0) chip(ctx, lay, sel, s, box);
		return lay;
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let lay = null, W = 0, Hh = 0, raf = 0, needH = 0;
	// on a phone the shelves need more height than the screen: the stage grows and the page scrolls
	const need = px => {
		const v = Math.ceil(px);
		if (Math.abs(v - needH) > 2) { needH = v; document.body.style.setProperty("--stage-min", v + "px"); schedule(); return true; }
		return false;
	};
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		const head = CD.headBox(stage);
		if (head && needH) { needH = 0; document.body.style.removeProperty("--stage-min"); }
		lay = draw(ctx, 0, 0, W, Hh, 1, false, { head, gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0, dpr, need });
		CD.announce(readout().join(". "));
	}
	function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `400 14px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);

	cv.setAttribute("aria-label", `A grocery shelving unit with six shelves: ${D.shelves.map(s => s.name.toLowerCase()).join(", ")}. Each of ${n} grocery items in the US consumer price index stands raised above its shelf or hangs below it by its price change from November 2025 to November 2026. Tomatoes, in red, stand far above everything else at +24%. Lettuce is next at +11.7%. Eggs hang lowest at −11.8%, then butter at −8.4%. A dashed line on every shelf marks the whole grocery basket, +3.1%. Use the arrow keys to step through the items shelf by shelf and hear each one; Escape or Home goes back.`);

	// ?i=tomatoes: an item; nothing is the overview
	const i0 = IT.findIndex(o => o.id === CD.state.get("i"));
	sel = i0;
	const ORDER = SHELVES.flatMap(sh => sh.items);
	const pick = CD.selection({ initial: sel, key: "i", encode: i => IT[i].id, onChange: i => { sel = i; if (i >= 0) grow = 1; schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!lay) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			let best = -1, bd = Infinity;
			lay.P.forEach((p, i) => {
				if (!p) return;
				const half = p.sp / 2;
				const y0 = Math.min(p.top, p.l.plank) - 6, y1 = Math.max(p.b, p.l.plank) + 6;
				if (Math.abs(mx - p.cx) > half || my < y0 || my > y1) return;
				const d = Math.abs(mx - p.cx) + Math.max(0, p.top - my, my - p.b) * 0.5;
				if (d < bd) { bd = d; best = i; }
			});
			if (best < 0) {
				const l = lay.L.lines.find(l => my >= l.top && my < l.bottom);
				if (l) for (const i of l.its) { const p = lay.P[i], d = Math.abs(mx - p.cx); if (p && d < bd && d < p.sp) { bd = d; best = i; } }
			}
			return e.type === "pointerdown" && best === pick.pinned ? -1 : best;
		},
		step: (from, dir) => {
			if (from < 0) return dir > 0 ? ORDER[0] : ORDER[n - 1];
			return ORDER[(ORDER.indexOf(from) + dir + n) % n];
		}
	});
	if (sel >= 0) grow = 1;
	if (grow < 1) {
		const t0 = performance.now() + 250;
		const step = t => { grow = sel >= 0 || grow >= 1 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1500)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel; grow = 1; sel = -1; draw(c, x, y, w, h, u * (w > h * 1.3 ? 1.5 : 1.45), true, null); grow = g; sel = sv; } };
})();
