// 2026-12-06 — people who reached the Canary Islands by boat in each month from January 2017 to November 2026,
// as horizontal bars on one scale (0 to 16,000), largest first. The twelve largest months get a named row with
// the number at the bar's end; the other 107 are a tail of thin bars. One accent: November 2026, red.
// "In time order" (the switch under the dek, ?order=time) moves every bar to its month's row, January 2017 at
// the top, with the years at the left. Picking a bar reads the month: people, and its rank in one sentence.
// Only the pinned month goes in the URL (?m=2023-10).
(function () {
	const C = CD.colors, D = window.CANARIES;
	const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const M = D.months.map(([key, v], i) => ({ key, v, i, y: +key.slice(0, 4), m: +key.slice(5, 7) }));
	const n = M.length, MAXV = 16000, NAMED = 12;
	const RANK = M.map((_, i) => i).sort((a, b) => M[b].v - M[a].v);
	RANK.forEach((i, r) => { M[i].rank = r; });
	const RED = M.findIndex(d => d.key === "2026-11"), SECOND = RANK[1];
	const fmt = v => v.toLocaleString("en-US");
	const short = d => `${MON[d.m - 1].slice(0, 3)} ${d.y}`;
	const long = d => `${MON[d.m - 1]} ${d.y}`;
	const SENTENCE = `${fmt(M[RED].v)} people reached the Canary Islands by boat in November 2026, more than in any month on record`;
	const SMALL = "Boat arrivals by month, January 2017 to November 2026, largest first. UNHCR; “on record” is Spain’s Interior Ministry’s claim.";

	let sel = -1, order = CD.state.get("order") === "time" ? 1 : 0, tt = order;   // order: 0 largest first, 1 time; tt: the drawn mix
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const ease = t => 1 - Math.pow(1 - t, 3);
	const ease2 = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
	// the opening: bars grow from the left, the top of the list first; the red one starts last
	const lenOf = i => {
		if (grow >= 1) return 1;
		const p = i === RED ? 1 : M[i].rank / n;
		return ease(Math.min(1, Math.max(0, (grow / 0.85) * 1.6 - p * 0.6)));
	};
	const faded = () => Math.min(1, Math.max(0, (grow - 0.72) / 0.28));

	function ordinal(k) { const s = ["th", "st", "nd", "rd"], v = k % 100; return k + (s[(v - 20) % 10] || s[v] || s[0]); }
	// ranks with ties: a month's rank is one more than the number of months with more people
	const above = i => M.filter(d => d.v > M[i].v).length, same = i => M.filter(d => d.v === M[i].v).length;
	function reading(i) {
		const d = M[i], r = above(i) + 1, t2 = same(i);
		if (d.v === 0) return [`${long(d)}: 0 people`, `One of the ${t2} months since January 2017 with none in UNHCR’s count.`];
		const head = `${long(d)}: ${fmt(d.v)} ${d.v === 1 ? "person" : "people"}`;
		const t = r === 1 ? "More than in any other month since January 2017."
			: t2 > 1 ? `Tied for the ${ordinal(r)} most of the ${n} months since January 2017.`
			: `The ${ordinal(r)} most of the ${n} months since January 2017.`;
		return [head, t];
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

	// the plot in the box (X, Y, W, H). Returns each row's place, for picking and for the reading.
	function plot(ctx, X, Y, W, H, s, q, pick, mix, cardSide) {
		const snap = v => Math.round(v / q) * q;
		const top = 20 * s;                                  // the scale's numbers
		const Yp = Y + top, Hp = H - top;
		// largest first: NAMED rows of P, then the tail of tp
		const gap = 8 * s;
		let P = Math.min(26 * s, Math.max(15 * s, (Hp - gap - (n - NAMED) * 2.2 * s) / NAMED));
		let tp = (Hp - gap - NAMED * P) / (n - NAMED);
		if (tp > 5 * s) { tp = 5 * s; P = Math.min(30 * s, (Hp - gap - (n - NAMED) * tp) / NAMED); }
		const tailY = Yp + NAMED * P + gap;
		const rankY = r => r < NAMED ? Yp + r * P : tailY + (r - NAMED) * tp;
		const rankH = r => r < NAMED ? P : tp;
		// in time order: equal rows
		const ty = Hp / n;
		// the label column: "Nov 2026" or "2017"
		const nameFont = `500 ${13 * s}px ${C.sans}`;
		ctx.font = nameFont;
		const labW = Math.max(...RANK.slice(0, NAMED).map(i => ctx.measureText(short(M[i])).width));
		const bx = snap(X + labW + 10 * s);
		ctx.font = `600 ${15 * s}px ${C.sans}`;
		const numW = ctx.measureText("15,754").width + 10 * s;
		const bw = X + W - bx - numW;
		const xv = v => bx + bw * v / MAXV;
		const fa = faded(), dim = pick >= 0;

		// the rows: where each month sits now, between the two orders
		const rows = M.map((d, i) => {
			const y0 = rankY(d.rank), h0 = rankH(d.rank), y1 = Yp + i * ty, h1 = ty;
			return { y: y0 + (y1 - y0) * mix, h: h0 + (h1 - h0) * mix };
		});
		const barH = (h, named) => named ? Math.max(4 * s, Math.min(h - 6 * s, h * 0.62)) : h < 2.2 * s ? h + q / 2 : Math.max(q, h * 0.66);

		// the scale: light lines at 5,000, 10,000 and 15,000, their numbers on top
		ctx.globalAlpha = fa; ctx.strokeStyle = C.rule; ctx.lineWidth = Math.max(q, s);
		ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
		for (const v of [5000, 10000, 15000]) {
			const x = snap(xv(v)) + q / 2;
			ctx.beginPath(); ctx.moveTo(x, Yp - 4 * s); ctx.lineTo(x, Y + H); ctx.stroke();
			ctx.fillText(fmt(v), x, Y + 12 * s);
		}
		ctx.globalAlpha = 1;

		// the bars
		for (let i = 0; i < n; i++) {
			const d = M[i], r = rows[i];
			const on = i === pick, red = i === RED;
			let bh = d.rank < NAMED ? barH(rankH(d.rank), true) * (1 - mix) + barH(ty, false) * mix : barH(r.h, false);
			if (on && bh < 3 * s) bh = 3 * s;
			const by = r.h < 2.2 * s && !on ? r.y : snap(r.y + (r.h - bh) / 2);
			ctx.globalAlpha = dim && !on && !red ? 0.75 : 1;
			ctx.fillStyle = red ? C.red : on ? C.ink : C.ink3;
			ctx.fillRect(bx, by, Math.max(q, bw * d.v / MAXV * lenOf(i)), r.h < 2.2 * s && !on ? bh : snap(bh));
		}
		ctx.globalAlpha = 1;

		// largest first: the twelve months' names at the left and numbers at the bar ends
		ctx.textBaseline = "middle";
		const a0 = (1 - Math.min(1, mix * 2));
		if (a0 > 0) for (let k = 0; k < NAMED; k++) {
			const i = RANK[k], d = M[i], r = rows[i], cy = r.y + r.h / 2 + s * 0.5;
			const on = i === pick, red = i === RED;
			ctx.globalAlpha = a0 * (dim && !on && !red ? 0.8 : 1);
			ctx.font = on || red ? `600 ${13 * s}px ${C.sans}` : nameFont; ctx.textAlign = "right";
			ctx.fillStyle = red ? C.red : C.ink;
			ctx.fillText(short(d), bx - 10 * s, cy);
			ctx.globalAlpha = a0 * fa; ctx.textAlign = "left";
			if (red) { ctx.font = `600 ${15 * s}px ${C.sans}`; ctx.fillStyle = C.red; }
			else { ctx.font = `${on || k === 1 ? 600 : 500} ${12.5 * s}px ${C.sans}`; ctx.fillStyle = on || k === 1 ? C.ink : C.ink2; }
			ctx.fillText(fmt(d.v), xv(d.v) + 6 * s, cy);
		}
		// in time order: the years at the left, and the two largest months named above their bars
		const a1 = Math.max(0, mix * 2 - 1);
		if (a1 > 0) {
			ctx.globalAlpha = a1; ctx.textAlign = "right"; ctx.textBaseline = "top";
			ctx.font = `400 ${12 * s}px ${C.mono}`; ctx.fillStyle = C.ink2;
			const yStep = ty * 12 < 15 * s ? 2 : 1;
			for (let i = 0; i < n; i++) if (M[i].m === 1 && (M[i].y - 2017) % yStep === 0) {
				ctx.fillText(String(M[i].y), bx - 10 * s, rows[i].y);
				ctx.strokeStyle = C.rule; ctx.lineWidth = Math.max(q, s);
				const ly = snap(rows[i].y) + q / 2;
				ctx.beginPath(); ctx.moveTo(bx - 6 * s, ly); ctx.lineTo(bx, ly); ctx.stroke();
			}
			ctx.textAlign = "right"; ctx.textBaseline = "alphabetic";
			for (const i of [RED, SECOND]) {
				const d = M[i], r = rows[i], red = i === RED;
				ctx.globalAlpha = a1 * fa * (dim && i !== pick && !red ? 0.8 : 1);
				ctx.font = `600 ${(red ? 15 : 13) * s}px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink;
				ctx.fillText(`${short(d)} · ${fmt(d.v)}`, xv(d.v), r.y - 4 * s);
			}
		}
		ctx.globalAlpha = 1;

		// the picked month's reading, in a room the bars leave empty: right of the tail (every bar there is under
		// 4,800) when largest first, beside the years 2017 to 2019 (all under 1,500) in time order; a line from the bar
		let card = null;
		if (pick >= 0 && !cardSide) {
			const timeMode = mix >= 0.5;
			const fx = xv(timeMode ? 1900 : 5600), fw = X + W - fx;
			const h = readingH(ctx, pick, fw, s);
			const ry = timeMode ? Yp + 4 * s : Math.min(Y + H - h, tailY + 6 * s);
			const r = rows[pick];
			ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(q, s);
			const ly = snap(r.y + r.h / 2) + q / 2, lx = xv(M[pick].v) + (pick < NAMED || timeMode ? 4 : 4) * s;
			const ty0 = Math.max(ry + 8 * s, Math.min(ry + h - 4 * s, ly));
			const inNamedLabel = !timeMode && M[pick].rank < NAMED;
			if (!inNamedLabel && pick !== RED && pick !== SECOND && Math.abs(ty0 - ly) < 60 * s) {
				ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(fx - 12 * s, ty0); ctx.lineTo(fx - 6 * s, ty0); ctx.stroke();
			}
			ctx.fillStyle = C.paper; ctx.fillRect(fx - 4 * s, ry, fw + 4 * s, h + 6 * s);
			drawReading(ctx, fx, ry, fw, s, pick);
			card = { x: fx, y: ry, w: fw, h };
		}
		return { rows, X, W, Yp, Hp, bx, card };
	}

	function readingH(ctx, i, w, s) {
		ctx.font = `400 ${15 * s}px ${C.sans}`;
		const body = wrap(ctx, reading(i)[1], w).length;
		ctx.font = `600 ${17 * s}px ${C.sans}`;
		return wrap(ctx, reading(i)[0], w).length * 22 * s + 4 * s + body * 21 * s;
	}
	function drawReading(ctx, X, Y, w, s, i) {
		const [v, t] = reading(i);
		ctx.globalAlpha = 1; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${17 * s}px ${C.sans}`; ctx.fillStyle = i === RED ? C.red : C.ink;
		const hl = wrap(ctx, v, w);
		hl.forEach((l, k) => ctx.fillText(l, X, Y + 16 * s + k * 22 * s));
		ctx.font = `400 ${15 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		wrap(ctx, t, w).forEach((l, k) => ctx.fillText(l, X, Y + hl.length * 22 * s + 4 * s + 15 * s + k * 21 * s));
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const q = page ? 1 / page.dpr : 1 / 2;
		if (!page) {
			// a shared image: the sentence, the small line, then the list, largest first
			const wide = w > h * 1.3, cw = wide ? w * 0.36 : w;
			const fs = wide ? Math.min(30 * s, w / 26) : Math.max(19 * s, Math.min(28 * s, w / 22));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			const lines = wrap(ctx, SENTENCE, cw);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.18));
			let used = lines.length * fs * 1.18 + 12 * s;
			ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
			const sm = wrap(ctx, SMALL, cw);
			sm.forEach((l, i) => ctx.fillText(l, x, y + used + 12 * s + i * 16 * s));
			used += sm.length * 16 * s + 26 * s;
			if (wide) plot(ctx, x + cw + 40 * s, y, w - cw - 40 * s, h, s, q, -1, 0, true);
			else plot(ctx, x, y + used, w, h - used, s, q, -1, 0, true);
			return null;
		}
		const head = page.head, gut = head ? page.gut : Math.max(16 * s, page.gut);
		if (head) {
			const ax = head.x + head.w + 48 * s, aw = x + w - gut - ax;
			// the reading under the title block when it fits there, beside the row otherwise
			let side = false;
			if (sel >= 0) {
				const ry = head.y + head.h + 28 * s;
				side = ry + readingH(ctx, sel, head.w, s) < y + h - 12 * s;
				if (side) drawReading(ctx, head.x, ry, head.w, s, sel);
			}
			return plot(ctx, ax, y + 16 * s, aw, h - 30 * s, s, q, sel, ease2(tt), side);
		}
		return plot(ctx, x + gut, y + 6 * s, w - 2 * gut, h - 12 * s, s, q, sel, ease2(tt), false);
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

	// the order switch under the dek
	const sw = document.getElementById("order"), reduce = matchMedia("(prefers-reduced-motion: reduce)");
	const btns = [...sw.querySelectorAll("button")];
	const mark = () => btns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.order === "time") === (order === 1))));
	let anim = 0;
	const label = () => cv.setAttribute("aria-label", cv.getAttribute("aria-label").replace(/largest first|in time order, January 2017 at the top/, order ? "in time order, January 2017 at the top" : "largest first"));
	function setOrder(o) {
		if (o === order) return;
		order = o; mark();
		CD.state.set({ order: o ? "time" : null });
		label();
		cancelAnimationFrame(anim);
		if (reduce.matches) { tt = o; schedule(); return; }
		const from = tt, t0 = performance.now();
		const step = t => { const k = Math.min(1, (t - t0) / 650); tt = from + (o - from) * k; paint(); if (k < 1) anim = requestAnimationFrame(step); };
		anim = requestAnimationFrame(step);
	}
	btns.forEach(b => b.addEventListener("click", () => setOrder(b.dataset.order === "time" ? 1 : 0)));
	mark(); label();

	// ?m=2023-10: a month; nothing is the overview
	sel = M.findIndex(d => d.key === CD.state.get("m"));
	const pick = CD.selection({ initial: sel, key: "m", encode: i => M[i].key, onChange: i => { sel = i; if (i >= 0) grow = 1; schedule(); } });
	CD.bindSelection(cv, pick, {
		// the row under the pointer; the pinned one again, or outside the plot, goes back
		at: e => {
			if (!lay) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			let i = -1;
			if (mx >= lay.X - 8 && mx <= lay.X + lay.W + 8 && my >= lay.Yp - 2 && my <= lay.Yp + lay.Hp + 4) {
				let best = Infinity;
				lay.rows.forEach((row, k) => { const dd = my < row.y ? row.y - my : my > row.y + row.h ? my - row.y - row.h : 0; if (dd < best) { best = dd; i = k; } });
			}
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		// arrows step down and up the bars as they are ordered now, and wrap
		step: (from, dir) => {
			const seq = order ? M.map((_, i) => i) : RANK;
			if (from < 0) return dir > 0 ? seq[0] : seq[n - 1];
			return seq[(seq.indexOf(from) + dir + n) % n];
		}
	});
	if (sel >= 0) grow = 1;
	if (grow < 1) {
		const t0 = performance.now() + 250;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1500)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel; grow = 1; sel = -1; draw(c, x, y, w, h, u * (w > h * 1.3 ? 1.6 : 1.5), true, null); grow = g; sel = sv; } };
})();
