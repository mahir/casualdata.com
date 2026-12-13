// casualdata daily, 13 December 2026 (an experiment night): one night of sky over central England, 11 to 12 December
// 2026, replayed. The stars turn from dusk to dawn in about 40 seconds and each of the 1,432 meteors that the Global
// Meteor Network measured crossing that sky (start and end at least 15 degrees up) flashes along its measured path at
// its real time. The 686 Geminids are red, and all point back to one patch of sky beside Castor; the rest are grey.
// Meteors and stars share one frame: each meteor's start and end are turned into a direction among the stars (right
// ascension and declination) at its own moment, so the trail it leaves turns with the sky, as the radiant does.
// A round sky chart, the horizon as the rim, north up and east on the left, as seen lying on your back.
(() => {
	const D = window.GEM, C = CD.colors;
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const DEG = Math.PI / 180;
	const EPOCH = Date.UTC(2026, 11, 11) / 1000;            // the data's t is in seconds after this
	const SKY_ALL = 86400 + 4 * 3600;                       // the whole night is shown under the sky of 04:00 UTC on 12 December
	const PLAY = 40000, LEAD = 1600;                        // ms for the night, and a moment first to see the sky
	const fmt = n => n.toLocaleString("en-US");
	const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
	const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
	const ORDER = ["england", "netherlands", "croatia"];
	const PLACE_LABEL = { england: "Central England", netherlands: "Netherlands", croatia: "Croatia" };
	const ZONE = { england: ["GMT", 0], netherlands: ["CET", 1], croatia: ["CET", 1] };
	const SHOWER = { GEM: "A Geminid", "...": "A meteor from no known shower", MON: "A Monocerotid", HYD: "A sigma Hydrid", COM: "A Comae Berenicid", DLM: "A December Leonis Minorid", PUP: "A Puppid-Velid", AND: "An Andromedid", ORI: "An Orionid", NOO: "A November Orionid" };

	let SKY, STAR, LINE, OTHER;
	function palette() {
		const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
		SKY = v("--sky-dome") || C.paper; STAR = v("--sky-star") || C.ink; LINE = v("--sky-line") || C.ink3; OTHER = v("--sky-other") || C.ink3;
	}
	palette();

	// ---------- the frame: equatorial unit vectors, turned into the local sky at any moment ----------
	const lst = t => ((280.46061837 + 360.98564736629 * ((EPOCH + t) / 86400 + 2440587.5 - 2451545)) % 360 + 360) % 360;
	const eqVec = (ra, dec) => [Math.cos(dec * DEG) * Math.cos(ra * DEG), Math.cos(dec * DEG) * Math.sin(ra * DEG), Math.sin(dec * DEG)];
	// matrix from equatorial to local (east, north, up) for a place at latitude lat, longitude lon, at time t
	function skyMat(t, lat, lon) {
		const L = (lst(t) + lon) * DEG, cL = Math.cos(L), sL = Math.sin(L), cp = Math.cos(lat * DEG), sp = Math.sin(lat * DEG);
		// x' = cL x + sL y ; y' = -sL x + cL y ; E = y' ; N = -x' sp + z cp ; U = x' cp + z sp
		return [-sL, cL, 0, -cL * sp, -sL * sp, cp, cL * cp, sL * cp, sp];
	}
	// and back: a local direction (azimuth, elevation) at time t to an equatorial unit vector
	function toEq(az, el, t, lat, lon) {
		const M = skyMat(t, lat, lon), E = Math.cos(el * DEG) * Math.sin(az * DEG), N = Math.cos(el * DEG) * Math.cos(az * DEG), U = Math.sin(el * DEG);
		return [M[0] * E + M[3] * N + M[6] * U, M[1] * E + M[4] * N + M[7] * U, M[2] * E + M[5] * N + M[8] * U];       // the transpose
	}
	const STARS = D.stars.map(s => eqVec(s[0], s[1])), MAGS = D.stars.map(s => s[2]);
	const segs = (lines, w) => lines.map(seg => { const out = []; for (let j = 0; j < seg.length; j += 2) out.push(eqVec(seg[j], seg[j + 1])); return { pts: out, w }; });
	const FIGURES = [...segs(D.gemini, 1), ...segs(D.orion, 0.5), ...segs(D.ursamajor, 0.5)];
	const NAMED = Object.fromEntries(D.named.map(([n, ra, dec]) => [n, eqVec(ra, dec)]));
	const RADIANT = eqVec(D.geminids.radiantApparent[0], D.geminids.radiantApparent[1]);

	// ---------- the places ----------
	let place = "england", P, M, N, T_START, T_END;
	let B, E2;                                               // each meteor's start and end as equatorial vectors
	function setPlace(k) {
		place = k; P = D.places[k]; M = P.meteors; N = M.length;
		B = M.map(m => toEq(m[1], m[2], m[0], P.lat, P.lon)); E2 = M.map(m => toEq(m[3], m[4], m[0], P.lat, P.lon));
		backs();
		T_START = Math.floor((M[0][0] - 900) / 900) * 900; T_END = Math.ceil((M[N - 1][0] + 900) / 900) * 900;
	}
	const isGem = i => M[i][11] === 0;
	// each Geminid's own path traced backwards, along its own great circle, as far as the radiant is from its start:
	// drawn faintly, the traces meet near Castor. They follow the measured paths; nothing is aimed at the radiant.
	let BACK = [];
	function backs() {
		BACK = M.map((m, i) => {
			if (!isGem(i)) return null;
			const b = B[i], e = E2[i], d = b[0] * e[0] + b[1] * e[1] + b[2] * e[2];
			let w = [b[0] * d - e[0], b[1] * d - e[1], b[2] * d - e[2]]; const l = Math.hypot(...w) || 1; w = w.map(x => x / l);
			const th = Math.acos(clamp(b[0] * RADIANT[0] + b[1] * RADIANT[1] + b[2] * RADIANT[2], -1, 1)), out = [];
			for (let j = 0; j <= 10; j++) { const a = th * j / 10, c = Math.cos(a), s = Math.sin(a); out.push([b[0] * c + w[0] * s, b[1] * c + w[1] * s, b[2] * c + w[2] * s]); }
			return out;
		});
	}

	setPlace("england");

	// ---------- the state ----------
	let T = T_START, playing = !still, all = still, others = true, playFrom = 0, sky = still ? SKY_ALL : T_START;
	let skyTo = sky, W = 0, H = 0, L = null, hits = [], raf = 0, t0 = 0;
	const SPEED = () => (T_END - T_START) / (PLAY / 1000);  // seconds of night per second of screen
	const lifeOf = i => clamp(0.4 + M[i][5] * 1.3, 0.45, 1.5) * SPEED();       // a streak's life, in seconds of night

	const sel0 = CD.selection({ initial: -1, key: "m", encode: i => String(i), onChange: () => { CD.announce(spoken()); schedule(); } });
	const sel = { show: sel0.show, leave: sel0.leave, pin: i => { sel0.pin(i); setUrl(); }, get shown() { return sel0.shown; }, get pinned() { return sel0.pinned; } };
	const zoneT = t => { const [z, o] = ZONE[place]; const s = ((t + o * 3600) % 86400 + 86400) % 86400; return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")} ${z}`; };
	const dayOf = t => { const o = ZONE[place][1] * 3600; return t + o < 86400 ? "11 Dec" : "12 Dec"; };
	function say(i) {
		if (i < 0) return null;
		const m = M[i], name = SHOWER[D.codes[m[11]]] || `A meteor of the ${D.codes[m[11]]} shower`;
		return [zoneT(m[0]), `${name} that hit the air at ${Math.round(m[6])} km/s and burned out ${Math.round(m[8])} km up, seen by ${m[9]} cameras.`];
	}
	const counts = () => {
		let g = 0, o = 0;
		for (let i = 0; i < N; i++) { if (!all && M[i][0] > T) break; if (isGem(i)) g++; else o++; }
		return [g, o];
	};
	const SENTENCE = () => `${fmt(P.gem)} of ${fmt(P.n)} meteors over ${P.name} came from one patch of sky, in Gemini.`;
	const spoken = () => sel.shown < 0 ? SENTENCE() : say(sel.shown).join(". ");
	const readout = () => sel.pinned < 0 ? null : say(sel.pinned);
	const setUrl = () => CD.state.set({ p: place === "england" ? null : place, m: sel.pinned < 0 ? null : String(sel.pinned) });
	function finish() { if (playing || !all) { playing = false; all = true; T = T_END; skyTo = SKY_ALL; } }
	function play() { sel.pin(-1); all = false; if (T >= T_END - 1) T = T_START; sky = skyTo = T; playing = true; playFrom = performance.now() - LEAD - (T - T_START) / (T_END - T_START) * PLAY; schedule(); }
	function pause() { playing = false; schedule(); }

	// ---------- the layout ----------
	function layout(w, h, head) {
		const CH = 196;
		if (head && w >= 900) {
			const left = head.x + head.w + 28, belowHead = h - (head.y + head.h) - 24;
			if (belowHead >= 190) {        // the controls under the title, the sky in all the rest
				const R = Math.max(80, Math.min((w - left - 16) / 2, (h - 24) / 2));
				return { cx: left + (w - left) / 2, cy: h / 2, R, ctl: { x: head.x, y: head.y + head.h + 28, w: Math.min(head.w, 380) } };
			}
			const R = Math.max(80, Math.min((w - left - 16) / 2, (h - CH - 24) / 2));
			return { cx: left + (w - left) / 2, cy: 12 + R, R, ctl: { x: left + (w - left) / 2 - 190, y: 24 + 2 * R, w: 380 } };
		}
		const R = Math.max(80, Math.min((w - 16) / 2, (h - CH - 16) / 2));
		const cw = Math.min(w - 24, 440);
		return { cx: w / 2, cy: 8 + R, R, ctl: { x: (w - cw) / 2, y: 8 + 2 * R + 18, w: cw } };
	}

	// ---------- the sky: one function for the page and the shared image ----------
	// o: { sky (the moment the stars are drawn for), T (night reached), all, others, shown, exporting, s (scale) }
	const SX0 = new Float32Array(2000), SY0 = new Float32Array(2000), SX1 = new Float32Array(2000), SY1 = new Float32Array(2000), VIS = new Uint8Array(2000);
	function scene(c, cx, cy, R, o) {
		const s = o.s || 1, Mx = skyMat(o.sky, P.lat, P.lon);
		const loc = (v, out) => {
			const e = Mx[0] * v[0] + Mx[1] * v[1] + Mx[2] * v[2], n = Mx[3] * v[0] + Mx[4] * v[1] + Mx[5] * v[2], u = Mx[6] * v[0] + Mx[7] * v[1] + Mx[8] * v[2];
			const z = Math.acos(clamp(u, -1, 1)), r = R * Math.tan(z / 2), hz = Math.hypot(e, n) || 1;       // stereographic from the zenith: the horizon at R
			out[0] = cx - r * e / hz; out[1] = cy - r * n / hz; out[2] = u; return out;
		};
		const p = [0, 0, 0], q = [0, 0, 0];
		c.save();
		c.lineCap = "round"; c.lineJoin = "round";
		// the dome and its rim
		c.fillStyle = SKY; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
		c.strokeStyle = C.rule; c.lineWidth = 1.2 * s; c.stroke();
		c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
		// the 15-degree ring: meteors are kept above it
		const r15 = R * Math.tan(75 * DEG / 2);
		c.setLineDash([2 * s, 5 * s]); c.strokeStyle = LINE; c.globalAlpha = 0.5; c.lineWidth = 1 * s; c.beginPath(); c.arc(cx, cy, r15, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
		// constellation figures
		for (const f of FIGURES) {
			c.strokeStyle = LINE; c.lineWidth = (f.w > 0.7 ? 1.3 : 0.9) * s; c.globalAlpha = f.w > 0.7 ? 0.9 : 0.55;
			c.beginPath();
			let on = false;
			for (const v of f.pts) { loc(v, p); if (p[2] < -0.02) { on = false; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; }
			c.stroke();
		}
		c.globalAlpha = 1;
		// stars
		c.fillStyle = STAR;
		for (let k = 0; k < STARS.length; k++) {
			loc(STARS[k], p); if (p[2] < 0) continue;
			const m = MAGS[k], rr = Math.max(0.55, (5.4 - m) * 0.5) * s * (R < 200 ? 0.8 : 1);
			c.globalAlpha = clamp(0.35 + (5 - m) * 0.17, 0.3, 1) * (p[2] < 0.08 ? p[2] / 0.08 : 1);
			c.beginPath(); c.arc(p[0], p[1], rr, 0, 7); c.fill();
		}
		c.globalAlpha = 1;
		// the meteors: those that ended leave a faint trail among the stars; the running ones flash along their paths
		const life = o.exporting ? 1 : null;
		let gemShown = 0;
		const draw = (i, alpha, head, width, col) => {
			loc(B[i], p); const bu = p[2], bx = p[0], by = p[1];
			loc(E2[i], q); const eu = q[2], ex = q[0], ey = q[1];
			SX0[i] = bx; SY0[i] = by; SX1[i] = ex; SY1[i] = ey; VIS[i] = bu > 0 && eu > 0 ? 1 : 0;
			if (bu < 0 && eu < 0) return;
			// the arc between the two ends: a great circle, sampled
			const n = 8, a = B[i], b = E2[i], hx = head === undefined ? 1 : head;
			c.strokeStyle = col; c.lineWidth = width; c.globalAlpha = alpha;
			c.beginPath();
			let on = false;
			for (let j = 0; j <= n; j++) {
				const t = j / n * hx, v = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], l = Math.hypot(v[0], v[1], v[2]);
				v[0] /= l; v[1] /= l; v[2] /= l; loc(v, p);
				if (p[2] < 0) { on = false; continue; }
				on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true;
			}
			c.stroke();
			return p;
		};
		VIS.fill(0);
		const trace = (pts, alpha) => {
			c.globalAlpha = alpha; c.beginPath(); let on = false;
			for (const v of pts) { loc(v, p); if (p[2] < 0) { on = false; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; }
			c.stroke();
		};
		c.strokeStyle = C.red; c.lineWidth = 0.8 * s;
		for (let i = 0; i < N; i++) {
			if (!BACK[i]) continue;
			if (o.all) { trace(BACK[i], C.dark ? 0.09 : 0.07); continue; }
			if (M[i][0] > o.T) break;
			const age = (o.T - M[i][0]) / lifeOf(i);
			trace(BACK[i], age < 1.5 ? 0.34 * (1 - age / 1.5) + 0.05 : 0.05);
		}
		c.globalAlpha = 1;
		const trailG = o.all ? (C.dark ? 0.62 : 0.55) : (C.dark ? 0.5 : 0.45), trailO = o.all ? (C.dark ? 0.32 : 0.28) : (C.dark ? 0.26 : 0.22);
		const running = [];
		for (let pass = 0; pass < 2; pass++) {                // grey first, red on top
			for (let i = 0; i < N; i++) {
				const g = isGem(i);
				if ((pass === 0) === g) continue;
				if (!g && !o.others) continue;
				if (!o.all && M[i][0] > o.T) break;
				const lf = lifeOf(i), age = o.all ? Infinity : (o.T - M[i][0]) / lf;
				if (g) gemShown++;
				if (age < 1) { running.push([i, age]); draw(i, (g ? trailG : trailO) * 0.4, 1, 1 * s, g ? C.red : OTHER); continue; }
				draw(i, g ? trailG : trailO, 1, (g ? 1.25 : 0.9) * s, g ? C.red : OTHER);
			}
		}
		for (const [i, age] of running) {
			const g = isGem(i), headAt = clamp(age / 0.45), fade = age < 0.45 ? 1 : 1 - (age - 0.45) / 0.55;
			const tip = draw(i, clamp(fade), headAt, (g ? 2.4 : 1.8) * s, g ? C.red : STAR);
			if (tip && tip[2] > 0 && age < 0.5) {
				const big = M[i][10] < -3;
				c.globalAlpha = 0.9 * fade; c.fillStyle = g ? C.red : STAR;
				c.beginPath(); c.arc(tip[0], tip[1], (big ? 3.2 : 2) * s, 0, 7); c.fill();
				if (big) {                                     // a fireball: a soft glow, never a flash
					const gr = c.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 16 * s);
					gr.addColorStop(0, g ? C.red : STAR); gr.addColorStop(1, "rgba(0,0,0,0)");
					c.globalAlpha = 0.28 * fade; c.fillStyle = gr; c.beginPath(); c.arc(tip[0], tip[1], 16 * s, 0, 7); c.fill();
				}
			}
		}
		c.globalAlpha = 1;
		// the picked meteor, in ink over everything
		if (o.shown >= 0) draw(o.shown, 1, 1, 3 * s, C.ink);
		// names
		const fs = Math.max(11.5, (R < 220 ? 11.5 : 13) * s);
		c.font = `400 ${fs}px ${C.sans}`; c.textBaseline = "middle";
		const nameAt = (v, t, dx, col = C.ink2, al = "left", dy = 0) => { loc(v, p); if (p[2] < 0.05) return; c.textAlign = al; c.strokeStyle = SKY; c.lineWidth = 3.5 * s; c.strokeText(t, p[0] + dx, p[1] + dy); c.fillStyle = col; c.fillText(t, p[0] + dx, p[1] + dy); };
		nameAt(NAMED.Castor, "Castor", 6 * s, C.ink2, "left", -11 * s);
		nameAt(NAMED.Pollux, "Pollux", -7 * s, C.ink2, "right");
		if (R > 150) { nameAt(NAMED.Betelgeuse, "Orion", 10 * s, C.ink3); nameAt(NAMED.Dubhe, "Plough", 8 * s, C.ink3); }
		// the radiant: once enough red streaks point back to it
		if (gemShown >= 40 || o.all) {
			loc(RADIANT, p);
			if (p[2] > 0.05) {
				const z = Math.acos(clamp(p[2], -1, 1)), rr = R / (2 * Math.cos(z / 2) ** 2) * 3.6 * DEG;
				c.strokeStyle = C.red; c.lineWidth = 2 * s; c.globalAlpha = o.all ? 1 : clamp((gemShown - 40) / 60);
				c.beginPath(); c.arc(p[0], p[1], Math.max(9 * s, rr), 0, 7); c.stroke();
				if (!o.exporting || o.labelRadiant) {
					// beside the ring, on the side away from Pollux
					const px0 = p[0], py0 = p[1]; loc(NAMED.Pollux, q); const away = px0 >= q[0] ? 1 : -1; p[0] = px0; p[1] = py0;
					const ring = Math.max(9 * s, rr), lx = px0 + away * (ring + 8 * s), ty = py0 + ring * 0.6 + 8 * s;
					c.textAlign = away > 0 ? "left" : "right"; c.lineJoin = "round"; c.strokeStyle = SKY; c.lineWidth = 4 * s; c.globalAlpha = 1;
					c.font = `600 ${fs}px ${C.sans}`; c.strokeText("Gemini", lx, ty); c.fillStyle = C.red; c.fillText("Gemini", lx, ty);
					c.font = `400 ${fs}px ${C.sans}`; c.strokeText("the Geminids’ radiant", lx, ty + fs * 1.2); c.fillText("the Geminids’ radiant", lx, ty + fs * 1.2);
				}
				c.globalAlpha = 1;
			}
		}
		c.restore();
		// the compass, outside the rim
		c.font = `400 ${fs}px ${C.mono}`; c.fillStyle = C.ink3; c.textAlign = "center"; c.textBaseline = "middle";
		const off = R + 0 * s;
		[["N", 0, -1], ["E", -1, 0], ["S", 0, 1], ["W", 1, 0]].forEach(([t, dx, dy]) => {
			const x = cx + dx * (off - 11 * s), y = cy + dy * (off - 11 * s);
			c.fillText(t, x, y);
		});
		c.restore();
		return gemShown;
	}

	// ---------- the controls, drawn under the title (wide) or under the sky (narrow) ----------
	function controls(c, k) {
		hits = [];
		const { x, y, w } = k;
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		const [g, o] = counts();
		// the clock
		c.fillStyle = C.ink; c.font = `600 30px ${C.sans}`;
		const clock = all ? "The whole night" : zoneT(T);
		c.fillText(clock, x, y + 26);
		const cw = c.measureText(clock).width;
		c.font = `400 14px ${C.sans}`; c.fillStyle = C.ink2;
		c.fillText(all ? "11 to 12 Dec 2026" : dayOf(T) + " 2026", x + cw + 10, y + 26);
		// the counts; "others" switches the grey ones
		let cy = y + 56;
		c.font = `400 16px ${C.sans}`;
		const chip = (col, label, n, kind, on = true) => {
			const t = `${fmt(n)} ${label}`, tw = c.measureText(t).width;
			c.globalAlpha = on ? 1 : 0.4;
			c.fillStyle = col; c.beginPath(); c.arc(cx0 + 6, cy - 5, 5, 0, 7); c.fill();
			c.fillStyle = C.ink; c.fillText(t, cx0 + 18, cy);
			if (kind) { c.strokeStyle = C.ink3; c.lineWidth = 1; c.beginPath(); c.moveTo(cx0 + 18, cy + 4); c.lineTo(cx0 + 18 + tw, cy + 4); c.stroke(); hits.push({ x: cx0 - 4, y: cy - 20, w: tw + 26, h: 30, kind }); }
			c.globalAlpha = 1;
			cx0 += tw + 34;
		};
		let cx0 = x;
		chip(C.red, g === 1 ? "Geminid" : "Geminids", g, null);
		chip(OTHER, others ? (o === 1 ? "other meteor" : "other meteors") : "others hidden", o, "others", others);
		// the night: play, and a track to scrub
		cy += 22;
		const bh = 30, bx = x, tx = x + bh + 12, tw = w - bh - 12;
		c.strokeStyle = C.ink; c.lineWidth = 1.3; c.strokeRect(bx + 0.5, cy + 0.5, bh, bh);
		c.fillStyle = C.ink;
		if (playing) { c.fillRect(bx + 10, cy + 9, 4, 13); c.fillRect(bx + 17, cy + 9, 4, 13); }
		else { c.beginPath(); c.moveTo(bx + 11, cy + 8); c.lineTo(bx + 22, cy + 15.5); c.lineTo(bx + 11, cy + 23); c.closePath(); c.fill(); }
		hits.push({ x: bx, y: cy, w: bh, h: bh, kind: "play" });
		const ty = cy + 15, frac = t => (t - T_START) / (T_END - T_START);
		c.strokeStyle = C.rule; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + tw, ty); c.stroke();
		// the night's meteors as ticks along the track, red above, grey below
		for (let i = 0; i < N; i++) {
			const px = tx + frac(M[i][0]) * tw, gm = isGem(i);
			if (!gm && !others) continue;
			c.strokeStyle = gm ? C.red : OTHER; c.globalAlpha = 0.35; c.lineWidth = 1;
			c.beginPath(); c.moveTo(px, gm ? ty - 3 : ty + 3); c.lineTo(px, gm ? ty - 10 : ty + 10); c.stroke();
		}
		c.globalAlpha = 1;
		const hx = tx + frac(all ? T_END : T) * tw;
		c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.lineTo(hx, ty); c.stroke();
		c.fillStyle = C.ink; c.beginPath(); c.arc(hx, ty, 6, 0, 7); c.fill();
		c.font = `400 11.5px ${C.mono}`; c.fillStyle = C.ink3; c.textAlign = "center";
		const o0 = ZONE[place][1] * 3600;
		for (let hh = Math.ceil((T_START + o0) / 10800) * 10800; hh <= T_END + o0; hh += 10800) {
			const px = tx + frac(hh - o0) * tw; if (px < tx + 12 || px > tx + tw - 12) continue;
			c.fillText(String((hh / 3600) % 24).padStart(2, "0") + ":00", px, ty + 25);
		}
		hits.push({ x: tx - 8, y: cy - 6, w: tw + 16, h: bh + 18, kind: "track", tx, tw });
		// the place
		cy += bh + 32;
		c.textAlign = "left"; c.font = `400 14px ${C.sans}`;
		let px = x;
		for (const k2 of ORDER) {
			const t = PLACE_LABEL[k2], tw2 = c.measureText(t).width + 20, on = k2 === place;
			if (on) { c.fillStyle = C.ink; c.fillRect(px, cy, tw2, 28); c.fillStyle = C.paper; }
			else { c.strokeStyle = C.rule; c.lineWidth = 1; c.strokeRect(px + 0.5, cy + 0.5, tw2 - 1, 27); c.fillStyle = C.ink2; }
			c.fillText(t, px + 10, cy + 19);
			hits.push({ x: px, y: cy, w: tw2, h: 28, kind: "place", val: k2 });
			px += tw2 + 6;
		}
		c.restore();
		return cy + 28;
	}

	// the reading: an ink chip by the picked streak, kept on the screen
	function chip(c, i) {
		const r = say(i); if (!r) return;
		const words = r[1].split(" "), maxW = Math.min(280, W - 24);
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		c.font = `400 13.5px ${C.sans}`;
		const lines = [];
		for (const wd of words) { const t = lines.length ? lines[lines.length - 1] + " " + wd : wd; if (lines.length && c.measureText(t).width <= maxW - 20) lines[lines.length - 1] = t; else lines.push(wd); }
		const bw = Math.min(maxW, Math.max(...lines.map(l => c.measureText(l).width)) + 20), bh = 34 + lines.length * 18;
		let bx = SX1[i] + 14, by = SY1[i] + 12;
		if (bx + bw > W - 8) bx = SX1[i] - 14 - bw;
		if (by + bh > H - 8) by = SY1[i] - 12 - bh;
		bx = clamp(bx, 8, W - bw - 8); by = clamp(by, 8, Math.min(H, L.cy + L.R) - bh - 4);       // over the sky, never over the controls
		c.fillStyle = C.ink; c.fillRect(bx, by, bw, bh);
		c.fillStyle = C.paper; c.font = `600 16px ${C.sans}`; c.fillText(r[0], bx + 10, by + 23);
		c.font = `400 13.5px ${C.sans}`; lines.forEach((l, j) => c.fillText(l, bx + 10, by + 43 + j * 18));
		c.restore();
	}

	// ---------- the page ----------
	function paint() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2), r = stage.getBoundingClientRect();
		if (!r.width || !r.height) return;
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		palette();
		ctx.clearRect(0, 0, W, H);
		L = layout(W, H, CD.headBox(stage));
		scene(ctx, L.cx, L.cy, L.R, { sky, T, all, others, shown: sel.shown, s: 1 });
		controls(ctx, L.ctl);
		if (sel.shown >= 0) chip(ctx, sel.shown);
	}
	function frame(now) {
		raf = 0;
		if (!t0) { t0 = now; playFrom = now; }
		if (playing) {
			const e = (now - playFrom - LEAD) / PLAY;
			T = T_START + (T_END - T_START) * clamp(e); sky = skyTo = T;
			if (e >= 1) { playing = false; all = true; skyTo = SKY_ALL; }
		}
		if (!playing && Math.abs(sky - skyTo) > 20) sky += (skyTo - sky) * 0.08; else if (!playing) sky = skyTo;
		paint();
		if (playing || sky !== skyTo) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

	// ---------- the reader's hands ----------
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	const hitAt = (px, py) => hits.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
	function meteorAt(px, py, reach) {
		if (!L || Math.hypot(px - L.cx, py - L.cy) > L.R + reach) return -1;
		let best = -1, bd = reach;
		for (let i = 0; i < N; i++) {
			if (!VIS[i]) continue;
			if (!others && !isGem(i)) continue;
			const x0 = SX0[i], y0 = SY0[i], dx = SX1[i] - x0, dy = SY1[i] - y0, l2 = dx * dx + dy * dy || 1;
			const t = clamp(((px - x0) * dx + (py - y0) * dy) / l2);
			const d = Math.hypot(px - x0 - dx * t, py - y0 - dy * t) - (isGem(i) ? 1 : 0);
			if (d < bd) { bd = d; best = i; }
		}
		return best;
	}
	function scrubTo(b, px) {
		const f = clamp((px - b.tx) / b.tw);
		playing = false; sel.pin(-1);
		if (f >= 0.995) { all = true; T = T_END; skyTo = SKY_ALL; }
		else { all = false; T = T_START + f * (T_END - T_START); sky = skyTo = T; }
		schedule();
	}
	function changePlace(k) {
		sel.pin(-1); setPlace(k); setUrl();
		if (playing || !all) { T = T_START; sky = skyTo = T; if (playing) playFrom = performance.now() - LEAD; } else { T = T_END; skyTo = sky = SKY_ALL; }
		CD.announce(SENTENCE()); schedule();
	}
	let down = null;
	cv.style.touchAction = "pan-y";
	cv.addEventListener("pointerdown", e => {
		const [px, py] = pos(e), b = hitAt(px, py);
		down = { id: e.pointerId, px, py, b, moved: false, touch: e.pointerType !== "mouse" };
		if (b && b.kind === "track") { try { cv.setPointerCapture(e.pointerId); } catch (err) {} scrubTo(b, px); }
	});
	cv.addEventListener("pointermove", e => {
		const [px, py] = pos(e);
		if (down && e.pointerId === down.id) {
			if (Math.hypot(px - down.px, py - down.py) > 6) down.moved = true;
			if (down.b && down.b.kind === "track") scrubTo(down.b, px);
			return;
		}
		if (e.pointerType === "mouse") {
			const b = hitAt(px, py);
			if (b) { cv.style.cursor = "pointer"; sel.leave(); return; }
			const i = meteorAt(px, py, 6);
			cv.style.cursor = i >= 0 ? "pointer" : "default";
			if (i >= 0) sel.show(i); else sel.leave();
		}
	});
	const up = e => {
		const d = down; down = null;
		if (!d || e.type === "pointercancel") return;
		if (d.b) {
			if (d.moved && d.b.kind !== "track") return;
			if (d.b.kind === "play") playing ? pause() : play();
			else if (d.b.kind === "others") { others = !others; if (sel.shown >= 0 && !isGem(sel.shown) && !others) sel.pin(-1); schedule(); }
			else if (d.b.kind === "place") { if (d.b.val !== place) changePlace(d.b.val); }
			return;
		}
		if (d.moved) return;
		let i = meteorAt(d.px, d.py, d.touch ? 18 : 7);
		if (i < 0 && (playing || !all) && L && Math.hypot(d.px - L.cx, d.py - L.cy) < L.R) { finish(); sky = skyTo; paint(); i = meteorAt(d.px, d.py, d.touch ? 18 : 7); }
		if (i >= 0 && playing) pause();
		sel.pin(i === sel.pinned ? -1 : i);
		schedule();
	};
	cv.addEventListener("pointerup", up);
	cv.addEventListener("pointercancel", up);
	cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !down) sel.leave(); });
	cv.addEventListener("keydown", e => {
		const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (dir) {
			e.preventDefault(); if (playing || (!all && !(M[0][0] <= T))) finish();
			const ok = i => i >= 0 && i < N && (all || M[i][0] <= T) && (others || isGem(i));
			let i = sel.shown < 0 ? (dir > 0 ? -1 : N) : sel.shown;
			do { i += dir; } while (i >= 0 && i < N && !ok(i));
			sel.pin(ok(i) ? i : -1); schedule();
		}
		else if (e.key === "Escape" || e.key === "Home") { e.preventDefault(); finish(); sel.pin(-1); schedule(); }
		else if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); playing ? pause() : play(); }
		else if (e.key === "p" || e.key === "P") changePlace(ORDER[(ORDER.indexOf(place) + 1) % ORDER.length]);
		else if (e.key === "o" || e.key === "O") { others = !others; schedule(); }
	});

	new ResizeObserver(schedule).observe(stage); if (headEl) new ResizeObserver(schedule).observe(headEl);
	const fonts = Promise.all([document.fonts.load(`600 44px ${C.sans}`), document.fonts.load(`400 15px ${C.sans}`), document.fonts.load(`400 12px ${C.mono}`)]).catch(() => {});
	document.fonts.ready.then(schedule); fonts.then(schedule);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);
	document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });

	// ---------- the shared image: the whole night over central England, under the sky of 04:00 UTC ----------
	function exportDraw(c, x, y, w, h, u) {
		palette();
		const keep = place; if (place !== "england") setPlace("england");
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		const wrap = (t, maxW) => { const out = []; for (const wd of t.split(" ")) { const s = out.length ? out[out.length - 1] + " " + wd : wd; if (out.length && c.measureText(s).width <= maxW) out[out.length - 1] = s; else out.push(wd); } return out; };
		const key = (kx, ky, k) => {
			const fs = 22 * k;
			c.font = `400 ${fs}px ${C.sans}`;
			[[C.red, `${fmt(P.gem)} Geminids`], [OTHER, `${fmt(P.other)} other meteors`]].forEach(([col, t], j) => {
				const yy = ky + j * fs * 1.5;
				c.strokeStyle = col; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(kx, yy - fs * 0.32); c.lineTo(kx + 26 * k, yy - fs * 0.32); c.stroke();
				c.fillStyle = j ? C.ink2 : C.red; c.fillText(t, kx + 38 * k, yy);
			});
		};
		const o = { sky: SKY_ALL, T: T_END, all: true, others: true, shown: -1, exporting: true, labelRadiant: true };
		if (w / h > 1.3) {
			const tw = w * 0.42;
			c.font = `600 ${112 * u}px ${C.sans}`; c.fillStyle = C.ink; c.fillText(`${fmt(P.gem)} of ${fmt(P.n)}`, x, y + 104 * u);
			c.font = `400 ${40 * u}px ${C.sans}`;
			let ty = y + 104 * u + 62 * u;
			for (const l of wrap("meteors over central England, 11–12 Dec 2026, came from one patch of sky, in Gemini.", tw)) { c.fillText(l, x, ty); ty += 50 * u; }
			key(x, ty + 30 * u, u * 1.25);
			c.font = `400 ${20 * u}px ${C.mono}`; c.fillStyle = C.ink2;
			c.fillText("THE GEMINIDS PEAK ON THE NIGHT OF 13–14 DEC", x, y + h - 6 * u);
			const R = Math.min((w - tw - 30 * u) / 2, h / 2 - 4 * u);
			scene(c, x + tw + 20 * u + (w - tw - 20 * u) / 2, y + h / 2, R, Object.assign(o, { s: u * 1.5 }));
		} else {
			c.font = `600 ${58 * u}px ${C.sans}`; c.fillStyle = C.ink;
			let ty = y + 56 * u;
			for (const l of wrap(`${fmt(P.gem)} of ${fmt(P.n)} meteors over central England, 11–12 Dec 2026, came from one patch of sky, in Gemini.`, w)) { c.fillText(l, x, ty); ty += 66 * u; }
			c.font = `400 ${21 * u}px ${C.mono}`; c.fillStyle = C.ink2;
			c.fillText("THE GEMINIDS PEAK ON THE NIGHT OF 13–14 DECEMBER", x, ty - 10 * u);
			const kh = 2 * 22 * 1.15 * u * 1.5;
			key(x, y + h - kh + 26 * u, u * 1.15);
			const top = ty + 14 * u, R = Math.min(w / 2, (y + h - kh - 18 * u - top) / 2);
			scene(c, x + w / 2, top + R, R, Object.assign(o, { s: u * 1.5 }));
		}
		c.restore();
		if (keep !== place) setPlace(keep);
		schedule();
	}
	CD.exporter = { readout, ready: () => fonts, draw: exportDraw };

	// ---------- the link's view, or else the night plays ----------
	const q = new URLSearchParams(location.search);
	if (ORDER.includes(q.get("p")) && q.get("p") !== "england") setPlace(q.get("p"));
	if (!playing) { T = T_END; all = true; sky = skyTo = SKY_ALL; }
	const mi = q.get("m");
	if (mi !== null && +mi >= 0 && +mi < N) { playing = false; all = true; T = T_END; sky = skyTo = SKY_ALL; sel.pin(+mi); }
	if (playing) { T = T_START; sky = skyTo = T_START; }
	CD.announce(spoken());
	schedule();
})();
