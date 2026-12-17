// 2026-12-17 — UPI at the real rate. Each dot is one UPI payment, landing on the field at the average rate of the
// chosen month (a month's payments spread evenly over its seconds): 9,535 a second in November 2026, so the field
// fills within seconds, and one every 30 seconds in September 2016, so the reader waits for it. A dial of 124 monthly
// bars runs along the bottom; drag it, tap it or use the arrow keys (?m=2016-09). The share images and the reduced-
// motion page draw a still instead: one second of November 2026 as 9,535 dots beside 30 seconds of September 2016.
(function () {
	const C = CD.colors, D = window.DATA, M = D.months, N = M.length, LAST = N - 1;
	const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const name = i => { const [y, m] = M[i][0].split("-"); return `${MON[+m - 1]} ${y}`; };
	const short = i => { const [y, m] = M[i][0].split("-"); return `${MON[+m - 1].slice(0, 3)} ${y}`; };
	const rate = i => M[i][2] * 1e6 / (M[i][4] * 86400);   // exact: volume over the month's seconds (data.js rounds column 5 to four decimals)
	const num = n => Math.round(n).toLocaleString("en-US");
	const SEP16 = M.findIndex(r => r[0] === "2016-09"), JAN17 = M.findIndex(r => r[0] === "2017-01"), NOV16 = M.findIndex(r => r[0] === "2016-11"), AUG18 = M.findIndex(r => r[0] === "2018-08");
	const MAXR = Math.max(...M.map(r => r[5]));
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const night = () => document.documentElement.dataset.theme === "dark";

	// the pace in words: "9,535 a second", "one every 30 seconds"
	function pace(i) {
		const r = rate(i);
		if (r >= 1.5) return [num(r), "a second"];
		if (r >= 0.95) return ["About one", "a second"];
		const g = 1 / r;
		return ["One", `every ${g < 10 ? g.toFixed(1) : Math.round(g)} seconds`];
	}
	// a reading: one number and one plain sentence
	function reading(i) {
		const [a, b] = pace(i), avg = M[i][6].toLocaleString("en-IN");
		const what = rate(i) < 1.5 ? "UPI payment" : "UPI payments";
		let s = `${what} ${b} in ${name(i)}, on average.`;
		// cash only where RBI printed a value in that month; the line between is shape, not a reading
		if (i === NOV16) s = `${what} ${b} in ${name(i)}, the month India withdrew its ₹500 and ₹1,000 notes. Cash in circulation was ₹${Math.round(BEFORE)} trillion just before.`;
		else if (i === JAN17) s = `${what} ${b} in ${name(i)}, on average, while cash in circulation was down to ₹${Math.round(LOW)} trillion.`;
		else if (i === LAST) s = `${what} ${b} in ${name(i)}, on average, and cash in circulation is ₹${fmt1(NOWC)} trillion.`;
		return [a, s];
	}
	let sel = -1;                                         // -1: November 2026, the overview
	const cur = () => sel < 0 ? LAST : sel;
	const SENTENCE = "India makes 9,535 phone payments a second, and has 2.4 times the cash it had before the 2016 note ban.";
	const readout = () => sel < 0 ? [document.querySelector(".cd-title").textContent.trim()] : reading(sel);

	// ---------- the cash: India's currency in circulation, on the dial's months ----------
	// The day's own colour, green for cash, with a day and a night value (the page's dek names it).
	const CASH = () => night() ? "#3DDC97" : "#0A8458";
	const CP = D.cash.points, BEFORE = D.cash.before.lakhCrore, LOW = D.cash.low.lakhCrore, NOWC = D.cash.latest.lakhCrore;
	const TIMES = D.cash.times.toFixed(1);                     // 2.4
	const VMAX = 48;                                           // ₹ trillion at the top of the strip; zero at its foot
	// a date as a fractional month on the dial: 0 is the start of August 2016
	const fm = d => { const [y, m, dd] = d.split("-").map(Number); return (y - 2016) * 12 + (m - 8) + (dd - 1) / new Date(y, m, 0).getDate(); };
	const fmt1 = v => (Math.round(v * 10) / 10).toString();
	// returns the strip's box; o.ph: narrow; labels fade in at the end of grow
	function cashStrip(ctx, X, Y, W, H, s, i0, g, o) {
		const bw = W / N, col = CASH(), ph = o.ph, compact = o.compact;
		const hb = (compact ? 22 : ph ? 30 : 38) * s, hs = (compact ? 11.5 : ph ? 12.5 : 14) * s;   // the header's big number and its words
		const P = { x: X, y: Y + (compact ? 30 : ph ? 52 : 50) * s, w: W, h: 0 }; P.h = Y + H - P.y;
		const xOf = d => X + fm(d) * bw, yOf = v => P.y + (1 - v / VMAX) * P.h;
		const la = Math.min(1, Math.max(0, (g - 0.8) / 0.2));
		// the line, drawn through its dates as grow runs
		const edge = X + bw * Math.min(N, g * (N + 30));
		ctx.save(); ctx.beginPath(); ctx.rect(X, Y, Math.max(0, edge - X), H + 2 * s); ctx.clip();
		ctx.beginPath(); CP.forEach(([d, v], k) => k ? ctx.lineTo(xOf(d), yOf(v)) : ctx.moveTo(xOf(d), yOf(v)));
		const lastX = xOf(CP[CP.length - 1][0]);
		ctx.lineTo(lastX, P.y + P.h); ctx.lineTo(xOf(CP[0][0]), P.y + P.h); ctx.closePath();
		ctx.globalAlpha = night() ? 0.2 : 0.14; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
		ctx.beginPath(); CP.forEach(([d, v], k) => k ? ctx.lineTo(xOf(d), yOf(v)) : ctx.moveTo(xOf(d), yOf(v)));
		ctx.strokeStyle = col; ctx.lineWidth = (ph || compact ? 2.2 : 2.6) * s; ctx.lineJoin = "round"; ctx.stroke();
		ctx.restore();
		// the chosen month: a hairline through the strip
		const cx = X + (i0 + 0.5) * bw;
		ctx.fillStyle = i0 === LAST ? C.red : C.ink; ctx.globalAlpha = 0.5; ctx.fillRect(cx - 0.5 * s, P.y, Math.max(1, s), P.h); ctx.globalAlpha = 1;
		// the three printed anchors
		const A = [D.cash.before.date, D.cash.low.date, D.cash.latest.date].map(d => [xOf(d), yOf(CP.find(p => p[0] === d)[1])]);
		ctx.globalAlpha = la;
		ctx.fillStyle = col; A.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, (compact ? 3 : 4) * s, 0, 7); ctx.fill(); });
		const big = (compact ? 13 : ph ? 15 : 18) * s, sm = (compact ? 11.5 : ph ? 12 : 13) * s;
		const two = (x, y, a, b, align) => {   // a value and its date, stacked
			ctx.textAlign = align; ctx.textBaseline = "alphabetic";
			ctx.font = `600 ${big}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(a, x, y);
			if (b) { ctx.font = `400 ${sm}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.fillText(b, x, y + sm + 3 * s); }
		};
		// ₹18 trillion above the peak, ₹9 trillion to the right of the low
		const [px, py] = A[0], [lx, ly] = A[1];
		if (compact) {
			two(X, py - 8 * s, "₹18 tn", "", "left");
			two(lx + 8 * s, ly + 4 * s, "₹9 tn", "", "left");
		} else {
			two(X, py - sm - 14 * s, `₹${Math.round(BEFORE)} trillion`, "4 Nov 2016", "left");
			// on one line, low in the strip: the line rises away from it to the right
			const lt = `₹${Math.round(LOW)} trillion`, by = P.y + P.h - 5 * s;
			ctx.textAlign = "left"; ctx.font = `600 ${big}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(lt, lx + 12 * s, by);
			const lw = ctx.measureText(lt).width;
			ctx.font = `400 ${sm}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.fillText(ph ? "Jan 2017" : "6 Jan 2017, the low", lx + 12 * s + lw + 6 * s, by);
		}
		ctx.globalAlpha = 1;
		// the header: 2.4× on the left, the latest value over its point on the right
		ctx.globalAlpha = Math.max(la, 0);
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${hb}px ${C.sans}`; ctx.fillStyle = col;
		const t = `${TIMES}×`; ctx.fillText(t, X, Y + hb * 0.82);
		const tw = ctx.measureText(t).width + 8 * s;
		ctx.font = `400 ${hs}px ${C.sans}`; ctx.fillStyle = C.ink;
		const words = compact ? ["the cash before the 2016 ban"] : ph ? ["the cash in circulation", "before the 2016 note ban"] : ["India’s cash in circulation now,", "against just before the 2016 note ban"];
		words.forEach((w, k) => ctx.fillText(w, X + tw, Y + (words.length === 1 ? hb * 0.8 : hs + 1 * s + k * (hs + 3 * s))));
		const [ex] = A[2];
		ctx.textAlign = "right";
		ctx.font = `600 ${big}px ${C.sans}`; ctx.fillStyle = col; ctx.fillText(compact ? `₹${fmt1(NOWC)} tn` : `₹${fmt1(NOWC)} trillion`, X + W, Y + (compact ? hb * 0.8 : big));
		if (!compact) { ctx.font = `400 ${sm}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.fillText("31 Oct 2026", X + W, Y + big + sm + 3 * s); }
		ctx.globalAlpha = 1;
		return P;
	}

	// ---------- the dial: one bar a month, the cash above it ----------
	function dial(ctx, X, Y, W, H, s, i0, g, o = {}) {
		const cH = o.cH || 0, Yb = Y + cH, Hb = H - cH;
		if (cH) cashStrip(ctx, X, Y, W, cH - 10 * s, s, i0, g, o);
		const lab = 16 * s, bh = Hb - lab, bw = W / N;
		ctx.fillStyle = C.rule; ctx.fillRect(X, Yb + bh, W, Math.max(1, s));
		for (let i = 0; i < N; i++) {
			const h = rate(i) / MAXR * (bh - 4 * s) * Math.min(1, Math.max(0, (g * (N + 30) - i) / 30));
			ctx.fillStyle = i === LAST ? C.red : i === i0 ? C.ink : C.ink3;
			ctx.fillRect(X + i * bw + bw * 0.12, Yb + bh - h, Math.max(1, bw * 0.76), h);
		}
		// the chosen month: a tick over its bar
		const cx = X + (i0 + 0.5) * bw, top = Yb + bh - rate(i0) / MAXR * (bh - 4 * s) - 4 * s;
		ctx.fillStyle = i0 === LAST ? C.red : C.ink;
		ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx - 5 * s, top - 8 * s); ctx.lineTo(cx + 5 * s, top - 8 * s); ctx.closePath(); ctx.fill();
		// what the bars are, in the empty corner of the early months
		if (cH && !o.compact) {
			ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.fillText(o.hint ? "UPI PAYMENTS A SECOND · DRAG ←→" : "UPI PAYMENTS A SECOND", X, Yb + 11 * s);
		}
		// years
		ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2; ctx.textBaseline = "alphabetic";
		const every = W / 10 < 46 * s ? 2 : 1;
		for (let y = 2017; y <= 2026; y += 1) {
			if ((y - 2017) % every) continue;
			const i = M.findIndex(r => r[0] === `${y}-01`), x = X + i * bw;
			ctx.textAlign = "left"; ctx.fillText(String(y), x, Yb + Hb - 1 * s);
			ctx.fillRect(x, Yb + bh, Math.max(1, s), 4 * s);
		}
		return { X, Y, W, H, bw };
	}

	// ---------- the still: one second of November 2026 beside 30 seconds of September 2016 ----------
	function still(ctx, X, Y, W, H, s, big) {
		const gapX = Math.max(18 * s, W * 0.06), capH = (big ? 64 : 54) * s + (W < 480 * s ? 18 * s : 0);
		const side = Math.max(40 * s, Math.min((W - gapX) / 2, H - capH));
		const x0 = X + (W - (2 * side + gapX)) / 2, y0 = Y + (H - capH - side) / 2;
		const n = M[LAST][0] && Math.round(rate(LAST)), k = Math.ceil(Math.sqrt(n)), c = side / k;
		ctx.fillStyle = C.ink;
		// 9,535 dots in a k×k grid, filled row by row
		const d = Math.max(0.5, c * 0.62);
		for (let j = 0; j < n; j++) ctx.fillRect(x0 + (j % k) * c + (c - d) / 2, y0 + Math.floor(j / k) * c + (c - d) / 2, d, d);
		ctx.strokeStyle = C.ink3; ctx.lineWidth = Math.max(1, s);
		ctx.strokeRect(x0 + gapX + side + 0.5, y0 + 0.5, side - 1, side - 1);
		// one dot, at its size in the left square, made visible with a ring
		const ox = x0 + gapX + side + side * 0.62, oy = y0 + side * 0.38, od = Math.max(3 * s, d * 2.4);
		ctx.fillStyle = C.red; ctx.fillRect(ox - od / 2, oy - od / 2, od, od);
		ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(ox, oy, 11 * s, 0, 7); ctx.stroke();
		const fs = (big ? 17 : 15) * s;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		const cap = (x, a, b) => {
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(a, x, y0 + side + fs + 10 * s);
			ctx.font = `400 ${fs * 0.82}px ${C.sans}`; ctx.fillStyle = C.ink2;
			// the second line breaks at its comma when the square is narrower than the words
			const parts = ctx.measureText(b).width > side ? b.split(", ").map((t, k, all) => k < all.length - 1 ? t + "," : t) : [b];
			parts.forEach((t, k) => ctx.fillText(t, x, y0 + side + fs * 2.1 + 12 * s + k * fs * 1.05));
		};
		cap(x0, `${num(rate(LAST))} payments`, "in one second, November 2026");
		cap(x0 + side + gapX, "One payment", `in ${Math.round(1 / rate(SEP16))} seconds, September 2016`);
		return { x0, y0, side };
	}

	// ---------- the live page: two panels ----------
	// Panel A is the month on the dial (November 2026 to start); panel B is always September 2016. Each dot is one
	// payment. In a busy month a dot lives one second and fades, so at any moment the panel holds one second of
	// payments and its density is the rate. In a slow month (under two a second) dots stay, so the reader can count
	// them, and a thin line along the panel's top fills toward the next one.
	const cv = document.getElementById("cv"), stage = document.getElementById("stage"), ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head");
	let W = 0, Hh = 0, dpr = 1, L = null, G = null;
	function layout() {
		const r = stage.getBoundingClientRect();
		dpr = Math.min(2, window.devicePixelRatio || 1);
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		const head = CD.headBox(stage), gut = Math.max(16, parseFloat(getComputedStyle(headEl).paddingLeft) || 0);
		// the dial at the foot: the cash strip over the month bars
		const tiny = Hh < 360, cH = tiny ? Math.round(Hh * 0.36) : W < 640 ? 146 : 200, bH = tiny ? 50 : W < 640 ? 56 : 84;
		const dH = cH + bH, dial = { X: gut, Y: Hh - dH - 8, W: W - 2 * gut, H: dH, cH, ph: W < 640, compact: tiny };
		const top = head ? 18 : 6, bottom = dial.Y - (head ? 30 : 22), gap = W < 640 ? 12 : 18;
		// two equal squares side by side, so the same space holds each month's payments: right of the title on
		// wide screens, under it on phones; each has its label above and room for a caption below
		const ph = W < 640; let lab = (ph ? 27 : 40) + 2 * (ph ? 13 : 15) + 20, cap = ph ? 62 : 84;
		const reg = head ? { x: head.x + head.w + 48, y: top, w: W - gut - (head.x + head.w + 48), h: bottom - top } : { x: gut, y: top, w: W - 2 * gut, h: bottom - top };
		let side = Math.max(60, Math.min((reg.w - gap * 2) / 2, reg.h - lab - cap)), sp = ph ? gap : Math.max(gap * 2, Math.min(64, reg.w - 2 * side));
		// a short stage (a phone on its side, the home grid's picture): a one-line label, the counter beside the squares
		const compact = !head && side < 130;
		if (compact) { lab = 22 + 13 + 13 + 12; cap = 0; sp = gap; side = Math.max(50, Math.min((reg.w - gap - 150) / 2 - gap / 2, reg.h - lab)); }
		const x0 = reg.x + (head ? Math.max(0, (reg.w - 2 * side - sp) / 2) : 0), y0 = reg.y + Math.max(0, (reg.h - lab - side - cap) / 2);
		const A = { x: x0, y: y0, w: side, h: lab + side, lab }, B = { x: x0 + side + sp, y: y0, w: side, h: lab + side, lab };
		L = { head, gut, dial, A, B, compact, dot: W < 640 ? 1.3 : 1.8 };
	}

	// each panel keeps its dots as [x, y, born] in flat arrays, reused frame to frame
	function panel() { return { xs: new Float32Array(30000), ys: new Float32Array(30000), ts: new Float64Array(30000), n: 0, head: 0, count: 0, t0: performance.now(), lead: 0 }; }
	const PA = panel(), PB = panel();
	// panel B is September 2016, unless the dial is on September 2016 itself: then it is November 2026
	const bMonth = () => cur() === SEP16 ? LAST : SEP16;
	let bShown = -2;
	function restart(P, i) { P.n = 0; P.head = 0; P.count = 0; P.t0 = performance.now(); P.lead = 0; }       // no head start: the counter and the line begin at zero, and the first slow dot takes its full wait
	// the label sits above the box: one big number and a line
	const BS = () => W < 640 ? 27 : 40, SUB = () => W < 640 ? 13 : 15;
	const box = R => ({ x: R.x, y: R.y + R.lab, w: R.w, h: R.h - R.lab });
	function spawn(P, R, i, n, now) {
		const slow = rate(i) < 2, cap = slow ? 60 : P.xs.length, d = slow ? 8 : L.dot;
		R = box(R);
		for (let k = 0; k < n; k++) {
			const x = R.x + 5 + Math.random() * (R.w - 10 - d), y = R.y + 5 + Math.random() * (R.h - 10 - d);
			const j = P.head; P.xs[j] = x; P.ys[j] = y; P.ts[j] = now;
			P.head = (P.head + 1) % cap; P.n = Math.min(P.n + 1, cap);
		}
	}
	function step(P, R, i, now) {
		const r = rate(i), exact = (now - P.t0) / 1000 * r + P.lead, due = Math.floor(exact) - P.count;
		if (due > 0) { spawn(P, R, i, Math.min(due, Math.ceil(r * 0.06) + 2), now); P.count += due; }
	}
	function drawPanel(P, R, i, now, still, counter) {
		const r = rate(i), slow = r < 2, T = R;
		R = box(R);
		ctx.strokeStyle = C.rule; ctx.lineWidth = 1; ctx.strokeRect(Math.round(R.x) + 0.5, Math.round(R.y) + 0.5, Math.round(R.w) - 1, Math.round(R.h) - 1);
		if (still) {
			// reduced motion: one second's worth of dots (or the month's single dot), placed once
			if (!P.n) { const keep = P.t0; spawn(P, T, i, slow ? 1 : Math.round(r), 0); P.t0 = keep; }
			now = 0;
		}
		const d = slow ? 8 : L.dot;
		if (slow) {
			ctx.fillStyle = C.ink;
			for (let k = 0; k < P.n; k++) {
				const a = Math.min(1, (now - P.ts[k]) / 1600);
				ctx.fillRect(P.xs[k], P.ys[k], d, d);
				if (a < 1 && !still) { ctx.strokeStyle = C.red; ctx.globalAlpha = 1 - a; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(P.xs[k] + d / 2, P.ys[k] + d / 2, 6 + 24 * a, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
			}
			if (!still) {
				const frac = ((now - P.t0) / 1000 * r + P.lead) % 1;
				ctx.fillStyle = C.red; ctx.fillRect(R.x, R.y, R.w * frac, 2);
			}
			// under the box: what November 2026 made while this box waits for its next payment
			if (counter) {
				const frac = still ? 1 : ((now - P.t0) / 1000 * r + P.lead) % 1;
				const made = still ? Math.round(rate(LAST) / r / 1e4) * 1e4 : Math.floor(frac / r * rate(LAST));
				const fs = L.compact ? 24 : W < 640 ? 26 : 40, sub = L.compact ? 12 : W < 640 ? 12.5 : 14;
				const cx0 = L.compact ? R.x + R.w + 14 : R.x, cw = L.compact ? Math.max(100, W - L.gut - cx0) : R.w, y = L.compact ? R.y + R.h / 2 - fs : R.y + R.h + 10;
				ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
				ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.red; ctx.fillText((still ? "~" : "") + num(made), cx0, y + fs * 0.82);
				ctx.font = `400 ${sub}px ${C.sans}`; ctx.fillStyle = C.ink2;
				const words = still ? `made in Nov 2026 in the same ${Math.round(1 / r)} seconds` : "made in Nov 2026 while you wait";
				wrap(ctx, words, cw).forEach((l, k) => ctx.fillText(l, cx0, y + fs + sub + 2 + k * (sub + 4)));
			}
		} else {
			// four fading steps, so the panel always holds about one second of payments
			ctx.fillStyle = C.ink;
			const bins = [[], [], [], []];
			for (let k = 0; k < P.n; k++) { const age = (now - P.ts[k]) / 1000; if (still || age < 1) bins[still ? 0 : Math.min(3, Math.floor(age * 4))].push(k); }
			bins.forEach((b, q) => { ctx.globalAlpha = [0.95, 0.75, 0.5, 0.28][q]; for (const k of b) ctx.fillRect(P.xs[k], P.ys[k], d, d); });
			ctx.globalAlpha = 1;
		}
		// the label: the panel's pace in one number and a few words, above the box
		const [big, rest] = pace(i), red = i === LAST;
		const bs = BS();
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		const line = rest === "a second" ? (r >= 1.5 ? "payments a second" : "payment a second") : "payment " + rest;
		if (L.compact) {
			ctx.font = `600 22px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink; ctx.fillText(big, T.x, T.y + 18);
			// the pace on one line, the month on the next (the right square's words may run past it: nothing is there)
			ctx.font = `400 12px ${C.sans}`; ctx.fillStyle = C.ink2;
			const full = rest === "a second" ? (r >= 1.5 ? "payments a second" : "payment a second") : rest;
			ctx.fillText(T === L.A && ctx.measureText(full).width > T.w + 6 ? rest : full, T.x, T.y + 34);
			ctx.fillText(short(i), T.x, T.y + 48);
		} else {
			ctx.font = `600 ${bs}px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink; ctx.fillText(big, T.x, T.y + bs * 0.8);
			ctx.font = `400 ${SUB()}px ${C.sans}`; ctx.fillStyle = C.ink2;
			ctx.fillText(line + ",", T.x, T.y + bs + SUB() + 1); ctx.fillText(name(i), T.x, T.y + bs + 2 * SUB() + 5);
		}
	}

	let grow = reduced ? 1 : 0, raf = 0, last = performance.now();
	function frame(now) {
		raf = 0;
		const dt = Math.min(0.2, (now - last) / 1000); last = now;
		const before = L && L.A; layout();
		if (!before || before.w !== L.A.w || before.h !== L.A.h || before.x !== L.A.x) { restart(PA, cur()); restart(PB, bMonth()); bShown = bMonth(); }
		if (bShown !== bMonth()) { bShown = bMonth(); restart(PB, bShown); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
		if (!reduced) { grow = Math.min(1, grow + dt / 1.2); step(PA, L.A, cur(), now); step(PB, L.B, bShown, now); }
		// one counter: under September 2016's box, or under the dial's month when that is the slow one
		const cB = rate(bShown) < 2, cA = !cB && rate(cur()) < 2;
		drawPanel(PA, L.A, cur(), now, reduced, cA);
		drawPanel(PB, L.B, bShown, now, reduced, cB);
		G = dial(ctx, L.dial.X, L.dial.Y, L.dial.W, L.dial.H, 1, cur(), grow, { cH: L.dial.cH, ph: L.dial.ph, compact: L.dial.compact, hint: L.dial.W <= 560 });
		CD.announce(readout().join(" "));
		if (!reduced) raf = requestAnimationFrame(frame);
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

	// ?m=2016-09 is a month; nothing is November 2026
	const q = CD.state.get("m");
	const qi = q ? M.findIndex(r => r[0] === q) : -1;
	sel = qi >= 0 && qi !== LAST ? qi : -1;
	const pick = CD.selection({ initial: sel, key: "m", encode: i => M[i][0], onChange: i => { sel = i; grow = 1; restart(PA, cur()); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G) return pick.pinned;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			// a tap on the second panel picks its month; elsewhere above the dial picks nothing
			if (L && mx > L.B.x && mx < L.B.x + L.B.w && my > L.B.y && my < L.B.y + L.B.h) return e.type === "pointerdown" ? (bShown === LAST ? -1 : bShown) : pick.pinned;   // only a press, never a hover, or the squares would swap under the pointer
			if (my < G.Y - 6 || mx < G.X - 12 || mx > G.X + G.W + 12) return pick.pinned;
			const i = Math.min(LAST, Math.max(0, Math.floor((mx - G.X) / G.bw)));
			return i === LAST ? -1 : i;
		},
		// from November 2026, left goes back a month and right jumps to the start, August 2016
		step: (from, dir) => { if (from < 0) return dir > 0 ? 0 : LAST - 1; const t = Math.min(LAST, Math.max(0, from + dir)); return t === LAST ? -1 : t; }
	});
	cv.style.cursor = "default";
	cv.addEventListener("pointermove", e => { if (!G) return; const r = cv.getBoundingClientRect(); cv.style.cursor = e.clientY - r.top > G.Y - 6 ? "ew-resize" : "default"; });
	new ResizeObserver(schedule).observe(stage);
	document.addEventListener("cd-theme", schedule);
	Promise.all([`600 40px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(() => { if (reduced) { PA.n = PB.n = 0; } schedule(); }, schedule);
	schedule();
	function wrap(c, text, w) {
		const out = [];
		for (const word of text.split(" ")) { const t = out.length ? out[out.length - 1] + " " + word : word; if (out.length && c.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word); }
		return out;
	}
	// ---------- the shared image ----------
	function exportDraw(c, x, y, w, h, u) {
		const s = u * 1.5;
		const wide = w > h * 1.3;
		const small = "Payments: a month’s UPI volume spread over its seconds. Cash: currency in circulation. Source: NPCI; RBI.";
		const smH = 20 * s, bH = (wide ? 44 : 64) * s, cH = wide ? h * 0.4 : 190 * s, foot = y + h - smH;
		const fs = Math.max(20 * s, Math.min(40 * s, w / (wide ? 30 : 19)));
		c.font = `600 ${fs}px ${C.sans}`; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink;
		const tw = wide ? w * 0.42 : w;
		const lines = wrap(c, SENTENCE, tw);
		lines.forEach((l, k) => c.fillText(l, x, y + fs * 0.9 + k * fs * 1.16));
		const dTop = foot - bH - cH - 6 * s;
		if (wide) still(c, x + w * 0.46, y, w * 0.54, dTop - y - 18 * s, s * 0.8, false);
		else { const top = y + lines.length * fs * 1.16 + 20 * s; still(c, x, top, w, dTop - top - 24 * s, s, true); }
		dial(c, x, dTop, w, bH + cH, s, LAST, 1, { cH, ph: false, compact: false });
		c.font = `400 ${11.5 * s}px ${C.sans}`; c.fillStyle = C.ink2; c.textAlign = "left";
		c.fillText(small, x, y + h - 2 * s);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => exportDraw(c, x, y, w, h, u) };
})();
