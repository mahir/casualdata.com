// 2026-12-27: a group portrait with 100 places on its steps, one for every 16,695 Korean women aged 30-34 now.
// Move the years and each younger age walks in from the left while the oldest leaves on the right. A place nobody
// takes stays an empty outline. The strip of ages is the slider: its bars are the women and girls themselves.
// The one red thing is today's 20-24s, who are the early thirties of 2036.
(function () {
	const C = CD.colors, D = window.KOREA, F = D.figures, NOW = D.bands[0].women;
	const cv = document.getElementById("cv"), stage = document.getElementById("stage"), ctx = cv.getContext("2d");
	const REST = 10, LAST = 30, MAXA = 34;
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const P = () => C.dark
		? { ground: "#31465F", stepA: "#3A5270", stepB: "#354B67", line: "#8FA9C6", empty: "#22344A", shade: "#D03A20", bar: "#6E86A2" }
		: { ground: "#F8DA95", stepA: "#F3CD7E", stepB: "#F6D48A", line: "#94703A", empty: "#FDF1D2", shade: "#B92411", bar: "#B08740" };
	const red = a => a >= 20 && a <= 24;
	const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

	// which of a year group's 20 places are taken: spread over the rows, the same on every load
	const taken = F.map((n, a) => {
		const g = rng(a * 31 + 5), order = [...Array(20).keys()].map(k => [((k * 7 + a * 3) % 20) + g() * 0.9, k]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
		return new Set(order.slice(0, n));
	});
	const LOOKS = F.map((n, a) => [...Array(20).keys()].map(k => look(a * 200 + k, red(a))));
	const EMPTY = [...Array(100).keys()].map(k => look(k + 9000, false).style);

	// one number and one plain sentence for a year; three years add the reason
	const WHY = { 10: ", born after births fell about a third in ten years", 30: ", this year’s babies among them" };
	const info = t => {
		const y = D.years[t], a = 30 - t, b = 34 - t, n = y.whole;
		const who = a >= 18 ? "Women" : b < 18 ? "Girls" : "Women and girls";
		return t === 0 ? { year: y.year, n, head: "women aged 30 to 34 now", line: "A large generation, and one reason births are rising" }
			: { year: y.year, n, head: `in ${y.year}, for every 100 now`, line: `${who} now ${a} to ${b}${WHY[t] || ""}` };
	};

	// how the 100 places fit a box: 10, 15 or 20 across, whichever gives the largest figures. Then the picture is
	// exactly as wide as its places, so nobody outside the 100 is in it.
	function fit(w, h) {
		let best = null;
		for (const [bc, rows] of [[2, 10], [3, 7], [4, 5]]) {
			const cw = Math.min(w / (5 * bc + 0.6), h / ((rows - 1) * 0.40 + 1.20) / 2.72), H = cw * 2.72;
			if (!best || H > best.H) best = { bc, rows, H, cw: Math.min(w / (5 * bc + 0.6), cw * 1.45) };
		}
		best.rh = Math.min((h - best.H * 1.20) / (best.rows - 1), best.H * 0.56);
		best.w = best.cw * (5 * best.bc + 0.6); best.h = Math.min(h, (best.rows - 1) * best.rh + best.H * 1.20);
		return best;
	}

	// align: 0 left, 0.5 middle, 1 right. Returns the picture's own box.
	function portrait(c, x, y, w, h, t, lw, align = 0.5) {
		const p = P(), g = fit(w, h), { bc, rows, cw, H, rh } = g, bw = bc * cw, skip = bc * rows - 20;
		x += (w - g.w) * align; w = g.w; h = g.h;
		const x0 = x + cw * 0.3, x1 = x0 + 5 * bw, y0 = y + h - (rows - 1) * rh - H * 0.05;      // y0: the feet of the back row
		const at = (r, q) => r === 0 && skip ? (q - skip + 0.5) * bw / (bc - skip) : (q + 0.5) * cw;       // a back row of ten stands as evenly as the others
		c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
		c.fillStyle = p.ground; c.fillRect(x, y, w, h);
		const mv = Math.sin(Math.PI * (t % 1));                                                    // between two years everyone is walking
		for (let r = 0; r < rows; r++) {
			const feet = y0 + r * rh, off = (r % 2 ? 1 : -1) * cw * 0.13, ground = r % 2 ? p.stepA : p.stepB;
			c.fillStyle = ground; c.fillRect(x, feet - H * 0.42, w, h);
			const here = [];
			for (let a = Math.max(0, Math.floor(29 - t)); a <= Math.min(MAXA, Math.ceil(35 - t)); a++)
				for (let q = 0; q < bc; q++) { const k = r * bc + q - skip; if (k < 0 || !taken[a].has(k)) continue;
					let X = x0 + (a + t - 30) * bw + at(r, q);
					if (X < x0) X = x0 - (x0 - X) * 2.6; if (X > x1) X = x1 + (X - x1) * 2.6;             // who is not in this picture stands clear of it
					here.push({ red: red(a), x: X + off, o: LOOKS[a][k], k }); }
			for (let i = 0; i < 5 * bc; i++) {
				if (r * bc + i % bc - skip < 0) continue;
				const X = x0 + Math.floor(i / bc) * bw + at(r, i % bc) + off;
				// an outline only where the place is empty in the year before or after: it rises from behind its step, or sinks back
				const k = r * bc + i % bc - skip, b = Math.floor(i / bc), t0 = Math.floor(t), f = t - t0, empty = u => taken[30 - Math.min(LAST, u) + b].has(k) ? 0 : 1;
				const near = empty(t0) * (1 - f) + empty(t0 + 1) * f;
				if (near > 0.01) { c.save(); c.beginPath(); c.rect(x, feet - H * 1.2, w, H * 1.2 + 2 * lw); c.clip(); person(c, X, feet + (1 - near) * H * 1.1, H, { style: EMPTY[(r * 5 * bc + i) % 100], line: p.line, lw: 1.2 * lw, fill: p.empty }); c.restore(); }
			}
			for (const m of here) if (m.x > x - cw && m.x < x + w + cw) person(c, m.x, feet - mv * H * 0.02 * Math.abs(Math.sin(t * 9 + m.k * 1.7)), H, m.red ? { ...m.o, top: C.red, shade: p.shade } : m.o);
		}
		c.restore();
		return { x, y, w, h };
	}

	// the strip: one bar for each year of age, newborn at the left; the frame is who is in the portrait
	function strip(c, x, y, w, h, t, s) {
		const p = P(), bw = w / 35, foot = 17 * s, bh = h - foot, top = 26 * s, max = Math.max(...D.women.slice(0, 35));
		const fx = x + (30 - t) * bw;
		for (let a = 0; a < 35; a++) {
			const v = D.women[a] / max * (bh - top), X = x + a * bw, inn = a >= 30 - t - 0.01 && a <= 34 - t + 0.01;
			c.fillStyle = red(a) ? C.red : inn ? C.ink : p.bar; c.fillRect(X + bw * 0.09, y + bh - v, bw * 0.82, v);
		}
		c.strokeStyle = C.ink; c.lineWidth = 2 * s; c.strokeRect(fx, y + 21 * s, 5 * bw, bh - 20 * s);
		c.font = `600 ${13 * s}px ${C.sans}`; const lab = `‹  ${2026 + Math.round(t)}  ›`, lw = c.measureText(lab).width + 14 * s, lx = clamp(fx + 2.5 * bw - lw / 2, x, x + w - lw);
		c.fillStyle = C.ink; c.fillRect(lx, y, lw, 21 * s); c.fillStyle = C.paper; c.textAlign = "center"; c.fillText(lab, lx + lw / 2, y + 15 * s);
		c.fillStyle = C.ink2; c.font = `400 ${12 * s}px ${C.mono}`;
		for (const a of [0, 10, 20, 30]) { c.textAlign = a ? "center" : "left"; c.fillText(a ? String(a) : "AGE NOW", x + (a ? (a + 0.5) * bw : 0), y + h - 3 * s); }
		c.textAlign = "left";
		c.globalAlpha = clamp(11.5 - t, 0, 1); c.fillStyle = C.ink; c.font = `400 ${13 * s}px ${C.sans}`; const up = `Jan–Oct 2026 births: +${D.births.rise_pct}%`, room = x + 22.5 * bw - lw / 2 - 6 * s; c.fillText(x + c.measureText(up).width < room ? up : `Births up ${D.births.rise_pct}%, Jan–Oct`, x, y + 14 * s);
		c.strokeStyle = C.ink; c.lineWidth = s; c.beginPath(); c.moveTo(x + bw / 2, y + 20 * s); c.lineTo(x + bw / 2, y + bh - D.women[0] / max * (bh - top) - 3 * s); c.stroke(); c.globalAlpha = 1;
		return { x, w, y, h };
	}

	function reading(c, x, y, w, t, s) {
		const i = info(Math.round(t)); c.textAlign = "left"; c.fillStyle = C.ink;
		c.font = `600 ${50 * s}px ${C.sans}`; c.fillText(String(i.n), x, y + 38 * s);
		const nx = x + Math.max(c.measureText("68").width, c.measureText(String(i.n)).width) + 11 * s;
		c.font = `600 ${16 * s}px ${C.sans}`; c.fillText(i.head, nx, y + 13 * s);
		c.font = `400 ${14.5 * s}px ${C.sans}`; CD.balance(c, i.line, x + w - nx).forEach((l, j) => c.fillText(l, nx, y + (32 + j * 18) * s));
	}

	const box0 = () => ({ x: parseFloat(getComputedStyle(document.querySelector(".cd-foot")).paddingLeft) || 20 });     // the page's own side margin
	let T = still ? REST : 0, target = REST, zone = null;
	function drawStage() {
		const r = stage.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(3, devicePixelRatio || 1);
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.textBaseline = "alphabetic";
		const box = CD.headBox(stage);
		if (box) {
			const x = box.x + box.w + 44, w = W - x - box.x, sh = clamp(H * 0.19, 90, 140);
			const b = portrait(ctx, x, 24, w, H - sh - 44, T, 1, 1);
			zone = strip(ctx, b.x, H - sh - 6, b.w, sh, T, 1);
			reading(ctx, box.x, box.y + box.h + 44, Math.min(box.w, b.x - box.x - 20), T, H > 640 ? 1.4 : 1.1);
		} else {
			const m = box0().x, rh = 80, small = H < 380, sh = small ? 0 : clamp(H * 0.18, 96, 130);
			reading(ctx, m, 6, W - 2 * m, T, 1);
			zone = small ? null : strip(ctx, m, rh, W - 2 * m, sh, T, 1);
			const y = rh + (sh ? sh + 8 : 0); portrait(ctx, m, y, W - 2 * m, H - y - 2, T, 1);
		}
	}

	const ABOUT = (Math.round(D.perFigure / 100) * 100).toLocaleString("en-US");
	const SAY = "South Korea is having more babies again. But for every 100 Korean women in their early thirties, there are only 68 in their early twenties";
	function drawExport(c, x, y, w, h, s) {
		const t = sel.pinned >= 0 ? sel.pinned : REST, i = info(t), wide = w > h * 1.2;
		const text = t === REST ? SAY : t === 0 ? "South Korea is having more babies again. One reason is a large generation of women, now aged 30 to 34" : `For every 100 Korean women aged 30 to 34 now, ${i.n} reach that age by ${i.year}. They are ${30 - t} to ${34 - t} today`;
		const tw = wide ? w * 0.36 : w, fs = (wide ? 54 : 52) * s;
		c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; c.font = `500 ${fs}px ${C.sans}`;
		const L = wide ? CD.wrap(c, text, tw) : CD.balance(c, text, tw); L.forEach((l, j) => c.fillText(l, x, y + fs * 0.8 + j * fs * 1.1));
		const ty = y + L.length * fs * 1.1 + 8 * s, note = `One figure is about ${ABOUT} Korean women.` + (t === REST ? " In red: aged 20 to 24 now, 30 to 34 in 2036, when birth rates are highest." : " Birth rates are highest at 30 to 34.") + (t ? " Outlines are the drop from today." : "");
		c.font = `400 ${26 * s}px ${C.sans}`; c.fillStyle = C.ink2; const N = CD.balance(c, note, tw);
		N.forEach((l, j) => c.fillText(l, x, ty + (30 + j * 33) * s));
		if (wide && t === REST && y + h - ty > 330 * s) [[0, "now"], [REST, "in 2036"], [LAST, "in 2056"]].forEach(([u, when], j) => {          // the empty corner of a wide image: the same 100 places, three times
			const X = x + j * tw / 3; c.fillStyle = C.ink; c.font = `600 ${84 * s}px ${C.sans}`; c.fillText(String(info(u).n), X, y + h - 44 * s);
			c.font = `400 ${26 * s}px ${C.sans}`; c.fillText(when, X, y + h - 6 * s); if (!j) c.fillText("Women aged 30 to 34, for every 100 now", X, y + h - 134 * s); });
		if (wide) portrait(c, x + tw + 50 * s, y, w - tw - 50 * s, h, t, 1.8 * s);
		else { const py = ty + (30 + N.length * 33) * s; portrait(c, x, py, w, y + h - py, t, 1.8 * s); }
	}

	// ---------- moving the years ----------
	let raf = 0, from = 0, t0 = 0, dur = 0;
	const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
	function tick(now) { const u = clamp((now - t0) / dur, 0, 1); T = from + (target - from) * ease(u); drawStage(); if (u < 1) raf = requestAnimationFrame(tick); else { T = target; raf = 0; drawStage(); } }
	let acts = [];                                             // the opening's later steps; the reader's first move ends them
	function go(to, ms, wait = 0, scene) {
		if (!scene) { acts.forEach(clearTimeout); acts = []; }
		cancelAnimationFrame(raf); target = to; from = T;
		if (still || Math.abs(to - T) < 0.001) { T = to; raf = 0; drawStage(); return; }
		dur = ms || clamp(Math.abs(to - T) * 260, 380, 2600); t0 = performance.now() + wait; raf = requestAnimationFrame(tick);
	}
	const y0 = +CD.state.get("y"), first = y0 >= 2026 && y0 <= 2056 ? Math.round(y0) - 2026 : -1;
	const sel = CD.selection({ initial: first, key: "y", encode: i => String(2026 + i), onChange(i) {
		go(i < 0 ? REST : i); const n = info(i < 0 ? REST : i); CD.announce(`${n.n} ${n.head}. ${n.line}`);
	} });
	CD.bindSelection(cv, sel, {
		at(e) {
			const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = zone;
			const inside = z && y > z.y - 8 && y < z.y + z.h + 6 && x > z.x - 30 && x < z.x + z.w + 30;
			const year = () => clamp(Math.round(32.5 - (x - z.x) / z.w * 35), 0, LAST);
			if (z && (inside || (e.type === "pointermove" && e.pointerType !== "mouse"))) return year();
			if (e.type === "pointerdown") { const t = sel.pinned < 0 ? REST : sel.pinned; return t >= LAST ? 0 : (Math.floor(t / 5) + 1) * 5; }   // a tap on the portrait: the next five-year group
			return sel.pinned;
		},
		step: (i, d) => clamp((i < 0 ? REST : i) + d, 0, LAST)
	});
	CD.exporter = { draw: drawExport, readout() { const i = info(sel.pinned < 0 ? REST : sel.pinned); return [`${i.n} ${i.head}`, "Korean citizens on the resident register, November 2026"]; } };

	new ResizeObserver(drawStage).observe(stage);
	addEventListener("cd-theme", drawStage); stage.addEventListener("cd:chart", drawStage);
	Promise.all([`400 16px ${C.sans}`, `500 16px ${C.sans}`, `600 16px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(() => { if (first >= 0) { T = first; target = first; } drawStage(); const n = info(first < 0 ? REST : first); CD.announce(`${n.n} ${n.head}. ${n.line}`);
		// the opening: all 100 now, 68 in 2036, on to 37 in 2056, and back to rest on 2036
		if (first < 0 && !still) { go(REST, 3600, 1100, true); acts = [[LAST, 4200, 6900], [REST, 2400, 13400]].map(([to, ms, at]) => setTimeout(() => go(to, ms, 0, true), at)); } });
})();
