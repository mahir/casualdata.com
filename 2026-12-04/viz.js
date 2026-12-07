// casualdata daily, 4 December 2026 (an experiment night): every working satellite in orbit, on a globe the
// reader turns. Each of the 16,924 dots is one satellite at the place its orbit puts it at the moment shown:
// CelesTrak's elements, run through SGP4 to the time of the download (data.js), then moved on here with
// Kepler's equation and the J2 drift of the orbit, so a dot is within about ten kilometres of where SGP4 puts
// it at the download, and most stay within 50 km for the next 36 hours (Review's verify.py). Starlink is red; every other network is grey. Every dot is the same size.
(() => {
	const D = window.CD_DATA, C = CD.colors;
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head");
	// the day's own palette, in the reader's theme (the owner, 7 Dec: experiments follow day and night too):
	// by night dark space, a dark sea, lighter land and light dots; by day white space, a pale globe and dark dots; one red in each
	let SPACE, SEA, LAND, LIMB, PALE, DIM, FAINT, RED, GREYS, GLOW, BLEND, KEYOFF, KEYLINE, SEA_C, LAND_C;
	const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
	function palette() {
		if (C.dark) {
			SPACE = "#05090F"; SEA = "#12283C"; LAND = "#3A5368"; LIMB = "#2B4A66"; PALE = "#E9EFF4"; DIM = "#93A4B4"; FAINT = "#5B6B7A"; RED = "#FF5A3D";
			GREYS = ["#FF5A3D", "#B4C2CE", "#B4C2CE", "#B4C2CE", "#B4C2CE", "#B4C2CE", "#73828F"];
			GLOW = "70,120,170,0.35"; BLEND = "lighter"; KEYOFF = "rgba(255,255,255,0.06)"; KEYLINE = "rgba(233,239,244,0.35)";
		} else {
			SPACE = "#FFFFFF"; SEA = "#D2DDE6"; LAND = "#F1F4F6"; LIMB = "#A9BACA"; PALE = "#14222E"; DIM = "#566878"; FAINT = "#9AA7B2"; RED = "#E8341C";
			GREYS = ["#E8341C", "#53626F", "#53626F", "#53626F", "#53626F", "#53626F", "#98A5B0"];
			GLOW = "90,130,170,0.16"; BLEND = "source-over"; KEYOFF = "rgba(20,34,46,0.04)"; KEYLINE = "rgba(20,34,46,0.3)";
		}
		SEA_C = hex(SEA); LAND_C = hex(LAND);
	}
	palette();
	const SENTENCE = "11,179 of the 16,924 working satellites in orbit belong to Starlink.";
	const RE = 6378.135, MU = 398600.8, J2 = 0.001082616, DEG = Math.PI / 180;
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const fmt = n => n.toLocaleString("en-US");
	const G = D.groups, NG = G.length, S = D.sats, N = S.g.length;

	// ---------- the orbits ----------
	// per satellite: the elements at D.ref and the J2 rates, in radians and radians per millisecond
	const el = { a: new Float64Array(N), e: new Float64Array(N), i: new Float64Array(N), node: new Float64Array(N), argp: new Float64Array(N), M: new Float64Array(N),
		dn: new Float64Array(N), dw: new Float64Array(N), dM: new Float64Array(N), g: new Uint8Array(N) };
	for (let k = 0; k < N; k++) {
		const a = S.a[k], e = S.e[k], i = S.i[k] * DEG;
		const n = Math.sqrt(MU / (a * a * a)) / 1000;                      // rad per ms
		const p = a * (1 - e * e), q = 1.5 * J2 * (RE / p) * (RE / p) * n, si2 = Math.sin(i) ** 2;
		el.a[k] = a; el.e[k] = e; el.i[k] = i; el.node[k] = S.node[k] * DEG; el.argp[k] = S.argp[k] * DEG; el.M[k] = S.M[k] * DEG;
		el.dn[k] = -q * Math.cos(i); el.dw[k] = q * (2 - 2.5 * si2); el.dM[k] = n + q * Math.sqrt(1 - e * e) * (1 - 1.5 * si2);
		el.g[k] = S.g[k];
	}
	// Earth-fixed positions in Earth radii, and the distance from the centre
	const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), R = new Float32Array(N);
	function gmst(ms) {
		const t = (ms / 864e5 + 2440587.5 - 2451545) / 36525;
		const g = 67310.54841 + (876600 * 3600 + 8640184.812866) * t + 0.093104 * t * t - 6.2e-6 * t * t * t;
		return ((g % 86400 + 86400) % 86400) / 240 * DEG;
	}
	function propagate(ms) {
		const dt = ms - D.ref, th = gmst(ms), ct = Math.cos(th), st = Math.sin(th);
		for (let k = 0; k < N; k++) {
			const e = el.e[k], a = el.a[k], i = el.i[k];
			const node = el.node[k] + el.dn[k] * dt, w = el.argp[k] + el.dw[k] * dt;
			const M = (el.M[k] + el.dM[k] * dt) % (2 * Math.PI);
			let E = M;
			for (let j = 0; j < (e > 0.05 ? 8 : 3); j++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
			const xo = a * (Math.cos(E) - e), yo = a * Math.sqrt(1 - e * e) * Math.sin(E);
			const cw = Math.cos(w), sw = Math.sin(w), cn = Math.cos(node), sn = Math.sin(node), ci = Math.cos(i), si = Math.sin(i);
			const x = (cn * cw - sn * sw * ci) * xo + (-cn * sw - sn * cw * ci) * yo;
			const y = (sn * cw + cn * sw * ci) * xo + (-sn * sw + cn * cw * ci) * yo;
			const z = (sw * si) * xo + (cw * si) * yo;
			// TEME to Earth-fixed: turn back by the sidereal angle
			X[k] = (ct * x + st * y) / RE; Y[k] = (-st * x + ct * y) / RE; Z[k] = z / RE;
			R[k] = Math.hypot(X[k], Y[k], Z[k]);
		}
	}

	// ---------- the clock ----------
	// The dots show the reader's own time while the elements are fresh (36 hours after the download). After
	// that they are no longer good to a few km, so the page keeps to the day after the download and says so.
	const FRESH = 36 * 36e5;
	let speed = 1, simBase = 0, wallBase = 0;
	const realNow = () => { const now = Date.now(); return now - D.ref < FRESH && now > D.ref - 6 * 36e5 ? now : D.ref + ((now - D.ref) % 864e5 + 864e5) % 864e5; };
	const simNow = () => simBase + (performance.now() - wallBase) * speed;
	function setSpeed(x) { const t = simNow(); speed = x; simBase = t; wallBase = performance.now(); }
	simBase = realNow(); wallBase = performance.now();
	const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	// a stored name had its network's prefix cut off only when it was followed by a number (STARLINK-1008 → "1008");
	// names like "QIANFAN 17 OBJECT B" are kept whole
	const fullName = k => (/^\d/.test(S.name[k]) ? G[el.g[k]].prefix || "" : "") + S.name[k];
	const clockText = ms => { const d = new Date(ms); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")} UTC`; };

	// ---------- the view ----------
	// the globe turns to the reader's own longitude, from the time zone (no location is asked)
	const tzLon = Math.max(-180, Math.min(180, -new Date().getTimezoneOffset() / 60 * 15));
	let lon0 = tzLon * DEG, lat0 = 22 * DEG, zoom = 1, far = false, spin = !still, grow = still ? 1 : 0, t0 = 0;
	const ZMIN = 0.13, ZMAX = 2.6;

	// ---------- the land ----------

	// land and sea as a picture: an equirectangular mask, read back per pixel through the globe's projection
	const MW = 1024, MH = 512, mask = new Uint8Array(MW * MH);
	{
		const m = document.createElement("canvas"); m.width = MW; m.height = MH;
		const mc = m.getContext("2d"); mc.fillStyle = "#fff"; mc.beginPath();
		for (const r of D.land) { for (let j = 0; j < r.length; j += 2) { const x = (r[j] + 180) / 360 * MW, y = (90 - r[j + 1]) / 180 * MH; j ? mc.lineTo(x, y) : mc.moveTo(x, y); } mc.closePath(); }
		mc.fill();
		const px = mc.getImageData(0, 0, MW, MH).data;
		for (let k = 0; k < MW * MH; k++) mask[k] = px[4 * k] > 127 ? 1 : 0;
	}
	const gcv = document.createElement("canvas"), gcx = gcv.getContext("2d");
	function globe(c, cx, cy, Rp, v, maxPx) {
		const n = Math.max(32, Math.min(maxPx, Math.round(2 * Rp)));
		if (gcv.width !== n) { gcv.width = gcv.height = n; }
		const img = gcx.createImageData(n, n), d = img.data;
		const cl = Math.cos(v.lon), sl = Math.sin(v.lon), cp = Math.cos(v.lat), sp = Math.sin(v.lat);
		for (let j = 0; j < n; j++) {
			const up = 1 - (j + 0.5) / n * 2;
			for (let i = 0; i < n; i++) {
				const y1 = (i + 0.5) / n * 2 - 1, q = 1 - y1 * y1 - up * up;
				if (q < 0) continue;
				const dep = Math.sqrt(q), x1 = dep * cp - up * sp, z = dep * sp + up * cp;
				const x = x1 * cl - y1 * sl, y = x1 * sl + y1 * cl;
				const lon = Math.atan2(y, x), lat = Math.asin(Math.max(-1, Math.min(1, z)));
				const mx = Math.min(MW - 1, ((lon / Math.PI + 1) / 2 * MW) | 0), my = Math.min(MH - 1, ((0.5 - lat / Math.PI) * MH) | 0);
				const col = mask[my * MW + mx] ? LAND_C : SEA_C, sh = 0.72 + 0.28 * dep, o = 4 * (j * n + i);
				d[o] = col[0] * sh; d[o + 1] = col[1] * sh; d[o + 2] = col[2] * sh; d[o + 3] = q < 0.004 ? 255 * q / 0.004 : 255;
			}
		}
		gcx.putImageData(img, 0, 0);
		c.imageSmoothingEnabled = true;
		c.drawImage(gcv, cx - Rp, cy - Rp, 2 * Rp, 2 * Rp);
	}

	// ---------- the drawing ----------
	// one function for the page and the shared image. v = {lon, lat, zoom}; o.exporting adds the sentence.
	const SX = new Float32Array(N), SY = new Float32Array(N), VIS = new Uint8Array(N);
	const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
	function layout(w, h, head, s, hide = 0) {
		const phone = w < 640;
		let gx = 0, gw = w;
		if (head && !phone) { gx = head.x + head.w + 16 * s; gw = w - gx; if (gw < w * 0.45) { gx = 0; gw = w; } }
		const top = phone ? 100 * s : 0, bottom = phone ? 104 * s + hide : 56 * s;
		const cx = gx + gw / 2, cy = top + (h - top - bottom) / 2 + (phone ? 0 : 8 * s);
		const fit = Math.min(gw * 0.5, (h - top - bottom) * 0.5);
		return { phone, cx, cy, fit, top, bottom };
	}
	function draw(c, x0, y0, w, h, s, o) {
		const v = o.view, L = layout(w, h, o.head, s, o.hide || 0), cx = x0 + L.cx, cy = y0 + L.cy;
		// the low-orbit shell (1.09 Earth radii) fills the view at zoom 1; "far" shows the geostationary ring
		const Rp = L.fit / 1.18 * v.zoom;
		palette();
		c.save();
		c.beginPath(); c.rect(x0, y0, w, h); c.clip();
		c.fillStyle = SPACE; c.fillRect(x0, y0, w, h);
		const cl = Math.cos(v.lon), sl = Math.sin(v.lon), cp = Math.cos(v.lat), sp = Math.sin(v.lat);
		const proj = (x, y, z) => { const x1 = x * cl + y * sl, y1 = -x * sl + y * cl; return [y1, -x1 * sp + z * cp, x1 * cp + z * sp]; };
		const ga = o.grow;
		// the Earth
		c.globalAlpha = Math.min(ga * 3, 1);
		const glow = c.createRadialGradient(cx, cy, Rp * 0.98, cx, cy, Rp * 1.12);
		glow.addColorStop(0, `rgba(${GLOW})`); glow.addColorStop(1, `rgba(${GLOW.replace(/[\d.]+$/, "0")})`);
		c.fillStyle = glow; c.beginPath(); c.arc(cx, cy, Rp * 1.12, 0, 7); c.fill();
		globe(c, cx, cy, Rp, v, o.exporting ? 900 : 380);
		c.strokeStyle = LIMB; c.lineWidth = 1 * s; c.beginPath(); c.arc(cx, cy, Rp, 0, 7); c.stroke();
		c.globalAlpha = 1;

		// the satellites: rising from the ground to their orbits as the page opens, Starlink last
		const iso = o.iso, dot = Math.max(1.5, 1.9 * s * Math.min(1.25, Math.max(0.8, v.zoom))), hd = dot / 2;
		c.globalCompositeOperation = BLEND;
		for (let pass = 0; pass < 2; pass++) {
			for (let k = 0; k < N; k++) {
				const g = el.g[k];
				if ((g === 0) !== (pass === 1)) continue;
				const rise = g === 0 ? ease((ga - 0.35) / 0.65) : ease((ga - 0.1) / 0.6);
				if (rise <= 0) { VIS[k] = 0; continue; }
				const f = (1 + (R[k] - 1) * rise) / R[k];
				const [px, py, pz] = proj(X[k] * f, Y[k] * f, Z[k] * f);
				const sx = cx + px * Rp, sy = cy - py * Rp;
				// hidden behind the Earth
				if (pz < 0 && px * px + py * py < 1) { VIS[k] = 0; continue; }
				if (sx < x0 - 2 || sx > x0 + w + 2 || sy < y0 - 2 || sy > y0 + h + 2) { VIS[k] = 0; continue; }
				VIS[k] = 1; SX[k] = sx - x0; SY[k] = sy - y0;
				const dimmed = iso >= 0 && g !== iso;
				c.globalAlpha = (dimmed ? 0.1 : g === 0 ? 1 : 0.75) * (pz < 0 ? 0.5 : 1);
				c.fillStyle = g === 0 ? RED : GREYS[g];
				c.fillRect(sx - hd, sy - hd, dot, dot);
			}
		}
		c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
		c.restore();
		return { L, cx, cy, Rp, dot };
	}

	// ---------- the page's own layer: the count, the key, the switches, the reading ----------
	let W = 0, H = 0, geo = null, hits = [], hover = -1, picked = -1;
	const sel = CD.selection({
		initial: -1, key: "c", encode: i => G[i].key,
		onChange: () => { CD.announce(readout().join(" ")); schedule(); }
	});
	const isoNow = () => sel.shown;
	function chrome(c, w, h, head) {
		const L = geo.L, s = 1, phone = L.phone;
		hits = [];
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		// the count, counted up once as the dots arrive
		const g = isoNow(), n = g >= 0 ? G[g].n : G[0].n, name = g >= 0 ? G[g].name : "Starlink";
		const shown = Math.round(n * ease((grow - 0.35) / 0.65));
		const x = phone ? 16 : head ? head.x : 32;
		let y = phone ? 34 : head ? head.y + head.h + 46 : 48;
		const big = phone ? 26 : 40;
		c.font = `600 ${big}px ${C.sans}`; c.fillStyle = g <= 0 ? RED : PALE;
		const a = fmt(shown); c.fillText(a, x, y);
		let aw = c.measureText(a).width;
		c.font = `400 ${phone ? 15 : 18}px ${C.sans}`; c.fillStyle = PALE;
		c.fillText(` of ${fmt(D.total)} are ${name}`, x + aw, y);
		y += phone ? 0 : 28;

		// the key: one row a network, tap to see it alone
		const rows = G.map((q, i) => ({ i, label: q.name, n: q.n }));
		c.font = `400 ${phone ? 12.5 : 14}px ${C.sans}`;
		const rh = phone ? 22 : 26;
		let kx, ky, colW;
		if (phone) { colW = (w - 32) / 2; kx = 16; ky = h - L.bottom + 6; }
		else { colW = 250; kx = x; ky = y + 10; if (!head) ky = y + 10; }
		rows.forEach((r, j) => {
			const col = phone ? j % 2 : 0, row = phone ? Math.floor(j / 2) : j;
			const rx = kx + col * colW, ry = ky + row * rh;
			const on = g < 0 || g === r.i;
			c.globalAlpha = on ? 1 : 0.45;
			c.fillStyle = r.i === 0 ? RED : GREYS[r.i];
			c.fillRect(rx, ry + rh / 2 - 4, 8, 8);
			c.fillStyle = g === r.i ? PALE : DIM;
			c.font = `${g === r.i ? 600 : 400} ${phone ? 12.5 : 14}px ${C.sans}`;
			c.fillText(r.label, rx + 16, ry + rh / 2 + 5);
			const lw = c.measureText(r.label).width;
			c.font = `400 ${phone ? 12 : 13}px ${C.mono}`; c.fillStyle = r.i === 0 ? RED : DIM;
			c.fillText(fmt(r.n), rx + 16 + lw + 8, ry + rh / 2 + 5);
			const tw = 16 + lw + 8 + c.measureText(fmt(r.n)).width;
			c.globalAlpha = 1;
			hits.push({ kind: "key", i: r.i, x: rx - 4, y: ry, w: Math.min(tw + 8, colW), h: rh });
		});

		// the switches: the speed, and how far out to look
		const sw = (labels, active, xr, yb, kind) => {
			c.font = `500 ${phone ? 12.5 : 13}px ${C.mono}`;
			const pads = 10, ws = labels.map(l => c.measureText(l).width + pads * 2), tw = ws.reduce((a, b) => a + b, 0), hh = phone ? 30 : 30;
			let xx = xr - tw;
			labels.forEach((l, j) => {
				const on = j === active;
				c.fillStyle = on ? PALE : KEYOFF; c.fillRect(xx, yb - hh, ws[j], hh);
				c.strokeStyle = KEYLINE; c.lineWidth = 1; c.strokeRect(xx + 0.5, yb - hh + 0.5, ws[j] - 1, hh - 1);
				c.fillStyle = on ? SPACE : PALE; c.fillText(l, xx + pads, yb - hh / 2 + 4.5);
				hits.push({ kind, i: j, x: xx, y: yb - hh, w: ws[j], h: hh });
				xx += ws[j];
			});
			return tw;
		};
		const yb = phone ? 94 : h - 18, xr = w - (phone ? 16 : 24);
		const t1 = sw(["Now", "×60"], speed === 1 ? 0 : 1, xr, yb, "speed");
		sw(phone ? ["Near", "Far"] : ["Low orbits", "All orbits"], far ? 1 : 0, xr - t1 - 10, yb, "far");
		// the time the dots show
		c.font = `400 ${phone ? 11.5 : 12.5}px ${C.mono}`; c.fillStyle = DIM; c.textAlign = phone ? "left" : "right";
		const tnow = simNow(), hm = new Date(tnow).toISOString().slice(11, 16);
		const tt = speed === 1 && Math.abs(tnow - Date.now()) < 60e3 ? `Now, ${hm} UTC` : `Shown at ${hm} UTC, ${clockText(tnow).split(",")[0]}`;
		if (phone) c.fillText(tt, 16, 54); else c.fillText(tt, xr, yb - 44);
		c.textAlign = "left";

		// the reading: the satellite under the pointer
		if (picked >= 0 && VIS[picked]) {
			const k = picked, px = SX[k], py = SY[k];
			const alt = Math.round((R[k] - 1) * RE);
			const value = fullName(k).replace(/\s+/g, " ");
			const net = el.g[k] < NG - 1 ? `A ${G[el.g[k]].name} satellite` : "A working satellite";
			const ctxt = `${net}, ${fmt(alt)} km above the ground.`;
			c.strokeStyle = PALE; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, 6, 0, 7); c.stroke();
			c.font = `600 16px ${C.sans}`; const vw = c.measureText(value).width;
			c.font = `400 13px ${C.sans}`; const cw2 = c.measureText(ctxt).width;
			const bw = Math.max(vw, cw2) + 20, bh = 52;
			let bx = px + 14, by = py - bh / 2;
			if (bx + bw > w - 8) bx = px - 14 - bw;
			bx = Math.max(8, bx); by = Math.min(Math.max(by, 8), h - bh - 8);
			c.fillStyle = PALE; c.fillRect(bx, by, bw, bh);
			c.fillStyle = SPACE; c.font = `600 16px ${C.sans}`; c.fillText(value, bx + 10, by + 22);
			c.font = `400 13px ${C.sans}`; c.fillText(ctxt, bx + 10, by + 41);
		}
		c.restore();
	}

	function readout() {
		const g = sel.pinned >= 0 ? sel.pinned : sel.shown;
		if (g > 0) return [`${G[g].name}: ${fmt(G[g].n)} of ${fmt(D.total)}`, `${fmt(G[g].n)} of the ${fmt(D.total)} working satellites in orbit ${g === NG - 1 ? "belong to none of the six networks named here" : `belong to ${G[g].name}`}; Starlink has ${fmt(G[0].n)}.`];
		return [`Starlink: ${fmt(G[0].n)} of ${fmt(D.total)}`, SENTENCE];
	}

	// ---------- the page ----------
	let raf = 0, lastProp = -1;
	const view = () => ({ lon: lon0, lat: lat0, zoom });
	function paint(now) {
		const dpr = Math.min(window.devicePixelRatio || 1, 2), r = stage.getBoundingClientRect();
		if (!r.width || !r.height) return;
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const t = simNow();
		// at true speed the dots move a few pixels a minute: work them out four times a second, or every frame when fast
		if (speed > 1 || now - lastProp > 250 || lastProp < 0) { propagate(t); lastProp = now; }
		const head = CD.headBox(stage);
		// on a phone the day bar covers the foot of the stage: keep the key above it
		const nav = document.querySelector(".cd-daynav"), nr = nav && nav.getBoundingClientRect();
		const hide = nr && nr.height && W < 640 ? Math.max(0, Math.min(80, r.bottom + scrollY - nr.top)) : 0;
		geo = draw(ctx, 0, 0, W, H, 1, { view: view(), grow, iso: isoNow(), head, hide });
		chrome(ctx, W, H, head);
	}
	let lastT = 0;
	function frame(now) {
		raf = 0;
		const dt = lastT ? Math.min(now - lastT, 100) : 16; lastT = now;
		if (grow < 1) { if (!t0) t0 = now; grow = Math.min((now - t0) / 1600, 1); }
		if (spin && !dragging) lon0 += dt / 1000 * 2.4 * DEG;           // a slow turn of its own, until the reader takes it
		// zoom glides to its target
		const zt = far ? ZFAR() : zTarget; if (Math.abs(zoom - zt) > 0.002) zoom += (zt - zoom) * Math.min(dt / 180, 1); else zoom = zt;
		paint(now);
		raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
	let zTarget = 1;
	const ZFAR = () => 0.16;

	// ---------- the reader's hands ----------
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	const hitAt = (px, py) => hits.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
	function dotAt(px, py, reach) {
		let best = -1, bd = reach * reach;
		for (let k = 0; k < N; k++) {
			if (!VIS[k]) continue;
			const iso = isoNow(); if (iso >= 0 && el.g[k] !== iso) continue;
			const dx = SX[k] - px, dy = SY[k] - py, d = dx * dx + dy * dy;
			if (d < bd) { bd = d; best = k; }
		}
		return best;
	}
	const pointers = new Map();
	let dragging = false, down = null, pinch = 0;
	cv.style.touchAction = "none";
	cv.addEventListener("pointerdown", e => {
		const [px, py] = pos(e);
		pointers.set(e.pointerId, [px, py]);
		try { cv.setPointerCapture(e.pointerId); } catch (err) {}
		if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); down = null; return; }
		down = { px, py, lon: lon0, lat: lat0, moved: false };
	});
	cv.addEventListener("pointermove", e => {
		const [px, py] = pos(e);
		if (pointers.has(e.pointerId)) pointers.set(e.pointerId, [px, py]);
		if (pointers.size === 2 && pinch) {
			const [a, b] = [...pointers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
			far = false; zTarget = zoom = Math.min(ZMAX, Math.max(ZMIN, zoom * d / pinch)); pinch = d; return;
		}
		if (down) {
			const dx = px - down.px, dy = py - down.py;
			if (!down.moved && Math.hypot(dx, dy) < 6) return;
			down.moved = true; dragging = true; spin = false; picked = -1;
			const k = 1 / (geo ? geo.Rp : 200);
			lon0 = down.lon - dx * k; lat0 = Math.max(-85 * DEG, Math.min(85 * DEG, down.lat + dy * k));
			return;
		}
		if (e.pointerType === "mouse") {
			const b = hitAt(px, py);
			if (b) { cv.style.cursor = "pointer"; if (b.kind === "key") sel.show(b.i); if (picked >= 0) picked = -1; return; }
			sel.leave();
			const k = dotAt(px, py, 12); picked = k;
			cv.style.cursor = k >= 0 ? "pointer" : "grab";
		}
	});
	const up = e => {
		pointers.delete(e.pointerId);
		if (pointers.size < 2) pinch = 0;
		const d = down; down = null; dragging = false;
		if (!d || d.moved || e.type === "pointercancel") return;
		const b = hitAt(d.px, d.py);
		if (b && b.kind === "key") { sel.pin(sel.pinned === b.i ? -1 : b.i); return; }
		if (b && b.kind === "speed") { setSpeed(b.i ? 60 : 1); if (!b.i) { simBase = realNow(); wallBase = performance.now(); } CD.state.set({ x: b.i ? 60 : null }); lastProp = -1; return; }
		if (b && b.kind === "far") { far = !!b.i; if (!far) zTarget = 1; return; }
		picked = dotAt(d.px, d.py, e.pointerType === "mouse" ? 12 : 22);
		if (picked >= 0) { const k = picked; CD.announce(`${fullName(k)}, ${fmt(Math.round((R[k] - 1) * RE))} km above the ground.`); }
	};
	cv.addEventListener("pointerup", up);
	cv.addEventListener("pointercancel", up);
	cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { sel.leave(); picked = -1; } });
	cv.addEventListener("wheel", e => { e.preventDefault(); far = false; zTarget = zoom = Math.min(ZMAX, Math.max(ZMIN, zoom * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });
	cv.addEventListener("keydown", e => {
		const k = e.key;
		if (k === "ArrowRight" || k === "ArrowDown" || k === "ArrowLeft" || k === "ArrowUp") {
			e.preventDefault(); const dir = k === "ArrowRight" || k === "ArrowDown" ? 1 : -1, cur = sel.shown;
			sel.pin(cur < 0 ? (dir > 0 ? 0 : NG - 1) : cur + dir >= NG || cur + dir < 0 ? -1 : cur + dir);
		} else if (k === "Escape" || k === "Home") { e.preventDefault(); sel.pin(-1); picked = -1; far = false; zTarget = 1; }
		else if (k === "+" || k === "=") { far = false; zTarget = Math.min(ZMAX, zoom * 1.3); }
		else if (k === "-" || k === "_") { far = false; zTarget = Math.max(ZMIN, zoom / 1.3); }
		else if (k === "f" || k === "F") { far = !far; if (!far) zTarget = 1; }
		else if (k === " " || k === "Spacebar") { e.preventDefault(); const x = speed === 1 ? 60 : 1; setSpeed(x); if (x === 1) { simBase = realNow(); wallBase = performance.now(); } CD.state.set({ x: x === 60 ? 60 : null }); lastProp = -1; }
	});

	new ResizeObserver(schedule).observe(stage); if (headEl) new ResizeObserver(schedule).observe(headEl);
	const fonts = Promise.all([document.fonts.load(`600 40px ${C.sans}`), document.fonts.load(`400 14px ${C.sans}`), document.fonts.load(`400 12px ${C.mono}`), document.fonts.load(`500 13px ${C.mono}`)]).catch(() => {});
	document.fonts.ready.then(schedule); fonts.then(schedule);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);
	document.addEventListener("visibilitychange", () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else { lastT = 0; schedule(); } });

	// ---------- the shared image ----------
	// always the whole sky at the time of the download, from above the North Atlantic, with the sentence
	function exportDraw(c, x, y, w, h, u) {
		propagate(D.ref); lastProp = -1;
		palette();
		c.save();
		c.fillStyle = SPACE; c.fillRect(x, y, w, h);
		const wide = w / h > 1.3;
		const pad = 40 * u;
		const tw = wide ? w * 0.4 : w - 2 * pad;
		// the sentence
		c.fillStyle = PALE; c.textBaseline = "alphabetic";
		const fs = (wide ? 58 : 66) * u;
		c.font = `600 ${fs}px ${C.sans}`;
		const words = SENTENCE.split(" "), lines = [];
		for (const wd of words) { const t = lines.length ? lines[lines.length - 1] + " " + wd : wd; if (lines.length && c.measureText(t).width > tw) lines.push(wd); else if (lines.length) lines[lines.length - 1] = t; else lines.push(wd); }
		let ty = y + pad + fs * 0.9;
		lines.forEach((l, j) => {
			// "11,179" and "Starlink" in red
			let xx = x + pad;
			for (const part of l.split(/(11,179|Starlink\.)/)) { if (!part) continue; c.fillStyle = /11,179|Starlink/.test(part) ? RED : PALE; c.fillText(part, xx, ty); xx += c.measureText(part).width; }
			ty += fs * 1.1;
		});
		c.font = `400 ${22 * u}px ${C.mono}`; c.fillStyle = DIM;
		c.fillText("EVERY DOT IS ONE SATELLITE · STARLINK IN RED", x + pad, ty + 6 * u);
		c.fillText(`AS OF ${clockText(D.ref).toUpperCase()}`, x + pad, ty + 38 * u);
		// the globe
		let gx, gy, gw, gh;
		if (wide) { gx = x + tw + pad; gy = y; gw = w - tw - pad; gh = h; }
		else { gy = ty + 60 * u; gx = x; gw = w; gh = y + h - gy; }
		draw(c, gx, gy, gw, gh, u * 1.15, { exporting: true, view: { lon: -38 * DEG, lat: 28 * DEG, zoom: 1.05 }, grow: 1, iso: -1, head: null });
		c.restore();
	}
	CD.exporter = { readout, ready: () => fonts, draw: exportDraw };

	// ---------- the link's view, or else the sky arrives ----------
	const q = new URLSearchParams(location.search), ck = q.get("c");
	const gi = G.findIndex(x => x.key === ck);
	if (gi >= 0) sel.pin(gi);
	if (q.get("x") === "60") setSpeed(60);
	propagate(simNow()); lastProp = performance.now();
	CD.announce(readout().join(" "));
	schedule();
})();
