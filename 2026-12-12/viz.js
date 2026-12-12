// 2026-12-12 — every day of Israel from 14 May 1948 to 10 December 2026 as one band coiled outward from the centre,
// clockwise, ending at 12 o'clock. The band has one width and its LENGTH is time (each day the same length of band, not the
// same angle), so the share of ink is the share of days. Flat fills by prime minister: Benjamin Netanyahu's three
// stretches red (the one accent), David Ben-Gurion's two in ink, the others alternating Graphite and Stone. The turn
// count is solved so the outermost turn begins on 31 March 2009. Beside it, the 15 people ranked by days.
// Picking a stretch reads it in one sentence (?pm=netanyahu-2); picking a name in the list lights that person (?pm=netanyahu).
(function () {
	const C = CD.colors, D = window.ILPM;
	const ST = D.stretches, PE = D.totals, NS = ST.length, TOTAL = D.totalDays;
	const day = iso => Math.round((Date.parse(iso + "T00:00:00Z") - Date.parse(D.start + "T00:00:00Z")) / 864e5);
	const F0 = ST.map(s => day(s.from) / TOTAL), F1 = ST.map(s => day(s.to) / TOTAL);
	const num = n => n.toLocaleString("en-US");
	const SENTENCE = `Benjamin Netanyahu was prime minister for ${num(D.netanyahu.days)} of Israel’s ${num(TOTAL)} days: about one day in four.`;
	const SMALL = "Every day from 14 May 1948 to 10 December 2026, when Gadi Eisenkot replaced him. The band’s length is time. Source: Wikipedia, List of prime ministers of Israel.";
	// fills: red, ink, and two greys that alternate along the band so neighbours can be told apart
	let alt = 0;
	const KIND = ST.map(s => s.slug === "netanyahu" ? "red" : s.slug === "ben-gurion" ? "ink" : (alt++ % 2 ? "ink3" : "ink2"));
	const onText = k => k === "ink3" ? C.ink : C.paper;

	// ---- the coil, for an outer radius of 1: centreline r = R0 + B·θ, θ from 0 to TH ----
	const HOLE = 0.2, BR = 0.82, NT = 6000;
	let T, P, B, R0, BW, TH, CUM, LT;
	function build(turns) {
		T = turns; P = (1 - HOLE) / (T + BR); B = P / (2 * Math.PI); BW = BR * P; R0 = HOLE + BW / 2; TH = 2 * Math.PI * T;
		CUM = new Float64Array(NT + 1);
		const dt = TH / NT;
		for (let i = 1; i <= NT; i++) { const r = R0 + B * (i - 0.5) * dt; CUM[i] = CUM[i - 1] + Math.hypot(r, B) * dt; }
		LT = CUM[NT];
	}
	const fracAt = th => { const u = Math.min(NT, Math.max(0, th / TH * NT)), i = Math.min(NT - 1, Math.floor(u)); return (CUM[i] + (CUM[i + 1] - CUM[i]) * (u - i)) / LT; };
	const thetaAt = f => {
		const L = Math.min(1, Math.max(0, f)) * LT; let a = 0, b = NT;
		while (b - a > 1) { const m = (a + b) >> 1; if (CUM[m] <= L) a = m; else b = m; }
		return (a + (L - CUM[a]) / (CUM[b] - CUM[a])) * TH / NT;
	};
	// the turn count at which the last full turn starts on 31 March 2009
	const F09 = day(D.since2009.from) / TOTAL;
	{ let lo = 6, hi = 8; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; build(m); if (fracAt(TH - 2 * Math.PI) < F09) lo = m; else hi = m; } build((lo + hi) / 2); }
	// the coil is turned so that it ends at 12 o'clock: the outermost turn runs from 31 March 2009 right round to the end
	const A0 = -Math.PI / 2 - TH;

	const pretty = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
	const span = (y, d) => y ? `${y} year${y === 1 ? "" : "s"} and ${d} day${d === 1 ? "" : "s"}` : `${d} day${d === 1 ? "" : "s"}`;
	const TIMES = ["", "once", "twice", "three times"];
	// a reading: one line with the number, one plain sentence. 0–20 are stretches, 21–35 people
	function reading(i) {
		if (i >= NS) {
			const p = PE[i - NS];
			const role = p.slug === "allon" ? "Acting prime minister" : "Prime minister";
			return [`${p.who}: ${num(p.days)} days`, p.years ? `${role} ${TIMES[p.stretches]}, ${span(p.years, p.plusDays)} in all.` : `${role} ${TIMES[p.stretches]}.`];
		}
		const s = ST[i];
		return [`${s.who}: ${num(s.days)} days`, `${s.acting ? "Acting prime" : "Prime"} minister from ${pretty(s.from)} to ${pretty(s.to)}${s.years ? ", " + span(s.years, s.plusDays) : ""}.`];
	}
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel);
	const lit = i => sel < 0 || (sel < NS ? sel === i : PE[sel - NS].slug === ST[i].slug);

	let sel = -1;
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}

	// text along the band's centreline, centred at fraction f; upright on the lower half of a ring. Returns [s0, s1] in px
	function arcText(ctx, str, f, cx, cy, R, track, measureOnly) {
		const sT = LT * R, ws = [...str].map(ch => ctx.measureText(ch).width + track);
		const w = ws.reduce((a, b) => a + b, 0), sm = f * sT;
		if (measureOnly) return [sm - w / 2, sm + w / 2, w];
		const flip = Math.sin(A0 + thetaAt(f)) > 0.2;
		let acc = 0;
		ctx.textAlign = "center"; ctx.textBaseline = "middle";
		[...str].forEach((ch, k) => {
			const sc = flip ? sm + w / 2 - acc - ws[k] / 2 : sm - w / 2 + acc + ws[k] / 2; acc += ws[k];
			const th = thetaAt(sc / sT), r = (R0 + B * th) * R, a = A0 + th;
			ctx.save(); ctx.translate(cx + r * Math.cos(a), cy + r * Math.sin(a)); ctx.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2));
			ctx.fillText(ch, 0, ctx.measureText("H").actualBoundingBoxAscent * 0.04); ctx.restore();
		});
		return [sm - w / 2, sm + w / 2, w];
	}

	// the coil in a circle of outer radius R at (cx, cy)
	function coil(ctx, cx, cy, R, s, exp) {
		const g = ease(grow / 0.85), la = ease((grow - 0.8) / 0.2);
		const bw = BW * R, sT = LT * R;
		const pt = (th, off) => { const r = (R0 + B * th) * R + off, a = A0 + th; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
		for (let i = 0; i < NS; i++) {
			if (F0[i] >= g) break;
			const a = thetaAt(F0[i]), b = thetaAt(Math.min(F1[i], g)), n = Math.max(2, Math.ceil((b - a) / 0.02));
			ctx.beginPath();
			for (let k = 0; k <= n; k++) { const p = pt(a + (b - a) * k / n, bw / 2); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
			for (let k = n; k >= 0; k--) { const p = pt(a + (b - a) * k / n, -bw / 2); ctx.lineTo(p[0], p[1]); }
			ctx.closePath();
			ctx.globalAlpha = lit(i) ? 1 : 0.22; ctx.fillStyle = C[KIND[i]]; ctx.fill();
		}
		ctx.globalAlpha = 1;
		// a paper hairline at each change of prime minister
		ctx.strokeStyle = C.paper; ctx.lineWidth = Math.max(1, 1.4 * s);
		for (let i = 1; i < NS; i++) {
			if (F0[i] >= g) break;
			const th = thetaAt(F0[i]), p = pt(th, bw / 2 + 0.5), q = pt(th, -bw / 2 - 0.5);
			ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
		}
		if (la <= 0) return;
		// names along the band where the stretch is long enough
		const roomy = bw >= 22 * s, taken = [];
		const fs = Math.max(11.5 * s, Math.min(bw * 0.56, 17 * s));
		ctx.font = `600 ${fs}px ${C.sans}`;
		for (let i = 0; i < NS; i++) {
			const sg = ST[i];
			if (!roomy && sg.slug !== "netanyahu" && sg.slug !== "ben-gurion") continue;
			if (bw < fs * 1.12) continue;
			const str = sg.short.toUpperCase(), f = (F0[i] + F1[i]) / 2, m = arcText(ctx, str, f, cx, cy, R, fs * 0.07, true);
			if ((F1[i] - F0[i]) * sT < m[2] + fs * 1.1) continue;
			ctx.globalAlpha = la * (lit(i) ? 1 : 0.3); ctx.fillStyle = onText(KIND[i]);
			arcText(ctx, str, f, cx, cy, R, fs * 0.07); taken.push(m);
		}
		// decades: a notch on the band's outer edge, and the year inside the band where it is free
		ctx.font = `400 ${11.5 * s}px ${C.mono}`;
		for (let yr = 1950; yr <= 2020; yr += 10) {
			const f = day(yr + "-01-01") / TOTAL, th = thetaAt(f), p = pt(th, bw / 2 + 0.5), q = pt(th, bw * 0.12);
			const i = ST.findIndex((_, k) => f >= F0[k] && f < F1[k]);
			ctx.globalAlpha = la; ctx.strokeStyle = C.paper; ctx.lineWidth = Math.max(1, 1.6 * s);
			ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
			if (!roomy) continue;
			const w = ctx.measureText(String(yr)).width + 4 * s, fc = f + (5 * s + w / 2) / sT, m = [fc * sT - w / 2 - 6 * s, fc * sT + w / 2 + 6 * s];
			if (m[1] > F1[i] * sT - 3 * s || taken.some(t => t[0] < m[1] && t[1] > m[0])) continue;
			ctx.globalAlpha = la * (lit(i) ? 0.9 : 0.3); ctx.fillStyle = onText(KIND[i]);
			arcText(ctx, String(yr), fc, cx, cy, R, s); taken.push(m);
		}
		// the centre: where it starts
		ctx.globalAlpha = la; ctx.fillStyle = C.ink2; ctx.font = `400 ${(exp ? 13 : 11.5) * s}px ${C.mono}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
		ctx.fillText("1948", cx, cy);
		// the outer end: a point, not a length
		const the = TH + bw * 0.8 / R, e = pt(the, 0), rr = Math.max(3 * s, bw * 0.3);
		ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, 1.6 * s);
		ctx.beginPath(); ctx.arc(e[0], e[1], rr, 0, 6.2832); ctx.stroke();
		ctx.font = `500 ${(exp ? 14 : 12.5) * s}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textBaseline = "alphabetic";
		const lab = "10 Dec 2026 · Eisenkot", lw = ctx.measureText(lab).width;
		ctx.textAlign = "left"; ctx.fillText(lab, Math.min(e[0] + rr + 6 * s, cx + R - lw), cy - R - 7 * s);
		ctx.globalAlpha = 1;
	}

	// the ranked list of people: name, a bar, years and days. Returns each row's box
	function list(ctx, X, Y, Wd, rowH, s, n, exp) {
		const la = ease((grow - 0.6) / 0.4), rows = [];
		const fz = (exp ? 14.5 : 13) * s, nameW = (exp ? 112 : 102) * s, valW = (exp ? 138 : 122) * s, barW = Wd - nameW - valW - 10 * s, bars = barW >= 40 * s;   // a narrow list is names and figures only
		const bh = Math.min(11 * s, rowH * 0.5);
		for (let k = 0; k < n; k++) {
			const p = PE[k], y = Y + k * rowH, on = sel < 0 || (sel >= NS ? sel - NS === k : ST[sel].slug === p.slug);
			const col = p.slug === "netanyahu" ? C.red : p.slug === "ben-gurion" ? C.ink : C.ink3;
			if (sel >= NS && sel - NS === k) { ctx.globalAlpha = 0.6; ctx.fillStyle = C.rule; ctx.fillRect(X - 6 * s, y, Wd + 12 * s, rowH); }
			ctx.globalAlpha = la * (on ? 1 : 0.4);
			ctx.textBaseline = "middle"; ctx.textAlign = "left";
			ctx.font = `${k < 2 ? 600 : 400} ${fz}px ${C.sans}`; ctx.fillStyle = k === 0 ? C.red : C.ink;
			ctx.fillText(p.slug === "allon" ? "Allon, acting" : p.short, X, y + rowH / 2);
			ctx.fillStyle = col; if (bars) ctx.fillRect(X + nameW, y + (rowH - bh) / 2, Math.max(1.5 * s, barW * p.days / PE[0].days * ease(grow / 0.9)), bh);
			ctx.font = `400 ${fz}px ${C.sans}`; ctx.fillStyle = k === 0 ? C.ink : C.ink2; ctx.textAlign = "right";
			ctx.fillText(p.years ? `${p.years} ${p.years === 1 ? "year" : "years"} ${p.plusDays} days` : `${p.days} days`, X + Wd, y + rowH / 2);
			rows.push({ x: X - 6 * s, y, w: Wd + 12 * s, h: rowH, i: NS + k });
		}
		ctx.globalAlpha = 1;
		return rows;
	}

	// the slot: the count on the overview, the reading when something is picked
	function slot(ctx, X, Y, Wd, s) {
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		if (sel < 0) {
			ctx.globalAlpha = ease((grow - 0.7) / 0.3);
			const big = Math.min(38 * s, Wd / 8.6), shown = Math.round(D.netanyahu.days * ease(grow / 0.85) / 1) ;
			ctx.font = `600 ${big}px ${C.sans}`; ctx.fillStyle = C.red;
			const t = num(grow < 1 ? shown : D.netanyahu.days); ctx.fillText(t, X, Y + big * 0.92);
			const tw = ctx.measureText(num(D.netanyahu.days)).width;
			ctx.font = `600 ${big * 0.5}px ${C.sans}`; ctx.fillStyle = C.ink;
			ctx.fillText(`of ${num(TOTAL)} days`, X + tw + big * 0.28, Y + big * 0.92);
			ctx.globalAlpha = 1;
			return;
		}
		const [a, b] = reading(sel), red = sel < NS ? ST[sel].slug === "netanyahu" : PE[sel - NS].slug === "netanyahu";
		ctx.font = `600 ${17 * s}px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink;
		const hl = wrap(ctx, a, Wd); hl.forEach((l, k) => ctx.fillText(l, X, Y + 17 * s + k * 22 * s));
		ctx.font = `400 ${15 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		wrap(ctx, b, Wd).forEach((l, k) => ctx.fillText(l, X, Y + hl.length * 22 * s + 18 * s + k * 20 * s));
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const TOP = 26 * s;                                  // room above the coil for the end's label
		if (!page) {
			const wide = w > h * 1.3;
			if (wide) {
				const R = (h - TOP) / 2, cx = x + R, cy = y + TOP + R, tx = x + 2 * R + 44 * s, tw = x + w - tx;
				coil(ctx, cx, cy, R, s, true);
				const big = Math.min(76 * s, tw / 6.2);
				ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				ctx.font = `600 ${big}px ${C.sans}`; ctx.fillStyle = C.red; ctx.fillText(num(D.netanyahu.days), tx, y + big * 0.9);
				const bwid = ctx.measureText(num(D.netanyahu.days)).width;
				ctx.font = `600 ${big * 0.36}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(`of ${num(TOTAL)} days`, tx + bwid + big * 0.2, y + big * 0.9);
				const fs = Math.min(27 * s, tw / 17);
				ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink;
				const lines = wrap(ctx, SENTENCE, tw);
				let yy = y + big * 0.9 + fs * 1.6;
				lines.forEach((l, i) => ctx.fillText(l, tx, yy + i * fs * 1.2));
				yy += lines.length * fs * 1.2 + 6 * s;
				ctx.font = `400 ${11.5 * s}px ${C.sans}`;
				const sm = wrap(ctx, SMALL, tw), smH = sm.length * 16 * s;
				const rowH = 24 * s, n = Math.max(0, Math.min(6, Math.floor((y + h - smH - 14 * s - yy) / rowH)));
				if (n >= 3) list(ctx, tx, yy, tw, rowH, s, n, true);
				ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				sm.forEach((l, i) => ctx.fillText(l, tx, y + h - smH + 12 * s + i * 16 * s));
			} else {
				const fs = Math.max(20 * s, Math.min(31 * s, w / 21));
				ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				const lines = wrap(ctx, SENTENCE, w);
				// the count is written in red, the colour of its band
				lines.forEach((l, i) => { let px = x; for (const word of l.split(" ")) { ctx.fillStyle = word === num(D.netanyahu.days) ? C.red : C.ink; ctx.fillText(word, px, y + fs * 0.86 + i * fs * 1.18); px += ctx.measureText(word + " ").width; } });
				let top = y + lines.length * fs * 1.18 + 14 * s;
				ctx.font = `400 ${11.5 * s}px ${C.sans}`;
				const sm = wrap(ctx, SMALL, w), smH = sm.length * 16 * s;
				const rowH = 25 * s, n = 5, listH = n * rowH + 14 * s;
				const R = Math.min(w / 2, (y + h - smH - 12 * s - listH - top - TOP) / 2);
				const free = y + h - smH - 12 * s - listH - top - TOP - 2 * R;
				coil(ctx, x + w / 2, top + TOP + R + free / 2, R, s, true);
				list(ctx, x, y + h - smH - 12 * s - listH + 10 * s, w, rowH, s, n, true);
				ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				sm.forEach((l, i) => ctx.fillText(l, x, y + h - smH + 12 * s + i * 16 * s));
			}
			return null;
		}
		const head = page.head, gut = head ? page.gut : Math.max(16 * s, page.gut), SLOT = 84 * s;
		let G, rows;
		if (head) {
			const ax = head.x + head.w + 30 * s, aw = x + w - gut - ax, ah = h - 20 * s - TOP;
			const R = Math.min(aw, ah) / 2;
			G = { cx: ax + aw / 2, cy: y + 10 * s + TOP + ah / 2, R };
			coil(ctx, G.cx, G.cy, R, s, false);
			const ly = head.y + head.h + 26 * s;
			slot(ctx, head.x, ly, head.w, s);
			// a short screen keeps rows of at least 18 px and shows as many of the ranked list, from the top, as fit
			const room = y + h - 14 * s - ly - SLOT, rowH = Math.max(18 * s, Math.min(27 * s, room / PE.length));
			rows = list(ctx, head.x, ly + SLOT, head.w, rowH, s, Math.max(0, Math.min(PE.length, Math.floor(room / rowH))), false);
		} else {
			const rowH = 23 * s, listH = PE.length * rowH;
			const dA = Math.min(w - 12 * s, h - TOP - SLOT - listH - 22 * s);
			const lw = Math.min(300 * s, Math.max(190 * s, w * 0.34)), dB = Math.min(h - TOP - 10 * s, w - lw - 2 * gut - 20 * s);
			if (dA >= dB) {
				const R = dA / 2;
				G = { cx: x + w / 2, cy: y + TOP + R, R };
				coil(ctx, G.cx, G.cy, R, s, false);
				const ly = y + TOP + dA + 16 * s;
				slot(ctx, x + gut, ly, w - 2 * gut, s);
				rows = list(ctx, x + gut, ly + SLOT, w - 2 * gut, rowH, s, PE.length, false);
			} else {
				const R = dB / 2;
				const free = Math.min((h - TOP - 10 * s - dB) / 2, 28 * s);       // on a tall stage the coil sits near the top, under the title
				G = { cx: x + gut + R, cy: y + TOP + R + free, R };
				coil(ctx, G.cx, G.cy, R, s, false);
				const lx = x + gut + dB + 20 * s, small = h < 420 * s;
				const top = small ? y + 8 * s : Math.max(y + 8 * s, G.cy - (SLOT + listH) / 2);
				slot(ctx, lx, top, lw, s);
				const sl = small ? 52 * s : SLOT, rh = small ? 17 * s : rowH, n = Math.min(PE.length, Math.floor((y + h - 6 * s - top - sl) / rh));
				rows = list(ctx, lx, top + sl, lw, rh, s, n, false);
			}
		}
		G.rows = rows; G.s = s;
		return G;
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
		CD.announce(readout().join(" "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `500 13px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?pm=netanyahu-2 is a stretch, ?pm=netanyahu a person; nothing is the overview
	const code = i => i < NS ? ST[i].id : PE[i - NS].slug;
	const q = CD.state.get("pm");
	sel = q ? ST.findIndex(s => s.id === q) : -1;
	if (q && sel < 0) { const k = PE.findIndex(p => p.slug === q); sel = k < 0 ? -1 : NS + k; }
	const pick = CD.selection({ initial: sel, key: "pm", encode: code, onChange: i => { sel = i; if (i >= 0) grow = 1; schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!lay) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			let i = -1;
			for (const b of lay.rows) if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) i = b.i;
			if (i < 0) {
				const dx = mx - lay.cx, dy = my - lay.cy, rho = Math.hypot(dx, dy) / lay.R;
				const al = ((Math.atan2(dy, dx) - A0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
				const tol = BW / 2 + 3 / lay.R;
				for (let k = 0; k <= Math.ceil(T); k++) {
					const th = al + 2 * Math.PI * k;
					if (th > TH + 0.02 || Math.abs(rho - (R0 + B * th)) > tol) continue;
					const f = fracAt(Math.min(th, TH)), sT = LT * lay.R;
					i = ST.findIndex((_, j) => f >= F0[j] && f < F1[j]); if (i < 0) i = NS - 1;
					// a stretch only a few pixels long (Allon's 19 days) still gets a finger's width
					ST.forEach((_, j) => { if ((F1[j] - F0[j]) * sT < 10 && Math.abs(f - (F0[j] + F1[j]) / 2) * sT < 7) i = j; });
				}
			}
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		step: (from, dir) => {
			if (from < 0 || from >= NS) return dir > 0 ? 0 : NS - 1;
			return (from + dir + NS) % NS;
		}
	});
	if (sel >= 0) grow = 1;
	if (grow < 1) {
		const t0 = performance.now() + 200;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1700)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel; grow = 1; sel = -1; draw(c, x, y, w, h, u * 1.5, true, null); grow = g; sel = sv; } };
})();
