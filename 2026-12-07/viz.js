// casualdata daily, 7 December 2026: one light for each name on a list of those killed at Pearl Harbor,
// the USS Arizona's 1,177 in red inside the outline of the ship, which the reader scrolls at its real length.
// An experiment night (README, "Experiment nights"): the stage is a scroller, the canvas stays put (sticky) and
// draws from the scroll position. The first screen of scroll zooms from the overview (every place, every light)
// into the hull, then the reader travels 185.3 m from bow to stern at a fixed number of pixels per metre (the
// length is to scale; the width is not, and the page never claims it is), and the last screen pulls back.
// The lights are in the list's (alphabetical) order, never where a man fell or lies.
(() => {
	const D = window.CD_DATA, C = CD.colors;
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), spacer = document.getElementById("spacer");
	const ctx = cv.getContext("2d");
	const P = D.people, G = D.groups, X = D.context;
	const LEN = X.length.metres;                               // 185.3 m
	// the scene's own palette, in the reader's theme (the owner, 7 Dec: experiments follow day and night too):
	// by night dark water and pale type, by day white water, a warm pale hull and ink; the kit's red in each
	let WATER, HULL, INSIDE, PALE, DIM, GRAVE, BOX, BOXLINE, RED;
	function palette() {
		RED = C.red;
		if (C.dark) { WATER = "#0B0F14"; HULL = "#9A9384"; INSIDE = "#121820"; PALE = "#E9E2CF"; DIM = "#8F8A7E"; GRAVE = "#3A1812"; BOX = "rgba(11,15,20,0.9)"; BOXLINE = "154,147,132"; }
		else { WATER = "#FFFFFF"; HULL = "#8A8273"; INSIDE = "#F1EEE7"; PALE = "#1D1B17"; DIM = "#6B665B"; GRAVE = "#E7C9BE"; BOX = "rgba(255,255,255,0.92)"; BOXLINE = "138,130,115"; }
	}
	palette();
	const SENTENCE = "1,177 men died on the USS Arizona on 7 December 1941. More than 900 are still inside it.";
	const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

	// ---------- the readings: rank codes as the list writes them, spelled out where they are certain ----------
	const SVC = { N: "US Navy", NR: "US Navy Reserve", A: "US Army", AR: "US Army Reserve", M: "US Marine Corps", MR: "US Marine Corps Reserve", C: "Civilian" };
	const RATE = { "Sea": "Seaman", "F": "Fireman", "G.M": "Gunner's mate", "R.M": "Radioman", "E.M": "Electrician's mate", "M.M": "Machinist's mate",
		"M.A.T.T": "Mess attendant", "F.C": "Fire controlman", "Mus": "Musician", "S.F": "Shipfitter", "S.K": "Storekeeper", "B.M": "Boatswain's mate",
		"S.M": "Signalman", "W.T": "Water tender", "Y": "Yeoman", "S.C": "Ship's cook", "Q.M": "Quartermaster", "H.A": "Hospital apprentice",
		"Ph.M": "Pharmacist's mate", "C.M": "Carpenter's mate", "Bkr": "Baker", "A.M.M": "Aviation machinist's mate", "O.S": "Officer's steward", "O.C": "Officer's cook" };
	const RANK = { "PVT": "Private", "PFC": "Private first class", "CPL": "Corporal", "SGT": "Sergeant", "SSGT": "Staff sergeant", "TSGT": "Technical sergeant",
		"1st.SGT": "First sergeant", "Ensign": "Ensign", "Cox": "Coxswain", "Lt.Cmdr": "Lieutenant commander", "Lieutenant (jg)": "Lieutenant (junior grade)",
		"2nd.Lt": "Second lieutenant", "1st.Lt": "First lieutenant", "Captain": "Captain", "W.O": "Warrant officer", "C.W.O": "Chief warrant officer", "AS": "Apprentice seaman" };
	const ORD = { 1: "1st", 2: "2nd", 3: "3rd" };
	const rank = r => {
		if (RANK[r]) return RANK[r];
		const a = /^age (\d+)$/.exec(r); if (a) return "Aged " + a[1];
		const m = /^(.+?)\.?([123])c$/.exec(r); if (m && RATE[m[1]]) return `${RATE[m[1]]} ${ORD[m[2]]} class`;
		return r;
	};
	const place = i => D.places[P[i][3]];
	const reading = i => ({ value: P[i][0], context: [rank(P[i][1]), SVC[P[i][2]], place(i)].filter((x, k) => k < 2 ? x !== "Civilian" || k === 1 : true).join(" · ") });

	// ---------- the hull: a simplified outline, its half-width as a share of the beam along the length (bow = 0 m) ----------
	const half = u => u <= 0 || u >= LEN ? 0 : u < 46 ? 1 - Math.pow(1 - u / 46, 2.1) : u > 138 ? Math.max(0.2, Math.sqrt(Math.max(0, 1 - Math.pow((u - 138) / 48.5, 2)))) : 1;
	// The 1,177 lights fill it in rows across the ship, the list's order from the bow: (u metres, v from -1 to 1)
	const AZ = P.map((p, i) => i).filter(i => P[i][4] === 0);
	// two arrangements: 7 across with a row every 0.86 m along the hull (the run along it, where the width is not to
	// scale), and about 13 across at a square pitch for the overview, where the hull is at its true proportions
	const U0 = 2.2, U1 = LEN - 1.2;
	function arrange(per) {
		const rowsFor = du => { const rows = []; for (let u = U0; u <= U1; u += du) rows.push({ u, n: Math.max(1, Math.round(half(u) * per - 0.15)) }); return rows; };
		let lo = 0.3, hi = 6; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2, n = rowsFor(m).reduce((a, r) => a + r.n, 0); n >= AZ.length ? lo = m : hi = m; }
		const U = new Float32Array(P.length), V = new Float32Array(P.length);
		let k = 0; for (const r of rowsFor(lo)) { const n = Math.min(r.n, AZ.length - k); for (let j = 0; j < n; j++, k++) { U[AZ[k]] = r.u; V[AZ[k]] = ((j + 0.5) / n * 2 - 1) * 0.8; } if (k >= AZ.length) break; }
		return { U, V, du: lo };
	}
	const RUN = arrange(7), OVER = arrange(13);
	const HU = RUN.U, HV = RUN.V, ROWDU = RUN.du;

	// ---------- the cards along the hull, each a new fact (data.js "context") at its depth in metres ----------
	const CARDS = [
		{ u: 3, text: [`USS Arizona, ${Math.round(LEN)} metres from bow to stern.`, `1,177 of its crew were killed: ${X.arizona.navy.toLocaleString("en-US")} sailors and ${X.arizona.marines} Marines. One light for each, in the list's alphabetical order.`] },
		{ u: 42, text: ["38 sets of brothers served aboard, three of them sets of three.", "63 of the 79 brothers died."], dots: { n: 79, on: 63 } },
		{ u: 82, text: ["More than 900 of the 1,177 were never brought out.", "The ship is their grave."], grave: true },
		{ u: 120, text: ["Remains recovered in salvage were buried in Honolulu: 86 of them as unknowns.", `On 2 November 2026 the first eight were dug up for DNA tests. Families have now given DNA samples for ${X.unknowns.families_dna} of the crew.`], dots: { n: 86, on: 8, box: true } },
		{ u: 158, text: ["The USS Oklahoma lost 429. Only 35 were named at the time.", "Its unknowns were dug up from 2015; over 300 have been named since."] },
	];

	// ---------- layout: the overview (every place) and the run along the hull, in stage pixels ----------
	let W = 0, H = 0, dpr = 1, L = null;
	function layout(w, h, s, head, exporting) {
		const pad = 16 * s, small = w < 600;
		const left = head ? Math.round(head.x + head.w + 36 * s) : pad, top = exporting ? pad : (head ? pad + 8 * s : pad + 6 * s);
		const compact = !exporting && h / s < 360;           // the home grid's small picture: no foot line, a tighter ledger
		const bottom = h - (exporting ? 0 : compact ? 10 * s : 34 * s), LH = (compact ? 14 : 17) * s, GAP = (compact ? 4 : 11) * s;
		// overview: the Arizona's hull at its true proportions in a column, the other places as a ledger beside it
		const labH = 70 * s;
		let fLen = bottom - top - labH, fWid = fLen * (X.length.beam_metres / LEN);
		const availW = w - left - pad;
		const colW = Math.max(fWid, 118 * s);
		const gx = left + colW + 22 * s, gw = Math.min(availW - colW - 22 * s, 440 * s);
		const sp = Math.max(3.4 * s, Math.min(6.2 * s, Math.sqrt((fLen * fWid * 0.78) / AZ.length)));
		// the ledger: each place a band of dots as wide as the column, with its name and count above
		const blocks = []; let by = top + 4 * s;
		const cols = Math.max(8, Math.floor(gw / sp));
		G.forEach((g, gi) => { if (gi === 0) return; const rows = Math.ceil(g.n / cols); blocks.push({ gi, x: gx, y: by + LH, cols, rows }); by += LH + rows * sp + GAP; });
		// the ledger fits above the foot line: on a short screen its dots move closer together
		const sumRows = blocks.reduce((a, b) => a + b.rows, 0), fixed = blocks.length * (LH + GAP) + 4 * s;
		const lsp = Math.max((compact ? 1.9 : 2.6) * s, Math.min(sp, (bottom - top - fixed) / sumRows));
		by = top + 4 * s; blocks.forEach(b => { b.y = by + LH; by += LH + b.rows * lsp + GAP; });
		const fcx = left + colW / 2, fby = top + labH;
		// along the hull: the length at a fixed scale (px per metre), the width fixed to the screen, not to scale
		const kz = (small ? 34 : 30) * s;
		const zWid = Math.min(small ? w - 112 * s : 340 * s, small ? 250 * s : 340 * s);
		const zcx = small ? 58 * s + zWid / 2 : Math.max(left + 70 * s + zWid / 2, Math.min(w * 0.5, w - 380 * s - zWid / 2));
		const zTop = (head && !small ? 0.16 : 0.12) * h;
		const Z = h * 0.95, A = LEN * kz - h * 0.42, Z2 = h * 0.9;
		return { s, w, h, small, compact, top, bottom, left, colW, fLen, fWid, fcx, fby, sp, lsp, blocks, gw, kz, zWid, zcx, zTop, Z, A, Z2, total: Z + A + Z2, head };
	}

	// the camera at a scroll position: the hull's length and width in px, its centre x and bow y, and how far
	// the overview has gone (0 = overview, 1 = along the hull)
	const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
	const lerp = (a, b, t) => a + (b - a) * t;
	function camera(l, S) {
		const zLen = LEN * l.kz;
		// under reduced motion the camera cuts at half way instead of zooming
		if (S <= l.Z) { const t = reduce ? (S / l.Z < 0.5 ? 0 : 1) : ease(S / l.Z); return { len: Math.exp(lerp(Math.log(l.fLen), Math.log(zLen), t)), wid: lerp(l.fWid, l.zWid, t), cx: lerp(l.fcx, l.zcx, t), by: lerp(l.fby, l.zTop, t), over: t, end: 0 }; }
		if (S <= l.Z + l.A) return { len: zLen, wid: l.zWid, cx: l.zcx, by: l.zTop - (S - l.Z), over: 1, end: 0 };
		// pulling back, the stern is the fixed point: it moves to its place in the overview while the ship shrinks to it
		const f = (S - l.Z - l.A) / l.Z2, t = reduce ? (f < 0.5 ? 0 : 1) : ease(f), stern0 = l.zTop - l.A + zLen, len = Math.exp(lerp(Math.log(zLen), Math.log(l.fLen), t));
		return { len, wid: lerp(l.zWid, l.fWid, t), cx: lerp(l.zcx, l.fcx, t), by: lerp(stern0, l.fby + l.fLen, t) - len, over: 1 - t, end: t };
	}
	const hullXY = (cam, u, v) => [cam.cx + v * half(u) * cam.wid / 2, cam.by + u / LEN * cam.len];

	// where every light is on screen, for drawing and for the pointer
	function lights(l, cam, grow) {
		const pts = new Float32Array(P.length * 3);   // x, y, alpha
		const fade = 1 - Math.min(1, cam.over * 1.6);
		let order = 0; const nOther = P.length - AZ.length;
		for (const b of l.blocks) {
			const g = b.gi; let k = 0;
			for (let i = 0; i < P.length; i++) if (P[i][4] === g) {
				const c = k % b.cols, r = Math.floor(k / b.cols); k++;
				const a = Math.max(0, Math.min(1, grow * 2.2 - order++ / nOther * 1.2));
				pts[i * 3] = b.x + (c + 0.5) * l.lsp; pts[i * 3 + 1] = b.y + (r + 0.5) * l.lsp - cam.over * 40 * l.s; pts[i * 3 + 2] = a * fade;
			}
		}
		const m = ease(cam.over);
		AZ.forEach((i, k) => { const [x1, y1] = hullXY(cam, HU[i], HV[i]), [x0, y0] = hullXY(cam, OVER.U[i], OVER.V[i]), x = lerp(x0, x1, m), y = lerp(y0, y1, m); pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = Math.max(0, Math.min(1, (grow - 0.35) / 0.55 * 1.25 - k / AZ.length * 0.25)); });
		return pts;
	}

	function hullPath(c, cam) {
		c.beginPath();
		const n = 120;
		for (let k = 0; k <= n; k++) { const u = k / n * LEN, [x, y] = hullXY(cam, u, 1); k ? c.lineTo(x, y) : c.moveTo(x, y); }
		const sw = half(LEN - 0.01) * cam.wid / 2, sy = cam.by + cam.len;
		c.quadraticCurveTo(cam.cx, sy + sw * 0.55, cam.cx - sw, sy);
		for (let k = n; k >= 0; k--) { const u = k / n * LEN, [x, y] = hullXY(cam, u, -1); c.lineTo(x, y); }
		c.closePath();
	}

	function wrap(c, text, w) {
		const out = []; for (const para of [].concat(text)) { let line = ""; for (const wd of para.split(" ")) { const t = line ? line + " " + wd : wd; if (line && c.measureText(t).width > w) { out.push(line); line = wd; } else line = t; } out.push(line); out.push(null); }
		out.pop(); return out;
	}

	// ---------- the drawing, for the stage and the share images ----------
	function draw(c, w, h, s, o) {
		palette();
		const l = layout(w, h, s, o.head, o.exporting);
		const S = o.exporting ? 0 : Math.max(0, Math.min(o.S, l.total));
		const cam = camera(l, S), grow = o.grow;
		c.fillStyle = WATER; c.fillRect(0, 0, w, h);
		const pts = lights(l, cam, grow);
		const grave = o.exporting ? 0 : CARDS.filter(k => k.grave).map(k => { const y = cam.by + k.u / LEN * cam.len; return cam.over >= 1 && cam.end === 0 ? Math.max(0, 1 - Math.abs(y - h * 0.42) / (h * 0.55)) : 0; })[0];
		// the hull
		c.save(); hullPath(c, cam); c.fillStyle = INSIDE; c.globalAlpha = Math.min(1, grow * 2); c.fill();
		if (grave > 0) { c.globalAlpha = grave * 0.8; c.fillStyle = GRAVE; c.fill(); }
		c.globalAlpha = Math.min(1, grow * 2) * 0.85; c.strokeStyle = HULL; c.lineWidth = Math.max(1, 1.2 * s); c.stroke(); c.restore();
		// the ruler down the left of the hull, every 10 m, while travelling along it
		if (cam.over > 0.02) {
			c.save(); c.globalAlpha = Math.min(1, cam.over * 1.4) * (1 - cam.end);
			const rx = cam.cx - cam.wid / 2 - 14 * s;
			c.strokeStyle = DIM; c.lineWidth = 1; c.beginPath(); c.moveTo(rx, Math.max(0, cam.by)); c.lineTo(rx, Math.min(h, cam.by + cam.len)); c.stroke();
			c.font = `400 ${11.5 * s}px ${C.mono}`; c.fillStyle = DIM; c.textAlign = "right"; c.textBaseline = "middle";
			for (let m = 0; m <= 180; m += 10) {
				const y = cam.by + m / LEN * cam.len; if (y < -20 || y > h + 20) continue;
				const major = m % 50 === 0; c.beginPath(); c.moveTo(rx - (major ? 8 : 4) * s, y); c.lineTo(rx, y); c.stroke();
				if (cam.len / LEN * 10 > 22 * s || major) c.fillText(m === 0 ? "BOW" : m + " M", rx - 11 * s, y);
			}
			const sy = cam.by + cam.len; if (sy > -40 && sy < h) { c.fillStyle = PALE; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("STERN · 185.3 M", cam.cx, sy + 26 * s); }
			c.restore();
		}
		// the lights: a soft halo, then the core; the Arizona's in red
		const near = cam.len / LEN * lerp(OVER.du, ROWDU, ease(cam.over));   // px between rows of lights at this zoom
		const r = Math.max(1.05 * s, Math.min(4.2 * s, near * (cam.over > 0.5 ? 0.2 : 0.3)));
		const sel = o.sel;
		const dimAll = 1 - grave * 0.62;
		for (let pass = 0; pass < 2; pass++) for (let i = 0; i < P.length; i++) {
			const a = pts[i * 3 + 2]; if (a <= 0.01) continue;
			const x = pts[i * 3], y = pts[i * 3 + 1]; if (y < -10 || y > h + 10) continue;
			const az = P[i][4] === 0, rr = az ? r : Math.max(1.05 * s, l.lsp * 0.3);
			if (pass === 0) { if (rr < 2.2 * s) continue; c.globalAlpha = a * 0.16 * (az ? dimAll : 1); c.fillStyle = az ? RED : PALE; c.beginPath(); c.arc(x, y, rr * 2.6, 0, 7); c.fill(); }
			else { c.globalAlpha = a * (az ? dimAll : 0.8); c.fillStyle = az ? RED : PALE; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
		}
		c.globalAlpha = 1;
		// the overview's words: the Arizona's count over its hull, each place's name and count over its band
		const lab = Math.min(1, Math.max(0, (grow - 0.55) / 0.35)) * (1 - Math.min(1, cam.over * 1.8));
		if (lab > 0) {
			c.save(); c.globalAlpha = lab; c.textAlign = "left"; c.textBaseline = "alphabetic";
			const ax = l.fcx - l.colW / 2, ay = l.top + 2 * s - cam.over * 40 * s;
			c.fillStyle = RED; c.font = `600 ${30 * s}px ${C.sans}`; c.fillText("1,177", ax, ay + 27 * s);
			c.font = `500 ${11.5 * s}px ${C.mono}`; c.fillText("USS ARIZONA", ax, ay + 45 * s);
			c.fillStyle = DIM; c.fillText("900+ STILL INSIDE", ax, ay + 61 * s);
			c.font = `400 ${11.5 * s}px ${C.mono}`;
			for (const b of l.blocks) { const g = G[b.gi]; const y = b.y - (l.compact ? 3.5 : 5) * s - cam.over * 40 * s; c.fillStyle = PALE; const nm = g.name.toUpperCase(); c.fillText(nm, b.x, y); c.fillStyle = DIM; c.fillText(" " + g.n.toLocaleString("en-US"), b.x + c.measureText(nm).width, y); }
			c.restore();
		}
		// the foot of the overview: how to go on, and at the end, the anniversary
		if (!o.exporting) {
			c.save(); c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = `400 ${11.5 * s}px ${C.mono}`;
			const fy = h - 13 * s, fx = l.small ? 16 * s : l.left;
			if (cam.over < 0.3 && cam.end === 0 && !l.compact) { c.globalAlpha = lab * (1 - cam.over / 0.3); c.fillStyle = DIM; c.fillText("↓ SCROLL TO TRAVEL THE SHIP, 185 METRES", fx, fy); }
			if (cam.end > 0) { c.globalAlpha = ease((cam.end - 0.5) / 0.5); c.fillStyle = PALE; c.font = `600 ${17 * s}px ${C.sans}`; c.fillText("7 December 2026: 85 years.", fx, fy - 2 * s); }
			c.restore();
		}
		// the cards, each at its depth along the hull
		if (!o.exporting && cam.over > 0.6) {
			c.save(); c.globalAlpha = Math.min(1, (cam.over - 0.6) * 2.5) * (1 - Math.min(1, cam.end * 2));
			const cw = l.small ? w - 32 * s : Math.min(330 * s, w - (cam.cx + cam.wid / 2) - 56 * s);
			const cx = l.small ? 16 * s : cam.cx + cam.wid / 2 + 36 * s;
			for (const k of CARDS) {
				let y = cam.by + k.u / LEN * cam.len; if (y < -400 || y > h + 50) continue;
				c.font = `400 ${15 * s}px ${C.sans}`;
				const lines = wrap(c, k.text, cw - (l.small ? 28 : 0) * s), lh = 20 * s;
				const dotsH = k.dots ? Math.ceil(k.dots.n / 20) * 11 * s + 12 * s : 0;
				const bh = lines.length * lh + dotsH + (l.small ? 22 : 4) * s;
				if (l.small) { c.globalAlpha *= 1; c.fillStyle = BOX; c.fillRect(cx, y, cw, bh); c.strokeStyle = `rgba(${BOXLINE},0.5)`; c.strokeRect(cx + 0.5, y + 0.5, cw - 1, bh - 1); }
				else { c.strokeStyle = `rgba(${BOXLINE},0.6)`; c.beginPath(); c.moveTo(cam.cx + cam.wid / 2 + 6 * s, y + 6 * s); c.lineTo(cx - 8 * s, y + 6 * s); c.stroke(); }
				let ty = y + (l.small ? 26 : 12) * s; const tx = cx + (l.small ? 14 : 0) * s;
				lines.forEach((ln, j) => { if (ln === null) { ty += 6 * s; return; } c.fillStyle = j === 0 || lines.indexOf(null) > j ? PALE : PALE; c.font = `${lines.indexOf(null) < 0 || j < lines.indexOf(null) ? 600 : 400} ${15 * s}px ${C.sans}`; c.fillText(ln, tx, ty); ty += lh; });
				if (k.dots) { // the count drawn as marks: brothers who died / the eight unknowns dug up
					const d = 11 * s; for (let j = 0; j < k.dots.n; j++) { const dx = tx + (j % 20) * d, dy = ty + Math.floor(j / 20) * d - 2 * s, on = j < k.dots.on;
						c.fillStyle = on ? RED : "transparent"; c.strokeStyle = on ? RED : DIM; c.lineWidth = 1;
						if (k.dots.box) { c.beginPath(); c.rect(dx, dy, d * 0.62, d * 0.62); on ? c.fill() : c.stroke(); } else { c.beginPath(); c.arc(dx + d * 0.3, dy + d * 0.3, d * 0.3, 0, 7); on ? c.fill() : c.stroke(); } }
				}
			}
			c.restore();
		}
		// the pinned or pointed light
		if (sel >= 0 && pts[sel * 3 + 2] > 0.3) {
			const x = pts[sel * 3], y = pts[sel * 3 + 1];
			c.save(); c.strokeStyle = PALE; c.lineWidth = 1.6 * s; c.beginPath(); c.arc(x, y, Math.max(6 * s, r * 2.2), 0, 7); c.stroke(); c.restore();
			const rd = reading(sel);
			const ink = C.ink, paper = C.paper; C.ink = PALE; C.paper = WATER;   // the chip in the scene's own light
			CD.label(c, x, y, rd.value, rd.context, s, { x: 8 * s, y: 8 * s, w: w - 16 * s, h: h - 16 * s }, x, l.head ? [l.head] : []);
			C.ink = ink; C.paper = paper;
		}
		return { l, cam, pts };
	}

	// ---------- the stage ----------
	let grow = reduce ? 1 : 0, t0 = 0, last = null;
	const sizeStage = () => {
		const r = stage.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
		W = Math.round(r.width); H = Math.round(stage.clientHeight);
		cv.width = W * dpr; cv.height = H * dpr;
		L = layout(W, H, 1, CD.headBox(stage), false);
		spacer.style.height = Math.round(L.total) + "px";
	};
	const paint = () => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); last = draw(ctx, W, H, 1, { S: stage.scrollTop, grow, sel: sel.shown, head: CD.headBox(stage) }); };
	let raf = 0; const schedule = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };

	// the reading
	const sel = CD.selection({ initial: -1, key: "p", encode: i => i, onChange: i => { grow = 1; schedule(); CD.announce(i < 0 ? overview() : say(i)); } });
	const say = i => { const r = reading(i); return `${r.value}, ${r.context}.`; };
	const overview = () => `${D.total_list.toLocaleString("en-US")} lights, one for each name on the list. 1,177 on the USS Arizona, in red.`;
	// bring a pinned light into view: an Arizona man's row to the middle of the screen, anyone else back to the overview
	const reveal = i => {
		if (i < 0) return;
		if (P[i][4] !== 0) { stage.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); return; }
		const target = L.Z + HU[i] * L.kz - (H * 0.5 - L.zTop);
		stage.scrollTo({ top: Math.max(L.Z, Math.min(L.Z + L.A, target)), behavior: reduce ? "auto" : "smooth" });
	};
	const at = e => {
		if (!last) return -1; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
		let best = -1, bd = (e.pointerType === "mouse" ? 12 : 22) ** 2; const p = last.pts;
		for (let i = 0; i < P.length; i++) { if (p[i * 3 + 2] < 0.3) continue; const dx = p[i * 3] - x, dy = p[i * 3 + 1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
		return best;
	};
	// a tap pins, a drag scrolls (the browser's own scrolling, touch-action pan-y); a mouse points to preview
	let down = null;
	cv.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { sel.pin(at(e)); return; } down = { x: e.clientX, y: e.clientY, id: e.pointerId, e: { clientX: e.clientX, clientY: e.clientY, pointerType: e.pointerType } }; });
	cv.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !e.buttons) sel.show(at(e)); });
	cv.addEventListener("pointerup", e => { if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10) sel.pin(at(down.e)); down = null; });
	cv.addEventListener("pointercancel", () => { down = null; });
	cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") sel.leave(); });
	// arrow keys step through the names of the pinned light's ship or place; Escape and Home go back to the top
	cv.addEventListener("keydown", e => {
		const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (dir) {
			e.preventDefault(); let i = sel.shown;
			if (i < 0) i = dir > 0 ? AZ[0] : AZ[AZ.length - 1];
			else { const g = P[i][4]; let j = i; do { j = (j + dir + P.length) % P.length; } while (P[j][4] !== g); i = j; }
			sel.pin(i); reveal(i);
		}
		if (e.key === "Escape" || e.key === "Home") { e.preventDefault(); sel.pin(-1); stage.scrollTo({ top: 0 }); }
		if (e.key === "End") { e.preventDefault(); stage.scrollTo({ top: L.total }); }
	});
	stage.addEventListener("scroll", schedule, { passive: true });
	new ResizeObserver(() => { sizeStage(); paint(); }).observe(stage);
	document.addEventListener("cd-theme", schedule);
	// the film sits in the stage: go back to the top before it shows, so the video is where the kit puts it
	new MutationObserver(() => { if (document.body.classList.contains("film")) stage.scrollTop = 0; }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
	stage.addEventListener("cd:chart", () => { sizeStage(); paint(); });

	// ---------- the share images: the overview, with the sentence written in ----------
	function exportDraw(c, x, y, w, h, u) {
		c.save(); c.translate(x, y);
		palette();
		c.fillStyle = WATER; c.fillRect(0, 0, w, h);             // the scene inside the image's own margin, as on 4 Dec
		const wide = w / h > 1.3, pad = 40 * u, tw = wide ? w * 0.42 : w - 2 * pad;
		const fs = (wide ? 50 : 58) * u; c.font = `600 ${fs}px ${C.sans}`; c.textBaseline = "alphabetic";
		const lines = wrap(c, SENTENCE, tw).filter(l => l !== null);
		let ty = pad + fs * 0.9;
		for (const ln of lines) { let xx = pad; for (const part of ln.split(/(1,177|USS Arizona)/)) { if (!part) continue; c.fillStyle = /1,177|USS Arizona/.test(part) ? RED : PALE; c.fillText(part, xx, ty); xx += c.measureText(part).width; } ty += fs * 1.12; }
		c.font = `400 ${20 * u}px ${C.mono}`; c.fillStyle = DIM;
		c.fillText("ONE LIGHT FOR EACH NAME ON THE LIST OF THE DEAD", pad, ty + 4 * u);
		let gx, gy, gw, gh;
		if (wide) { gx = tw + pad * 1.5; gy = pad * 0.6; gw = w - gx; gh = h - gy; } else { gx = 0; gy = ty + 40 * u; gw = w; gh = h - gy; }
		c.save(); c.translate(gx, gy); c.beginPath(); c.rect(0, 0, gw, gh); c.clip();
		draw(c, gw, gh, u * (wide ? 1.25 : 1.5), { S: 0, grow: 1, sel: -1, head: null, exporting: true });
		c.restore(); c.restore();
	}
	const fonts = Promise.all([`600 30px ${C.sans}`, `400 15px ${C.sans}`, `500 12px ${C.mono}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(() => schedule());
	CD.exporter = { draw: exportDraw, ready: () => fonts, readout: () => sel.pinned >= 0 ? [reading(sel.pinned).value] : ["Every light, the USS Arizona's 1,177 in red"] };

	// ---------- start: the link's light, or else the lights come on, place by place, the Arizona last ----------
	sizeStage();
	const q = +CD.state.get("p");
	if (CD.state.get("p") !== null && q >= 0 && q < P.length) { grow = 1; sel.pin(q); requestAnimationFrame(() => { reveal(q); }); }
	CD.announce(sel.pinned >= 0 ? say(sel.pinned) : overview());
	paint();
	if (grow < 1) { const tick = now => { if (!t0) t0 = now; if (grow >= 1) return paint(); grow = Math.min(1, (now - t0) / 1600); paint(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
})();
