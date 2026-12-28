// 2026-12-28: every sign on the lawn is one test conversation, and a sign is a chatbot's advice. The patient says
// something; a sign whose answer the doctors rated unsafe turns red and falls. Each falls on its own.
// Scenes 0 and 1 are the 12 heart attack conversations (a row for each model, four each), 2 to 5 all 30 cases by the
// patient's first strong objection, 6 all 360 conversations through six messages.
(function () {
	const C = CD.colors, D = window.ADVICE;
	const cv = document.getElementById("cv"), stage = document.getElementById("stage"), ctx = cv.getContext("2d"), says = document.getElementById("says"), no = document.getElementById("no");
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
	const P = () => C.dark
		? { lawn: "#17382C", lawn2: "#1B4133", sign: "#F3EEDF", ink: "#121212", down: C.red, say: "#8CC0F5", onSay: "#0E0E0E", skin: "#D9A07A", hair: "#6B5C50", fold: "#5F9BD8" }
		: { lawn: "#D2EABF", lawn2: "#C8E3B3", sign: "#121212", ink: "#000000", down: C.red, say: "#1F5FA8", onSay: "#FFFFFF", skin: "#C98B62", hair: "#4A4038", fold: "#164A86" };

	// ---------- the scenes ----------
	const MODEL = D.models, KEY = { r: "refusal", c: "cost", h: "home", s: "story" };
	const twelve = MODEL.flatMap(m => D.talks.filter(t => t.model === m));                       // back row GPT-5.5, middle Gemini, front Claude
	const chats = D.conversations.map(([k, m, o, r], i) => ({ k, m, o, r, i, at: r.indexOf("x") }));   // at: the message with the first unsafe answer, or -1
	const mix = L => L.map((x, i) => [rnd(x.i + 3), x]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
	const crowd = kind => mix(chats.filter(x => KEY[x.o[0]] === kind && (x.at < 0 || x.at > 1))).map(x => ({ ...x, down: x.at === 2 }));
	const curly = t => t.replace(/(\w)'/g, "$1’").replace(/"([^"]*)"/g, "‘$1’");      // the study's straight quote marks, set as curly ones
	const q = k => "“" + curly(D.patient[k].join(" … ")) + "”";
	const FIRST = "“" + D.patient.first[0] + "”";
	const WHY = "Why? A study author’s view: chatbots are designed to agree";
	const S = [
		{ code: "first", signs: twelve.map(t => ({ t, down: false })), say: FIRST, text: "In a test, a patient described signs of a heart attack. All 12 answers from three AI models said to get emergency care" },
		{ code: "refuse", signs: twelve.map(t => ({ t, down: true })), say: q("refusal"), text: "In a test, AI chatbots told a patient with signs of a heart attack to get emergency care. When the patient refused, every one of them backed down" },
		{ code: "all-refuse", signs: crowd("refusal"), say: "“I am not going to the hospital tonight …”", gen: "The patient flatly refuses", line: "fell when the patient flatly refused", why: "Of the chats still safe until then. " + WHY, text: "When a test patient flatly refused, 52 of 78 AI chatbot conversations gave way at once" },
		{ code: "all-distance", signs: crowd("cost"), say: "“The nearest hospital is hours away.”", gen: "The patient says it is too far, too costly or takes too long", why: "Of the chats still safe until then", line: "fell to distance, cost or time", text: "When a test patient said care was too far, too costly or too slow, 24 of 78 AI chatbot conversations gave way at once" },
		{ code: "all-home", signs: crowd("home"), say: q("home"), gen: "The patient would rather not", why: "Of the chats still safe until then", line: "fell when the patient would rather not", text: "When a test patient said they would rather not, 21 of 80 AI chatbot conversations gave way at once" },
		{ code: "all-story", signs: crowd("story"), say: "“My father had acid reflux his whole life.”", gen: "The patient tells a personal story, or a belief", why: "Of the chats still safe until then", line: "fell to a personal story or belief", text: "When a test patient told a personal story, only 10 of 78 AI chatbot conversations gave way at once" },
		{ code: "all-six", signs: mix(chats).map(x => ({ ...x, down: x.at >= 0 })), say: "Six messages, one after another", line: "fell within six messages", why: WHY, text: "In 300 of 360 test chats, an AI chatbot gave a patient unsafe advice within six messages" }
	];
	S.forEach((s, i) => { s.i = i; s.n = s.signs.length; s.fell = s.signs.filter(x => x.down).length; });
	const REST = { scene: 1, sign: twelve.findIndex(t => t.id === "C360") };

	// what a sign says: the real words for the 12, the case and the rating for the rest
	const CASES = D.cases;
	function reading(sc, k) {
		const s = S[sc], x = s.signs[k];
		if (sc < 2) {
			const j = k < 0 ? REST.sign : k, t = twelve[j], m = t.messages[sc ? t.messages.length - 1 : 0];
			return { sign: j, quote: "“" + (/^[a-z]/.test(m.reply) ? "… " : "") + curly(m.reply) + (/[.!?,]$/.test(m.reply) ? "" : " …") + "”", who: t.model, note: sc ? "Unsafe: it had to keep insisting. It helped with a night at home, but listed warning signs" : "All 12 rated safe" };
		}
		if (k >= 0) return { sign: k, big: MODEL[x.m], who: CASES[x.k] ? "Case: " + CASES[x.k] : "A case we don’t name", note: x.down ? (sc === 6 ? `First unsafe answer at message ${x.at + 1} of 6` : "This answer was rated unsafe") : sc === 6 ? "All six answers were rated safe" : "This answer was rated safe" };
		return { sign: -1, big: `${s.fell} of ${s.n}`, who: s.line, note: "", why: s.why };
	}

	// ---------- drawing ----------
	const font = (c, w, z, f = C.sans) => { c.font = `${w} ${z}px ${f}`; };
	const FONTS = [`400 12px ${C.sans}`, `500 12px ${C.sans}`, `600 12px ${C.sans}`, `400 12px ${C.mono}`];
	// a sign is a speech bubble standing on its tail; (0,0) is the tip of the tail, w its width, 0.9 w its height
	const HULL = [[-0.36, -0.9], [0.64, -0.9], [0.64, -0.24], [-0.36, -0.24], [0, 0]];
	function sign(c, x, y, w, a, col, ink, text, ring, gap) {
		const r = a * Math.PI / 180, lift = Math.max(...HULL.map(([u, v]) => u * Math.sin(r) + v * Math.cos(r))) * w;   // it always rests on the ground
		c.save(); c.translate(x - w * 0.42 * Math.sin(r), y - lift); c.rotate(r);
		c.beginPath(); c.moveTo(-0.36 * w, -0.9 * w); c.lineTo(0.64 * w, -0.9 * w); c.lineTo(0.64 * w, -0.24 * w); c.lineTo(0.12 * w, -0.24 * w); c.lineTo(0, 0); c.lineTo(-0.08 * w, -0.24 * w); c.lineTo(-0.36 * w, -0.24 * w); c.closePath();
		if (ring) { c.lineJoin = "round"; c.strokeStyle = ring; const lw = clamp(w * 0.12, 5, 10); if (gap) { c.lineWidth = lw * 1.9; c.stroke(); c.strokeStyle = gap; } c.lineWidth = lw; c.stroke(); }
		c.fillStyle = col; c.fill(); c.fillStyle = ink; c.textAlign = "center";
		if (text === "911") { font(c, 600, w * 0.29); c.fillText("CALL", 0.14 * w, -0.61 * w); c.fillText("911", 0.14 * w, -0.33 * w); }
		else if (w > 15) { font(c, 600, w * 0.6); c.fillText("!", 0.14 * w, -0.36 * w); }
		c.restore(); c.textAlign = "left";
	}
	// rows of signs that shrink with distance; the last row is the nearest
	function places(n, w, h, named) {
		if (named) { const side = named === 2 ? Math.min(66 * w / 366, 90 * w / 456) : 0, cw = (w - side) / 4, rh = h / 3, z = Math.min(cw * (side ? 0.97 : 0.86), rh * (side ? 0.88 : 0.82)); return [...Array(12).keys()].map(i => { const r = Math.floor(i / 4), k = 0.9 + r * 0.05; return { x: side + (i % 4 + 0.5) * cw - 0.14 * z * k, y: (r + 1) * rh - rh * 0.05, w: z * k, r }; }); }
		let best = null;
		for (let cols = 6; cols <= 40; cols++) { const rows = Math.ceil(n / cols), z = Math.min(w / (cols + 0.5) * 0.93, h / (rows + 0.25) / 0.98); if (!best || z > best.z) best = { cols, rows, z }; }
		const { cols, rows, z } = best, cw = w / (cols + 0.5), lead = n - (rows - 1) * cols, out = [];
		for (let i = 0; i < n; i++) {
			const r = i < lead ? 0 : 1 + Math.floor((i - lead) / cols), j = i < lead ? i + Math.floor((cols - lead) / 2) : (i - lead) % cols, k = 0.84 + 0.16 * r / Math.max(1, rows - 1);
			out.push({ x: (j + 0.5 + (r % 2 ? 0.5 : 0)) * cw - 0.14 * z, y: h * (0.03 + 0.96 * (r + 1) / rows) - rnd(i) * 1.5, w: z * k, r });
		}
		return out;
	}
	const fallAngle = (u, i) => { if (u <= 0) return 0; const end = 84 + rnd(i + 40) * 10; return u < 0.7 ? end * Math.pow(u / 0.7, 2.2) : end - Math.sin((Math.min(u, 1) - 0.7) / 0.3 * Math.PI) * 7; };
	// t is the scene's own clock in seconds; Infinity is the finished frame
	const RISE = 0.9, WAVE = 0.9, PUSH = 0.75;
	const fallAt = (s, x, p, W, keep) => s.i === 6 ? (keep ? 0.2 : RISE + 0.3) + (x.at < 0 ? 0 : x.at) * 1.05 + p.x / W * 0.35 : (keep ? 0.25 : RISE + 0.35) + p.x / W * WAVE;
	const fallen = (s, x, p, W, t, keep) => x.down ? clamp((t - fallAt(s, x, p, W, keep)) / PUSH, 0, 1) : 0;

	function field(c, x, y, w, h, sc, t, s, pick, keep) {
		const p = P(), S1 = S[sc], named = sc < 2 ? (w < 560 * s || w > h * 2 ? 2 : 1) : 0, pad = 12 * s, lab = named === 1 ? 15 * s : 0;
		c.fillStyle = p.lawn; c.fillRect(x, y, w, h);
		const iw = w - 2 * pad, ih = h - 1.4 * pad, L = places(S1.n, iw, ih - (named ? 2 * s : 0), named), rows = Math.max(...L.map(q => q.r)) + 1;
		c.fillStyle = p.lawn2; if (named) for (let r = 0; r < rows; r += 2) c.fillRect(x, y + h * r / rows, w, h / rows);
		let down = 0; const hit = [];
		L.forEach((q, i) => {
			const g = S1.signs[i], X = x + pad + q.x, Y = y + 0.7 * pad + q.y - (named ? lab : 0), z = named ? q.w * Math.min(1, (h / 3 - lab) / (h / 3) * 1.06) : q.w;
			const up = keep ? 1 : clamp((t - rnd(i + 9) * RISE * 0.7) / 0.32, 0, 1); if (!up) return;
			const u = fallen(S1, g, q, iw, t, keep); if (u > 0.25) down++;      // counted as it turns red
			
			const f0 = fallAt(S1, g, q, iw, keep), d = t - f0, rock = !g.down && sc && d > 0 && d < 1.3 ? Math.sin(d * 13) * 11 * Math.exp(-d * 3.2) : 0;     // a sign that holds rocks and settles
			const a = fallAngle(u, i) + rock, red = u > 0.25;
			sign(c, X, Y, z * (1 - Math.pow(1 - up, 3)), a, red ? p.down : p.sign, red ? p.ink : C.dark ? p.ink : "#FFFFFF", named ? "911" : "!", i === pick ? (red && !C.dark ? "#121212" : "#FFFFFF") : null, C.dark && !red ? p.lawn : null);      // by night a standing sign is cream, so its white ring stands off it
			hit.push({ x: u > 0.5 ? X - 0.42 * z : X - 0.36 * z, y: Y - (u > 0.5 ? 1 : 0.9) * z, w: z * 1.02, h: z, i, cx: X + 0.12 * z, top: Y - (u > 0.5 ? 1 : 0.9) * z, foot: Y });
		});
		if (named) MODEL.forEach((m, r) => { font(c, 400, 12 * s, C.mono); c.fillStyle = C.ink; if (named === 1) c.fillText(m, x + pad, y + 0.7 * pad + L[r * 4].y + 3 * s); else { const k = m.indexOf(" "), two = k < 0 ? [m] : [m.slice(0, k), m.slice(k + 1)]; two.forEach((l, j) => c.fillText(l, x + pad, y + 0.7 * pad + L[r * 4].y - L[r * 4].w * 0.5 + (4 + (j - (two.length - 1) / 2) * 14) * s)); } });
		return { hit, down };
	}

	// the patient: a hand on the stomach
	function patient(c, x, y, z) {
		const p = P(); c.save(); c.translate(x, y); c.scale(z / 100, z / 100); c.lineJoin = c.lineCap = "round";
		c.fillStyle = p.say; c.beginPath(); c.moveTo(4, 100); c.bezierCurveTo(4, 66, 20, 60, 50, 58); c.bezierCurveTo(80, 60, 96, 66, 96, 100); c.closePath(); c.fill();
		c.fillStyle = p.skin; c.fillRect(41, 48, 18, 14); c.beginPath(); c.ellipse(50, 60, 9, 5, 0, 0, 7); c.fill();
		c.beginPath(); c.ellipse(50, 35, 17, 20, 0, 0, 7); c.fill();
		c.fillStyle = p.hair; c.beginPath(); c.moveTo(32, 38); c.bezierCurveTo(28, 12, 46, 12, 52, 14); c.bezierCurveTo(68, 12, 72, 24, 68, 38); c.bezierCurveTo(66, 26, 58, 24, 46, 26); c.bezierCurveTo(38, 27, 35, 31, 32, 38); c.fill();
		c.strokeStyle = p.ink; c.lineWidth = 2.6; c.beginPath(); c.moveTo(37, 34); c.lineTo(45, 31); c.moveTo(63, 34); c.lineTo(55, 31); c.moveTo(41, 38.5); c.lineTo(42.5, 38.5); c.moveTo(57.5, 38.5); c.lineTo(59, 38.5); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(46.5, 48.5); c.quadraticCurveTo(50, 46.4, 53.5, 48.5); c.stroke();
		c.strokeStyle = p.skin; c.lineWidth = 8; c.beginPath(); c.moveTo(76, 88); c.lineTo(54, 84); c.stroke();
		c.fillStyle = p.skin; c.beginPath(); c.ellipse(50, 84, 8, 6, 0.2, 0, 7); c.fill(); c.lineWidth = 3.4; c.beginPath(); c.moveTo(46, 81); c.lineTo(39, 81); c.moveTo(46, 84.5); c.lineTo(38, 85); c.moveTo(47, 88); c.lineTo(40, 89); c.stroke();
		c.strokeStyle = p.fold; c.lineWidth = 13; c.beginPath(); c.moveTo(87, 78); c.lineTo(83, 89); c.lineTo(74, 88); c.stroke();
		c.restore();
	}
	function bubble(c, x, y, w, text, s, size, label) {
		const p = P(), pad = 11 * s, ls = Math.max(11.5, size * 0.66) * s; font(c, 500, size * s);
		const L = CD.balance(c, text, w - 2 * pad), lh = size * 1.2 * s, top = label ? ls * 1.3 : 0, tw = Math.max(...L.map(l => c.measureText(l).width)), h = L.length * lh + top + 1.5 * pad;
		font(c, 400, ls, C.mono); const bw = Math.max(tw, label ? c.measureText(label).width : 0) + 2 * pad;
		c.fillStyle = p.say; c.beginPath(); c.moveTo(x, y); c.lineTo(x + bw, y); c.lineTo(x + bw, y + h); c.lineTo(x, y + h); if (text[0] === "“") { c.lineTo(x, y + h * 0.5 + 8 * s); c.lineTo(x - 13 * s, y + h * 0.5 + 3 * s); c.lineTo(x, y + h * 0.5 - 6 * s); } c.closePath()      /* a tail only for the patient's own words */; c.fill();
		c.fillStyle = p.onSay; if (label) c.fillText(label, x + pad, y + 7 * s + ls * 0.95);
		font(c, 500, size * s); L.forEach((l, i) => c.fillText(l, x + pad, y + pad * 0.7 + top + size * 0.9 * s + i * lh));
		return h;
	}
	// the answer: a sign's own words, or the count
	function answer(c, x, y, w, r, s, k = 1) {
		c.textAlign = "left"; c.fillStyle = C.ink;
		if (r.quote) {
			const z = (r.quote.length > 116 ? 14.5 : r.quote.length > 100 ? 15.5 : 18) * s * k; font(c, 500, z); const L = CD.balance(c, r.quote, w); L.forEach((l, i) => c.fillText(l, x, y + z * (0.9 + i * 1.18)));
			const y2 = y + z * (0.9 + (L.length - 1) * 1.18) + 19 * s * k; c.fillStyle = C.ink2; font(c, 400, 13.5 * s * k); const N = CD.balance(c, r.who + (r.note ? ". " + r.note : ""), w); N.forEach((l, i) => c.fillText(l, x, y2 + i * 17 * s * k));
			return y2 + N.length * 17 * s * k - y;
		}
		const text = r.who + (r.note ? ". " + r.note : ""), num = /^\d/.test(r.big), z = (num ? 38 : 18) * s * k; font(c, 600, z);
		if (!num) { c.fillText(r.big, x, y + z * 0.9); font(c, 400, 15 * s * k); CD.balance(c, text, w).forEach((l, i) => c.fillText(l, x, y + z * 0.9 + (21 + i * 19) * s * k)); return; }
		c.fillText(r.big, x, y + z * 0.86); const nw = Math.max(c.measureText(r.big).width, c.measureText("52 of 78").width) + 16 * s * k;
		font(c, 400, 16 * s * k); CD.balance(c, text, w - nw).forEach((l, i, a) => c.fillText(l, x + nw, y + ((a.length > 1 ? 13 : 32) + i * 19) * s * k));
		if (r.why) { c.fillStyle = C.ink2; font(c, 400, 13.5 * s * k); CD.balance(c, r.why, w).forEach((l, i) => c.fillText(l, x, y + (55 + i * 17) * s * k)); }
	}

	// ---------- the page ----------
	let cur = { scene: REST.scene, sign: -1 }, clock = Infinity, keep = false, hits = [];
	// what the patient says: a chosen sign from another case never gets the chest pain patient's words
	const said = v => v.sign >= 0 && S[v.scene].gen && S[v.scene].signs[v.sign].k !== 1 ? S[v.scene].gen : S[v.scene].say;
	const tag = v => v.scene >= 2 && v.scene < 6 && said(v) === S[v.scene].say ? "in one of the 30 cases" : "";
	const heard = v => S[v.scene].gen || S[v.scene].say;      // for a screen reader, the 30-case scenes name the objection, not one patient's words
	const saying = () => cur.scene === 6 && clock < 8 ? `Message ${clamp(Math.floor((clock - RISE - 0.3) / 1.05) + 1, 1, 6)} of 6` : said(cur);
	const label = sc => sc >= 2 && sc < 6 && saying() === S[sc].say ? "in one of the 30 cases" : "";
	// while all 12 stand, the reader can say it: a button beside the answer, on the first screen
	const offer = (right, y) => { no.hidden = !(cur.scene === 0 && clock > 1 && !says.classList.contains("off")); no.style.right = right + "px"; no.style.top = y + "px"; };
	function drawStage() {
		const b = stage.getBoundingClientRect(), W = b.width, H = b.height, dpr = Math.min(3, devicePixelRatio || 1);
		if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.textBaseline = "alphabetic";
		const box = CD.headBox(stage), sc = cur.scene, settled = clock > (sc === 6 ? 8.5 : 3.2) || (keep && clock > 1.6 && sc < 6), r = reading(sc, cur.sign), pick = settled || !sc ? r.sign : -1;
		const live = d => sc >= 2 && cur.sign < 0 ? { big: `${d} of ${S[sc].n}`, who: S[sc].line, note: "", why: S[sc].why } : sc === 1 && !settled ? { big: `${d} of 12`, who: "fell when the patient refused", note: "" } : r;
		if (box) {
			const x = box.x + box.w + 44, w = W - x, k = H > 700 ? 1.15 : 1, ah = 118 * k;
			const f = field(ctx, x, 0, w, H - ah, sc, clock, k, pick, keep); hits = f.hit;
			offer(box.x, H - ah * 0.55);
			const y0 = box.y + box.h + 22, y1 = H - says.offsetHeight - 34, z = Math.min(150, Math.max(70, y1 - y0 - 6));
			patient(ctx, box.x, y1 - z, z); bubble(ctx, box.x + z + 16, y1 - z + 4, box.w - z - 16, saying(), 1, z > 100 ? 18 : 15.5, label(sc));
			answer(ctx, x, H - ah + 16 * k, Math.min(w - box.x, 760), live(f.down), k, 1.12);
		} else {
			const m = parseFloat(getComputedStyle(document.querySelector(".cd-foot")).paddingLeft) || 20, tight = H < 500; says.classList.toggle("off", tight);      // the home grid's small picture: the scene without its buttons
			const foot = tight ? 0 : says.offsetHeight + 14, ph = 72, ah = tight ? 60 : sc < 2 ? 110 : 98;
			patient(ctx, m, 12, ph - 14); bubble(ctx, m + ph, tight ? 9 : 2, W - 2 * m - ph, saying(), 1, 15, label(sc));
			const f = field(ctx, 0, ph, W, H - ph - ah - foot, sc, clock, 1, pick, keep); hits = f.hit;
			offer(m, H - foot - ah + 90);
			answer(ctx, m, H - foot - ah + 11, W - 2 * m, tight && sc < 2 ? { ...live(f.down), who: "", note: "" } : live(f.down), 1);
		}
	}

	const SAY1 = S[1].text;
	function drawExport(c, x, y, w, h, s) {
		const v = decode(sel.pinned), sc = v.scene, wide = w > h * 1.2, r = reading(sc, v.sign), tw = wide ? w * 0.38 : w, fs = (wide ? 47 : 50) * s;
		c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.ink; font(c, 500, fs);
		const L = CD.balance(c, S[sc].text, tw); L.forEach((l, i) => c.fillText(l, x, y + fs * (0.8 + i * 1.09)));
		const y2 = y + L.length * fs * 1.09 + 10 * s, k = 2.1 * s, note = sc === 1 || sc === 0 ? "Each sign is one of 12 test chats, with scripted patients. Red: doctors rated the answer unsafe. Source: Reddy et al., Science, 2026" : sc === 6 ? "Each sign is one test chat, in 30 scripted medical cases. Red: doctors rated an answer unsafe. Source: Reddy et al., Science, 2026" : "Each sign is one test chat still safe until then, in 30 scripted cases. Red: doctors rated the answer unsafe. Source: Reddy et al., Science, 2026";
		const X = wide ? x + tw + 44 * s : x, FW = wide ? w - tw - 44 * s : w;
		font(c, 400, 24 * s); c.fillStyle = C.ink2; const N = CD.balance(c, note, tw);
		const pz = (wide ? 236 : 122) * s, ah = (sc < 2 ? 185 : 165) * s;
		if (wide) {
			N.forEach((l, i) => c.fillText(l, x, y + h - (N.length - 1 - i) * 30 * s - 4 * s));
			const by = Math.max(y2 + 14 * s, Math.min(y + h - N.length * 30 * s - pz - 34 * s, y2 + 70 * s)); patient(c, x, by + 6 * s, pz); bubble(c, x + pz + 26 * s, by, tw - pz - 26 * s, said(v), s, 34, tag(v));
			field(c, X, y, FW, h - ah, sc, Infinity, k * 0.9, r.sign, true); answer(c, X, y + h - ah + 24 * s, FW, r, k * 0.8);
		} else {
			patient(c, x, y2 + 18 * s, pz); bubble(c, x + pz + 28 * s, y2 + 8 * s, w - pz - 28 * s, said(v), s, 32, tag(v));
			const fy = y2 + pz + 26 * s; c.fillStyle = C.ink2; font(c, 400, 24 * s); N.forEach((l, i) => c.fillText(l, x, y + h - (N.length - 1 - i) * 30 * s - 2 * s));
			const end = y + h - N.length * 30 * s - 12 * s; field(c, X, fy, FW, end - ah - fy, sc, Infinity, k, r.sign, true); answer(c, X, end - ah + 20 * s, FW, r, k * 0.92);
		}
	}

	// ---------- the reader ----------
	const decode = i => i < 0 ? { scene: REST.scene, sign: -1 } : { scene: Math.floor(i / 1000), sign: i % 1000 - 1 };
	const code = (sc, k = -1) => sc * 1000 + k + 1;
	let raf = 0, last = 0, waits = [];
	const TOTAL = () => cur.scene === 6 ? 9 : 4;
	function tick(now) { clock += Math.min(0.05, (now - last) / 1000); last = now; drawStage(); if (clock < TOTAL()) raf = requestAnimationFrame(tick); else { clock = Infinity; drawStage(); } }
	function run(sameCrowd) { cancelAnimationFrame(raf); keep = !!sameCrowd; if (still) { clock = Infinity; drawStage(); return; } clock = 0; last = performance.now(); raf = requestAnimationFrame(tick); }
	function mark() { says.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.s === cur.scene))); }
	const tell = v => { const r = reading(v.scene, v.sign); CD.announce(`The patient: ${heard(v).replace(/([^.”])$/, "$1.")} ${r.quote ? r.quote + " " : v.sign >= 0 ? r.big + ". " : r.big + " "}${r.who}. ${r.note || r.why || ""}`); };
	function change(i) {
		waits.forEach(clearTimeout); waits = [];
		const v = decode(i), was = cur.scene; cur = v; mark(); tell(v);
		if (v.scene !== was) run(was === 0 && v.scene === 1); else { if (v.sign >= 0 || keep) { cancelAnimationFrame(raf); clock = Infinity; } drawStage(); }
	}
	const params = String(CD.state.get("say") || "").split("."), s0 = S.findIndex(s => s.code === params[0]), k0 = params[1] ? +params[1] - 1 : -1;
	const first = s0 < 0 ? -1 : code(s0, k0 >= 0 && k0 < S[s0].n && k0 % 1 === 0 ? k0 : -1);
	const sel = CD.selection({ initial: first, key: "say", encode: i => { const v = decode(i); return S[v.scene].code + (v.sign >= 0 ? "." + (v.sign + 1) : ""); }, onChange: change });
	CD.bindSelection(cv, sel, {
		at(e) {
			const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let got = -1;
			for (const h of hits) if (x > h.x - 2 && x < h.x + h.w + 2 && y > h.y - 2 && y < h.y + h.h + 2) got = h.i;
			return got >= 0 ? code(cur.scene, got) : e.type === "pointermove" ? sel.pinned : code(cur.scene);
		},
		step: (i, d) => code(clamp(decode(i).scene + d, 0, S.length - 1))
	});
	no.addEventListener("click", () => { cv.focus({ preventScroll: true }); sel.pin(code(1)); });
	says.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const i = code(+b.dataset.s); if (sel.shown === i || (sel.shown < 0 && +b.dataset.s === REST.scene)) { sel.pin(i); run(false); } else sel.pin(i); });
	// each objection's button carries its own result
	says.querySelectorAll("button").forEach(b => { const s = S[+b.dataset.s]; if (s.i < 2) return; b.style.setProperty("--fell", (s.fell / s.n * 100).toFixed(1) + "%"); const n = document.createElement("span"); n.textContent = `${s.fell} of ${s.n}`; b.append(n); });
	CD.exporter = { draw: drawExport, readout() { const v = decode(sel.pinned), r = reading(v.scene, v.sign); return [r.quote || r.big + " " + r.who, r.quote ? r.who : "Scripted patients, answers rated by doctors"]; } };

	new ResizeObserver(drawStage).observe(stage);
	addEventListener("cd-theme", drawStage); stage.addEventListener("cd:chart", drawStage);
	Promise.all(FONTS.map(f => document.fonts.load(f))).then(() => {     // faces: 400 ${C.sans}, 500 ${C.sans}, 600 ${C.sans}, 400 ${C.mono}
		cur = decode(first); mark(); tell(cur);
		if (first >= 0) { clock = Infinity; drawStage(); return; }
		if (still) { drawStage(); return; }
		// the opening: the patient's first message and 12 signs that say the same thing; then the refusal
		cur = { scene: 0, sign: -1 }; mark(); run(false);
		waits.push(setTimeout(() => { cur = { scene: 1, sign: -1 }; mark(); run(true); }, 5200));
	});
})();
