// 2026-11-29 — measles cases in the United States each year, 1974 to 2026. One line, a dot
// for each year, the stretch from 2025 to 2026 and the 2026 point in red, and a dashed hairline at 6,039
// running back to where the line last stood that high, in 1991. Picking a year reads its count.
(function () {
	const C = CD.colors, D = window.MEASLES;
	const Y0 = D.years[0][0], N = D.years.length, YN = D.years[N - 1][0];
	const cases = D.years.map(r => r[1]), LAST = cases[N - 1];
	const MAX = 60000;
	const S1 = "6,039 measles cases in the US in 2026, the most since 1991.";
	const SUB = "MEASLES CASES REPORTED IN THE US EACH YEAR, 1974–2026 (TO 24 NOVEMBER) · CDC";
	const fmt = n => n.toLocaleString("en-US");
	// where the line last stood at 2026's height: between 1991 and 1992
	const iHi = D.years.findIndex(r => r[0] === D.lastHigher);
	const xCross = iHi + (cases[iHi] - LAST) / (cases[iHi] - cases[iHi + 1]);
	const NOTES = [{ year: D.eliminated, text: "DECLARED ELIMINATED" }, { year: 2019, text: fmt(cases[2019 - Y0]) }];

	let sel = -1;
	// the opening motion, once on load (NEXT.md, "Opening motion"): grow runs 0 to 1; the line is drawn
	// through the years over its first four fifths, then the labels fade in. Still under reduced motion.
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const moved = () => 1 - Math.pow(1 - Math.min(1, grow / 0.8), 3);
	const faded = () => Math.min(1, Math.max(0, (grow - 0.8) / 0.2));

	const sentence = i => i === N - 1 ? `2026, to 24 November: ${fmt(LAST)} cases` : `${Y0 + i}: ${fmt(cases[i])} cases`;
	function readout() {
		if (sel < 0) return [S1];
		return [sentence(sel)];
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

	// Two frames. On the page the chart is the page: the title is HTML and, on wide screens, lies over
	// the top left of the stage (page.head is its box), so the plot starts under it or beside it.
	// A shared image has no title, so the drawing carries the sentence and one small line above the plot.
	function draw(ctx, x, y, w, h, s, exporting, page) {
		const px1 = Math.max(1, s);
		const mono = `400 ${11.5 * s}px ${C.mono}`, monoB = `700 ${11.5 * s}px ${C.mono}`;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineCap = "round";
		const head = page ? page.head : null;
		let top = y;

		if (!page) {
			const fs = Math.min(34 * s, w / 19);
			ctx.font = `600 ${fs}px ${C.sans}`;
			const lines = balance(ctx, S1, Math.min(w, 720 * s));
			ctx.fillStyle = C.ink;
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.14));
			const sentH = lines.length * fs * 1.14;
			ctx.font = mono; ctx.fillStyle = C.ink2;
			const sub = balance(ctx, SUB, w);
			sub.forEach((l, i) => ctx.fillText(l, x, y + sentH + 8 * s + 11 * s + i * 16 * s));
			top = y + sentH + 8 * s + sub.length * 16 * s + 22 * s;
		}

		// ---- the frame of the plot
		ctx.font = mono;
		const yLabW = ctx.measureText("60,000").width;
		const padB = 26 * s, padT = 34 * s, padR = (page ? 22 : 6) * s;
		let pl = x + yLabW + (page ? 18 : 10) * s;
		const pr = x + w - padR, yB = y + h - padB;
		let yT = top + padT;
		if (head) {
			// either the plot passes under the title or it starts beside it, whichever leaves the larger plot
			const under = (yB - (head.y + head.h + 22 * s)) * (pr - pl);
			const beside = (yB - yT) * (pr - (head.x + head.w + 40 * s + yLabW));
			if (under >= beside) yT = head.y + head.h + 22 * s + padT * 0.4;
			else pl = head.x + head.w + 40 * s + yLabW;
		}
		const X = i => pl + i / (N - 1) * (pr - pl);
		const Y = v => yB - v / MAX * (yB - yT);

		// ---- gridlines at 20,000, 40,000 and 60,000, and the baseline
		ctx.lineWidth = px1; ctx.textBaseline = "middle"; ctx.textAlign = "right";
		[0, 20000, 40000, 60000].forEach(v => {
			const gy = Math.round(Y(v)) + 0.5;
			ctx.strokeStyle = v ? C.rule : C.ink3; ctx.beginPath(); ctx.moveTo(pl, gy); ctx.lineTo(pr, gy); ctx.stroke();
			ctx.fillStyle = C.ink2; ctx.fillText(fmt(v), pl - 8 * s, gy);
		});
		ctx.textBaseline = "alphabetic";
		// years along the bottom: 1974, the decades, and 2026 at the right end
		ctx.textAlign = "center"; ctx.strokeStyle = C.ink3;
		const selX = sel >= 0 ? X(sel) : null;
		const narrow = pr - pl < 600 * s;
		const ticks = narrow ? [1980, 1990, 2000, 2010, 2020] : [Y0, 1980, 1990, 2000, 2010, 2020];
		ticks.forEach(yr => {
			const tx = X(yr - Y0);
			if (selX !== null && Math.abs(tx - selX) < 34 * s) return;
			if (X(N - 1) - tx < 46 * s) return;
			ctx.beginPath(); ctx.moveTo(tx, yB); ctx.lineTo(tx, yB + 4 * s); ctx.stroke();
			ctx.fillStyle = C.ink2; ctx.font = mono; ctx.fillText(String(yr), tx, yB + 18 * s);
		});
		if (selX === null || sel === N - 1 || Math.abs(X(N - 1) - selX) >= 34 * s) {
			ctx.font = monoB; ctx.fillStyle = C.ink; ctx.textAlign = "right";
			ctx.fillText(String(YN), pr + (page ? 8 : 4) * s, yB + 18 * s);
		}

		// ---- the line, drawn through the years on load
		const mv = moved(), la = faded(), iNow = (N - 1) * mv;
		const pts = [];
		for (let i = 0; i < N; i++) {
			if (i <= iNow) { pts.push([X(i), Y(cases[i]), i]); continue; }
			const a = pts[pts.length - 1];
			if (a) { const f = iNow - (i - 1); pts.push([X(iNow), Y(cases[i - 1] + (cases[i] - cases[i - 1]) * f), iNow]); }
			break;
		}
		const grey = pts.filter(p => p[2] <= N - 2);
		const red = pts.filter(p => p[2] >= N - 2);
		ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.6 * s;
		ctx.beginPath(); grey.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
		if (red.length >= 2 && red[0][2] === N - 2) {
			ctx.strokeStyle = C.red; ctx.lineWidth = 2.6 * s;
			ctx.beginPath(); red.forEach((p, j) => j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
		}
		// a small dot for each year the line has reached
		for (let i = 0; i < N - 1 && i <= iNow; i++) {
			ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(X(i), Y(cases[i]), 3.4 * s, 0, 7); ctx.fill();
			ctx.fillStyle = C.ink2; ctx.beginPath(); ctx.arc(X(i), Y(cases[i]), 2.2 * s, 0, 7); ctx.fill();
		}

		// ---- once the line is drawn: the dashed hairline at 6,039 back to 1991, the notes, the red point
		const yL = Y(LAST), xL = X(N - 1);
		if (la > 0) {
			ctx.globalAlpha = la;
			ctx.strokeStyle = C.red; ctx.lineWidth = px1; ctx.setLineDash([4 * s, 4 * s]);
			ctx.globalAlpha = la * 0.7;
			ctx.beginPath(); ctx.moveTo(X(xCross), Math.round(yL) + 0.5); ctx.lineTo(xL - 9 * s, Math.round(yL) + 0.5); ctx.stroke();
			ctx.setLineDash([]); ctx.globalAlpha = la;
			ctx.font = monoB; ctx.fillStyle = C.ink; ctx.textAlign = "left";
			ctx.fillText(`MOST SINCE ${D.lastHigher}`, X(xCross) + 6 * s, yL - 7 * s);
			// the quiet notes, each above its year
			// on a phone only the first note, one word set from its year to the right (the year is the tick under it)
			ctx.fillStyle = C.ink2; ctx.textAlign = "center";
			if (sel < 0) (narrow ? [NOTES[0]] : NOTES).forEach(n => {
				const i = n.year - Y0;
				if (narrow) { ctx.textAlign = "left"; ctx.fillText("ELIMINATED", X(i) - 3 * s, Y(cases[i]) - 10 * s); return; }
				const tx = X(i), ty = Y(cases[i]) - 10 * s;
				const tw = ctx.measureText(n.text).width;
				const cx = Math.min(Math.max(tx, pl + tw / 2), xL - 60 * s - tw / 2);
				ctx.fillText(n.text, cx, ty);
			});
			ctx.globalAlpha = 1;
		}
		if (mv >= 1) {
			ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(xL, yL, 8 * s, 0, 7); ctx.fill();
			ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(xL, yL, 6 * s, 0, 7); ctx.fill();
			ctx.globalAlpha = la;
			ctx.textAlign = "right";
			ctx.font = `700 ${(exporting ? 22 : 18) * s}px ${C.sans}`; ctx.fillStyle = C.red;
			ctx.fillText(fmt(LAST), xL + (page ? 8 : 4) * s, yL - 34 * s);
			ctx.font = mono; ctx.fillStyle = C.ink2;
			ctx.fillText("TO 24 NOV", xL + (page ? 8 : 4) * s, yL - 17 * s);
			ctx.globalAlpha = 1;
		}

		// ---- the reader's year: a hairline, a ring on its dot, and one plain sentence beside it
		if (sel >= 0) {
			const sx = Math.round(X(sel)) + 0.5, sy = Y(cases[sel]);
			ctx.strokeStyle = C.ink; ctx.lineWidth = px1;
			ctx.beginPath(); ctx.moveTo(sx, yB); ctx.lineTo(sx, sy + 7 * s); ctx.stroke();
			ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(sx, sy, 6 * s, 0, 7); ctx.fill();
			ctx.strokeStyle = sel === N - 1 ? C.red : C.ink; ctx.lineWidth = 2 * s;
			ctx.beginPath(); ctx.arc(sx, sy, 5 * s, 0, 7); ctx.stroke();
			ctx.font = monoB; ctx.fillStyle = C.ink; ctx.textAlign = "center";
			if (sel !== N - 1) ctx.fillText(String(Y0 + sel), Math.min(Math.max(sx, pl + 16 * s), pr - 16 * s), yB + 18 * s);
			const t = sel === N - 1 ? "" : sentence(sel);
			if (t) {
			ctx.font = `600 ${14 * s}px ${C.sans}`;
			const tw = ctx.measureText(t).width;
			let tx = Math.min(Math.max(sx - tw / 2, pl + 4 * s), pr - tw);
			// above its dot; a low year's sentence sits above the dashed line, so it never covers the line
			let ty = Math.min(sy - 18 * s, yL - 28 * s);
			if (sel === N - 1) ty = yL - 58 * s;
			if (ty < yT - 10 * s) ty = sy + 30 * s;
			if (ty < sy - 24 * s) { ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.beginPath(); ctx.moveTo(sx, sy - 7 * s); ctx.lineTo(sx, ty + 8 * s); ctx.stroke(); }
			ctx.fillStyle = C.paper; ctx.fillRect(tx - 5 * s, ty - 15 * s, tw + 10 * s, 21 * s);
			ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.fillText(t, tx, ty);
			}
		}

		// ---- on the page, the way back to the overview
		let back = null;
		if (sel >= 0 && !exporting) {
			ctx.font = mono; ctx.textAlign = "left";
			const t = "ALL YEARS", tw = ctx.measureText(t).width, bw = tw + 18 * s, bh = 21 * s;
			const bx = pr - bw, by = yT - bh - 6 * s;
			ctx.fillStyle = C.paper; ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
			ctx.fillStyle = C.ink; ctx.fillText(t, bx + 9 * s, by + 14.5 * s);
			back = { x: bx - 8, y: by - 8, w: bw + 16, h: bh + 16 };
		}
		ctx.textAlign = "left";
		return { pl, pr, yT, back, iAt: mx => Math.round((mx - pl) / (pr - pl) * (N - 1)) };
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
	// ask for every face the drawing uses, so an image shared in the first instant is the finished frame
	Promise.all([`400 12px ${C.mono}`, `700 12px ${C.mono}`, `600 14px ${C.sans}`, `600 17px ${C.sans}`, `700 18px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?y=1990: the year; anything else opens on the overview
	const q = CD.state.get("y") || "";
	sel = /^\d{4}$/.test(q) ? +q - Y0 : -1;
	if (sel < 0 || sel >= N) sel = -1;
	const pick = CD.selection({ initial: sel, key: "y", encode: i => String(Y0 + i), onChange: i => { sel = i; schedule(); } });
	CD.bindSelection(cv, pick, {
		// anywhere over the plot picks the nearest year; the "All years" box and the margins go back
		at: e => {
			if (!geo) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			const b = geo.back;
			if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return -1;
			if (mx < geo.pl - 14 || mx > geo.pr + 14 || my < geo.yT - 30) return -1;
			return Math.min(N - 1, Math.max(0, geo.iAt(mx)));
		},
		step: (from, dir) => from < 0 ? (dir > 0 ? 0 : N - 1) : Math.min(N - 1, Math.max(0, from + dir))
	});
	// the opening motion ends at once when the reader picks something
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1800)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	// the image is always the finished picture, even while the opening motion is still running
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow; grow = 1; draw(c, x, y, w, h, u * 1.6, true, null); grow = g; } };
})();
