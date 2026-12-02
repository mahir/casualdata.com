// 2026-12-02 — every month's change in the price of copper in New York (COMEX, front month), September 2000
// to November 2026: a beeswarm of 315 dots, falls to the left (on a phone: down), gains to the right, each dot
// a grey that darkens from 2000 to 2026, November 2026 the one red dot, and the three months that fell further
// named. Picking a dot reads its month.
(function () {
	const C = CD.colors, D = window.COPPER;
	const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	// the dots: one per month with a change (the first month, August 2000, is only the starting price)
	const dots = D.months.slice(1).map(r => ({ m: r[0], y: +r[0].slice(0, 4), mo: +r[0].slice(5, 7), close: r[2], c: r[3] }));
	const N = dots.length, RED = N - 1;
	const Y0 = dots[0].y, YN = dots[RED].y;
	const falls = dots.map((d, i) => i).filter(i => dots[i].c < 0).sort((a, b) => dots[a].c - dots[b].c);
	const rises = dots.map((d, i) => i).filter(i => dots[i].c > 0).sort((a, b) => dots[b].c - dots[a].c);
	const rankOf = i => dots[i].c < 0 ? falls.indexOf(i) + 1 : rises.indexOf(i) + 1;
	const WORSE = falls.slice(0, falls.indexOf(RED));          // the months that fell further: Oct 2008, Sep 2011, Sep 2008
	const LO = -40, HI = 40;
	const S1 = "Copper lost 15% of its price in November 2026. It had not fallen so far in one month since September 2011.";
	const SUB = "EVERY MONTH'S CHANGE IN THE PRICE OF COPPER IN NEW YORK, SEP 2000–NOV 2026 · YAHOO FINANCE (HG=F)";
	const minus = v => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(1) + "%";
	const tick = v => v === 0 ? "NO CHANGE" : (v < 0 ? "−" : "+") + Math.abs(v) + "%";
	const short = d => MONTHS[d.mo - 1].slice(0, 3).toUpperCase() + " " + d.y;
	const long = d => MONTHS[d.mo - 1] + " " + d.y;
	const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");

	let sel = -1;
	// the opening motion, once on load (NEXT.md, "Opening motion"): the dots drop into the swarm year by year,
	// 2000 first and November 2026 last, over the first four fifths of grow; then the labels fade in.
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const faded = () => Math.min(1, Math.max(0, (grow - 0.85) / 0.15));

	function sentence(i) {
		const d = dots[i], r = rankOf(i);
		if (i === RED) return "November 2026, the 4th-biggest fall since 2000";
		if (d.c === 0) return `${long(d)}: no change`;
		const word = d.c < 0 ? "fall" : "rise";
		if (r <= 20) return `${long(d)}, the ${r === 1 ? "" : ord(r) + "-"}biggest ${word} since 2000`;
		return `${long(d)}: the price ${d.c < 0 ? "fell" : "rose"}`;
	}
	function readout() {
		if (sel < 0) return [S1];
		return [`${minus(dots[sel].c)}: ${sentence(sel)}`];
	}

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}
	function balance(ctx, text, w) {
		const n = wrap(ctx, text, w).length;
		let lo = w * 0.4, hi = w;
		for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(ctx, text, m).length > n ? lo = m : hi = m; }
		return wrap(ctx, text, hi);
	}

	// The swarm: each dot sits at its change along the value axis and as close to the axis as it can without
	// touching another. November 2026 goes first, so it sits on the axis. u = along the axis, o = across it.
	function pack(U, r) {
		const gap = 2 * r + Math.max(0.8, r * 0.18), g2 = gap * gap;
		const order = [RED, ...dots.map((d, i) => i).filter(i => i !== RED).sort((a, b) => dots[a].c - dots[b].c)];
		const placed = [], off = new Array(N);
		for (const i of order) {
			const u = U(dots[i].c);
			const near = placed.filter(p => Math.abs(p.u - u) < gap);
			const cands = [0];
			for (const p of near) { const k = Math.sqrt(g2 - (p.u - u) ** 2); cands.push(p.o + k, p.o - k); }
			cands.sort((a, b) => Math.abs(a) - Math.abs(b) || b - a);
			let o = 0;
			for (const cnd of cands) if (near.every(p => (p.u - u) ** 2 + (p.o - cnd) ** 2 >= g2 - 0.01)) { o = cnd; break; }
			off[i] = o; placed.push({ u, o });
		}
		return off;
	}

	// Two frames. On the page the chart is the page: the title is HTML and, on wide screens, lies over the top
	// left of the stage (page.head is its box), and the swarm keeps clear of it. A shared image has no title,
	// so the drawing carries the sentence and one small line above the plot.
	let cache = null;
	function layout(x, y, w, h, s, page, exporting) {
		const key = [x, y, w, h, s, page && page.head ? [page.head.x, page.head.y, page.head.w, page.head.h].join() : "", exporting].join("|");
		if (cache && cache.key === key) return cache;
		const head = page ? page.head : null;
		const vert = page ? w < 600 * s : w / h < 0.78;
		const tickRoom = 30 * s;
		// the value axis, fitted to −40 … +40
		let a0, a1;
		if (!vert) { a0 = x + 10 * s; a1 = x + w - 10 * s; }
		else { a0 = y + h - 22 * s; a1 = y + 18 * s; }          // falls at the bottom
		if (vert) { a1 = y + 26 * s; }
		const U = c => a0 + (c - LO) / (HI - LO) * (a1 - a0);
		// the room across the axis
		const cLo = vert ? x + 46 * s : y + (page ? 12 : 0) * s;
		const cHi = vert ? x + w - 8 * s : y + h - tickRoom;
		let best = null;
		for (let r = (vert ? 7 : 11) * s; r >= 1.6 * s; r -= 0.25 * s) {
			const off = pack(U, r);
			// on a page with the title over the chart, the dots under the title's columns must pass below it
			let lo = cLo, hi = cHi;
			for (let i = 0; i < N; i++) {
				const u = U(dots[i].c), o = off[i];
				if (!vert) {
					// screen y = cy − o; need cLo + r ≤ cy − o and cy − o ≤ cHi − r
					lo = Math.max(lo, cLo + r + o + 40 * s * (o > 0 ? 0 : 0));
					hi = Math.min(hi, cHi - r + o);
					if (head && u + r > head.x - 6 * s && u - r < head.x + head.w + 16 * s) lo = Math.max(lo, head.y + head.h + 14 * s + r + o);
				} else {
					lo = Math.max(lo, cLo + r - o);
					hi = Math.min(hi, cHi - r - o);
				}
			}
			if (lo <= hi) {
				// labels need room above and below the swarm on a wide screen: keep about 40 px clear if possible
				const mid = vert ? (cLo + cHi) / 2 + 20 * s : (cLo + cHi) / 2;
				best = { r, off, c: Math.min(Math.max(mid, lo), hi) };
				// leave room for the labels: the widest spread may use at most 72% of the room
				const spread = Math.max(...off) - Math.min(...off) + 2 * r;
				if (spread <= (cHi - cLo) * (vert ? 0.8 : 0.74)) break;
			}
		}
		if (!best) best = { r: 1.6 * s, off: pack(U, 1.6 * s), c: (cLo + cHi) / 2 };
		const P = dots.map((d, i) => vert ? { x: best.c + best.off[i], y: U(d.c) } : { x: U(d.c), y: best.c - best.off[i] });
		// how far the swarm reaches on each side, near a value (for labels)
		const reach = (c, side) => {
			const u = U(c); let m = 0;
			for (let i = 0; i < N; i++) if (Math.abs(U(dots[i].c) - u) < 3 * best.r) m = Math.max(m, side * best.off[i]);
			return m + best.r;
		};
		const reachSpan = (u0, u1, side) => {
			let m = 0;
			for (let i = 0; i < N; i++) { const u = U(dots[i].c); if (u + best.r >= Math.min(u0, u1) && u - best.r <= Math.max(u0, u1)) m = Math.max(m, side * best.off[i]); }
			return m + best.r;
		};
		cache = { key, vert, U, a0, a1, r: best.r, c: best.c, off: best.off, P, reach, reachSpan, cLo, cHi, head };
		return cache;
	}

	// grey by year: faint for 2000, strong for 2026
	function hex(c) { c = c.replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); return [0, 2, 4].map(k => parseInt(c.slice(k, k + 2), 16)); }
	function mix(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(",")})`; }
	const greyAt = t => t < 0.5 ? mix(C.rule, C.ink3, 0.55 + t * 0.9) : mix(C.ink3, C.ink, (t - 0.5) * 1.5);

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const px1 = Math.max(1, s);
		const mono = `400 ${11.5 * s}px ${C.mono}`, monoB = `700 ${11.5 * s}px ${C.mono}`;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineCap = "round";
		let top = y;
		if (!page) {
			const fs = Math.min(34 * s, w / 19);
			ctx.font = `600 ${fs}px ${C.sans}`;
			const lines = balance(ctx, S1, Math.min(w, 760 * s));
			ctx.fillStyle = C.ink;
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.14));
			const sentH = lines.length * fs * 1.14;
			ctx.font = mono; ctx.fillStyle = C.ink2;
			const sub = balance(ctx, SUB, w);
			sub.forEach((l, i) => ctx.fillText(l, x, y + sentH + 8 * s + 11 * s + i * 16 * s));
			top = y + sentH + 8 * s + sub.length * 16 * s + 26 * s;
		}
		const L = layout(x, top, w, y + h - top, s, page, exporting);
		const { vert, U, r, P } = L;
		const la = faded();

		// ---- the value axis: a tick every 10%, a hairline at no change
		ctx.font = mono; ctx.lineWidth = px1;
		const cLo = L.cLo, cHi = L.cHi;
		for (let v = -30; v <= 30; v += 10) {
			const u = Math.round(U(v)) + 0.5;
			ctx.strokeStyle = v === 0 ? C.ink3 : C.rule;
			ctx.fillStyle = C.ink2;
			if (!vert) {
				ctx.beginPath(); ctx.moveTo(u, v === 0 ? cLo + 6 * s : cHi - 8 * s); ctx.lineTo(u, cHi); ctx.stroke();
				ctx.font = monoB; const endW = ctx.measureText("← FELL").width + 14 * s; ctx.font = mono;
				const hw = ctx.measureText(tick(v)).width / 2;
				if (u - hw > U(-40) + endW && u + hw < U(40) - endW) { ctx.textAlign = "center"; ctx.fillText(tick(v), u, cHi + 17 * s); }
			} else {
				ctx.beginPath(); ctx.moveTo(v === 0 ? x + 44 * s : cLo - 6 * s, u); ctx.lineTo(v === 0 ? cHi : cLo - 2 * s, u); ctx.stroke();
				ctx.textAlign = "right"; ctx.textBaseline = "middle";
				ctx.fillText(v === 0 ? "0" : tick(v), x + 40 * s, u);
				ctx.textBaseline = "alphabetic";
			}
		}
		// the words for the two directions, at the ends of the axis
		ctx.font = monoB; ctx.fillStyle = C.ink2;
		if (!vert) {
			ctx.textAlign = "left"; ctx.fillText("← FELL", U(-40), cHi + 17 * s);
			ctx.textAlign = "right"; ctx.fillText("ROSE →", U(40), cHi + 17 * s);
		} else {
			ctx.textAlign = "left";
			ctx.fillText("↓ FELL", x, U(-40) + 14 * s);
			ctx.fillText("↑ ROSE", x, U(40) - 8 * s);
		}

		// ---- the dots, dropping in by year
		const T = i => (dots[i].y - Y0 + (dots[i].mo - 1) / 12) / (YN - Y0 + 1);
		for (let i = 0; i < N; i++) {
			if (i === RED) continue;
			const t0 = T(i) * 0.72, k = Math.min(1, Math.max(0, (grow - t0) / 0.1));
			if (k <= 0) continue;
			const e = 1 - Math.pow(1 - k, 3), drop = (1 - e) * 26 * s;
			ctx.globalAlpha = e;
			ctx.fillStyle = greyAt(T(i));
			ctx.beginPath(); ctx.arc(P[i].x + (vert ? drop : 0), P[i].y - (vert ? 0 : drop), r, 0, 7); ctx.fill();
		}
		ctx.globalAlpha = 1;
		const kR = Math.min(1, Math.max(0, (grow - 0.74) / 0.1));
		const pr = P[RED], rr = Math.max(r * 1.35, r + 1.5 * s);

		// ---- the labels: the three months that fell further, and November 2026
		// on a wide screen November 2026 is named above the swarm and the others below; on a phone, right and left
		// each named month is labelled on the side of the axis its dot sits on; November 2026 (on the axis) takes
		// the side away from its nearest neighbour, so no leader line crosses another dot
		const sideOf = i => L.off[i] > 0 ? 1 : -1;
		const nearest = WORSE.slice().sort((a, b) => Math.abs(dots[a].c - dots[RED].c) - Math.abs(dots[b].c - dots[RED].c))[0];
		const redSide = -sideOf(nearest);
		if (la > 0) {
			ctx.globalAlpha = la * (sel >= 0 && sel !== RED ? 0.35 : 1);
			ctx.font = mono; ctx.fillStyle = C.ink2; ctx.strokeStyle = C.ink3; ctx.lineWidth = px1;
			const ends = { 1: -1e9, "-1": -1e9 };
			WORSE.slice().sort((a, b) => dots[a].c - dots[b].c).forEach(i => {
				const d = dots[i], p = P[i], t = `${short(d)} ${minus(d.c)}`, tw = ctx.measureText(t).width;
				let side = sideOf(i);
				if (!vert) {
					// the text ends at its dot and runs away from the swarm, to the left; if the side is taken, the other side
					const want = Math.max(p.x + 8 * s - tw, x + 8 * s);
					if (ends[side] + 12 * s > want && ends[-side] + 12 * s <= want && !(i === nearest)) side = -side;
					let lx = Math.max(want, ends[side] + 12 * s);
					const ext = L.reachSpan(lx, lx + tw, side);
					const ly = side > 0 ? L.c - ext - 10 * s : L.c + ext + 20 * s;
					ctx.beginPath(); ctx.moveTo(p.x, p.y + side * -(r + 2 * s)); ctx.lineTo(p.x, side > 0 ? ly + 4 * s : ly - 12 * s); ctx.stroke();
					ctx.textAlign = "left"; ctx.fillText(t, lx, ly);
					ends[side] = lx + tw;
				} else {
					const lx = L.c + side * (L.reach(d.c, side) + 8 * s);
					ctx.beginPath(); ctx.moveTo(p.x + side * (r + 2 * s), p.y); ctx.lineTo(lx, p.y); ctx.stroke();
					ctx.textAlign = side > 0 ? "left" : "right"; ctx.textBaseline = "middle"; ctx.fillText(t, lx + side * 4 * s, p.y); ctx.textBaseline = "alphabetic";
				}
			});
			ctx.globalAlpha = 1;
		}
		if (kR > 0) {
			const e = 1 - Math.pow(1 - kR, 3), drop = (1 - e) * 26 * s;
			ctx.globalAlpha = e;
			ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(pr.x + (vert ? drop : 0), pr.y - (vert ? 0 : drop), rr + 1.5 * s, 0, 7); ctx.fill();
			ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(pr.x + (vert ? drop : 0), pr.y - (vert ? 0 : drop), rr, 0, 7); ctx.fill();
			ctx.globalAlpha = 1;
		}
		if (la > 0) {
			ctx.globalAlpha = la;
			const big = `700 ${(exporting ? 22 : 19) * s}px ${C.sans}`;
			const d = dots[RED];
			ctx.strokeStyle = C.red; ctx.lineWidth = px1;
			if (!vert) {
				const up = redSide > 0;
				const ext = L.reachSpan(pr.x - 60 * s, pr.x + 60 * s, redSide);
				const ly = up ? L.c - ext - 14 * s : L.c + ext + 14 * s;
				ctx.beginPath(); ctx.moveTo(pr.x, pr.y + (up ? -1 : 1) * (rr + 2 * s)); ctx.lineTo(pr.x, ly); ctx.stroke();
				ctx.textAlign = "center";
				ctx.font = monoB; ctx.fillStyle = C.ink; ctx.fillText("NOVEMBER 2026", pr.x, up ? ly - 6 * s : ly + 15 * s);
				ctx.font = big; ctx.fillStyle = C.red; ctx.fillText(minus(d.c), pr.x, up ? ly - 24 * s : ly + 38 * s);
			} else {
				const lx = L.c + redSide * (L.reach(d.c, redSide) + 10 * s);
				ctx.beginPath(); ctx.moveTo(pr.x + redSide * (rr + 2 * s), pr.y); ctx.lineTo(lx, pr.y); ctx.stroke();
				ctx.textAlign = redSide > 0 ? "left" : "right";
				ctx.font = big; ctx.fillStyle = C.red; ctx.fillText(minus(d.c), lx + redSide * 4 * s, pr.y - 3 * s);
				ctx.font = monoB; ctx.fillStyle = C.ink; ctx.fillText("NOV 2026", lx + redSide * 4 * s, pr.y + 14 * s);
			}
			ctx.globalAlpha = 1;
		}

		// ---- the key: the greys name their years (under the title on wide screens, top right on a phone)
		if (la > 0) {
			ctx.globalAlpha = la;
			ctx.font = mono; ctx.fillStyle = C.ink2; ctx.textBaseline = "middle";
			const kx0 = L.head ? L.head.x : (vert ? x + w - 8 * s - 150 * s : x + w - 168 * s);
			const ky = L.head ? L.head.y + L.head.h + 14 * s : (vert ? y + 10 * s : top + 10 * s);
			ctx.textAlign = "left"; ctx.fillText("2000", kx0, ky);
			const dx0 = kx0 + ctx.measureText("2000").width + 10 * s, n = 7, step = 11 * s;
			for (let k = 0; k < n; k++) { ctx.fillStyle = greyAt(k / (n - 1)); ctx.beginPath(); ctx.arc(dx0 + k * step + 4 * s, ky, Math.min(r, 4 * s), 0, 7); ctx.fill(); }
			ctx.fillStyle = C.ink2; ctx.fillText("2026", dx0 + n * step + 4 * s, ky);
			ctx.textBaseline = "alphabetic";
			ctx.globalAlpha = 1;
		}

		// ---- the reader's month: a ring, and one number and one plain sentence beside it
		if (sel >= 0) {
			const p = P[sel], d = dots[sel], rs = sel === RED ? rr : r;
			ctx.strokeStyle = sel === RED ? C.red : C.ink; ctx.lineWidth = 2 * s;
			ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(p.x, p.y, rs + 3.5 * s, 0, 7); ctx.fill();
			ctx.fillStyle = sel === RED ? C.red : greyAt(T(sel)); ctx.beginPath(); ctx.arc(p.x, p.y, rs, 0, 7); ctx.fill();
			ctx.beginPath(); ctx.arc(p.x, p.y, rs + 3.5 * s, 0, 7); ctx.stroke();
			const v = minus(d.c), t = sentence(sel);
			ctx.font = `700 ${18 * s}px ${C.sans}`; const vw = ctx.measureText(v).width;
			ctx.font = `500 ${14 * s}px ${C.sans}`;
			// on a phone the reading goes beside its dot, on the side away from November 2026's label when it is near
			const vSide = !vert ? 0 : (sel !== RED && Math.abs(p.y - pr.y) < 70 * s ? -redSide : (p.x > L.c ? 1 : p.x < L.c ? -1 : -redSide));
			const room = !vert ? 300 * s : (vSide > 0 ? x + w - (L.c + L.reach(d.c, 1) + 16 * s) : (L.c - L.reach(d.c, -1) - 16 * s) - (x + 46 * s));
			const maxW = Math.max(140 * s, Math.min(300 * s, room, w - 16 * s));
			const lines = balance(ctx, t, maxW), lw = Math.max(vw, ...lines.map(l => ctx.measureText(l).width));
			const bh = 22 * s + lines.length * 18 * s, bw = lw;
			let bx, by;
			if (!vert) {
				bx = p.x - bw / 2; by = L.c - L.reach(d.c, 1) - 22 * s - bh;
				if (by < (page ? y : top) + 4 * s) by = L.c + L.reach(d.c, -1) + 22 * s;
				if (L.head && bx < L.head.x + L.head.w + 8 * s && by < L.head.y + L.head.h + 30 * s) by = L.c + L.reach(d.c, -1) + 22 * s;
			} else {
				bx = vSide > 0 ? L.c + L.reach(d.c, 1) + 12 * s : L.c - L.reach(d.c, -1) - 12 * s - bw;
				by = p.y - bh / 2;
			}
			bx = Math.min(Math.max(bx, x + 4 * s), x + w - bw - 4 * s);
			by = Math.min(Math.max(by, y + 2 * s), y + h - bh - 2 * s);
			ctx.fillStyle = C.paper; ctx.globalAlpha = 0.94; ctx.fillRect(bx - 6 * s, by - 4 * s, bw + 12 * s, bh + 8 * s); ctx.globalAlpha = 1;
			ctx.textAlign = "left";
			ctx.font = `700 ${18 * s}px ${C.sans}`; ctx.fillStyle = sel === RED ? C.red : C.ink; ctx.fillText(v, bx, by + 17 * s);
			ctx.font = `500 ${14 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
			lines.forEach((l, k) => ctx.fillText(l, bx, by + 22 * s + 14 * s + k * 18 * s));
		}

		// ---- on the page, the way back to the overview
		let back = null;
		if (sel >= 0 && !exporting) {
			ctx.font = mono; ctx.textAlign = "left";
			const t = "ALL MONTHS", tw = ctx.measureText(t).width, bw = tw + 18 * s, bh = 21 * s;
			const bx = x + w - bw - 8 * s, by = vert ? y + h - bh - 6 * s : y + 8 * s;
			ctx.fillStyle = C.paper; ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
			ctx.fillStyle = C.ink; ctx.fillText(t, bx + 9 * s, by + 14.5 * s);
			back = { x: bx - 8, y: by - 8, w: bw + 16, h: bh + 16 };
		}
		ctx.textAlign = "left";
		return { P, r, back };
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head .cd-text");
	let geo = null, W = 0, Hh = 0, raf = 0;
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		geo = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage) });
		CD.announce(readout().join(", "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(headEl);
	// ask for every face the drawing uses, so an image shared in the first instant is the finished frame
	Promise.all([`400 12px ${C.mono}`, `700 12px ${C.mono}`, `500 14px ${C.sans}`, `600 17px ${C.sans}`, `700 18px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?m=2026-11: the month; anything else opens on the overview
	const q = CD.state.get("m") || "";
	sel = dots.findIndex(d => d.m === q);
	const pick = CD.selection({ initial: sel, key: "m", encode: i => dots[i].m, onChange: i => { sel = i; schedule(); } });
	CD.bindSelection(cv, pick, {
		// the nearest dot to the pointer, if it is close; the "All months" box and empty room go back
		at: e => {
			if (!geo) return -1;
			const rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
			const b = geo.back;
			if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return -1;
			let best = -1, bd = Math.max(14, geo.r * 3) ** 2;
			geo.P.forEach((p, i) => { const dd = (p.x - mx) ** 2 + (p.y - my) ** 2; if (dd < bd) { bd = dd; best = i; } });
			return best;
		},
		// arrows step through the months in order
		step: (from, dir) => from < 0 ? (dir > 0 ? 0 : N - 1) : Math.min(N - 1, Math.max(0, from + dir))
	});
	// the opening motion ends at once when the reader picks something
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1600)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	// the image is always the finished picture, even while the opening motion is still running
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel, ch = cache; grow = 1; draw(c, x, y, w, h, u * 1.6, true, null); grow = g; sel = sv; cache = ch; } };
})();
