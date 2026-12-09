// 2026-12-09 — Africa redrawn by malaria deaths. Behind, in grey, the true map (Lambert equal-area). In front,
// each of the 45 African countries with malaria deaths in 2024 keeps its own outline, scaled about its centre
// so that its area is in proportion to WHO's estimate of its deaths, and moved just far enough that no two
// shapes cover each other (data.js holds the places; this file only moves between them). One accent: Nigeria,
// red. A square at the same scale, in the Atlantic, is everywhere outside Africa. "People" (the switch under
// the dek, ?v=people) sizes the same shapes by population instead. Picking a shape reads the country; only the
// pinned one goes in the URL (?c=NER).
(function () {
	const C = CD.colors, D = window.MALARIA, YI = D.years.indexOf(2024), Y0 = D.years.indexOf(2000);
	const unflat = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 10000, a[i + 1] / 10000]); return o; };
	const GHOST = D.countries.flatMap(c => c.ghost.map(unflat));
	const S = D.countries.filter(c => c.ring).map((c, i) => {
		const ring = unflat(c.ring);
		let a = 0; for (let k = 0; k < ring.length; k++) { const p = ring[k], q = ring[(k + 1) % ring.length]; a += p[0] * q[1] - q[0] * p[1]; }
		return { i, id: c.id, name: c.name, ring, area: Math.abs(a) / 2, c: c.c, d: c.deaths[YI], d0: c.deaths[Y0], low: c.low, high: c.high, pop: c.pop, at: [c.at.deaths, c.at.people] };
	});
	const n = S.length, OUT = n, NGA = S.findIndex(c => c.id === "NGA");
	const WORLD = D.world.deaths[YI], WPOP = D.world.pop2024;
	const B = [D.ghostBox, D.bounds.deaths, D.bounds.people];
	const FR = [Math.min(...B.map(b => b[0])), Math.min(...B.map(b => b[1])), Math.max(...B.map(b => b[2])), Math.max(...B.map(b => b[3]))];
	const SQ = { x: -0.615, y: 0.3, side: D.outside.side };   // the rest of the world, in the Atlantic
	const fmt = v => v.toLocaleString("en-US");
	const people = v => v >= 1e7 ? `${Math.round(v / 1e6)} million` : v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : fmt(Math.round(v / 1e4) * 1e4);
	const per100 = (v, of) => { const p = Math.round(v / of * 100); return p < 1 ? "Fewer than 1" : p === 1 ? "About 1" : `About ${p}`; };
	const SENTENCE = "Three of every ten malaria deaths in the world are in Nigeria";
	const SMALL = "Each African country is redrawn at the size of its estimated malaria deaths in 2024. WHO estimates, published December 2025.";

	let sel = -1, view = CD.state.get("v") === "people" ? 1 : 0, tt = view;   // tt: the drawn mix, 0 deaths, 1 people
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const ease2 = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
	const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

	function reading(i, v) {
		if (i === OUT) return [`Everywhere outside Africa: an estimated ${fmt(D.outside.deaths2024)} deaths in 2024`,
			`${D.outside.top[0].name}, ${D.outside.top[1].name} and ${D.outside.top[2].name} had the most, more than ${fmt(Math.floor(D.outside.top[2].deaths2024 / 100) * 100)} each.`];
		const c = S[i];
		if (v) return [`${c.name}: ${people(c.pop)} people`, `${per100(c.pop, WPOP)} of every 100 people in the world, and ${per100(c.d, WORLD).toLowerCase()} of every 100 malaria deaths.`];
		const share = i === NGA ? "Three of every ten" : `${per100(c.d, WORLD)} of every 100`;
		const range = c.low != null && c.high != null && c.high > c.low ? `; WHO’s range is ${fmt(c.low)} to ${fmt(c.high)}` : "";
		return [`${c.name}: an estimated ${fmt(c.d)} ${c.d === 1 ? "death" : "deaths"} in 2024`, `${share} malaria deaths in the world${range}.`];
	}
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel, view);

	function wrap(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}
	const inside = (ring, x, y) => {
		let on = false;
		for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
			const a = ring[i], b = ring[j];
			if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) on = !on;
		}
		return on;
	};
	// a place inside a shape for a box of half-width hw and half-height hh (in the outline's own units), nearest its centre
	const spots = new Map();
	function spot(c, hw, hh) {
		const key = `${c.id}|${hw.toFixed(4)}|${hh.toFixed(4)}`;
		if (spots.has(key)) return spots.get(key);
		const xs = c.ring.map(p => p[0]), ys = c.ring.map(p => p[1]);
		const x0 = Math.min(...xs) + hw, x1 = Math.max(...xs) - hw, y0 = Math.min(...ys) + hh, y1 = Math.max(...ys) - hh;
		let best = null, bd = Infinity;
		if (x1 >= x0 && y1 >= y0) {
			const fits = (cx, cy) => {
				for (let a = 0; a <= 6; a++) for (let b = 0; b <= 3; b++) {
					if (a > 0 && a < 6 && b > 0 && b < 3) continue;
					if (!inside(c.ring, cx - hw + 2 * hw * a / 6, cy - hh + 2 * hh * b / 3)) return false;
				}
				for (const p of c.ring) if (Math.abs(p[0] - cx) < hw && Math.abs(p[1] - cy) < hh) return false;
				return true;
			};
			const G = 24, cand = [[clamp(c.c[0], x0, x1), clamp(c.c[1], y0, y1)]];
			for (let a = 0; a <= G; a++) for (let b = 0; b <= G; b++) cand.push([x0 + (x1 - x0) * a / G, y0 + (y1 - y0) * b / G]);
			for (const [cx, cy] of cand) {
				const dd = (cx - c.c[0]) ** 2 + (cy - c.c[1]) ** 2;
				if (dd < bd && fits(cx, cy)) { bd = dd; best = [cx, cy]; }
			}
		}
		spots.set(key, best);
		return best;
	}

	// the map in the box (X, Y, W, H): the true map, the shapes, their words, the square
	function plot(ctx, X, Y, W, H, s, q, pick, mix, g, alignTop) {
		const fw = FR[2] - FR[0], fh = FR[3] - FR[1];
		const k = Math.min(W / fw, H / fh);
		const ox = X + (W - fw * k) / 2 - FR[0] * k, oy = (alignTop ? Y : Y + (H - fh * k) / 2) - FR[1] * k;
		const path = (ring, px, py, sc, cx, cy) => {
			ctx.beginPath();
			for (let i = 0; i < ring.length; i++) {
				const x = ox + (px + (ring[i][0] - cx) * sc) * k, y = oy + (py + (ring[i][1] - cy) * sc) * k;
				if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
			}
			ctx.closePath();
		};
		// the true map
		ctx.globalAlpha = 0.2; ctx.fillStyle = C.ink3;
		for (const r of GHOST) { path(r, 0, 0, 1, 0, 0); ctx.fill(); }
		ctx.globalAlpha = 1; ctx.strokeStyle = C.paper; ctx.lineWidth = Math.max(q, 0.75 * s); ctx.lineJoin = "round";
		for (const r of GHOST) { path(r, 0, 0, 1, 0, 0); ctx.stroke(); }

		// where each shape is now: from the true map to its place, between deaths and people
		const e = ease2(g), settled = g >= 1 && (mix === 0 || mix === 1);
		const words = g < 1 ? clamp((g - 0.78) / 0.22, 0, 1) : clamp(Math.abs(mix - 0.5) * 6 - 2, 0, 1);
		const T = S.map(c => {
			const a = c.at[0], b = c.at[1];
			const tx = a[0] + (b[0] - a[0]) * mix, ty = a[1] + (b[1] - a[1]) * mix, ts = a[2] + (b[2] - a[2]) * mix;
			return [c.c[0] + (tx - c.c[0]) * e, c.c[1] + (ty - c.c[1]) * e, 1 + (ts - 1) * e];
		});
		const dim = pick >= 0;
		ctx.lineWidth = Math.max(q, s);
		for (let i = 0; i < n; i++) {
			const c = S[i], t = T[i];
			path(c.ring, t[0], t[1], t[2], c.c[0], c.c[1]);
			ctx.fillStyle = i === NGA ? C.red : dim && i !== pick ? C.ink2 : C.ink; ctx.fill();   // ink2, not ink3: the names inside must keep 4.5:1
			ctx.strokeStyle = C.paper; ctx.stroke();
		}
		// name and number inside every shape that can hold them
		if (settled || words > 0) {
			const v = mix >= 0.5 ? 1 : 0;
			ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C.paper;
			for (let i = 0; i < n; i++) {
				const c = S[i], a = c.at[v], ks = k * a[2];
				const cap = clamp(Math.sqrt(c.area) * ks * 0.15, 11.5 * s, 26 * s);
				const num = v ? people(c.pop) : fmt(c.d);
				const tries = [...new Set([cap, Math.min(cap, 14 * s), 11.5 * s])].map(f => [f, true]).concat([[11.5 * s, false]]);
				for (const [f, two] of tries) {
					ctx.font = `600 ${f}px ${C.sans}`;
					const wn = ctx.measureText(c.name).width;
					const fn = Math.max(11.5 * s, f * 0.92);
					ctx.font = `400 ${fn}px ${C.sans}`;
					const w = (two ? Math.max(wn, ctx.measureText(num).width) : wn) + 3 * s, h = (two ? f * 2.15 : f * 1.05) + 2 * s;
					const p = spot(c, w / 2 / ks, h / 2 / ks);
					if (!p) continue;
					const x = ox + (a[0] + (p[0] - c.c[0]) * a[2]) * k, y = oy + (a[1] + (p[1] - c.c[1]) * a[2]) * k;
					ctx.globalAlpha = words;
					ctx.font = `600 ${f}px ${C.sans}`;
					ctx.fillText(c.name, x, two ? y - f * 0.56 : y + f * 0.04);
					if (two) { ctx.font = `400 ${fn}px ${C.sans}`; ctx.fillText(num, x, y + f * 0.6); }
					break;
				}
			}
		}
		// everywhere outside Africa: one square at the same scale (deaths only)
		const sqA = (g < 1 ? words : clamp(1 - mix * 3, 0, 1));
		const sq = { x: ox + SQ.x * k, y: oy + SQ.y * k, w: SQ.side * k };
		if (sqA > 0) {
			ctx.globalAlpha = sqA;   // the words keep their full contrast when another shape is picked; only the outline steps back
			ctx.strokeStyle = dim && pick !== OUT ? C.ink2 : C.ink; ctx.lineWidth = Math.max(q, (pick === OUT ? 2 : 1.25) * s);
			ctx.strokeRect(sq.x, sq.y, sq.w, sq.w);
			ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.font = `600 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
			ctx.fillText("Outside Africa", sq.x, sq.y + sq.w + 17 * s);
			ctx.font = `400 ${12.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
			ctx.fillText(fmt(D.outside.deaths2024), sq.x, sq.y + sq.w + 33 * s);
		}
		ctx.globalAlpha = 1;
		return { T, k, ox, oy, sq, sqOn: sqA > 0.5, bottom: oy + FR[3] * k };
	}

	function readingH(ctx, r, w, s) {
		ctx.font = `400 ${15 * s}px ${C.sans}`;
		const body = wrap(ctx, r[1], w).length;
		ctx.font = `600 ${17 * s}px ${C.sans}`;
		return wrap(ctx, r[0], w).length * 22 * s + 4 * s + body * 21 * s;
	}
	function drawReading(ctx, X, Y, w, s, r, red) {
		ctx.globalAlpha = 1; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${17 * s}px ${C.sans}`; ctx.fillStyle = red ? C.red : C.ink;
		const hl = wrap(ctx, r[0], w);
		hl.forEach((l, k) => ctx.fillText(l, X, Y + 16 * s + k * 22 * s));
		ctx.font = `400 ${15 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		wrap(ctx, r[1], w).forEach((l, k) => ctx.fillText(l, X, Y + hl.length * 22 * s + 4 * s + 15 * s + k * 21 * s));
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const q = page ? 1 / page.dpr : 1 / 2;
		if (!page) {
			// a shared image: the sentence, one small line, and the deaths map
			const wide = w > h * 1.3, cw = wide ? w * 0.37 : w;
			const fs = wide ? Math.min(34 * s, w / 24) : Math.max(20 * s, Math.min(30 * s, w / 20));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			const lines = wrap(ctx, SENTENCE, cw);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.18));
			let used = lines.length * fs * 1.18 + 12 * s;
			ctx.font = `400 ${11.5 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
			const sm = wrap(ctx, SMALL, cw);
			sm.forEach((l, i) => ctx.fillText(l, x, y + used + 12 * s + i * 16 * s));
			used += sm.length * 16 * s + 22 * s;
			if (wide) plot(ctx, x + cw + 10 * s, y, w - cw - 10 * s, h, s, q, -1, 0, 1, false);
			else plot(ctx, x, y + used, w, h - used, s, q, -1, 0, 1, false);
			return null;
		}
		const head = page.head, r = sel >= 0 ? reading(sel, view) : null;
		if (head) {
			// wide: the map beside the title block, the reading under the block
			const ax = head.x + head.w + 32 * s, aw = x + w - ax - 12 * s;
			if (r) {
				const rh = readingH(ctx, r, head.w, s);
				drawReading(ctx, head.x, Math.min(head.y + head.h + 28 * s, y + h - rh - 14 * s), head.w, s, r, sel === NGA);
			}
			return plot(ctx, ax, y + 14 * s, aw, h - 28 * s, s, q, sel, tt, grow, false);
		}
		// narrow: the map on top, the reading in a band under it
		const gut0 = Math.max(16 * s, page.gut), mw = (h - 8 * s) * (FR[2] - FR[0]) / (FR[3] - FR[1]);
		if (w - mw - gut0 >= 230 * s || h < 380 * s) {
			// a low, wide stage (a tablet on its side, the home page's picture): the map at full height, the reading at its left
			const room = w - mw - gut0 >= 230 * s;
			const lay = plot(ctx, room ? x + w - mw - 8 * s : x + 4 * s, y + 4 * s, room ? mw : w - 8 * s, h - 8 * s, s, q, sel, tt, grow, false);
			if (r && room) drawReading(ctx, x + gut0, y + 16 * s, Math.min(360 * s, w - mw - gut0 - 28 * s), s, r, sel === NGA);
			return lay;
		}
		const gut = gut0, band = Math.min(140 * s, Math.max(124 * s, h - w * 0.98 - 8 * s));
		const lay = plot(ctx, x + 4 * s, y + 2 * s, w - 8 * s, h - band - 4 * s, s, q, sel, tt, grow, true);
		if (r) drawReading(ctx, x + gut, Math.min(lay.bottom + 10 * s, y + h - readingH(ctx, r, w - 2 * gut, s) - 6 * s), w - 2 * gut, s, r, sel === NGA);
		return lay;
	}

	const cv = document.getElementById("cv"), stage = document.getElementById("stage");
	const ctx = cv.getContext("2d");
	const headEl = document.querySelector(".cd-head"), textEl = document.querySelector(".cd-head .cd-text");
	let lay = null, W = 0, Hh = 0, raf = 0;
	function paint() {
		raf = 0;
		const dpr = window.devicePixelRatio || 1, r = stage.getBoundingClientRect();
		if (r.width !== W || r.height !== Hh) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, W, Hh);
		lay = draw(ctx, 0, 0, W, Hh, 1, false, { head: CD.headBox(stage), gut: parseFloat(getComputedStyle(headEl).paddingLeft) || 0, dpr });
		CD.announce(readout().join(". "));
	}
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `400 15px ${C.sans}`, `600 13px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);
	stage.addEventListener("cd:chart", schedule);

	// the switch under the dek: Malaria deaths · People
	const sw = document.getElementById("view"), reduce = matchMedia("(prefers-reduced-motion: reduce)");
	const btns = [...sw.querySelectorAll("button")];
	const mark = () => btns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.view === "people") === (view === 1))));
	const LABEL = cv.getAttribute("aria-label");
	const label = () => cv.setAttribute("aria-label", view ? LABEL.replace("its estimated malaria deaths in 2024", "its people in 2024 (only the 45 countries with malaria deaths are redrawn, so Egypt, Algeria, Morocco and five others stay grey; the buttons above the map go back to malaria deaths)") : LABEL);
	let anim = 0;
	function setView(v) {
		if (v === view) return;
		view = v; mark(); label();
		CD.state.set({ v: v ? "people" : null });
		if (v && pick.pinned === OUT) pick.pin(-1);
		grow = 1;
		cancelAnimationFrame(anim);
		if (reduce.matches) { tt = v; schedule(); return; }
		const from = tt, t0 = performance.now();
		const step = t => { const k = Math.min(1, (t - t0) / 900); tt = k >= 1 ? v : from + (v - from) * ease2(k); paint(); if (k < 1) anim = requestAnimationFrame(step); };
		anim = requestAnimationFrame(step);
	}
	btns.forEach(b => b.addEventListener("click", () => setView(b.dataset.view === "people" ? 1 : 0)));
	mark(); label();

	// ?c=NER: a country (OUT: the square); nothing is the overview
	const code = i => i === OUT ? "OUT" : S[i].id;
	const c0 = CD.state.get("c");
	sel = c0 === "OUT" ? (view ? -1 : OUT) : S.findIndex(c => c.id === c0);
	const pick = CD.selection({ initial: sel, key: "c", encode: code, onChange: i => { sel = i; if (i >= 0) grow = 1; schedule(); } });
	CD.bindSelection(cv, pick, {
		// the shape under the pointer, the smallest first; the pinned one again, or the sea, goes back
		at: e => {
			if (!lay) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
			const hit = (px, py) => {
				for (let j = n - 1; j >= 0; j--) {
					const c = S[j], t = lay.T[j];
					if (inside(c.ring, ((px - lay.ox) / lay.k - t[0]) / t[2] + c.c[0], ((py - lay.oy) / lay.k - t[1]) / t[2] + c.c[1])) return j;
				}
				return -1;
			};
			// the shape under the pointer, or the nearest within a fingertip (small countries are a few pixels wide)
			let i = hit(mx, my);
			for (const rad of [7, 14, 22]) for (let a = 0; a < 8 && i < 0; a++) i = hit(mx + rad * Math.cos(a * Math.PI / 4), my + rad * Math.sin(a * Math.PI / 4));
			if (i < 0 && lay.sqOn && mx >= lay.sq.x - 6 && mx <= lay.sq.x + Math.max(lay.sq.w, 96) && my >= lay.sq.y - 6 && my <= lay.sq.y + lay.sq.w + 38) i = OUT;
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		// arrows step through the countries from the most deaths down, then the square, and wrap
		step: (from, dir) => {
			const m = view ? n : n + 1;
			if (from < 0) return dir > 0 ? 0 : m - 1;
			return (from + dir + m) % m;
		}
	});
	if (sel >= 0) grow = 1;
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => { grow = sel >= 0 || grow >= 1 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1500)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, sv = sel, t = tt; grow = 1; sel = -1; tt = 0; draw(c, x, y, w, h, u * (w > h * 1.3 ? 1.6 : 1.5), true, null); grow = g; sel = sv; tt = t; } };
})();
