// 2026-12-19 — the Paraguay River rising through Asunción. The city from above as shaded relief
// (Copernicus GLO-30), flooded to the reading on the port's river staff: every pixel the river reaches
// at that level (a priority flood from the channel, staff zero 54.11 m above sea level), so the map is
// approximate. Beside it the staff itself, −2 to 10 m, with the great floods as notches and the 2024
// record low at its foot; today's water is the one red thing. Ten DMH ports down the river as small
// gauges. Opening (v2, after the first critic): the staff starts at the record low of 2 Nov 2024
// (−1.61 m, the map shows the channel alone), then two years later 4 Dec 2026 (4.75 m), then day by
// day to 18 Dec (7.70 m); then DMH's forecast for 24 Dec (8.75 m) appears, hatched. Main roads (OSM)
// lie under the water. Drag the staff, or arrow keys, to set any level (?m=8.75); tap a notch for that flood.
(function () {
	const C = CD.colors, D = window.DAY_DATA, M = D.map;
	const L = D.asuncion, DATES = D.dates, NOW = L[L.length - 1], FC = D.forecast.level;
	const LO = -2, HI = 10;                                 // the staff's span, metres
	const SENTENCE = "Two years after its lowest level on record, the Paraguay River at Asunción is expected to pass every flood since 1983 by 24 December.";
	const SMALL = "Asunción, Paraguay. Flooded area approximate. DMH, ANNP, Copernicus DEM, OSM.";
	const pretty = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
	const f2 = v => (v < 0 ? "−" : "") + Math.abs(v).toFixed(2);
	const night = () => document.documentElement.dataset.theme === "dark";
	const pal = () => night()
		? { land0: [26, 26, 25], land1: [88, 86, 80], river: [24, 52, 108], old: [40, 88, 170], rise: [96, 158, 236], fc: [150, 196, 250], fcEdge: [190, 222, 255], road: "rgba(230,226,218,0.32)", staff: "#1C1C1A", tick: "#D8D5CE", blueCss: "#5C93DA", cat: { normal: "#6E6B65", vigilance: "#C9A227", warning: "#D07A1E", critical: "#C2571B", disaster: "#8A5A3C" } }
		: { land0: [170, 166, 156], land1: [252, 251, 248], river: [26, 66, 140], old: [58, 112, 192], rise: [124, 172, 234], fc: [58, 112, 192], fcEdge: [16, 44, 104], road: "rgba(40,38,34,0.30)", staff: "#FFFFFF", tick: "#151515", blueCss: "#2F68B8", cat: { normal: "#A9A59D", vigilance: "#D9B23A", warning: "#D9822A", critical: "#C2571B", disaster: "#7A4A2C" } };

	// the flood raster
	const img = new Image();
	let RW = 0, RH = 0, CODE = null, SH = null, ready = false;
	const loaded = new Promise(res => {
		img.onload = () => {
			RW = img.naturalWidth; RH = img.naturalHeight;
			const c = document.createElement("canvas"); c.width = RW; c.height = RH;
			const x = c.getContext("2d"); x.drawImage(img, 0, 0);
			const d = x.getImageData(0, 0, RW, RH).data;
			CODE = new Uint8Array(RW * RH); SH = new Uint8Array(RW * RH);
			for (let i = 0; i < RW * RH; i++) { CODE[i] = d[i * 4]; SH[i] = d[i * 4 + 1]; }
			ready = true; res(); schedule();
		};
		img.onerror = () => res();
		img.src = M.file;
	});
	const land = document.createElement("canvas"), lctx = land.getContext("2d");
	const off = document.createElement("canvas"), octx = off.getContext("2d");
	let offKey = "", landKey = "";
	// the land: hillshade in the paper's tones, once per theme
	function paintLand() {
		const P = pal(), key = night() ? "n" : "d";
		if (key === landKey) return;
		landKey = key;
		if (land.width !== RW) { land.width = RW; land.height = RH; }
		const id = lctx.createImageData(RW, RH), o = id.data, l0 = P.land0, l1 = P.land1;
		for (let i = 0, j = 0; i < RW * RH; i++, j += 4) {
			const t = SH[i] / 255;
			o[j] = l0[0] + (l1[0] - l0[0]) * t; o[j + 1] = l0[1] + (l1[1] - l0[1]) * t; o[j + 2] = l0[2] + (l1[2] - l0[2]) * t; o[j + 3] = 255;
		}
		lctx.putImageData(id, 0, 0);
	}
	// the water at this level (transparent on dry land), and the forecast's reach hatched
	function rasterize(level) {
		const P = pal(), showFc = grow >= 1 && sel < 0;
		const key = level.toFixed(3) + (night() ? "n" : "d") + (showFc ? "f" : "");
		if (key === offKey) return;
		offKey = key;
		if (off.width !== RW) { off.width = RW; off.height = RH; }
		const id = octx.createImageData(RW, RH), o = id.data;
		const lc = Math.round((level - LO) / 0.05), c475 = Math.round((L[0] - LO) / 0.05), cfc = Math.round((FC - LO) / 0.05);
		for (let i = 0, j = 0; i < RW * RH; i++, j += 4) {
			const c = CODE[i];
			let col;
			if (c === 0) col = P.river;
			else if (c <= lc && c !== 255) col = c <= c475 ? P.old : P.rise;
			else {
				if (showFc && c <= cfc && c !== 255) {
					const x = i % RW, y = (i / RW) | 0, f = P.fc;
					// the edge of the forecast's reach, solid; inside it, hatching
					const out = q => q < 0 || q >= RW * RH || CODE[q] > cfc;
					const edge = (x > 1 && (out(i - 1) || out(i - 2))) || (x < RW - 2 && (out(i + 1) || out(i + 2))) || out(i - RW) || out(i + RW) || out(i - 2 * RW) || out(i + 2 * RW);
					const e = P.fcEdge;
					if (edge) { o[j] = e[0]; o[j + 1] = e[1]; o[j + 2] = e[2]; o[j + 3] = 255; }
					else if ((x + y) % 3 < 1) { o[j] = f[0]; o[j + 1] = f[1]; o[j + 2] = f[2]; o[j + 3] = 255; }
				}
				continue;
			}
			// water keeps a trace of the relief
			const t = 0.9 + 0.1 * SH[i] / 255;
			o[j] = col[0] * t; o[j + 1] = col[1] * t; o[j + 2] = col[2] * t; o[j + 3] = 255;
		}
		octx.putImageData(id, 0, 0);
	}

	// the pixel the forecast newly floods nearest Chacarita, on the city's bank (found once)
	let FCP;
	function fcPt() {
		if (FCP !== undefined) return FCP;
		if (!CODE) return null;
		const lc = Math.round((NOW - LO) / 0.05), cfc = Math.round((FC - LO) / 0.05);
		const ch = D.labels.find(l => l.name === "Chacarita");
		const cx = (ch.lon - M.w) / (M.e - M.w) * RW, cy = (M.n - ch.lat) / (M.n - M.s) * RH;
		let best = 1e18; FCP = null;
		for (let y = 0; y < RH; y++) for (let x = Math.floor(cx) - 10; x < RW; x++) {      // east of Chacarita's longitude, less 10 px
			if (x < 0) continue;
			const c = CODE[y * RW + x];
			if (c > lc && c <= cfc) { const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < best) { best = d; FCP = [x, y]; } }
		}
		return FCP;
	}
	// map geometry: lon/lat to raster pixels; x is shrunk by cos(lat) when drawn
	const KX = Math.cos(25.29 * Math.PI / 180);
	const rx = lon => (lon - M.w) / (M.e - M.w) * RW, ry = lat => (M.n - lat) / (M.n - M.s) * RH;
	const FOCUS = { lon: -57.625, lat: -25.283 };              // the bay and the riverside of the centre

	// ---- state ----
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let grow = reduced ? 1 : 0, dayF = reduced ? L.length - 1 : 0;   // opening: fractional index into the daily readings
	let sel = -1;                                             // pinned level: cm + 1000
	const NOTCH = [{ y: 1983, v: 9.01, lab: "1983", note: "the record" }, { y: 1992, v: 8.55, lab: "1992" }, { y: 2015, v: 7.88, lab: "2015" }, { y: 2019, v: 7.58, lab: "2019" }];
	const LOW = { y: 2024, v: -1.61 };
	// the opening: the record low of 2 Nov 2024, then two years later the readings of December 2026
	const T_LOW = 1600, T_JUMP = 1200, PER = 330;
	let tOpen = reduced ? 1e9 : 0;
	const easeIO = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
	const openPhase = () => tOpen < T_LOW ? 0 : tOpen < T_LOW + T_JUMP ? 1 : 2;
	const openLevel = () => openPhase() === 0 ? LOW.v : openPhase() === 1 ? LOW.v + (L[0] - LOW.v) * easeIO((tOpen - T_LOW) / T_JUMP) : lerpDay(dayF);
	const openDate = () => openPhase() === 0 || (openPhase() === 1 && tOpen < T_LOW + T_JUMP * 0.5) ? "2 Nov 2024" : pretty(DATES[Math.min(L.length - 1, Math.floor(dayF))]).replace(" December", " Dec");
	const levelNow = () => sel >= 0 ? (sel - 1000) / 100 : (grow >= 1 ? NOW : openLevel());
	function lerpDay(f) { const i = Math.floor(f), t = f - i; return i >= L.length - 1 ? NOW : L[i] + (L[i + 1] - L[i]) * t; }
	const YMAX = D.yearMax;

	function reading(v) {
		const above = YMAX.filter(m => m < v - 1e-9).length, n = YMAX.length;
		const di = L.findIndex(x => Math.abs(x - v) < 0.005);
		if (Math.abs(v - FC) < 0.005) return [`${f2(v)} m`, "DMH’s forecast for 24 December: above every flood since 1983."];
		if (di >= 0) return [`${f2(v)} m`, `The river on ${pretty(DATES[di])}.`];
		const nt = NOTCH.find(x => Math.abs(x.v - v) < 0.005);
		if (nt) return [`${f2(v)} m`, nt.y === 1983 ? "The record, 29 May 1983." : `The flood of ${nt.y}.`];
		if (Math.abs(v - LOW.v) < 0.005) return ["−1.61 m", "The lowest on record, 2 November 2024."];
		if (v > 9.01) return [`${f2(v)} m`, "Higher than the 1983 record."];
		if (v < 0) return [`${f2(v)} m`, "Below the staff’s zero, as every year from 2020 to 2025 did at its lowest."];
		return [`${f2(v)} m`, above === 0 ? "Lower than every year’s high since 1980." : `Higher than the year’s peak in ${above} of the ${n} years since 1980.`];
	}
	const readout = () => sel < 0 ? [SENTENCE] : reading((sel - 1000) / 100);

	// ---- drawing helpers ----
	function halo(ctx, str, x, y, s, col) {
		ctx.save(); ctx.strokeStyle = col || C.paper; ctx.lineWidth = 4 * s; ctx.lineJoin = "round"; ctx.strokeText(str, x, y); ctx.restore();
		ctx.fillText(str, x, y);
	}
	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}

	// the map in the box, covering it, with the focus at (fx, fy)
	function map(ctx, X, Y, W, H, fx, fy, s, exp, avoid) {
		if (!ready) return null;
		const P = pal(), v = levelNow();
		paintLand(); rasterize(v);
		const mw = RW * KX, mh = RH;
		const k = Math.max(W / mw, H / mh);
		let ox = fx - rx(FOCUS.lon) * KX * k, oy = fy - ry(FOCUS.lat) * k;
		ox = Math.min(X, Math.max(X + W - mw * k, ox)); oy = Math.min(Y, Math.max(Y + H - mh * k, oy));
		ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
		ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
		ctx.drawImage(land, ox, oy, mw * k, mh * k);
		// main roads, under the water
		ctx.strokeStyle = P.road; ctx.lineCap = "round"; ctx.lineJoin = "round";
		[2, 1].forEach(cls => {
			ctx.lineWidth = (cls === 1 ? 1.6 : 0.9) * s * Math.min(1.6, Math.max(0.8, k / 1.6));
			ctx.beginPath();
			D.roads.forEach(r => {
				if (r[0] !== cls) return;
				for (let i = 1; i < r.length; i += 2) {
					const x = ox + r[i] / 4 * KX * k, y = oy + r[i + 1] / 4 * k;
					if (i === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
				}
			});
			ctx.stroke();
		});
		ctx.drawImage(off, ox, oy, mw * k, mh * k);
		const px = lon => ox + rx(lon) * KX * k, py = lat => oy + ry(lat) * k;
		// the places
		ctx.restore();
		const boxes = avoid ? avoid.slice() : [];
		const place = (t, x, y, font, col, pad) => {
			ctx.font = font;
			const tw = ctx.measureText(t).width, fh = parseFloat(font.match(/([\d.]+)px/)[1]);
			if (x < X - tw / 4 || x > X + W + tw / 4 || y < Y + 10 * s || y > Y + H - 10 * s) return;
			x = Math.max(X + tw / 2 + 4 * s, Math.min(X + W - tw / 2 - 4 * s, x));
			const b = [x - tw / 2 - 3 * s, y - fh * 0.75, x + tw / 2 + 3 * s, y + fh * 0.75];
			if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return;
			boxes.push(b);
			ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle";
			halo(ctx, t, x, y, s);
		};
		const labels = extra => {
		ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
		(extra || []).forEach(b => boxes.push(b));
		const city = D.labels.find(l => l.name === "Chacarita"), zc = D.labels.find(l => l.name === "Zeballos Cué");
		// where the forecast adds water nearest the city's riverside: a marker, labelled
		if (grow >= 1 && sel < 0 && fcPt()) {
			const q = fcPt(), fx0 = ox + (q[0] + 0.5) * KX * k, fy0 = oy + (q[1] + 0.5) * k;
			if (fx0 > X && fx0 < X + W && fy0 > Y && fy0 < Y + H) {
				ctx.strokeStyle = pal().blueCss; ctx.fillStyle = C.paper; ctx.lineWidth = Math.max(1.5, 2 * s);
				ctx.beginPath(); ctx.arc(fx0, fy0, 5 * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
				ctx.font = `600 ${11.5 * s * TS}px ${C.sans}`; ctx.fillStyle = pal().blueCss; ctx.textBaseline = "middle";
				const ft = "BY 24 DEC, FORECAST", tw = ctx.measureText(ft).width;
				const rightBox = [fx0 + 6 * s, fy0 - 9 * s, fx0 + 12 * s + tw, fy0 + 9 * s];
				const flip = rightBox[2] > X + W - 4 * s || boxes.some(o => rightBox[0] < o[2] && rightBox[2] > o[0] && rightBox[1] < o[3] && rightBox[3] > o[1]);
				ctx.textAlign = flip ? "right" : "left";
				halo(ctx, ft, flip ? fx0 - 9 * s : fx0 + 9 * s, fy0, s);
				boxes.push(flip ? [fx0 - 12 * s - tw, fy0 - 9 * s, fx0 + 6 * s, fy0 + 9 * s] : [fx0 - 6 * s, fy0 - 9 * s, fx0 + 12 * s + tw, fy0 + 9 * s]);
			}
		}
		place("ASUNCIÓN", px((city.lon + zc.lon) / 2), py((city.lat + zc.lat) / 2), `600 ${(exp ? 20 : 17) * s * TS}px ${C.sans}`, C.ink);
		if (W > 700 * s || exp) place("Río Paraguay", px(D.riverLabel.lon), py(D.riverLabel.lat), `italic 500 ${13 * s * TS}px ${C.sans}`, C.ink);
		D.labels.forEach(l => place(l.name.toUpperCase(), px(l.lon), py(l.lat), `600 ${11.5 * s * TS}px ${C.sans}`, C.ink2));
		ctx.restore();
		};
		return { px, py, k, labels };
	}

	// the river staff: a tall white ruler from LO to HI metres, water to the level
	function staff(ctx, X, Y, W, H, s, exp) {
		const P = pal(), v = levelNow();
		const yAt = m => Y + H - (m - LO) / (HI - LO) * H;
		const BR = 20 * s;                                        // room right of the ruler for the swing
		const sw = Math.min(30 * s, W * 0.3), sx = X + W - sw - BR;   // the ruler near the box's right
		// ruler body
		ctx.fillStyle = P.staff; ctx.fillRect(sx, Y, sw, H);
		ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1, s); ctx.strokeRect(sx + 0.5, Y + 0.5, sw - 1, H - 1);
		// E-pattern: alternate 10 cm blocks on the left half, a long bar each metre
		ctx.fillStyle = P.tick;
		for (let c = LO * 10; c < HI * 10; c++) {
			const y0 = yAt((c + 1) / 10), y1 = yAt(c / 10);
			if (c % 2 === 0) ctx.fillRect(sx + 2 * s, y0, sw * 0.42, y1 - y0);
			if (c % 10 === 0) ctx.fillRect(sx + 2 * s, y1 - Math.max(1, s), sw - 4 * s, Math.max(1.5, 1.5 * s));
		}
		// metre numbers on the right half
		ctx.font = `600 ${Math.min(12 * s, sw * 0.4)}px ${C.mono}`; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillStyle = C.ink;
		for (let m = LO + 1; m < HI; m++) ctx.fillText(String(m).replace("-", "−"), sx + sw - 3 * s, yAt(m) - 6 * s);
		// water on the staff
		const yw = yAt(Math.max(LO, Math.min(HI, v)));
		ctx.fillStyle = `rgba(${P.rise.join(",")},0.55)`; ctx.fillRect(sx, yw, sw, Y + H - yw);
		// the forecast, dashed
		if (grow >= 1) {
			ctx.strokeStyle = P.blueCss; ctx.lineWidth = Math.max(1.5, 2 * s); ctx.setLineDash([4 * s, 3 * s]);
			const yf = Math.round(yAt(FC)) + 0.5;
			ctx.beginPath(); ctx.moveTo(sx - 4 * s, yf); ctx.lineTo(sx + sw, yf); ctx.stroke(); ctx.setLineDash([]);
		}
		// notches to the left of the staff
		const lx = sx - 6 * s, fz = 11.5 * s * TS;
		const marks = NOTCH.map(n => ({ v: n.v, a: n.lab, b: f2(n.v), col: C.ink2 }));
		if (grow >= 1 || openPhase() > 0) marks.push({ v: LOW.v, a: "2 Nov 2024", b: "−1.61 lowest ever", col: C.ink, strong: true });
		if (grow >= 1) marks.push({ v: FC, a: "24 Dec", b: "8.75 forecast", col: P.blueCss, strong: true });
		// between the two real readings (2 Nov 2024 and 4 Dec 2026) the water moves, but no number is shown
		const between = sel < 0 && grow < 1 && openPhase() === 1;
		// while the days run the water glides, but the label is the shown day's own reading
		const shownV = sel < 0 && grow < 1 && openPhase() === 2 ? L[Math.min(L.length - 1, Math.floor(dayF))] : v;
		marks.push({ v: v, a: sel >= 0 || between ? "" : (grow >= 1 ? "18 Dec" : openDate()), b: between ? "" : `${f2(shownV)} m`, col: C.red, strong: true, now: true });
		// lay labels out top to bottom without overlap
		const placed = marks.map(m => ({ ...m, y: yAt(m.v) })).sort((a, b) => a.y - b.y);
		const gap = (a, b) => fz * (a.now || b.now ? 3.0 : 2.4);
		for (let i = 1; i < placed.length; i++) if (placed[i].y - placed[i - 1].y < gap(placed[i - 1], placed[i])) placed[i].y = placed[i - 1].y + gap(placed[i - 1], placed[i]);
		if (placed.length && placed[placed.length - 1].y > Y + H - 4 * s) placed[placed.length - 1].y = Y + H - 4 * s;
		for (let i = placed.length - 2; i >= 0; i--) if (placed[i + 1].y > Y + H - 4 * s && placed[i].y > placed[i + 1].y - gap(placed[i], placed[i + 1])) placed[i].y = placed[i + 1].y - gap(placed[i], placed[i + 1]);
		ctx.textAlign = "right";
		placed.forEach(m => {
			const ym = yAt(m.v);
			ctx.strokeStyle = m.col; ctx.lineWidth = m.now ? Math.max(2, 3 * s) : Math.max(1, 1.2 * s);
			ctx.beginPath(); ctx.moveTo(sx + (m.now ? sw : sw * 0.5), Math.round(ym) + 0.5); ctx.lineTo(sx, Math.round(ym) + 0.5);
			ctx.lineTo(lx, m.y); ctx.stroke();
			ctx.fillStyle = m.col;
			ctx.font = `${m.strong ? 600 : 500} ${m.now ? fz * 1.5 : fz * 1.1}px ${C.sans}`; ctx.textBaseline = "alphabetic";
			halo(ctx, m.b, lx - 4 * s, m.y + (m.now ? fz * 0.5 : fz * 0.35), s);
			if (m.a) { ctx.font = `400 ${fz}px ${C.mono}`; ctx.fillStyle = m.now ? C.red : C.ink2; halo(ctx, m.a.toUpperCase(), lx - 4 * s, m.y - (m.now ? fz * 1.2 : fz * 0.95), s); }
		});
		// a grip on the water line, so the staff reads as something to drag
		if (!exp && grow >= 1) {
			const gy = yAt(Math.max(LO, Math.min(HI, v))), gx = sx + sw / 2, gr = 7 * s;
			ctx.fillStyle = C.paper; ctx.strokeStyle = C.red; ctx.lineWidth = Math.max(1.5, 2 * s);
			ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
			ctx.beginPath(); ctx.moveTo(gx - 3 * s, gy - 1.5 * s); ctx.lineTo(gx, gy - 4.5 * s); ctx.lineTo(gx + 3 * s, gy - 1.5 * s);
			ctx.moveTo(gx - 3 * s, gy + 1.5 * s); ctx.lineTo(gx, gy + 4.5 * s); ctx.lineTo(gx + 3 * s, gy + 1.5 * s); ctx.stroke();
		}
		// the swing since the record low, as a bracket beside the ruler
		if (grow >= 1 && sel < 0) {
			const bx = sx + sw + 7 * s, y0 = yAt(LOW.v), y1 = yAt(NOW);
			ctx.strokeStyle = C.red; ctx.lineWidth = Math.max(1.2, 1.5 * s);
			ctx.beginPath(); ctx.moveTo(bx - 4 * s, y0); ctx.lineTo(bx, y0); ctx.lineTo(bx, y1); ctx.lineTo(bx - 4 * s, y1); ctx.stroke();
			ctx.save(); ctx.translate(bx + 5 * s, (y0 + y1) / 2); ctx.rotate(Math.PI / 2);
			ctx.font = `600 ${11.5 * s * TS}px ${C.mono}`; ctx.fillStyle = C.red; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
			ctx.fillText(`+${D.swing.toFixed(2)} M SINCE NOV 2024`, 0, 0);
			ctx.restore();
		}
		return { sx, sw, Y, H, yAt, mAt: y => LO + (Y + H - y) / H * (HI - LO), placed };
	}

	// ten ports down the river, north to south: a small gauge each, filled to 18 Dec, coloured by DMH's level
	function ports(ctx, X, Y, W, H, s, exp) {
		const P = pal(), n = D.ports.length, fz = 11.5 * s * TS;
		const keyH = fz * 3.5, gw = W / n, bw = Math.min(14 * s, gw * 0.42);
		const top = Y + keyH + 4 * s, bot = Y + H - fz * 1.6, yAt = m => bot - (m - 0) / 10 * (bot - top);
		// the key: what the colours and the blue tick mean
		ctx.font = `400 ${fz}px ${C.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
		ctx.fillStyle = C.ink; ctx.fillText("PORTS DOWN THE RIVER, NORTH TO SOUTH", X, Y + fz * 0.6);
		let kx = X; const ky = Y + fz * 2.2, sq = 9 * s * TS;
		[["disaster", "DISASTER"], ["critical", "CRITICAL"], ["normal", "LOWER"]].forEach(([c, t]) => {
			ctx.fillStyle = P.cat[c]; ctx.fillRect(kx, ky - sq / 2, sq, sq); kx += sq + 5 * s;
			ctx.fillStyle = C.ink2; ctx.fillText(t, kx, ky); kx += ctx.measureText(t).width + 12 * s;
		});
		ctx.strokeStyle = P.blueCss; ctx.lineWidth = Math.max(1.5, 2 * s);
		ctx.beginPath(); ctx.moveTo(kx, Math.round(ky) + 0.5); ctx.lineTo(kx + sq * 1.4, Math.round(ky) + 0.5); ctx.stroke(); kx += sq * 1.4 + 5 * s;
		ctx.fillStyle = C.ink2; ctx.fillText(W > 420 * s ? "24 DEC FORECAST" : "24 DEC", kx, ky);
		D.ports.forEach((p, i) => {
			const cx = X + gw * i + gw / 2, v = p.levels[p.levels.length - 1], asu = p.name === "Asunción";
			ctx.fillStyle = C.rule; ctx.fillRect(cx - bw / 2, top, bw, bot - top);
			ctx.fillStyle = P.cat[p.category === "disaster" || p.category === "critical" ? p.category : "normal"]; ctx.fillRect(cx - bw / 2, yAt(v), bw, bot - yAt(v));
			if (p.forecast24 && grow >= 1) {
				ctx.strokeStyle = P.blueCss; ctx.lineWidth = Math.max(1.5, 2 * s);
				ctx.beginPath(); ctx.moveTo(cx - bw / 2 - 3 * s, Math.round(yAt(p.forecast24)) + 0.5); ctx.lineTo(cx + bw / 2 + 3 * s, Math.round(yAt(p.forecast24)) + 0.5); ctx.stroke();
			}
			if (asu) { ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1, 1.2 * s); ctx.strokeRect(cx - bw / 2 - 2 * s, top - 2 * s, bw + 4 * s, bot - top + 4 * s); }
		});
		// names: every port where there is room, else the two ends and Asunción
		ctx.textBaseline = "alphabetic";
		const roomy = gw > 60 * s;
		D.ports.forEach((p, i) => {
			const cx = X + gw * i + gw / 2, asu = p.name === "Asunción", end = i === 0 || i === n - 1;
			if (!roomy && !asu && !end) return;
			ctx.font = `${asu ? 600 : 400} ${fz * 0.95}px ${C.sans}`; ctx.fillStyle = asu ? C.ink : C.ink2;
			ctx.textAlign = i === 0 && !roomy ? "left" : i === n - 1 && !roomy ? "right" : "center";
			const tx = i === 0 && !roomy ? cx - bw / 2 : i === n - 1 && !roomy ? cx + bw / 2 : cx;
			const nm = roomy ? p.name.replace("Isla ", "I. ").replace("Fuerte ", "F. ").replace("Bahía ", "B. ") : (end ? (i === 0 ? "Bahía Negra, N" : "Pilar, S") : p.name);
			if (!roomy && end) { ctx.font = `400 ${fz * 0.95}px ${C.sans}`; }
			ctx.fillText(nm, tx, bot + fz * 1.35);
		});
		// what the strip is, between the end names
		ctx.font = `400 ${fz * 0.95}px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "center";

		return { X, Y, W, H, gw, n };
	}

	let TS = 1;
	// the families, on the map near the southern bañado
	function people(ctx, G, X, Y, W, H, s) {
		if (!G || grow < 1) return [];
		const l = D.labels.find(x => x.name === "Bañado Tacumbú");
		let x = G.px(l.lon) + 30 * s, y = G.py(l.lat) + 26 * s;
		const fz = (W < 300 * s ? 12 : 13.5) * s * TS;
		ctx.font = `600 ${fz * 1.25}px ${C.sans}`;
		const a = D.families.displaced.toLocaleString("en-US") + " families";
		ctx.font = `400 ${fz}px ${C.sans}`;
		const b = W < 300 * s ? "in shelters by 18 Dec" : "moved to 146 shelters by 18 Dec";
		const w = Math.max(ctx.measureText(b).width, ctx.measureText(a).width * 1.3);
		x = Math.max(X + 8 * s, Math.min(X + W - w - 8 * s, x)); y = Math.max(Y + 30 * s, Math.min(Y + H - 30 * s, y));
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = C.ink;
		ctx.font = `600 ${fz * 1.25}px ${C.sans}`; halo(ctx, a, x, y, s);
		ctx.font = `400 ${fz}px ${C.sans}`; halo(ctx, b, x, y + fz * 1.35, s);
		return [[x - 4 * s, y - fz * 1.3, x + w + 4 * s, y + fz * 1.8]];
	}

	// a key for the blues, small
	function key(ctx, X, Y, s) {
		if (grow < 1 && openPhase() < 2) return 0;
		const P = pal(), fz = 11.5 * s * TS, sq = 10 * s * TS;
		const items = [[P.old, "UNDER WATER BY 4 DEC"], [P.rise, "SINCE 4 DEC"]];
		if (grow >= 1 && sel < 0) items.push([P.fc, "BY 24 DEC, FORECAST"]);
		ctx.font = `400 ${fz}px ${C.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
		// a paper backing, so the key reads over the hatching
		const kw = Math.max(...items.map(([, t]) => ctx.measureText(t).width)) + sq + 16 * s;
		ctx.fillStyle = C.paper; ctx.globalAlpha = 0.82; ctx.fillRect(X - 6 * s, Y - fz, kw + 6 * s, items.length * fz * 1.6 + 4 * s); ctx.globalAlpha = 1;
		items.forEach(([c, t], i) => {
			const y = Y + i * fz * 1.6;
			if (i === 2) {
				// the forecast's reach is hatched on the map, so its swatch is too
				ctx.save(); ctx.beginPath(); ctx.rect(X, y - sq / 2, sq, sq); ctx.clip();
				ctx.strokeStyle = `rgb(${c.join(",")})`; ctx.lineWidth = Math.max(1.5, 2 * s);
				for (let d = -sq; d < sq * 2; d += 4 * s) { ctx.beginPath(); ctx.moveTo(X + d, y + sq / 2); ctx.lineTo(X + d + sq, y - sq / 2); ctx.stroke(); }
				ctx.restore();
			} else { ctx.fillStyle = `rgb(${c.join(",")})`; ctx.fillRect(X, y - sq / 2, sq, sq); }
			ctx.fillStyle = C.ink; halo(ctx, t, X + sq + 6 * s, y, s);
		});
		return items.length * fz * 1.6;
	}

	// the running date and level of the opening, or the pinned reading
	function slot(ctx, X, Y, Wd, s, big) {
		const v = levelNow();
		const op = openPhase();
		const [a, t] = sel >= 0 ? reading(v) : (grow < 1 ? (op === 0 ? ["−1.61 m", "2 November 2024: the lowest the river has ever been here."] : op === 1 ? ["Two years later", ""] : [`${f2(L[Math.min(L.length - 1, Math.floor(dayF))])} m`, `The river on ${pretty(DATES[Math.min(L.length - 1, Math.floor(dayF))])} 2026.`]) : null) || [null, null];
		if (!a) return 0;
		const fz = (big ? 40 : 28) * s * TS, lh = (big ? 21 : 18) * s * TS;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = sel >= 0 ? C.ink : C.red; halo(ctx, a, X, Y + fz * 0.9, s);
		ctx.font = `400 ${(big ? 16 : 14.5) * s * TS}px ${C.sans}`; ctx.fillStyle = C.ink;
		const ls = t ? wrap(ctx, t, Wd) : [];
		ls.forEach((l, k) => halo(ctx, l, X, Y + fz * 0.9 + 8 * s + lh * 0.9 + k * lh, s));
		return fz + 8 * s + lh * ls.length;
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		ctx.fillStyle = C.paper; ctx.fillRect(x, y, w, h);
		if (!page) {
			// a shared image: the sentence over the map (16:9) or in a top band (4:5), the staff at the right, one source line
			TS = 1.3;
			const wide = w > h * 1.3, stW = (wide ? 0.2 : 0.3) * w, smH = 26 * s;
			if (wide) {
				// the sentence on a paper panel at top left; the map's names keep out of it
				const tw = w * 0.4, fs = Math.max(22 * s, Math.min(38 * s, w / 30));
				ctx.font = `600 ${fs}px ${C.sans}`;
				const lines = wrap(ctx, SENTENCE, tw - 24 * s);
				const ph = lines.length * fs * 1.16 + 22 * s + 3 * 11.5 * s * TS * 1.6;
				const G = map(ctx, x, y, w, h - smH, x + (w - stW) * 0.62, y + (h - smH) * 0.58, s, true, [[x, y, x + tw, y + ph + 10 * s], [x + w - stW - 10 * s, y, x + w, y + h]]);
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.86; ctx.fillRect(x + w - stW - 10 * s, y, stW + 10 * s, h - smH); ctx.globalAlpha = 1;
				staff(ctx, x + w - stW, y + 8 * s, stW, h - smH - 16 * s, s, true);
				ctx.font = `600 ${fs}px ${C.sans}`;
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.92; ctx.fillRect(x, y, tw, ph + 10 * s); ctx.globalAlpha = 1;
				ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				lines.forEach((l, i) => ctx.fillText(l, x + 12 * s, y + 8 * s + fs * 0.9 + i * fs * 1.16));
				key(ctx, x + 12 * s, y + 8 * s + lines.length * fs * 1.16 + 14 * s, s);
				if (G) G.labels(people(ctx, G, x, y, w - stW, h - smH, s));
			} else {
				// 4:5: sentence in a clean top band so the map and Asunción stay unobstructed
				const fs = Math.max(22 * s, Math.min(34 * s, w / 22));
				ctx.font = `600 ${fs}px ${C.sans}`;
				const lines = wrap(ctx, SENTENCE, w);
				const headH = lines.length * fs * 1.16 + 14 * s;
				ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.9 + i * fs * 1.16));
				const my = y + headH, mapH = h - smH - headH, kh = 3 * 11.5 * s * TS * 1.6 + 18 * s;
				const G = map(ctx, x, my, w, mapH, x + (w - stW) * 0.54, my + mapH * 0.48, s, true, [[x, my, x + 230 * s, my + kh], [x + w - stW - 10 * s, my, x + w, my + mapH]]);
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.86; ctx.fillRect(x + w - stW - 10 * s, my, stW + 10 * s, mapH); ctx.globalAlpha = 1;
				staff(ctx, x + w - stW, my + 8 * s, stW, mapH - 16 * s, s, true);
				key(ctx, x + 12 * s, my + 18 * s, s);
				if (G) G.labels(people(ctx, G, x, my, w - stW, mapH, s));
			}
			ctx.fillStyle = C.paper; ctx.fillRect(x, y + h - smH, w, smH);
			ctx.font = `400 ${11.5 * s * TS}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.fillText(SMALL, x, y + h - 4 * s);
			TS = 1;
			return null;
		}
		const head = page.head, gut = Math.max(16 * s, page.gut);
		if (head && w >= 1000 * s) {
			// wide: the map fills the stage; the staff stands at the right; the ports and key under the title
			const stW = 200 * s;
			const cardH0 = (sel >= 0 || grow < 1 ? 110 : 0) * s + 3 * 11.5 * 1.6 * s + 12 * s + 130 * s + 24 * s;
			const G = map(ctx, x, y, w, h, x + head.x + head.w + (w - stW - head.x - head.w) * 0.42, y + h * 0.5, s, false, [[x, y, head.x + head.w + 24 * s, y + h], [x + w - stW - 10 * s, y, x + w, y + h]]);
			ctx.fillStyle = C.paper; ctx.globalAlpha = 0.86; ctx.fillRect(x + w - stW - 10 * s, y, stW + 10 * s, h); ctx.globalAlpha = 1;
			const cardX = head.x, cardY = head.y + head.h + 18 * s, cardW = head.w;
			// a paper card under the title for the reading, the key and the ports
			const cardH = (sel >= 0 || grow < 1 ? 110 : 0) * s + 3 * 11.5 * 1.6 * s + 12 * s + 130 * s + 24 * s;
			{
				const cw = cardX + cardW + 24 * s - x;
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x, y, cw, h); ctx.globalAlpha = 1;
			}
			let cy = cardY;
			cy += slot(ctx, cardX, cy, cardW, s, true); if (sel >= 0 || grow < 1) cy += 18 * s;
			cy += key(ctx, cardX, cy + 6 * s, s) + 12 * s;
			ports(ctx, cardX, cy, cardW, 150 * s, s, false);
			if (G) G.labels(people(ctx, G, x + cardW + 40 * s, y, w - stW - cardW - 40 * s, h, s));
			const S = staff(ctx, x + w - stW, y + 16 * s, stW - gut, h - 32 * s, s, false);
			return { S, G };
		}
		// phone and tablet: map on top with the staff over its right edge; ports underneath
		const portH = h < 420 * s ? 0 : 132 * s, mapH = h - portH, stW = Math.min(150 * s, w * 0.4);
		const G = map(ctx, x, y, w, mapH, x + (w - stW) * 0.5, y + mapH * 0.5, s, false, [[x + w - stW - 6 * s, y, x + w, y + mapH], [x, y, x + 200 * s, y + (sel >= 0 || grow < 1 ? 160 : 70) * s]]);
		ctx.fillStyle = C.paper; ctx.globalAlpha = 0.86; ctx.fillRect(x + w - stW - 6 * s, y, stW + 6 * s, mapH); ctx.globalAlpha = 1;
		const S = staff(ctx, x + w - stW, y + 10 * s, stW - gut * 0.6, mapH - 20 * s, s, false);
		let cy = y + 10 * s;
		const hh = slot(ctx, x + gut, cy, w - stW - 2 * gut, s, false);
		key(ctx, x + gut, cy + (hh ? hh + 24 * s : 6 * s), s);
		if (G) G.labels(people(ctx, G, x, y + mapH * 0.35, w - stW - 12 * s, mapH * 0.65, s));
		if (portH) ports(ctx, x + gut, y + mapH + 8 * s, w - 2 * gut, portH - 12 * s, s, false);
		return { S, G };
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let G0 = null, W = 0, Hh = 0, raf = 0;
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		G0 = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage), gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0, dpr });
		CD.announce(readout().join(" "));
	}
	function schedule() { if (!raf) raf = requestAnimationFrame(paint); }
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `500 13px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`, `italic 500 13px ${C.sans}`, `600 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", () => { offKey = ""; schedule(); });

	// ?m=8.75 is a level in metres; nothing is today
	const enc = v => ((v - 1000) / 100).toFixed(2);
	const q = CD.state.get("m");
	if (q !== null && q !== undefined && q !== "" && isFinite(+q)) {
		const c = Math.round(+q * 100);
		if (c >= LO * 100 && c <= HI * 100) sel = c + 1000;
	}
	const finish = () => { grow = 1; dayF = L.length - 1; tOpen = 1e9; };
	const pick = CD.selection({ initial: sel, key: "m", encode: enc, onChange: i => { sel = i; if (i >= 0) finish(); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G0 || !G0.S) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, S = G0.S;
			// a notch label: that flood
			for (const m of S.placed) if (!m.now && mx > S.sx - 150 && mx < S.sx && Math.abs(my - m.y) < 14) return Math.round(m.v * 100) + 1000;
			// the staff and a finger's width around it: the level under the pointer, to the 5 cm
			if (mx < S.sx - 24 || mx > S.sx + S.sw + 24 || my < S.Y - 10 || my > S.Y + S.H + 10) return -1;
			const m = Math.max(LO, Math.min(HI, S.mAt(my)));
			return Math.round(m * 20) * 5 + 1000;
		},
		step: (from, dir) => {
			const c = from < 0 ? Math.round(NOW * 100) : from - 1000;
			return Math.max(LO * 100, Math.min(HI * 100, c + dir * 10)) + 1000;
		}
	});
	// drag along the staff: keep the level following the pointer while pressed
	let dragging = false;
	cv.addEventListener("pointerdown", e => { if (G0 && G0.S) { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left; if (Math.abs(mx - (G0.S.sx + G0.S.sw / 2)) < G0.S.sw / 2 + 24) { dragging = true; cv.setPointerCapture(e.pointerId); } } });
	cv.addEventListener("pointermove", e => {
		if (!dragging || !G0 || !G0.S) return;
		const r = cv.getBoundingClientRect(), S = G0.S, m = Math.max(LO, Math.min(HI, S.mAt(e.clientY - r.top)));
		pick.pin(Math.round(m * 20) * 5 + 1000);
	});
	// on a phone the page scrolls with an up-or-down finger; on the staff the finger moves the water instead
	cv.addEventListener("touchstart", e => {
		if (!G0 || !G0.S || e.touches.length !== 1) return;
		const r = cv.getBoundingClientRect(), t = e.touches[0], mx = t.clientX - r.left, S = G0.S;
		if (mx > S.sx - 24 && mx < S.sx + S.sw + 24) e.preventDefault();
	}, { passive: false });
	const endDrag = () => { dragging = false; };
	cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);

	if (sel >= 0) finish();
	if (grow < 1) {
		const t0 = performance.now() + 400;
		const step = t => {
			if (sel >= 0) finish();
			else {
				tOpen = Math.max(0, t - t0);
				const f = Math.max(0, tOpen - T_LOW - T_JUMP) / PER;   // a third of a second a day
				dayF = Math.min(L.length - 1, f);
				if (f >= L.length - 1 + 1.2) finish();             // hold on 18 Dec, then the forecast appears
			}
			offKey = ""; paint(); if (grow < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}
	CD.exporter = {
		readout,
		ready: () => loaded,
		draw: (c, x, y, w, h, u) => {
			const g = grow, df = dayF, sv = sel, to = tOpen; grow = 1; dayF = L.length - 1; sel = -1; tOpen = 1e9; offKey = "";
			draw(c, x, y, w, h, u * 1.5, true, null);
			grow = g; dayF = df; sel = sv; tOpen = to; offKey = "";
		}
	};
})();
