// 2026-12-20 — every recorded Ebola case as one dot, on the ground where its outbreak happened.
// Two maps at once: Africa from Guinea to Kenya (fifty years of outbreaks), and a close-up of eastern
// DR Congo, where the 13,392 confirmed cases of 2026 fill Ituri and Nord-Kivu. Grey is 1976–2025; red is
// 2026 (the one accent); the two earlier outbreaks of the same virus, Bundibugyo, are ink and ringed:
// 131 and 62 people against the red. Opening: the outbreaks arrive in order of date, a year counter
// running, 2026 pouring in by the seven dated counts of WHO's bulletins. Tap a cluster, or arrow keys,
// to read one outbreak (?o=gulu00). Dots are placed at random in a province or around a town: no dot
// is an address. Positions come ready-made from make_data.py (data.js, "dots").
(function () {
	const C = CD.colors, D = window.DAY_DATA, OB = D.outbreaks, N = OB.length;
	const fmt = n => n.toLocaleString("en-US");
	const DENS = D.dotsPerSquareDegree;
	const NOW = D.now, BEF = D.bundibugyoBefore.cdc.total, WA = D.westAfrica;
	const night = () => document.documentElement.dataset.theme === "dark";
	const SENTENCE = `Ebola has infected ${fmt(NOW.cases)} people in DR Congo since May 2026. The virus behind it had been found in only about 200 people before.`;
	const SMALL = "Each dot is one recorded case, 1976 to 15 December 2026. Confirmed cases of 2026 in red. WHO, CDC.";
	const pal = () => night()
		? { grey: "#6F6C67", greyLo: "#5F5D58", dead: "#7C1810", halo: "rgba(10,10,10,0.82)", frame: "rgba(255,255,255,0.5)", dim: 0.28 }
		: { grey: "#8C8881", greyLo: "#B4B0A8", dead: "#6F0F08", halo: "rgba(255,255,255,0.86)", frame: "rgba(0,0,0,0.5)", dim: 0.25 };

	// ---- the dots
	const raw = atob(D.dots), ND = raw.length / 4, LON = new Float32Array(ND), LAT = new Float32Array(ND), G = D.grid;
	for (let i = 0, j = 0; i < ND; i++, j += 4) {
		LON[i] = G.lon0 + (raw.charCodeAt(j) | raw.charCodeAt(j + 1) << 8) / 65535 * G.lonW;
		LAT[i] = G.lat0 + (raw.charCodeAt(j + 2) | raw.charCodeAt(j + 3) << 8) / 65535 * G.latH;
	}
	const DIED = (() => { const b = atob(D.died2026), a = new Uint8Array(b.length * 8); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1; return a; })();
	const isNow = o => o.group === "now", isBd = o => o.virus === "Bundibugyo virus" && !isNow(o);
	const O26 = OB.find(o => o.id === "drc26"), IDX = Object.fromEntries(OB.map((o, i) => [o.id, i]));

	// ---- time. T is a date in years; the opening maps seconds to it, slow where there is more to see.
	const yr = iso => { const d = new Date(iso + "T12:00:00Z"); return d.getUTCFullYear() + (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 31536e6; };
	const S26 = [[yr(D.declared), 0]].concat(D.series.map(s => [yr(s.date), s.cases]));
	const TEND = S26[S26.length - 1][0];
	const KEYS = [[0, 1975.8], [0.4, 1977], [1.1, 2007.4], [1.8, 2013.9], [3.0, 2016.5], [3.8, yr(D.declared) - 0.02], [5.8, yr(D.declared)], [7.4, S26[1][0]], [11.9, TEND]];   // seconds → T
	const DUR = KEYS[KEYS.length - 1][0];
	const tAt = sec => { let i = 1; while (i < KEYS.length - 1 && KEYS[i][0] < sec) i++; const a = KEYS[i - 1], b = KEYS[i]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (sec - a[0]) / (b[0] - a[0]))); };
	const span = o => o.group === "wa" ? 2.4 : o.id === "beni18" ? 1.9 : 0.5;
	// how many of an outbreak's dots are there at T
	function shown(o, T) {
		if (o === O26) {
			if (T >= TEND) return o.n;
			let i = 1; while (i < S26.length - 1 && S26[i][0] < T) i++;
			const a = S26[i - 1], b = S26[i];
			return Math.round(a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (T - a[0]) / (b[0] - a[0]))));
		}
		return Math.round(o.n * Math.min(1, Math.max(0, (T - o.t) / span(o))));
	}
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let grow = reduced ? 1 : 0, T = reduced ? TEND : KEYS[0][1], sel = -1, SEC = 0;
	const HOLD0 = 3.8, HOLD1 = 5.8, holding = () => grow < 1 && SEC >= HOLD0 && SEC < HOLD1;

	// ---- the map pictures
	const IMG = {}; let nImg = 0;
	const loaded = Promise.all(["wide-day", "wide-night", "east-day", "east-night"].map(n => new Promise(res => {
		const im = new Image(); im.onload = () => { IMG[n] = im; nImg++; schedule(); res(); }; im.onerror = () => res(); im.src = n + ".webp";
	})));

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}
	function balance(ctx, text, w) {
		const n = wrap(ctx, text, w).length; let lo = w * 0.4, hi = w;
		for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(ctx, text, m).length > n ? lo = m : hi = m; }
		return wrap(ctx, text, hi);
	}
	// text with a halo of paper, so it reads over dots and relief
	function label(ctx, text, x, y, font, color, align, P, boxes) {
		ctx.font = font; ctx.textAlign = align || "left"; ctx.textBaseline = "alphabetic";
		const fs = parseFloat(font.match(/([\d.]+)px/)[1]);
		ctx.lineJoin = "round"; ctx.lineWidth = fs * 0.42; ctx.strokeStyle = P.halo; ctx.strokeText(text, x, y);
		ctx.fillStyle = color; ctx.fillText(text, x, y);
		if (boxes) {
			const tw = ctx.measureText(text).width, al = align || "left";
			const lx = al === "center" ? x - tw / 2 : al === "right" ? x - tw : x;
			boxes.push({ x: lx - 2, y: y - fs, w: tw + 4, h: fs * 1.25 });
		}
	}

	// one map: the picture `name` fitted in the box (contain) or filling it around a point (cover), then every dot
	function map(ctx, name, bx, by, bw, bh, s, cover, P) {
		const M = D.maps[name], gw = M.lon1 - M.lon0, gh = M.lat1 - M.lat0;
		let k, lon0, lat1;
		if (cover) {
			k = Math.max(bw / gw, bh / gh);
			lon0 = Math.min(Math.max(cover[0] - bw / k / 2, M.lon0), M.lon1 - bw / k);
			lat1 = Math.max(Math.min(cover[2] ? cover[1] : cover[1] + bh / k / 2, M.lat1), M.lat0 + bh / k);
		} else {
			k = Math.min(bw / gw, bh / gh); lon0 = M.lon0; lat1 = M.lat1;
			bx += (bw - gw * k) / 2; by += bh - gh * k; bw = gw * k; bh = gh * k;
		}
		const px = lon => bx + (lon - lon0) * k, py = lat => by + (lat1 - lat) * k;
		ctx.save();
		ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
		const im = IMG[name + (night() ? "-night" : "-day")];
		if (im) { ctx.imageSmoothingQuality = "high"; ctx.drawImage(im, px(M.lon0), py(M.lat1), gw * k, gh * k); }
		// the dots: squares a little smaller than the room each has, so they sit side by side where the screen allows
		const room = k / Math.sqrt(DENS), z = Math.max(name === "wide" ? 0.9 * s : 1.05 * s, Math.min(2.6 * s, room * 0.74)), h = z / 2;
		const x0 = bx - z, x1 = bx + bw + z, y0 = by - z, y1 = by + bh + z;
		const run = (o, a, b) => { for (let i = o.off + a, e = o.off + b; i < e; i++) { const x = bx + (LON[i] - lon0) * k, y = by + (lat1 - LAT[i]) * k; if (x > x0 && x < x1 && y > y0 && y < y1) ctx.fillRect(x - h, y - h, z, z); } };
		const runIf = (o, n, f) => { for (let j = 0; j < n; j++) { if (DIED[j] !== f) continue; const i = o.off + j, x = bx + (LON[i] - lon0) * k, y = by + (lat1 - LAT[i]) * k; if (x > x0 && x < x1 && y > y0 && y < y1) ctx.fillRect(x - h, y - h, z, z); } };
		for (let pass = 0; pass < 2; pass++) {
		if (pass) for (let i = 0; i < N; i++) {
			const o = OB[i], n = shown(o, T); if (!n || !isNow(o)) continue;
			ctx.globalAlpha = sel >= 0 && sel !== i ? P.dim : 1;
			if (o === O26 && name === "east") { ctx.fillStyle = C.red; runIf(o, n, 0); ctx.fillStyle = P.dead; runIf(o, n, 1); }
			else { ctx.fillStyle = C.red; run(o, 0, n); }
		}
		for (let i = 0; i < N; i++) {
			const o = OB[i], n = shown(o, T); if (!n || isNow(o) || pass === 1) continue;
			const picked = sel === i, fresh = grow < 1 && T < o.t + span(o) + 0.9;
			ctx.globalAlpha = sel >= 0 && !picked ? P.dim : 1;
			{ ctx.fillStyle = isBd(o) || picked || fresh ? C.ink : P.grey; run(o, 0, n); }
		}
		}
		ctx.globalAlpha = 1;
		// the two earlier outbreaks of this virus, ringed
		for (const o of OB) if (isBd(o) && shown(o, T)) {
			const r = Math.max(7 * s, Math.sqrt(o.n / (DENS * Math.PI)) * k + 4 * s);
			ctx.beginPath(); ctx.arc(px(o.lon), py(o.lat), r, 0, 6.2832); ctx.lineWidth = 3.4 * s; ctx.strokeStyle = P.halo; ctx.stroke(); ctx.lineWidth = 1.5 * s; ctx.strokeStyle = C.ink; ctx.stroke();
			if (holding()) { const f = (SEC - HOLD0) / (HOLD1 - HOLD0), pr = r + (6 + 16 * ((f * 2) % 1)) * s; ctx.globalAlpha = 1 - ((f * 2) % 1); ctx.beginPath(); ctx.arc(px(o.lon), py(o.lat), pr, 0, 6.2832); ctx.lineWidth = 1.5 * s; ctx.stroke(); ctx.globalAlpha = 1; }
		}
		ctx.restore();
		return { px, py, k, x: bx, y: by, w: bw, h: bh, name, r: o => Math.max(7 * s, Math.sqrt(o.n / (DENS * Math.PI)) * k + 4 * s) };
	}

	// the big year while the opening runs, then the finding as a pair; returns its height
	function tally(ctx, x, y, w, s, exporting, P, compact, kB) {
		const done = grow >= 1, mono = C.mono, sans = C.sans;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		let cy = y;
		if (!done) {
			if (holding()) {
				ctx.font = `600 ${(compact ? 30 : 44) * s}px ${sans}`; ctx.fillStyle = C.ink; cy += (compact ? 28 : 40) * s; ctx.fillText(String(BEF), x, cy);
				ctx.font = `500 ${12.5 * s}px ${sans}`; ctx.fillStyle = C.ink2; cy += 18 * s; ctx.fillText("people had ever been found with this virus, in two outbreaks", x, cy);
				return cy - y + 6 * s;
			}
			const Y = Math.floor(T), in26 = T >= S26[0][0];
			let line = "", bigT = String(Math.max(1976, Y));
			if (in26) { let last = null; for (const p of D.series) if (yr(p.date) <= T) last = p; if (last) bigT = fmt(last.cases); line = last ? `confirmed by ${new Date(last.date + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })} 2026` : "the outbreak is declared on 15 May"; }
			ctx.font = `600 ${(compact ? 30 : 44) * s}px ${sans}`; ctx.fillStyle = in26 ? C.red : C.ink; cy += (compact ? 28 : 40) * s; ctx.fillText(bigT, x, cy);
			if (!in26) { let cur = null; for (const o of OB) if (!isNow(o) && T >= o.t && T < o.t + span(o) + 0.9 && (!cur || o.cases > cur.cases)) cur = o; if (cur) line = cur.group === "wa" ? `West Africa · ${fmt(WA.cases)} cases` : `${cur.place.split(",")[0]}, ${cur.country} · ${fmt(cur.cases)}`; }
			ctx.font = `500 ${12.5 * s}px ${sans}`; ctx.fillStyle = C.ink2; cy += 18 * s; if (line) ctx.fillText(line, x, cy);
			return cy - y + 6 * s;
		}
		ctx.font = `600 ${(compact ? 19 : 24) * s}px ${sans}`; const numW = ctx.measureText(fmt(NOW.cases)).width;
		const ringR = Math.sqrt(BEF / (DENS * Math.PI)) * kB + 4 * s, markW = 2 * ringR + 8 * s;
		const row = (mark, big, rest, color) => {
			const bs = (compact ? 19 : 24) * s; cy += bs + 4 * s;
			const mx = x + 7 * s, my = cy - bs * 0.34;
			const x0 = x; x += markW - 20 * s;
			if (mark === "ring") {
				// the 193 themselves, at the close-up's own scale
				const z = Math.max(1.05 * s, Math.min(2.6 * s, kB / Math.sqrt(DENS) * 0.74)); ctx.fillStyle = C.ink;
				for (let i = 0; i < BEF; i++) { const r = Math.sqrt((i + 0.5) / (DENS * Math.PI)) * kB, a = i * 2.399963; ctx.fillRect(x0 + ringR + r * Math.cos(a) - z / 2, my + r * Math.sin(a) - z / 2, z, z); }
				ctx.beginPath(); ctx.arc(x0 + ringR, my, ringR, 0, 6.2832); ctx.lineWidth = 1.5 * s; ctx.strokeStyle = C.ink; ctx.stroke();
			}
			ctx.font = `600 ${bs}px ${sans}`; ctx.fillStyle = color; ctx.fillText(big, x + 20 * s, cy);
			const bw = ctx.measureText(big).width;
			ctx.font = `400 ${12.5 * s}px ${sans}`; ctx.fillStyle = C.ink2;
			const tx = x + 20 * s + Math.max(bw, numW) + 10 * s, lines = wrap(ctx, rest, x0 + w - tx);
			if (lines.length === 1) ctx.fillText(lines[0], tx, cy - 2 * s);
			else { lines.forEach((l, i) => ctx.fillText(l, tx, cy - bs * 0.62 + 2 * s + i * 15 * s)); cy += Math.max(0, (lines.length - 1) * 15 * s - bs * 0.38); }
			cy += 5 * s; x = x0;
		};
		row("dots", fmt(NOW.cases), `confirmed in DR Congo since May 2026. The darker dots, ${fmt(NOW.deaths)}, died`, C.red);
		row("ring", String(BEF), "people in this virus’s two earlier outbreaks: the ringed dots, here at map size", C.ink);
		ctx.font = `400 ${11 * s}px ${mono}`; ctx.fillStyle = C.ink3; cy += 19 * s;
		ctx.fillText("AS OF 15 DECEMBER 2026 · STILL GROWING", x, cy);
		return cy - y + 4 * s;
	}

	function wideLabels(ctx, A, s, P, boxes) {
		const mono = `400 ${10.5 * s}px ${C.mono}`, sm = `500 ${11.5 * s}px ${C.sans}`, bd = `600 ${12 * s}px ${C.sans}`;
		const roomy = A.k > 11 * s, waShown = shown(OB[IDX["wa-sle"]], T) > 200;
		if (waShown) {
			const x = A.px(-13.2), y = A.py(roomy ? 2.0 : 2.6);
			label(ctx, "West Africa, 2013–16", x, y, bd, C.ink, "left", P, boxes);
			if (roomy) { label(ctx, `${fmt(WA.cases)} cases, ${fmt(WA.labConfirmed)} confirmed by a lab.`, x, y + 15 * s, sm, C.ink2, "left", P, boxes); label(ctx, "Another Ebola virus, which now has a vaccine", x, y + 29 * s, sm, C.ink2, "left", P, boxes); }
			else label(ctx, `${fmt(WA.cases)} cases, another virus`, x, y + 15 * s, sm, C.ink2, "left", P, boxes);
		}
		const tag = (id, text, dx, dy, align) => { const o = OB[IDX[id]]; if (shown(o, T) && sel !== IDX[id]) label(ctx, text, A.px(o.lon) + dx * s, A.py(o.lat) + dy * s, sm, C.ink2, align, P, boxes); };
		if (roomy || (grow < 1 && T < 2018 && !waShown)) tag("yambuku76", roomy ? "Yambuku 1976, Ebola first identified" : "Yambuku 1976", roomy ? -38 : -9, roomy ? -10 : 4, roomy ? "center" : "right");
		if (roomy) { tag("kikwit95", "Kikwit 1995", 0, 20, "center"); tag("gulu00", "Gulu 2000", 10, -12, "left"); tag("mbomo03", "Gabon and Congo, 1994–2005", 0, 26, "center"); }
		if (shown(O26, T) > 300) {
			const txt = grow < 1 ? "2026" : `2026 · ${fmt(NOW.cases)}`, f = `600 ${13 * s}px ${C.sans}`;
			ctx.font = f; const tw = ctx.measureText(txt).width, m = 6 * s;
			const lx = Math.max(A.x + m + tw / 2, Math.min(A.x + A.w - m - tw / 2, A.px(27.2)));
			label(ctx, txt, lx, A.py(5.9), f, C.red, "center", P, boxes);
		}
	}
	function eastLabels(ctx, B, s, P, exporting, small, boxes) {
		const sm = `500 ${11.5 * s}px ${C.sans}`, bd = `600 ${13 * s}px ${C.sans}`, mono = `400 ${10.5 * s}px ${C.mono}`;
		ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
		const fit = (text, x, font, align) => { ctx.font = font; const tw = ctx.measureText(text).width, l = align === "center" ? x - tw / 2 : x, m = 6 * s; return x + Math.max(0, B.x + m - l) - Math.max(0, l + tw - (B.x + B.w - m)); };
		const full = grow >= 1, n26 = shown(O26, T);
		// the outline of 2018–20 goes down first, so the names drawn after it stay whole (Review)
		if (shown(OB[IDX["beni18"]], T) > 300 && n26 > 2000) { const Q = D.patch2018, qx = B.px(Q.lon), qy = B.py(Q.lat), qr = Q.radiusDeg * B.k; ctx.beginPath(); ctx.arc(qx, qy, qr, 0, 6.2832); ctx.lineWidth = 3.4 * s; ctx.strokeStyle = P.halo; ctx.stroke(); ctx.lineWidth = 1.3 * s; ctx.strokeStyle = C.ink; ctx.setLineDash([2 * s, 3 * s]); ctx.stroke(); ctx.setLineDash([]); }
		if (n26 > 0) for (const p of D.provinces) {
			if (p.cases < (small ? 100 : 10)) continue;
			if (p.name === "Nord-Kivu" && n26 <= 2000 && shown(OB[IDX["beni18"]], T) > 300) continue;       // the 2018–20 label sits there until the red has grown (Review)
			const side = p.name !== "Nord-Kivu" && p.name !== "Ituri", rr = Math.sqrt(p.cases / (DENS * Math.PI)) * B.k;
			const flip = side && B.px(p.lon) - rr < B.x + 70 * s;
			const x = B.px(p.lon) - (side ? (flip ? -1 : 1) * (rr + 7 * s) : 0), y = B.py(p.lat) + (p.name === "Nord-Kivu" ? 0.05 * B.k : p.name === "Ituri" ? -0.62 * B.k : -3 * s);
			if (x < B.x + (flip ? 4 : 30) * s || x > B.x + B.w - 30 * s || y < B.y + 16 * s || y > B.y + B.h - 22 * s) continue;
			const al = !side ? "center" : flip ? "left" : "right";
			if (p.cases < 100) { label(ctx, `${p.name} · ${p.cases}`, Math.max(B.x + 6 * s, B.px(p.lon) - rr), B.py(p.lat) - rr - 7 * s, sm, C.ink, "left", P, boxes); continue; }
			label(ctx, p.name, x, y, bd, C.ink, al, P, boxes);
			if (full) label(ctx, `${fmt(p.cases)} cases`, x, y + 15 * s, sm, C.ink, al, P, boxes);
		}
		const grey = (id, text, dy) => { const o = OB[IDX[id]]; if (!shown(o, T)) return; const x = B.px(o.lon), y = B.py(o.lat) + dy * s; if (y < B.y + 12 * s || y > B.y + B.h - 6 * s) return; label(ctx, text, fit(text, x, sm, "center"), y, sm, C.ink2, "center", P, boxes); };
		grey("nzara76", "Nzara 1976, Sudan virus", 30); if (B.k > 66 * s) grey("mubende22", "Mubende 2022", 26);
		// towns, as small ticks
		for (const [nm, lon, lat, dx, al] of [["Bunia", 30.25, 1.56, 7, "left"], ["Beni", 29.47, 0.49, 7, "left"], ["Goma", 29.22, -1.68, 7, "left"]]) {
			const x = B.px(lon), y = B.py(lat); if (y > B.y + B.h - 8 * s) continue;
			ctx.fillStyle = P.halo; ctx.fillRect(x - 3.5 * s, y - 3.5 * s, 7 * s, 7 * s); ctx.fillStyle = C.ink; ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
			label(ctx, nm, x + dx * s, y + 4 * s, sm, C.ink, al, P, boxes);
		}
		label(ctx, "UGANDA", fit("UGANDA", B.px(31.45), mono, "center"), B.py(2.55), mono, C.ink3, "center", P, boxes);
		label(ctx, "DR CONGO", fit("DR CONGO", B.px(26.6), mono, "center"), B.py(1.55), mono, C.ink3, "center", P, boxes);
		// the two earlier Bundibugyo outbreaks, named
		const bu = OB[IDX["bundibug07"]], is = OB[IDX["isiro12"]];
		if (shown(bu, T) && shown(is, T) && !n26) {
			// one line ties the two, until the red arrives: together they are every earlier case of this virus
			const ax = B.px(is.lon), ay = B.py(is.lat), cx = B.px(bu.lon), cy = B.py(bu.lat), d = Math.hypot(cx - ax, cy - ay), ux = (cx - ax) / d, uy = (cy - ay) / d;
			ctx.beginPath(); ctx.moveTo(ax + ux * B.r(is), ay + uy * B.r(is)); ctx.lineTo(cx - ux * B.r(bu), cy - uy * B.r(bu));
			ctx.lineWidth = 3.2 * s; ctx.strokeStyle = P.halo; ctx.stroke(); ctx.lineWidth = 1.2 * s; ctx.strokeStyle = C.ink; ctx.setLineDash([4 * s, 3 * s]); ctx.stroke(); ctx.setLineDash([]);
		}
		if (shown(bu, T)) {
			const x = B.px(bu.lon) + B.r(bu) + 5 * s, y = B.py(bu.lat), tight = x + 112 * s > B.x + B.w;
			label(ctx, "Bundibugyo", x, y - 2 * s, bd, C.ink, "left", P, boxes); label(ctx, tight ? `2007 · ${bu.cases}` : `2007 · ${bu.cases} cases`, x, y + 13 * s, sm, C.ink, "left", P, boxes);
		}
		if (shown(is, T)) {
			const x = B.px(is.lon) - B.r(is) - 6 * s, y = B.py(is.lat); label(ctx, "Isiro", x, y - 2 * s, bd, C.ink, "right", P, boxes); label(ctx, `2012 · ${is.cases} cases`, x, y + 13 * s, sm, C.ink, "right", P, boxes);
			// the map says it too: the two rings are every earlier case
			if (!small && shown(bu, T) && (full || holding())) { const xr = B.px(is.lon) + 2 * s, yy = y + B.r(is) + 20 * s, t1 = `The two rings: ${BEF} people,`, t2 = "every earlier case of this virus"; label(ctx, t1, fit(t1, xr - ctx.measureText(t2).width, sm, "left") , yy, `600 ${11.5 * s}px ${C.sans}`, C.ink, "left", P, boxes); label(ctx, t2, fit(t2, xr - ctx.measureText(t2).width, sm, "left"), yy + 14 * s, sm, C.ink, "left", P, boxes); }
		}
		const be = OB[IDX["beni18"]];
		if (shown(be, T) > 300) {
			// 2018–20 lies under the red of 2026 (Beni is hit in both): its outline stays, and says so
			const Q = D.patch2018, qx = B.px(Q.lon), qy = B.py(Q.lat), qr = Q.radiusDeg * B.k;
			const t1 = `2018–20 · ${fmt(be.cases)} cases`, t2 = n26 > 2000 ? "of another virus, under the red" : "of another virus", ty = qy + (n26 > 2000 ? qr + 15 * s : 2 * s);
			if (ty + 14 * s > B.y + B.h - 6 * s && n26 > 2000) {
				const lx = qx - qr - 6 * s, ly = Math.min(qy + qr - 12 * s, B.y + B.h - 20 * s);
				label(ctx, t1, lx, ly, sm, C.ink, "right", P, boxes); label(ctx, t2, lx, ly + 14 * s, sm, C.ink, "right", P, boxes);
			} else {
				label(ctx, t1, fit(t1, qx, sm, "center"), ty, sm, C.ink, "center", P, boxes); label(ctx, t2, fit(t2, qx, sm, "center"), ty + 14 * s, sm, C.ink, "center", P, boxes);
			}
		}
		ctx.restore();
	}

	// the reading of a picked outbreak, as a chip beside it
	function reading() {
		if (sel < 0) return null;
		const o = OB[sel], where = o.group === "wa" ? `${o.place}, ${o.years}` : o === O26 ? "DR Congo, May to 15 Dec 2026" : `${o.place.split(",")[0]}, ${o.country}, ${o.years}`;
		const extra = "";
		return [o === O26 ? `${fmt(o.cases)} confirmed cases` : `${fmt(o.cases)} ${o.cases === 1 ? "case" : "cases"}`, `${where} · ${o.virus} · ${fmt(o.deaths)} died${o.group === "wa" ? extra : ""}`];
	}
	function readout() {
		const r = reading();
		return r || [SENTENCE, `As of 15 December 2026: ${fmt(NOW.cases)} confirmed cases and ${fmt(NOW.deaths)} deaths in eight provinces. Earlier outbreaks of the same virus: ${BEF} cases (CDC).`];
	}

	function draw(ctx, x, y, w, h, s, exporting, opts) {
		const P = pal(), head = opts && opts.head, gut = (opts && opts.gut) || 0;
		const wideAsp = (D.maps.wide.lon1 - D.maps.wide.lon0) / (D.maps.wide.lat1 - D.maps.wide.lat0);
		let top = y;
		if (exporting) {
			ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			const tall = h > w, fs = (tall ? 30 : 25) * s;
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink;
			const lines = balance(ctx, SENTENCE, tall ? w : w * 0.94);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * (1 + i * 1.16)));
			top = y + fs * (1 + (lines.length - 1) * 1.16) + 12 * s;
			ctx.font = `400 ${11 * s}px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.fillText(SMALL.toUpperCase(), x, top + 8 * s); top += 22 * s;
		}
		const H = y + h - top;
		let A, B;
		const EM = D.maps.east;
		if (!exporting && H < 500 * s) {
			// a small stage (the home page's pictures, a phone on its side): the close-up alone, with the two numbers on it
			const boxesB = [];
			B = map(ctx, "east", x, top, w, H, s, [28.3, 1.55], P);
			eastLabels(ctx, B, s, P, exporting, true, boxesB);
			const tx = x + Math.max(gut, 14 * s), big = `600 ${30 * s}px ${C.sans}`, sm = `500 ${13 * s}px ${C.sans}`;
			if (grow < 1) label(ctx, holding() ? String(BEF) : String(Math.max(1976, Math.floor(T))), tx, top + 38 * s, big, T >= S26[0][0] ? C.red : C.ink, "left", P, boxesB);
			else {
				label(ctx, fmt(NOW.cases), tx, top + 38 * s, big, C.red, "left", P, boxesB); label(ctx, "confirmed since May 2026", tx, top + 56 * s, sm, C.ink, "left", P, boxesB);
				label(ctx, String(BEF), tx, top + 92 * s, big, C.ink, "left", P, boxesB); label(ctx, "ever found with this virus before", tx, top + 110 * s, sm, C.ink, "left", P, boxesB);
			}
			if (sel >= 0) { const o = OB[sel], r = reading(), px = B.px(o.lon), py = B.py(o.lat); CD.label(ctx, px, py, r[0], r[1], s, { x: x + 4 * s, y: top + 2 * s, w: w - 8 * s, h: H - 4 * s }, px, boxesB); }
			return { A: B, B };
		}
		if (w > H * 1.25 && w > 700 * s) {
			// wide: the close-up at the right; at the left the tally under the title, and the long map along the bottom
			const bw = Math.min(w * 0.45, H * 0.98), bx = x + w - bw - gut, kB = Math.max(bw / (EM.lon1 - EM.lon0), H / (EM.lat1 - EM.lat0));
			const lw = bx - x - 16 * s - gut;
			const headBottom = head ? head.y + head.h + 14 * s : top + 2 * s;
			const th = tally(ctx, x + gut, headBottom, Math.min(lw, 560 * s), s, exporting, P, false, kB);
			const ah = Math.max(120 * s, Math.min(lw / wideAsp, y + h - headBottom - th - 12 * s));
			A = map(ctx, "wide", x + gut, y + h - ah, ah * wideAsp, ah, s, null, P);
			B = map(ctx, "east", bx, top, bw, H, s, [28.9, 1.45], P);
		} else {
			// tall: the tally, the close-up with both earlier outbreaks in its first screen, then the long map
			const kB = w / (EM.lon1 - EM.lon0);
			const th = tally(ctx, x + gut + 2 * s, top + 2 * s, w - 2 * gut - 4 * s, s, exporting, P, true, kB);
			const by = top + Math.max(th, 62 * s) + 10 * s, avail = y + h - by;
			const ah = Math.max(avail * 0.17, Math.min(w / wideAsp, avail - 5.3 * kB - 8 * s));   // the close-up first wants Haut-Uélé to the foot of Nord-Kivu
			const bh = Math.min(avail - ah - 8 * s, (3.75 - EM.lat0) * kB);
			B = map(ctx, "east", x, by, w, bh, s, [29.45, 3.75, true], P);
			A = map(ctx, "wide", x, by + bh + 8 * s, w, y + h - by - bh - 8 * s, s, null, P);
		}
		const boxesA = [], boxesB = [];
		wideLabels(ctx, A, s, P, boxesA); eastLabels(ctx, B, s, P, exporting, false, boxesB);
		// where the close-up sits on the long map
		const M = D.maps.east, fx0 = A.px(Math.max(M.lon0, 25.4)), fx1 = A.px(M.lon1), fy0 = A.py(Math.min(M.lat1, 5.0)), fy1 = A.py(Math.max(M.lat0, -2.2));
		ctx.lineWidth = 1 * s; ctx.strokeStyle = P.frame; ctx.setLineDash([3 * s, 3 * s]); ctx.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0); ctx.setLineDash([]);
		ctx.strokeRect(B.x + 0.5, B.y + 0.5, B.w - 1, B.h - 1);
		ctx.textBaseline = "alphabetic"; label(ctx, "EASTERN DR CONGO, CLOSE UP", B.x + 8 * s, B.y + B.h - 8 * s, `400 ${10.5 * s}px ${C.mono}`, night() ? C.ink2 : C.ink3, "left", P, boxesB);
		// a picked outbreak: its reading beside it
		if (sel >= 0 && !exporting) {
			const o = OB[sel], r = reading();
			const inB = o.lon > 25.6 && o.lon < 31.6 && o.lat > -1.6 && o.lat < 4.6 && o !== O26;
			const Mx = inB || (o === O26 && selFrom === "east") ? B : A;
			const px = Mx.px(o.lon), py = Mx.py(o.lat);
			const box = Mx === B
				? { x: B.x + 4 * s, y: B.y + 4 * s, w: B.w - 8 * s, h: B.h - 8 * s }
				: (A.w >= 260 * s
					? { x: A.x + 4 * s, y: Math.max(top + 2 * s, A.y - 40 * s), w: A.w - 8 * s, h: A.y + A.h - Math.max(top + 2 * s, A.y - 40 * s) - 4 * s }
					: { x: x + 4 * s, y: top + 2 * s, w: w - 8 * s, h: H - 4 * s });
			CD.label(ctx, px, py, r[0], r[1], s, box, px, Mx === B ? boxesB : boxesA);
		}
		return { A, B };
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let G0 = null, W = 0, Hh = 0, raf = 0, selFrom = "east";
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		G0 = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage), gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0 });
		CD.announce(readout().join(" "));
	}
	function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 24px ${C.sans}`, `500 12px ${C.sans}`, `400 12px ${C.sans}`, `400 11px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?o=gulu00 is one outbreak; nothing is the whole map
	const q = CD.state.get("o");
	if (q && q in IDX) sel = IDX[q];
	const finish = () => { grow = 1; T = TEND; };
	const pick = CD.selection({ initial: sel, key: "o", encode: i => OB[i].id, onChange: i => { sel = i; if (i >= 0) finish(); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G0) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			let best = -1, bd = 1e9;
			for (const Mx of [G0.B, G0.A]) {
				if (mx < Mx.x || mx > Mx.x + Mx.w || my < Mx.y || my > Mx.y + Mx.h) continue;
				for (let i = 0; i < N; i++) {
					const o = OB[i]; let d;
					if (o === O26) {
						// anywhere on the red provinces
						const lon = (mx - Mx.px(0)) / Mx.k, lat = -(my - Mx.py(0)) / Mx.k;
						d = lon > 27.2 && lon < 31.3 && lat > -2.1 && lat < 4.9 ? 14 : 1e9;
					} else if (o.group === "wa") {
						d = Math.hypot(mx - Mx.px(o.lon), my - Mx.py(o.lat)) - Math.max(0, 1.6 * Mx.k - 16);
					} else d = Math.hypot(mx - Mx.px(o.lon), my - Mx.py(o.lat)) - Math.min(18, Math.sqrt(o.n / (DENS * Math.PI)) * Mx.k * 0.6) + (isNow(o) ? 0 : 0);
					if (d < 24 && d < bd) { bd = d; best = i; selFrom = Mx.name; }
				}
				if (best >= 0) break;
			}
			return best;
		},
		step: (from, dir) => from < 0 ? (dir > 0 ? 0 : IDX.drc26) : Math.max(0, Math.min(N - 1, from + dir))
	});

	if (sel >= 0) finish();
	if (grow < 1) {
		const t0 = performance.now() + 500;
		const step = t => {
			if (sel < 0 && grow < 1) {
				const sec = Math.max(0, (t - t0) / 1000);
				SEC = sec; T = tAt(sec); grow = Math.min(0.999, sec / DUR);
				if (sec >= DUR + 0.5) finish();
			}
			paint(); if (grow < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}
	CD.exporter = {
		readout,
		ready: () => loaded,
		draw: (c, x, y, w, h, u) => {
			const g = grow, t = T, sv = sel; grow = 1; T = TEND; sel = -1;
			draw(c, x, y, w, h, u * 1.5, true, null);
			grow = g; T = t; sel = sv;
		}
	};
})();
