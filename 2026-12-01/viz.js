// casualdata daily, 1 December 2026 (an experiment night): the hurricane season played in two seas.
// Each sea runs from 15 May to 30 November, left to right. A storm sits at the date of its strongest
// wind; up and down mean nothing (storms are only packed so they do not touch). A storm is a spiral
// whose radius is its wind at that six-hourly fix, on one scale for both seas and every year, and it
// turns with its wind. The date plays; the reader can drag it, tap a storm, or play another season.
(() => {
	const D = window.CD_DATA, C = CD.colors;
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head");
	// the day's own palette, in the reader's theme: by night a dark sea and pale storms, by day a pale sea and ink
	// storms (the owner, 7 Dec: experiments follow day and night too), one red in each
	let BG, SEA, PALE, DIM, RED, LINE;
	const palette = () => C.dark
		? (BG = "#08121C", SEA = "#0E1F30", PALE = "#DDE7EF", DIM = "#8FA3B5", RED = "#FF5A3D", LINE = "#2A4057")
		: (BG = "#FFFFFF", SEA = "#E8EEF3", PALE = "#14222E", DIM = "#566878", RED = "#E8341C", LINE = "#BCC9D5");
	palette();
	const SENTENCE = "One hurricane in the Atlantic in the 2026 season. The last season with so few was 1925.";
	const DAYS = 200, HOURS = DAYS * 24;                 // 15 May 00:00 to 1 December 00:00 UTC
	const PLAY = 18000, HOLD = 700;                      // the season in 18 seconds, after a short rest
	const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const FIRST = 1851, LAST = D.year;

	// ---------- a season ----------
	const rnd = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
	const seasons = {};
	function makeSeason(year, list) {
		const t0 = Date.UTC(year, 4, 15);
		const storms = list.map((o, i) => {
			const start = (Date.parse(o.start) - t0) / 36e5, n = o.wind.length;
			const hi = [], cum = [0];
			o.wind.forEach((w, j) => { hi.push(Math.max(w, j ? hi[j - 1] : 0)); if (j) cum.push(cum[j - 1] + (w + o.wind[j - 1]) * 3); });
			const peakSix = hi[n - 1], pj = o.wind.indexOf(peakSix);
			const hFrom = o.hurricane ? o.status.findIndex((s, j) => s === "HU" && o.wind[j] >= 64) : -1;
			const r = rnd(year * 97 + i * 7919 + 13);
			const parts = [];
			for (let k = 0; k < 420; k++) parts.push({ arm: k % 2, u: Math.pow(r(), 0.75), j: r() - 0.5, jr: r() - 0.5, z: 0.9 + r() * 0.9 });
			return { ...o, i, startH: start, endH: start + (n - 1) * 6, peakH: Math.min(Math.max(start + pj * 6, 0), HOURS), peakSix, hi, cum,
				hFromH: hFrom < 0 ? (o.hurricane ? start : Infinity) : start + hFrom * 6, parts, rest: r() * 6.283,
				key: o.name.toLowerCase().replace(/[^a-z0-9]/g, "") };
		});
		const count = {};
		for (const s of storms) count[s.key + s.sea] = (count[s.key + s.sea] || 0) + 1;
		for (const s of storms) if (count[s.key + s.sea] > 1 || !s.key || s.key === "unnamed") s.key = "n" + s.i;
		return { year, t0, storms, seas: { pacific: storms.filter(s => s.sea === "pacific"), atlantic: storms.filter(s => s.sea === "atlantic") } };
	}
	seasons[D.year] = makeSeason(D.year, D.storms.map(o => ({ ...o, status: o.status.split(" ") })));
	const CODE = { h: "HU", t: "TS", d: "LO" };
	function fromArchive(year) {
		const list = window.CD_ARCHIVE.filter(r => r[1] === year).map(r => {
			const wind = [...r[4]].map(c => Math.max((c.charCodeAt(0) - 48) * 5, 0));       // a fix with no wind on record draws as nothing
			let y = year, start = Date.UTC(y, +r[3].slice(0, 2) - 1, +r[3].slice(2, 4), +r[3].slice(4, 6));
			return { sea: r[0] ? "pacific" : "atlantic", name: r[2], start: new Date(start).toISOString(), wind, status: [...r[5]].map(c => CODE[c]),
				peak: r[8], hurricane: !!r[6], named: !!r[7] };
		});
		return makeSeason(year, list);
	}
	let archive = null;
	const loadArchive = () => archive || (archive = new Promise((res, rej) => {
		const el = document.createElement("script"); el.src = "archive.js"; el.onload = res; el.onerror = rej; document.head.append(el);
	}));

	// ---------- state ----------
	// the link holds the season, the day and the storm; the kit keeps only its last call, so they go together
	const link = {};
	const setState = v => { Object.assign(link, v); CD.state.set(link); };
	let season = seasons[D.year];
	let t = null;                 // hours since 15 May, or null: the season is over and every storm rests at its strongest
	let playing = false, playFrom = 0, playAt = 0, mix = 1, mixAt = 0;
	let sel = -1, hover = -1;
	let W = 0, H = 0, G = null, raf = 0;

	const dateOf = h => new Date(season.t0 + h * 36e5);
	const dayText = h => { const d = dateOf(h == null ? HOURS - 24 : h); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
	const dayIso = h => dateOf(h).toISOString().slice(0, 10);
	const mph = kt => Math.round(kt * 1.15078 / 5) * 5;
	const hurricanes = (sea, h) => season.seas[sea].filter(s => s.hurricane && (h == null || h >= s.hFromH)).length;
	const isRed = st => season.year === D.year && st.sea === "atlantic" && st.hurricane;
	const hasRecords = sea => sea === "atlantic" || season.year >= D.pacific.from;

	// what a storm is at hour h: its wind, the strongest so far, how far it has turned, its class
	function at(s, h) {
		if (h == null) return { w: s.peakSix, hi: s.peakSix, ph: s.rest, cls: s.hurricane ? "h" : s.named ? "t" : "d", live: true };
		if (h < s.startH) return null;
		if (h > s.endH) return { w: s.peakSix, hi: s.peakSix, ph: s.rest, cls: s.hurricane ? "h" : s.named ? "t" : "d", live: false, fade: Math.min((h - s.endH) / 48, 1) };
		const f = (h - s.startH) / 6, j = Math.min(Math.floor(f), s.wind.length - 2), a = f - j;
		if (s.wind.length < 2) return { w: s.wind[0], hi: s.wind[0], ph: 0, cls: "d", live: true };
		const w = s.wind[j] + (s.wind[j + 1] - s.wind[j]) * a, st = s.status[a < 0.5 ? j : j + 1];
		const cls = st === "HU" && w >= 64 ? "h" : (st === "TS" || st === "SS" || st === "HU") && w >= 34 ? "t" : "d";
		return { w, hi: Math.max(s.hi[j], w), ph: (s.cum[j] + (s.wind[j] + w) / 2 * a * 6) * 0.00026, cls, live: true };
	}

	// ---------- layout: one function for the page, the shared images and the home picture ----------
	const packs = {};
	function pack(list, pw, ph, k, s, labels) {
		const placed = [];
		const hit = (a, b) => {
			const g = 3 * s;
			if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + g) return true;
			const rc = (c, q) => q.lw && Math.abs(c.x - q.x) < q.lw / 2 + c.r + g && c.y + c.r + g > q.y + q.r && c.y - c.r - g < q.y + q.r + q.lh;
			if (rc(a, b) || rc(b, a)) return true;
			return a.lw && b.lw && Math.abs(a.x - b.x) < (a.lw + b.lw) / 2 + g && Math.abs(a.y + a.r - b.y - b.r) < Math.max(a.lh, b.lh);
		};
		for (const st of [...list].sort((a, b) => b.peakSix - a.peakSix || a.i - b.i)) {
			const r = Math.max(st.peakSix * k, 2.5 * s);
			const lw = st.hurricane && (labels || isRed(st)) ? st.name.length * 7.2 * s + 6 * s : 0, lh = lw ? 15 * s : 0;
			const half = Math.max(r, lw / 2);
			const x = Math.min(Math.max(st.peakH / HOURS * pw, half + 2 * s), pw - half - 2 * s);
			let ok = null;
			const room = ph / 2;
			for (let d = 0; d <= room && !ok; d += 2.5 * s) for (const sg of st.i % 2 ? [1, -1] : [-1, 1]) {
				const y = ph / 2 + sg * d - lh / 2;
				if (y - r < 1 || y + r + lh > ph - 1) continue;
				const c = { x, y, r, lw, lh };
				if (!placed.some(p => hit(c, p))) { ok = c; break; }
				if (!d) break;
			}
			if (!ok) return null;
			ok.s = st; placed.push(ok);
		}
		return placed;
	}
	function fit(pw, ph, s, labels) {
		const id = [season.year, Math.round(pw), Math.round(ph), s.toFixed(3), labels].join("|");
		if (packs[id]) return packs[id];
		// one scale for every season: another year starts from 2026's scale and only shrinks if its storms do not fit
		let k = Math.min(pw, ph) / 155 / 2.3, out = null;
		if (season.year !== D.year) { const keep = season; season = seasons[D.year]; k = fit(pw, ph, s, labels).k; season = keep; }
		for (let n = 0; n < 60 && !out; n++, k *= 0.95) {
			const p = pack(season.seas.pacific, pw, ph, k, s, labels), a = p && pack(season.seas.atlantic, pw, ph, k, s, labels);
			if (p && a) out = { k, pacific: p, atlantic: a };
		}
		return packs[id] = out || { k: 0.01, pacific: [], atlantic: [] };
	}
	function wrap(c, text, max) {
		const out = [];
		for (const word of text.split(" ")) {
			const tt = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && c.measureText(tt).width <= max) out[out.length - 1] = tt; else out.push(word);
		}
		return out;
	}
	function layout(c, x, y, w, h, s, exporting, hb) {
		const pad = 12 * s, wide = w > h * 1.15, g = { s, wide, exporting };
		let top = y + pad;
		if (exporting) {
			g.fs = (wide ? 50 : 56) * s / 1.6;
			c.font = `600 ${g.fs}px ${C.sans}`;
			g.lines = wrap(c, SENTENCE, w - 2 * pad - 8 * s);
			g.band = { x: x + pad + 4 * s, y: top + 4 * s, w: w - 2 * pad, h: g.lines.length * g.fs * 1.12 + 14 * s };
		} else if (hb) {
			const bx = x + hb.x + hb.w + 40 * s;
			g.band = { x: bx, y: top, w: x + w - pad - bx, h: Math.max(hb.y + hb.h + 10 * s - pad, 56 * s), big: true };
		} else g.band = { x: x + pad, y: top, w: w - 2 * pad, h: 44 * s };
		const gap = 8 * s;
		const seas = stripH => {
			const sy = g.band.y + g.band.h + gap, sb = y + h - pad - stripH - gap;
			const sw = wide ? (w - 2 * pad - gap) / 2 : w - 2 * pad, sh = wide ? sb - sy : (sb - sy - gap) / 2;
			const mk = (sea, sx, yy) => ({ sea, x: sx, y: yy, w: sw, h: sh, px: sx + 8 * s, py: yy + (sw < 300 * s ? 52 : 36) * s, pw: sw - 16 * s, ph: sh - (sw < 300 * s ? 52 : 36) * s - 20 * s });
			g.seas = [mk("pacific", x + pad, sy), wide ? mk("atlantic", x + pad + sw + gap, sy) : mk("atlantic", x + pad, sy + sh + gap)];
			// a stacked shared image names only the red storm: thirteen names under the Pacific's storms cost them a third of their size
			return fit(g.seas[0].pw, g.seas[0].ph, s, g.seas[0].pw >= 500 * s && !(exporting && !wide));
		};
		// the bottom row: the Atlantic's hurricanes per season, then the size key (on a wide page the key sits
		// in the band beside the title instead). The row is as tall as the key's largest ring needs.
		let stripH = 62 * s, f = seas(stripH);
		const keyInBand = !!g.band.big && g.band.w > 560 * s && g.band.h > 2 * 137 * f.k + 70 * s;
		if (!keyInBand && 2 * 137 * f.k + 8 * s > stripH) { stripH = Math.min(2 * 137 * f.k + 8 * s, h * 0.2); f = seas(stripH); }
		g.k = f.k; g.seas[0].at = f.pacific; g.seas[1].at = f.atlantic;
		const keyW = Math.min(2 * 137 * g.k + 10 * s + 104 * s, (w - 2 * pad) * 0.5);
		if (keyInBand) {
			g.key = { x: x + w - pad - keyW, y: g.band.y + 8 * s, w: keyW, h: 2 * 137 * g.k + 8 * s };
			g.strip = { x: x + pad, y: y + h - pad - stripH, w: w - 2 * pad, h: stripH };
		} else {
			g.key = { x: x + w - pad - keyW, y: y + h - pad - stripH, w: keyW, h: stripH };
			g.strip = { x: x + pad, y: y + h - pad - stripH, w: w - 2 * pad - keyW - 14 * s, h: stripH };
		}
		return g;
	}

	// ---------- drawing ----------
	function spiral(c, cx, cy, R, st, a, s, red, alpha) {
		const n = Math.max(10, Math.min(st.parts.length, Math.round(R / s * 5.5)));
		const cls = a.cls, eye = cls === "h" ? 0.2 : 0.06;
		c.fillStyle = red ? RED : PALE;
		c.globalAlpha = alpha * (cls === "h" ? 0.95 : cls === "t" ? 0.62 : 0.3);
		for (let i = 0; i < n; i++) {
			const p = st.parts[i], rr = R * (eye + (1 - eye) * p.u) + p.jr * R * 0.1;
			const th = p.arm * Math.PI - a.ph + p.u * 4.6 + p.j * (0.9 - 0.6 * p.u);
			const z = p.z * s * (cls === "d" ? 1 : 1.25);
			c.fillRect(cx + Math.cos(th) * rr - z / 2, cy + Math.sin(th) * rr - z / 2, z, z);
		}
		c.globalAlpha = 1;
	}
	function ring(c, cx, cy, r, color, alpha, lw) {
		c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = lw;
		c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.stroke(); c.globalAlpha = 1;
	}
	function draw(c, x, y, w, h, s, exporting, hb) {
		const g = layout(c, x, y, w, h, s, exporting, hb);
		const tt = exporting ? null : t, m = exporting ? 1 : mix, pick = exporting ? -1 : sel >= 0 ? sel : hover;
		const mono = px => `400 ${px * s}px ${C.mono}`;
		palette();
		c.save();
		c.fillStyle = BG; c.fillRect(x, y, w, h);
		c.textBaseline = "alphabetic"; c.textAlign = "left";

		// the band: the sentence in a shared image; on the page the date, play and the season
		const b = g.band;
		if (exporting) {
			c.font = `600 ${g.fs}px ${C.sans}`; c.fillStyle = PALE;
			g.lines.forEach((l, i) => c.fillText(l, b.x, b.y + g.fs * 0.86 + i * g.fs * 1.12));
		} else {
			// beside a wide title the band is narrow: the date on one row, the season under it
			const big = b.big && b.w > 560 * s, two = !!b.big && !big, fs = (big ? 40 : two ? 24 : 19) * s, R = (big ? 24 : two ? 20 : 17) * s;
			const cyb = big ? b.y + b.h - R - 6 * s : two ? b.y + b.h / 2 - 18 * s : b.y + b.h / 2;
			const cys = two ? cyb + 44 * s : cyb;
			const cxb = b.x + R + 1;
			c.strokeStyle = PALE; c.lineWidth = 1.4 * s; c.beginPath(); c.arc(cxb, cyb, R, 0, 6.2832); c.stroke();
			c.fillStyle = PALE;
			if (playing) { c.fillRect(cxb - R * 0.32, cyb - R * 0.38, R * 0.22, R * 0.76); c.fillRect(cxb + R * 0.1, cyb - R * 0.38, R * 0.22, R * 0.76); }
			else { c.beginPath(); c.moveTo(cxb - R * 0.26, cyb - R * 0.42); c.lineTo(cxb + R * 0.46, cyb); c.lineTo(cxb - R * 0.26, cyb + R * 0.42); c.closePath(); c.fill(); }
			g.play = { x: cxb - R - 6 * s, y: cyb - R - 6 * s, w: 2 * R + 12 * s, h: 2 * R + 12 * s };
			c.font = `400 ${fs}px ${C.mono}`; c.fillStyle = PALE;
			c.fillText(dayText(tt).toUpperCase(), cxb + R + 12 * s, cyb + fs * 0.35);
			// the season: ‹ 2026 ›
			const ys = (big ? 17 : 15) * s; c.font = `400 ${ys}px ${C.mono}`;
			const yw = c.measureText("0000").width, aw = 30 * s, rx = b.x + b.w;
			c.textAlign = "center"; c.fillStyle = PALE; c.fillText(String(season.year), rx - aw - yw / 2, cys + ys * 0.35);
			c.fillStyle = season.year > FIRST ? PALE : LINE; c.fillText("‹", rx - aw - yw - aw / 2, cys + ys * 0.35);
			c.fillStyle = season.year < LAST ? PALE : LINE; c.fillText("›", rx - aw / 2, cys + ys * 0.35);
			c.textAlign = "right"; c.font = mono(11.5); c.fillStyle = DIM;
			if (two ? b.w > 190 * s : b.w > 330 * s) c.fillText("SEASON", rx - 2 * aw - yw - 4 * s, cys + 4 * s);
			c.textAlign = "left";
			g.prev = { x: rx - 2 * aw - yw - 8 * s, y: cys - 22 * s, w: aw + 8 * s + yw / 2, h: 44 * s };
			g.next = { x: rx - aw - yw / 2, y: cys - 22 * s, w: aw + yw / 2 + 8 * s, h: 44 * s };
		}

		// the two seas
		const t0d = new Date(season.t0), labelAt = [];
		for (const q of g.seas) {
			c.fillStyle = SEA; c.fillRect(q.x, q.y, q.w, q.h);
			// its name and its count
			const name = q.sea === "pacific" ? ["PACIFIC", "EASTERN AND CENTRAL"] : ["ATLANTIC"];
			c.font = mono(11.5); c.fillStyle = DIM;
			const one = q.w > 400 * s || q.w < 300 * s, cy0 = q.w < 300 * s ? 20 * s : 0;
			if (one || name.length < 2) c.fillText(name.length > 1 ? `${name[0]} (${name[1]})` : name[0], q.x + 10 * s, q.y + (cy0 ? 16 : 22) * s);
			else { c.fillText(name[0], q.x + 10 * s, q.y + 15 * s); c.fillText(name[1], q.x + 10 * s, q.y + 29 * s); }
			if (hasRecords(q.sea)) {
				const n = hurricanes(q.sea, tt), word = n === 1 ? "hurricane" : "hurricanes";
				c.textAlign = "right"; c.font = `400 ${13.5 * s}px ${C.sans}`; c.fillStyle = PALE;
				c.fillText(word, q.x + q.w - 10 * s, q.y + cy0 + 26 * s);
				const ww = c.measureText(word).width;
				c.font = `600 ${27 * s}px ${C.sans}`;
				c.fillStyle = q.sea === "atlantic" && season.year === D.year && n ? RED : PALE;
				c.fillText(String(n), q.x + q.w - 10 * s - ww - 6 * s, q.y + cy0 + 27 * s);
				c.textAlign = "left";
			} else {
				c.font = `400 ${13.5 * s}px ${C.sans}`; c.fillStyle = DIM; c.textAlign = "center";
				c.fillText(`No records before ${D.pacific.from}`, q.x + q.w / 2, q.py + q.ph / 2); c.textAlign = "left";
			}
			// the months
			c.font = mono(11.5); c.fillStyle = DIM; c.strokeStyle = LINE; c.lineWidth = 1 * s;
			for (let mth = 5; mth <= 10; mth++) {
				const hx = q.px + (Date.UTC(t0d.getUTCFullYear(), mth, 1) - season.t0) / 36e5 / HOURS * q.pw;
				c.beginPath(); c.moveTo(hx, q.y + q.h - 18 * s); c.lineTo(hx, q.y + q.h - 4 * s); c.stroke();
				c.fillText(MON[mth].toUpperCase(), hx + 4 * s, q.y + q.h - 6 * s);
			}
			// the date's hairline
			if (tt != null) {
				const hx = q.px + tt / HOURS * q.pw;
				c.globalAlpha = 0.5; c.strokeStyle = PALE; c.beginPath(); c.moveTo(hx, q.py - 2 * s); c.lineTo(hx, q.y + q.h - 2 * s); c.stroke(); c.globalAlpha = 1;
			}
			// the storms
			for (const p of q.at) {
				const st = p.s, a = at(st, tt); if (!a) continue;
				const cx = q.px + p.x, cy = q.py + p.y;
				const red = season.year === D.year && st.sea === "atlantic" && st.hurricane && (tt == null || tt >= st.hFromH);
				const strong = st.hurricane && (tt == null || tt >= st.hFromH);
				if (tt != null) ring(c, cx, cy, Math.max(a.hi * g.k, 2 * s), red ? RED : PALE, red ? 0.85 : strong ? 0.5 : 0.3, 1 * s);
				spiral(c, cx, cy, Math.max(a.w * g.k, 2.5 * s), st, a, s, red, tt == null ? 0.45 + 0.55 * m : a.live ? 1 : 0.45 * a.fade);
				if (st.i === pick && !exporting) ring(c, cx, cy, p.r + 3 * s, PALE, 0.9, 1.4 * s);
				p.cx = cx; p.cy = cy;
				if (p.lw && strong) labelAt.push({ p, red });
			}
		}
		// names go on after every storm, under the storm they name
		c.textAlign = "center";
		for (const { p, red } of labelAt) {
			c.font = `${red ? 700 : 400} ${11.5 * s}px ${C.mono}`; c.fillStyle = red ? RED : PALE; c.globalAlpha = red ? 1 : 0.85;
			c.fillText(p.s.name.toUpperCase(), p.cx, p.cy + p.r + 12.5 * s);
		}
		c.globalAlpha = 1; c.textAlign = "left";

		// the Atlantic's hurricanes in every season since 1851: the title's second sentence, and the way to another season
		const sp = g.strip, hs = D.atlantic.hurricanes, n = hs.length, top = Math.max(...hs);
		const colH = 31 * s, base = sp.y + sp.h - 16 * s, cw = sp.w / n;
		c.font = mono(11.5); c.fillStyle = DIM;
		c.fillText(sp.w > 300 * s ? "ATLANTIC HURRICANES IN EACH SEASON SINCE 1851" : "ATLANTIC HURRICANES A SEASON", sp.x, base - colH - 5 * s);
		for (let i = 0; i < n; i++) {
			const yr = D.atlantic.from + i, v = hs[i], hh = v / top * (colH - 3 * s);
			const mark = yr === D.year || yr === 1925, cur = yr === season.year && yr !== D.year;
			c.fillStyle = yr === D.year ? RED : mark || cur ? PALE : DIM; c.globalAlpha = mark || cur ? 1 : 0.55;
			c.fillRect(sp.x + i * cw, base - hh, Math.max(cw - (cw > 3 * s ? 1 * s : 0), 1), Math.max(hh, v ? 1 : 0));
			if (cur) c.fillRect(sp.x + i * cw, base + 2 * s, Math.max(cw, 1.5 * s), 2 * s);
		}
		c.globalAlpha = 1;
		c.fillStyle = DIM; c.fillText("1851", sp.x, base + 14 * s);
		c.textAlign = "center"; c.fillStyle = PALE; c.fillText("1925: 1", Math.max(sp.x + (1925 - 1851 + 0.5) * cw, sp.x + 70 * s), base + 14 * s);
		c.textAlign = "right"; c.fillStyle = RED; c.font = `700 ${11.5 * s}px ${C.mono}`; c.fillText("2026: 1", sp.x + sp.w, base + 14 * s);
		c.textAlign = "left";
		g.stripCols = { x: sp.x, y: sp.y, w: sp.w, h: sp.h, cw };

		// the size key: three winds on the same scale as the storms
		const ky = g.key, kb = ky.y + ky.h - 4 * s, R5 = 137 * g.k, kx = ky.x + R5;
		let ly = kb + 2 * s;
		c.font = mono(11.5);
		for (const [kt, label] of [[34, "TROPICAL STORM"], [64, "HURRICANE"], [137, "CATEGORY 5"]]) {
			const r = kt * g.k;
			ring(c, kx, kb - r, r, PALE, 0.6, 1 * s);
			ly = Math.min(kb - 2 * r + 4 * s, ly - 13.5 * s);
			c.strokeStyle = LINE; c.lineWidth = 1 * s; c.beginPath(); c.moveTo(kx, kb - 2 * r); c.lineTo(kx + R5 + 6 * s, ly - 4 * s); c.stroke();
			c.fillStyle = DIM; c.fillText(label, kx + R5 + 10 * s, ly);
		}

		// the reading: the storm's name and one sentence, beside it
		if (pick >= 0) {
			const q = g.seas.find(z => z.at.some(p => p.s.i === pick)), p = q && q.at.find(z => z.s.i === pick);
			if (p) {
				const [name, text] = reading(p.s);
				c.font = `400 ${13 * s}px ${C.sans}`;
				const max = Math.min(250 * s, w - 24 * s), lines = wrap(c, text, max - 20 * s);
				c.font = `600 ${17 * s}px ${C.sans}`;
				const bw = Math.min(max, Math.max(c.measureText(name).width, ...lines.map(l => { c.font = `400 ${13 * s}px ${C.sans}`; return c.measureText(l).width; })) + 20 * s);
				const bh = 34 * s + lines.length * 17 * s + 6 * s;
				let bx = p.cx + p.r + 10 * s, byy = p.cy - bh / 2;
				if (bx + bw > x + w - 8 * s) bx = p.cx - p.r - 10 * s - bw;
				if (bx < x + 8 * s) { bx = Math.min(Math.max(p.cx - bw / 2, x + 8 * s), x + w - 8 * s - bw); byy = p.cy - p.r - 10 * s - bh; if (byy < y + 8 * s) byy = p.cy + p.r + 20 * s; }
				byy = Math.min(Math.max(byy, y + 8 * s), y + h - 8 * s - bh);
				c.fillStyle = PALE; c.fillRect(bx, byy, bw, bh);
				c.fillStyle = BG; c.font = `600 ${17 * s}px ${C.sans}`; c.fillText(name, bx + 10 * s, byy + 23 * s);
				c.font = `400 ${13 * s}px ${C.sans}`;
				lines.forEach((l, i) => c.fillText(l, bx + 10 * s, byy + 42 * s + i * 17 * s));
			}
		}
		c.restore();
		return g;
	}

	function reading(st) {
		const a = dateOf(st.startH), b = dateOf(st.endH);
		const d = z => `${z.getUTCDate()} ${MON[z.getUTCMonth()]}`;
		const ss = st.status.includes("SS") && !st.status.includes("TS") && !st.hurricane;
		const kind = st.hurricane ? "A hurricane" : ss ? "A subtropical storm" : st.named ? "A tropical storm" : "A depression that never became a storm";
		return [st.name === "Unnamed" ? `Unnamed, ${season.year}` : st.name, `${kind}, tracked from ${a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() : d(a)} to ${d(b)} ${b.getUTCFullYear()}. Its strongest wind was ${st.peakSix} knots (${mph(st.peakSix)} mph).`];
	}
	function readout() {
		if (sel >= 0) { const st = season.storms[sel]; if (st) return reading(st); }
		if (season.year !== D.year) {
			const n = hurricanes("atlantic", null);
			return [`The ${season.year} season`, `${n} ${n === 1 ? "hurricane" : "hurricanes"} in the Atlantic` + (hasRecords("pacific") ? ` and ${hurricanes("pacific", null)} in the eastern and central Pacific.` : ".")];
		}
		return [SENTENCE, `${hurricanes("pacific", null)} hurricanes in the eastern and central Pacific in the same season.`];
	}

	// ---------- the page ----------
	function paint() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2.5), r = stage.getBoundingClientRect();
		if (!r.width || !r.height) return;
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		G = draw(ctx, 0, 0, W, H, 1, false, CD.headBox(stage));
	}
	function frame(now) {
		raf = 0;
		if (playing) {
			const e = now - playAt;
			t = Math.min(playFrom + Math.max(e - HOLD, 0) / PLAY * HOURS, HOURS);
			if (t >= HOURS) { playing = false; t = null; mix = 0; mixAt = now; announce(); }
		}
		if (mix < 1) mix = Math.min((now - mixAt) / 1200, 1);
		paint();
		if (playing || mix < 1) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
	function play(from) {
		playing = true; playFrom = from == null || from >= HOURS - 1 ? 0 : from; playAt = performance.now() - (playFrom ? HOLD : 0); t = playFrom; mix = 1;
		setState({ day: null }); schedule();
	}
	const pause = () => { playing = false; if (t != null) setState({ day: dayIso(t) }); schedule(); };
	function setTime(h) {
		playing = false; mix = 1;
		t = h == null ? null : Math.min(Math.max(h, 0), HOURS - 6);
		setState({ day: t == null ? null : dayIso(t) }); schedule();
	}
	function announce() {
		const r = readout();
		CD.announce(sel < 0 && season.year === D.year && t != null && !playing ? `${dayText(t)}: ${hurricanes("atlantic", t)} Atlantic hurricanes so far, ${hurricanes("pacific", t)} in the Pacific.` : r.join(" "));
	}
	function select(i) {
		sel = i; setState({ storm: i < 0 ? null : season.storms[i].key }); announce(); schedule();
	}
	async function setYear(y, keep) {
		y = Math.min(Math.max(y, FIRST), LAST);
		if (y === season.year) return;
		if (!seasons[y]) { try { await loadArchive(); } catch (e) { return; } seasons[y] = fromArchive(y); }
		season = seasons[y]; sel = hover = -1;
		setState({ year: y === D.year ? null : y, storm: null, day: null });
		if (keep || still) { playing = false; t = null; mix = 1; schedule(); } else play(0);
		announce();
	}

	// pointer: a tap picks a storm (or a control); a sideways drag over the seas moves the date
	const inside = (r, px, py) => r && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	function stormAt(px, py) {
		let best = -1, bd = Infinity;
		if (G) for (const q of G.seas) for (const p of q.at) {
			if (p.cx == null || !at(p.s, t)) continue;
			const d = Math.hypot(px - p.cx, py - p.cy), reach = Math.max(p.r, 13) + 4;
			if (d <= reach && d / reach < bd) { bd = d / reach; best = p.s.i; }
		}
		return best;
	}
	const seaAt = (px, py) => G && G.seas.find(q => inside(q, px, py));
	const yearAt = px => D.atlantic.from + Math.min(Math.max(Math.floor((px - G.stripCols.x) / G.stripCols.cw), 0), D.atlantic.hurricanes.length - 1);
	let down = null;
	cv.style.touchAction = "pan-y";
	cv.addEventListener("pointerdown", e => {
		const [px, py] = pos(e);
		down = { id: e.pointerId, px, py, moved: false, mode: inside(G && G.stripCols, px, py) ? "year" : seaAt(px, py) ? "sea" : "" };
		try { cv.setPointerCapture(e.pointerId); } catch (err) {}
	});
	cv.addEventListener("pointermove", e => {
		const [px, py] = pos(e);
		if (!down || e.pointerId !== down.id) {
			if (e.pointerType === "mouse") {
				const i = stormAt(px, py); if (i !== hover) { hover = i; schedule(); }
				cv.style.cursor = i >= 0 || inside(G && G.play, px, py) || inside(G && G.prev, px, py) || inside(G && G.next, px, py) || inside(G && G.stripCols, px, py) ? "pointer" : seaAt(px, py) ? "ew-resize" : "default";
			}
			return;
		}
		if (!down.moved && Math.abs(px - down.px) < 7) return;
		down.moved = true;
		if (down.mode === "sea") { const q = seaAt(down.px, down.py); setTime((px - q.px) / q.pw * HOURS); }
		if (down.mode === "year") setYear(yearAt(px), true);
	});
	cv.addEventListener("pointerup", e => {
		if (!down || e.pointerId !== down.id) return;
		const d = down; down = null;
		if (d.moved) { announce(); return; }
		if (inside(G.play, d.px, d.py)) { playing ? pause() : play(t); return; }
		if (inside(G.prev, d.px, d.py)) { setYear(season.year - 1); return; }
		if (inside(G.next, d.px, d.py)) { setYear(season.year + 1); return; }
		if (d.mode === "year") { setYear(yearAt(d.px)); return; }
		const i = stormAt(d.px, d.py);
		if (i < 0 && sel < 0 && d.mode === "sea") { const q = seaAt(d.px, d.py); setTime((d.px - q.px) / q.pw * HOURS); announce(); return; }
		select(i === sel ? -1 : i);
	});
	cv.addEventListener("pointercancel", () => { down = null; });
	cv.addEventListener("pointerleave", () => { if (hover >= 0) { hover = -1; schedule(); } });
	cv.addEventListener("keydown", e => {
		const k = e.key;
		if (k === " " || k === "Spacebar") { e.preventDefault(); playing ? pause() : play(t); }
		else if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); const dir = k === "ArrowRight" ? 24 : -24; setTime(t == null ? (dir < 0 ? HOURS - 24 : null) : t + dir >= HOURS ? null : t + dir); announce(); }
		else if (k === "ArrowDown" || k === "ArrowUp") {
			e.preventDefault();
			const order = [...season.storms].sort((a, b) => a.peakH - b.peakH).map(s => s.i), at0 = order.indexOf(sel), dir = k === "ArrowDown" ? 1 : -1;
			if (order.length) select(order[(at0 < 0 ? (dir > 0 ? 0 : order.length - 1) : at0 + dir + order.length) % order.length]);
		}
		else if (k === "PageUp" || k === "PageDown") { e.preventDefault(); setYear(season.year + (k === "PageUp" ? 1 : -1)); }
		else if (k === "Escape" || k === "Home") { e.preventDefault(); sel = -1; setState({ storm: null }); setTime(null); announce(); }
	});

	new ResizeObserver(schedule).observe(stage); if (headEl) new ResizeObserver(schedule).observe(headEl);
	const bold = Promise.all([document.fonts.load(`600 20px ${C.sans}`), document.fonts.load(`400 14px ${C.sans}`), document.fonts.load(`400 12px ${C.mono}`), document.fonts.load(`700 12px ${C.mono}`)]).catch(() => {});
	document.fonts.ready.then(schedule); bold.then(schedule);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);

	// the shared image is always the finished season of 2026, whatever the reader is looking at
	CD.exporter = {
		readout,
		ready: () => bold,          // every face the drawing uses, the bold mono of the red labels included
		draw: (c, x, y, w, h, u) => { const keep = season; season = seasons[D.year]; draw(c, x, y, w, h, u * 1.6, true, null); season = keep; }
	};

	// the link's view, or else the season plays once
	(async () => {
		const q = new URLSearchParams(location.search), y = +q.get("year"), day = q.get("day"), storm = q.get("storm");
		if (y && y !== D.year && y >= FIRST && y <= LAST) { try { await loadArchive(); seasons[y] = fromArchive(y); season = seasons[y]; } catch (e) {} }
		if (storm) { const st = season.storms.find(s => s.key === storm); if (st) sel = st.i; }
		if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) { const hh = (Date.parse(day + "T00:00Z") - season.t0) / 36e5; if (hh >= 0 && hh < HOURS) t = hh; }
		if (!day && !storm && !still) play(0); else schedule();
		announce();
	})();
})();
