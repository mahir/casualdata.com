// 2026-12-31: an upright loom. Fourteen hanging threads, one a language, each pulled straight by a weight with its name. A film or series on two
// lists or more is a thread woven across, solid where it was on the list and faint where it passes behind. One on a single list is a loose end.
// The Odyssey is the red thread, the only one from edge to edge. Colour says where a title was made. Pick a weight for a language, or any thread.
(function () {
	const C = CD.colors, D = window.CULTURE, LN = D.languages, ID = LN.map(l => l.id), OD = "Q131547207", MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November"];
	const stage = document.getElementById("stage"), cv = document.getElementById("cv"), ctx = cv.getContext("2d"), $ = id => document.getElementById(id), read = $("read"), panel = $("panel"), find = $("find"), hits = $("hits"), play = $("play");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), num = n => n.toLocaleString("en-US");
	const P = () => C.dark ? { us: "#7C9DFF", kr: "#F0B92E", tr: "#2BC0A4", other: "#A59D8B", none: "#A59D8B", warp: "#4A4740" } : { us: "#2B59C3", kr: "#C08400", tr: "#0B8F7A", other: "#8A8375", none: "#8A8375", warp: "#C9C3B6" };

	// ---------- the threads and their places ----------
	const T = D.titles.map(t => ({ ...t, l: Object.keys(t.on).map(k => ID.indexOf(k)).sort((a, b) => a - b) })), byQ = Object.fromEntries(T.map(t => [t.q, t]));
	T.forEach(t => { t.w = t.l.length; t.first = t.l.map(i => t.on[ID[i]][1][0]); t.start = Math.min(...t.first); t.six = t.l[0] < 6; t.cross = t.six && t.l[t.w - 1] > 5; });
	const RED = byQ[OD], shared = T.filter(t => t.w > 1 && t !== RED), OR = "us kr tr other none".split(" ");
	// woven from the beam down: first the 102 that cross between the six and the eight, the widest on top, then those that stay on one side, packed so two can share a row
	const key = t => (t.cross ? 0 : 1e6) - t.w * 1e4 - (t.cross ? t.l.filter(i => i > 5).length * 100 : 0) + (t.w === 2 ? t.l[0] * 10 + t.l[1] : -t.l.filter(i => i < 6).length);
	const rows = [];
	[...shared].sort((a, b) => key(a) - key(b) || OR.indexOf(a.o) - OR.indexOf(b.o)).forEach(t => {
		const a = t.l[0], b = t.l[t.w - 1]; let r = t.cross ? -1 : rows.findIndex(q => !q.cross && q.every(u => u.l[u.w - 1] < a || u.l[0] > b));
		if (r < 0) { rows.push([]); r = rows.length - 1; rows[r].cross = t.cross; } rows[r].push(t); t.r = r;
	});
	const crossRows = rows.filter(r => r.cross).length;
	const loose = ID.map((_, i) => T.filter(t => t.w === 1 && t.l[0] === i).sort((a, b) => OR.indexOf(a.o) - OR.indexOf(b.o) || a.q.localeCompare(b.q)));
	loose.forEach(a => a.forEach((t, k) => { t.k = k; const z = Math.sin(k * 12.9898 + t.l[0] * 78.233) * 43758.5453; t.bend = z - Math.floor(z) - .5; }));
	const maxLoose = Math.max(...loose.map(a => a.length));
	const PICK = [...LN.map((l, i) => ({ lang: i })), RED, ...rows.flat(), ...loose.flat()], at0 = new Map(PICK.map((p, i) => [p, i]));

	// ---------- the loom ----------
	function place(X, Y, W, H, o) {
		const fs = o.fs, post = Math.max(5, W * .013), gap = o.gap ?? W * .018, cw = (W - 2 * post - 6 - gap) / 14, x = i => X + post + 3 + (i + .5) * cw + (i > 5 ? gap : 0);
		const top = Y + (o.bare ? 0 : fs * 1.75), beam = Math.max(6, H * .013), wh = o.bare ? fs * 1.6 : fs * 5.95, wy = Y + H - wh, rth = Math.max(3.5, H * .008), body = wy - fs * 1.7 - top - beam, ch = body * (o.cloth || .47), rh = ch / rows.length, ry = top + beam + 2 + ch + 2, fy = ry + rth + 1;
		const n = Math.max(7, Math.floor(cw * .88 / (o.pitch || 2.5))), tiers = Math.ceil(maxLoose / n), fh = wy - fs * (o.bare || o.small ? 3.3 : 4.45) - fy, len = Math.max(fh * .17, 12), step = (fh - len) / (tiers - 1);
		return { X, Y, W, H, fs, post, gap, cw, x, top, beam, wh, wy, rth, ry, cy: top + beam + 2, ch, rh, fy, n, len, step, bare: o.bare, small: o.small };
	}
	const lx = (g, t) => g.x(t.l[0]) - g.cw * .44 + (t.k % g.n + .5) * g.cw * .88 / g.n, ly = (g, t) => g.fy + Math.floor(t.k / g.n) * g.step;
	function loom(c, g, m, pick, o = {}) {
		const p = P(), { x, cw, fs } = g, done = clamp(m - 11, 0, 1), sel = pick == null ? null : PICK[pick], lang = sel && sel.lang != null ? sel.lang : null, one = sel && lang == null ? sel : null, half = cw * .42;
		c.textBaseline = "alphabetic"; c.lineCap = "butt";
		// warps, then the frame
		for (let i = 0; i < 14; i++) { c.fillStyle = lang === i ? C.ink : p.warp; const w = lang === i ? 2 : Math.max(1, cw * .04); c.fillRect(x(i) - w / 2, g.top, w, g.wy - g.top); }
		c.fillStyle = C.ink; c.fillRect(g.X, g.top - g.beam * .9, g.post, g.Y + g.H - g.top + g.beam * .9); c.fillRect(g.X + g.W - g.post, g.top - g.beam * .9, g.post, g.Y + g.H - g.top + g.beam * .9); c.fillRect(g.X - g.post * .4, g.top, g.W + g.post * .8, g.beam);
		const dim = t => one ? .3 : lang != null && !t.l.includes(lang) ? .1 : 1;
		const weave = (t, y, h, col, a) => {
			const on = t.l.filter((i, k) => t.first[k] <= m); if (!on.length) return; c.fillStyle = col;
			c.globalAlpha = a * (C.dark ? .26 : .17); c.fillRect(x(on[0]), y + h * .25, x(on[on.length - 1]) - x(on[0]), Math.max(h * .5, .3)); 
			on.forEach((i, k) => { c.globalAlpha = a * clamp((m - t.on[ID[i]][1][0]) * 1.6 + .25, 0, 1); const next = on[k + 1] === i + 1 && i !== 5, l = x(i) - half, r = next ? x(i + 1) - half : x(i) + half; c.fillRect(l, y, r - l, h); }); c.globalAlpha = 1;
		};
		rows.forEach((r, k) => r.forEach(t => weave(t, g.cy + k * g.rh, g.rh * .97, p[t.o], dim(t))));
		c.strokeStyle = C.paper; c.globalAlpha = .24; c.lineWidth = Math.max(.6, cw * .02); for (let i = 0; i < 14; i++) for (let k = 1; k < 6; k++) { const X = x(i) - half + k * half / 3; c.setLineDash([fs * .16, fs * .16]); c.lineDashOffset = k % 2 ? fs * .16 : 0; c.beginPath(); c.moveTo(X, g.cy); c.lineTo(X, g.cy + g.ch); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
		// loose ends: one thread each, hanging from its own language
		const lw = Math.max(1, cw * .88 / g.n * .5); c.lineWidth = lw;
		loose.forEach((a, i) => { for (const col of OR.slice(0, 4)) { c.strokeStyle = p[col]; c.globalAlpha = one ? .3 : lang != null && lang !== i ? .13 : 1; c.beginPath(); for (const t of a) if ((t.o === "none" ? "other" : t.o) === col && t.start <= m) { const X = lx(g, t), Y = ly(g, t), q = clamp((m - t.start) * 1.6 + .25, 0, 1) * g.len, b = t.bend * Math.min(g.cw * .2, 8); c.moveTo(X, Y); c.quadraticCurveTo(X + b, Y + q * .5, X + b * .4, Y + q); } c.stroke(); } c.globalAlpha = 1; });
		// The Odyssey: from the first language that looked it up to the last
		{ const on = RED.l.filter((i, k) => RED.first[k] <= m), a = lang != null || !one || one === RED ? 1 : .55; if (on.length) { c.fillStyle = C.red; c.globalAlpha = a * .4; const full = on.length === 14; c.fillRect(x(on[0]), g.ry + g.rth * .3, x(on[on.length - 1]) - x(on[0]), g.rth * .4); c.globalAlpha = a; if (full) c.fillRect(x(0) - cw * .5, g.ry, x(13) - x(0) + cw, g.rth); else on.forEach(i => c.fillRect(x(i) - cw * .5, g.ry, cw, g.rth)); c.globalAlpha = 1; } }
		// the picked thread, in ink over the rest
		if (one && one !== RED) {
			c.fillStyle = c.strokeStyle = C.ink;
			if (one.w > 1) { const h = Math.max(5, g.rth), y = Math.max(g.cy + (one.r + .5) * g.rh, g.cy + h / 2 + 1.5); c.fillStyle = C.paper; c.fillRect(x(one.l[0]) - half - 2, y - h / 2 - 2, x(one.l[one.w - 1]) - x(one.l[0]) + 2 * half + 4, h + 4); c.fillStyle = C.ink; c.fillRect(x(one.l[0]), y - .75, x(one.l[one.w - 1]) - x(one.l[0]), 1.5); one.l.forEach(i => c.fillRect(x(i) - half, y - h / 2, 2 * half, h)); }
			else { const X = lx(g, one), Y = ly(g, one); c.lineCap = "round"; c.strokeStyle = C.paper; c.lineWidth = lw * 2 + 5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + g.len * 1.5); c.stroke(); c.strokeStyle = C.ink; c.lineWidth = lw * 2 + 1.5; c.stroke(); c.lineCap = "butt"; }
		}
		// the weights, and above each what the picked language shares with it
		for (let i = 0; i < 14; i++) {
			const on = lang != null ? lang === i : one ? one.l.includes(i) : true, a = Math.min(cw * .27, fs), b = Math.min(cw * .45, fs * 1.5); c.fillStyle = C.ink; c.globalAlpha = on ? 1 : .2;
			c.beginPath(); c.moveTo(x(i) - a, g.wy); c.lineTo(x(i) + a, g.wy); c.lineTo(x(i) + b, g.wy + g.wh); c.lineTo(x(i) - b, g.wy + g.wh); c.fill(); c.globalAlpha = 1;
			if (!g.bare) { c.save(); c.translate(x(i) + fs * .35, g.wy + g.wh - fs * .45); c.rotate(-Math.PI / 2); c.fillStyle = on ? C.paper : C.ink; c.font = `600 ${fs}px ${C.sans}`; c.textAlign = "left"; c.fillText(LN[i].name, 0, 0); c.restore(); }
			if (lang != null) { const n = i === lang ? LN[i].alone : LN[lang].with[ID[i]], s = String(n); c.font = `${i === lang ? 700 : 500} ${Math.min(fs * 1.02, Math.max(11.5, cw * .46))}px ${C.sans}`; c.textAlign = "center"; const w = c.measureText(s).width; c.fillStyle = i === lang ? C.ink : C.paper; const pad = Math.min(2, (cw - w) / 2); c.fillRect(x(i) - w / 2 - pad, g.wy - fs * 1.5, w + 2 * pad, fs * 1.3); c.fillStyle = i === lang ? C.paper : C.ink; c.fillText(s, x(i), g.wy - fs * .5); }
		}
		if (g.bare) return;
		// who is who above the beam
		c.fillStyle = C.ink; c.font = `600 ${fs}px ${C.sans}`; c.textAlign = "center"; c.fillText("Six that share a lot", (x(0) + x(5)) / 2, g.Y + fs * .9); c.fillText("Eight that share less", (x(6) + x(13)) / 2, g.Y + fs * .9);
		// words on the finished cloth
		const box = (lines, X, Y, al, a = 1) => { c.textAlign = al; c.globalAlpha = a; for (const words of [0, 1]) { let y = Y; lines.forEach(([s, f, w, col], k) => { c.font = `${w} ${f}px ${C.sans}`; if (words) { c.fillStyle = col || C.ink; c.fillText(s, X, y); } else { const tw = c.measureText(s).width, l = al === "right" ? X - tw : al === "center" ? X - tw / 2 : X; c.fillStyle = C.paper; c.fillRect(l - 3, y - f * .92, tw + 6, f * 1.24); } y += (lines[k + 1] ? lines[k + 1][1] : 0) * 1.2; }); } c.globalAlpha = 1; };
		const red = RED.first.filter(q => q <= m).length; if (!one || one === RED) box([["The Odyssey", fs * 1.55, 600, C.red], [red === 14 ? "the only one on all 14 lists" : `on ${red} lists so far`, fs * 1.02, 500]], x(13) + cw * .42, g.ry - fs * .62 - fs * 1.23, "right");
		if (done && !sel) {
			const yb = g.cy + Math.max(...shared.filter(t => !t.six).map(t => t.r)) * g.rh + fs * 1.45, few = g.ry - yb < fs * 6 ? 1 : 0;
			if (!g.small && g.ry - yb > fs * 4.7) {			box([["19", fs * 1.25, 600], ["Korean", fs, 600], ["titles", fs, 600]].slice(few), (x(8) + x(9)) / 2, yb, "center", done); box([["15", fs * 1.25, 600], ["Turkish", fs, 600], ["series", fs, 600]].slice(few), (x(10) + x(11)) / 2, yb, "center", done);
			box([["15", fs * 1.25, 600], ["Indian", fs, 600], ["films", fs, 600]].slice(few), x(13) + cw * .42, yb, "right", done); }
		}
		const late = m > 9 ? clamp(m - 9, 0, 1) : 0;
		if (!sel && g.small) box([["1,386 loose ends", fs * 1.3, 600], ["each on one list only", fs * 1.02, 500]], x(3) + cw * .5, g.wy - fs * 1.75, "center", late);
		if (!sel && !g.small && late) {        // how much of each list was on no other: lists differ in length, so the threads alone can't say it
			box([["1,386 loose ends, each on one list", fs * 1.15, 600], ["Percent of each list that was on no other", fs, 500]], (x(0) + x(13)) / 2, g.wy - fs * 3.15, "center", late);
			LN.forEach((l, i) => box([[String(Math.round(100 * l.alone / l.all)), fs * 1.1, 600]], x(i), g.wy - fs * .5, "center", late));
		}
		if (lang != null) box([[`Titles shared with ${LN[lang].name}, and those it kept to itself`, fs, 500]], (x(0) + x(13)) / 2, g.wy - fs * 1.95, "center");
		if (m < 11.9 && !sel) box([[MON[clamp(Math.floor(m) - 1, 0, 10)], fs * 1.9, 600]], x(13) + cw * .42, g.ry - fs * 3.9, "right");
	}

	// ---------- words ----------
	const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1], nice = i => LN[i].name;
	const uniq = a => [...new Map(a.map(q => [byQ[q].n, byQ[q]])).values()];
	const btn = (t, i, a) => `<span class="nb"><button type="button" data-q="${t.q}">${t.n}</button>${i < a.length - 1 ? "," : ""}</span>`;
	const SPECIAL = {
		[OD]: "Of the 13 languages with daily counts, ten read its page most in July. Japanese did on 12 September, the day after the film opened in Japan.",
		Q113244935: "It stops one short: there was no page about it in Hindi.",
		Q137887016: "It was the most read title on the Arabic list.",
		Q113244839: "It opened in December. From 1 to 29 December it was on 12 of the 14 lists, and just under the line in Turkish and Arabic."
	};
	function words(i) {
		if (i == null) return "<p>Most big hits are hits in the same six languages: <b>99 of the 105</b> titles on five lists or more were on at least four of the six. Most shared titles were made at least partly in the US.</p>";
		const s = PICK[i];
		if (s.lang != null) { const l = LN[s.lang], best = Object.entries(l.with).sort((a, b) => b[1] - a[1]), tie = best.filter(b => b[1] === best[0][1]).slice(0, 2);
			return `<h2>${l.name}</h2><p><b>${l.alone} of the ${l.all}</b> films and series on its list were on no other. It shares most with ${list(tie.map(b => LN[ID.indexOf(b[0])].name))}: ${best[0][1]}.</p><p class="t">Most read: ${uniq(l.top).slice(0, 3).map(btn).join(" ")}</p><p class="t">Only here: ${uniq(l.topAlone).filter(t => !uniq(l.top).slice(0, 3).includes(t)).slice(0, 2).map(btn).join(" ")}</p>`; }
		const made = s.c.length ? `made in ${list(s.c.slice(0, 3).map(c => /^(United|Netherlands|Philippines|Czech Rep)/.test(c) ? "the " + c : c))}` : "", where = s.w === 14 ? "On all 14 lists." : s.w === 1 ? `On one list only: ${nice(s.l[0])}.` : s.w > 7 ? `On ${s.w} of 14 lists, all but ${list(ID.map((_, k) => k).filter(k => !s.l.includes(k)).map(nice))}.` : `On ${s.w} of 14 lists: ${list(s.l.map(nice))}.`;
		const page = s.w === 1 ? s.p <= 1 ? "None of the other 13 has a page about it." : `${s.p - 1} of the other 13 ${s.p === 2 ? "has" : "have"} a page about it.` : "";
		return `<h2>${s.n || "A title with no name in Latin letters"}</h2><p><b>${where}</b> ${SPECIAL[s.q] || page}</p>${s === RED ? "" : `<p class="t">${s.k === "film" ? "Film" : "Series"}${made ? ", " + made : ""}</p>`}`;
	}

	// ---------- the stage ----------
	let m = still ? 12 : 1, pick = null, raf = 0, g = null, playing = false;
	function draw() {
		const b = stage.getBoundingClientRect(), W = b.width, H = b.height, dpr = Math.min(3, devicePixelRatio || 1); if (!W || !H) return;
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
		const hb = CD.headBox(stage), tile = !hb && H < 500 && !panel.offsetParent || !hb && H < 500; stage.classList.toggle("tile", tile); stage.classList.toggle("side", !!hb);
		if (tile) g = place(8, W < 600 ? 2 : 6, W - 16, H - (W < 600 ? 4 : 12), { fs: W > 600 ? 14 : 12.5, small: W < 600, pitch: W > 600 ? 3.6 : 3.2 });
		else if (hb) { const x0 = hb.x + hb.w + 44; panel.style.left = hb.x + "px"; panel.style.top = hb.y + hb.h + 22 + "px"; panel.style.width = Math.min(hb.w, 420) + "px"; g = place(x0, 18, W - x0 - Math.max(24, hb.x * .6), H - 30, { fs: clamp((W - x0) / 62, 13, 17), pitch: 3.6 }); }
		else { const ph = panel.offsetHeight, big = W > 620; panel.style.left = panel.style.top = panel.style.width = ""; g = place(big ? 28 : 10, 4, W - (big ? 56 : 20), H - ph - 14, { fs: big ? 16 : 12.5, pitch: big ? 3.6 : 2.5 }); }
		if (hb) { stage.classList.remove("short"); if (panel.offsetTop + panel.offsetHeight > H) stage.classList.add("short"); } else stage.classList.remove("short");
		loom(ctx, g, m, pick);
	}
	const settle = () => { read.innerHTML = words(pick); stage.classList.toggle("picked", pick != null); play.textContent = playing ? "Skip" : "▶ Play the year"; draw(); };
	const SEC = 9.5;
	function run() { cancelAnimationFrame(raf); playing = true; sel.pinned >= 0 && sel.pin(-1); m = 1; settle(); const t0 = performance.now(), f = now => { const q = (now - t0) / 1000 / SEC; m = 1 + q * 11; if (q >= 1) return stop(); draw(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
	function stop() { cancelAnimationFrame(raf); playing = false; m = 12; settle(); }

	const enc = i => PICK[i].lang != null ? ID[PICK[i].lang] : PICK[i].q, from = (v => v ? PICK.findIndex((p, i) => enc(i) === v) : -1)(CD.state.get("thread"));
	const say = () => CD.announce(read.textContent);
	const sel = CD.selection({ initial: from, key: "thread", encode: enc, onChange(i) { pick = i < 0 ? null : i; if (playing) stop(); else settle(); say(); } });
	CD.bindSelection(cv, sel, {
		at(e) {
			if (!g) return -1; if (playing && e.type === "pointermove" && !e.buttons) return -1;
			const b = cv.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; if (px < g.X - 6 || px > g.X + g.W + 6 || py < g.top - 6 || py > g.Y + g.H + 6) return e.type === "pointerdown" ? -1 : sel.pinned;
			let i = 0; for (let k = 1; k < 14; k++) if (Math.abs(px - g.x(k)) < Math.abs(px - g.x(i))) i = k;
			if (py > g.wy - g.fs * 1.6) return i;
			if (Math.abs(py - g.ry - g.rth / 2) < (e.pointerType === "mouse" ? 5 : 11)) return at0.get(RED);
			if (py < g.ry && py > g.ry - g.fs * 3.3 && px > g.x(13) + g.cw * .42 - g.fs * (py > g.ry - g.fs * 1.7 ? 14 : 8.5) && (pick == null || PICK[pick].lang != null)) return at0.get(RED);                    // its name
			if (py < g.ry) { const r = clamp((py - g.cy) / g.rh, 0, rows.length - 1); let best = null, bd = e.pointerType === "mouse" ? 5 : 12; rows.forEach((q, k) => { const d = Math.abs(k + .5 - r) * g.rh; if (d > bd) return; for (const t of q) { const o = t.l.includes(i) ? 0 : 6; if (d + o < bd) { bd = d + o; best = t; } } }); return best ? at0.get(best) : e.type === "pointerdown" ? i : sel.pinned; }
			let best = null, bd = 14; for (const t of loose[i]) { const y = ly(g, t), d = Math.hypot(lx(g, t) - px, Math.max(0, y - py, py - y - g.len) + Math.abs(py - y - g.len * .8) * .25); if (d < bd) { bd = d; best = t; } } return best ? at0.get(best) : i;
		},
		step: (i, d) => i < 0 ? (d > 0 ? 0 : 13) : PICK[i].lang != null ? (i + d + 14) % 14 : 14 + (i - 14 + d + PICK.length - 14) % (PICK.length - 14)
	});
	const up = () => { if (!stage.classList.contains("side") && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }); };        // on a phone, back to the loom
	for (const el of [read, $("pull")]) el.addEventListener("click", e => { const q = e.target.dataset && e.target.dataset.q; if (q) { sel.pin(at0.get(byQ[q])); up(); } });
	$("back").addEventListener("click", () => { sel.pin(-1); find.value = ""; });
	play.addEventListener("click", () => playing ? stop() : run());

	// find any title by name
	const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase(), NAMES = T.filter(t => t.n).map(t => [fold(t.n), t]);
	let H5 = [];
	function look() { const q = fold(find.value.trim()); H5 = q.length < 2 ? [] : NAMES.filter(([n]) => n.includes(q)).sort((a, b) => b[0].startsWith(q) - a[0].startsWith(q) || b[1].w - a[1].w).slice(0, 5).map(a => a[1]); hits.innerHTML = q.length < 2 ? "" : H5.length ? H5.map((t, i) => `<button type="button" role="option" data-i="${i}">${t.n} <span>${t.w === 1 ? nice(t.l[0]) : t.w + " lists"}</span></button>`).join("") : "<p>On none of the 14 lists, or listed under another name</p>"; hits.hidden = q.length < 2; }
	const take = t => { find.value = ""; hits.hidden = true; find.blur(); sel.pin(at0.get(t)); up(); };
	find.addEventListener("input", look); find.addEventListener("focus", look);
	find.addEventListener("keydown", e => { if (e.key === "Enter" && H5[0]) { e.preventDefault(); take(H5[0]); } if (e.key === "Escape") { find.value = ""; look(); } });
	hits.addEventListener("click", e => { const b = e.target.closest("button"); if (b) take(H5[+b.dataset.i]); });
	document.addEventListener("pointerdown", e => { if (!e.target.closest("#seek")) hits.hidden = true; });

	// ---------- the shared image ----------
	const SAY = "From January to November 2026, only The Odyssey was among Wikipedia’s most read in all 14 languages we counted. Four in five films and series made just one list";
	const sayFor = i => { if (i == null) return SAY; const s = PICK[i]; if (s.lang != null) return `${LN[s.lang].alone} of the ${LN[s.lang].all} films and series on the ${LN[s.lang].name} list were on none of the other 13, January to November 2026`; if (s === RED) return SAY; const n = s.n || "This title"; return s.w === 1 ? `${n} was among Wikipedia’s most read in ${nice(s.l[0])}, and in none of the other 13 languages we counted, January to November 2026` : `${n} was among Wikipedia’s most read in ${s.w} of the 14 languages we counted, January to November 2026`; };
	function keyRow(c, x, y, f, w) { const p = P(); let X = x; c.textAlign = "left"; for (const [col, s] of [[C.red, "The Odyssey"], [p.us, "Made in the US"], [p.kr, "South Korea"], [p.tr, "Türkiye"], [p.other, "Elsewhere"]]) { c.font = `500 ${f}px ${C.sans}`; const tw = c.measureText(s).width + f * 1.4; if (X > x && X + tw > x + w) { X = x; y += f * 1.4; } c.fillStyle = col; c.fillRect(X, y - f * .72, f, f * .72); c.fillStyle = C.ink; c.fillText(s, X + f * 1.35, y); X += tw + f * 1.1; } return y; }
	function drawExport(c, x, y, w, h, s) {
		const wide = w > h * 1.2, tw = wide ? w * .36 : w, i = pick; let f = (wide ? 52 : 45) * s; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; c.font = `500 ${f}px ${C.sans}`;
		const L = CD.balance(c, sayFor(i), tw); L.forEach((l, k) => c.fillText(l, x, y + f * .8 + k * f * 1.1)); let ty = y + L.length * f * 1.1 + 34 * s;
		c.font = `400 ${24 * s}px ${C.sans}`; c.fillStyle = C.ink2; const n = CD.balance(c, "One thread is one title among the 400 most read pages of a month, woven across the languages it was on. Sources: Wikimedia, Wikidata", tw); n.forEach((l, k) => c.fillText(l, x, ty + k * 31 * s)); ty += n.length * 31 * s + 12 * s;
		ty = keyRow(c, x, ty, 24 * s, tw) + 22 * s;
		loom(c, wide ? place(x + tw + 46 * s, y, w - tw - 50 * s, h, { fs: 21 * s, pitch: 4.4 * s }) : place(x + 4 * s, ty, w - 8 * s, y + h - ty, { fs: 25 * s, pitch: 4.8 * s }), 12, i);
	}
	CD.exporter = { draw: drawExport, readout() { if (pick == null) return ["1 of 1,761", "films and series was on all 14 lists, January to November 2026: The Odyssey"]; const s = PICK[pick]; return [s.lang != null ? LN[s.lang].name : s.n || "One title", sayFor(pick)]; } };

	new ResizeObserver(draw).observe(stage); new ResizeObserver(draw).observe(document.querySelector(".cd-text")); new ResizeObserver(draw).observe(panel);
	addEventListener("cd-theme", draw); stage.addEventListener("cd:chart", draw);
	Promise.all([`400 16px ${C.sans}`, `500 16px ${C.sans}`, `600 16px ${C.sans}`, `700 16px ${C.sans}`].map(f => document.fonts.load(f))).then(() => { if (from >= 0) { pick = from; stop(); } else if (still) stop(); else run(); say(); });
	window.LOOM = { get at() { return { ry: g.ry + g.rth / 2, name: [g.x(12), g.ry - g.fs * 2.2], wy: g.wy + 20, x: [...Array(14)].map((_, i) => g.x(i)) }; } };         // where things are, for the checks
})();
