// 2026-12-26: the 2025 Sydney to Hobart race, sailed twice. One set of boats, drawn side on and to one scale, moves
// through five pictures: two yachts side by side (duo); the race on the map, from the club's hourly positions (race);
// the 76 yachts with a handicap place in the order they arrived, each over a column of its hours at sea (home); the
// handicap poured into the columns (poured); and the same boats in order after handicap (handicap), where the page
// rests. A sixth picture (all) is the 80 races, one sail each, solid where the first yacht home also won.
// The race can also be run on handicap time (S.two): the same tracks, each boat's clock running at its handicap.
// Red is Min River, the winner. Comanche is ink, the first home. Yellow is the boat the reader picked.
(function () {
	const C = CD.colors, D = window.HOBART, B = D.boats, R = D.races, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const TITLE = "The first yacht home in the 2025 Sydney to Hobart placed 53rd after handicap. Two people in a small boat came in 42 hours later and won.";
	const SUB = "Each column is a yacht’s hours at sea, times its handicap. The shortest result wins.";
	const pal = () => C.dark
		? { sea: "#12353F", land: "#33322B", boat: "#6FA3AB", jib: "#8AB9C0", hull: "#BFDADD", quiet: "#2C5A65", quiet2: "#38697505", back: "#1F4750", solid: "#2F6270", add: "#1D4752", sel: "#FFD23F", ink: C.ink, ink2: "#C2BFB8", wake: "rgba(255,255,255,.22)" }
		: { sea: "#A9D8DA", land: "#F0E6CF", boat: "#FFFFFF", jib: "#E3F1F0", hull: "#1D4F5B", quiet: "#CFE0E1", back: "#DDE9EA", solid: "#72B3BA", add: "#8FC8CC", sel: "#FFC400", ink: C.ink, ink2: "#3E4A4C", wake: "rgba(255,255,255,.6)" };
	const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
	const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
	const miles = n => { const m = Math.ceil(n); return m + (m === 1 ? " mile to go" : " miles to go"); };
	const nice = b => b.name.replace("BNC - my::NET / LEON", "BNC").replace("Master Lock Comanche", "Comanche");
	const placed = B.filter(b => b.place), M = B.find(b => b.name === "Min River"), K = B.find(b => b.name === "Master Lock Comanche");
	const byHome = placed.slice().sort((a, b) => a.secs - b.secs), byPlace = placed.slice().sort((a, b) => a.place - b.place);
	byHome.forEach((b, i) => b.iH = i); byPlace.forEach((b, i) => b.iP = i);
	const T1 = K.secs / 3600, T2 = M.secs / 3600, TMAX = 142;
	const [slon, slat] = D.context.course.start, [flon, flat] = D.context.course.finish;

	// where a boat is at hour h: on the line between two hourly positions. Before the feed's first one (hour 3) it is on
	// the line from the start. Returns longitude, latitude, miles to go, and how long ago it stopped racing (or -1).
	function where(b, h) {
		const n = b.trk.length / 3, end = b.h0 + n - 1, p = i => [b.trk[i * 3] / 1000, b.trk[i * 3 + 1] / 1000, b.trk[i * 3 + 2] / 10];
		const mix = (a, c, t) => [lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t), -1];
		if (h < b.h0) return mix([slon, slat, 628], p(0), Math.max(0, h) / b.h0);
		if (h <= end) { const i = Math.min(n - 2, Math.floor(h - b.h0)); return n < 2 ? [...p(0), -1] : mix(p(i), p(i + 1), h - b.h0 - i); }
		if (b.secs) { const f = b.secs / 3600; return h < f ? mix(p(n - 1), [flon, flat, 0], (h - end) / (f - end)) : [flon, flat, 0, h - f]; }
		return [...p(n - 1).slice(0, 3), h - end];
	}

	// the second race runs on handicap time: a boat's own clock is the race's clock divided by its handicap, so Min River
	// (1.024) gets in at 97.9 and Comanche (2.040), 53 hours at sea, at 108.2
	const now = b => S.two ? S.h / (b.tcf || 1) : S.h;

	// ---------- a yacht from the side, bow to the right; the waterline's middle at 0,0 and its length 1 ----------
	const path = d => new Path2D(d);
	const MAIN = path("M.02-.115Q-.09-.9 0-1.42L-.065-1.42Q-.36-.8-.45-.15Z"), JIB = path("M.035-1.27Q.23-.6.47-.105Q.2-.13 .045-.12Q.09-.7 .035-1.27Z"), HULL = path("M-.5-.085L.52-.1Q.44-.03.37.022L-.41.022Q-.49-.02-.5-.085Z");
	const MW = .012;
	function yacht(ctx, x, y, w, dir, tilt, hull, sail, jib, edge, ew = 3) {
		ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir * w, w);
		if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = ew / w; ctx.lineJoin = "round"; ctx.stroke(MAIN); ctx.stroke(JIB); ctx.stroke(HULL); }
		ctx.fillStyle = sail; ctx.fill(MAIN); ctx.fillStyle = jib; ctx.fill(JIB); ctx.fillStyle = hull; ctx.fill(HULL); ctx.fillRect(.008, -1.42, MW, 1.34);
		ctx.restore();
	}

	// ---------- the state ----------
	const ORDER = ["duo", "race", "home", "poured", "handicap"];
	const S = { from: still ? "handicap" : "duo", to: still ? "handicap" : "duo", p: 1, h: 0, sel: -1, clock: 0, two: false, back: false };
	let G = null;    // the last frame's geometry, for the pointer

	// ---------- one frame. box: the drawing's room; head: the title block over it, on wide screens ----------
	function frame(ctx, box, s, o = {}) {
		const P = pal(), { x, y, w, h } = box, wide = o.wide, ex = o.exporting;
		const F = (wt, px) => `${wt} ${px * s}px ${C.sans}`;
		const rx = o.rx ?? x, rw = x + w - rx;                       // the room right of the title
		const from = S.from, to = S.to, e = ease(S.p), has = v => (from === v ? 1 - e : 0) + (to === v ? e : 0);
		const L = has("home") + has("poured") + has("handicap");       // how far the frame is a line-up
		const duo = has("duo"), race = has("race"), all = has("all");
		ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		if (ex) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); }

		// ---- the line-up's room
		const sky = o.sky, wl = y + sky, foot = o.foot ?? 34 * s;
		const mL = Math.min((sky - (wide ? 74 : 62) * s) / (K.len * 1.45), rw * .3 / K.len, 6 * s), gr = byPlace[75].len * .54 * mL + 3 * s, gl = wide ? Math.max(54 * s, K.len * mL * .5 - 6 * s) : 14 * s;
		const deep = (h - sky - foot) / TMAX, hot = clamp(rw * .05, 17 * s, 46 * s), cw = (rw - gl - gr - 2 * hot) / (placed.length - 2);
		const colX = (b, key) => { const i = b[key]; let q = rx + gl + i * cw; for (const t of [K, M]) if (t !== b && t[key] < i) q += hot - cw; return q; };
		const colW = b => b === K || b === M ? hot : cw;
		// ---- the duo's room
		const dwl = y + Math.min((h - (o.low || 0)) * (wide ? .74 : .78), (o.show ?? 1e9) - 72 * s), mD = Math.min((dwl - y - (o.show ? 16 : 74) * s) / (K.len * 1.45), rw * .8 / (K.len + M.len + 6));
		// ---- the map, north up, Sydney near the top and Hobart near the bottom; on wide screens it runs under the title
		const cos = .784, dir = -1, mh = o.vis ?? h, k = (mh - (wide ? 104 : 62) * s) / (slat - flat), ox = wide ? rx + rw * .62 : x + w * .62, oy = y + (wide ? 58 : 28) * s;
		const proj = (lo, la) => [ox + (lo - slon) * cos * k, oy + (slat - la) * k];
		const mR = wide ? clamp(h / 280, 1.9, 3) * s : clamp(mh / 300, 1.2, 1.9) * s;

		// ---- sky, sea and land
		const seaTop = duo * dwl + race * (o.top ?? y) + L * wl + all * (y + h + 2);
		ctx.fillStyle = P.sea; ctx.fillRect(o.bleed ?? x, seaTop, w + x - (o.bleed ?? x), (o.bottom ?? y + h) - seaTop);
		if (race > 0) {
			ctx.save(); ctx.globalAlpha = race; ctx.fillStyle = P.land; ctx.beginPath();
			for (const r of D.coast) { for (let i = 0; i < r.length; i += 2) { const q = proj(r[i] / 1000, r[i + 1] / 1000); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.closePath(); }
			ctx.fill();
			// the land fades out under the title, where two gulfs would run through the words
			if (o.fade) { const g = ctx.createLinearGradient(o.fade - 50 * s, 0, o.fade + 70 * s, 0); g.addColorStop(0, P.sea); g.addColorStop(1, P.sea + "00"); ctx.fillStyle = g; ctx.fillRect(x, y, o.fade + 70 * s - x, h); }
			ctx.restore();
		}

		// ---- the columns: hours at sea, then the handicap
		const pour = clamp(from === "home" && to === "handicap" ? 1 : from === "handicap" || from === "poured" ? (to === "home" ? 1 - e : 1) : to === "poured" ? e : to === "handicap" ? 1 : 0, 0, 1);
		const place = b => { const a = v => v === "handicap" ? colX(b, "iP") : colX(b, "iH"), la = ORDER.indexOf(from) > 1, lb = ORDER.indexOf(to) > 1; return la && lb ? lerp(a(from), a(to), ease(clamp(S.p * 1.5 - (b.iH / placed.length) * .5, 0, 1))) : lb ? a(to) : a(from); };
		if (L > 0) {
			ctx.save();
			const drop = ORDER.indexOf(from) > 1 ? (ORDER.indexOf(to) > 1 ? 1 : 1 - e) : e;
			// a day, two days... down the left edge
			ctx.font = F(400, 12.5); ctx.globalAlpha = drop; ctx.textAlign = "right";
			if (wide) for (let d = 1; d <= 5; d++) { const q = wl + d * 24 * deep; ctx.fillStyle = P.ink2; ctx.fillText(d + (d > 1 ? " days" : " day"), rx + gl - 7 * s, q + 4 * s); }
			ctx.textAlign = "left"; ctx.globalAlpha = Math.min(1, L * 1.4);
			for (const b of placed.slice().sort((p, q) => (p === K || p === M) - (q === K || q === M))) {
				const q = place(b), cwb = colW(b), a = b.secs / 3600 * deep * drop, z = b.corr / 3600 * deep, on = B.indexOf(b) === S.sel, big = b === K || b === M;
				const c1 = b === M ? C.red : b === K ? C.ink : on ? P.sel : P.solid, tot = a + (z - b.secs / 3600 * deep) * pour * drop;
				const gap = big || cwb > 7 * s ? 1 * s : .5 * s;
				if (big) { ctx.fillStyle = P.sea; ctx.fillRect(q - 1.5 * s, wl, cwb + 3 * s, tot); }
				ctx.fillStyle = c1; ctx.fillRect(q + gap / 2, wl, Math.max(on ? 3 * s : 0, cwb - gap), Math.min(a, tot));
				if (tot > a) {
					ctx.save(); if (big || on) ctx.globalAlpha *= C.dark ? .55 : .5; else ctx.fillStyle = P.add;
					ctx.fillRect(q + gap / 2, wl + a, Math.max(on ? 3 * s : 0, cwb - gap), tot - a); ctx.restore();
				}
			}
			// the winning result, carried across to Comanche's column: she starts far above it and is pushed below
			if (pour > 0) {
				const q = wl + M.corr / 3600 * deep, x0 = place(M) + hot, x1 = place(K);
				ctx.globalAlpha = pour * drop * Math.min(1, L); ctx.strokeStyle = C.red; ctx.lineWidth = 2 * s;
				ctx.beginPath(); ctx.moveTo(Math.min(x0, x1 + hot), q); ctx.lineTo(Math.max(x1 + hot, x0) + 0, q); ctx.stroke();
			}
			ctx.restore();
		}

		// ---- the boats
		const hits = [], list = B.map((b, i) => ({ b, i })).sort((p, q) => rank(p) - rank(q) || q.b.len - p.b.len);
		function rank(q) { return q.i === S.sel ? 3 : q.b === M ? 2 : q.b === K ? 1 : 0; }
		const at = (b, v) => {
			if (v === "duo") { const gap = Math.max(6 * mD, wide ? 0 : 118 * s - (K.len + M.len) * mD / 2), W2 = (K.len + M.len) * mD + gap, x0 = rx + (rw - W2) / 2; return b === K ? [x0 + K.len * mD / 2 + (o.surge || 0) * rw, dwl, mD, 1] : b === M ? [x0 + K.len * mD + gap + M.len * mD / 2, dwl, mD, 1] : [...proj(slon, slat), mR * .4, 0]; }
			if (v === "race") { if (S.two && !b.place) return [rx, y, mR, 0]; const q = where(b, now(b)), c = proj(q[0], q[1]), out = q[3]; return [c[0], c[1], mR, out < 0 ? 1 : b === K || b === M ? 1 : clamp(1 - out / 2, 0, 1)]; }
			if (v === "all") return [rx + rw / 2, y + h * .5, mR * .2, 0];
			return b.place ? [b === K ? clamp(place(b) + colW(b) / 2, x + K.len * mL * .5 + 2 * s, x + w - K.len * mL * .5) : place(b) + colW(b) / 2, wl, mL, 1] : [rx + rw * .5, wl, mR * .3, 0];
		};
		// wakes: the last six hours of every boat, and the whole way for the two
		if (race > .5) {
			ctx.save(); ctx.globalAlpha = (race - .5) * 2;
			for (const { b, i } of list) {
				const big = b === M || b === K, on = i === S.sel, hh = now(b), a = where(b, hh); if (S.two && !b.place) continue; if (a[3] > 6 && !big && !on) continue;
				const h0 = big || on ? 0 : Math.max(0, hh - 6), h1 = b.secs ? Math.min(hh, b.secs / 3600) : Math.min(hh, b.h0 + b.trk.length / 3 - 1);
				ctx.strokeStyle = on ? P.sel : b === M ? C.red : b === K ? C.ink : P.wake; ctx.lineWidth = (big || on ? 2 : 1.2) * s;
				ctx.beginPath(); for (let t = h0; ; t = Math.min(h1, Math.floor(t) + 1)) { const q = where(b, t), c = proj(q[0], q[1]); t === h0 ? ctx.moveTo(c[0], c[1]) : ctx.lineTo(c[0], c[1]); if (t >= h1) break; }
				ctx.stroke();
			}
			// a small cross where a boat gave up
			ctx.strokeStyle = P.hull; ctx.lineWidth = 1.5 * s;
			if (!S.two) for (const b of B) if (!b.secs) { const q = where(b, S.h); if (q[3] < 0) continue; const c = proj(q[0], q[1]), r = 2.6 * s; ctx.beginPath(); ctx.moveTo(c[0] - r, c[1] - r); ctx.lineTo(c[0] + r, c[1] + r); ctx.moveTo(c[0] + r, c[1] - r); ctx.lineTo(c[0] - r, c[1] + r); ctx.stroke(); }
			ctx.restore();
		}
		const pos = new Map();
		for (const { b, i } of list) {
			const p = at(b, from), q = at(b, to), lag = clamp(S.p * 1.35 - (b.home ? b.home / 93 : 1) * .35, 0, 1), t = from === to ? 1 : (ORDER.indexOf(from) > 1 && ORDER.indexOf(to) > 1) ? 1 : ease(lag);
			const r = [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t), lerp(p[3], q[3], t)];
			const lift = t > 0 && t < 1 ? Math.sin(Math.PI * t) * -18 * s : 0; r[1] += lift; if (from === "duo" && b !== K && b !== M) r[3] *= clamp(race * 2 - 1, 0, 1);
			pos.set(b, r); if (r[3] <= .02) continue;
			const on = i === S.sel, big = b === M || b === K, W = b.len * r[2];
			const tilt = still || ex ? 0 : Math.sin(S.clock * 1.7 + i * 2.1) * .02;
			const q1 = L > .5 && !big && !on;
			if (S.two && race > .5 && !big && !on) r[3] *= 1 - .65 * clamp((S.h - M.corr / 3600 + 1) , 0, 1) * race;
			ctx.globalAlpha = r[3];
			const fadeL = q1 ? clamp((L - .5) * 2, 0, 1) : 0;
			if (fadeL < 1) yacht(ctx, r[0], r[1], W, dirOf(), tilt, b === M ? C.red : b === K ? C.ink : P.hull, b === M ? C.red : b === K ? C.ink : P.boat, b === M ? (C.dark ? "#FF8468" : "#F26B55") : b === K ? (C.dark ? "#B9B6AF" : "#3D3D3D") : P.jib, on ? P.sel : race > .5 ? P.sea : null, big || on ? 3 : 1.6);
			if (fadeL > 0) { ctx.globalAlpha = r[3] * fadeL; yacht(ctx, r[0], r[1], W, dirOf(), tilt, P.quiet, P.back, P.quiet, null); }
			if (b === M && r[2] > 4.6 * s && race < .1) {      // her crew of two, 1.7 metres tall
				ctx.globalAlpha = r[3]; ctx.save(); ctx.translate(r[0], r[1]); ctx.rotate(tilt); const u2 = r[2];
				for (const px of [-4.1, -3]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px * u2, -2.45 * u2, .27 * u2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect((px - .3) * u2, -2.12 * u2, .6 * u2, 1.3 * u2, .25 * u2); ctx.fill(); }
				ctx.restore();
			}
			hits.push({ i, x: r[0], y: r[1] - W * .5, r: Math.max(10 * s, W * .5) });
		}
		function dirOf() { return dir < 0 && race > .5 ? -1 : 1; }
		ctx.globalAlpha = 1;

		// ---- words on the marks
		const say = (t, sub, px, py, col, a, al = "left", big = 24) => { if (a <= .02) return; ctx.globalAlpha = a; ctx.textAlign = al; ctx.fillStyle = col; ctx.font = F(600, big); ctx.fillText(t, px, py); if (sub) { ctx.fillStyle = C.ink; ctx.font = F(400, 14.5); [].concat(sub).forEach((l, i) => ctx.fillText(l, px, py + (18 + i * 17) * s)); } ctx.globalAlpha = 1; ctx.textAlign = "left"; };
		if (duo > .5) {
			const a = (duo - .5) * 2, q = pos.get(K), m = pos.get(M);
			if (!o.surge && from === to) { say("Comanche", wide ? ["30.5 metres, full crew"] : ["30.5 metres,", "full crew"], q[0], dwl + 30 * s, C.ink, a, "center", 20); say("Min River", wide ? ["10.3 metres, two people"] : ["10.3 metres,", "two people"], m[0], dwl + 30 * s, C.dark ? "#FF8A73" : "#A81404", a, "center", 20); }
		}
		if (race > .6) {
			const a = (race - .6) / .4, sy = proj(slon, slat), ho = proj(flon, flat), m = pos.get(M), q = pos.get(K), mw = where(M, now(M)), kw = where(K, S.two && S.h >= M.corr / 3600 && S.h < M.corr / 3600 + .1 ? M.corr / 3600 / K.tcf : now(K));   // at the stop when Min River wins, the label and the caption give the same miles
			ctx.globalAlpha = a; ctx.font = F(400, 14); ctx.fillStyle = C.ink;
			ctx.textAlign = "right"; ctx.fillText("Sydney", sy[0] - 16 * s, sy[1] - 6 * s);
			if (where(K, now(K))[2] > 150 && Math.abs(q[1] - ho[1]) > 60 * s) ctx.fillText("Hobart", ho[0] - K.len * mR * .5 - 8 * s, ho[1] + 6 * s); ctx.textAlign = "left";
			// where north is
			const n0 = proj(147, -35), n1 = proj(147, -34), an = Math.atan2(n1[1] - n0[1], n1[0] - n0[0]), nx = wide ? rx + rw - 40 * s : x + w - 24 * s, ny = y + mh - 30 * s;
			ctx.save(); ctx.translate(nx, ny); ctx.rotate(an); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(10 * s, 0); ctx.moveTo(5 * s, -4 * s); ctx.lineTo(10 * s, 0); ctx.lineTo(5 * s, 4 * s); ctx.stroke(); ctx.restore();
			ctx.textAlign = "center"; ctx.font = F(400, 12.5); ctx.fillText("N", nx + Math.cos(an) * 19 * s, ny + Math.sin(an) * 19 * s + 4 * s);
			ctx.globalAlpha = 1;
			// the two, named on either side of the course, each on a line to its boat: Comanche to the left, Min River to the right
			const redT = C.dark ? "#FF8A73" : "#A81404", my = Math.min(Math.max(m[1] - M.len * mR * .4, y + 22 * s), y + mh - (S.two && mw[3] >= 0 ? 60 : 46) * s), ky = Math.max(q[1] - K.len * mR * .8, y + (S.h < 40 && !wide ? 62 : 22) * s), off = (wide ? 110 : 40 + 18 * (1 - mw[2] / 628)) * s;
			// in the second race each carries its own clock: hours sailed, times its handicap
			const near = Math.abs(m[1] - q[1]) < K.len * mR * 1.3, km = K.len * mR * .5 + 14 * s, mm = M.len * mR * .5 + 14 * s, kOff = (wide ? 130 : 42) * s;
			// in the second race Min River gets west of Comanche: then the names change sides, so no line crosses the other boat
			const swap = S.two && (m[0] < q[0] - 3 * s || mw[3] >= 0);
			const xM = swap ? m[0] - (wide ? 110 : 48) * s : near ? Math.max(m[0] + off, q[0] + km) : m[0] + off, xK = swap ? q[0] + kOff : near ? Math.min(q[0] - kOff, m[0] - mm) : q[0] - kOff;
			const won = S.two && mw[3] >= 0, lost = S.two && kw[3] >= 0;
			const clock = (b, w0, end) => { const hh = Math.min(now(b), b.secs / 3600), t = `${Math.round(hh)} h × ${b.tcf.toFixed(2)}`; const sum = `= ${Math.round(Math.round(hh) * b.tcf)} h`; const told = w0[3] >= 0;   // the sum is worked out when the boat is home: both sums at Min River's finish read as a tie
				if (!S.two) return [w0[3] < 0 ? miles(w0[2]) : end];
				return wide ? [w0[3] < 0 ? miles(w0[2]) : end, told ? `${t} ${sum}` : t] : [...(w0[3] < 0 ? told ? [] : [miles(w0[2])] : [end]), t, ...(told ? [sum] : [])]; };
			const tag = (t, sub, X, Y, bx, by, col, al, right) => { if (al <= .02) return; if (right) { ctx.font = F(400, 14.5); X = Math.min(X, x + w - 10 * s - Math.max(...sub.map(l => ctx.measureText(l).width))); } say(t, sub, X, Y, col, al, right ? "left" : "right", /^\d/.test(t) ? 30 : 17); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(X + (right ? -6 : 6) * s, Y + 5 * s); ctx.lineTo(bx, by); ctx.stroke(); ctx.globalAlpha = 1; };
			if (S.sel < 0 || B[S.sel] === M) tag(won ? "1st" : "Min River", won ? ["Min River", ...clock(M, mw).slice(1)] : clock(M, mw, "41st home"), xM, my, m[0] + (swap ? -1 : 1) * M.len * mR * .4, m[1] - M.len * mR * .4 + 5 * s, redT, a * clamp((S.h - 5) / 4, 0, 1) * (S.back ? 0 : 1), !swap);
			// on a phone the caption has the land to her left for the first hours, so her name is on the right, once it clears Min River's
			const quiet = o.quietK && !swap ? 1 - clamp((ky - y - 146 * s) / (12 * s), 0, 1) : 0, yR = q[1] - 2 * s;
			if (quiet && (S.sel < 0 || B[S.sel] === K)) tag("Comanche", clock(K, kw, "first home"), q[0] + km + 14 * s, yR, q[0] + K.len * mR * .4, yR + 5 * s, C.ink, a * clamp(quiet * 2 - 1, 0, 1) * clamp((yR - my - 36 * s) / (6 * s), 0, 1) * (S.back ? 0 : 1), true);
			if (S.sel < 0 || B[S.sel] === K) tag(lost ? "53rd" : "Comanche", lost ? ["Comanche", ...clock(K, kw).slice(1)] : clock(K, kw, "first home"), xK, ky, q[0] + (swap ? 1 : -1) * K.len * mR * .3, ky + 5 * s, C.ink, a * clamp((S.h - 5) / 4, 0, 1) * (S.back ? 0 : 1) * clamp(1 - quiet * 2, 0, 1), swap);
		}
		if (L > .6) {
			const a = (L - .6) / .4, last = to === "handicap" ? e : from === "handicap" ? 1 - e : 0, redT = C.dark ? C.red : "#D9290F";
			for (const b of [K, M]) {
				const X = place(b) + hot / 2, topY = wl - b.len * mL * 1.45 - 10 * s, left = X < rx + rw * .5;
				const W = 92 * s, tx = clamp(X, x + (ex || wide ? 0 : 12 * s) + (b === M ? 0 : 0), x + w - W);
				const big = wide ? 40 : 30, col = b === M ? redT : C.ink;
				const px = b === M ? (last > .5 ? rx + gl - (wide ? 0 : 6 * s) : X) : X, al = b === M && last > .5 ? "left" : b === K && last <= .5 ? "left" : "center";
				const py = b === M ? Math.min(topY, wl - 21 * mL * 1.45) - 24 * s : topY - 22 * s;
				const kx = b === K && last <= .5 ? rx + gl + (wide ? 0 : -4 * s) : clamp(px, x + 50 * s, x + w - 54 * s);
				const f = Math.abs(last - .5) * 2;
				say(ord(last > .5 ? b.place : b.home) + (last > .5 ? "" : " home"), [b === M ? "Min River" : "Comanche"], b === K ? kx : px, b === K ? Math.max(y + 30 * s, py) : py, col, a * f, al, last > .5 ? big : big * .72);
				if (b === M) { ctx.globalAlpha = a * f * .8; ctx.strokeStyle = col; ctx.lineWidth = 1.3 * s; ctx.beginPath(); ctx.moveTo(X, py + 24 * s); ctx.lineTo(X, topY + 4 * s); ctx.stroke(); ctx.globalAlpha = 1; }
				// the hours, written on the column
				const fs = wide ? 16 : 13, tw = t => ctx.measureText(t).width; ctx.font = F(600, fs); ctx.textAlign = "center";
				const y1 = wl + b.secs / 3600 * deep, y2 = wl + b.corr / 3600 * deep, hm = q => { const t = Math.floor(q / 60); return Math.floor(t / 60) + " h " + String(t % 60).padStart(2, "0"); }, h1 = hm(b.secs), h2 = hm(b.corr);
				const chip = (t, cy, al2) => { const cw2 = tw(t) + 10 * s, X2 = clamp(X, place(b) < rx + gl + 2 * s ? place(b) + cw2 / 2 : x + cw2 / 2 + 2 * s, x + w - cw2 / 2 - 2 * s); ctx.globalAlpha = al2; ctx.fillStyle = b === M ? (C.dark ? C.red : "#D9290F") : C.ink; ctx.fillRect(X2 - cw2 / 2, cy, cw2, fs * s * 1.45); ctx.fillStyle = b === M ? (C.dark ? "#121212" : "#fff") : C.paper; ctx.fillText(t, X2, cy + fs * s * 1.07); };
				if (b === K) { chip(h1 + " at sea", y1 - fs * s * 1.45, a); if (pour > .5) chip(h2 + " with handicap", y2, a * (pour - .5) * 2); }
				else { if (pour < .5) chip(h1, y1, a * (1 - pour * 2)); else chip(h2 + (last > .5 ? " with handicap" : ""), y2, a * (pour - .5) * 2); }
				ctx.globalAlpha = 1; ctx.textAlign = "left";
			}
		}
		// the reader's boat, named in the line-up and on the map
		if (S.sel >= 0 && S.sel < 1000) {
			const b = B[S.sel], q = pos.get(b);
			if (q && q[3] > .1 && b !== M && b !== K) { ctx.font = F(600, 14.5); const t = nice(b), tw = ctx.measureText(t).width + 12 * s, kq = pos.get(K); let tx = clamp(q[0] - tw / 2, x + 4 * s, x + w - tw - 4 * s), ty = Math.max(y + 2 * s, q[1] - b.len * q[2] * 1.45 - 28 * s); if (L > .6 && Math.abs(tx + tw / 2 - kq[0]) < tw / 2 + 48 * s) ty = Math.max(ty, kq[1] - K.len * kq[2] * 1.45 - 4 * s); if (L > .6 && !wide) tx = Math.max(tx, rx + gl + 58 * s); ctx.fillStyle = C.ink; ctx.fillRect(tx, ty, tw, 22 * s); ctx.textAlign = "left"; ctx.fillStyle = C.paper; ctx.fillText(t, tx + 6 * s, ty + 16 * s); }
		}

		// ---- the 80 races: a sail for each, a row for each decade
		const cells = [];
		if (all > 0) {
			const gx = (wide ? 74 : 50) * s, t0 = (o.allTop ?? y), rh = (y + h - t0 - 8 * s) / 9, cx = (rw - gx - (wide ? 40 : 14) * s) / 10, W = Math.min(cx * .66, rh * .52);
			ctx.font = F(400, 13);
			for (let d = 0; d < 9; d++) { ctx.globalAlpha = all; ctx.fillStyle = C.ink2; ctx.textAlign = "right"; ctx.fillText(1940 + d * 10 + "s", rx + gx - 8 * s, t0 + rh * (d + .8)); ctx.fillStyle = C.rule; ctx.fillRect(rx + gx, t0 + rh * (d + .9), rw - gx - (wide ? 40 : 14) * s, 1 * s); }
			R.forEach((r, j) => {
				const d = Math.floor(r[0] / 10) - 194, c = r[0] % 10, X = rx + gx + (c + .5) * cx, Y = t0 + rh * (d + .88), on = S.sel === 1000 + j, a = clamp(all * 1.8 - j / 80 * .8, 0, 1);
				ctx.globalAlpha = a; const col = r[4] ? C.ink : C.dark ? "#527681" : "#6F999E", col2 = r[4] ? (C.dark ? "#B9B6AF" : "#3D3D3D") : C.dark ? "#6A8E98" : "#93B6BA";
				yacht(ctx, X, Y, W, 1, 0, col, col, col2, on ? P.sel : null);
				if (r[4] && wide) { ctx.fillStyle = C.ink; ctx.font = F(600, 12.5); ctx.textAlign = "left"; ctx.fillText(r[0], X + W * .34, Y - W * .8); }
				cells.push({ i: 1000 + j, x: X, y: Y - W * .6, r: Math.max(cx, rh) * .6 });
			});
		}
		ctx.restore();
		return { hits, cells, L, race, all, duo, rx, wl, place, colW, deep };
	}

	// ---------- the page ----------
	const $ = id => document.getElementById(id), cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), views = $("views"), panel = $("panel"), headEl = document.querySelector(".cd-text");
	const read = $("read"), hour = $("hour"), when = $("when"), playB = $("play");
	function words() {
		const v = S.to, i = S.sel;
		if (i >= 1000) { const r = R[i - 1000]; return [String(r[0]), r[4] ? `${r[2]} was first home, and won after handicap too.` : `${r[2]} was first home. ${r[1]} won after handicap.`]; }
		if (i >= 0) {
			const b = B[i], who = `${b.len.toFixed(1)} metres${b.two ? ", two people aboard" : ""}`;
			if (v === "race" || !b.place) {
				if (b.out) return [`${nice(b)} gave up`, `${who}. The reason given: ${b.out.toLowerCase()}.`];
				const q = where(b, now(b)); return [`${nice(b)}: ${S.two && !b.place ? "no handicap place" : q[3] < 0 ? miles(q[2]) : S.two ? "placed " + ord(b.place) : ord(b.home) + " home"}`, `${who}.${b.pen ? " Her time includes a 65-minute penalty." : b.place ? "" : " No place in the handicap contest."}`];
			}
			return [`${nice(b)}: placed ${ord(b.place)}`, `${who}. ${b.pen ? "" : ord(b.home) + " to arrive."}${b === M ? " Jiang Lin is the first woman skipper to win." : b.pen ? "A 65-minute penalty over a sail cost her the win." : b.tcf < 1 ? " Her handicap takes time off." : ""}`];
		}
		if (v === "all") return ["7 of 80", "Only seven times has the first yacht home also won. The last was Wild Oats XI, in 2012."];
		if (v === "home") return ["In the order they arrived", "Under each yacht are its hours at sea. Comanche took 53, Min River 42 more."];
		if (v === "poured") return ["Now the handicap", "Comanche’s hours count 2.04 times, Min River’s only 1.02 times."];
		if (v === "handicap") return ["To win, Comanche needed 48 hours", "She took 53, most of it against the wind. The handicap made it 108."];
		if (v === "duo") return ["Same race, same start", "128 yachts leave Sydney for Hobart, 628 nautical miles away."];
		const h = S.h;
		if (S.back) return ["Now sail it again", "This time every hour is multiplied by the yacht’s handicap."];
		if (S.two) {
			if (h < M.corr / 3600) return ["Now with the handicap", "Every hour counts double for Comanche, and hardly more than one for Min River."];
			if (h < K.corr / 3600) return ["Min River wins", `Jiang Lin and Alexis Loison. On this clock, Comanche still had ${Math.ceil(where(K, M.corr / 3600 / K.tcf)[2])} miles to go.`];
			return ["Comanche is 53rd", "To win, she had to be in Hobart in 48 hours. She took 53."];
		}
		if (h < 6) return ["128 yachts leave Sydney", "Hobart is 628 nautical miles away."];
		if (h < 40.5) return ["Headwind and three-metre waves", "The brutal start lasts almost two days. In all, 35 yachts give up (the crosses)."];
		// the club's speeds for Comanche: 0.6 knots at hour 42, between 17 and 22 from hour 47 to 50
		if (h < 44) return ["Comanche almost stops", "The headwind dies off Tasmania. At hour 42 she is doing less than one knot."];
		if (h < T1 - .1) return ["Then a new wind", "Comanche speeds up to about 20 knots for the last stretch."];
		if (h < 57) return ["Comanche is first home", "The yacht that will win is not halfway: 344 of 628 miles to go."];
		if (h < T2) return ["The same wind helps the rest", "Comanche had it only at the end. Min River goes from about 5 knots to 8."];
		return ["Min River is 41st home", "Jiang Lin and Alexis Loison, 42 hours after Comanche. Now for the handicap."];
	}
	let W = 0, H = 0, said = "", seenW = 0, seenH = 0;   // the screen's height is read once for each width, so a browser bar that hides does not resize the map
	const bare = () => { const b = document.querySelector(".cd-bar"); return !b || b.offsetParent === null; };   // the home grid's pictures: the drawing alone
	function paint() {
		const small = bare(), dpr = window.devicePixelRatio || 1, head = small ? null : CD.headBox(stage);
		views.style.display = panel.style.display = small ? "none" : "";
		if (small) { cv.style.top = "0"; cv.style.height = "100%"; }
		const r = cv.getBoundingClientRect();
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		const o = { wide: !!head || small, surge: S.surge };
		if (head) {
			o.sky = head.y + head.h + 14; o.rx = head.x + head.w + 34; o.fade = o.rx - 20;
			if (H - o.sky < 330) o.sky = H - 330;
			views.style.top = o.sky + 18 + "px"; panel.style.top = o.sky + 78 + "px";
			o.allTop = 24;
		} else { o.sky = small ? H * .42 : (H - 82) * .43; o.foot = small ? 22 : 34 + 82; o.allTop = small ? 6 : 78; if (!small) { o.quietK = true; o.low = 82; if (seenW !== W) { seenW = W; seenH = innerHeight; } o.show = clamp(seenH - 56 - r.top - scrollY, 150, H); o.vis = Math.max(250, o.show); } }
		panel.className = head || small ? "" : S.to === "race" ? "onmap" : S.to === "all" ? "onall" : "";
		G = frame(ctx, { x: 0, y: 0, w: W, h: H }, small ? .95 : head ? clamp(W / 1440, 1, 1.3) : 1, o);
		const [a, b] = words();
		if (a + b !== said) { said = a + b; read.firstElementChild.textContent = a; read.lastElementChild.textContent = b; }
		hour.value = S.h; const race = S.to === "race"; hour.style.visibility = race || S.to === "duo" ? "" : "hidden"; const d = new Date(Date.UTC(2025, 11, 26, 13) + S.h * 36e5);
		when.textContent = race ? "Hour " + Math.round(S.h) : "";
		hour.setAttribute("aria-valuetext", `Hour ${Math.round(S.h)}, ${d.getUTCDate()} December`);
		for (const q of views.children) q.setAttribute("aria-pressed", String(q.dataset.v === (S.to === "poured" || S.to === "home" ? "handicap" : S.to === "race" && S.two ? "again" : S.to)));
	}

	// the script of the opening: a list of steps, each a function of its own time that says when it is over
	let steps = [], t0 = 0, last = 0, raf = 0;
	const move = v => { let on = false; return t => { if (!on) { on = true; S.from = S.to; S.to = v; S.p = 0; } S.p = clamp(t / (v === "poured" ? 1800 : 2200), 0, 1); return S.p >= 1; }; };
	const hold = ms => t => t >= ms;
	const sail = (a, b, ms) => t => { S.h = lerp(a, b, clamp(t / ms, 0, 1)); return t >= ms; };
	const RACE = () => [sail(0, 40.5, 4400), sail(40.5, 44, 2200), sail(44, 53.06, 1900), hold(3000), sail(53.06, T2 + .1, 4600), hold(2000)];
	const AGAIN = back => [...(back ? [t => { S.back = t < 1100; S.h = T2 * (1 - ease(clamp(t / 1100, 0, 1))); return !S.back; }] : []), t => { S.two = true; S.h = 0; return t > 500; }, sail(0, M.corr / 3600 + .005, 5200), hold(3000), sail(M.corr / 3600 + .005, K.corr / 3600 + .05, 1800), hold(2400)];
	const COUNT = () => [move("home"), hold(1700), move("poured"), hold(1500), move("handicap")];
	function run(list) { S.back = false; steps = still ? [] : list; t0 = performance.now(); if (still) { S.p = 1; } wake(); play(); }
	const play = () => { playB.textContent = steps.length > 1 ? "Pause" : "Replay"; playB.setAttribute("aria-label", steps.length > 1 ? "Pause" : "Replay the race"); };
	function tick(now) {
		raf = 0;
		if (steps.length) { if (steps[0](now - t0)) { steps.shift(); t0 = now; if (!steps.length) play(); } }
		S.clock = now / 1000; paint();
		// the boats keep rocking while the page is on screen, at a gentle rate
		if (!still && !document.hidden) raf = requestAnimationFrame(tick);
	}
	const wake = () => { if (still) { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); } else if (!raf) raf = requestAnimationFrame(tick); };
	const settle = () => { steps = []; S.back = false; S.p = 1; S.from = S.to; if (S.to === "duo" || S.to === "poured") S.from = S.to = "handicap"; play(); };
	function show(v, slow) {
		if (S.sel >= 1000 !== (v === "all") && S.sel >= 0) pick.pin(-1);
		CD.state.set({ v: v === "handicap" ? null : v });
		if (still) { S.two = v === "again"; if (S.two) S.h = M.corr / 3600 + .005; else if (v === "race") S.h = T1; S.from = S.to = v === "again" ? "race" : v; S.p = 1; steps = []; wake(); return; }
		if (steps.length) { steps = []; S.p = 1; }
		if (v === "race") { S.two = false; S.h = 0; run([move("race"), ...RACE(), ...AGAIN(true), move("handicap")]); }
		else if (v === "again") { if (S.to === "race") run([...AGAIN(!S.two), move("handicap")]); else { S.two = true; S.h = 0; run([move("race"), ...AGAIN(false), move("handicap")]); } }
		else if (v === "handicap") run(COUNT());
		else if (v !== S.to) run([move(v)]);
	}
	views.addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(b.dataset.v); });
	playB.addEventListener("click", () => {
		if (still) { show("race"); return; }
		if (steps.length > 1) { const v = S.to; S.back = false; steps = []; S.p = 1; S.from = v; play(); }
		else if (S.to === "race" && S.h > 0 && S.h < T2) { const h = S.h, end = S.two ? K.corr / 3600 + .05 : T2 + .1; run([sail(h, end, Math.max(800, (end - h) * 90)), hold(2000), ...(S.two ? [] : AGAIN(true)), move("handicap")]); }
		else show("race");
	});
	hour.addEventListener("input", () => { steps = []; S.back = false; if (S.sel >= 1000) pick.pin(-1); S.from = S.to = "race"; S.p = 1; S.h = +hour.value; CD.state.set({ v: S.two ? "again" : "race", h: Math.round(S.h) }); play(); wake(); });

	// ---------- the reader's boat ----------
	const slug = i => i >= 1000 ? "y" + R[i - 1000][0] : B[i].name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
	const q = CD.state.get("b"), v0 = CD.state.get("v");
	let init = -1;
	if (q) { init = B.findIndex((b, i) => slug(i) === q); if (init < 0) { const j = R.findIndex(r => "y" + r[0] === q); if (j >= 0) init = 1000 + j; } }
	S.sel = init;
	const announce = () => CD.announce(words().join(" "));
	const pick = CD.selection({ initial: init, key: "b", encode: slug, onChange: i => { S.sel = i; if (i >= 0 && steps.length) settle(); wake(); if (still) paint(); announce(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G) return -1; const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, touch = e.pointerType && e.pointerType !== "mouse";
			let best = -1, bd = touch ? 40 : 18;
			if (G.L > .9) {
				if (mx < G.rx) return -1;
				for (const b of placed) { const X = G.place(b), w = G.colW(b), d = Math.max(0, X - mx, mx - X - w); if (d < bd) { bd = d; best = B.indexOf(b); } }
				return best;
			}
			for (const m of G.all > .9 ? G.cells : G.race > .9 || G.duo > .9 ? G.hits : []) { const d = Math.hypot(m.x - mx, m.y - my) - (G.all > .9 ? 0 : m.r * .5); if (d < (G.all > .9 ? m.r : bd) && d < (best < 0 ? 1e9 : bd)) { bd = d; best = m.i; } }
			return best;
		},
		step: (from, d) => {
			if (S.to === "all") return 1000 + (from < 1000 ? (d > 0 ? 0 : R.length - 1) : (from - 1000 + d + R.length) % R.length);
			const L = S.to === "home" || S.to === "race" ? byHome : byPlace, i = from < 0 || from >= 1000 ? -1 : L.indexOf(B[from]);
			return B.indexOf(i < 0 ? L[d > 0 ? 0 : L.length - 1] : L[(i + d + L.length) % L.length]);
		}
	});

	// ---------- the shared image: the line-up after handicap, with the finding written over it ----------
	CD.exporter = {
		readout: () => { const t = S.sel >= 0 && S.sel < 1000 ? words() : ["The first yacht home placed 53rd", "Min River, 41st to arrive, won after handicap"]; return t; },
		draw(c, x, y, w, h, u) {
			const keep = { ...S }, s = u * 1.75, wide = w > h * 1.2;
			const v = S.to === "all" ? "all" : "handicap"; Object.assign(S, { from: v, to: v, p: 1, surge: 0 }); if (S.sel >= 1000 && v !== "all") S.sel = -1;
			const line = v === "all" ? "In 80 Sydney to Hobart races, the first yacht home has also won after handicap only 7 times." : TITLE;
			const fs = (wide ? 25 : 27) * s; c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink; c.textAlign = "left"; c.textBaseline = "alphabetic";
			const lines = CD.balance(c, line, w); lines.forEach((l, i) => c.fillText(l, x, y + fs * .86 + i * fs * 1.12));
			let top = y + lines.length * fs * 1.12 + 4 * s;
			if (v !== "all") { c.font = `400 ${14.5 * s}px ${C.sans}`; c.fillStyle = C.ink2; const sub = CD.wrap(c, SUB, w); sub.forEach((l, i) => c.fillText(l, x, top + 14 * s + i * 18 * s)); top += sub.length * 18 * s + 10 * s; }
			const hh = y + h - top;
			frame(c, { x, y: top, w, h: hh }, s, { wide, exporting: true, sky: hh * (wide ? .46 : .4), foot: 22 * s });
			Object.assign(S, keep);
		}
	};

	// ---------- start ----------
	new ResizeObserver(wake).observe(stage); new ResizeObserver(wake).observe(headEl);
	document.addEventListener("cd-theme", wake); document.addEventListener("visibilitychange", wake); stage.addEventListener("cd:chart", wake);
	Promise.all([document.fonts.load(`400 14px ${C.sans}`), document.fonts.load(`600 20px ${C.sans}`)]).then(() => {
		const known = ["race", "again", "home", "handicap", "all"].includes(v0) ? v0 : null, year = init >= 1000;
		if (known || init >= 0 || still) {
			const v = year ? "all" : known || "handicap"; S.two = v === "again"; S.from = S.to = S.two ? "race" : v; S.p = 1;
			if (S.to === "race") S.h = clamp(+(CD.state.get("h") || (S.two ? M.corr / 3600 + .005 : T1)), 0, TMAX);
			wake(); play();
		} else run([hold(2200), t => { S.surge = Math.pow(clamp(t / 900, 0, 1), 2) * .5; return t > 500; }, move("race"), ...RACE(), ...AGAIN(true), move("handicap")]);
		announce();
	});
})();
