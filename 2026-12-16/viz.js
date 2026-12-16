// 2026-12-16 (v4) — five walls that tell time: one tower per year of the drones and missiles Russia launched at Ukraine,
// as Ukraine's Air Force national reports counted them (28 Sep 2022 to the night of 12–13 Dec 2026). Every tower has the
// same width and its bricks are laid row by row from the bottom, day after day, ROWL launches to a row, so a tower's
// height is its year's total and each day is a course. Months alternate two greys and 2026's are named down its outside
// edge; missiles are ochre specks. One ink line runs from the top of 2025's tower across 2026, labelled where 2026 passes
// it on 14 October; everything 2026 laid above it is red. A thin grey staircase marks where each year stood by 14 Oct.
// Opening: one calendar clock, shown large, runs 1 Jan → 13 Dec and every tower grows on the same date; it holds as
// 2026 reaches 2025's top. Tap a course for its day (?d=…).
(function () {
	const C = CD.colors, D = window.DAY_DATA;
	const S = D.days, N = S.length, YEARS = [2022, 2023, 2024, 2025, 2026];
	const DAY = 864e5, T0 = Date.parse(D.first + "T00:00:00Z");
	const iso = i => new Date(T0 + i * DAY).toISOString().slice(0, 10);
	const num = n => n.toLocaleString("en-US");
	const Y = D.years, LINE = Y[2025].all, OVER = Y[2026].all - LINE, CROSS = D.cross.index, LEFT = D.cross.daysLeft;
	const OCT14 = YEARS.map(y => D.by14Oct[y]);
	const ROWL = 400;                                         // launches in one row of bricks
	const total = i => S[i][0] + S[i][1] + S[i][2];
	const yearOf = i => new Date(T0 + i * DAY).getUTCFullYear();
	const monthOf = i => new Date(T0 + i * DAY).getUTCMonth();
	const doyOf = i => { const t = T0 + i * DAY, y = new Date(t).getUTCFullYear(); return Math.round((t - Date.UTC(y, 0, 1)) / DAY); };
	const pretty = i => new Date(T0 + i * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
	const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
	const SENTENCE = document.querySelector(".cd-title").textContent.trim();
	const SMALL = "Source: Ukraine’s Air Force via Petro Ivaniuk (Kaggle), to 13 Dec.";
	// each year's days in order, with the running total at the end of each day
	const YD = YEARS.map(yr => { const idx = [], cum = []; let c = 0; for (let i = 0; i < N; i++) if (yearOf(i) === yr) { c += total(i); idx.push(i); cum.push(c); } return { idx, cum }; });
	const ROWS = Y[2026].all / ROWL;
	// 2026's months as spans of its tower, in launches
	const M26 = MON.map((_, m) => { const { idx, cum } = YD[4]; let a = null, z = null; idx.forEach((i, j) => { if (monthOf(i) === m) { if (a === null) a = cum[j] - total(i); z = cum[j]; } }); return a === null ? null : [a, z]; });
	const PEAK = (() => { let b = 0; for (let i = 1; i < N; i++) if (total(i) > total(b)) b = i; return b; })();

	// the day's own colours, each with a day and a night value
	const night = () => document.documentElement.dataset.theme === "dark";
	const pal = () => night()
		? { g: ["#8B8880", "#6A6761"], ochre: "#E3A94B" }
		: { g: ["#9C9890", "#C4C0B8"], ochre: "#C27C12" };

	// a reading is one big number and one plain sentence
	function reading(i) {
		const t = total(i), m = S[i][1] + S[i][2];
		if (i === PEAK) return [num(t), `launched on ${pretty(i)}, the most in a single day.`];
		if (!t) return ["None", `reported on ${pretty(i)}.`];
		if (!m) return [num(t), `launched on ${pretty(i)}, all of them drones.`];
		if (!S[i][0]) return [num(t), `launched on ${pretty(i)}, all of them missiles.`];
		return [num(t), `launched on ${pretty(i)}, ${m} of them ${m === 1 ? "a missile" : "missiles"}.`];
	}
	let sel = -1;
	const readout = () => sel < 0 ? [SENTENCE] : reading(sel);

	// the clock of the opening: 1 Jan → 13 Dec, with a hold where 2026 reaches 2025's top
	const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let grow = reduced ? 1 : 0;
	const RUN = 6000, HOLD = 1000, END_DOY = doyOf(N - 1) + 1, CROSS_DOY = doyOf(CROSS) + 1;
	const clockDoy = ms => {
		const tc = RUN * CROSS_DOY / END_DOY;
		if (ms < tc) return ms / RUN * END_DOY;
		if (ms < tc + HOLD) return CROSS_DOY;
		return Math.min(END_DOY, CROSS_DOY + (ms - tc - HOLD) / RUN * END_DOY);
	};
	let doyNow = grow >= 1 ? 400 : 0;
	const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
	function wrap1(ctx, text, w) {
		const out = [];
		for (const word of text.split(" ")) {
			const t = out.length ? out[out.length - 1] + " " + word : word;
			if (out.length && ctx.measureText(t).width <= w) out[out.length - 1] = t; else out.push(word);
		}
		return out;
	}
	// the same, narrowed until the last line holds at least two words
	function wrap(ctx, text, w) {
		let out = wrap1(ctx, text, w);
		for (let k = 1; k < 12 && out.length > 1 && !out[out.length - 1].includes(" "); k++) {
			const t = wrap1(ctx, text, w * (1 - k * 0.04));
			if (t.length > out.length) break;
			out = t;
		}
		return out;
	}
	function halo(ctx, str, x, y, s) {
		ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 4 * s; ctx.lineJoin = "round"; ctx.strokeText(str, x, y); ctx.restore();
		ctx.fillText(str, x, y);
	}

	// bricks from launch c0 to c1 in a tower whose left is tx, width tw, bottom b, row height rh
	function lay(ctx, c0, c1, tx, tw, b, rh) {
		if (c1 <= c0) return;
		const r0 = Math.floor(c0 / ROWL), r1 = Math.floor(c1 / ROWL), f0 = c0 / ROWL - r0, f1 = c1 / ROWL - r1;
		const row = (r, a, z) => ctx.fillRect(tx + a * tw, b - (r + 1) * rh, (z - a) * tw, rh);
		if (r0 === r1) { row(r0, f0, f1); return; }
		row(r0, f0, 1);
		if (r1 > r0 + 1) ctx.fillRect(tx, b - r1 * rh, tw, (r1 - r0 - 1) * rh);
		if (f1 > 0) row(r1, 0, f1);
	}
	const reached = k => { const { idx, cum } = YD[k]; let c = 0; for (let j = 0; j < idx.length && doyOf(idx[j]) < doyNow; j++) c = cum[j]; return c; };
	const clockLabel = () => new Date(Date.UTC(2026, 0, 1) + Math.max(0, Math.min(END_DOY, Math.ceil(doyNow)) - 1) * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

	// the five towers in the box (X, Y0, W, H); labels sit above each tower, 2026's months in a margin at the right
	function walls(ctx, X, Y0, W, H, s, big, exp) {
		const P = pal(), MW = exp ? 0 : 34 * s, WT = W - MW;
		const gap = Math.max(9 * s, Math.min(28 * s, WT * 0.03)), tw = (WT - 4 * gap) / 5;
		const LAB = (big ? 56 : 48) * s, rh = (H - LAB) / ROWS, b = Y0 + H;
		const tx = k => X + k * (tw + gap), yAt = c => b - c / ROWL * rh;
		const at = { X, Y0, W, H, tw, gap, rh, b, tx };
		// while the clock runs, 2025's final height as a faint dashed line: the mark 2026 is climbing to
		if (grow < 1) {
			ctx.strokeStyle = C.ink3; ctx.lineWidth = Math.max(1, s); ctx.setLineDash([2 * s, 3 * s]);
			// only 2025's, across 2025 and 2026, until 2026 reaches it (then the ink line takes over)
			if (doyNow < CROSS_DOY) {
				const t = Math.round(yAt(LINE)) + 0.5;
				ctx.beginPath(); ctx.moveTo(tx(3), t); ctx.lineTo(tx(4) + tw, t); ctx.stroke();
			}
			ctx.setLineDash([]);
		}
		// the bricks, day by day up to the clock
		YEARS.forEach((yr, k) => {
			const { idx, cum } = YD[k];
			for (let j = 0; j < idx.length; j++) {
				const i = idx[j];
				if (doyOf(i) >= doyNow) break;
				const c1 = cum[j], c0 = c1 - total(i), cm = c0 + S[i][1] + S[i][2];
				const dim = sel >= 0 && sel !== i ? 0.45 : 1;
				// missiles first, then the day's drones; in 2026 everything above 2025's total is red, never dimmed
				const put = (a, z, col) => {
					if (yr === 2026 && z > LINE) {
						if (a < LINE) { ctx.globalAlpha = dim; ctx.fillStyle = col; lay(ctx, a, LINE, tx(k), tw, b, rh); a = LINE; }
						ctx.globalAlpha = 1; ctx.fillStyle = C.red; lay(ctx, a, z, tx(k), tw, b, rh); return;
					}
					ctx.globalAlpha = dim; ctx.fillStyle = col; lay(ctx, a, z, tx(k), tw, b, rh);
				};
				put(c0, cm, P.ochre);
				put(cm, c1, P.g[monthOf(i) % 2]);
			}
		});
		ctx.globalAlpha = 1;
		// the picked day: its course in ink and a tick each side of the tower
		if (sel >= 0) {
			const k = yearOf(sel) - 2022, j = YD[k].idx.indexOf(sel), c1 = YD[k].cum[j], c0 = c1 - total(sel);
			const ya = yAt(c0), yz = Math.min(yAt(c1), ya - Math.max(2 * s, rh));
			ctx.fillStyle = C.ink; ctx.fillRect(tx(k), yz, tw, ya - yz);
			const yy = (ya + yz) / 2;
			ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, 1.5 * s);
			ctx.beginPath(); ctx.moveTo(tx(k) - 8 * s, yy); ctx.lineTo(tx(k) - 2 * s, yy); ctx.moveTo(tx(k) + tw + 2 * s, yy); ctx.lineTo(tx(k) + tw + 8 * s, yy); ctx.stroke();
		}
		// 2026's months, down its outside edge, as the tower reaches them (not in shared images: too small in a feed)
		const c26 = reached(4);
		if (!exp) {
			const fz = 11.5 * s, mx = tx(4) + tw + 6 * s;
			ctx.font = `400 ${fz}px ${C.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
			let lastY = Infinity;
			M26.forEach((sp, m) => {
				if (!sp || c26 <= sp[0]) return;
				const z = Math.min(sp[1], c26), y0 = yAt(sp[0]), y1 = yAt(z);
				ctx.strokeStyle = C.rule; ctx.lineWidth = Math.max(1, s);
				ctx.beginPath(); ctx.moveTo(tx(4) + tw + 1 * s, Math.round(y0) + 0.5); ctx.lineTo(tx(4) + tw + 4 * s, Math.round(y0) + 0.5); ctx.stroke();
				const ym = (y0 + yAt(sp[1])) / 2;
				if (z < sp[1] || lastY - ym < fz * 1.15) return;
				ctx.fillStyle = C.ink2; ctx.fillText(MON[m], mx, ym); lastY = ym;
			});
		}
		// the line: where each year stood by 14 October, stepping up from tower to tower
		if (doyNow >= CROSS_DOY && grow < 1) {
			ctx.strokeStyle = C.ink3; ctx.lineWidth = Math.max(1, s); ctx.lineJoin = "miter";
			ctx.beginPath();
			OCT14.slice(0, 4).forEach((c, k) => {
				const y = Math.round(yAt(c)) + 0.5, x0 = k ? tx(k) - gap / 2 : tx(0), x1 = k < 3 ? tx(k) + tw + gap / 2 : tx(k) + tw;
				if (k) ctx.lineTo(x0, y); else ctx.moveTo(x0, y);
				ctx.lineTo(x1, y);
			});
			ctx.stroke();
			// a small grey label, in the air left of where it climbs onto 2025
			if (!exp) {
				ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink3; ctx.textAlign = "right"; ctx.textBaseline = "bottom";
				halo(ctx, "EACH YEAR BY 14 OCT", tx(3) - gap / 2 - 5 * s, yAt(OCT14[3]) - 4 * s, s);
			}
		}
		// the finding: 2025's total as one ink line from 2025's top across 2026, labelled where 2026 passes it
		if (doyNow >= CROSS_DOY || grow >= 1) {
			const y = Math.round(yAt(LINE)) + 0.5, fz = (big ? 16 : 13.5) * s * TS;
			ctx.font = `600 ${fz}px ${C.sans}`;
			const lab = "All of 2025", lw = ctx.measureText(lab).width, lx = tx(3) - gap / 2 - 6 * s;
			const fits = lx - lw >= X;
			ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1.5, 2 * s);
			ctx.beginPath(); ctx.moveTo(fits ? lx - lw : tx(3), y); ctx.lineTo(tx(4) + tw, y); ctx.stroke();
			ctx.fillStyle = C.ink; ctx.textBaseline = "bottom"; ctx.textAlign = "left";
			if (fits) halo(ctx, lab, lx - lw, y - 5 * s, s);
			else { ctx.textAlign = "right"; halo(ctx, lab, tx(3) - 6 * s, y - 5 * s, s); }
		}
		// what 2026 holds above 2025's total, written on the red
		if (c26 > LINE) {
			const redH = (c26 - LINE) / ROWL * rh, room = tw - 10 * s, str = `+${num(c26 - LINE)}`;
			let fz = (big ? 22 : 17) * s * TS;
			ctx.font = `600 ${fz}px ${C.sans}`; fz = Math.min(fz, fz * room / ctx.measureText(str).width);
			ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillStyle = C.paper;
			if (redH > fz * 1.6 && fz >= 13 * s) { ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillText(str, tx(4) + 5 * s, yAt(c26) + 6 * s); }
		}
		// each year's name and total over its tower, counting up with the clock
		YEARS.forEach((yr, k) => {
			const c = reached(k), top = yAt(c), last = yr === 2026;
			const fv = Math.min((last ? (big ? 26 : 19) : (big ? 18 : 15)) * s * TS, tw / 3.6), fy = 11.5 * s * TS;
			ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.font = `600 ${fv}px ${C.sans}`; ctx.fillStyle = C.ink;
			halo(ctx, num(c), tx(k), top - 10 * s, s);
			ctx.font = `400 ${fy}px ${C.mono}`; ctx.fillStyle = last ? C.ink : C.ink2;
			if (yr === 2022 && ctx.measureText("2022, FROM 28 SEP").width > tw + gap * 0.6) {
				// a narrow tower: the year and its start stacked in lines that fit the tower
				const ls = ctx.measureText("FROM 28 SEP").width <= tw ? ["2022,", "FROM 28 SEP"] : ["2022,", "FROM", "28 SEP"];
				ls.reverse().forEach((l, n) => halo(ctx, l, tx(k), top - 14 * s - fv - n * fy * 1.25, s));
			} else halo(ctx, yr === 2022 ? "2022, FROM 28 SEP" : String(yr), tx(k), top - 14 * s - fv, s);
		});
		return at;
	}

	// the key: drones in their two month tones, missiles in ochre
	function key(ctx, X, Y0, s) {
		const P = pal(), fz = 11.5 * s * TS, sq = 10 * s * TS;
		ctx.font = `400 ${fz}px ${C.mono}`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
		let x = X;
		ctx.fillStyle = P.g[0]; ctx.fillRect(x, Y0 - sq / 2, sq / 2, sq); ctx.fillStyle = P.g[1]; ctx.fillRect(x + sq / 2, Y0 - sq / 2, sq / 2, sq);
		x += sq + 6 * s; ctx.fillStyle = C.ink2; ctx.fillText("DRONES", x, Y0); x += ctx.measureText("DRONES").width + 16 * s;
		ctx.fillStyle = P.ochre; ctx.fillRect(x, Y0 - sq / 2, sq, sq);
		x += sq + 6 * s; ctx.fillStyle = C.ink2; ctx.fillText("MISSILES", x, Y0);
		return x + ctx.measureText("MISSILES").width;
	}
	const keyWidth = (ctx, s) => { ctx.font = `400 ${11.5 * s}px ${C.mono}`; return 32 * s + 16 * s + ctx.measureText("DRONES").width + ctx.measureText("MISSILES").width; };
	let TS = 1;                                               // text scale: larger in shared images, which are seen small

	// the slot, over the short early towers: the running date while the clock runs, then the count or the picked day
	function slot(ctx, X, Y0, Wd, s, big) {
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		if (grow < 1 && sel < 0) {
			if (doyNow <= 0) return;
			const fz = (big ? 44 : 30) * s;
			ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = doyNow >= CROSS_DOY ? C.red : C.ink;
			ctx.fillText(clockLabel(), X, Y0 + fz * 0.9);
			ctx.font = `400 ${11.5 * s}px ${C.mono}`; ctx.fillStyle = C.ink2;
			ctx.fillText("EVERY YEAR TO THE SAME DATE", X, Y0 + fz * 0.9 + 20 * s);
			return;
		}
		// the overview: the finding's number in red; a picked day: its number in ink, the same size
		const [a, t] = sel < 0 ? [`${LEFT} days`, "were still left in the year."] : reading(sel);
		const fz = (big ? 44 : 30) * s * TS, lh = (big ? 22 : 19) * s * TS;
		ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = sel < 0 ? C.red : C.ink; ctx.fillText(a, X, Y0 + fz * 0.9);
		ctx.font = `400 ${(big ? 17 : 14.5) * s * TS}px ${C.sans}`; ctx.fillStyle = C.ink;
		wrap(ctx, t, Wd).forEach((l, k) => ctx.fillText(l, X, Y0 + fz * 0.9 + 8 * s + lh * 0.9 + k * lh));
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		if (!page) {
			// a shared image, seen small in a feed: the title, the key and the walls in larger type, one source line
			TS = 1.35;
			const wide = w > h * 1.3, tw = wide ? w * 0.38 : w;
			const fs = Math.max(22 * s, Math.min(40 * s, w / (wide ? 27 : 20)));
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = C.ink;
			const lines = wrap(ctx, SENTENCE, tw);
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.9 + i * fs * 1.16));
			const ky = y + lines.length * fs * 1.16 + 20 * s, smH = 22 * s;
			key(ctx, x, ky, s);
			if (wide) {
				walls(ctx, x + w * 0.43, y, w * 0.57, h, s, true, true);
				slot(ctx, x, ky + 44 * s, tw, s, true);
			} else walls(ctx, x, ky + 26 * s, w, y + h - smH - 26 * s - ky - 22 * s, s, true, true);
			ctx.font = `400 ${11.5 * s * TS}px ${C.sans}`; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
			ctx.fillText(SMALL, x, y + h - 2 * s);
			TS = 1;
			return null;
		}
		const head = page.head, gut = Math.max(16 * s, page.gut);
		let G;
		if (head && w >= 1000 * s) {
			// wide: the walls run from the left margin; the title, the reading and the key sit in the free top left,
			// above the short early towers
			const bx = head.x, bw = x + w - gut - bx;
			G = walls(ctx, bx, y + 16 * s, bw, h - 28 * s, s, true);
			slot(ctx, head.x, head.y + head.h + 26 * s, head.w, s, true);
			key(ctx, head.x, head.y + head.h + 26 * s + 150 * s, s);
		} else {
			// phone and tablet: the walls fill the width; the slot sits over the short early towers
			const bx = x + gut, bw = w - 2 * gut, ky = y + 12 * s;
			key(ctx, bx + Math.max(0, bw - keyWidth(ctx, s)), ky, s);
			G = walls(ctx, bx, ky + 16 * s, bw, y + h - 8 * s - ky - 16 * s, s, false);
			slot(ctx, bx, ky + 16 * s, 3 * G.tw + 2 * G.gap - 6 * s, s, false);
		}
		return G;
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
	const schedule = () => { if (!raf) raf = requestAnimationFrame(paint); };
	new ResizeObserver(schedule).observe(stage); new ResizeObserver(schedule).observe(textEl);
	Promise.all([`600 17px ${C.sans}`, `500 13px ${C.sans}`, `400 15px ${C.sans}`, `400 12px ${C.mono}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// ?d=2026-05-13 is a day; nothing is the overview
	const q = CD.state.get("d");
	sel = q && /^\d{4}-\d\d-\d\d$/.test(q) ? Math.round((Date.parse(q + "T00:00:00Z") - T0) / DAY) : -1;
	if (!(sel >= 0 && sel < N)) sel = -1;
	const finish = () => { grow = 1; doyNow = 400; };
	const pick = CD.selection({ initial: sel, key: "d", encode: iso, onChange: i => { sel = i; if (i >= 0) finish(); schedule(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!G0) return -1;
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, G = G0;
			// the month margin right of 2026 belongs to 2026
			const k = Math.min(4, Math.floor((mx - G.X + G.gap / 2) / (G.tw + G.gap)));
			if (k < 0 || mx > G.X + G.W) return -1;
			const tx = G.tx(k), rr = (G.b - my) / G.rh;
			if (rr < 0 || (k < 4 && mx > tx + G.tw + G.gap / 2)) return -1;
			const c = (Math.floor(rr) + Math.min(1, Math.max(0, (mx - tx) / G.tw))) * ROWL;
			const { idx, cum } = YD[k];
			// a finger is wide: just past the top of a tower still finds that year's last day
			if (c > cum[cum.length - 1] + 3 * ROWL) return -1;
			let j = cum.findIndex(v => v > c); if (j < 0) j = idx.length - 1;
			const i = idx[j];
			return e.type === "pointerdown" && i === pick.pinned ? -1 : i;
		},
		step: (from, dir) => from < 0 ? (dir > 0 ? CROSS : N - 1) : Math.min(N - 1, Math.max(0, from + dir))
	});
	if (sel >= 0) finish();
	if (grow < 1) {
		const t0 = performance.now() + 300;
		const step = t => {
			if (sel >= 0) finish();
			else { doyNow = clockDoy(Math.max(0, t - t0)); if (doyNow >= END_DOY) finish(); }
			paint(); if (grow < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}
	CD.exporter = { readout, draw: (c, x, y, w, h, u) => { const g = grow, dn = doyNow, sv = sel; grow = 1; doyNow = 400; sel = -1; draw(c, x, y, w, h, u * 1.5, true, null); grow = g; doyNow = dn; sel = sv; } };
})();
