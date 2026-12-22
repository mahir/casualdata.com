// 2026-12-22 — the wall of screens. A cinema seen from the back row: the 200 biggest opening weekends in US and
// Canadian cinemas, one screen each. Every screen is the same height and its width is the money, on one scale. The
// curtains start closed down to what each film took in its own day (Doomsday the widest), then draw back to the same
// sum in November 2026 dollars, and the wall sorts itself again: Endgame passes it. The bright centre of each screen
// stays what it took then. In the seats, one seat is a million tickets: Endgame's opening against Doomsday's.
// The switch (or Enter) closes and opens the curtains; a tap on a screen names the film (?f=its rank on the list).
// Reduced motion, a pinned link and the share images draw the finished frame.
(function () {
	const C = CD.colors, D = window.DAY_DATA, X = D.context, F = D.films, N = F.length;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
	const ease = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
	const ORD_THEN = F.map((_, i) => i), ORD_NOW = ORD_THEN.slice().sort((a, b) => F[b].now - F[a].now);
	const RANK_NOW = []; ORD_NOW.forEach((i, r) => { RANK_NOW[i] = r; });
	const IE = F.findIndex(f => f.t === "Avengers: Endgame"), ID = F.findIndex(f => f.t === "Avengers: Doomsday");
	const E = F[IE], DD = F[ID];
	const M = v => "$" + Math.round(v / 1e6) + "m";
	const mill = n => { const v = Math.round(n / 1e5) / 10; return (v >= 10 && Math.abs(v - Math.round(v)) < 0.11 ? String(Math.round(v)) : v.toFixed(1)) + " million"; };
	const monthOf = d => new Date(d + "T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
	const KC = 0.0145 / 1e6;                                   // a screen's width in screen-heights, per dollar: one scale for all 200
	const SEATS = Math.ceil(Math.max(E.tix, DD.tix) / 1e6);    // one seat = a million tickets

	// The day's own colours, each with a day and a night value: blue velvet for curtains and seats (scenery), a
	// lit screen whose bright centre is the dollars then and whose dimmer flanks are what today's money adds.
	const pal = () => C.dark
		? { room: "#100C0B", floor: "#070505", curtain: "#21465E", fold: "#17354A", core: "#FFF0D2", flank: "#A99A7C", text: "#1B1509", frame: null, seat: "#24475E", seatTop: "#3A6583", glow: "rgba(255,226,170,.33)", sheen: "#346888", stage: "#050404" }
		: { room: "#E9E2D5", floor: "#D9D0BF", curtain: "#2E5C78", fold: "#234C65", core: "#FFFFFF", flank: "#A39472", text: "#1B1509", frame: "rgba(40,30,10,.5)", seat: "#3A6079", seatTop: "#2A4D65", glow: null, sheen: "#4B80A0", stage: "#BDB29C" };

	const SENTENCE = `Avengers: Doomsday opened to ${M(DD.then)}, the most of any film. In today’s money, Avengers: Endgame’s ${M(E.then)} of 2019 is ${M(E.now)}.`;
	const SMALL = "Friday-to-Sunday openings in the US and Canada, as of 21 Dec 2026; today’s money is November 2026 dollars (CPI-U). Tickets are estimates from each year’s average price (2025’s for 2026). Box Office Mojo; BLS; The Numbers.";
	const KEY = "All 200 openings, on a smaller scale. A screen is as wide as its opening weekend; its bright centre is what it took in its day.";
	const SECOND = "In today’s money, Doomsday comes second of the 200.";
	const FIRST = "In the dollars of their day, Doomsday comes first of the 200.";
	// a reading: one number and one plain sentence
	function reading(i) {
		const f = F[i], same = Math.abs(f.now - f.then) < 5e5;
		return [M(f.now) + (same ? "" : " today"), `${f.t} opened to ${M(f.then)} in ${monthOf(f.d)}, about ${mill(f.tix)} tickets.`];
	}
	function wrap(c, text, w) {
		const out = [];
		for (const word of text.split(" ")) { const t = out.length ? out[out.length - 1] + " " + word : word; if (out.length && c.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word); }
		return out;
	}
	function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }

	// ---------- the wall: screens in rows, in rank order, left to right ----------
	function pack(order, R, h) {
		const k = h * KC, gx = Math.max(2, h * 0.14), gy = Math.max(3, h * 0.26), pos = new Array(N);
		let x = 0, row = 0;
		for (const i of order) {
			const w = F[i].now * k;
			if (x > 0 && x + w > R.w + 0.5) { x = 0; row++; }
			pos[i] = { x: R.x + x, y: R.y + row * (h + gy), w };
			x += w + gx;
		}
		return { pos, bottom: (row + 1) * (h + gy) - gy };
	}
	const fits = {};
	function fit(R) {
		const key = [Math.round(R.w), Math.round(R.h)].join("x");
		if (fits[key]) return fits[key];
		let lo = 3, hi = Math.min(90, R.w * 0.94 / (E.now * KC));
		const ok = h => pack(ORD_THEN, R, h).bottom <= R.h && pack(ORD_NOW, R, h).bottom <= R.h;
		if (ok(hi)) lo = hi; else for (let n = 0; n < 22; n++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
		return (fits[key] = lo);
	}

	// one screen: its slot is its width in today's money; the curtains cover it down to the dollars of its day
	function screen(c, i, x, y, w, h, open, P, s) {
		const f = F[i], lw = lerp(f.then, f.now, open) / f.now * w, cw = f.then / f.now * w, cx = x + w / 2, red = i === ID;
		if (w - lw > 0.6) {
			c.fillStyle = P.curtain; c.fillRect(x, y, w, h);
			c.fillStyle = P.fold; const st = Math.max(2.5 * s, h * 0.16);
			for (let fx = x + st * 0.4; fx < x + w - 0.5; fx += st) if (fx < cx - lw / 2 - 0.5 || fx > cx + lw / 2) c.fillRect(fx, y, Math.max(0.8, st * 0.3), h);
		}
		if (P.glow) { c.shadowColor = red ? "rgba(255,70,50,.45)" : P.glow; c.shadowBlur = Math.max(4, h * 0.45); }
		c.fillStyle = red ? C.red : P.flank; c.fillRect(cx - lw / 2, y, lw, h);
		c.shadowBlur = 0; c.shadowColor = "transparent";
		if (!red) { c.fillStyle = P.core; c.fillRect(cx - cw / 2, y, cw, h); }
		if (P.frame) { c.strokeStyle = P.frame; c.lineWidth = Math.max(0.5, 0.6 * s); c.strokeRect(cx - lw / 2, y, lw, h); }
		return lw;
	}
	// what a screen says: its film and its money, if they fit
	// (white words on the red by day; by night the red is lighter, so the dark words read better on it)
	function words(c, i, x, y, w, h, lw, open, P, s, minFs, big) {
		const f = F[i], red = i === ID, cx = x + w / 2, val = M(lerp(f.then, f.now, open));
		const fs = Math.max(minFs, Math.min(h * (h > 2.6 * minFs ? 0.36 : 0.52), 22 * s));
		if (h < fs * 1.12) return;
		const cw = red ? lw : Math.min(lw, f.then / f.now * w);
		const room = cw - Math.max(6 * s, fs * 0.5), wt = i === IE || red ? 700 : 500;
		c.fillStyle = red && !C.dark ? "#FFFFFF" : P.text; c.textAlign = "center"; c.textBaseline = "alphabetic";
		c.font = `${wt} ${fs}px ${C.sans}`;
		const full = big && f.t.length < 22 ? f.t : f.s;
		if (h >= fs * 2.45) {                                   // two lines: the film, then the money
			const name = c.measureText(full).width <= room ? full : c.measureText(f.s).width <= room ? f.s : null;
			if (name) { c.fillText(name, cx, y + h / 2 - fs * 0.12); c.font = `400 ${fs}px ${C.mono}`; c.fillText(val, cx, y + h / 2 + fs * 0.98); return; }
		}
		const one = f.s + " " + val;
		if ((i === IE || red) && c.measureText(one).width <= room) { c.fillText(one, cx, y + h / 2 + fs * 0.35); return; }
		if (c.measureText(f.s).width <= room) c.fillText(f.s, cx, y + h / 2 + fs * 0.35);
	}

	// ---------- the seats, from the back row: one seat is a million tickets ----------
	// Endgame's opening fills all 39; Doomsday's fills the red heads, and the hollow ones are the people it did not have.
	const PER = 13, SROWS = Math.ceil(SEATS / PER);
	const THIRD = Math.abs(X.ticketsFallPct - 100 / 3) < 2;     // 33.4% fewer: "a third"
	const TOTALS = "One seat is a million tickets, estimated from average prices. All films together have sold " + (THIRD ? "a third" : Math.round(X.ticketsFallPct) + "%") + " fewer tickets in 2026 so far than in all of 2019.";
	function seats(c, R, s, P, t, o) {
		const pitch = Math.min(R.w / PER, 46 * s, o.maxPitch || 1e9), fs = Math.max(o.minFs, Math.min(14 * s, pitch * 0.62)), lab = o.bare ? 0 : fs * 1.4 * 2 + 5 * s;
		const sc = k => 0.8 + 0.2 * k / Math.max(1, SROWS - 1), rowY = []; let hh = 0;
		for (let k = 0; k < SROWS; k++) { rowY.push(hh + pitch * sc(k) * 0.42); hh += pitch * sc(k) * (k === SROWS - 1 ? 1.34 : 0.92); }
		const tf = Math.max(o.minFs, 12.5 * s); c.font = `400 ${tf}px ${C.sans}`; const tl = o.bare ? [] : wrap(c, TOTALS, R.w), totH = tl.length ? tl.length * tf * 1.35 + 9 * s : 0;
		const total = lab + hh + totH;
		if (o.measure) return total;
		let y = R.y + R.h - total; const bx = R.x + (R.w - PER * pitch) / 2;
		c.textBaseline = "alphabetic";
		if (lab) {
			const d = `Red heads: Doomsday, about ${mill(DD.tix)}`, bx0 = o.oneLine ? bx : R.x;
			c.font = `600 ${fs}px ${C.sans}`;
			c.textAlign = "left"; c.fillStyle = C.ink; c.fillText(d + " tickets", bx0, y + fs);   // ink, not red: red text on the floor is under 3:1 by day
			c.fillStyle = C.ink; c.fillText(`Hollow heads: about ${Math.round(X.gapTickets / 1e6)} million more tickets for Endgame`, bx0, y + fs * 2.4);
			y += lab;
		}
		const taken = DD.tix / 1e6 * t, all = E.tix / 1e6 * t;
		for (let k = 0; k < SROWS; k++) {
			const q = pitch * sc(k), x0 = bx + (PER * pitch - PER * q) / 2, by = y + rowY[k], bw = q * 0.84, bh = q * 0.92, r = q * 0.3;
			for (let j = 0; j < PER; j++) {
				const n = k * PER + j; if (n >= SEATS) break;
				const sx = x0 + j * q + (q - bw) / 2, hx = sx + bw / 2, hy = by - r * 0.3, part = clamp(taken - n, 0, 1), here = clamp(all - n, 0, 1);
				if (here > 0 && part < 1) {                            // came to Endgame, not to Doomsday: a hollow head
					c.globalAlpha = here; c.fillStyle = o.paper || P.room; c.beginPath(); c.arc(hx, hy, r, 0, 6.2832); c.fill();
					c.strokeStyle = C.ink; c.lineWidth = Math.max(1, q * 0.055); c.beginPath(); c.arc(hx, hy, r - c.lineWidth / 2, 0, 6.2832); c.stroke(); c.globalAlpha = 1;
				}
				if (part > 0) { c.save(); if (part < 1) { c.beginPath(); c.rect(hx - r, hy - r, 2 * r * part, 2 * r); c.clip(); } c.fillStyle = C.red; c.beginPath(); c.arc(hx, hy, r, 0, 6.2832); c.fill(); c.restore(); }
				c.fillStyle = P.seat; rr(c, sx, by, bw, bh, Math.min(bw * 0.3, 7 * s)); c.fill();
				c.fillStyle = P.seatTop; c.fillRect(sx + bw * 0.12, by + Math.max(1, bh * 0.12), bw * 0.76, Math.max(0.8, bh * 0.09));
			}
		}
		c.font = `400 ${tf}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left";
		tl.forEach((l, k) => c.fillText(l, R.x, y + hh + 7 * s + tf + k * tf * 1.35));
		return total;
	}

	// ---------- a screen close up: a stage as wide as the biggest opening, its curtains drawn to this film's money ----------
	function drape(c, x, y, w, h, P) {
		if (w <= 0.3) return;
		c.fillStyle = P.curtain; c.fillRect(x, y, w, h);
		const n = 8, fw = w / n;
		for (let k = 0; k < n; k++) { c.fillStyle = P.fold; c.fillRect(x + k * fw + fw * 0.55, y, fw * 0.45, h); c.fillStyle = P.sheen; c.fillRect(x + k * fw + fw * 0.12, y, Math.max(0.5, fw * 0.14), h); }
	}
	function bigScreen(c, x, y, w, h, i, open, P, s) {
		const f = F[i], red = i === ID, lw = lerp(f.then, f.now, open) / E.now * w, cw = Math.min(lw, f.then / E.now * w), cx = x + w / 2, dr = Math.max(6 * s, w * 0.02), vh = Math.max(4 * s, h * 0.1);
		c.fillStyle = P.stage; c.fillRect(x - dr, y, w + 2 * dr, h);
		if (P.glow) { c.shadowColor = red ? "rgba(255,70,50,.5)" : P.glow; c.shadowBlur = h * 0.5; }
		c.fillStyle = red ? C.red : P.flank; c.fillRect(cx - lw / 2, y, lw, h);
		c.shadowBlur = 0; c.shadowColor = "transparent";
		if (!red) { c.fillStyle = P.core; c.fillRect(cx - cw / 2, y, cw, h); }
		drape(c, x - dr, y, cx - lw / 2 - (x - dr), h, P); drape(c, cx + lw / 2, y, x + w + dr - (cx + lw / 2), h, P);
		// the pelmet over the stage
		c.fillStyle = P.fold; c.fillRect(x - dr, y - vh, w + 2 * dr, vh);
		c.fillStyle = P.curtain; const sc = Math.max(8 * s, h * 0.28), nn = Math.max(1, Math.round((w + 2 * dr) / sc)), sw = (w + 2 * dr) / nn;
		for (let k = 0; k < nn; k++) { c.beginPath(); c.ellipse(x - dr + (k + 0.5) * sw, y - vh * 0.1, sw / 2, vh * 1.1, 0, 0, Math.PI); c.fill(); }
		// what it took in its day, measured across the bright centre
		const f3 = Math.max(10 * s, Math.min(h * 0.14, 14 * s)), mark = `${M(f.then)} in ${f.d.slice(0, 4)}`;
		c.font = `400 ${f3}px ${C.mono}`; const mw = c.measureText(mark).width;
		const marked = !red && open > 0.85 && f.now - f.then > 5e5 && mw + 22 * s < cw && h > f3 * 5;
		if (marked) {
			const my = y + h - f3 * 0.95; c.globalAlpha = clamp((open - 0.85) / 0.15, 0, 1);
			c.strokeStyle = P.text; c.fillStyle = P.text; c.lineWidth = Math.max(0.8, s);
			c.beginPath(); c.moveTo(cx - cw / 2 + 1, my); c.lineTo(cx - mw / 2 - 6 * s, my); c.moveTo(cx + mw / 2 + 6 * s, my); c.lineTo(cx + cw / 2 - 1, my);
			c.moveTo(cx - cw / 2 + 1, my - f3 * 0.5); c.lineTo(cx - cw / 2 + 1, my + f3 * 0.5); c.moveTo(cx + cw / 2 - 1, my - f3 * 0.5); c.lineTo(cx + cw / 2 - 1, my + f3 * 0.5); c.stroke();
			c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(mark, cx, my + f3 * 0.36); c.globalAlpha = 1;
		}
		// the film's card on its screen
		const room = lw - 14 * s, val = M(lerp(f.then, f.now, open));
		c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = red && !C.dark ? "#FFFFFF" : P.text;
		let f2 = Math.min(h * 0.4, 46 * s); const f1 = Math.max(Math.min(h * 0.2, 24 * s), Math.min(10 * s, h * 0.26));
		c.font = `600 ${f2}px ${C.sans}`;
		const vw = c.measureText(val).width;
		if (vw > room) f2 *= room / vw;                         // a narrow screen still says its money, in smaller figures
		if (f2 < 10 * s) return;
		c.font = `600 ${f1}px ${C.sans}`;
		const name = [f.t, f.s].find(t => c.measureText(t).width <= room);
		if (name && f1 >= 9 * s) { if (marked) c.translate(0, -h * 0.07); c.fillText(name, cx, y + h * 0.36 + vh * 0.3); c.font = `600 ${f2}px ${C.sans}`; c.fillText(val, cx, y + h * 0.36 + vh * 0.3 + f2 * 0.98); if (marked) c.translate(0, h * 0.07); }
		else { c.font = `600 ${f2}px ${C.sans}`; c.fillText(val, cx, y + h / 2 + f2 * 0.36 + vh * 0.3); }
	}
	function caption(c, x, y, w, i, s, fs) {
		const f = F[i];
		c.font = `400 ${fs}px ${C.sans}`; c.textAlign = "left"; c.textBaseline = "alphabetic";
		const tail = [`: ${M(f.then)} in ${monthOf(f.d)}, about ${mill(f.tix)} tickets`, `: ${M(f.then)} in ${monthOf(f.d)}`];
		let name = f.t, t = tail[0];
		for (const [nm, tl] of [[f.t, tail[0]], [f.s, tail[0]], [f.t, tail[1]], [f.s, tail[1]]]) { name = nm; t = tl; c.font = `600 ${fs}px ${C.sans}`; const nw = c.measureText(nm).width; c.font = `400 ${fs}px ${C.sans}`; if (nw + c.measureText(tl).width <= w) break; }
		c.font = `600 ${fs}px ${C.sans}`; const tot = c.measureText(name).width + c.measureText(t).width;
		if (tot > w) fs = Math.max(9.5 * s, fs * w / tot * 0.97);   // a very long title: the line shrinks to stay on the page
		c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink; c.fillText(name, x, y); const nw = c.measureText(name).width;
		c.font = `400 ${fs}px ${C.sans}`; c.fillStyle = C.ink; c.fillText(t, x + nw, y);
	}

	// ---------- the scene ----------
	// st: { m (0 dollars then .. 1 today's money), sel, seat (0..1 the seats filled) };  o: { hb, room, noUi, minFs, touch }
	function scene(c, B, s, st, o) {
		const P = pal(), hb = o.hb, wide = !!hb, compact = B.h < (wide ? 420 : 500) * s && !o.full, minFs = (o.minFs || (compact ? 9 : 11.5)) * s;
		const open = ease(clamp(st.m / 0.6, 0, 1)), move = ease(clamp((st.m - 0.3) / 0.7, 0, 1));
		const rx = wide ? hb.x + hb.w + 40 * s : B.x, RM = o.room || { x: wide ? rx - 22 * s : B.x, y: B.y, w: B.x + B.w - (wide ? rx - 22 * s : B.x), h: B.h };
		c.fillStyle = P.room; c.fillRect(RM.x, RM.y, RM.w, RM.h);
		const G = { rects: [], sw: null };
		let top = B.y + (o.room ? 10 * s : 0), bot = B.y + B.h - (o.room ? 8 * s : 0);
		const ui = !o.noUi && !compact;
		// the switch
		const sw = (x, y) => {
			const labels = ["Dollars then", "Today’s money"], fs = 13.5 * s, hh = 32 * s; c.font = `600 ${fs}px ${C.sans}`;
			const ws = labels.map(l => c.measureText(l).width + 26 * s); let cx = x;
			G.sw = { x, y, w: ws[0] + ws[1], h: hh, mid: x + ws[0] };
			labels.forEach((l, k) => {
				const on = ((st.opening ? st.m : st.target) >= 0.5) === (k === 1);
				c.fillStyle = on ? C.ink : C.paper; rr(c, cx, y, ws[k], hh, 0); c.fill();
				c.strokeStyle = C.ink; c.lineWidth = 1 * s; c.strokeRect(cx + 0.5 * s, y + 0.5 * s, ws[k] - s, hh - s);
				c.fillStyle = on ? C.paper : C.ink; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(l, cx + ws[k] / 2, y + hh / 2 + fs * 0.35);
				cx += ws[k];
			});
		};
		const cur = st.sel, show = cur >= 0 && cur !== ID ? cur : IE;   // Doomsday is always the lower screen
		c.textAlign = "left"; c.textBaseline = "alphabetic";
		if (ui && !wide) { sw(B.x, top); top += 32 * s + 16 * s; }
		if (ui && wide) {
			let ty = hb.y + hb.h + 30 * s;
			sw(hb.x, ty); ty += 32 * s + 14 * s;
			c.font = `400 ${15 * s}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left";
			for (const l of wrap(c, KEY, Math.min(hb.w, 380 * s))) { ty += 21 * s; c.fillText(l, hb.x, ty); }
		}
		if (wide) top += 26 * s;
		// close up: the chosen film (Endgame until the reader picks one) over Doomsday, on one scale
		const xr = B.x + B.w - (wide ? 22 * s : 0), fullW = xr - rx;
		{
			const bh = compact ? clamp(B.h * 0.13, 26 * s, 46 * s) : clamp(B.h * 0.105, 58 * s, 100 * s), bw = Math.min(fullW * 0.955, bh * 9), bx = rx + (fullW - bw) / 2, vh = Math.max(4 * s, bh * 0.1);
			for (const i of [show, ID]) { top += vh; bigScreen(c, bx, top, bw, bh, i, i === ID ? 1 : open, P, s); top += bh + (compact ? 5 : 9) * s; }
			if (!compact) {                                        // one line under them: the chosen film, or where Doomsday stands
				let fs = Math.max(minFs, 13.5 * s);
				if (cur >= 0) caption(c, rx, top + fs * 1.05, fullW, cur, s, fs);
				else {
					const line = st.m >= 0.5 ? SECOND : FIRST;           // the line follows the switch
					c.font = `400 ${fs}px ${C.sans}`; if (c.measureText(line).width > fullW) { fs = Math.max(minFs, fs * fullW / c.measureText(line).width); c.font = `400 ${fs}px ${C.sans}`; }
					c.fillStyle = C.ink; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(line, rx, top + fs * 1.05);
				}
				top += fs * 1.8;
			}
		}
		// the seats: under the two screens on a narrow page, along the bottom of the room on a wide one
		const so = { minFs, bare: compact, oneLine: fullW > 560 * s, maxPitch: (bot - top) * (wide ? 0.075 : 0.085) };
		const sh = o.noSeats ? 0 : seats(c, { x: rx, y: 0, w: fullW, h: 0 }, s, P, st.seat, { ...so, measure: true });
		let wallBot = bot;
		if (!o.noSeats && !wide) {
			c.fillStyle = P.floor; c.fillRect(RM.x, top, RM.w, sh + 16 * s);
			seats(c, { x: rx, y: top + 9 * s, w: fullW, h: sh }, s, P, st.seat, so); top += sh + 16 * s + 6 * s;
		} else if (!o.noSeats) {
			c.fillStyle = P.floor; c.fillRect(RM.x, bot - sh - 10 * s, RM.w, RM.y + RM.h - (bot - sh - 10 * s));
			seats(c, { x: rx, y: top, w: fullW, h: bot - top }, s, P, st.seat, so); wallBot = bot - sh - 22 * s;
		}
		// what the wall is, where the page has not said it beside the title
		if (!compact && !(ui && wide)) {
			const kf = Math.max(minFs, 12.5 * s); c.font = `400 ${kf}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left"; c.textBaseline = "alphabetic";
			const ls = wrap(c, KEY, fullW); ls.forEach((l, k) => c.fillText(l, rx, top + kf * 1.05 + k * kf * 1.32)); top += ls.length * kf * 1.32 + 7 * s;
		}
		// the wall
		const R = { x: rx, y: top + 4 * s, w: fullW, h: wallBot - top - 4 * s };
		const h = fit(R), A = pack(ORD_THEN, R, h).pos, Z = pack(ORD_NOW, R, h).pos;
		const list = ORD_NOW.slice().reverse().filter(i => i !== cur); if (cur >= 0) list.push(cur);   // the smallest first, so the leaders pass in front
		let named = 0;
		{ const fsn = Math.max(minFs, Math.min(h * (h > 2.6 * minFs ? 0.36 : 0.52), 22 * s)); c.font = `500 ${fsn}px ${C.sans}`; while (named < 60 && h >= fsn * 1.12 && c.measureText(F[ORD_NOW[named]].s).width <= Z[ORD_NOW[named]].w - Math.max(8 * s, fsn * 0.9)) named++; }
		for (const i of list) {
			const a = A[i], z = Z[i];
			const x = lerp(a.x, z.x, move), y = lerp(a.y, z.y, move);
			const lw = screen(c, i, x, y, z.w, h, open, P, s);
			if (RANK_NOW[i] < named) words(c, i, x, y, z.w, h, lw, open, P, s, minFs, false);
			c.globalAlpha = 1;
			if (i === cur || (i === IE && cur < 0)) { c.strokeStyle = C.ink; c.lineWidth = (i === cur ? 2 : 1.5) * s; c.strokeRect(x + (z.w - lw) / 2 - 1.5 * s, y - 1.5 * s, lw + 3 * s, h + 3 * s); }
			G.rects[i] = { x, y, w: z.w, h };
		}
		G.h = h;
		return G;
	}

	// ---------- the page ----------
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const params = new URLSearchParams(location.search);
	const qf = +params.get("f"), qi = qf >= 1 && qf <= N ? qf - 1 : -1;
	const still = reduced || qi >= 0;
	const st = { m: still ? 1 : 0, target: 1, sel: qi, seat: still ? 1 : 0, opening: !still };
	let W = 0, H = 0, dpr = 1, G = null, raf = 0, last = performance.now(), hold = still ? 0 : 0.7, dur = 1.7;
	const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
	const readout = () => st.sel < 0 ? [SENTENCE] : reading(st.sel);
	function frame(now) {
		raf = 0;
		const dt = Math.min(0.1, (now - last) / 1000); last = now;
		const r = stage.getBoundingClientRect();
		dpr = Math.min(2, window.devicePixelRatio || 1);
		if (r.width !== W || r.height !== H) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		let moving = false;
		if (hold > 0) { hold -= dt; moving = true; }
		else if (st.m !== st.target) { const d = dt / dur; st.m = st.m < st.target ? Math.min(st.target, st.m + d) : Math.max(st.target, st.m - d); moving = true; }
		if (st.seat < 1) { st.seat = Math.min(1, st.seat + dt / 1.4); moving = true; }
		if (st.opening && hold <= 0 && st.m === st.target) st.opening = false;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		const hb = CD.headBox(stage), pad = W < 600 ? 16 : 24;
		G = scene(ctx, { x: hb ? pad : pad, y: hb ? 0 : 6, w: W - 2 * pad, h: H - (hb ? 0 : 12) }, 1, st, hb ? { hb, touch, room: null } : { hb, touch, room: { x: 0, y: 0, w: W, h: H } });
		CD.announce(readout().join(" "));
		if (moving) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
	const settle = () => { hold = 0; st.m = st.target; st.seat = 1; st.opening = false; };
	const toggle = () => { hold = 0; st.seat = 1; st.opening = false; dur = 1.6; st.target = st.target >= 0.5 ? 0 : 1; if (reduced) st.m = st.target; schedule(); };

	const pick = CD.selection({ initial: st.sel, key: "f", encode: i => F[i].nominalRank, onChange: i => { st.sel = i; settle(); schedule(); } });
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G) return pick.pinned;
			const [mx, my] = pos(e), press = e.type === "pointerdown";
			if (G.sw && mx >= G.sw.x - 6 && mx <= G.sw.x + G.sw.w + 6 && my >= G.sw.y - 6 && my <= G.sw.y + G.sw.h + 6) {
				if (press && (mx >= G.sw.mid) !== (st.target >= 0.5)) toggle();
				return pick.pinned;
			}
			if (st.m !== st.target && !press) return pick.pinned;
			let best = -1, bd = 7;                                   // a finger may miss a small screen by a little
			for (let i = 0; i < N; i++) { const q = G.rects[i]; if (!q) continue; const dx = Math.max(q.x - mx, 0, mx - q.x - q.w), dy = Math.max(q.y - my, 0, my - q.y - q.h), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = i; } }
			return best >= 0 ? best : press ? -1 : pick.pinned;
		},
		step: (from, dir) => { const o = st.target >= 0.5 ? ORD_NOW : ORD_THEN; if (from < 0) return dir > 0 ? o[0] : o[N - 1]; const t = o.indexOf(from) + dir; return t < 0 || t >= N ? -1 : o[t]; }
	});
	cv.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
	cv.style.cursor = "pointer";
	new ResizeObserver(schedule).observe(stage);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);
	Promise.all([`600 40px ${C.sans}`, `400 15px ${C.sans}`, `700 12px ${C.sans}`, `500 12px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	schedule();

	// ---------- the shared image: the finished frame, with the sentence written in ----------
	function exportDraw(c, x, y, w, h, u) {
		const s = u * 1.5, wide = w > h * 1.3, P = pal(), est = { m: 1, target: 1, sel: -1, seat: 1 };
		c.textAlign = "left"; c.textBaseline = "alphabetic";
		c.font = `400 ${11.5 * s}px ${C.sans}`;
		const sm = wrap(c, SMALL, w), smH = sm.length * 15 * s + 8 * s;
		if (wide) {
			const tw = w * 0.37, fs = clamp(w / 34, 18 * s, 42 * s);
			c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink;
			const lines = wrap(c, SENTENCE, tw);
			lines.forEach((l, k) => c.fillText(l, x, y + fs * 0.9 + k * fs * 1.16));
			const sy = y + lines.length * fs * 1.16 + 10 * s;
			const sopt = { minFs: 11.5 * s, paper: C.paper, maxPitch: (y + h - smH - sy) * 0.2 }, stot = seats(c, { x, y: 0, w: tw, h: 0 }, s, P, 1, { ...sopt, measure: true });
			seats(c, { x, y: sy, w: tw, h: Math.min(y + h - smH - 6 * s - sy, stot + (y + h - smH - 6 * s - sy - stot) * 0.45) }, s, P, 1, sopt);
			const rxx = x + tw + 26 * s;
			scene(c, { x: rxx + 12 * s, y, w: x + w - rxx - 24 * s, h: h - smH }, s * 0.92, est, { hb: null, noUi: true, full: true, noSeats: true, room: { x: rxx, y, w: x + w - rxx, h: h - smH } });
		} else {
			const fs = clamp(w / 21, 18 * s, 42 * s);
			c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink;
			const lines = wrap(c, SENTENCE, w);
			lines.forEach((l, k) => c.fillText(l, x, y + fs * 0.9 + k * fs * 1.16));
			const top = y + lines.length * fs * 1.16 + 16 * s;
			scene(c, { x: x + 12 * s, y: top, w: w - 24 * s, h: y + h - smH - top }, s, est, { hb: null, noUi: true, full: true, room: { x, y: top, w, h: y + h - smH - top } });
		}
		c.font = `400 ${11.5 * s}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left";
		sm.forEach((l, k) => c.fillText(l, x, y + h - 3 * s - (sm.length - 1 - k) * 15 * s));
	}
	CD.exporter = { readout: () => st.sel < 0 ? [SENTENCE] : reading(st.sel), draw: (c, x, y, w, h, u) => exportDraw(c, x, y, w, h, u) };
})();
