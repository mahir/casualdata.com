// casualdata daily, 10 December 2026 (an experiment night): the Earth cut through and turned upside down, the
// South Pole on top, and each of IceCube's 348 neutrino alerts (2011 to 2023) drawn on the straight path it took
// to the detector. 274 came from under the Pole's horizon, which means through the Earth (amber); 74 came from
// the sky above the ice (blue-grey). One is red: 22 September 2017, from the direction of a flaring blazar.
// A direction dec degrees under the horizon meets the surface at latitude -90 + 2 x dec and runs
// 2 x 6,371 km x sin(dec) to the Pole; the longitude is RA minus the sidereal time of the alert (data.js).
// The years play once on load; the reader turns the Earth, looks down on the Pole, and taps a path.
(() => {
	const D = window.NU, C = CD.colors, A = D.alerts, N = A.length, K = D.counts;
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const DEG = Math.PI / 180, RAY = 0.3;                    // a line from the sky is drawn 0.3 Earth radii long
	const SENTENCE = "274 of 348 neutrino alerts reached the South Pole from below: through the Earth.";
	const RED = A.findIndex(a => a.name === D.red);
	const fmt = n => n.toLocaleString("en-US");
	const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
	const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

	// the day's two colours come from the page's own tokens (index.html), so they turn with day and night
	let AMBER, SKY;
	function palette() {
		const cs = getComputedStyle(document.documentElement);
		AMBER = cs.getPropertyValue("--nu-amber").trim() || C.ink2; SKY = cs.getPropertyValue("--nu-sky").trim() || C.ink3;
	}
	palette();

	// ---------- the paths ----------
	// every line ends at the Pole, (0, 0, -1) with z to the north; (ex, ey, ez) is its other end:
	// where it went into the Earth, or a point 0.3 radii out on its way down from the sky
	const ex = new Float32Array(N), ey = new Float32Array(N), ez = new Float32Array(N);
	A.forEach((a, i) => {
		const d = a.dec * DEG, l = a.lon * DEG;
		if (a.below) { ex[i] = Math.sin(2 * d) * Math.cos(l); ey[i] = Math.sin(2 * d) * Math.sin(l); ez[i] = -Math.cos(2 * d); }
		else { ex[i] = RAY * Math.cos(d) * Math.cos(l); ey[i] = RAY * Math.cos(d) * Math.sin(l); ez[i] = -1 + RAY * Math.sin(d); }
	});
	// drawn faintest first, so the likelier ones lie on top
	const ORDER = A.map((a, i) => i).sort((p, q) => A[p].signal - A[q].signal);

	// ---------- the land ----------
	const rings = D.land.map(r => {
		const v = new Float32Array(r.length / 2 * 3);
		for (let j = 0, k = 0; j < r.length; j += 2, k += 3) { const lo = r[j] * DEG, la = r[j + 1] * DEG; v[k] = Math.cos(la) * Math.cos(lo); v[k + 1] = Math.cos(la) * Math.sin(lo); v[k + 2] = Math.sin(la); }
		return v;
	});
	// land and sea as a mask, read back per pixel through the projection for the pale tint of the near side
	const MW = 720, MH = 360, mask = new Uint8Array(MW * MH);
	{
		const m = document.createElement("canvas"); m.width = MW; m.height = MH;
		const mc = m.getContext("2d"); mc.fillStyle = "#fff"; mc.beginPath();
		for (const r of D.land) { for (let j = 0; j < r.length; j += 2) { const x = (r[j] + 180) / 360 * MW, y = (90 - r[j + 1]) / 180 * MH; j ? mc.lineTo(x, y) : mc.moveTo(x, y); } mc.closePath(); }
		mc.fill();
		const px = mc.getImageData(0, 0, MW, MH).data;
		for (let k = 0; k < MW * MH; k++) mask[k] = px[4 * k] > 127 ? 1 : 0;
	}
	const NAMES = [["AFRICA", 21, 6], ["SOUTH AMERICA", -58, -12], ["AUSTRALIA", 134, -25], ["ASIA", 95, 42], ["NORTH AMERICA", -100, 44], ["EUROPE", 16, 52]]
		.map(([t, lo, la]) => ({ t, x: Math.cos(la * DEG) * Math.cos(lo * DEG), y: Math.cos(la * DEG) * Math.sin(lo * DEG), z: Math.sin(la * DEG) }));

	// ---------- the view ----------
	// phi: the longitude that faces the reader. tau: 0 from the side, 90 degrees looking down on the Pole.
	// rho: a roll about the line of sight; 180 degrees is north up, as on any map, and the page opens by
	// rolling from there to 0, the detector's own way up. The South Pole on top is a turn, never a mirror:
	// from above 32 E, East Africa's coast and the Indian Ocean are on the left.
	const PHI0 = (A[RED].lon - 90) * DEG;                    // the red path lies across the view, on the left
	function projector(v) {
		const cf = Math.cos(v.phi), sf = Math.sin(v.phi), ct = Math.cos(v.tau), st = Math.sin(v.tau), cr = Math.cos(v.rho), sr = Math.sin(v.rho);
		return (x, y, z, o) => {
			const x1 = x * cf + y * sf, r0 = x * sf - y * cf, u0 = -z;
			const u1 = u0 * ct - x1 * st;
			o[0] = r0 * cr - u1 * sr; o[1] = r0 * sr + u1 * cr; o[2] = x1 * ct + u0 * st;       // right, up, towards the reader
		};
	}
	const gcv = document.createElement("canvas"), gcx = gcv.getContext("2d");
	let gkey = "";
	function landTint(c, cx, cy, Rp, v, maxPx, rgb, alpha) {
		const n = Math.max(32, Math.min(maxPx, Math.round(2 * Rp)));
		const key = [n, v.phi.toFixed(4), v.tau.toFixed(4), v.rho.toFixed(4), rgb.join(), alpha].join("|");
		if (key !== gkey) {
			gkey = key;
			if (gcv.width !== n) gcv.width = gcv.height = n;
			const img = gcx.createImageData(n, n), d = img.data;
			const cf = Math.cos(v.phi), sf = Math.sin(v.phi), ct = Math.cos(v.tau), st = Math.sin(v.tau), cr = Math.cos(v.rho), sr = Math.sin(v.rho);
			for (let j = 0; j < n; j++) {
				const u = 1 - (j + 0.5) / n * 2;
				for (let i = 0; i < n; i++) {
					const r = (i + 0.5) / n * 2 - 1, q = 1 - r * r - u * u;
					if (q < 0) continue;
					const dep = Math.sqrt(q), r0 = r * cr + u * sr, u1 = -r * sr + u * cr;
					const x1 = dep * ct - u1 * st, u0 = dep * st + u1 * ct, y1 = -r0, z = -u0;
					const x = x1 * cf - y1 * sf, y = x1 * sf + y1 * cf;
					const lon = Math.atan2(y, x), lat = Math.asin(clamp(z, -1, 1));
					const mx = Math.min(MW - 1, ((lon / Math.PI + 1) / 2 * MW) | 0), my = Math.min(MH - 1, ((0.5 - lat / Math.PI) * MH) | 0);
					if (!mask[my * MW + mx]) continue;
					const o = 4 * (j * n + i);
					d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255 * alpha * (q < 0.01 ? q / 0.01 : 1);
				}
			}
			gcx.putImageData(img, 0, 0);
		}
		c.imageSmoothingEnabled = true;
		c.drawImage(gcv, cx - Rp, cy - Rp, 2 * Rp, 2 * Rp);
	}
	const rgbOf = col => { const m = /^#(..)(..)(..)$/.exec(col); return m ? m.slice(1).map(h => parseInt(h, 16)) : C.dark ? [237, 235, 230] : [18, 18, 18]; };

	// ---------- the time ----------
	const T0 = 2011.2, TEND = 2024.2, DT = 0.4;              // a streak takes 0.4 of a year of the play to run its path
	const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const dateText = a => `${+a.date.slice(8)} ${MON[+a.date.slice(5, 7) - 1]} ${a.date.slice(0, 4)}`;
	const kmText = km => km >= 1000 ? fmt(Math.round(km / 100) * 100) : String(Math.max(10, Math.round(km / 10) * 10));
	function sayOf(a) {
		if (a.name === D.red) return `About ${kmText(a.km)} km through the Earth, from the direction of a flaring blazar.`;
		if (a.veto) return "From the sky above the ice, and flagged by the detector’s surface array as likely background.";
		const p = Math.round(a.signal * 100), an = /^(8|11$|18$)/.test(String(p)) ? "an" : "a";       // an 8%, an 11%, an 84% chance
		return a.below ? `About ${kmText(a.km)} km through the Earth, with ${an} ${p}% chance that it came from space.`
			: `From the sky above the ice, with ${an} ${p}% chance that it came from space.`;
	}

	// ---------- the drawing: one function for the page and the shared image ----------
	// box (bx, by, bw, bh) is the room for the Earth and the lines from the sky above it. o: view, T (the year
	// reached), run (streaks still running), shown (the alert picked), year (the big year), exporting.
	const SX = new Float32Array(N), SY = new Float32Array(N), SD = new Float32Array(N), VIS = new Uint8Array(N);
	const P3 = [0, 0, 0];
	function scene(c, bx, by, bw, bh, s, o) {
		const v = o.view, proj = projector(v), fs = Math.max(11.5, 11.5 * s);
		const padT = fs + 12 * s, padB = fs + 10 * s, mx = o.mx === undefined ? 8 * s : o.mx;
		const Rp = Math.max(24, Math.min((bw - 2 * mx) / 2, (bh - padT - padB) / (2 + RAY + 0.03)));
		const used = padT + padB + (2 + RAY + 0.03) * Rp;
		const cx = bx + bw / 2, cy = by + (bh - used) / 2 + padT + (RAY + 0.03 + 1) * Rp;
		const side = 1 - clamp(v.tau / (30 * DEG)), upright = 1 - clamp(Math.abs(v.rho) / (40 * DEG));   // 1 when seen from the side, the Pole on top
		const X = p => cx + p[0] * Rp, Y = p => cy - p[1] * Rp;
		c.save();
		c.lineJoin = "round"; c.lineCap = "round";
		// the planet: a pale body, the far coasts faint, the near land tinted
		c.fillStyle = C.rule; c.globalAlpha = C.dark ? 0.5 : 0.42; c.beginPath(); c.arc(cx, cy, Rp, 0, 7); c.fill(); c.globalAlpha = 1;
		const near = new Path2D(), far = new Path2D();
		for (const r of rings) {
			let px = 0, py = 0, pd = 0;
			for (let k = 0; k < r.length; k += 3) {
				proj(r[k], r[k + 1], r[k + 2], P3);
				const x = X(P3), y = Y(P3), d = P3[2];
				if (k) { if (d >= 0 && pd >= 0) { near.moveTo(px, py); near.lineTo(x, y); } else if (d < 0 && pd < 0) { far.moveTo(px, py); far.lineTo(x, y); } }
				px = x; py = y; pd = d;
			}
		}
		c.strokeStyle = C.ink3; c.lineWidth = 0.8 * s;
		c.globalAlpha = 0.28; c.stroke(far);
		landTint(c, cx, cy, Rp, v, o.exporting ? 900 : 420, rgbOf(C.ink3), C.dark ? 0.2 : 0.13);
		c.globalAlpha = 0.8; c.stroke(near);
		c.globalAlpha = 1; c.strokeStyle = C.ink2; c.lineWidth = 1 * s; c.beginPath(); c.arc(cx, cy, Rp, 0, 7); c.stroke();

		// the Pole
		proj(0, 0, -1, P3); const pX = X(P3), pY = Y(P3);
		// the 348 paths
		const lw = clamp(Rp / 330, 0.7, 1.15) * (o.exporting ? 1.15 : 1);
		let flash = 0;
		for (const i of ORDER) {
			const a = A[i];
			proj(ex[i], ey[i], ez[i], P3);
			SX[i] = X(P3) - bx0(o); SY[i] = Y(P3) - by0(o); SD[i] = P3[2];
			if (a.t > o.T) { VIS[i] = 0; continue; }
			VIS[i] = 1;
			if (i === RED || i === o.shown) continue;
			const p = o.run ? clamp((o.T - a.t) / DT) : 1;
			if (o.run) flash = Math.max(flash, 1 - Math.abs((o.T - a.t) / DT - 1.15) / 0.5);
			line(c, i, X(P3), Y(P3), pX, pY, p, a.below ? AMBER : SKY, a.veto ? 0.4 : (a.below ? 0.42 : 0.5) + 0.58 * a.signal * (a.below ? 1 : 0.86), lw, a.veto, s, a.below);
		}
		function line(c, i, x0, y0, x1, y1, p, col, alpha, w, dashed, s, dot) {
			const xe = x0 + (x1 - x0) * p, ye = y0 + (y1 - y0) * p;
			c.globalAlpha = alpha; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w;
			if (dashed) c.setLineDash([3 * s, 3 * s]);
			c.beginPath(); c.moveTo(x0, y0); c.lineTo(xe, ye); c.stroke();
			if (dashed) c.setLineDash([]);
			if (dot) { c.globalAlpha = alpha * (SD[i] < 0 ? 0.55 : 1); c.beginPath(); c.arc(x0, y0, Math.max(1.3, w * 1.7), 0, 7); c.fill(); }
			if (p < 1) { c.globalAlpha = 1; c.beginPath(); c.arc(xe, ye, w * 2.2, 0, 7); c.fill(); }      // the head of a streak still on its way
			c.globalAlpha = 1;
		}
		// the red one, on top
		let redAt = null;
		if (VIS[RED]) {
			const a = A[RED], p = o.run ? clamp((o.T - a.t) / DT) : 1;
			if (o.run) flash = Math.max(flash, 1 - Math.abs((o.T - a.t) / DT - 1.15) / 0.5);
			const x0 = SX[RED] + bx0(o), y0 = SY[RED] + by0(o);
			line(c, RED, x0, y0, pX, pY, p, C.red, 1, Math.max(2 * s, lw * 2), false, s, false);
			c.fillStyle = C.red; c.beginPath(); c.arc(x0, y0, Math.max(3.2 * s, lw * 3), 0, 7); c.fill();
			redAt = [x0, y0];
		}
		// the picked one, in ink
		if (o.shown >= 0 && o.shown !== RED && VIS[o.shown]) {
			const i = o.shown, x0 = SX[i] + bx0(o), y0 = SY[i] + by0(o);
			line(c, i, x0, y0, pX, pY, 1, C.ink, 1, Math.max(2 * s, lw * 2), A[i].veto, s, false);
			c.fillStyle = C.ink; c.beginPath(); c.arc(x0, y0, Math.max(3 * s, lw * 2.6), 0, 7); c.fill();
		}
		// the detector: a small lit square at the Pole (one cubic kilometre; far smaller than drawn)
		const q = Math.max(3.2 * s, Rp * 0.012);
		if (flash > 0) { c.globalAlpha = 0.22 * clamp(flash); c.fillStyle = AMBER; c.beginPath(); c.arc(pX, pY, q * (2.2 + 2.2 * clamp(flash)), 0, 7); c.fill(); c.globalAlpha = 1; }
		c.fillStyle = C.ink; c.fillRect(pX - q, pY - q, 2 * q, 2 * q);
		c.strokeStyle = C.paper; c.lineWidth = 1 * s; c.strokeRect(pX - q, pY - q, 2 * q, 2 * q);

		// ---- the words on the picture ----
		const halo = (t, x, y, col, al = "left") => { c.textAlign = al; c.lineWidth = 3.5 * s; c.strokeStyle = C.paper; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
		c.font = `400 ${fs}px ${C.mono}`; c.textBaseline = "alphabetic";
		const la = o.labels === undefined ? 1 : o.labels;
		// the continents, where they face the reader
		c.globalAlpha = la;
		for (const n of NAMES) {
			proj(n.x, n.y, n.z, P3);
			if (P3[2] < 0.45) continue;
			if (Math.hypot(P3[0], P3[1] - 1) < 0.5 && side > 0.5) continue;      // not on the crowd of lines under the Pole
			halo(n.t, X(P3), Y(P3) + fs * 0.35, C.ink2, "center");
		}
		// which way is up
		if (upright > 0) {
			c.globalAlpha = la * upright;
			if (side > 0.5) halo(o.tight ? "SOUTH POLE · ICECUBE" : "SOUTH POLE · ICECUBE DETECTOR (NOT TO SCALE)", pX, pY - (RAY + 0.03) * Rp - 5 * s, C.ink, "center");
			else halo("SOUTH POLE · ICECUBE", pX + q + 8 * s, pY - q - 6 * s, C.ink, "left");      // from above, beside the square
			if (side > 0.5) {
				c.globalAlpha = la * upright * side;
				halo("NORTH POLE", cx, cy + Rp + fs + 3 * s, C.ink2, "center");
				halo("ANTARCTICA", cx + Math.sin(29 * DEG) * Rp + 7 * s, cy - Math.cos(29 * DEG) * Rp, C.ink2, "left");
			}
		} else if (v.rho > 2.4) { c.globalAlpha = la * clamp((v.rho - 2.4) / 0.5); halo("NORTH POLE", cx, cy - Rp - 6 * s, C.ink2, "center"); }
		c.globalAlpha = 1;
		// the red one's name, beside its dot with a short leader
		if (redAt && (!o.run || o.T > A[RED].t + DT) && upright > 0.9) {
			const dir = redAt[0] <= pX ? -1 : 1, lx = redAt[0] + dir * 0.17 * Rp, ly = redAt[1] - (side > 0.5 ? 2 * s : 0);
			c.strokeStyle = C.red; c.lineWidth = 1 * s; c.beginPath(); c.moveTo(redAt[0] + dir * 5 * s, redAt[1]); c.lineTo(lx - dir * 4 * s, ly); c.stroke();
			c.font = `600 ${Math.max(13, 13 * s)}px ${C.sans}`; halo("22 Sep 2017", lx, ly - 18 * s, C.red, dir < 0 ? "right" : "left");
			c.font = `400 ${Math.max(12, 12 * s)}px ${C.sans}`; halo("in line with a blazar", lx, ly - 3 * s, C.ink, dir < 0 ? "right" : "left");
		}
		c.restore();
		return { cx, cy, Rp, pX, pY };
	}
	// SX, SY are kept in the stage's own pixels (the page draws at 0, 0; the shared image does not use them)
	const bx0 = o => o.ox || 0, by0 = o => o.oy || 0;

	// ---------- the page's state ----------
	let W = 0, H = 0, geo = null, L = null, hits = [];
	let phi = PHI0, tau = 0, tauTo = 0, rho = still ? 0 : Math.PI, T = still ? TEND : T0;
	let intro = !still, playing = !still, t0 = 0, playFrom = 0, dragging = false;
	const INTRO = 2200, PLAY = 15000, LEAD = 1000;         // the roll, the years, and how far into the roll the years begin
	const sel = CD.selection({ initial: -1, key: "e", encode: i => A[i].name, onChange: () => { CD.announce(spoken()); schedule(); } });
	const pend = {};
	const setUrl = v => { Object.assign(pend, v); CD.state.set(Object.assign({}, pend)); };
	const pin = i => { sel.pin(i); setUrl({ e: i < 0 ? null : A[i].name }); };
	function finish() { intro = false; rho = 0; if (playing) { playing = false; T = TEND; } }
	function replay() { pin(-1); intro = false; rho = 0; T = T0; playing = true; playFrom = performance.now() - LEAD; setUrl({ y: null }); schedule(); }
	function setYear(y) { finish(); T = y >= 2023 ? TEND : y + 1; setUrl({ y: y >= 2023 ? null : y }); schedule(); }
	function setView(top) { tauTo = top ? 90 * DEG : 0; setUrl({ v: top ? "pole" : null }); schedule(); }
	const counted = () => { let a = 0, b = 0; for (const x of A) if (x.t <= T) x.below ? a++ : b++; return [a, b]; };
	const say = i => i >= 0 ? [dateText(A[i]), sayOf(A[i])] : ["274 of 348", SENTENCE];
	const readout = () => say(sel.pinned);                  // what a shared link carries
	const spoken = () => sel.shown < 0 ? SENTENCE : say(sel.shown).join(". ");   // what the reader is looking at

	function layout(w, h, head) {
		if (head) { const gx = head.x + head.w + 8; return { mode: "wide", gx, gy: 0, gw: w - gx - 8, gh: h, px: head.x, pw: Math.min(head.w, 380), top: head.y + head.h + 18, bottom: h - 20 }; }
		if (w > h * 1.25) { const pw = Math.min(260, w * 0.42); return { mode: "side", gx: pw, gy: 0, gw: w - pw, gh: h, px: 16, pw: pw - 28, top: 12, bottom: h - 12, compact: h < 430, bare: true }; }
		// narrow: the two counts above the Earth, so the first screen of a phone holds the number and the picture;
		// the years and the switches under it
		const ct = w < 640 ? 54 : 42, ph = 104;
		const tl = document.querySelector(".cd-title"), tr = tl && tl.getBoundingClientRect();
		const g = tr && tr.width ? clamp(Math.round(tr.left - stage.getBoundingClientRect().left), 16, 72) : 16;   // the page's own left edge
		return { mode: "stack", gx: 0, gy: ct, gw: w, gh: h - ph - ct, px: g, pw: w - 2 * g, top: h - ph + 8, bottom: h - 8 };
	}

	// the count, the key, the years and the two switches
	function panel(c, w, h) {
		hits = [];
		const [nb, na] = counted(), stack = L.mode === "stack", x = L.px, pw = L.pw;
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		const count = (n, label, col, bx, y, big, small, maxW, under) => {
			c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(bx, y - big * 0.33); c.lineTo(bx + 16, y - big * 0.33); c.stroke();
			c.font = `600 ${big}px ${C.sans}`; c.fillStyle = C.ink; c.fillText(String(n), bx + 24, y);
			const nw = c.measureText(String(n)).width;
			c.font = `400 ${small}px ${C.sans}`; c.fillStyle = C.ink2;
			if (!under && bx + 24 + nw + 8 + c.measureText(label).width <= bx + maxW) { c.fillText(label, bx + 24 + nw + 8, y); return y; }
			c.fillText(label, bx + 24, y + small + 5); return y + small + 5;
		};
		const items = [];                                       // each: height and a draw(y) that gets its top
		if (stack) {
			const col = pw / 2;
			items.push([w < 640 ? 50 : 34, y => { count(nb, "through the Earth", AMBER, x, y + 24, 24, 13, col - 8, w < 640); count(na, "from the sky above", SKY, x + col, y + 24, 24, 13, col - 8, w < 640); }]);
		} else {
			const big = L.compact ? 30 : 44;
			const sideM = L.mode === "side";                         // a narrow column: the label goes under its number
			items.push([sideM ? big + 30 : big + 4, y => count(nb, "through the Earth", AMBER, x, y + big - 4, big, L.compact ? 13 : 17, pw)]);
			items.push([sideM ? 56 : 34, y => count(na, "from the sky above the ice", SKY, x, y + 22, L.compact ? 20 : 24, L.compact ? 13 : 15, pw)]);
			if (L.mode === "wide") items.push([30, y => {
				c.strokeStyle = C.red; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 16, y + 14); c.stroke();
				c.font = `400 15px ${C.sans}`; c.fillStyle = C.ink2; c.fillText("22 Sep 2017, in line with a blazar", x + 24, y + 19);
			}]);
		}
		if (!L.compact && !L.bare) {
			// the years: a track from 2011 to the end of 2023, filled as far as the play has got
			items.push([stack ? 46 : 54, y => {
				const tw = pw, ty = y + (stack ? 16 : 22), k = t => x + clamp((t - 2011) / 13) * tw;
				c.strokeStyle = C.ink3; c.lineWidth = 1; c.beginPath(); c.moveTo(x, ty); c.lineTo(x + tw, ty); c.stroke();
				for (let yr = 2011; yr <= 2024; yr++) { c.beginPath(); c.moveTo(k(yr), ty - 4); c.lineTo(k(yr), ty + 4); c.stroke(); }
				c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(x, ty); c.lineTo(k(T), ty); c.stroke();
				c.fillStyle = C.ink; c.beginPath(); c.arc(k(T), ty, 6, 0, 7); c.fill();
				c.font = `400 11.5px ${C.mono}`; c.fillStyle = C.ink2;
				for (const yr of [2011, 2015, 2019, 2023]) c.fillText(String(yr), k(yr) + 2, ty + 19);
				hits.push({ kind: "years", x: x - 8, y: ty - 20, w: tw + 16, h: 40, x0: x, tw });
			}]);
			items.push([stack ? 40 : 36, y => {
				c.font = `400 12px ${C.mono}`;
				const btn = (label, bx, on, kind, val) => {
					const bw = c.measureText(label).width + 22, bh = stack ? 34 : 30;
					c.fillStyle = on ? C.ink : C.paper; c.strokeStyle = C.ink; c.lineWidth = 1;
					c.beginPath(); c.roundRect(bx + 0.5, y + 0.5, bw, bh, bh / 2); c.fill(); c.stroke();
					c.fillStyle = on ? C.paper : C.ink; c.fillText(label, bx + 11, y + bh / 2 + 4.5);
					hits.push({ kind, val, x: bx, y: y - 4, w: bw, h: bh + 8 });
					return bx + bw + 8;
				};
				let bx = btn(playing ? "PLAYING" : "PLAY AGAIN", x, false, "play");
				bx = btn("FROM THE SIDE", bx + 4, tauTo < 0.5, "view", 0);
				btn(stack && w < 400 ? "FROM ABOVE" : "FROM ABOVE THE POLE", bx - 2, tauTo >= 0.5, "view", 1);
			}]);
		}
		let total = items.reduce((a, b) => a + b[0], 0);
		let y = stack ? L.top : L.mode === "wide" ? Math.max(L.top, Math.min(L.top + 14, L.bottom - total)) : Math.max(L.top, (h - total) / 2);
		if (stack) items.shift()[1](2);                         // the counts, at the top
		for (const [ih, drawItem] of items) { if (y + ih > h + 2) break; drawItem(y); y += ih; }
		const panelEnd = y;
		// the year the play has reached, large and quiet
		if (L.mode !== "side") {
			const done = T >= 2024, txt = done ? "2011–2023" : String(Math.floor(clamp(playing ? T : T - 0.001, 2011, 2023.99)));
			c.fillStyle = C.ink3; c.globalAlpha = 0.75;
			if (L.mode === "wide" && !done) { c.font = `600 64px ${C.sans}`; c.textAlign = "right"; c.fillText(txt, w - 24, h - 22); }
			else if (stack && !done) { c.font = `600 26px ${C.sans}`; c.fillText(txt, 16, L.gy + 30); }
			c.globalAlpha = 1; c.textAlign = "left";
		}
		// the reading, beside the end of the picked path
		const i = sel.shown;
		if (i >= 0 && VIS[i] && geo) {
			const a = A[i], px = SX[i], py = SY[i], value = dateText(a), words = sayOf(a).split(" "), maxW = Math.min(264, w - 24);
			c.font = `400 13.5px ${C.sans}`;
			const lines = [];
			for (const wd of words) { const t = lines.length ? lines[lines.length - 1] + " " + wd : wd; if (lines.length && c.measureText(t).width <= maxW - 20) lines[lines.length - 1] = t; else lines.push(wd); }
			c.font = `600 16px ${C.sans}`;
			const bw = Math.min(maxW, Math.max(c.measureText(value).width, ...lines.map(l => { c.font = `400 13.5px ${C.sans}`; return c.measureText(l).width; })) + 20), bh = 34 + lines.length * 18;
			// kept off the lines: under the switches on a wide screen, at the foot of the Earth on a narrow one;
			// the picked path itself turns to ink, so the two are read together
			let bx = px + 14, by = py + 12;
			if (L.mode === "wide" && panelEnd + 14 + bh < h - 8) { bx = x; by = panelEnd + 14; }
			else if (stack) {
				// the foot of the Earth, or of the part of it on the screen: never under the bar of days at the bottom
				const nav = document.querySelector(".cd-daynav"), nr = nav && nav.getBoundingClientRect();
				const seen = (nr && nr.height ? Math.min(innerHeight, nr.top) : innerHeight) - stage.getBoundingClientRect().top;
				bx = (w - bw) / 2; by = Math.max(geo.pY + 16, Math.min(L.gy + L.gh - bh - 2, seen - bh - 10));      // never over the Pole itself
			}
			else { if (bx + bw > w - 8) bx = px - 14 - bw; if (by + bh > h - 8) by = py - 12 - bh; }
			bx = clamp(bx, 8, w - bw - 8); by = clamp(by, 8, h - bh - 8);
			c.fillStyle = C.ink; c.fillRect(bx, by, bw, bh);
			c.fillStyle = C.paper; c.font = `600 16px ${C.sans}`; c.fillText(value, bx + 10, by + 23);
			c.font = `400 13.5px ${C.sans}`; lines.forEach((l, j) => c.fillText(l, bx + 10, by + 43 + j * 18));
		}
		c.restore();
	}

	// ---------- the page ----------
	let raf = 0;
	function paint() {
		const dpr = Math.min(window.devicePixelRatio || 1, 2), r = stage.getBoundingClientRect();
		if (!r.width || !r.height) return;
		if (r.width !== W || r.height !== H || cv.width !== Math.round(r.width * dpr)) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		palette();
		ctx.clearRect(0, 0, W, H);
		L = layout(W, H, CD.headBox(stage));
		geo = scene(ctx, L.gx, L.gy, L.gw, L.gh, 1, { view: { phi, tau, rho }, T, run: playing, shown: sel.shown, tight: L.gw < 520 });
		panel(ctx, W, H);
	}
	function frame(now) {
		raf = 0;
		if (!t0) { t0 = now; playFrom = now; }
		if (intro) { const e = (now - t0) / INTRO; rho = Math.PI * (1 - ease(e)); if (e >= 1) { intro = false; rho = 0; } }
		if (playing) { const e = (now - playFrom - LEAD) / PLAY; T = T0 + (TEND - T0) * clamp(e); if (e >= 1) { playing = false; T = TEND; } }
		if (!dragging && Math.abs(tau - tauTo) > 0.002) tau += (tauTo - tau) * 0.16; else if (!dragging) tau = tauTo;
		paint();
		if (intro || playing || dragging || tau !== tauTo) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

	// ---------- the reader's hands ----------
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	const hitAt = (px, py) => hits.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
	// the path under the pointer: all 348 meet at the Pole, so only the outer three quarters of each line count
	function pathAt(px, py, reach) {
		if (!geo) return -1;
		let best = -1, bd = reach;
		for (let i = 0; i < N; i++) {
			if (!VIS[i]) continue;
			const x0 = SX[i], y0 = SY[i], dx = geo.pX - x0, dy = geo.pY - y0, len2 = dx * dx + dy * dy || 1;
			const t = clamp(((px - x0) * dx + (py - y0) * dy) / len2, 0, 0.75);
			const d = Math.hypot(px - x0 - dx * t, py - y0 - dy * t) + t * 3 - (i === RED ? 3 : 0);     // nearer its far end wins a tie
			if (d < bd) { bd = d; best = i; }
		}
		return best;
	}
	const onGlobe = (px, py) => geo && Math.hypot(px - geo.cx, py - geo.cy) < geo.Rp * (1 + RAY);
	const yearAt = (b, px) => Math.floor(clamp(2011 + (px - b.x0) / b.tw * 13, 2011, 2023.999));
	let down = null;
	cv.style.touchAction = "pan-y";                           // an up-or-down swipe always scrolls the page; a sideways one turns the Earth
	cv.addEventListener("pointerdown", e => {
		const [px, py] = pos(e), b = hitAt(px, py);
		down = { id: e.pointerId, px, py, phi, tau, moved: false, b, globe: !b && onGlobe(px, py), touch: e.pointerType !== "mouse" };
		try { cv.setPointerCapture(e.pointerId); } catch (err) {}
		if (b && b.kind === "years") setYear(yearAt(b, px));
	});
	cv.addEventListener("pointermove", e => {
		const [px, py] = pos(e);
		if (down && e.pointerId === down.id) {
			if (down.b) { if (down.b.kind === "years") setYear(yearAt(down.b, px)); return; }
			const dx = px - down.px, dy = py - down.py;
			if (!down.moved && Math.hypot(dx, dy) < 6) return;
			if (!down.globe) return;
			down.moved = true; dragging = true; finish();
			const k = 1 / (geo ? geo.Rp : 200);
			phi = down.phi + dx * k;
			if (!down.touch) tau = clamp(down.tau + dy * k, 0, 90 * DEG);
			schedule(); return;
		}
		if (e.pointerType === "mouse") {
			const b = hitAt(px, py);
			if (b) { cv.style.cursor = "pointer"; sel.leave(); return; }
			const i = pathAt(px, py, 7);
			cv.style.cursor = i >= 0 ? "pointer" : onGlobe(px, py) ? "grab" : "default";
			if (i >= 0) sel.show(i); else sel.leave();
		}
	});
	const up = e => {
		const d = down; down = null;
		if (dragging) { dragging = false; tauTo = tau > 45 * DEG ? 90 * DEG : 0; setUrl({ v: tauTo ? "pole" : null }); schedule(); }
		if (!d || d.moved || e.type === "pointercancel") return;
		if (d.b) { if (d.b.kind === "play") replay(); else if (d.b.kind === "view") setView(d.b.val); return; }
		finish();
		const i = pathAt(d.px, d.py, d.touch ? 20 : 8);
		pin(i === sel.pinned ? -1 : i);
		schedule();
	};
	cv.addEventListener("pointerup", up);
	cv.addEventListener("pointercancel", up);
	cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !down) sel.leave(); });
	cv.addEventListener("keydown", e => {
		const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
		if (dir) { e.preventDefault(); finish(); const cur = sel.shown, nx = cur < 0 ? (dir > 0 ? 0 : N - 1) : cur + dir; pin(nx < 0 || nx >= N ? -1 : nx); schedule(); }
		else if (e.key === "Escape" || e.key === "Home") { e.preventDefault(); finish(); T = TEND; tauTo = 0; phi = PHI0; pin(-1); setUrl({ y: null, v: null }); schedule(); }
		else if (e.key === "v" || e.key === "V") setView(tauTo < 0.5);
		else if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); replay(); }
	});

	new ResizeObserver(schedule).observe(stage); if (headEl) new ResizeObserver(schedule).observe(headEl);
	const fonts = Promise.all([document.fonts.load(`600 44px ${C.sans}`), document.fonts.load(`400 15px ${C.sans}`), document.fonts.load(`400 12px ${C.mono}`)]).catch(() => {});
	document.fonts.ready.then(schedule); fonts.then(schedule);
	document.addEventListener("cd-theme", () => { gkey = ""; schedule(); });
	stage.addEventListener("cd:chart", schedule);
	addEventListener("scroll", () => { if (sel.shown >= 0 && L && L.mode === "stack") schedule(); }, { passive: true });
	document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });

	// ---------- the shared image: the finished picture from the side, with the sentence ----------
	function exportDraw(c, x, y, w, h, u) {
		palette();
		c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
		const wide = w / h > 1.3, view = { phi: PHI0, tau: 0, rho: 0 };
		const key = (kx, ky, k) => {
			const fs = 22 * k, rows = [[AMBER, "274 through the Earth"], [SKY, "74 from the sky above the ice"], [C.red, "22 Sep 2017, in line with a blazar"]];
			c.font = `400 ${fs}px ${C.sans}`;
			rows.forEach(([col, t], j) => {
				const yy = ky + j * fs * 1.55;
				c.strokeStyle = col; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(kx, yy - fs * 0.32); c.lineTo(kx + 26 * k, yy - fs * 0.32); c.stroke();
				c.fillStyle = C.ink2; c.fillText(t, kx + 38 * k, yy);
			});
			return ky + 3 * fs * 1.55;
		};
		const wrap = (t, maxW) => { const out = []; for (const wd of t.split(" ")) { const s = out.length ? out[out.length - 1] + " " + wd : wd; if (out.length && c.measureText(s).width <= maxW) out[out.length - 1] = s; else out.push(wd); } return out; };
		if (wide) {
			const tw = w * 0.42;
			c.font = `600 ${124 * u}px ${C.sans}`; c.fillStyle = C.ink; c.fillText("274 of 348", x, y + 118 * u);
			c.font = `400 ${46 * u}px ${C.sans}`;
			let ty = y + 118 * u + 70 * u;
			for (const l of wrap("neutrino alerts reached the South Pole from below: through the Earth.", tw)) { c.fillText(l, x, ty); ty += 57 * u; }
			key(x, ty + 40 * u, u * 1.4);
			c.font = `400 ${22 * u}px ${C.mono}`; c.fillStyle = C.ink2;
			c.fillText("ICECUBE ALERTS, 2011–2023 · ONE LINE EACH", x, y + h - 6 * u);
			scene(c, x + tw + 10 * u, y, w - tw - 10 * u, h, u * 2, { view, T: TEND, run: false, shown: -1, exporting: true, tight: true, mx: 0 });
		} else {
			c.font = `600 ${62 * u}px ${C.sans}`; c.fillStyle = C.ink;
			let ty = y + 58 * u;
			for (const l of wrap(SENTENCE, w)) { c.fillText(l, x, ty); ty += 70 * u; }
			c.font = `400 ${21 * u}px ${C.mono}`; c.fillStyle = C.ink2;
			c.fillText("ICECUBE NEUTRINO ALERTS, 2011–2023 · ONE LINE EACH", x, ty - 14 * u);
			const kh = 3 * 22 * 1.15 * u * 1.55;
			key(x, y + h - kh + 22 * u, u * 1.15);
			scene(c, x, ty + 4 * u, w, y + h - kh - 14 * u - ty, u * 1.7, { view, T: TEND, run: false, shown: -1, exporting: true, mx: 0 });
		}
		c.restore();
		gkey = "";
		schedule();                                           // the image used the same position arrays: repaint the page's own
	}
	CD.exporter = { readout, ready: () => fonts, draw: exportDraw };

	// ---------- the link's view, or else the years play ----------
	const q = new URLSearchParams(location.search);
	const ei = A.findIndex(a => a.name === q.get("e")), yq = +q.get("y");
	if (q.get("v") === "pole") { tau = tauTo = 90 * DEG; finish(); pend.v = "pole"; }
	if (yq >= 2011 && yq <= 2022) { finish(); T = yq + 1; pend.y = yq; }
	if (ei >= 0) { finish(); if (A[ei].t > T) { T = TEND; delete pend.y; } pend.e = A[ei].name; sel.pin(ei); }
	CD.announce(spoken());
	schedule();
})();
