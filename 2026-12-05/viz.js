// 2026-12-05 — the average day-ahead price of electricity in Germany for every day since 2015: one row per
// year, 2026 on top, each a row of daily columns on one shared scale, a dashed hairline at 3 December 2026's
// price across every row, 3 December 2026 the one red column, and the only higher days (18 August to
// 1 September 2022) in ink. Picking a column reads its day.
(function () {
	const C = CD.colors, D = window.POWER;
	const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const YEARS = Object.keys(D.days).map(Number).sort((a, b) => b - a);          // 2026 first
	const Y0 = YEARS[YEARS.length - 1];
	// every day, oldest first: {iso, y, doy (0-based), v}
	const days = [];
	for (const y of YEARS.slice().reverse()) D.days[y].forEach((v, k) => {
		const t = new Date(Date.UTC(y, 0, 1 + k));
		days.push({ iso: t.toISOString().slice(0, 10), y, doy: k, mo: t.getUTCMonth(), dd: t.getUTCDate(), v });
	});
	const N = days.length, RED = days.findIndex(d => d.iso === D.red), PRICE = days[RED].v;
	const rowOf = y => YEARS.indexOf(y);
	const firstIdx = {}; days.forEach((d, i) => { if (!(d.y in firstIdx)) firstIdx[d.y] = i; });
	// the days above 3 December 2026 (all in August and September 2022)
	const ABOVE = days.map((d, i) => i).filter(i => days[i].v > PRICE);
	const AY = days[ABOVE[0]].y;
	// for each day, the last earlier day with a higher price (or -1)
	const since = new Array(N); { const st = []; days.forEach((d, i) => { while (st.length && days[st[st.length - 1]].v <= d.v) st.pop(); since[i] = st.length ? st[st.length - 1] : -1; st.push(i); }); }
	let MAX = -1e9, MIN = 0; for (const d of days) { MAX = Math.max(MAX, d.v); MIN = Math.min(MIN, d.v); }

	const S1 = `Wholesale electricity in Germany averaged €${Math.round(PRICE)} per megawatt-hour on 3 December 2026, the most for any day since 1 September 2022.`;
	const SUB = `THE AVERAGE DAY-AHEAD PRICE OF ELECTRICITY IN GERMANY, EACH DAY ${Y0}–2026, ONE ROW PER YEAR · EPEX SPOT VIA ENERGY-CHARTS, SMARD.DE`;
	const eur = v => (v < 0 ? "−€" : "€") + Math.abs(Math.round(v));
	const long = d => `${d.dd} ${MONTHS[d.mo]} ${d.y}`;
	const shortD = d => `${d.dd} ${MONTHS[d.mo].slice(0, 3).toUpperCase()}`;

	let sel = -1;
	// the opening motion, once on load (NEXT.md, "Opening motion"): every row fills from January to December
	// together over the first three quarters of grow, then 3 December rises in red, then the labels fade in.
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const faded = () => Math.min(1, Math.max(0, (grow - 0.85) / 0.15));

	function sentence(i) {
		const d = days[i], j = since[i];
		if (i === RED) return "3 December 2026, the most since 1 September 2022";
		if (d.v < 0) return `${long(d)}, a day when the average was below zero`;
		if (j < 0 && i > 365) return `${long(d)}, the most of any day since ${Y0}`;
		if (j >= 0 && i - j > 90) return `${long(d)}, the most since ${long(days[j])}`;
		return `The average on ${long(d)}`;
	}
	function readout() {
		if (sel < 0) return [S1];
		return [`${eur(days[sel].v)}: ${sentence(sel)}`];
	}

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}
	function balance(ctx, text, w) {
		const n = wrap(ctx, text, w).length;
		let lo = w * 0.4, hi = w;
		for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(ctx, text, m).length > n ? lo = m : hi = m; }
		return wrap(ctx, text, hi);
	}

	// The rows. Each year is a band: a little room above it (more for 2026, where 3 December is named, and for
	// 2022, where its August days are), then the plot from the top price down to the lowest. On wide screens
	// the title lies over the stage's top left, so the rows start to the right of it.
	function layout(x, y, w, h, s, head) {
		const labW = 40 * s;
		const x0 = (head ? head.x + head.w + 28 * s : x + 8 * s) + labW, x1 = x + w - 12 * s;
		const top = y + (head ? Math.max(8 * s, head.y) : 4 * s);
		const bottom = y + h - 22 * s;                        // the month names under the last row
		const room = YEARS.map(yr => yr === 2026 ? 40 * s : yr === AY ? 20 * s : 5 * s);
		const P = Math.max(12 * s, (bottom - top - room.reduce((a, b) => a + b, 0)) / YEARS.length);
		const k = P / (MAX * 1.02 - MIN);
		const rows = []; let cy = top;
		YEARS.forEach((yr, r) => { cy += room[r]; rows.push({ y: yr, t: cy, b: cy + P, zero: cy + MAX * 1.02 * k, head: room[r] }); cy += P; });
		const dw = (x1 - x0) / 366;
		const X = doy => x0 + doy * dw;
		const Y = (r, v) => rows[r].zero - v * k;
		return { x0, x1, dw, X, Y, rows, P, k, labW, bottom };
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const px1 = Math.max(1, s);
		const mono = `400 ${11.5 * s}px ${C.mono}`, monoB = `700 ${11.5 * s}px ${C.mono}`;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		let top = y;
		if (!page) {
			const fs = Math.min(34 * s, w / 19);
			ctx.font = `600 ${fs}px ${C.sans}`;
			const lines = balance(ctx, S1, Math.min(w, 780 * s));
			ctx.fillStyle = C.ink;
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.14));
			const sentH = lines.length * fs * 1.14;
			ctx.font = mono; ctx.fillStyle = C.ink2;
			const sub = balance(ctx, SUB, w);
			sub.forEach((l, i) => ctx.fillText(l, x, y + sentH + 8 * s + 11 * s + i * 16 * s));
			top = y + sentH + 8 * s + sub.length * 16 * s + 4 * s;
		}
		const head = page ? page.head : null;
		const L = layout(x - (page ? 0 : 8 * s), top, w + (page ? 0 : 4 * s), y + h - top, s, head);
		const { X, Y, rows, dw } = L;
		const la = faded();
		const sweep = Math.min(1, grow / 0.75);                    // how far through the year the rows have filled
		const kR = Math.min(1, Math.max(0, (grow - 0.72) / 0.14));
		const cw = Math.max(dw * 0.78, Math.min(dw, 0.9 * s));

		// ---- the rows: year, zero line, the hairline at 3 December's price, the columns
		rows.forEach((row, r) => {
			const zy = Math.round(row.zero) + 0.5;
			ctx.strokeStyle = C.rule; ctx.lineWidth = px1;
			ctx.beginPath(); ctx.moveTo(L.x0, zy); ctx.lineTo(L.x1, zy); ctx.stroke();
			ctx.font = row.y === 2026 ? monoB : mono; ctx.fillStyle = row.y === 2026 ? C.ink : C.ink2;
			ctx.textAlign = "right"; ctx.textBaseline = "middle";
			ctx.fillText(String(row.y), L.x0 - 8 * s, (row.t + row.zero) / 2 + 2 * s);
			ctx.textBaseline = "alphabetic";
		});
		const n0 = days.length;
		for (let i = 0; i < n0; i++) {
			const d = days[i];
			if (i === RED) continue;
			if (d.doy / 365 > sweep) continue;
			const r = rowOf(d.y), x0 = X(d.doy);
			ctx.fillStyle = d.v > PRICE ? C.ink : d.y === 2026 ? C.ink2 : C.ink3;
			const y0 = rows[r].zero, y1 = Y(r, d.v);
			ctx.fillRect(x0, Math.min(y0, y1), cw, Math.max(px1 * 0.6, Math.abs(y1 - y0)));
		}
		// the hairline at 3 December's price, across every row, drawn over the columns
		ctx.save();
		ctx.strokeStyle = C.ink2; ctx.lineWidth = px1; ctx.setLineDash([2 * s, 3 * s]); ctx.globalAlpha = 0.8 * Math.max(kR, sel >= 0 ? 1 : 0);
		rows.forEach((row, r) => { const hy = Math.round(Y(r, PRICE)) + 0.5; ctx.beginPath(); ctx.moveTo(L.x0, hy); ctx.lineTo(L.x1, hy); ctx.stroke(); });
		ctx.restore();

		// ---- 3 December 2026, in red, rising last
		const dR = days[RED], rR = rowOf(2026), xr = X(dR.doy);
		if (kR > 0) {
			const e = 1 - Math.pow(1 - kR, 3);
			const yTop = Y(rR, PRICE * e);
			const crw = Math.max(cw * 1.4, 3 * s);
			ctx.fillStyle = C.red; ctx.fillRect(xr + cw / 2 - crw / 2, yTop, crw, rows[rR].zero - yTop);
		}

		// ---- the labels: 3 December above its column, the higher days of 2022 above theirs
		if (la > 0) {
			ctx.globalAlpha = la * (sel >= 0 && sel !== RED ? 0.4 : 1);
			const big = `700 ${(exporting ? 21 : 19) * s}px ${C.sans}`;
			const ty = Y(rR, PRICE);
			ctx.textAlign = "right";
			ctx.font = big; const bw = ctx.measureText(eur(PRICE)).width;
			ctx.font = monoB; const dlw = ctx.measureText("3 DEC 2026").width;
			// the number and the date sit left of the column's top, on one line above the row
			const lx = xr - 6 * s;
			ctx.font = big; ctx.fillStyle = C.red; ctx.fillText(eur(PRICE), lx, ty - 6 * s);
			ctx.font = monoB; ctx.fillStyle = C.ink; ctx.fillText("3 DEC 2026", lx - bw - 8 * s, ty - 7 * s);
			ctx.strokeStyle = C.red; ctx.lineWidth = px1;
			// the 2022 days above it: one bracket over them and a name
			const rA = rowOf(AY), a0 = X(days[ABOVE[0]].doy), a1 = X(days[ABOVE[ABOVE.length - 1]].doy) + cw;
			const by = rows[rA].t - 4 * s;
			ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.moveTo(a0, by + 3 * s); ctx.lineTo(a0, by); ctx.lineTo(a1, by); ctx.lineTo(a1, by + 3 * s); ctx.stroke();
			ctx.font = mono; ctx.fillStyle = C.ink;
			const t2 = `${ABOVE.length} DAYS HIGHER, AUG–SEP ${AY}`;
			const t2w = ctx.measureText(t2).width;
			ctx.textAlign = a1 + 8 * s + t2w <= L.x1 ? "left" : "right";
			ctx.fillText(t2, ctx.textAlign === "left" ? a1 + 8 * s : a0 - 8 * s, by + 3 * s);
			ctx.globalAlpha = 1;
		}

		// ---- the months, under the last row
		if (la > 0) {
			ctx.globalAlpha = la;
			ctx.font = mono; ctx.fillStyle = C.ink2; ctx.textAlign = "left";
			const narrow = L.x1 - L.x0 < 520 * s;
			const ms = narrow ? [0, 3, 6, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
			const doyOf = m => Math.round((Date.UTC(2024, m, 1) - Date.UTC(2024, 0, 1)) / 864e5);
			const yb = rows[rows.length - 1].b + 16 * s;
			ms.forEach(m => {
				const mx = X(doyOf(m));
				ctx.strokeStyle = C.rule; ctx.lineWidth = px1; ctx.beginPath(); ctx.moveTo(Math.round(mx) + 0.5, yb - 13 * s); ctx.lineTo(Math.round(mx) + 0.5, yb - 6 * s); ctx.stroke();
				ctx.fillText(MONTHS[m].slice(0, 3).toUpperCase(), mx + 3 * s, yb);
			});
			ctx.globalAlpha = 1;
		}

		// ---- the reader's day: a ring of its column, and one number and one plain sentence beside it
		if (sel >= 0) {
			const d = days[sel], r = rowOf(d.y), sx = X(d.doy) + cw / 2;
			const y0 = rows[r].zero, y1 = Y(r, d.v);
			ctx.strokeStyle = sel === RED ? C.red : C.ink; ctx.lineWidth = 1.5 * s;
			ctx.strokeRect(sx - 3.5 * s, Math.min(y0, y1) - 3.5 * s, 7 * s, Math.abs(y1 - y0) + 7 * s);
			if (sel !== RED) { ctx.fillStyle = C.ink; ctx.fillRect(sx - Math.max(cw, 1.5 * s) / 2, Math.min(y0, y1), Math.max(cw, 1.5 * s), Math.max(px1, Math.abs(y1 - y0))); }
			const v = eur(d.v), t = sentence(sel);
			ctx.font = `700 ${18 * s}px ${C.sans}`; const vw = ctx.measureText(v).width;
			ctx.font = `500 ${14 * s}px ${C.sans}`;
			const lines = balance(ctx, t, Math.min(280 * s, w - 24 * s)), lw = Math.max(vw, ...lines.map(l => ctx.measureText(l).width));
			const bh = 22 * s + lines.length * 18 * s, bw = lw;
			// beside the column, on the side with more room, level with the row
			let bx = sx + 12 * s <= L.x1 - bw ? sx + 12 * s : sx - 12 * s - bw;
			if (sx - L.x0 > L.x1 - sx) bx = sx - 12 * s - bw;
			if (bx < L.x0 - L.labW || bx + bw > L.x1) bx = sx - bw / 2;      // no room beside it: centred over it
			let by = rows[r].t - bh - 2 * s;
			if (by < (page ? y : top) + 2 * s) by = rows[r].b + 6 * s;
			bx = Math.min(Math.max(bx, x + 4 * s), x + w - bw - 6 * s);
			by = Math.min(Math.max(by, y + 2 * s), y + h - bh - 4 * s);
			ctx.fillStyle = C.paper; ctx.globalAlpha = 0.95; ctx.fillRect(bx - 6 * s, by - 4 * s, bw + 12 * s, bh + 8 * s); ctx.globalAlpha = 1;
			ctx.textAlign = "left";
			ctx.font = `700 ${18 * s}px ${C.sans}`; ctx.fillStyle = sel === RED ? C.red : C.ink; ctx.fillText(v, bx, by + 17 * s);
			ctx.font = `500 ${14 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
			lines.forEach((l, k) => ctx.fillText(l, bx, by + 22 * s + 14 * s + k * 18 * s));
		}

		// ---- on the page, the way back to the overview
		let back = null;
		if (sel >= 0 && !exporting) {
			ctx.font = mono; ctx.textAlign = "left";
			const t = "ALL DAYS", tw = ctx.measureText(t).width, bw = tw + 18 * s, bh = 21 * s;
			const bx = x + w - bw - 8 * s, by = y + h - bh - 2 * s;
			ctx.fillStyle = C.paper; ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
			ctx.fillStyle = C.ink; ctx.fillText(t, bx + 9 * s, by + 14.5 * s);
			back = { x: bx - 8, y: by - 8, w: bw + 16, h: bh + 16 };
		}
		ctx.textAlign = "left";
		return { L, back };
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head .cd-text");
	let geo = null, W = 0, Hh = 0, raf = 0;
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		geo = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage) });
		CD.announce(readout().join(", "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(headEl);
	Promise.all([`400 12px ${C.mono}`, `700 12px ${C.mono}`, `500 14px ${C.sans}`, `600 17px ${C.sans}`, `700 18px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?d=2026-12-03: the day; anything else opens on the overview
	const q = CD.state.get("d") || "";
	sel = days.findIndex(d => d.iso === q);
	const pick = CD.selection({ initial: sel, key: "d", encode: i => days[i].iso, onChange: i => { sel = i; schedule(); } });
	CD.bindSelection(cv, pick, {
		// the day under the pointer: its row by height, its column by width; the "All days" box goes back
		at: e => {
			if (!geo) return -1;
			const rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
			const b = geo.back;
			if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return -1;
			const L = geo.L;
			if (mx < L.x0 - 6 || mx > L.x1 + 6) return -1;
			const r = L.rows.findIndex(row => my >= row.t - row.head && my <= row.b + 2);
			if (r < 0) return -1;
			const yr = L.rows[r].y, doy = Math.floor((mx - L.x0) / L.dw);
			const n = D.days[yr].length;
			if (doy < 0 || doy >= n) return -1;
			return firstIdx[yr] + doy;
		},
		// arrows step through the days in order
		step: (from, dir) => from < 0 ? (dir > 0 ? RED : RED) : Math.min(N - 1, Math.max(0, from + dir))
	});
	// the opening motion ends at once when the reader picks something
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1600)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	// the image is always the finished picture, even while the opening motion is still running
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow; grow = 1; draw(c, x, y, w, h, u * 1.6, true, null); grow = g; } };
})();
