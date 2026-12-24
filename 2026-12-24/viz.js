// 2026-12-24: the Southern Ocean from above the pole. 515 drawn whales, one for every 400 alive in 1904, round Antarctica.
// Solid = alive in the season shown, outline = missing since 1904, red = killed in that season (the one red thing).
// At rest the picture sets one season's catch (1930–31, 76 whales in a ring round the ice) beside everything alive in 2024 (10).
// Where a whale sits, and which one leaves first, is ours and not data; the living swim, the killed are still.
(function () {
	const C = CD.colors, D = window.WHALES, S = D.seasons, N = S.length, U = D.unit;
	const fmt = n => n.toLocaleString("en-US");
	const marks = n => Math.round(n / U);
	const ALL = marks(S[0][1]), PEAK = S.findIndex(r => r[0] === 1930), LAST = N - 1, NOW = marks(S[LAST][1]);
	const season = i => { const y = S[i][0]; return y === 1999 ? "1999–2000" : `${y}–${String((y + 1) % 100).padStart(2, "0")}`; };
	// estimates are said roundly: to the nearest thousand from 10,000 up, else to the nearest hundred
	const about = n => fmt(n >= 10000 ? Math.round(n / 1000) * 1000 : Math.round(n / 100) * 100);
	const SENT = "Whalers killed 30,405 Antarctic blue whales in one season, 1930–31. In\u00a02024, about 4,000 were alive.";
	const KEY = "Each whale stands for 400. Outlines are the rest of the 206,000 or so alive in 1904.";
	const REST = "About 400 were left in 1973. Their number has grown about tenfold since.";
	const MISSING = "Outlines show the whales missing since 1904.";
	const NOTES = {
		1904: "Before whaling took hold.",
		1929: "Whale oil can now be made into a tasteless margarine.",
		1930: "The deadliest season: nearly one in five of those alive.",
		1931: "Too much oil. Its price has halved, and the Norwegian fleet stays home.",
		1932: "The big catches are back.",
		1941: "War. Before it ends, most of the factory ships are sunk or converted.",
		1946: "The war is over, and the hunt is on again.",
		1964: "Killing them is banned, but illegal Soviet whaling goes on.",
		1973: "The last reported catch. The one whale drawn here is the 400 or so left.",
		2024: "Growing by about 4.5% a year, and still about 2% of the number in 1904."
	};
	const pal = () => C.dark
		? { sea: "#08222F", ice: "#D3E0E2", shelf: "#B4C8CC", live: "#E2EEEC", cut: "#08222F", ghost: "#245467", red: C.red, onIce: "#0A2230", redIce: "#CF2A14", ink: "#E2EEEC", soft: "#A9C2C8", bar: "#4B7F91" }
		: { sea: "#C3DCE0", ice: "#FFFFFF", shelf: "#E9F2F3", live: "#12303F", cut: "#C3DCE0", ghost: "#8FB9C2", red: "#E02F17", onIce: "#12303F", redIce: "#D92C15", ink: "#12303F", soft: "#33586A", bar: "#4E7D8B" };

	// ---------- the drawn whale, from above: one unit long, head at +x; b bends the tail (-1 to 1)
	const PROF = [[.5, 0], [.494, .026], [.474, .042], [.43, .052], [.36, .060], [.27, .0655], [.17, .067], [.06, .064], [-.06, .054], [-.18, .040], [-.29, .027], [-.38, .0175], [-.44, .0135]];
	function spine(b) {
		const P = [], n = 100, h = -1 / n; let x = .5, y = 0;
		for (let i = 0; i <= n + 6; i++) {
			const X = .5 + h * i, a = b * (X < .25 ? -1.15 * Math.pow((.25 - X) / .75, 1.6) : -.1 * Math.pow((X - .25) / .25, 1.5));
			P.push([x, y, a]); x += h * Math.cos(a); y += h * Math.sin(a);
		}
		const cx = P[50][0], cy = P[45][1];
		return (X, Y) => {
			const f = Math.max(0, Math.min(P.length - 1.001, (.5 - X) * n)), i = f | 0, t = f - i, A = P[i], B = P[i + 1], a = A[2] + (B[2] - A[2]) * t;
			return [A[0] + (B[0] - A[0]) * t - cx - Math.sin(a) * Y, A[1] + (B[1] - A[1]) * t - cy + Math.cos(a) * Y];
		};
	}
	function whale(b, wd = 1) {
		const P0 = spine(b), P = (x, y) => P0(x, y * wd), body = new Path2D(), fins = new Path2D(), cut = new Path2D();
		const Q = (p, a, c) => p.quadraticCurveTo(...P(...a), ...P(...c));
		const run = pts => { for (let i = 1; i < pts.length - 1; i++) body.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); body.lineTo(...pts[pts.length - 1]); };
		const R = PROF.map(([x, y]) => P(x, y)), L = PROF.map(([x, y]) => P(x, -y)).reverse();
		body.moveTo(...R[1]); run(R.slice(1));
		Q(body, [-.458, .05], [-.502, .142]); Q(body, [-.526, .135], [-.522, .07]); Q(body, [-.522, .022], [-.508, 0]);
		Q(body, [-.522, -.022], [-.522, -.07]); Q(body, [-.526, -.135], [-.502, -.142]); body.quadraticCurveTo(...P(-.458, -.05), ...L[0]);
		run(L.slice(0, -1)); body.quadraticCurveTo(...P(.506, 0), ...R[1]); body.closePath();
		for (const k of [1, -1]) {
			fins.moveTo(...P(.255, .05 * k)); Q(fins, [.235, .098 * k], [.145, .136 * k]); Q(fins, [.134, .129 * k], [.155, .102 * k]); Q(fins, [.176, .076 * k], [.188, .05 * k]); fins.closePath();
			cut.moveTo(...P(.322, .004 * k)); Q(cut, [.312, .013 * k], [.292, .012 * k]); cut.moveTo(...P(.452, .028 * k)); Q(cut, [.38, .047 * k], [.285, .054 * k]);
		}
		cut.moveTo(...P(.455, 0)); cut.lineTo(...P(.335, 0)); cut.moveTo(...P(-.2, 0)); cut.lineTo(...P(-.285, 0));
		return { body, fins, cut };
	}
	const POSES = 9, bends = Array.from({ length: POSES }, (_, i) => -.7 + 1.4 * i / (POSES - 1)), pose = bends.map(b => whale(b)), sturdy = bends.map(b => whale(b, 1.24));
	// small pictures of the whale, drawn once for each colour, size and pose
	const sprites = new Map();
	function sprite(kind, col, cut, L, px, i) {
		const k = [kind, col, cut, L.toFixed(2), px.toFixed(3), i].join(); let c = sprites.get(k); if (c) return c;
		if (sprites.size > 400) sprites.clear();
		const n = Math.ceil(L * 1.2 * px), g = (c = document.createElement("canvas")).getContext("2d"), fine = L * px > 60, w = (fine ? pose : sturdy)[i]; c.width = n; c.height = n;
		g.translate(n / 2, n / 2); g.scale(L * px, L * px); g.lineCap = g.lineJoin = "round";
		if (kind === "line") { g.strokeStyle = col; g.lineWidth = Math.max(.8, L * .02) / L; if (fine) g.stroke(w.fins); g.globalCompositeOperation = "destination-out"; g.fill(w.body); g.globalCompositeOperation = "source-over"; g.stroke(w.body); }
		else { g.fillStyle = col; g.fill(w.body); g.fill(w.fins); if (fine) { g.strokeStyle = cut; g.lineWidth = Math.max(.6, L * .014) / L; g.stroke(w.cut); } }
		sprites.set(k, c); return c;
	}

	// ---------- which whales are alive in a season: the first n of the ranking. The ten of 2024 lead it, so they never leave.
	const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	const RING = marks(S[PEAK][4]);
	const alive = S.map(r => marks(r[1])), killed = S.map(r => marks(r[4]));

	// ---------- the layout: ice, ring, the label's clearing, and a place for every whale
	const memo = new Map();
	function layout(w, h, s, block, strip, pad = 16 * s) {
		const key = [w, h, s, block && [block.x, block.y, block.w, block.h].map(Math.round), strip, pad].join(); if (memo.has(key)) return memo.get(key);
		const H = h - strip, wide = w > H * 1.3, band = strip && w <= 900 * s ? 42 * s : 0;
		const free = block && wide ? { x: block.x + block.w + 20 * s, w: w - block.x - block.w - 20 * s } : { x: 0, w };
		let k, cx, cy, lab;
		const fs = Math.max(20 * s, Math.min(w, H * 1.15) * .066);
		if (wide) {
			k = Math.min(H * .56, free.w * .40); cy = H * .5;
			const lw = fs * 5.9, room = free.w - k * 1.56;
			cx = free.x + k * .78 + Math.max(6 * s, Math.min(room * .3, room - lw - 30 * s)); if (!block) cx = Math.max(cx, k * .8);
			lab = { w: lw, h: fs * 2.1 }; lab.x = Math.min(w - lw - pad, cx + k * .80 + Math.max(10 * s, (w - cx - k * .8 - lw) * .42)); lab.y = cy + Math.min(H * .1, k * .2);
		} else {
			k = Math.min(w * .66, (H - band) * .525); cx = w / 2; lab = { w: fs * 5.9, h: fs * 2.1 };
			const spare = H - band - k * 1.46 - lab.h - 8 * s; cy = band + k * .75 + Math.max(4 * s, spare * .22); lab.x = w / 2 - lab.w / 2; lab.y = Math.min(H - lab.h - 16 * s, cy + k * .75 + Math.max(14 * s, spare * .38));
		}
		const hit = (X, Y, m) => (lab && X > lab.x - m * 1.3 && X < lab.x + lab.w + m * 1.3 && Y > lab.y - m * (wide ? 1.4 : 1) && Y < (wide ? lab.y + lab.h + m * 1.1 : H))
			|| (strip && w > 900 * s && X < pad + 200 * s + 390 * s + m && Y > H - 62 * s - m * .4)
			|| (strip && w <= 900 * s && X < pad + 44 * s + m && Y > H - m * 1.2)
			|| (block && X > block.x - m && X < block.x + block.w + m && Y > block.y - m && Y < block.y + block.h + m);
		// the ring: 76 places in as few full circles as hold them; then every other circle out to the edges
		const ring = L => { const R0 = k * .475 + L * .16; for (let m = 1; ; m++) { const c = L * .3, tot = 2 * Math.PI * (m * R0 + c * m * (m - 1) / 2); if (tot / RING >= L * 1.17 || m > 9) return { R0, m, c, tot }; } };
		const lay = L => {
			const g = ring(L), out = []; let R = g.R0 + g.m * g.c + L * (wide ? .16 : .3);
			for (let row = 0; R < w + h; R += L * .315, row++) {
				const n = Math.floor(2 * Math.PI * R / (L * 1.1));
				for (let i = 0; i < n; i++) {
					const t = (i + (row % 2) * .5) / n * 2 * Math.PI + row * .37, X = cx + R * Math.cos(t), Y = cy + R * Math.sin(t);
					if (X < L * .36 || X > w - L * .36 || Y < band + L * (band ? .36 : wide ? .5 : .18) || Y > H - L * .2 || hit(X, Y, L * .42)) continue;
					out.push({ x: X, y: Y, a: t + Math.PI / 2 });
				}
			}
			return out;
		};
		const want = ALL - RING; let lo = 6 * s, hi = 120 * s;
		for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; lay(m).length >= want ? lo = m : hi = m; }
		const L = lo, rest = lay(L), g = ring(L), rnd = rng(11), ringP = [];
		while (rest.length > want) rest.splice(Math.floor(rnd() * rest.length), 1);
		let left = RING;
		for (let r = 0; r < g.m; r++) {
			const R = g.R0 + r * g.c, n = r === g.m - 1 ? left : Math.round(RING * 2 * Math.PI * R / g.tot); left -= n;
			for (let i = 0; i < n; i++) { const t = (i + (r % 2) * .5) / n * 2 * Math.PI - 1.2; ringP.push({ x: cx + R * Math.cos(t), y: cy + R * Math.sin(t), a: t + Math.PI / 2, ring: true }); }
		}
		// the ten of 2024 swim together over their number
		const gap = p => p.y > lab.y ? 1e6 : Math.hypot(p.x - lab.x - lab.w / 2, (p.y - lab.y + L * .9) * 2);
		rest.sort((a, b) => gap(a) - gap(b)); const pod = rest.splice(0, NOW);
		const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
		mix(pod); pod.sort((a, b) => a.y - b.y); mix(rest);   // the last one left is the one farthest from its label
		 const rg = mix(ringP.slice());
		// the rest leave from all over the sea, the ring a little later, so each season's catch finds room in it
		const order = pod.slice(), total = rg.length + rest.length; let a = 0, b = 0;
		for (let i = 0; i < total; i++) { const share = i < 110 ? .32 : i < 395 ? (76 - 35) / 285 : 0; if (a < rg.length && (b >= rest.length || a < (i < 110 ? i * share : Math.min(76, 35 + (i - 110) * share)))) order.push(rg[a++]); else order.push(rest[b++]); }
		order.forEach((p, i) => { p.rank = i; p.phase = rnd() * 6.283; p.speed = .7 + rnd() * .5; p.still = Math.floor(rnd() * POSES); });
		const f = { w: lab.w, x: lab.x + lab.w / 2, y: lab.y, f1: 0 }, G = { w, H, s, k, cx, cy, lab: f, fs, L, P: order };
		G.rest = close({ w, H, s, wide, free, pad, pod, ringP });
		if (memo.size > 12) memo.clear(); memo.set(key, G); return G;
	}
	// At rest the picture moves in: only the 76 and the ten, drawn as large as the frame allows (the same 400 a whale)
	function close({ w, H, s, wide, free, pad, pod, ringP }) {
		const rnd = rng(5), m = 5, share = 2 * Math.PI * m * .475 / (RING * 1.13 - 2 * Math.PI * (m * .2 + .3 * m * (m - 1) / 2)), out = .475 + share * (.2 + .3 * (m - 1) + .2);
		const f = .135, podW = share * 3.6, podH = share * .4 * (wide ? 4 : 2) + share * .12, labH = f * 1.62;
		const k = wide ? Math.min(H * .5 / out * .94, (free.w - pad - 14 * s) / (2 * out + .07 + podW)) : Math.min((w - 20 * s) / (2 * out), (H - 26 * s) / (2 * out + .05 + podH + labH));
		const L = share * k, c = L * .3, R0 = k * .475 + L * .2, tot = 2 * Math.PI * (m * R0 + c * m * (m - 1) / 2);
		let cx, cy, lx, ly;
		if (wide) { const slack = free.w - pad - k * (2 * out + .07 + podW); cx = free.x + slack * .4 + k * out; cy = H / 2; lx = cx + slack * .3 + k * (out + .07 + podW / 2); ly = cy + (podH - labH) / 2 * k; }
		else { const slack = H - k * (2 * out + .05 + podH + labH); cx = w / 2; cy = slack * .42 + k * out; lx = cx; ly = cy + k * (out + .05 + podH) + slack * .16; }
		const at = new Map(), rows = wide ? [2, 3, 3, 2] : [5, 5]; let j = 0;
		rows.forEach((n, q) => { for (let i = 0; i < n; i++) at.set(pod[j++], { x: lx + (i - (n - 1) / 2 + (wide ? (q > 1 ? .1 : -.1) : q ? .15 : -.15)) * L * 1.19, y: ly - L * .32 - (rows.length - 1 - q) * L * .4, a: Math.PI + (rnd() - .5) * .14 }); });
		const places = []; let left = RING;
		for (let r = 0; r < m; r++) { const R = R0 + r * c, n = r === m - 1 ? left : Math.round(RING * 2 * Math.PI * R / tot); left -= n; for (let i = 0; i < n; i++) { const t = ((i + (r % 2) * .5) / n) * 2 * Math.PI; places.push({ t, x: cx + R * Math.cos(t), y: cy + R * Math.sin(t), a: t + Math.PI / 2 }); } }
		// each whale of the ring goes to the place at its own bearing, so the move is short
		const bear = p => (p.a - Math.PI / 2 + 4 * Math.PI) % (2 * Math.PI);
		places.sort((a, b) => bear(a) - bear(b)); ringP.slice().sort((a, b) => bear(a) - bear(b)).forEach((p, i) => at.set(p, places[i]));
		return { k, cx, cy, L, at, lab: { x: lx, y: ly, f1: k * f }, fs: 0 };
	}
	// what each whale is in a season: 0 missing, 1 alive, 2 killed that season
	const stateMemo = new Map();
	function states(i) {
		if (stateMemo.has(i)) return stateMemo.get(i);
		const out = new Uint8Array(ALL), n = i === -1 ? NOW : alive[i];
		out.fill(1, 0, n); stateMemo.set(i, out); return out;
	}
	function kinds(G, i) {
		if (!G.kinds) G.kinds = new Map(); if (G.kinds.has(i)) return G.kinds.get(i);
		const st = states(i).slice(), P = G.P;
		if (i === -1) P.forEach((p, j) => { if (p.ring) st[j] = 2; });
		else { let k = killed[i]; for (const inRing of [true, false]) for (let j = 0; j < P.length && k; j++) if (st[j] === 1 && !!P[j].ring === inRing) { st[j] = 2; k--; } }
		G.kinds.set(i, st); return st;
	}

	const coast = new Path2D(), shelf = new Path2D();
	const add = (p, rings) => rings.forEach(r => { r.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); });
	add(coast, ANT.land); add(shelf, ANT.ice);

	// ---------- the drawing. i: -1 the overview, else a season; live: {t, mix} while the page moves
	function draw(ctx, x, y, w, h, s, i, o) {
		const c = pal(), G = layout(w, h, s, o.block, o.strip, o.pad), px = o.px, B = G.rest, z = o.z, mixz = (a, b) => a + (b - a) * z;
		const k = mixz(G.k, B.k), cx = mixz(G.cx, B.cx), cy = mixz(G.cy, B.cy), L = z > .02 ? B.L : G.L, size = L * 1.06, now = mixz(G.L, B.L) / L;
		ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
		ctx.fillStyle = c.sea; ctx.fillRect(0, 0, w, h);
		ctx.lineJoin = ctx.lineCap = "round"; ctx.textBaseline = "alphabetic";
		// the whales: outlines first, then the solid ones
		const kd = kinds(G, i), P = G.P, m = o.mix;   // m.a, m.r: how alive and how red each whale is, eased; null when the picture is settled
		const put = (p, sp, dx = 0) => {
			const q = z > 0 ? B.at.get(p) : null; let X = p.x, Y = p.y, a = p.a;
			if (q) { X = mixz(X, q.x); Y = mixz(Y, q.y); a += ((q.a - a + 5 * Math.PI) % (2 * Math.PI) - Math.PI) * z; }
			const n = sp.width / px * now; ctx.save(); ctx.translate(X + Math.cos(a) * dx, Y + Math.sin(a) * dx); ctx.rotate(a); ctx.drawImage(sp, -n / 2, -n / 2, n, n); ctx.restore();
		};
		if (z < .98) { ctx.globalAlpha = 1 - z; for (let j = 0; j < P.length; j++) if (m ? m.a[j] < .99 && m.r[j] < .99 : !kd[j]) put(P[j], sprite("line", c.ghost, "", size * .94, px, 3 + P[j].still % 3)); }
		for (let j = 0; j < P.length; j++) {
			const p = P[j], al = (m ? m.a[j] * (1 - m.r[j]) : +(kd[j] === 1)); if (al < .02) continue;
			const sw = o.t === undefined ? 0 : Math.sin(o.t * 2.1 * p.speed + p.phase), ps = o.t === undefined ? p.still : Math.round((sw * .9 + 1) / 2 * (POSES - 1));
			ctx.globalAlpha = Math.min(1, al * 1.2) * (B.at.has(p) ? 1 : 1 - z); put(p, sprite("fill", c.live, c.cut, size, px, ps), o.t === undefined ? 0 : Math.sin(o.t * .5 * p.speed + p.phase * 2) * L * .05);
		}
		for (let j = 0; j < P.length; j++) { const p = P[j], al = m ? m.r[j] : +(kd[j] === 2); if (al < .02) continue; ctx.globalAlpha = Math.min(1, al * 1.2); put(p, sprite("fill", c.red, c.cut, size, px, 3 + p.still % 3)); }
		ctx.globalAlpha = 1;
		// the ice
		ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.fillStyle = c.shelf; ctx.fill(shelf); ctx.fillStyle = c.ice; ctx.fill(coast); ctx.restore();
		// on the ice: the season's catch
		const mid = cx + k * .083, r = i < 0 ? S[PEAK] : S[i], yr = i < 0 ? season(PEAK) : r[4] ? season(i) : r[0];
		const big = k * .178, small = Math.max(11.5 * s, big * .36), ty = cy + k * .05;
		ctx.textAlign = "center";
		ctx.fillStyle = r[4] ? c.redIce : c.onIce; ctx.font = `800 ${big}px ${C.sans}`; ctx.fillText(fmt(r[4]), mid, ty);
		ctx.fillStyle = c.onIce; ctx.font = `600 ${small}px ${C.sans}`; const kl = `killed in ${yr}`; ctx.fillText(ctx.measureText(kl).width > k * .56 ? `killed ${yr}` : kl, mid, ty + small * 1.35);   // on a small ice cap the long form runs off into the sea
		// in the sea: those alive, at one size for every season
		const n = i < 0 ? S[LAST] : S[i]; ctx.fillStyle = c.ink; ctx.font = `800 100px ${C.sans}`;
		const f0 = Math.min(G.fs * 1.12, G.lab.w / ctx.measureText("About 206,000").width * 100), f1 = mixz(f0, B.lab.f1), f2 = Math.max(12 * s, f1 * .56), lx = mixz(G.lab.x, B.lab.x), ly = mixz(G.lab.y, B.lab.y) + f1 * .92;
		ctx.font = `800 ${f1}px ${C.sans}`; ctx.fillText(`About ${about(n[1])}`, lx, ly);
		ctx.font = `600 ${f2}px ${C.sans}`; ctx.fillText(i < 0 || i === LAST ? "alive in 2024" : `alive in ${n[0]}`, lx, ly + f2 * 1.28);
		ctx.textAlign = "left"; ctx.restore();
		return G;
	}

	// ---------- the seasons along the foot: a bar for each year's catch
	function strip(ctx, w, h, i, pad) {
		const c = pal(), x0 = pad, x1 = w - pad, base = h - 27, top = base - 43, bw = (x1 - x0) / N, max = S[PEAK][4];
		const X = j => x0 + (j + .5) * bw, on = i < 0 ? PEAK : i;
		ctx.fillStyle = c.bar; ctx.fillRect(x0, base, x1 - x0, 1);
		for (let j = 0; j < N; j++) { const v = S[j][4]; if (!v) continue; const b = Math.max(1, v / max * (base - top)); ctx.fillStyle = j === on ? c.red : c.bar; ctx.fillRect(X(j) - bw * .38, base - b, bw * .76, b); }
		const f = `500 12px ${C.sans}`, fb = `700 12px ${C.sans}`;
		ctx.font = f; ctx.fillStyle = c.soft;
		const cur = i < 0 ? null : season(i), cw = cur ? (ctx.font = fb, ctx.measureText(cur).width) : 0, cx = cur ? Math.max(x0 + cw / 2, Math.min(x1 - cw / 2, X(i))) : 0;
		const lab = (t, xx, a) => { ctx.font = f; const tw = ctx.measureText(t).width, l = a === "left" ? xx : a === "right" ? xx - tw : xx - tw / 2; if (cur && l < cx + cw / 2 + 8 && l + tw > cx - cw / 2 - 8) return; ctx.fillStyle = c.soft; ctx.fillText(t, l, h - 6); };
		ctx.textAlign = "left"; lab("1904", x0, "left"); lab("1930–31", X(PEAK), "c"); lab("last catch 1973", X(69), "c"); lab("2024", x1, "right");
		if (cur) {
			ctx.fillStyle = c.ink; ctx.beginPath(); ctx.arc(X(i), base + 5, 5, 0, 7); ctx.fill();
			ctx.font = fb; ctx.textAlign = "center"; ctx.fillText(cur, cx, h - 6); ctx.textAlign = "left";
		}
		return { x0, x1, bw, top: top - 18 };
	}
	const STAY = { 1904: 4, 1932: 8, 1941: 4, 1946: 8, 1964: 8 };   // while the seasons run, a sentence stays for as many more as it holds true
	const near = (i, running) => { if (i < 0) return REST; if (S[i][0] > 1973 && i < LAST) return "No catch has been reported since 1973."; for (let d = 0; d <= 8; d++) { const y = S[i][0] - d, n = NOTES[y]; if (n) return d === 0 || (running && d <= (STAY[y] || 0)) ? n : ""; } return ""; };

	// ---------- the page
	const cv = document.getElementById("cv"), stage = document.getElementById("stage"), ctx = cv.getContext("2d"), play = document.getElementById("play");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let sel = -1, W = 0, Hh = 0, geo = null, bar = null, mix = null, run = null, lastT = 0, note = "";
	let z = 1, zt = 1;   // z: 1 at rest (moved in), 0 in the seasons (the whole sea)
	const stripH = () => Hh < 400 || (W === 720 && Hh === 480) ? 0 : W > 900 ? 92 : 122;
	function target() { return run ? run.i : sel; }
	function readout() {
		const i = sel; if (i < 0) return [SENT, KEY];
		return [`${season(i)}: ${fmt(S[i][4])} killed`, `About ${about(S[i][1])} Antarctic blue whales were alive. ${near(i)}`.trim()];
	}
	function paint(now) {
		const dpr = Math.min(3, window.devicePixelRatio || 1), r = stage.getBoundingClientRect(); if (!r.width) return;
		if (r.width !== W || r.height !== Hh || cv.width !== Math.round(r.width * dpr)) { W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); mix = null; }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		const i = target(), st = stripH(), hb = CD.headBox(stage), block = hb ? { x: 0, y: 0, w: hb.x + hb.w + 8, h: hb.y + hb.h + 14 } : null;
		const pad = Math.max(16, document.querySelector(".cd-head .cd-text").getBoundingClientRect().left - r.left), G0 = layout(W, Hh, 1, block, st, pad), kd = kinds(G0, i);
		if (!mix || still) { mix = { a: Float32Array.from(kd, v => +(v > 0)), r: Float32Array.from(kd, v => +(v === 2)) }; }
		else { const q = 1 - Math.exp(-Math.min(.1, (now - lastT) / 1000) * 11); for (let j = 0; j < kd.length; j++) { mix.a[j] += ((kd[j] > 0) - mix.a[j]) * q; mix.r[j] += ((kd[j] === 2) - mix.r[j]) * q; } }
		const goal = i < 0 ? 1 : 0; zt = still ? goal : zt + Math.sign(goal - zt) * Math.min(Math.abs(goal - zt), Math.min(.1, (now - lastT) / 1000) / .9); z = zt * zt * (3 - 2 * zt);
		lastT = now;
		geo = draw(ctx, 0, 0, W, Hh, 1, i, { px: dpr, block, strip: st, pad, z, mix: still ? null : mix, t: still ? undefined : now / 1000 });
		play.hidden = !st;
		if (st) {
			bar = strip(ctx, W, Hh, i, pad);
			const c = pal(); note = near(i, !!run) || ((run ? S[i] && S[i][0] >= 1926 && S[i][0] < 1929 : alive[i] < ALL) ? MISSING : "");   // a season with nothing to tell says what the outlines are
			const slim = W < 500;   // on a phone the button sits in the picture's top corner, where the bottom bar never cuts it off
			play.style.left = (slim ? W - pad - 44 : pad) + "px"; play.style.top = (slim ? 6 : W > 900 ? Hh - 138 : Hh - st + 2) + "px";
			play.querySelector("span").style.display = slim || (W < 900 && i < 0) ? "none" : "";
			if (note) {
				const top = W <= 900 && i >= 0, fz = W > 900 ? 16 : 14; ctx.font = `600 ${fz}px ${C.sans}`; ctx.fillStyle = c.ink;
				const nx = top || slim ? pad : play.offsetLeft + play.offsetWidth + 12, ls = CD.balance(ctx, note, Math.min(390, W - nx - (slim && top ? pad + 54 : 14))), lh = W > 900 ? 20 : 17, ny = (top ? 23 : slim ? Hh - st + 24 : play.offsetTop + 22) - (ls.length - 1) * lh / 2 + 5;
				ls.forEach((l, n) => ctx.fillText(l, nx, ny + n * lh));
			}
		} else bar = null;
		if (!run) CD.announce(readout().join(". "));
	}

	// the film of the seasons: once on load, and again from the button. Slow where the story turns.
	const HOLD = { 1904: 2300, 1926: 1400, 1929: 500, 1930: 1700, 1931: 2200, 1932: 700, 1941: 1300, 1946: 900, 1964: 1100, 1973: 2800, 2024: 1500 };
	const LEN = S.map((r, j) => HOLD[r[0]] || (r[0] < 1926 ? 45 : r[0] < 1948 ? 130 : r[0] < 1973 ? 75 : 38));
	function start(now, hold) { CD.announce(readout().join(" ")); run = { i: -1, until: now + hold }; label(); }   // the 76 and the ten first, then out to the whole sea
	function stop() { if (!run) return; run = null; label(); }
	function label() { const t = run ? "Stop" : "Play 1904 to 2024"; play.querySelector("span").textContent = t; play.setAttribute("aria-label", t); play.querySelector("path").setAttribute("d", run ? "M2 2h8v8H2z" : "M2.5 1l8 5-8 5z"); }
	let raf = 0, prev = 0;
	function frame(now) {
		raf = 0;
		if (run) while (run && now > run.until) { if (run.i === LAST) { stop(); } else { run.i++; run.until += LEN[run.i]; if (now - run.until > 400) run.until = now; } }
		if (run || now - prev > 30 || still) { prev = now; paint(now); }
		if (!still && !document.hidden && !document.body.classList.contains("film")) raf = requestAnimationFrame(frame);
	}
	const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
	new ResizeObserver(kick).observe(stage); new ResizeObserver(kick).observe(document.querySelector(".cd-head .cd-text"));
	document.addEventListener("cd-theme", kick); document.addEventListener("visibilitychange", () => { if (run) run.until = performance.now() + 300; kick(); }); stage.addEventListener("cd:chart", kick);

	// ?s=1931 opens that season
	sel = S.findIndex(r => String(r[0]) === CD.state.get("s"));
	if (sel >= 0) z = zt = 0;
	const pick = CD.selection({ initial: sel, key: "s", encode: i => S[i][0], onChange: i => { sel = i; kick(); } });
	CD.bindSelection(cv, pick, {
		at: e => {
			const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, moving = e.type === "pointermove", touch = e.pointerType && e.pointerType !== "mouse";
			const on = bar && (my > bar.top || (touch && moving));
			if (moving && !on) return pick.pinned;
			if (run && (!moving || touch)) stop();
			if (!on) return -1;
			if (run) return pick.pinned;
			return Math.max(0, Math.min(LAST, Math.floor((mx - bar.x0) / bar.bw)));
		},
		step: (from, dir) => { stop(); return from < 0 ? (dir > 0 ? PEAK : LAST) : (from + dir + N) % N; }
	});
	cv.addEventListener("keydown", e => { if (e.key === "Escape" || e.key === "Home") stop(); });
	play.addEventListener("click", () => {
		if (run) { stop(); kick(); return; }
		pick.pin(-1);
		if (still) { pick.pin(S.findIndex(r => r[0] === 1973)); return; }
		start(performance.now(), 0); kick();
	});

	// ---------- the shared image: the same sea to the edges, with the sentence in it
	function share(c, x, y, w, h, u) {
		const m = 56 * u, X = x - m, Y = y - m, Wd = w + 2 * m, Ht = h + m + 6 * u, col = pal(), wide = Wd > Ht * 1.2, s = u * (wide ? 1.75 : 1.9);
		const bare = sel < 0, sub = bare ? "Each whale drawn stands for 400. The 2024 estimate ranges from 1,874 to 8,395. Source: Rand and others, 2026." : KEY, text = sel < 0 ? SENT : S[sel][4] ? `${season(sel)}: whalers killed ${fmt(S[sel][4])} Antarctic blue whale${S[sel][4] === 1 ? "" : "s"}. About ${about(S[sel][1])} were alive.` : `About ${about(S[sel][1])} Antarctic blue whales were alive in ${S[sel][0]}, by the model’s estimate.`;
		const tw = wide ? Wd * .33 : Wd - 2 * m, fs = wide ? Math.min(Wd * .034, Ht * .068) : 56 * u;
		c.font = `600 ${fs}px ${C.sans}`; const L = CD.balance(c, text, tw), lh = fs * 1.1, ks = wide ? 23 * u : 25 * u;
		c.font = `500 ${ks}px ${C.sans}`; const K = CD.balance(c, sub, tw), hh = m + L.length * lh + 14 * u + K.length * ks * 1.35;
		const px = c.getTransform().a || 1;
		if (wide) draw(c, X, Y, Wd, Ht, s, sel, { px, z: +bare, strip: 0, block: { x: 0, y: 0, w: m + tw + 10 * u, h: hh + 10 * u } });
		else { c.fillStyle = col.sea; c.fillRect(X, Y, Wd, Ht); draw(c, X, Y + hh + 8 * u, Wd, Ht - hh - 8 * u, s, sel, { px, z: +bare, strip: 0, block: null }); }
		c.textAlign = "left"; c.fillStyle = col.ink; c.font = `600 ${fs}px ${C.sans}`; L.forEach((l, n) => c.fillText(l, x, y + fs * .8 + n * lh));
		c.fillStyle = col.soft; c.font = `500 ${ks}px ${C.sans}`; K.forEach((l, n) => c.fillText(l, x, y + L.length * lh + 14 * u + ks * .8 + n * ks * 1.35));
	}
	CD.exporter = { readout: () => sel < 0 ? null : readout(), draw: share };

	Promise.all([document.fonts.load(`500 20px ${C.sans}`), document.fonts.load(`600 20px ${C.sans}`), document.fonts.load(`700 20px ${C.sans}`), document.fonts.load(`800 20px ${C.sans}`)]).catch(() => {}).then(() => {
		if (!still && sel < 0) start(performance.now(), 1700);
		kick();
	});
})();
