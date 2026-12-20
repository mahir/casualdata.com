// 2026-12-18 — Barcelona's 52 league games without a draw, as a football stadium built from the minutes (stadium.js).
// Each row of the stands is one league game in the order played; each seat is a minute, from kick-off at the west end to
// full time at the east end, coloured by the score: red while level (pale before the 80th minute, full red after it), blue
// while Barcelona led, dark while they trailed. The north stand holds the 52 games of the run, with the last draw (Rayo,
// 31 Aug 2025) set apart in front; the south stand the 76 games of the two seasons before. Red runs to full time in 11 of
// the old rows and in none of the new; six rows of the run were still level at 80′ and rise where a late goal settled them.
// Under it: the record, 134 years old. three.js (lib/, MIT) draws the stadium; without WebGL, or before it loads, the same
// stadium is drawn flat from above. Opening: the clock fills both stands at once, kick-off to full time. ?r=YYYY-MM-DD pins a game.
(function () {
	const C = CD.colors, D = window.DAY_DATA, B = D.barcelona, ST = window.STADIUM;
	const M = ST.model(D), RUN = M.run.map(r => r.g), N = RUN.length, NK = ST.NK;
	const LATE = new Set(B.late.games), REC = D.records, BF = B.before;
	const yr = p => +p.split("–").pop(), VILLA = yr(REC[1].period), NOW = yr(REC[0].period), AGE = NOW - VILLA, GAP = B.founded - VILLA;
	const pretty = iso => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
	const short = iso => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
	const SN = { "Atlético Madrid": "Atlético", "Real Sociedad": "R. Sociedad", "Rayo Vallecano": "Rayo", "Athletic Bilbao": "Athletic", "Real Betis": "Betis", "Celta Vigo": "Celta" };
	const sn = n => SN[n] || n;
	const clock = ([m, a]) => a ? `${m}+${a}′` : `${m}′`;
	const sc = g => `${g.gf}–${g.ga}`;
	const W_ = RUN.filter(g => g.r === "w").length, L_ = RUN.filter(g => g.r === "l").length;
	const H0 = M.hinge.g;
	const SENTENCE = `Barcelona: ${N} league games, no draw. Red seats are games still level after 80 minutes: in the two seasons before, ${BF.level80Drawn} of ${BF.level80} ended drawn; in the run, none of ${LATE.size} did.`;
	const SMALL = "La Liga, 2023–24 to 14 Dec 2026: goal minutes from the Barcelona season pages on Wikipedia and LaLiga; record runs as listed by Nogomania.";

	function reading(i) {
		const g = RUN[i], d = g.decider, where = `${g.home ? "v" : "at"} ${g.opp}, ${pretty(g.iso)}`;
		if (LATE.has(g.iso)) return [sc(g), `${where}: still level after 80 minutes until ${g.r === "w" ? "Barcelona’s" : g.opp + "’s"} goal at ${clock(d)}.`];
		if (d[0] === 0 && d[1] === 0) return [sc(g), `${where}.`];
		return [sc(g), `${where}: ${g.r === "w" ? "ahead" : "behind"} for good from ${clock(d)}.`];
	}
	let sel = -1;
	const DEF = ["0", `of the ${LATE.size} games still level after 80 minutes in the run ended drawn. In the two seasons before, ${BF.level80Drawn} of ${BF.level80} did.`];
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel);

	// ---------------------------------------------------------------- colours, day and night
	const rgb = h => { h = String(h).trim(); if (h[0] === "#") { const n = parseInt(h.length === 4 ? h.slice(1).split("").map(c => c + c).join("") : h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; } return (h.match(/\d+(\.\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number); };
	const blend = (a, b, t) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
	const night = () => { const m = rgb(C.paper); return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 < 0.5; };
	function palette() {
		const n = night();
		return {
			night: n, paper: blend(C.paper, C.paper, 0), ground: blend(C.paper, C.paper, 0), apron: blend(C.paper, C.ink, n ? 0.1 : 0.08),
			concrete: blend(C.paper, C.ink, n ? 0.27 : 0.1), mast: blend(C.paper, C.ink, 0.45),
			pitch: n ? "#2c5a31" : "#6fa865", pitch2: n ? "#336638" : "#7ab570", line: n ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.9)",
			level: blend(C.red, C.red, 0), levelPale: n ? "#57534d" : "#cdc8bf", ahead: n ? "#5b8de8" : "#1f4fa8", behind: n ? "#c9c5bd" : "#2a2826"
		};
	}
	let PAL = palette();

	// ---------------------------------------------------------------- the stadium: three.js, or flat from above
	let V = null, glFail = false, sweep = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0, rise = sweep;
	const ready = (async () => {
		try {
			const THREE = await import("./lib/three.module.min.js");
			const v = ST.view(THREE, M);
			if (!v.R.getContext()) throw new Error("no WebGL");
			v.palette(PAL); v.colour(); V = v;
		} catch (e) { glFail = true; }
	})();
	let shownKey = "", colourKey = "";
	function setSeats() {
		const key = [sweep, rise, sel, PAL.night].join();
		if (!V || key === shownKey) return;
		shownKey = key;
		const K = sweep * (NK + 6);
		V.show((r, ri, k) => {
			const v = Math.max(0, Math.min(1, (K - k) / 6));
			let lift = 0;
			if (r.kind === "run" && sel >= 0 && r.g === RUN[sel]) lift = 2.4;
			// a game still level at the 80th minute stands up red while it stays level; one that ended level stands taller,
			// to full time (the old stand's three late equalisers were not level at 80′: their red seats stay down)
			else if (sel < 0 && r.kind !== "hinge" && r.l80 && k >= 80 && r.st[k] === 0) lift = (r.fin === 0 ? 6.5 : 1.0) * rise;
			return [v, lift];
		});
		const ck = [sel, PAL.night].join();
		if (ck !== colourKey) { colourKey = ck; V.colour(sel >= 0 ? r => (r.kind === "run" && r.g === RUN[sel] ? 0 : 0.72) : null); }
	}
	// the camera: the stadium seen from above its full-time end; a phone looks down along it so it stands up the screen
	function cam(w, h, t) {
		const tall = h > w * 1.05, k = t === undefined ? 1 : t;
		const c = tall ? { tx: 0, ty: 0, tz: 4, yaw: 1.22, pitch: 0.95, fov: 30 } : { tx: 8, ty: 0, tz: 4, yaw: 1.02, pitch: 0.8, fov: 28 };
		c.yaw -= (1 - k) * 0.55; c.pitch += (1 - k) * 0.25;
		// fit: the closest distance at which the whole bowl (including the four floodlight masts) stays inside the view
		const pts = [];
		for (const [s, r] of [[0, N], [1, BF.games.length - 1]]) for (let q = 0; q <= 8; q++) { const p = ST.seatGeo(s, r, Math.round(q / 8 * (NK - 1))); pts.push(p, { ...p, y: 0 }); }
		for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pts.push({ x: sx * (ST.A + 22), y: 52, z: sz * (ST.BZ + (sz > 0 ? 40 : 30)) });
		// fit: the closest distance at which the bowl's box fits the view, then centred (a little room under it for its words)
		const box = () => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { const [x, y] = V.project(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
		c.ox = c.oy = 0;
		let lo = 60, hi = 1600;
		for (let it = 0; it < 18; it++) {
			c.dist = (lo + hi) / 2; V.camera(c, w, h);
			const [x0, x1, y0, y1] = box();
			(x1 - x0 < w * 0.97 && y1 - y0 < h * (tall ? 0.86 : 0.84)) ? hi = c.dist : lo = c.dist;
		}
		c.dist = hi; V.camera(c, w, h);
		const [x0, x1, y0, y1] = box();
		c.ox = (x0 + x1) / 2 - w / 2; c.oy = (y0 + y1) / 2 - h * 0.47;
		V.camera(c, w, h);
		return c;
	}
	let LB = null;                                   // the stadium's box: its words stay inside it
	function label(ctx, s, x, y, o) {
		ctx.font = `${o.w || 500} ${o.size}px ${o.mono ? C.mono : C.sans}`; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
		if (LB) { const tw = ctx.measureText(s).width, a = o.align || "center", l = a === "center" ? x - tw / 2 : a === "right" ? x - tw : x, pad = 6;
			x += Math.max(0, LB[0] + pad - l) - Math.max(0, l + tw - (LB[0] + LB[2] - pad)); y = Math.max(LB[1] + o.size, Math.min(LB[1] + LB[3] - o.size, y)); }
		ctx.lineJoin = "round"; ctx.lineWidth = o.size * 0.32; ctx.strokeStyle = C.paper; ctx.strokeText(s, x, y);
		ctx.fillStyle = o.col || C.ink; ctx.fillText(s, x, y);
	}
	// the stadium in the box: three.js when it is there, else flat. Returns the box for picking.
	function stadium(ctx, X, Y, Wd, Hd, s, opts) {
		Wd = Math.max(10, Wd); Hd = Math.max(10, Hd);
		const dpr = opts.dpr || 1, pw = Math.round(Wd * dpr), ph = Math.round(Hd * dpr);
		const at = { X, Y, W: Wd, H: Hd, dpr };
		if (V) {
			setSeats(); cam(pw, ph, opts.camT);
			ctx.drawImage(V.render(), X, Y, Wd, Hd);
			LB = [X, Y, Wd, Hd];
			const P = p => { const [x, y] = V.project(p); return [X + x / dpr, Y + y / dpr]; };
			words(ctx, P, s, Wd, opts);
		} else { LB = [X, Y, Wd, Hd]; flat(ctx, X, Y, Wd, Hd, s); }
		LB = null;
		return at;
	}
	// the stadium's words: the stands, the 80th minute, kick-off and full time, the last draw and the six late goals
	function words(ctx, P, s, Wd, opts) {
		const small = Wd < 560, fz = (small ? 11.5 : 13) * s, fm = (small ? 10.5 : 11.5) * s;
		// the 80th minute, across both stands
		if (sweep >= 1) {
			ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 1.6 * s; ctx.setLineDash([4 * s, 3 * s]);
			for (const [st, rows] of [[0, N + 1], [1, BF.games.length]]) {
				ctx.beginPath();
				for (let r = 0; r < rows; r++) { const a = ST.seatGeo(st, r, 79), b = ST.seatGeo(st, r, 80); const [x, y] = P({ x: (a.x + b.x) / 2, y: a.y + 0.5, z: (a.z + b.z) / 2 }); r ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
				ctx.stroke();
			}
			ctx.restore();
			for (const [st, r] of [[0, N], [1, BF.games.length - 1]]) { const [x, y] = P(ST.rowBack(st, r, 80, 3)); label(ctx, "80′", x, y - 4 * s, { size: fz * 1.1, w: 600, col: C.red }); }
		}
		const [kx, ky] = P({ x: -ST.A - 10, y: 0, z: 0 }), [fx, fy] = P({ x: ST.A + 10, y: 0, z: 0 });
		label(ctx, "KICK-OFF", kx, ky, { size: fm, mono: true, col: C.ink2 });
		label(ctx, "FULL TIME", fx, fy, { size: fm, mono: true, col: C.ink2 });
		// stand names, at the back of each stand's middle
		const [rx, ry] = P(ST.rowBack(0, N, 46, 4)), [bx, by] = P(ST.rowBack(1, BF.games.length - 1, 46, 4));
		const up = ry < by;
		label(ctx, `THE RUN · ${N} GAMES`, rx, ry + (up ? -14 : 8) * s, { size: fm * 1.05, mono: true, w: 400 });
		label(ctx, `${LATE.size} level after 80′, 0 drawn`, rx, ry + (up ? 2 : 24) * s, { size: fz, w: 600, col: C.ink });
		label(ctx, `THE TWO SEASONS BEFORE · ${BF.games.length} GAMES`, bx, by + (up ? 8 : -14) * s, { size: fm * 1.05, mono: true, w: 400 });
		label(ctx, `${BF.level80} level after 80′, ${BF.level80Drawn} drawn`, bx, by + (up ? 24 : 2) * s, { size: fz, w: 600, col: C.red });
		// the last draw, the row set apart in front of the run
		const [hx, hy] = P(ST.seatGeo(0, 0, 42));
		const ldTxt = `Last draw: ${sc(H0)} at Rayo, ${short(H0.iso)}`, ldSize = fz * 0.95;
		let ly = hy + (small ? 24 : 10) * s;
		ctx.font = `500 ${ldSize}px ${C.sans}`; const ldw = ctx.measureText(ldTxt).width;
		ctx.font = `400 ${fm}px ${C.mono}`; const kw = ctx.measureText("KICK-OFF").width;
		if (hx - ldw / 2 < kx + kw / 2 + 6 * s && Math.abs(ly - ky) < (ldSize + fm) * 0.75) ly = ky + (ldSize + fm) * 0.9;
		if (!small || sel < 0) label(ctx, ldTxt, hx, ly, { size: ldSize, w: 500, col: C.ink, align: "center" });
		// the six late goals, where each level game broke
		if (rise > 0.5 && sel < 0 && !opts.exporting) {
			M.run.forEach(r => {
				if (!r.l80) return;
				const k = Math.min(NK - 1, Math.round(ST.tm(...r.g.decider)));
				const [x, y] = P({ ...ST.seatGeo(0, r.row, k), y: ST.seatGeo(0, r.row, k).y + 2 });
				ctx.fillStyle = r.g.r === "w" ? PAL.ahead : PAL.behind; ctx.beginPath(); ctx.arc(x, y, 3.2 * s, 0, 7); ctx.fill();
			});
		}
		if (sel >= 0) {
			const r = M.run[sel], [x, y] = P(ST.rowBack(0, r.row, 0, 1.2));
			label(ctx, `${sc(r.g)} ${r.g.home ? "v" : "at"} ${sn(r.g.opp)}`, x, y - 10 * s, { size: fz * 1.05, w: 600, align: "right" });
		}
	}
	// without WebGL: the same stadium flat, seen from above, the run at the top
	function flat(ctx, X, Y, Wd, Hd, s) {
		const ex = ST.A + ST.D0 + (BF.games.length + 1) * ST.DEP, ez = ST.BZ + ST.D0 + (BF.games.length + 1) * ST.DEP;
		const k = Math.min(Wd / (2 * ex), Hd / (2 * ez)) * 0.96, cx = X + Wd / 2, cy = Y + Hd / 2;
		const P = p => [cx + p.x * k, cy + p.z * k];
		ctx.fillStyle = PAL.apron; ctx.beginPath(); ctx.ellipse(cx, cy, (ST.A + ST.D0) * k, (ST.BZ + ST.D0) * k, 0, 0, 7); ctx.fill();
		ctx.fillStyle = PAL.pitch; ctx.fillRect(cx - 52.5 * k, cy - 34 * k, 105 * k, 68 * k);
		ctx.strokeStyle = PAL.line; ctx.lineWidth = Math.max(1, 0.4 * k); ctx.strokeRect(cx - 52.5 * k, cy - 34 * k, 105 * k, 68 * k);
		ctx.beginPath(); ctx.moveTo(cx, cy - 34 * k); ctx.lineTo(cx, cy + 34 * k); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 9.15 * k, 0, 7); ctx.stroke();
		const K = sweep * (NK + 6);
		M.rows.forEach(r => {
			const dim = sel >= 0 && !(r.kind === "run" && r.g === RUN[sel]);
			for (let q = 0; q < NK; q++) {
				if (q > K) break;
				const p = ST.seatGeo(r.stand, r.row, q), st = r.st[q];
				ctx.fillStyle = dim ? PAL.concrete : st === 0 ? (q >= 80 ? PAL.level : PAL.levelPale) : st > 0 ? PAL.ahead : PAL.behind;
				const [x, y] = P(p), c = Math.cos(p.yaw), sn_ = Math.sin(p.yaw), hw = p.w * k * 0.46, hd = ST.DEP * k * 0.4;
				ctx.beginPath();
				ctx.moveTo(x + c * hw + sn_ * hd, y - sn_ * hw + c * hd); ctx.lineTo(x - c * hw + sn_ * hd, y + sn_ * hw + c * hd);
				ctx.lineTo(x - c * hw - sn_ * hd, y + sn_ * hw - c * hd); ctx.lineTo(x + c * hw - sn_ * hd, y - sn_ * hw - c * hd); ctx.fill();
			}
		});
		const Pp = p => P(p);
		words(ctx, Pp, s, Wd, {});
	}

	// ---------------------------------------------------------------- the words around it
	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) { const t = out.length ? out[out.length - 1] + " " + word : word; if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word); }
		return out;
	}
	function key(ctx, X, Y0, s, Wd) {
		const fz = 11 * s; ctx.font = `400 ${fz}px ${C.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
		let x = X, y = Y0;
		for (const [c2, c1, t] of [[PAL.level, null, "LEVEL AFTER 80′"], [PAL.levelPale, null, "LEVEL"], [PAL.ahead, null, "BARCELONA AHEAD"], [PAL.behind, null, "BEHIND"]]) {
			const w = (c1 ? 24 : 14) * s + ctx.measureText(t).width + 14 * s;
			if (x + w > X + Wd && x > X) { x = X; y += 18 * s; }
			ctx.fillStyle = c2; ctx.fillRect(x, y - 5 * s, 10 * s, 10 * s); if (c1) { ctx.fillStyle = c1; ctx.fillRect(x + 10 * s, y - 5 * s, 10 * s, 10 * s); }
			x += (c1 ? 24 : 14) * s; ctx.fillStyle = C.ink2; ctx.fillText(t, x, y); x += ctx.measureText(t).width + 14 * s;
		}
		ctx.textBaseline = "alphabetic";
		return y - Y0 + 12 * s;
	}
	function slot(ctx, X, Y0, Wd, s, big) {
		const [a, t] = sel < 0 ? DEF : reading(sel);
		const fz = (big ? 44 : 32) * s, lh = (big ? 21 : 18.5) * s;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = sel < 0 ? C.red : C.ink; ctx.fillText(a, X, Y0 + fz * 0.9);
		ctx.font = `400 ${(big ? 16.5 : 14.5) * s}px ${C.sans}`; ctx.fillStyle = C.ink;
		const ls = wrap(ctx, t, Wd);
		ls.forEach((l, k) => ctx.fillText(l, X, Y0 + fz * 0.9 + 6 * s + lh * 0.9 + k * lh));
		return fz * 0.9 + 6 * s + lh * ls.length + 4 * s;
	}
	// the record: a line of years from Villa's 51 to Barcelona's 52, with the club's founding in between
	function record(ctx, X, Y0, Wd, s) {
		const fm = 11 * s, fz = 13.5 * s;
		let y = Y0;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `400 ${fm}px ${C.mono}`; ctx.fillStyle = C.ink2;
		ctx.fillText(`THE RECORD THEY BROKE WAS ${AGE} YEARS OLD`, X, y);
		y += 34 * s;
		const y0 = VILLA - 4, y1 = NOW + 2, xt = v => X + (v - y0) / (y1 - y0) * Wd;
		ctx.fillStyle = C.rule; ctx.fillRect(X, y - 1 * s, Wd, 2 * s);
		ctx.fillStyle = C.ink; ctx.fillRect(xt(VILLA), y - 1.5 * s, xt(NOW) - xt(VILLA), 3 * s);
		ctx.font = `400 ${fm}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.textAlign = "center";
		for (let d = 1900; d <= 2000; d += 50) { ctx.fillRect(xt(d) - 0.5 * s, y + 4 * s, 1 * s, 5 * s); ctx.fillText(String(d), xt(d), y + 21 * s); }
		const dot = (v, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(xt(v), y, r * s, 0, 7); ctx.fill(); };
		dot(VILLA, C.ink, 5); dot(B.founded, PAL.ahead, 4); dot(NOW, C.red, 5.5);
		ctx.textAlign = "left"; ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(`Villa ${REC[1].games}, ${VILLA}`, xt(VILLA) - 4 * s, y - 11 * s);
		ctx.textAlign = "right"; ctx.fillStyle = C.red; ctx.fillText(`Barcelona ${REC[0].games}, ${NOW}`, xt(NOW) + 4 * s, y - 11 * s);
		ctx.textAlign = "left"; ctx.font = `400 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = PAL.ahead;
		ctx.fillText(`Barcelona founded, ${B.founded}`, xt(B.founded) - 3 * s, y + 21 * s + 16 * s);
		y += 21 * s + 40 * s;
		ctx.font = `400 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left";
		const rest = REC.slice(2).map(q => `${sn(q.club.replace("Eintracht ", ""))} ${q.games}`).join(", ");
		wrap(ctx, `Next longest in Europe’s top five leagues: ${rest}.`, Wd).forEach(l => { ctx.fillText(l, X, y); y += 17 * s; });
		return y - Y0;
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		if (!page) {
			const wide = w > h * 1.3, tw = wide ? w * 0.34 : w;
			const fs = Math.max(19 * s, Math.min(32 * s, w / (wide ? 34 : 21)));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = C.ink;
			const lines = wrap(ctx, SENTENCE, tw);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.9 + i * fs * 1.16));
			let ky = y + lines.length * fs * 1.16 + 18 * s;
			ky += key(ctx, x, ky, s, tw) + 8 * s;
			const smH = 30 * s;
			if (wide) stadium(ctx, x + w * 0.36, y, w * 0.64, h - smH, s, { exporting: true, dpr: 1 });
			else stadium(ctx, x, ky, w, y + h - smH - ky, s, { exporting: true, dpr: 1 });
			ctx.font = `400 ${10.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			wrap(ctx, SMALL, wide ? w * 0.34 : w).slice(0, 2).reverse().forEach((l, i) => ctx.fillText(l, x, y + h - 2 * s - i * 14 * s));
			return null;
		}
		const head = page.head, gut = Math.max(16 * s, page.gut);
		if (head && w >= 1000 * s) {
			let sy = head.y + head.h + 22 * s;
			sy += slot(ctx, head.x, sy, head.w, s, true) + 14 * s;
			sy += key(ctx, head.x, sy, s, head.w) + 22 * s;
			record(ctx, head.x, sy + 8 * s, Math.min(head.w, 400 * s), s);
			const gx = head.x + head.w + 24 * s;
			return stadium(ctx, gx, y, x + w - gx, h, s, { dpr: page.dpr, camT: page.camT });
		}
		const bx = x + gut, bw = w - 2 * gut;
		let sy = y + 6 * s;
		sy += key(ctx, bx, sy + 6 * s, s, bw) + 2 * s;
		// a short stage (the home grid's pictures) has no room for the reading and the record: the stadium takes it all
		if (y + h - sy - 330 * s < 140 * s) return stadium(ctx, x, sy, w, y + h - sy, s, { dpr: page.dpr, camT: page.camT });
		const sh = Math.min(w * 1.08, y + h - sy - 330 * s);
		const at = stadium(ctx, x, sy, w, sh, s, { dpr: page.dpr, camT: page.camT });
		sy += sh + 6 * s;
		sy += slot(ctx, bx, sy, bw, s, false) + 22 * s;
		record(ctx, bx, sy + 8 * s, bw, s);
		return at;
	}

	// ---------------------------------------------------------------- the page
	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let G0 = null, W = 0, Hh = 0, raf = 0, camT = sweep;
	function paint() {
		raf = 0;
		const dpr = Math.min(2, window.devicePixelRatio || 1), r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, Hh);
		G0 = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage), gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0, dpr, camT });
		CD.announce(readout().join(" "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `500 13px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", () => { PAL = palette(); if (V) { V.palette(PAL); shownKey = colourKey = ""; } schedule(); });

	const codes = RUN.map(g => g.iso);
	const q = CD.state.get("r");
	sel = q ? codes.indexOf(q) : -1;
	const finish = () => { sweep = 1; rise = 1; camT = 1; };
	const pick = CD.selection({ initial: sel, key: "r", encode: i => codes[i], onChange: i => { sel = i; if (i >= 0) finish(); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G0 || !V) return -1;
			const rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left - G0.X, my = e.clientY - rc.top - G0.Y;
			if (mx < 0 || my < 0 || mx > G0.W || my > G0.H) return -1;
			const hit = V.pick(mx * G0.dpr, my * G0.dpr);
			const r = hit && M.rows[hit[0]];
			const i = r && r.kind === "run" ? M.run.indexOf(r) : -1;
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		step: (from, dir) => from < 0 ? (dir > 0 ? 0 : N - 1) : Math.min(N - 1, Math.max(0, from + dir))
	});
	if (sel >= 0) finish();
	ready.then(() => {
		schedule();
		if (sweep >= 1) return;
		// the opening: the clock fills both stands from kick-off to full time while the camera settles; then the six late rows rise
		const t0 = performance.now() + 200, RUNT = 4200, RISET = 900;
		const step = t => {
			if (sel >= 0) finish();
			else {
				const v = Math.min(1, Math.max(0, (t - t0) / RUNT)), e = v * v * (3 - 2 * v);
				sweep = v; camT = e; rise = Math.min(1, Math.max(0, (t - t0 - RUNT) / RISET));
			}
			paint();
			if (rise < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	});
	CD.exporter = {
		readout, ready: () => ready,
		draw: (c, x, y, w, h, u) => { const a = [sweep, rise, sel, camT]; sweep = 1; rise = 1; sel = -1; camT = 1; draw(c, x, y, w, h, u * 1.5, true, null); [sweep, rise, sel, camT] = a; shownKey = ""; }
	};
})();
