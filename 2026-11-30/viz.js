// 2026-11-30 — the magnitude 5.0 earthquake off Manhattan Beach on 28 November 2026, on a relief map with
// every earthquake of magnitude 3 or more within 100 km since 1932. A circle around the new quake (35 km on
// the overview) shows how few stronger ones struck that close. The reader moves the circle's edge: pointing
// anywhere sets the distance to that point, the arrow keys change it a kilometre at a time.
(function () {
	const C = CD.colors, D = window.QUAKE;
	const M0 = D.main.m, R0 = 35, RMAX = 100;
	const Q = D.q;                                     // [x, y, m, year, distance]
	const STRONG = D.stronger;                         // every quake above M5.01
	const YEND = Q[Q.length - 1][3];
	const S1 = "Since 1932, only two earthquakes stronger than the 28 November one struck within 35 km of it.";
	const SUB = "EVERY EARTHQUAKE OF MAGNITUDE 3 OR MORE WITHIN 100 KM SINCE 1932 · USGS";
	const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
	const yearOf = s => s.day.slice(0, 4);
	const mag = m => m.toFixed(1);

	const relief = { day: new Image(), night: new Image() };
	relief.day.src = "relief-day.webp"; relief.night.src = "relief-night.webp";
	const E = 110;                                     // the relief images cover ±110 km

	let sel = -1;
	// the opening motion, once on load: grow runs 0 to 1; the dots are counted in by year over the first
	// two thirds, then the circle opens to 35 km and its labels fade in. Still under reduced motion.
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

	const inside = r => STRONG.filter(s => s.d <= r);
	function sentence(r) {
		const n = inside(r);
		if (!n.length) return `No stronger quake within ${r} km since 1932`;
		const last = n.reduce((a, b) => (b.day > a.day ? b : a));
		if (n.length === 1) return `One stronger within ${r} km since 1932: a ${mag(last.m)} in ${yearOf(last)}`;
		const c = n.length < 10 ? WORDS[n.length] : String(n.length);
		return `${c} stronger within ${r} km since 1932, the latest in ${yearOf(last)}`;
	}
	const readout = () => (sel < 0 ? [S1] : [sentence(sel)]);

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
	const night = () => document.documentElement.dataset.theme === "dark";
	const dotR = (m, z) => (1.1 + 1.6 * Math.pow(Math.max(0, m - 3), 1.45)) * z;

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const head = page ? page.head : null;
		const dark = night();
		const mono = `400 ${11.5 * s}px ${C.mono}`, monoB = `700 ${11.5 * s}px ${C.mono}`;
		ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.lineJoin = "round"; ctx.lineCap = "round";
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
			top = y + sentH + 8 * s + sub.length * 16 * s + 22 * s;
		}

		// ---- the frame: the map fills the box; the epicentre sits in the middle of the room the title leaves
		const bx = x, by = top, bw = w, bh = y + h - top;
		let ax = bx, ay = by, aw = bw, ah = bh;
		if (head) {
			const right = bw - (head.x + head.w + 24 * s), below = bh - (head.y + head.h + 16 * s);
			if (right * bh >= below * bw) { ax = bx + head.x + head.w + 24 * s; aw = right; }
			else { ay = by + head.y + head.h + 16 * s; ah = below; }
		}
		const pad = 14 * s;
		let k = Math.min(aw - 2 * pad, ah - 2 * pad) / 2 / 44;          // 44 km fits the room left
		const cx = ax + aw / 2, cy = ay + ah / 2;
		// never so far out that the edge of the relief shows
		const reach = Math.max(cx - bx, bx + bw - cx, cy - by, by + bh - cy);
		k = Math.max(k, reach / (E - 4));
		const z = Math.min(1.5, Math.max(0.85, k / 9));
		const P = (qx, qy) => [cx + qx * k, cy - qy * k];

		ctx.save();
		ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
		ctx.fillStyle = dark ? "#0B1620" : "#DCE7EE"; ctx.fillRect(bx, by, bw, bh);
		const img = dark ? relief.night : relief.day;
		if (img.complete && img.naturalWidth) { const [ix, iy] = P(-E, E); ctx.drawImage(img, ix, iy, 2 * E * k, 2 * E * k); }

		// ---- the quakes, counted in by year on load; small ones grey, the stronger ones in ink
		const mv = ease(grow / 0.66), yNow = 1932 + (YEND - 1932) * mv;
		const r = sel >= 0 ? sel : R0 * ease((grow - 0.66) / 0.28);
		const la = sel >= 0 ? 1 : Math.min(1, Math.max(0, (grow - 0.9) / 0.1));
		const grey = dark ? "rgba(237,235,230,0.30)" : "rgba(18,18,18,0.26)";
		ctx.fillStyle = grey;
		for (const q of Q) {
			if (q[3] > yNow) break;
			if (q[2] > M0) continue;
			const [px, py] = P(q[0], q[1]);
			if (px < bx - 20 || px > bx + bw + 20 || py < by - 20 || py > by + bh + 20) continue;
			ctx.beginPath(); ctx.arc(px, py, dotR(q[2], z) * s, 0, 7); ctx.fill();
		}
		for (const q of STRONG) {
			if (+q.day.slice(0, 4) > yNow) continue;
			const [px, py] = P(q.x, q.y), rr = dotR(q.m, z) * s, inC = q.d <= r;
			ctx.fillStyle = inC ? C.ink : (dark ? "rgba(237,235,230,0.55)" : "rgba(18,18,18,0.5)");
			ctx.beginPath(); ctx.arc(px, py, rr, 0, 7); ctx.fill();
			ctx.strokeStyle = dark ? "#0B1620" : "#FFFFFF"; ctx.lineWidth = Math.max(1, s); ctx.stroke();
		}

		// ---- a veil of sea behind the title and dek, so no dot sits on a letter (the dots stay faintly seen)
		if (head) {   // eight stacked rects, so the veil fades out over ~40 px instead of ending on a hard edge
			ctx.fillStyle = dark ? "rgba(11,22,32,0.2)" : "rgba(220,231,238,0.2)";
			for (let i = 0; i < 8; i++) { const o = (40 - i * 5) * s; ctx.fillRect(bx + head.x - o, by + head.y - o, head.w + 2 * o, head.h + 2 * o); }
		}
		// ---- places, quietly
		ctx.font = `400 ${12 * s}px ${C.sans}`; ctx.fillStyle = C.ink2;
		const small = Math.min(bw, bh) < 520 * s;
		const PL = small ? ["Los Angeles", "Long Beach", "Malibu", "Manhattan Beach"] : Object.keys(D.places);
		const taken = [];
		const free = b => !taken.some(t => b.x < t.x + t.w && t.x < b.x + b.w && b.y < t.y + t.h && t.y < b.y + b.h)
			&& !(head && b.x < bx + head.x + head.w + 8 && b.y < by + head.y + head.h + 8);
		for (const name of PL) {
			const [px, py] = P(...D.places[name]);
			const tw = ctx.measureText(name).width;
			const b = { x: px + 5 * s, y: py - 7 * s, w: tw, h: 13 * s };
			if (b.x + b.w > bx + bw - 4 || b.x < bx + 4 || b.y < by + 4 || b.y > by + bh - 14) continue;
			if (!free(b)) continue;
			taken.push(b);
			ctx.fillStyle = C.ink2; ctx.beginPath(); ctx.arc(px, py, 1.6 * s, 0, 7); ctx.fill();
			ctx.lineWidth = 3 * s; ctx.strokeStyle = dark ? "rgba(21,27,32,0.85)" : "rgba(255,255,255,0.85)"; ctx.strokeText(name, px + 5 * s, py + 4 * s); ctx.fillStyle = C.ink2; ctx.fillText(name, px + 5 * s, py + 4 * s);
		}

		// ---- the circle
		const [ex, ey] = P(0, 0);
		if (r > 0.2) {
			ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4 * s; ctx.setLineDash([5 * s, 4 * s]);
			ctx.beginPath(); ctx.arc(ex, ey, r * k, 0, 7); ctx.stroke(); ctx.setLineDash([]);
		}
		// ---- the new quake, red, last
		const mr = dotR(M0, z) * s;
		ctx.fillStyle = dark ? "#0B1620" : "#FFFFFF"; ctx.beginPath(); ctx.arc(ex, ey, mr + 2.5 * s, 0, 7); ctx.fill();
		ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(ex, ey, mr, 0, 7); ctx.fill();
		ctx.strokeStyle = C.red; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.arc(ex, ey, mr + 6 * s, 0, 7); ctx.stroke();

		// ---- labels, once the circle is open: the stronger quakes inside it, strongest first, never on top of
		// each other; the distance on the circle; the new quake's own label
		if (la > 0) {
			ctx.globalAlpha = la;
			const halo = (t, tx, ty) => {
				ctx.lineWidth = 4 * s; ctx.strokeStyle = dark ? "rgba(21,27,32,0.9)" : "rgba(255,255,255,0.92)";
				ctx.strokeText(t, tx, ty); ctx.fillText(t, tx, ty);
			};
			ctx.font = monoB; ctx.textAlign = "left";
			const lab = taken.slice();
			const tagR = { x: ex - 4, y: ey - 4, w: 8, h: 8 };
			// the new quake
			// its magnitude large and red, the date small beside it
			const lx = ex + mr + 12 * s;
			ctx.font = `700 ${18 * s}px ${C.sans}`; ctx.fillStyle = C.red;
			const nt = mag(M0), nw = ctx.measureText(nt).width;
			halo(nt, lx, ey + 6 * s);
			ctx.font = monoB; ctx.fillStyle = C.ink;
			const dt0 = "28 NOV 2026", dw0 = ctx.measureText(dt0).width;
			halo(dt0, lx + nw + 6 * s, ey + 5 * s);
			lab.push({ x: lx, y: ey - 9 * s, w: nw + 6 * s + dw0, h: 17 * s }, tagR);
			// the distance, at the top of the circle
			if (r > 3) {
				const dt = `${Math.round(r)} KM`, dw = ctx.measureText(dt).width;
				const dy = ey - r * k - 6 * s;
				if (dy > by + 14 * s) { ctx.fillStyle = C.ink; ctx.textAlign = "center"; halo(dt, ex, dy); ctx.textAlign = "left"; lab.push({ x: ex - dw / 2, y: dy - 11 * s, w: dw, h: 13 * s }); }
			}
			const list = inside(r).sort((a, b) => b.m - a.m).slice(0, small ? 4 : 7);
			for (const q of list) {
				const [px, py] = P(q.x, q.y), rr = dotR(q.m, z) * s;
				const t = (q.name && q.m >= 5.8 ? q.name.toUpperCase() + " " : "") + `${yearOf(q)} · ${mag(q.m)}`;
				const tw = ctx.measureText(t).width;
				const opts = [[px + rr + 5 * s, py + 4 * s], [px - rr - 5 * s - tw, py + 4 * s], [px - tw / 2, py - rr - 6 * s], [px - tw / 2, py + rr + 15 * s]];
				for (const [tx, ty] of opts) {
					const b = { x: tx - 2, y: ty - 11 * s, w: tw + 4, h: 14 * s };
					if (b.x < bx + 4 || b.x + b.w > bx + bw - 4 || b.y < by + 4 || b.y + b.h > by + bh - 4) continue;
					if (lab.some(t2 => b.x < t2.x + t2.w && t2.x < b.x + b.w && b.y < t2.y + t2.h && t2.y < b.y + b.h)) continue;
					if (head && b.x < bx + head.x + head.w + 8 && b.y < by + head.y + head.h + 8) continue;
					lab.push(b); ctx.fillStyle = C.ink; halo(t, tx, ty); break;
				}
			}
			ctx.globalAlpha = 1;
		}

		// ---- the reader's distance: one plain sentence under the circle (above it if there is no room)
		let back = null;
		if (sel >= 0) {
			const t = sentence(sel);
			ctx.font = `600 ${14 * s}px ${C.sans}`;
			const tw = ctx.measureText(t).width;
			let ty = ey + sel * k + 26 * s;
			if (ty > by + bh - 12 * s) ty = ey - sel * k - 26 * s;
			if (ty < by + 24 * s || ty > by + bh - 12 * s) ty = by + bh - 16 * s;
			const tx = Math.min(Math.max(ex - tw / 2, bx + 10 * s), bx + bw - tw - 10 * s);
			ctx.fillStyle = dark ? C.paper : "#FFFFFF"; ctx.fillRect(tx - 6 * s, ty - 16 * s, tw + 12 * s, 23 * s);
			ctx.fillStyle = C.ink; ctx.fillText(t, tx, ty);
			if (!exporting) {
				ctx.font = mono;
				const bt = "BACK TO 35 KM", btw = ctx.measureText(bt).width, bbw = btw + 18 * s, bbh = 21 * s;
				const bxx = bx + bw - bbw - 12 * s, byy = by + bh - bbh - 12 * s;
				ctx.fillStyle = C.paper; ctx.fillRect(bxx, byy, bbw, bbh);
				ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1, s); ctx.strokeRect(bxx + 0.5, byy + 0.5, bbw - 1, bbh - 1);
				ctx.fillStyle = C.ink; ctx.fillText(bt, bxx + 9 * s, byy + 14.5 * s);
				back = { x: bxx - 8, y: byy - 8, w: bbw + 16, h: bbh + 16 };
			}
		}
		ctx.restore();
		return { back, km: (mx, my) => Math.hypot(mx - ex, my - ey) / k };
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
	relief.day.onload = relief.night.onload = schedule;
	Promise.all([`400 12px ${C.mono}`, `700 12px ${C.mono}`, `400 12px ${C.sans}`, `600 14px ${C.sans}`, `600 17px ${C.sans}`, `700 18px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?km=22: the circle's distance; anything else opens on the overview (35 km)
	const qk = CD.state.get("km") || "";
	sel = /^\d{1,3}$/.test(qk) && +qk >= 1 && +qk <= RMAX ? +qk : -1;
	const pick = CD.selection({ initial: sel, key: "km", encode: i => String(i), onChange: i => { sel = i; schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!geo) return -1;
			const rr = cv.getBoundingClientRect(), mx = e.clientX - rr.left, my = e.clientY - rr.top;
			const b = geo.back;
			if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return -1;
			return Math.min(RMAX, Math.max(1, Math.round(geo.km(mx, my))));
		},
		step: (from, dir) => Math.min(RMAX, Math.max(1, (from < 0 ? R0 : from) + dir))
	});
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 2000)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	const loaded = img => img.complete && img.naturalWidth ? Promise.resolve() : new Promise(r => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); });
	CD.exporter = { readout, ready: () => Promise.all([loaded(relief.day), loaded(relief.night)]), draw: (c, x, y, w, h, u) => { const g = grow; grow = 1; draw(c, x, y, w, h, u * 1.6, true, null); grow = g; } };

	// ---------- the film ----------
	// The 48-second film of the same story, a second view of the stage: the page's own cut, only the map and the
	// seismograph (the Instagram reel carries the logo, headline and narration; the page already has those). The map stays
	// the default; the Map · Film switch under the dek swaps them. A wide stage gets the 16:9 cut beside the title, a tall one
	// the 9:16 cut. Nothing is fetched until the reader asks for it.
	const film = document.getElementById("film"), views = document.querySelectorAll(".cd-view button");
	const still = matchMedia("(prefers-reduced-motion: reduce)");
	function placeFilm() {
		// the element takes the film's own shape, so the player's controls sit on the picture
		const h = CD.headBox(stage), left = h ? Math.round(h.x + h.w + 24) : 0;
		const gut = h ? Math.max(0, Math.round(h.x)) : 0;   // the title sits at the page gutter
		const r = stage.getBoundingClientRect(), aw = r.width - left - gut, ah = r.height;
		const cut = aw / ah >= 1 ? "wide" : "tall", a = cut === "wide" ? 16 / 9 : 9 / 16;
		const w = Math.min(aw, ah * a), fh = w / a;
		Object.assign(film.style, { left: Math.round(left + (aw - w) / 2) + "px", top: Math.round((ah - fh) / 2) + "px", width: Math.round(w) + "px", height: Math.round(fh) + "px" });
		if (film.dataset.cut !== cut) {
			const t = film.currentTime || 0, playing = !film.paused;
			film.dataset.cut = cut; film.poster = `film-${cut}.webp`; film.src = `film-${cut}.mp4`;
			if (t) film.currentTime = t;
			if (playing) film.play().catch(() => {});
		}
	}
	function showFilm(on) {
		document.body.classList.toggle("film", on);
		views.forEach(b => b.setAttribute("aria-pressed", (b.dataset.view === "film") === on ? "true" : "false"));
		film.hidden = !on;
		if (on) { placeFilm(); if (!still.matches) film.play().catch(() => {}); film.focus(); }
		else { film.pause(); cv.focus(); schedule(); }
	}
	views.forEach(b => b.addEventListener("click", () => { const on = b.dataset.view === "film"; if (on === film.hidden) showFilm(on); }));
	film.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); showFilm(false); } });
	new ResizeObserver(() => { if (!film.hidden) placeFilm(); }).observe(stage);
})();
