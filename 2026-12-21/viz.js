// 2026-12-21 — the cut dollar. One drawn dollar bill for every year since 1929 and one for April to September 2026,
// fanned like a dealt deck so each shows a thin strip, and each torn where employees' pay and benefits end: the torn
// edges are the line of the series. The far piece is banded by who got the rest; gold is corporate profits. The
// front bill is one of them at full size. The page opens on that bill alone with a question: the reader drags a cut,
// and the bill then tears at the real place (after a few seconds it tears by itself). Dragging along the years puts
// any year's bill at the front (?y=1970). Reduced motion, a pinned link and the share images draw the finished frame.
(function () {
	const C = CD.colors, D = window.DAY_DATA, A = D.annual, NY = A.length;
	const ROWS = A.map(a => ({ ...a, label: String(a.y) })).concat([{ ...D.now, y: 2026 }]);
	const N = ROWS.length, NOWI = N - 1, I1970 = A.findIndex(a => a.y === 1970), I2000 = A.findIndex(a => a.y === 2000);
	const REST = ["profits", "owners", "interest", "taxes", "wear"];
	const NAMES = { profits: "corporate profits", owners: "self-employed and rent", interest: "interest and other payments", taxes: "sales, property and import taxes", wear: "replacing worn-out buildings, machines" };
	const X = D.context;
	const one = v => (Math.round(v * 10 + 1e-6) / 10).toFixed(1), cents = v => one(v) + "¢";
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
	const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
	const isRed = i => i === 0 || i === NOWI, isInk = i => i === I1970;

	// The day's own colours, each with a day and a night value: banknote paper and its engraving green, gold for
	// corporate profits (the dek names it), four quiet greens for the other bands (the key names them).
	const pal = () => C.dark
		? { paper: "#27362E", line: "#8DBDA2", profits: "#E2B23C", owners: "#597663", interest: "#2A3B31", taxes: "#4E6A58", wear: "#33483C", on: "#F2F5EE", shade: "rgba(0,0,0,.35)", pencil: "#E8E8E8" }
		: { paper: "#E7EDDC", line: "#3F6E57", profits: "#DDA51E", owners: "#A9BCA3", interest: "#D3DDC8", taxes: "#BCCBB3", wear: "#94AB90", on: "#16241C", shade: "rgba(20,40,28,.22)", pencil: "#333333" };
	const payFill = (i, P) => isRed(i) ? C.red : isInk(i) ? C.ink : P.paper;
	const engr = (i, P) => isRed(i) || isInk(i) ? C.paper : P.line;

	// a reading: one number and one plain sentence
	function reading(i) {
		const r = ROWS[i];
		if (i === NOWI) return [cents(r.pay), `of each dollar the US earned from April to September 2026 went to workers’ pay, ${cents(-X.changeSince2000.pay)} less than in 2000. Corporate profits got a record ${cents(r.profits)}.`];
		if (i === 0) return [cents(r.pay), "went to workers’ pay in 1929, the first year on record and the only other time under half."];
		if (i === I1970) return [cents(r.pay), "went to workers’ pay in 1970, the most on record."];
		if (r.y === 2025) return [cents(r.pay), "went to workers’ pay in 2025, the least in a full year since 1935."];
		return [cents(r.pay), r.profits < 0 ? `went to workers’ pay in ${r.y}. Corporations lost ${cents(-r.profits)}.` : `went to workers’ pay in ${r.y}. Corporate profits got ${cents(r.profits)}.`];
	}
	const SENTENCE = `${cents(D.now.pay)} of each dollar the US earned from April to September 2026 went to workers’ pay, less than half. The only other time on record was 1929.`;
	const SMALL = "Employees’ pay and benefits as a share of gross domestic income; 2026 is an early estimate. Source: US Bureau of Economic Analysis.";

	function wrap(c, text, w) {
		const out = [];
		for (const word of text.split(" ")) { const t = out.length ? out[out.length - 1] + " " + word : word; if (out.length && c.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word); }
		return out;
	}
	const rnd = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

	// ---------- one bill's face, engraved ----------
	// mode: "plain" (uncut), "pay" (the workers' piece) or "rest" (the far piece, banded by who got it)
	function face(ctx, x, y, w, h, i, mode, P, bare) {   // bare: only the top of the face will show (1), and without the far piece's lettering, where a label sits (2)
		const r = ROWS[i];
		if (mode === "rest") { let bx = x + w * r.pay / 100; for (const k of REST) { const bw = w * r[k] / 100; ctx.fillStyle = P[k]; ctx.fillRect(bx - 0.3, y, bw + 0.6, h); bx += bw; } }
		else { ctx.fillStyle = mode === "plain" ? P.paper : payFill(i, P); ctx.fillRect(x, y, w, h); }
		const e = mode === "pay" ? engr(i, P) : mode === "rest" ? P.on : P.line;
		ctx.strokeStyle = e; ctx.fillStyle = e; ctx.lineJoin = "miter";
		// fine engraving lines
		ctx.globalAlpha = mode === "rest" ? 0.16 : 0.26; ctx.lineWidth = Math.max(0.5, h * 0.005);
		ctx.beginPath();
		for (let yy = y + h * 0.13; yy < y + h * 0.88; yy += h * 0.03) { ctx.moveTo(x + w * 0.045, yy); ctx.lineTo(x + w * 0.955, yy); }
		ctx.stroke();
		ctx.globalAlpha = mode === "rest" ? 0.55 : 0.9;
		const m = h * 0.045;
		ctx.lineWidth = Math.max(1, h * 0.014); ctx.strokeRect(x + m, y + m, w - 2 * m, h - 2 * m);
		ctx.lineWidth = Math.max(0.5, h * 0.005); ctx.strokeRect(x + m * 1.9, y + m * 1.9, w - 3.8 * m, h - 3.8 * m);
		// the corner numerals
		const cr = h * 0.085;
		for (const [cx, cy] of [[x + h * 0.175, y + h * 0.26], [x + w - h * 0.175, y + h * 0.26], [x + h * 0.175, y + h * 0.74], [x + w - h * 0.175, y + h * 0.74]]) {
			if ((mode !== "plain" && h < 170) || (bare && cy > y + h / 2)) continue;      // a small bill: the cents need the room
			ctx.beginPath(); ctx.arc(cx, cy, cr, 0, 6.2832); ctx.lineWidth = Math.max(0.8, h * 0.01); ctx.stroke();
			ctx.font = `700 ${cr * 1.45}px ${C.sans}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("1", cx, cy + cr * 0.06);
		}
		// the medallion at the bill's centre: its middle is the 50¢ mark
		const mx = x + w / 2, my = y + h / 2;
		ctx.lineWidth = Math.max(0.6, h * 0.007);
		for (const k of [1, 0.84, 0.3]) { ctx.beginPath(); ctx.ellipse(mx, my, h * 0.17 * k, h * 0.215 * k, 0, 0, 6.2832); ctx.stroke(); }
		ctx.beginPath();
		for (let a = 0; a < 36; a++) { const t = a / 36 * 6.2832; ctx.moveTo(mx + Math.cos(t) * h * 0.051, my + Math.sin(t) * h * 0.0645); ctx.lineTo(mx + Math.cos(t) * h * 0.143, my + Math.sin(t) * h * 0.18); }
		ctx.stroke();
		// the lettering
		ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${h * 0.082}px ${C.sans}`; try { ctx.letterSpacing = `${h * 0.02}px`; } catch (err) {}
		const cut = x + w * r.pay / 100;
		if (mode === "plain") ctx.fillText("ONE DOLLAR OF US INCOME", mx, y + h * 0.168);
		else if (!(bare === 2 && mode === "rest")) {
			const t = mode === "pay" ? "ONE DOLLAR" : "OF US INCOME", room = (mode === "pay" ? cut - x : x + w - cut) - h * 0.62, tw = ctx.measureText(t).width;
			if (tw > room) { ctx.font = `600 ${h * 0.082 * room / tw}px ${C.sans}`; try { ctx.letterSpacing = `${h * 0.02 * room / tw}px`; } catch (err) {} }
			ctx.fillText(t, mode === "pay" ? (x + cut) / 2 : (cut + x + w) / 2, y + h * 0.168);
			try { ctx.letterSpacing = `${h * 0.02}px`; } catch (err) {}
		}
		ctx.font = `400 ${h * 0.066}px ${C.mono}`;
		if (mode !== "rest" && !bare) {
			const t = "SERIES " + r.label.toUpperCase(), room = (mode === "plain" ? w : cut - x) - h * 0.3, tw = ctx.measureText(t).width;
			if (tw > room) { ctx.font = `400 ${h * 0.066 * room / tw}px ${C.mono}`; try { ctx.letterSpacing = `${h * 0.02 * room / tw}px`; } catch (err) {} }
			ctx.fillText(t, mode === "plain" ? mx : (x + cut) / 2, y + h * 0.9);
		}
		try { ctx.letterSpacing = "0px"; } catch (err) {}
		ctx.globalAlpha = 1;
	}
	// the torn edge of bill i, top to bottom (t = 0: a straight cut)
	function tearPath(x, y, w, h, i, t) {
		const cx = x + w * ROWS[i].pay / 100, pts = [], n = 16;
		for (let k = 0; k <= n; k++) pts.push([cx + (rnd(i, k) - 0.5) * w * 0.016 * t * (k % 2 ? 1 : 0.5), y - 1 + (h + 2) * k / n]);
		return pts;
	}
	// the front bill: whole (tear = 0, the question) or in two pieces
	function bill(ctx, x, y, w, h, i, tear, gap, P, s, bare) {
		const r = ROWS[i];
		ctx.fillStyle = P.shade; ctx.fillRect(x + 3 * s, y + 4 * s, w + gap * tear, h);
		if (tear <= 0) { face(ctx, x, y, w, h, i, "plain", P, bare); return; }
		const pts = tearPath(x, y, w, h, i, tear), cx = x + w * r.pay / 100;
		ctx.save(); ctx.beginPath(); ctx.moveTo(x - 2, y - 2); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(x - 2, y + h + 2); ctx.closePath(); ctx.clip();
		face(ctx, x, y, w, h, i, "pay", P, bare); ctx.restore();
		ctx.save(); ctx.translate(gap * tear, 0); ctx.translate(cx, y + h); ctx.rotate(-0.012 * tear); ctx.translate(-cx, -(y + h));
		ctx.beginPath(); ctx.moveTo(x + w + 2, y - 2); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(x + w + 2, y + h + 2); ctx.closePath(); ctx.clip();
		face(ctx, x, y, w, h, i, "rest", P, bare);
		// each band's cents, on the band
		const la = bare ? 0 : clamp((tear - 0.6) / 0.4, 0, 1);
		if (la > 0) {
			ctx.globalAlpha = la; ctx.fillStyle = P.on; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
			const fs = clamp(h * 0.1, 10 * s, 20 * s);
			let bx = cx;
			for (const k of REST) {
				const bw = w * r[k] / 100;
				ctx.font = `${k === "profits" ? 700 : 500} ${fs}px ${C.sans}`;
				const tw = ctx.measureText(one(r[k])).width;
				if (tw < bw - 3 * s) { ctx.fillStyle = P[k]; ctx.fillRect(bx + bw / 2 - tw / 2 - 2 * s, y + h * 0.5 - fs * 0.75, tw + 4 * s, fs * 1.5); ctx.fillStyle = k === "profits" ? "#16241C" : P.on; ctx.fillText(one(r[k]), bx + bw / 2, y + h * 0.5 + fs * 0.36); }
				bx += bw;
			}
			// on the 2026 bill: where pay ended in 2000, so the cents that moved can be seen on the gold
			if (i === NOWI) {
				const x0 = cx, x1 = x + w * ROWS[I2000].pay / 100, yb = y + h * 0.8, f2 = clamp(h * 0.075, 10.5 * s, 16 * s);
				ctx.strokeStyle = P.on; ctx.lineWidth = Math.max(1.2 * s, h * 0.008);
				ctx.beginPath(); ctx.moveTo(x0 + 1.5 * s, yb); ctx.lineTo(x1, yb); ctx.moveTo(x1, y + h * 0.66); ctx.lineTo(x1, y + h * 0.9); ctx.stroke();
				const t2 = `pay in 2000: ${cents(ROWS[I2000].pay)}`;
				ctx.font = `600 ${f2}px ${C.sans}`; ctx.textAlign = "left";
				const tw2 = ctx.measureText(t2).width, tx2 = Math.min(x1 + 6 * s, x + w - h * 0.1 - tw2);
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.94 * la; ctx.fillRect(tx2 - 3 * s, yb - f2 * 0.66, tw2 + 6 * s, f2 * 1.32); ctx.globalAlpha = la;
				ctx.fillStyle = C.ink; ctx.fillText(t2, tx2, yb + f2 * 0.36);
			}
			ctx.globalAlpha = 1;
		}
		ctx.restore();
		// the workers' piece says its cents
		if (la > 0) {
			ctx.globalAlpha = la; ctx.fillStyle = engr(i, P); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
			const px = x + w * r.pay / 200 + h * 0.02, fs = h * 0.24;
			ctx.fillStyle = payFill(i, P); ctx.fillRect(px - fs * 1.38, y + h * 0.31, fs * 2.76, h * 0.45);
			ctx.fillStyle = engr(i, P);
			ctx.font = `700 ${fs}px ${C.sans}`; ctx.fillText(cents(r.pay), px, y + h * 0.58);
			ctx.font = `500 ${Math.max(10 * s, h * 0.085)}px ${C.sans}`; ctx.fillText("to workers’ pay", px, y + h * 0.71);
			ctx.globalAlpha = 1;
		}
	}
	// one year's bill as it shows in the fan: a thin strip of it
	function strip(ctx, x, y, w, h, i, gap, P) {
		const r = ROWS[i], cx = x + w * r.pay / 100;
		ctx.fillStyle = payFill(i, P); ctx.fillRect(x, y, cx - x, h);
		let bx = cx + gap;
		for (const k of REST) { const bw = w * r[k] / 100; ctx.fillStyle = P[k]; ctx.fillRect(bx, y, bw + 0.4, h); bx += bw; }
		const d = Math.max(0.5, h * 0.16);                       // the paper's edge
		ctx.fillStyle = P.shade; ctx.fillRect(x, y + h - d, cx - x, d); ctx.fillRect(cx + gap, y + h - d, x + w - cx, d);
		if (h >= 3.6) {                                           // the bill's printed border, just under its top edge
			const m = w * 0.012, t = Math.max(0.5, h * 0.13);
			ctx.globalAlpha = 0.5; ctx.fillStyle = engr(i, P); ctx.fillRect(x + m, y + h * 0.3, cx - x - m, t);
			ctx.fillStyle = P.on; ctx.globalAlpha = 0.3; ctx.fillRect(cx + gap, y + h * 0.3, x + w - cx - m, t); ctx.globalAlpha = 1;
		}
		const mid = x + w / 2 + (r.pay < 50 ? gap : 0);           // the medallion's middle, on whichever piece holds it
		ctx.fillStyle = r.pay < 50 ? P.on : engr(i, P); ctx.globalAlpha = 0.75; ctx.fillRect(mid - 0.6, y, 1.2, h - d); ctx.globalAlpha = 1;
	}
	// the key to the far piece's bands, in their order on the bill
	function key(ctx, x, y, w, s, i, P, vertical, dry) {
		const r = ROWS[i], fs = (vertical ? 14 : 11.5) * s;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		let cx = x, cy = y + fs;
		if (!vertical) { ctx.font = `400 ${fs * 0.95}px ${C.mono}`; if (!dry) { ctx.fillStyle = C.ink2; ctx.fillText("The rest, left to right:", x, cy); } cx += ctx.measureText("The rest, left to right:").width + fs; }
		for (const k of REST) {
			const t = r[k] < 0 ? `no ${NAMES[k]}: a ${cents(-r[k])} loss` : `${cents(r[k])} ${NAMES[k]}`;
			ctx.font = `${k === "profits" ? 600 : 400} ${fs}px ${C.sans}`;
			const tw = ctx.measureText(t).width + fs * 1.1;
			if (!vertical && cx > x && cx + tw > x + w) { cx = x; cy += fs * 1.5; }
			if (!dry) {
				ctx.fillStyle = P[k]; ctx.fillRect(cx, cy - fs * 0.78, fs * 0.8, fs * 0.8);
				ctx.strokeStyle = C.ink3; ctx.lineWidth = 0.5 * s; ctx.strokeRect(cx, cy - fs * 0.78, fs * 0.8, fs * 0.8);
				ctx.fillStyle = k === "profits" ? C.ink : C.ink2; ctx.fillText(t, cx + fs * 1.1, cy);
			}
			if (vertical) cy += fs * 1.6; else cx += tw + fs * 1.1;
		}
		return cy;
	}

	// ---------- the scene: readout, the fan of years, the front bill ----------
	// st: { sel, grow (0..1 the years dealt), tear (0..1), ask (the question is up), guess (0..100 or null) }
	function scene(ctx, B, s, st, o) {
		const P = pal(), hb = o.hb, wide = !!hb, compact = !o.full && B.h < 560 * s;
		const cur = st.sel < 0 ? NOWI : st.sel, r = ROWS[cur];
		const gut = (compact ? 34 : 48) * s;
		const fx0 = wide ? hb.x + hb.w + 36 * s : B.x, fx1 = B.x + B.w;
		let top = B.y, bot = B.y + B.h;
		const flip = !wide;                                       // narrow: the front bill first, the years under it, newest first
		const rdH = o.noReadout || wide ? 0 : (compact ? 30 : 110) * s;
		top += rdH + (flip ? 4 : 15) * s;
		let keyH = compact || wide ? 0 : 62 * s; const cutH = flip && !compact && st.guess != null && cur === NOWI ? 22 * s : 0, capH = (flip ? 17 * s : 0) + cutH;
		// Three years, and the chosen one, lie a little further out of the fan, so the top of their faces shows.
		const isOpen = i => !compact && (i === 0 || i === I1970 || i === I2000 || (i === st.sel && i < NY)), nOpen = compact ? 0 : 4;
		let bw = Math.min(fx1 - fx0 - gut, 860 * s) / 1.04, bh, sh, oh;
		for (;;) {
			if (keyH) keyH = key(ctx, 0, 0, B.w, s, cur, P, false, true) + 16 * s;
			bh = bw / 2.35; oh = clamp(bh * 0.205, 20 * s, 62 * s);
			sh = (bot - top - keyH - capH - bh - 8 * s - nOpen * oh) / (N - nOpen);
			if (sh >= (o.thin ? 1.1 : compact || o.full ? 1.5 : 3.1) * s || bw < 180 * s) break; bw *= 0.97;
		}
		sh = clamp(sh, 1 * s, 7 * s);
		const fanH = sh * (N - nOpen) + oh * nOpen;
		const gap = bw * 0.03, x = fx0 + gut + (fx1 - fx0 - gut - bw * 1.04) / 2;
		const free = Math.max(0, (bot - top - keyH - capH - fanH - 8 * s - bh) / 2);
		const by = flip ? top + (compact ? free : 0) : top + free + fanH + 8 * s;
		const y0 = flip ? by + bh + keyH + capH + 8 * s : top + free;
		const tops = new Array(N), hOf = i => isOpen(i) ? oh : sh;
		{ let yy = y0; for (let k = 0; k < N; k++) { const i = flip ? N - 1 - k : k; tops[i] = yy; yy += hOf(i); } }
		const rowY = i => tops[i];
		const G = { x, y0, bw, bh, by, gap, gut, tops, hOf, fanEnd: y0 + fanH };

		// the fan: a pile of uncut bills, torn one by one from 1929
		const n = st.grow * (N + 6);
		for (let k = 0; k < N; k++) {
			const i = flip ? N - 1 - k : k, a = clamp(n - i, 0, 1), ry = tops[i], rh = hOf(i);
			if (isOpen(i)) {
				ctx.save(); ctx.beginPath(); ctx.rect(x - 2, ry, bw + gap + 8 * s, rh); ctx.clip();
				if (a < 1) bill(ctx, x, ry, bw, bh, i, 0, gap, P, s, 1);
				if (a > 0) { ctx.globalAlpha = a; bill(ctx, x, ry, bw, bh, i, 1, gap, P, s, i === st.sel ? 1 : 2); ctx.globalAlpha = 1; }
				ctx.restore();
				if (a > 0) { const r2 = ROWS[i]; ctx.fillStyle = r2.pay < 50 ? P.on : engr(i, P); ctx.globalAlpha = 0.75 * a; ctx.fillRect(x + bw / 2 + (r2.pay < 50 ? gap : 0) - 0.6, ry, 1.2, rh); ctx.globalAlpha = 1; }
			} else {
				if (a < 1) { const d = Math.max(0.5, rh * 0.16); ctx.fillStyle = P.paper; ctx.fillRect(x, ry, bw, rh + 0.3); ctx.fillStyle = P.shade; ctx.fillRect(x, ry + rh - d, bw, d); }
				if (a > 0) { ctx.globalAlpha = a; if (a < 1) { ctx.fillStyle = C.paper; ctx.fillRect(x - 1, ry, bw + gap + 2, rh + 0.3); } strip(ctx, x, ry, bw, rh + 0.3, i, gap, P); ctx.globalAlpha = 1; }
			}
		}
		const done = clamp(n - N, 0, 1);
		ctx.textBaseline = "alphabetic";
		if (st.grow > 0) {
			// years in the gutter
			const fsY = (compact ? 9.5 : 11) * s;
			ctx.textAlign = "right";
			for (const yv of [1929, 1950, 1970, 1990, 2000, 2010]) {
				const i = yv - 1929; if (n < i || (yv === 2000 && compact)) continue;
				if (st.sel >= 0 && st.sel < NY && st.sel !== i && Math.abs(tops[st.sel] + hOf(st.sel) / 2 - tops[i] - hOf(i) / 2) < fsY * 1.3) continue;
				const strong = i === 0 || i === I1970 || i === st.sel;
				ctx.font = `${strong ? 700 : 400} ${fsY}px ${C.mono}`; ctx.fillStyle = i === 0 ? C.red : strong ? C.ink : C.ink2;
				ctx.fillText(yv, x - 7 * s, tops[i] + hOf(i) / 2 + fsY * 0.36);
			}
			// the edges that carry the point
			const chip = (i, text, col) => {
				if (n < i + 1 || st.sel === i) return;
				const rr = ROWS[i], fs = (compact ? 10 : 12.5) * s;
				ctx.font = `600 ${fs}px ${C.sans}`; ctx.textAlign = "left";
				const tw = ctx.measureText(text).width, cy = tops[i] + hOf(i) / 2 + (compact && i === 0 ? (flip ? -fs * 0.95 : fs * 0.9) : 0);
				const cx = compact ? x + 8 * s : Math.min(x + bw * rr.pay / 100 + gap + 6 * s, x + bw + gap - tw - 6 * s);
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.94; ctx.fillRect(cx - 3 * s, cy - fs * 0.62, tw + 6 * s, fs * 1.24); ctx.globalAlpha = 1;
				ctx.fillStyle = col; ctx.fillText(text, cx, cy + fs * 0.34);
			};
			// (the year is in the gutter; on a narrow screen the label is only the cents)
			chip(0, wide ? "49.5¢ in 1929" : "49.5¢", C.red);
			chip(I1970, compact ? "58.4¢" : wide ? "58.4¢ in 1970, the most" : "58.4¢, the most", C.ink);
			if (!compact) chip(I2000, wide ? `${cents(ROWS[I2000].pay)} in 2000, profits ${cents(ROWS[I2000].profits)}` : cents(ROWS[I2000].pay), C.ink);
			// the 50¢ mark: every bill's middle
			ctx.globalAlpha = clamp(n / 6, 0, 1); ctx.font = `400 ${(compact ? 9.5 : 11) * s}px ${C.mono}`; ctx.textAlign = "center"; ctx.fillStyle = C.ink2;
			ctx.fillText(compact ? "50¢" : "half: 50¢", x + bw / 2 + gap / 2, y0 - 5 * s); ctx.globalAlpha = 1;
			// the chosen year
			if (st.sel >= 0 && st.sel < NY) {
				const yy = tops[st.sel], hh = hOf(st.sel);
				ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5 * s; ctx.strokeRect(x - 2 * s, yy - 1 * s, bw + gap + 4 * s, hh + 2 * s);
				if (![1929, 1950, 1970, 1990, 2000, 2010].includes(r.y)) { ctx.font = `700 ${fsY}px ${C.mono}`; ctx.textAlign = "right"; ctx.fillStyle = C.ink; ctx.fillText(r.y, x - 7 * s, yy + hh / 2 + fsY * 0.36); }
			}
		}
		// the front bill
		bill(ctx, x, by, bw, bh, cur, st.tear, gap, P, s);
		if (!st.ask) {
			const fs = (compact ? 9.5 : 11) * s, parts = cur === NOWI ? ["Apr–Sep", "2026"] : [String(r.y)];
			ctx.font = `700 ${fs}px ${C.mono}`; ctx.textAlign = "right"; ctx.fillStyle = isRed(cur) ? C.red : C.ink; ctx.globalAlpha = clamp(st.tear * 2, 0, 1);
			parts.forEach((t, k) => ctx.fillText(t, x - 7 * s, by + fs * 1.1 + k * fs * 1.3));
			ctx.globalAlpha = 1;
		}
		// the reader's cut, in pencil
		if (st.guess != null && (st.ask || cur === NOWI)) {
			const gx = x + bw * st.guess / 100 + (!st.ask && st.guess > r.pay ? gap * st.tear : 0);
			ctx.strokeStyle = P.pencil; ctx.lineWidth = 1.6 * s; ctx.setLineDash([5 * s, 4 * s]);
			ctx.beginPath(); ctx.moveTo(gx, by - 7 * s); ctx.lineTo(gx, by + bh + 7 * s); ctx.stroke(); ctx.setLineDash([]);
			const off = Math.round(st.guess) - r.pay, fs = (st.ask ? 15 : 13) * s, t = st.ask ? `${Math.round(st.guess)}¢ to workers’ pay?` : Math.abs(off) < 1 ? `your cut: ${Math.round(st.guess)}¢, right on it` : `your cut: ${Math.round(st.guess)}¢, ${one(Math.abs(off))}¢ too ${off > 0 ? "much" : "little"}`;
			ctx.font = `600 ${fs}px ${C.sans}`; const tw = ctx.measureText(t).width;
			const tx = clamp(gx - tw / 2, x, x + bw + gap - tw), ty = by + bh + 8 * s + fs;
			ctx.fillStyle = C.paper; ctx.globalAlpha = 0.9; ctx.fillRect(tx - 3 * s, ty - fs, tw + 6 * s, fs * 1.3); ctx.globalAlpha = 1;
			ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.fillText(t, tx, ty);
		}
		// the question is in the page's head (below); the bill only says how to answer
		if (st.ask && st.guess == null) {
			ctx.font = `400 ${(wide ? 19 : 15) * s}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "center";
			ctx.fillText(o.touch ? "Tap the bill where you would cut it." : "Click the bill where you would cut it.", x + bw / 2, flip ? by + bh + 28 * s : by - 16 * s);
		}
		// the readout: one number and one sentence
		if (!o.noReadout && !st.ask) {
			const [num, sent] = reading(cur), col = isRed(cur) ? C.red : C.ink;
			ctx.globalAlpha = clamp(st.tear * 1.5, 0, 1); ctx.textAlign = "left";
			if (wide) {
				let ty = hb.y + hb.h + 34 * s + 54 * s;
				ctx.font = `600 ${64 * s}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(num, hb.x, ty);
				ctx.font = `400 ${17 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
				for (const l of wrap(ctx, sent, Math.min(hb.w, 420 * s))) { ty += 24 * s; ctx.fillText(l, hb.x, ty); }
				if (cur === NOWI) { ty += 24 * s; ctx.font = `400 ${12.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.fillText(D.now.quarters.map(q => `${q.label} ${q.share.toFixed(1)}`).join(" · "), hb.x, ty); }
				if (ty + 150 * s < B.y + B.h) {
					ty += 34 * s; ctx.font = `400 ${12.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.fillText("The rest of the dollar, left to right", hb.x, ty);
					key(ctx, hb.x, ty + 8 * s, hb.w, s, cur, P, true);
				}
			} else if (compact) {
				ctx.font = `600 ${22 * s}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(num, B.x, B.y + 21 * s);
				const nw = ctx.measureText(num).width;
				ctx.font = `400 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(cur === NOWI ? "to workers’ pay, Apr–Sep 2026" : `to workers’ pay, ${r.y}`, B.x + nw + 8 * s, B.y + 20 * s);
			} else {
				ctx.font = `600 ${36 * s}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(num, B.x, B.y + 32 * s);
				const nw = ctx.measureText(num).width + 12 * s;
				ctx.fillStyle = C.ink;
				// narrow phones: a smaller size rather than a fifth line, which would run into the quarters and the bill
				let ls, fz = 14; do { ctx.font = `400 ${fz * s}px ${C.sans}`; ls = wrap(ctx, sent, B.w - nw); fz -= 0.5; } while (ls.length > 4 && fz >= 11.5);
				ls.slice(0, 5).forEach((l, k) => ctx.fillText(l, B.x + nw, B.y + 15 * s + k * 18.5 * s));
				if (cur === NOWI) { const q0 = D.now.quarters[0], qN = D.now.quarters[D.now.quarters.length - 1]; ctx.font = `400 ${11 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.fillText(`Down from ${q0.share.toFixed(1)}¢ in ${q0.label} to ${qN.share.toFixed(1)}¢ in ${qN.label}`, B.x, B.y + 15 * s + Math.max(3, Math.min(5, ls.length)) * 18.5 * s + 6 * s); }
			}
			ctx.globalAlpha = 1;
		}
		if (keyH && !st.ask && st.tear >= 1 && !(st.guess != null && cur === NOWI && done < 1)) {
			ctx.globalAlpha = done || (st.grow >= 1 ? 1 : 0);
			key(ctx, B.x, by + bh + 10 * s + cutH, B.w, s, cur, P, false);
			ctx.globalAlpha = 1;
		}
		return G;
	}

	// ---------- the page ----------
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d");
	const params = new URLSearchParams(location.search);
	const qy = +params.get("y"), qi = qy ? A.findIndex(a => a.y === qy) : -1;
	const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
	// the question is skipped for a pinned link, reduced motion and automated browsers (the page check, the thumbnails), unless ?guess asks for it
	const askFirst = params.has("guess") || (!reduced && qi < 0 && !navigator.webdriver);
	const st = { sel: qi, grow: askFirst ? 0 : reduced || qi >= 0 ? 1 : 0, tear: askFirst ? 0 : 1, ask: askFirst, guess: null };
	let W = 0, H = 0, dpr = 1, G = null, raf = 0, last = performance.now(), tearing = false, autoT = 0;
	const readout = () => st.ask ? ["How much of each dollar the US earns goes to workers’ pay? Press Enter for the answer."] : st.sel < 0 ? [SENTENCE] : reading(st.sel);
	function frame(now) {
		raf = 0;
		const dt = Math.min(0.1, (now - last) / 1000); last = now;
		const r = stage.getBoundingClientRect();
		dpr = Math.min(2, window.devicePixelRatio || 1);
		if (r.width !== W || r.height !== H) { W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		let moving = false;
		if (tearing) { st.tear = Math.min(1, st.tear + dt / 0.7); if (st.tear >= 1) tearing = false; moving = true; }
		else if (!st.ask && st.grow < 1) { st.grow = Math.min(1, st.grow + dt / 2.0); moving = true; }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		const hb = CD.headBox(stage), pad = W < 600 ? 16 : 24;
		G = scene(ctx, { x: pad, y: hb ? 8 : 6, w: W - 2 * pad, h: H - (hb ? 20 : 12) }, 1, st, { hb, touch });
		CD.announce(readout().join(" "));
		if (moving) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
	function reveal(instant) {
		if (!st.ask) return;
		clearTimeout(autoT); st.ask = false;
		const swap = () => { if (askEl) { askEl.remove(); askEl = null; } document.body.classList.remove("cd-asking"); schedule(); };
		if (instant || CD.headBox(stage)) swap(); else setTimeout(swap, 1500);
		if (instant) { st.tear = 1; st.grow = 1; } else tearing = true;
		schedule();
	}
	// While the question is up, it stands where the title is, so the title does not give the answer away.
	const text = document.querySelector(".cd-head .cd-text");
	let askEl = null;
	if (askFirst && text) {
		const st0 = document.createElement("style");
		st0.textContent = ".cd-asking .cd-head .cd-text > :not(.cd-ask) { display: none } @keyframes cd-in { from { opacity: 0 } } .cd-head .cd-text > * { animation: cd-in .6s }";
		document.head.append(st0);
		askEl = document.createElement("p"); askEl.className = "cd-title cd-ask"; askEl.setAttribute("aria-hidden", "true");
		askEl.textContent = "How much of each dollar the US earns goes to workers’ pay?";
		text.append(askEl); document.body.classList.add("cd-asking");
		autoT = setTimeout(() => reveal(false), 7000);
	}

	const pick = CD.selection({ initial: st.sel, key: "y", encode: i => ROWS[i].y, onChange: i => { st.sel = i; if (st.ask) reveal(true); st.grow = 1; st.tear = 1; tearing = false; schedule(); } });
	const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
	// the guess: a press or a drag on the bill sets the cut, letting go tears the bill
	let cutting = false;
	const guessAt = e => { const [mx] = pos(e); st.guess = clamp((mx - G.x) / G.bw * 100, 1, 99); schedule(); };
	cv.addEventListener("pointerdown", e => { if (!st.ask || !G) return; const [, my] = pos(e); if (my < G.by - 24 || my > G.by + G.bh + 30) return; clearTimeout(autoT); cutting = true; guessAt(e); });
	cv.addEventListener("pointermove", e => { if (st.ask && cutting) guessAt(e); });
	addEventListener("pointerup", () => { if (st.ask && cutting) { cutting = false; reveal(false); } });
	addEventListener("pointercancel", () => { if (st.ask && cutting) { cutting = false; reveal(false); } });
	cv.addEventListener("keydown", e => { if (st.ask && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); reveal(false); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G || st.ask || tearing) return pick.pinned;
			const [mx, my] = pos(e);
			if (mx < G.x - G.gut || mx > G.x + G.bw + G.gap + 12) return pick.pinned;
			if (my >= G.y0 - 4 && my < G.fanEnd + 4) { let best = 0, bd = 1e9; for (let i = 0; i < N; i++) { const d = Math.abs(my - G.tops[i] - G.hOf(i) / 2); if (d < bd) { bd = d; best = i; } } return best >= NY ? -1 : best; }
			if (my >= G.by && my <= G.by + G.bh) return e.type === "pointerdown" ? -1 : pick.pinned;   // a press on the front bill goes back to 2026
			return pick.pinned;
		},
		// from April–September 2026, left goes back a year and right starts again at 1929
		step: (from, dir) => { if (st.ask) return -1; if (from < 0) return dir > 0 ? 0 : NY - 1; const t = from + dir; return t < 0 ? 0 : t >= NY ? -1 : t; }
	});
	cv.style.cursor = "pointer";
	new ResizeObserver(schedule).observe(stage);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);
	Promise.all([`600 40px ${C.sans}`, `400 15px ${C.sans}`, `700 12px ${C.sans}`, `500 12px ${C.sans}`, `400 12px ${C.mono}`, `700 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	schedule();

	// ---------- the shared image: the finished frame, with the sentence written in ----------
	function exportDraw(c, x, y, w, h, u) {
		const s = u * 1.5, wide = w > h * 1.3, P = pal();
		const est = { sel: -1, grow: 1, tear: 1, ask: false, guess: null };
		c.textAlign = "left"; c.textBaseline = "alphabetic";
		const smH = 22 * s;
		if (wide) {
			const tw = w * 0.4, fs = clamp(w / 31, 20 * s, 44 * s);
			c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink;
			const lines = wrap(c, SENTENCE, tw);
			lines.forEach((l, k) => c.fillText(l, x, y + fs * 0.9 + k * fs * 1.16));
			let ty = y + lines.length * fs * 1.16 + 26 * s;
			c.font = `400 ${12.5 * s}px ${C.mono}`; c.fillStyle = C.ink2; c.fillText("The rest of the dollar, left to right", x, ty);
			key(c, x, ty + 8 * s, tw, s * 0.95, NOWI, P, true);
			scene(c, { x, y, w, h: h - smH }, s * 0.86, est, { hb: { x, y, w: tw - 10 * s, h: 0 }, noReadout: true, full: true });
		} else {
			const fs = clamp(w / 19, 20 * s, 44 * s);
			c.font = `600 ${fs}px ${C.sans}`; c.fillStyle = C.ink;
			const lines = wrap(c, SENTENCE, w);
			lines.forEach((l, k) => c.fillText(l, x, y + fs * 0.9 + k * fs * 1.16));
			const top = y + lines.length * fs * 1.16 + 14 * s;
			scene(c, { x, y: top, w, h: y + h - 2 * smH - top }, s * 1.05, est, { noReadout: true, thin: true, full: true });  // thin: the still gives the bill the width, the pile thinner strips
		}
		c.font = `400 ${11.5 * s}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left";
		const sm = wrap(c, SMALL, w).slice(0, 2); sm.forEach((l, k) => c.fillText(l, x, y + h - 2 * s - (sm.length - 1 - k) * 15 * s));
	}
	CD.exporter = { readout: () => st.sel < 0 ? [SENTENCE] : reading(st.sel), draw: (c, x, y, w, h, u) => exportDraw(c, x, y, w, h, u) };
})();
