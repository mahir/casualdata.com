// 2026-12-08 — the highest temperature of every December day at the Hong Kong Observatory, 1884 to 7 December 2026,
// as a strip plot: one column of grey dots per year (wide screens: years across, temperature up; phones: years down,
// temperature across). A dashed line at the old record, 28.7 °C (1953, 2023), a thin line at the December normal,
// 20.4 °C. One accent: the red dot, 28.9 °C on 3 December 2026. In ink: the two 28.7 days and 2026's other days.
// Picking a year reads its December in one sentence; only the pinned year goes in the URL (?year=1968).
(function () {
	const C = CD.colors, D = window.HKDEC;
	const Y0 = 1884, Y1 = 2026, T0 = 8, T1 = 31;
	const YEARS = Object.keys(D.years).map(Number).sort((a, b) => a - b);
	const PTS = [];
	for (const y of YEARS) D.years[y].forEach((v, k) => { if (v != null) PTS.push({ y, d: k + 1, v }); });
	const N = PTS.length;
	const isRed = p => p.y === 2026 && p.d === 3;
	const isInk = p => p.y === 2026 || p.v === D.oldRecord.value;
	const fmt1 = v => v.toFixed(1);
	const SENTENCE = "28.9 °C on 3 December 2026: Hong Kong’s hottest December day since 1884. The old record, 28.7 °C, was set in 1953 and equalled in 2023.";
	const SMALL = `The highest temperature of each December day at the Hong Kong Observatory, ${N.toLocaleString("en-US")} days, 1884 to 7 Dec 2026. No readings 1940–46. Source: Hong Kong Observatory.`;

	// a fixed jitter within the year's column, from the year and the day
	const jit = p => { let h = (p.y * 73856093) ^ (p.d * 19349663); h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) / 4294967295) - 0.5; };
	PTS.forEach(p => { p.j = jit(p); });

	function reading(i) {
		const y = YEARS[i], vals = D.years[y].map((v, k) => [v, k + 1]).filter(a => a[0] != null);
		const hi = vals.reduce((a, b) => b[0] > a[0] ? b : a);
		const warm = vals.filter(a => a[0] >= 25).length;
		const w = warm === 0 ? "No day reached 25 °C" : `${warm} day${warm === 1 ? "" : "s"} reached 25 °C or more`;
		if (y === 2026) return [`December 2026 so far: ${fmt1(hi[0])} °C`, "The hottest December day on record, on the 3rd."];
		let tail = ".";
		if (hi[0] === D.oldRecord.value) tail = y === 1953 ? ". Its warmest day set the record that stood until 2026." : ". Its warmest day equalled the 1953 record.";
		else if (y === 1968) tail = ", more than in any other December.";
		return [`December ${y}: ${fmt1(hi[0])} °C at most`, `${w}${tail}`];
	}
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel);

	let sel = -1;
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
	// the opening: years fill in from 1884 to 2025 over most of the time, 2026 last, labels after
	const yearIn = y => y === 2026 ? ease((grow - 0.7) / 0.2) : ease((grow * 1.25 - (y - Y0) / (2025 - Y0) * 0.8) / 0.25);
	const labelsIn = () => ease((grow - 0.82) / 0.18);

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}

	// the plot in (X, Y, W, H). vert: years down the page, temperature across. Returns the geometry for picking.
	function plot(ctx, X, Y, W, H, s, q, pick, vert, exp) {
		const snap = v => Math.round(v / q) * q;
		const fa = labelsIn();
		ctx.font = `400 ${11.5 * s}px ${C.mono}`;
		// margins for the scale and the labels
		let px, py, pw, ph;
		if (vert) { px = X + 40 * s; py = Y + 34 * s; pw = W - 40 * s - 6 * s; ph = H - 34 * s - 36 * s; }
		else { px = X + 80 * s; py = Y + 8 * s; pw = W - 80 * s - 8 * s; ph = H - 8 * s - 26 * s; }
		const nY = Y1 - Y0 + 1;
		const band = (vert ? ph : pw) / nY;                 // one year's column
		const yc = yr => (vert ? py : px) + (yr - Y0 + 0.5) * band;
		const tv = t => vert ? px + (t - T0) / (T1 - T0) * pw : py + ph - (t - T0) / (T1 - T0) * ph;
		const at = p => { const a = yc(p.y) + p.j * band * 0.7, b = tv(p.v); return vert ? [b, a] : [a, b]; };
		const r = Math.max(0.9 * s, Math.min(2.1 * s, band * 0.3));
		const dim = pick >= 0;
		const pyr = pick >= 0 ? YEARS[pick] : -1;

		// the scale: light lines at 10, 15, 20, 25, 30 °C
		ctx.lineWidth = Math.max(q, s); ctx.strokeStyle = C.rule;
		ctx.globalAlpha = fa;
		for (const t of [10, 15, 25, 30]) {
			const v = snap(tv(t)) + q / 2;
			ctx.beginPath();
			if (vert) { ctx.moveTo(v, py - 4 * s); ctx.lineTo(v, py + ph); } else { ctx.moveTo(px - 4 * s, v); ctx.lineTo(px + pw, v); }
			ctx.stroke();
			ctx.fillStyle = C.ink2;
			if (vert) { ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(`${t}°`, v, py - 8 * s); }
			else { ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(`${t}°`, px - 8 * s, v); }
		}
		// the years
		ctx.fillStyle = C.ink2;
		// every 20 years when the axis is short (always on a phone), never a hole before the 1940s gap
		const tk = vert || pw < 500 * s ? [1890, 1910, 1930, 1960, 1980, 2000, 2020] : [1890, 1900, 1910, 1920, 1930, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
		for (const t of tk) {
			const c = yc(t);
			if (vert) { ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(String(t), px - 8 * s, c); }
			else { ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(String(t), c, py + ph + 8 * s); }
		}
		// the gap, 1940-46
		const g0 = yc(1940) - band / 2, g1 = yc(1946) + band / 2;
		ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		if (vert) { ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("1940–46: no readings", px + 2 * s, (g0 + g1) / 2); }
		else {
			ctx.save(); ctx.translate((g0 + g1) / 2, tv(14)); ctx.rotate(-Math.PI / 2);
			ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("1940–46: no readings", 0, 0); ctx.restore();
		}
		ctx.globalAlpha = 1;

		// the normal, 20.4 °C, and the old record, 28.7 °C
		const nv = snap(tv(D.normal)) + q / 2, rv = snap(tv(D.oldRecord.value)) + q / 2;
		ctx.globalAlpha = fa; ctx.strokeStyle = C.ink2; ctx.lineWidth = Math.max(q, s);
		ctx.beginPath();
		if (vert) { ctx.moveTo(nv, py - 4 * s); ctx.lineTo(nv, py + ph); } else { ctx.moveTo(px - 4 * s, nv); ctx.lineTo(px + pw, nv); }
		ctx.stroke();
		ctx.globalAlpha = 1;

		// the dots: grey, then the ink ones, the picked year, then the red one
		const later = [];
		ctx.fillStyle = C.ink3;
		for (const p of PTS) {
			const a = yearIn(p.y);
			if (a <= 0) continue;
			if (isRed(p) || isInk(p) || p.y === pyr) { later.push(p); continue; }
			const [x, yy] = at(p);
			ctx.globalAlpha = a * (dim ? 0.45 : 0.75);
			ctx.beginPath(); ctx.arc(x, yy - (vert ? 0 : (1 - a) * 14 * s), r, 0, 6.2832); ctx.fill();
		}
		for (const p of later) {
			const a = yearIn(p.y);
			if (isRed(p)) continue;
			const [x, yy] = at(p);
			ctx.globalAlpha = a; ctx.fillStyle = C.ink;
			ctx.beginPath(); ctx.arc(x, yy, Math.max(r * 1.25, 1.8 * s), 0, 6.2832); ctx.fill();
		}
		// the old record line, dashed, over the dots
		ctx.globalAlpha = fa; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(q, s); ctx.setLineDash([4 * s, 3 * s]);
		ctx.beginPath();
		if (vert) { ctx.moveTo(rv, py - 4 * s); ctx.lineTo(rv, py + ph); } else { ctx.moveTo(px, rv); ctx.lineTo(px + pw, rv); }
		ctx.stroke(); ctx.setLineDash([]);

		// labels on the two lines, in clear space
		ctx.font = `500 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
		if (vert) {
			ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
			ctx.fillText("old record 28.7°", rv + 4 * s, py - 22 * s);
			ctx.fillStyle = C.ink2; ctx.textAlign = "center"; ctx.font = `400 ${11.5 * s}px ${C.sans}`;
			ctx.fillText("normal 20.4°", nv, py - 8 * s);
		} else {
			ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.fillText("old record, 28.7 °C (1953, 2023)", yc(1900), rv - 7 * s);
			ctx.textBaseline = "middle"; ctx.fillStyle = C.ink2; ctx.font = `400 ${11.5 * s}px ${C.sans}`;
			ctx.textAlign = "right"; ctx.fillText("normal 20.4°", px - 8 * s, nv);
		}
		ctx.globalAlpha = 1;

		// the record day, red, and its label
		const RP = PTS.find(isRed), ra = yearIn(2026);
		if (ra > 0) {
			const [x, yy] = at(RP);
			ctx.globalAlpha = ra; ctx.fillStyle = C.red;
			ctx.beginPath(); ctx.arc(x, yy, Math.max(4.2 * s, r * 2), 0, 6.2832); ctx.fill();
			ctx.globalAlpha = ra * fa;
			ctx.font = `600 ${(exp ? 16 : 15) * s}px ${C.sans}`; ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
			if (vert) ctx.fillText("28.9 °C, 3 Dec 2026", x + 6 * s, yy + 24 * s);
			else ctx.fillText("28.9 °C, 3 Dec 2026", x + 4 * s, yy - 12 * s);
			ctx.globalAlpha = 1;
		}
		return { px, py, pw, ph, band, yc, vert, tv };
	}

	function readingH(ctx, i, w, s) {
		ctx.font = `400 ${15 * s}px ${C.sans}`;
		const b = wrap(ctx, reading(i)[1], w).length;
		ctx.font = `600 ${17 * s}px ${C.sans}`;
		return wrap(ctx, reading(i)[0], w).length * 22 * s + 4 * s + b * 21 * s;
	}
	function drawReading(ctx, X, Y, w, s, i) {
		const [v, t] = reading(i);
		ctx.globalAlpha = 1; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${17 * s}px ${C.sans}`; ctx.fillStyle = YEARS[i] === 2026 ? C.red : C.ink;
		const hl = wrap(ctx, v, w);
		hl.forEach((l, k) => ctx.fillText(l, X, Y + 16 * s + k * 22 * s));
		ctx.font = `400 ${15 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		wrap(ctx, t, w).forEach((l, k) => ctx.fillText(l, X, Y + hl.length * 22 * s + 4 * s + 15 * s + k * 21 * s));
	}
	// the reading beside the picked column, on paper, in the warm-free band above the cloud (wide) or at its left (phone)
	function cardBeside(ctx, L, s, i) {
		const c = L.yc(YEARS[i]);
		const w = Math.min(280 * s, (L.vert ? L.pw * 0.85 : L.pw * 0.4));
		const h = readingH(ctx, i, w, s);
		let x, y;
		if (L.vert) {
			x = L.px + 2 * s;
			y = c + 3 * L.band + 8 * s;
			if (y + h > L.py + L.ph) y = c - 3 * L.band - h - 14 * s;
		} else {
			// under the old-record line, so the card never hides its label
			y = L.tv(D.oldRecord.value) + 8 * s;
			x = c + 14 * s;
			if (x + w > L.px + L.pw) x = c - 14 * s - w;
		}
		ctx.globalAlpha = 0.94; ctx.fillStyle = C.paper; ctx.fillRect(x - 6 * s, y - 2 * s, w + 12 * s, h + 10 * s); ctx.globalAlpha = 1;
		drawReading(ctx, x, y, w, s, i);
	}
	function mark(ctx, L, s, i) {
		// a light band behind the picked year
		const c = L.yc(YEARS[i]);
		ctx.globalAlpha = 0.5; ctx.fillStyle = C.rule;
		if (L.vert) ctx.fillRect(L.px, c - L.band * 0.6, L.pw, L.band * 1.2); else ctx.fillRect(c - L.band * 0.6, L.py, L.band * 1.2, L.ph);
		ctx.globalAlpha = 1;
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const q = page ? 1 / page.dpr : 1 / 2;
		if (!page) {
			const wide = w > h * 1.3, cw = wide ? w * 0.34 : w;
			const fs = wide ? Math.min(30 * s, w / 26) : Math.max(19 * s, Math.min(28 * s, w / 22));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			const lines = wrap(ctx, SENTENCE, cw);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.18));
			let used = lines.length * fs * 1.18 + 12 * s;
			ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
			const sm = wrap(ctx, SMALL, cw);
			sm.forEach((l, i) => ctx.fillText(l, x, y + used + 12 * s + i * 16 * s));
			used += sm.length * 16 * s + 26 * s;
			if (wide) plot(ctx, x + cw, y, w - cw, h, s, q, -1, false, true);
			else plot(ctx, x, y + used, w, h - used, s, q, -1, false, true);
			return null;
		}
		const head = page.head, gut = head ? page.gut : Math.max(16 * s, page.gut);
		const vert = h > w * 1.05 && w < 700;
		let L;
		if (head) {
			const ax = head.x + head.w;
			let side = false;
			if (sel >= 0) {
				const ry = head.y + head.h + 28 * s;
				side = ry + readingH(ctx, sel, head.w, s) < y + h - 12 * s;
				if (side) drawReading(ctx, head.x, ry, head.w, s, sel);
			}
			L = plotWith(ctx, ax, y + 16 * s, x + w - gut - ax, h - 22 * s, s, q, false);
			if (sel >= 0 && !side) cardBeside(ctx, L, s, sel);
		} else {
			L = plotWith(ctx, x + gut - 6 * s, y + 6 * s, w - 2 * gut + 6 * s, h - 12 * s, s, q, vert);
			if (sel >= 0) cardBeside(ctx, L, s, sel);
		}
		return L;
	}
	// the band first (it lies under the dots), then the plot
	function plotWith(ctx, X, Y, W, H, s, q, vert) {
		if (sel >= 0) {
			const L0 = geometry(X, Y, W, H, s, vert);
			mark(ctx, L0, s, sel);
		}
		return plot(ctx, X, Y, W, H, s, q, sel, vert, false);
	}
	function geometry(X, Y, W, H, s, vert) {
		let px, py, pw, ph;
		if (vert) { px = X + 40 * s; py = Y + 34 * s; pw = W - 46 * s; ph = H - 70 * s; }
		else { px = X + 80 * s; py = Y + 8 * s; pw = W - 88 * s; ph = H - 34 * s; }
		const band = (vert ? ph : pw) / (Y1 - Y0 + 1);
		return { px, py, pw, ph, band, vert, yc: yr => (vert ? py : px) + (yr - Y0 + 0.5) * band };
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let lay = null, W = 0, Hh = 0, raf = 0;
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		lay = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage), gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0, dpr });
		CD.announce(readout().join(", "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `500 13px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?year=1968: a year; nothing is the overview
	sel = YEARS.indexOf(+CD.state.get("year"));
	const pick = CD.selection({ initial: sel, key: "year", encode: i => String(YEARS[i]), onChange: i => { sel = i; if (i >= 0) grow = 1; schedule(); } });
	CD.bindSelection(cv, pick, {
		// the year under the pointer; outside the plot, or the pinned one again, goes back
		at: e => {
			if (!lay) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			const inside = mx >= lay.px - 6 && mx <= lay.px + lay.pw + 6 && my >= lay.py - 6 && my <= lay.py + lay.ph + 6;
			if (!inside) return -1;
			const c = lay.vert ? my : mx;
			const yr = Math.round(Y0 + (c - (lay.vert ? lay.py : lay.px)) / lay.band - 0.5);
			let i = YEARS.indexOf(yr);
			if (i < 0) return -1;                         // 1940-46
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		step: (from, dir) => {
			if (from < 0) return dir > 0 ? 0 : YEARS.length - 1;
			return (from + dir + YEARS.length) % YEARS.length;
		}
	});
	if (sel >= 0) grow = 1;
	if (grow < 1) {
		const t0 = performance.now() + 200;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1600)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel; grow = 1; sel = -1; draw(c, x, y, w, h, u * (w > h * 1.3 ? 1.5 : 1.5), true, null); grow = g; sel = sv; } };
})();
