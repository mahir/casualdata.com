// 2026-12-03 — where All I Want for Christmas Is You ranked on Spotify's weekly chart, each season from 2013 to 2026:
// one row per season, one column per chart week from early November (8 weeks before Christmas) to New Year, aligned on
// the week that contains 25 December. Cells darken with the week's plays (log, on the shown place's own range), the
// weeks at No. 1 carry a ring and a 1, and 2026's running week, from the daily chart, is the one red cell. A menu
// switches the world for one of 72 countries. Pointing at a cell reads its week.
(function () {
	const C = CD.colors, D = window.XMAS;
	const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
	const C0 = -8, C1 = 1, NC = C1 - C0 + 1;
	const S0 = 2013, S1 = 2026, NR = S1 - S0 + 1;
	const SENT = "No. 1 on Spotify in the world every day since 28 November 2026, and No. 1 for at least a week in six of the last eight Decembers.";
	const SUB = "WHERE THE SONG RANKED ON SPOTIFY’S WEEKLY WORLD CHART, EACH WEEK FROM NOVEMBER TO NEW YEAR, 2013–2026 · SPOTIFY CHARTS, VIA KWORB.NET";
	const iso = s => new Date(s + "T12:00:00Z");
	const dayMon = d => d.getUTCDate() + " " + MON[d.getUTCMonth()];
	const longDay = d => d.getUTCDate() + " " + MONTHS[d.getUTCMonth()];
	const plays = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.0+$/, "") + " million" : n >= 1e3 ? Math.round(n / 1e3) + ",000" : String(n);

	// the place shown; ?c=US (anything unknown is the world)
	let place = D.countries.includes(CD.state.get("c")) ? CD.state.get("c") : "GLOBAL";
	let cells = [], partial = null, lo = 1, hi = 2, peakI = -1;
	function build() {
		const W = D.weekly[place];
		cells = [];
		D.weeks.forEach((w, k) => {
			if (!W[k] || w[2] < C0 || w[2] > C1 || w[1] < S0) return;
			cells.push({ end: w[0], season: w[1], col: w[2], rank: W[k][0], plays: W[k][1] });
		});
		cells.sort((a, b) => a.end < b.end ? -1 : 1);
		const ps = cells.map(c => c.plays);
		lo = Math.log(Math.min(...ps)); hi = Math.log(Math.max(...ps)); if (hi - lo < 0.5) lo = hi - 0.5;
		peakI = ps.indexOf(Math.max(...ps));
		// 2026's running chart week, 27 Nov – 3 Dec, from the daily chart so far. The run of No. 1 days is counted
		// over the whole daily table (1 Nov on); if it reaches the table's first day, no start is claimed.
		const dl = D.daily[place], first = D.days.indexOf("2026-11-27");
		const inWeek = D.days.map((d, k) => k).filter(k => k >= first && dl[k]);
		if (inWeek.length) {
			const li = inWeek[inWeek.length - 1], last = dl[li];
			let k = li; while (k >= 0 && dl[k] && dl[k][0] === 1) k--;
			const run = li - k;
			partial = { end: D.partial.end, season: 2026, col: D.partial.col, rank: last[0], day: D.days[li], run,
				since: run ? D.days[k + 1] : null, fromStart: k < 0, partial: true, top: run >= 1 };
			cells.push(partial);
		} else partial = null;
	}
	build();

	let sel = -1;
	// the opening motion (NEXT.md, "Opening motion"): the seasons fill in from 2013, each row's weeks left to right,
	// over the first four fifths of grow; then the rings, the labels and the red week.
	let grow = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0;
	const faded = () => Math.min(1, Math.max(0, (grow - 0.8) / 0.2));

	const weekText = c => {
		const e = iso(c.end), s = new Date(e - 6 * 864e5);
		return s.getUTCMonth() === e.getUTCMonth() ? `${s.getUTCDate()}–${dayMon(e)}` : `${dayMon(s)} – ${dayMon(e)}`;
	};
	const THE = new Set(["US", "GB", "NL", "PH", "AE", "DO"]);
	const where = () => place === "GLOBAL" ? "in the world" : "in " + (THE.has(place) ? "the " : "") + D.names[place];
	function sentence(c) {
		if (c.partial) {
			if (c.top && c.fromStart) return `Every day from ${longDay(iso(D.days[0]))} to ${longDay(iso(c.day))} 2026 ${where()}, on the daily chart`;
			if (c.top && c.run >= 2) return `Every day since ${longDay(iso(c.since))} 2026 ${where()}, as of ${longDay(iso(c.day))}`;
			return `On ${longDay(iso(c.day))} 2026 ${where()}, on the daily chart`;
		}
		const y = iso(c.end).getUTCFullYear();
		return `${plays(c.plays)} plays ${where()} in the week of ${weekText(c)} ${y}`;
	}
	function readout() {
		if (sel < 0) return [place === "GLOBAL" ? SENT : `${D.names[place]}: where the song ranked each week before and after Christmas, 2013 to 2026`];
		const c = cells[sel];
		return [`No. ${c.rank}: ${sentence(c)}`];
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
		let a = w * 0.4, b = w;
		for (let i = 0; i < 12; i++) { const m = (a + b) / 2; wrap(ctx, text, m).length > n ? a = m : b = m; }
		return wrap(ctx, text, b);
	}

	function hex(c) { c = c.replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); return [0, 2, 4].map(k => parseInt(c.slice(k, k + 2), 16)); }
	function mixRGB(a, b, t) { const A = hex(a), B = hex(b); return A.map((v, k) => Math.round(v + (B[k] - v) * t)); }
	// light to dark with the plays; t in 0..1
	const shadeRGB = t => mixRGB(C.rule, C.ink, 0.08 + 0.92 * t);
	const rgb = a => `rgb(${a.join(",")})`;
	const lum = a => (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255;
	const tOf = c => Math.min(1, Math.max(0, (Math.log(c.plays) - lo) / (hi - lo)));

	// Layout. On the page the grid fills the stage; on wide screens it sits to the right of the title block, and
	// the room under the block holds the key. A shared image writes the sentence above the grid.
	function layout(x, y, w, h, s, page) {
		const head = page ? page.head : null;
		const yearW = 44 * s, topRoom = 30 * s, rightRoom = (w > 700 * s ? 170 : 8) * s;
		let gx = x + yearW, gy = y + topRoom + (page && !head ? 6 * s : 0);
		if (head) gx = Math.max(gx, head.x + head.w + 28 * s + yearW);
		const gw = x + w - rightRoom - gx, gh = y + h - 12 * s - gy;
		const cw = gw / NC, ch = Math.min(gh / NR, cw * 1.05);
		const gh2 = ch * NR;
		gy += Math.max(0, (gh - gh2) / 2) * (head ? 0 : 0.5);
		const pad = Math.max(1.5 * s, Math.min(cw, ch) * 0.07);
		return { head, gx, gy, cw, ch, pad, rightRoom, X: col => gx + (col - C0) * cw, Y: season => gy + (season - S0) * ch };
	}

	function draw(ctx, x, y, w, h, s, exporting, page) {
		const px1 = Math.max(1, s);
		const mono = `400 ${11.5 * s}px ${C.mono}`, monoB = `700 ${11.5 * s}px ${C.mono}`;
		ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.lineCap = "round";
		let top = y;
		if (!page) {
			const fs = Math.min(32 * s, w / 21);
			ctx.font = `600 ${fs}px ${C.sans}`;
			const lines = balance(ctx, SENT, Math.min(w, 820 * s));
			ctx.fillStyle = C.ink;
			lines.forEach((l, i) => ctx.fillText(l, x, y + fs * 0.86 + i * fs * 1.14));
			const sentH = lines.length * fs * 1.14;
			ctx.font = mono; ctx.fillStyle = C.ink2;
			const sub = balance(ctx, SUB, w);
			sub.forEach((l, i) => ctx.fillText(l, x, y + sentH + 8 * s + 11 * s + i * 16 * s));
			top = y + sentH + 8 * s + sub.length * 16 * s + 16 * s;
		}
		const L = layout(x, top, w, y + h - top, s, page);
		const { X, Y, cw, ch, pad } = L;
		const la = faded();
		const small = cw < 40 * s;

		// ---- the column heads: the Christmas week, with a hairline down through the grid
		ctx.font = mono; ctx.fillStyle = C.ink2;
		const xc = X(0) + cw / 2;
		ctx.textAlign = "center";
		ctx.font = monoB; ctx.fillStyle = C.ink;
		ctx.fillText(small ? "XMAS" : "CHRISTMAS WEEK", xc, L.gy - 12 * s);
		ctx.font = mono; ctx.fillStyle = C.ink2;
		if (!small) {
			ctx.fillText("4 WEEKS BEFORE", X(-4) + cw / 2, L.gy - 12 * s);
			ctx.fillText("8 WEEKS BEFORE", X(-8) + cw / 2, L.gy - 12 * s);
		} else {
			ctx.fillText("−4", X(-4) + cw / 2, L.gy - 12 * s);
			ctx.fillText("−8 WKS", X(-8) + cw / 2 + 6 * s, L.gy - 12 * s);
		}

		// ---- the year of each row
		ctx.textAlign = "right"; ctx.textBaseline = "middle";
		for (let se = S0; se <= S1; se++) {
			ctx.font = se === 2026 ? monoB : mono; ctx.fillStyle = se === 2026 ? C.ink : C.ink2;
			ctx.fillText(String(se), L.gx - 8 * s, Y(se) + ch / 2);
		}
		ctx.textBaseline = "alphabetic";

		// ---- the empty weeks: a faint outline (not 2026's weeks still to come)
		ctx.strokeStyle = C.rule; ctx.lineWidth = px1;
		const has = new Set(cells.map(c => c.season + ":" + c.col));
		for (let se = S0; se <= S1; se++) for (let col = C0; col <= C1; col++) {
			if (has.has(se + ":" + col)) continue;
			if (se === 2026 && col >= D.partial.col) continue;
			ctx.strokeRect(Math.round(X(col) + pad) + 0.5, Math.round(Y(se) + pad) + 0.5, Math.round(cw - 2 * pad) - 1, Math.round(ch - 2 * pad) - 1);
		}

		// ---- the weeks on the chart, filling in by season and week
		const T = c => ((c.season - S0) + (c.col - C0) / NC) / NR;
		const geo = [];
		cells.forEach((c, i) => {
			const cx = X(c.col) + pad, cy = Y(c.season) + pad, w2 = cw - 2 * pad, h2 = ch - 2 * pad;
			geo[i] = { x: cx, y: cy, w: w2, h: h2 };
			if (c.partial) return;
			const t0 = T(c) * 0.72, k = Math.min(1, Math.max(0, (grow - t0) / 0.08));
			if (k <= 0) return;
			const col = shadeRGB(tOf(c));
			ctx.globalAlpha = k;
			ctx.fillStyle = rgb(col); ctx.fillRect(cx, cy, w2, h2);
			ctx.globalAlpha = 1;
		});
		// ---- the No. 1 weeks: a ring and a 1
		if (la > 0) {
			ctx.globalAlpha = la;
			cells.forEach((c, i) => {
				if (c.partial || c.rank !== 1) return;
				const g = geo[i], col = shadeRGB(tOf(c)), fg = lum(col) < 0.5 === lum(hex(C.paper)) > 0.5 ? C.paper : C.ink;
				const r = Math.min(g.w, g.h) * 0.32;
				ctx.strokeStyle = fg; ctx.lineWidth = Math.max(1.2 * s, r * 0.12);
				ctx.beginPath(); ctx.arc(g.x + g.w / 2, g.y + g.h / 2, r, 0, 7); ctx.stroke();
				ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
				ctx.font = `700 ${Math.max(11.5 * s, r * 1.05)}px ${C.sans}`;
				ctx.fillText("1", g.x + g.w / 2, g.y + g.h / 2 + r * 0.06);
				ctx.textBaseline = "alphabetic";
			});
			ctx.globalAlpha = 1;
		}

		// ---- 2026's running week: red if No. 1 there
		const kR = Math.min(1, Math.max(0, (grow - 0.76) / 0.12));
		let redLabel = null;
		if (partial && kR > 0) {
			const i = cells.indexOf(partial), g = geo[i];
			ctx.globalAlpha = kR;
			if (partial.top) {
				ctx.fillStyle = C.red; ctx.fillRect(g.x, g.y, g.w, g.h);
				const r = Math.min(g.w, g.h) * 0.32;
				ctx.strokeStyle = "#fff"; ctx.lineWidth = Math.max(1.2 * s, r * 0.12);
				ctx.beginPath(); ctx.arc(g.x + g.w / 2, g.y + g.h / 2, r, 0, 7); ctx.stroke();
				ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
				ctx.font = `700 ${Math.max(11.5 * s, r * 1.05)}px ${C.sans}`; ctx.fillText("1", g.x + g.w / 2, g.y + g.h / 2 + r * 0.06);
				ctx.textBaseline = "alphabetic";
			} else {
				ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.setLineDash([3 * s, 3 * s]);
				ctx.strokeRect(g.x + 0.5, g.y + 0.5, g.w - 1, g.h - 1); ctx.setLineDash([]);
				ctx.fillStyle = C.ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
				ctx.font = `700 ${Math.max(11.5 * s, Math.min(g.w, g.h) * 0.34)}px ${C.sans}`; ctx.fillText(String(partial.rank), g.x + g.w / 2, g.y + g.h / 2);
				ctx.textBaseline = "alphabetic";
			}
			ctx.globalAlpha = 1;
			// the label, in the row's empty weeks to the right
			if (la > 0 && (sel < 0 || sel === i)) {
				const many = partial.top && partial.run >= 2;
				const t1 = many ? "No. 1 every day" : `No. ${partial.rank} on ${dayMon(iso(partial.day))}`;
				const t2 = !many ? "on the daily chart" : partial.fromStart ? `${dayMon(iso(D.days[0]))} – ${dayMon(iso(partial.day))}` : `since ${dayMon(iso(partial.since))}`;
				const lx = g.x + g.w + 10 * s, room = x + w - lx - 4 * s;
				const tight = ch < 40 * s;      // short rows (phones): keep the first line inside the row
				const big = `700 ${(exporting ? 20 : tight ? 15 : 17) * s}px ${C.sans}`;
				const b1 = tight ? g.y + g.h / 2 + 3 * s : g.y + g.h / 2 - 2 * s, b2 = tight ? b1 + 15 * s : g.y + g.h / 2 + 16 * s;
				ctx.font = big; const w1 = ctx.measureText(t1).width;
				ctx.globalAlpha = la; ctx.textAlign = "left";
				if (w1 <= room) {
					ctx.fillStyle = partial.top ? C.red : C.ink; ctx.fillText(t1, lx, b1);
					ctx.font = `500 ${(tight ? 13 : 14) * s}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(t2, lx, b2);
				} else {
					// no room beside it: under the row
					ctx.fillStyle = partial.top ? C.red : C.ink; ctx.textAlign = "right";
					ctx.fillText(t1 + " " + t2, x + w - 4 * s, g.y + g.h + 20 * s);
				}
				ctx.globalAlpha = 1;
				redLabel = true;
			}
		}

		// ---- the peak week, named quietly beside its row (in the room on the right on wide screens)
		if (la > 0 && peakI >= 0 && sel < 0 && L.rightRoom > 60 * s) {
			const c = cells[peakI], g = geo[peakI];
			ctx.globalAlpha = la;
			const t1 = plays(c.plays) + " plays", t2 = "its biggest week";
			ctx.strokeStyle = C.ink3; ctx.lineWidth = px1; ctx.font = monoB;
			{
				const lx = X(C1) + cw + 10 * s;
				ctx.beginPath(); ctx.moveTo(X(C1) + cw + 2 * s, g.y + g.h / 2); ctx.lineTo(lx - 4 * s, g.y + g.h / 2); ctx.stroke();      // from the grid's edge, so it crosses no other week
				ctx.textAlign = "left"; ctx.fillStyle = C.ink; ctx.fillText(t1.toUpperCase(), lx, g.y + g.h / 2 - 3 * s);
				ctx.font = mono; ctx.fillStyle = C.ink2; ctx.fillText(t2.toUpperCase(), lx, g.y + g.h / 2 + 13 * s);
			}
			ctx.globalAlpha = 1;
		}

		// ---- the key, under the title on wide screens (above the grid elsewhere it is left out: the dek says it)
		if (la > 0 && L.head) {
			ctx.globalAlpha = la;
			const kx = L.head.x, ky = L.head.y + L.head.h + 26 * s;
			ctx.font = mono; ctx.fillStyle = C.ink2; ctx.textAlign = "left"; ctx.textBaseline = "middle";
			ctx.fillText("FEWER PLAYS", kx, ky);
			let bx = kx + ctx.measureText("FEWER PLAYS").width + 10 * s;
			for (let k = 0; k < 6; k++) { ctx.fillStyle = rgb(shadeRGB(k / 5)); ctx.fillRect(bx + k * 18 * s, ky - 7 * s, 15 * s, 14 * s); }
			bx += 6 * 18 * s + 7 * s; ctx.fillStyle = C.ink2; ctx.fillText("MORE", bx, ky);
			// the ring
			const ry = ky + 30 * s, rr = 9 * s;
			ctx.fillStyle = rgb(shadeRGB(1)); ctx.fillRect(kx, ry - 11 * s, 22 * s, 22 * s);
			ctx.strokeStyle = C.paper; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.arc(kx + 11 * s, ry, 7 * s, 0, 7); ctx.stroke();
			ctx.fillStyle = C.paper; ctx.textAlign = "center"; ctx.font = `700 ${11.5 * s}px ${C.sans}`; ctx.fillText("1", kx + 11 * s, ry + 0.5 * s);
			ctx.textAlign = "left"; ctx.font = mono; ctx.fillStyle = C.ink2; ctx.fillText("NO. 1 THAT WEEK", kx + 22 * s + 10 * s, ry);
			ctx.textBaseline = "alphabetic"; ctx.globalAlpha = 1;
			void rr;
		}

		// ---- the reader's week: an outline, and one number and one plain sentence beside it
		if (sel >= 0) {
			const c = cells[sel], g = geo[sel];
			ctx.strokeStyle = c.partial && c.top ? C.red : C.ink; ctx.lineWidth = 2 * s;
			ctx.strokeRect(g.x - 3 * s, g.y - 3 * s, g.w + 6 * s, g.h + 6 * s);
			if (!(c.partial)) {
				const v = `No. ${c.rank}`, t = sentence(c);
				ctx.font = `700 ${18 * s}px ${C.sans}`; const vw = ctx.measureText(v).width;
				ctx.font = `500 ${14 * s}px ${C.sans}`;
				const maxW = Math.min(260 * s, w - 16 * s);
				const lines = balance(ctx, t, maxW), lw = Math.max(vw, ...lines.map(l => ctx.measureText(l).width));
				const bh = 22 * s + lines.length * 18 * s, bw = lw;
				// right of the cell, or left, or below
				let bx = g.x + g.w + 14 * s, by = g.y + g.h / 2 - bh / 2;
				if (bx + bw > x + w - 4 * s) bx = g.x - 14 * s - bw;
				if (bx < x + 4 * s || (L.head && bx < L.head.x + L.head.w && by < L.head.y + L.head.h + 70 * s)) { bx = g.x + g.w / 2 - bw / 2; by = g.y + g.h + 12 * s; if (by + bh > y + h - 4 * s) by = g.y - 12 * s - bh; }
				bx = Math.min(Math.max(bx, x + 4 * s), x + w - bw - 4 * s);
				by = Math.min(Math.max(by, y + 2 * s), y + h - bh - 2 * s);
				ctx.fillStyle = C.paper; ctx.globalAlpha = 0.95; ctx.fillRect(bx - 8 * s, by - 6 * s, bw + 16 * s, bh + 12 * s); ctx.globalAlpha = 1;
				ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.strokeRect(bx - 8 * s + 0.5, by - 6 * s + 0.5, bw + 16 * s - 1, bh + 12 * s - 1);
				ctx.textAlign = "left";
				ctx.font = `700 ${18 * s}px ${C.sans}`; ctx.fillStyle = C.ink; ctx.fillText(v, bx, by + 17 * s);
				ctx.font = `500 ${14 * s}px ${C.sans}`; ctx.fillStyle = C.ink;
				lines.forEach((l, k) => ctx.fillText(l, bx, by + 22 * s + 14 * s + k * 18 * s));
			}
		}

		// ---- on the page, the way back to the overview
		let back = null;
		if (sel >= 0 && !exporting) {
			ctx.font = mono; ctx.textAlign = "left";
			const t = "ALL WEEKS", tw = ctx.measureText(t).width, bw = tw + 18 * s, bh = 21 * s;
			const bx = x + w - bw - 8 * s, by = y + h - bh - 6 * s;
			ctx.fillStyle = C.paper; ctx.fillRect(bx, by, bw, bh);
			ctx.strokeStyle = C.ink; ctx.lineWidth = px1; ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
			ctx.fillStyle = C.ink; ctx.fillText(t, bx + 9 * s, by + 14.5 * s);
			back = { x: bx - 8, y: by - 8, w: bw + 16, h: bh + 16 };
		}
		ctx.textAlign = "left";
		void redLabel;
		return { geo, back };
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
	Promise.all([`400 12px ${C.mono}`, `700 12px ${C.mono}`, `500 14px ${C.sans}`, `600 17px ${C.sans}`, `700 18px ${C.sans}`].map(f => document.fonts.load(f))).then(schedule, schedule);
	document.fonts.ready.then(schedule);
	document.addEventListener("cd-theme", schedule);

	// the place menu: the world first, then the countries by name
	const menu = document.getElementById("place");
	D.countries.forEach(c => { const o = document.createElement("option"); o.value = c; o.textContent = D.names[c]; menu.append(o); });
	menu.value = place;

	// ?w=2024-12-26: the week (its last day); anything else opens on the overview
	const findWeek = q => cells.findIndex(c => c.end === q);
	sel = findWeek(CD.state.get("w") || "");
	const pick = CD.selection({ initial: sel, key: "w", encode: i => cells[i].end, onChange: i => { sel = i; schedule(); } });
	menu.addEventListener("change", () => {
		const keep = sel >= 0 ? cells[sel].end : null;
		place = menu.value; build();
		const k = keep ? findWeek(keep) : -1;
		pick.pin(k); sel = k; grow = 1; schedule();
		// after the pin, whose own link update would otherwise replace this one
		CD.state.set({ c: place === "GLOBAL" ? null : place, w: k >= 0 ? cells[k].end : null });
	});
	CD.bindSelection(cv, pick, {
		at: e => {
			if (!geo) return -1;
			const rc = cv.getBoundingClientRect(), mx = e.clientX - rc.left, my = e.clientY - rc.top;
			const b = geo.back;
			if (b && mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return -1;
			return geo.geo.findIndex(g => g && mx >= g.x - 2 && mx <= g.x + g.w + 2 && my >= g.y - 2 && my <= g.y + g.h + 2);
		},
		// arrows step through the weeks in time order
		step: (from, dir) => from < 0 ? (dir > 0 ? 0 : cells.length - 1) : Math.min(cells.length - 1, Math.max(0, from + dir))
	});
	if (grow < 1) {
		const t0 = performance.now() + 250;
		const step = t => { grow = sel >= 0 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1600)); paint(); if (grow < 1) requestAnimationFrame(step); };
		requestAnimationFrame(step);
	}
	// the image is always the finished picture of the world, even while the opening motion runs
	CD.exporter = {
		readout, draw: (c, x, y, w, h, u) => {
			const g = grow, sv = sel, pl = place; grow = 1;
			if (place !== "GLOBAL") { place = "GLOBAL"; build(); sel = -1; }
			draw(c, x, y, w, h, u * 1.6, true, null);
			grow = g; if (pl !== place) { place = pl; build(); } sel = sv;
		}
	};
})();
