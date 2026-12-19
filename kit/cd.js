// casualdata daily — shared chrome: day stepper and phone bottom bar, the reader's selection,
// the share sheet, PNG export.
// A day page sets <body class="cd-day" data-day="YYYY-MM-DD"> and calls
//   CD.exporter = { draw(ctx, x, y, w, h, scale) }
// The exported image is the visualization, the date and casualdata.com. A day's drawing writes its
// own sentence into the image; the few that don't (4 to 9 Nov 2026) set noTitle: true on the
// exporter, and CD.render(W, H, { title: true }) then writes the day's title above the drawing
// (tools/cards.js asks for that in the Instagram image, which stands alone).
(function () {
	// Days marked draft: true are left out of the home grid and the stepper until the flag
	// is removed. Add ?drafts to any URL to list them for review.
	const id = document.body.dataset.day || "";
	const showDrafts = new URLSearchParams(location.search).has("drafts");
	const all = window.CD_DAYS || [];
	const days = all.filter(d => !d.draft || showDrafts);
	const day = all.find(d => d.date === id);
	if (day && day.draft) document.addEventListener("DOMContentLoaded", () => {
		const meta = document.querySelector(".cd-bar .cd-meta");
		if (meta) meta.insertAdjacentHTML("afterbegin", '<b class="cd-draft">Draft</b> · ');
	});
	const fmtDate = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", "");

	const shortDate = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
	const CD = window.CD = { day, days, fmtDate, shortDate, exporter: null };

	// Canvas colors follow the CSS tokens, so they flip with the day/night theme.
	// Pages redraw on the "cd-theme" event that kit/theme.js sends.
	const C = { sans: '"Host Grotesk", Arial, sans-serif', mono: '"Ioskeley Mono", ui-monospace, Menlo, monospace' };
	const readColors = () => {
		const cs = getComputedStyle(document.documentElement);
		const v = n => cs.getPropertyValue(n).trim();
		Object.assign(C, { paper: v("--paper"), ink: v("--ink"), ink2: v("--ink-2"), ink3: v("--ink-3"), rule: v("--rule"), red: v("--red"), green: v("--green") });
		C.dark = document.documentElement.dataset.theme === "dark";
	};
	readColors();
	document.addEventListener("cd-theme", readColors);
	CD.colors = C;
	CD.wordmark = `<img class="wm wm-d" src="/kit/wordmark.svg" alt="casualdata"><img class="wm wm-l" src="/kit/wordmark-light.svg" alt="casualdata"><img class="sym wm-d" src="/kit/mark.svg" alt="casualdata"><img class="sym wm-l" src="/kit/mark-light.svg" alt="casualdata">`;   // the mark alone stands in under 400px, as in the top bar

	// The reading sits in the chart, next to the point it describes: an ink chip with
	// the value on top and the context under it. (px, py) is the point; box = {x, y, w, h}
	// keeps the chip inside the chart. It flips to the left of the point near the right edge.
	// leftX, if given, is where the chip should end when it has to flip (e.g. the far end of a bar).
	// avoid, if given, lists rectangles {x, y, w, h} the chip must not cover (headings, other marks):
	// it then tries right of the point, left, above and below, and takes the first place that is clear.
	CD.label = (ctx, px, py, value, context, s, box, leftX = px, avoid = []) => {
		const pad = 8 * s, gap = 12 * s;
		ctx.save();
		ctx.font = `600 ${17 * s}px ${C.sans}`; const vw = ctx.measureText(value).width;
		ctx.font = `400 ${11 * s}px ${C.mono}`;
		// the context wraps at its " · " breaks when the chip would be wider than the chart
		const parts = context.toUpperCase().split(" · "), lines = [];
		for (const p of parts) {
			const t = lines.length ? lines[lines.length - 1] + " · " + p : p;
			if (lines.length && ctx.measureText(t).width + pad * 2 > box.w) lines.push(p); else if (lines.length) lines[lines.length - 1] = t; else lines.push(p);
		}
		const cw = Math.max(...lines.map(l => ctx.measureText(l).width)), lh = 15 * s;
		const w = Math.min(box.w, Math.max(vw, cw) + pad * 2), h = 17 * s + 11 * s + (lines.length - 1) * lh + pad * 2 + 5 * s;
		let x = px + gap, y = py - h / 2;
		if (x + w > box.x + box.w) x = leftX - gap - w;
		if (x < box.x) {                                   // no room on either side: sit above (or below) the point
			x = Math.min(Math.max(px - w, box.x), box.x + box.w - w);
			y = py - h - gap; if (y < box.y) y = py + gap;
		}
		y = Math.min(Math.max(y, box.y), box.y + box.h - h);
		if (avoid.length) {
			const fit = c => ({ x: Math.min(Math.max(c.x, box.x), box.x + box.w - w), y: Math.min(Math.max(c.y, box.y), box.y + box.h - h) });
			// how much a place covers: every rectangle it overlaps, and the point itself counts most
			const cost = c => avoid.filter(a => c.x < a.x + a.w && a.x < c.x + w && c.y < a.y + a.h && a.y < c.y + h).length
				+ (px >= c.x && px <= c.x + w && py >= c.y && py <= c.y + h ? 1000 : 0);
			const spots = [{ x: px + gap, y: py - h / 2 }, { x: leftX - gap - w, y: py - h / 2 }, { x: px - w / 2, y: py - h - gap }, { x: px - w / 2, y: py + gap },
				{ x: px + gap, y: py - h - gap }, { x: leftX - gap - w, y: py - h - gap }, { x: px + gap, y: py + gap }, { x: leftX - gap - w, y: py + gap }].map(fit);
			// the first clear place, or else the one that covers least
			const best = spots.reduce((b, c) => cost(c) < cost(b) ? c : b, spots[0]);
			({ x, y } = spots.find(c => cost(c) === 0) || best);
		}
		ctx.fillStyle = C.ink; ctx.fillRect(x, y, w, h);
		ctx.fillStyle = C.paper; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
		ctx.font = `600 ${17 * s}px ${C.sans}`; ctx.fillText(value, x + pad, y + pad + 14 * s);
		ctx.font = `400 ${11 * s}px ${C.mono}`;
		lines.forEach((l, i) => ctx.fillText(l, x + pad, y + pad + 17 * s + 5 * s + 11 * s + i * lh - 1 * s));
		ctx.restore();
	};
	// ---------- the reader's selection ----------
	// The selection lives in the URL, so a shared link opens the same view. Other parameters (theme,
	// drafts) are kept.
	let stateT;
	CD.state = {
		get: k => new URLSearchParams(location.search).get(k),
		set(values) {
			clearTimeout(stateT);
			stateT = setTimeout(() => {
				const q = new URLSearchParams(location.search);
				for (const [k, v] of Object.entries(values)) (v === null || v === undefined || v === "") ? q.delete(k) : q.set(k, v);
				const qs = q.toString();
				history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
			}, 150);
		}
	};
	// Every day handles its reading the same way: pointing previews it, a click, tap or key pins it, and
	// only the pinned reading goes into the link. Leaving the chart goes back to the pinned one.
	// The keys are the same on every day: arrows step, Escape and Home go back to the overview.
	CD.selection = ({ initial = -1, key, encode, onChange }) => {
		let shown = initial, pinned = initial;
		const show = i => { if (i !== shown) { shown = i; onChange(i); } };
		const pin = i => { pinned = i; show(i); CD.state.set({ [key]: i < 0 ? null : encode(i) }); };
		return { show, pin, leave: () => show(pinned), get shown() { return shown; }, get pinned() { return pinned; } };
	};
	// Wires a chart's pointer and keys to a selection. at(e) returns the index under the pointer (or -1);
	// step(from, dir) returns the next index for an arrow key (dir is +1 or -1).
	// A finger: a tap pins what is under it and a drag reads along the chart. When the page is taller
	// than the screen, an up-or-down drag scrolls the page instead (touch-action: pan-y; the stylesheet's
	// default is none), so a chart that fills the screen never traps the reader, and a scroll pins nothing.
	CD.bindSelection = (cv, sel, { at, step }) => {
		const cue = document.body.dataset.cue;
		CD.cue(cue === undefined ? "Tap or drag the chart" : cue);
		const root = document.documentElement;
		const pan = () => { cv.style.touchAction = root.scrollHeight > root.clientHeight + 1 ? "pan-y" : "none"; };
		pan(); new ResizeObserver(pan).observe(root); new ResizeObserver(pan).observe(document.body); addEventListener("resize", pan);
		let down = null, moved = false, drag = false;       // the finger's pointerdown; whether it has left that spot; whether it is reading along the chart
		cv.addEventListener("pointerdown", e => {
			if (e.pointerType === "mouse") { sel.pin(at(e)); return; }
			down = e; moved = drag = false; cv.setPointerCapture(e.pointerId);
		});
		cv.addEventListener("pointermove", e => {
			if (e.pointerType === "mouse") { const i = at(e); if (e.buttons) { if (i >= 0) sel.pin(i); } else sel.show(i); return; }
			if (!down || e.pointerId !== down.pointerId) return;
			if (!drag) {
				const dx = e.clientX - down.clientX, dy = e.clientY - down.clientY;
				if (Math.hypot(dx, dy) < 8) return;
				moved = true;
				// where the page scrolls, an up-or-down move is the start of a scroll: the browser cancels the pointer next
				if (cv.style.touchAction === "pan-y" && Math.abs(dy) >= Math.abs(dx)) return;
				drag = true;
			}
			const i = at(e); if (i >= 0) sel.pin(i);
		});
		// a tap is read where the finger went down, as a pointerdown, which is what at() expects of a press
		cv.addEventListener("pointerup", e => { if (down && e.pointerId === down.pointerId) { if (!moved) sel.pin(at(down)); down = null; } });
		cv.addEventListener("pointercancel", () => { down = null; });       // the browser took the gesture: a scroll
		cv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") sel.leave(); });
		cv.addEventListener("keydown", e => {
			const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
			if (dir) { e.preventDefault(); sel.pin(step(sel.shown, dir)); }
			if (e.key === "Escape" || e.key === "Home") { e.preventDefault(); sel.pin(-1); }
		});
	};

	// ---------- the touch cue ----------
	// On a touch screen nothing says a chart can be touched: there is no crosshair, and the key hint in
	// the foot is hidden on phones. So a chart wired with CD.bindSelection shows one small pill over the
	// foot of the screen once its opening motion is done: "Tap or drag the chart". It goes at the reader's
	// first touch on the chart, or after six seconds, and a reader who has touched one chart is not told
	// again (this browser remembers). <body data-cue="Drag to turn"> gives a day its own words, and shows
	// the cue on a day that handles its own pointer; data-cue="" turns it off for a day that draws its own.
	// Like the reader counter and the heart, it stays out of automated browsers, so the page check, the
	// cards and the films' captures never carry it.
	let cued = false;
	CD.cue = text => {
		const stage = document.querySelector(".cd-stage");
		if (cued || !text || !stage || navigator.webdriver || !matchMedia("(hover: none) and (pointer: coarse)").matches) return;
		try { if (localStorage.getItem("cd-touched")) return; } catch {}
		cued = true;
		const el = document.createElement("p");
		el.className = "cd-cue"; el.setAttribute("aria-hidden", "true"); el.textContent = text;   // the chart's aria-label already says how to read it
		document.body.append(el);
		const hide = () => el.classList.remove("on");
		setTimeout(() => el.classList.add("on"), 1800);
		setTimeout(hide, 7800);
		stage.addEventListener("pointerdown", () => { hide(); try { localStorage.setItem("cd-touched", "1"); } catch {} }, { once: true, capture: true });
	};
	if (document.body.dataset.cue) CD.cue(document.body.dataset.cue);

	// On a cd-full day the title block lies over the chart on wide screens. Returns its box in the
	// stage's own pixels ({x, y, w, h}), or null when it sits above the chart (phones, tablets).
	CD.headBox = stage => {
		const el = document.querySelector(".cd-head .cd-text"); if (!el) return null;
		const r = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
		return b.bottom > r.top + 8 && b.top < r.bottom ? { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height } : null;
	};

	// A visually hidden live region that repeats the reading for screen readers.
	CD.announce = text => { const el = document.getElementById("cd-live"); if (el && el.textContent !== text) el.textContent = text; };

	// ---------- toast ----------
	const toast = document.createElement("div");
	toast.className = "cd-toast"; toast.setAttribute("role", "status");
	document.body.append(toast);
	let tt;
	CD.toast = msg => { toast.textContent = msg; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 1800); };

	// ---------- the share panel ----------
	// The link a reader passes on is this view without the parameters that are only for looking at it
	// (theme, drafts): the selection stays, so the link opens the same reading in the next reader's own
	// day or night.
	const shareUrl = () => { const u = new URL(location.href); u.searchParams.delete("theme"); u.searchParams.delete("drafts"); return u.href; };
	// Where a reader can follow the days: a short mono key and a name each, listed at the foot of the
	// share panel (the home page's foot links the same places by hand).
	CD.follow = [{ n: "rss", label: "Daily feed", href: "/feed.xml" }];
	function panel(id, title, body) {
		const d = document.createElement("dialog");
		d.className = "cd-panel"; d.id = id; d.setAttribute("aria-label", title);
		d.innerHTML = `<div class="in"><div class="top"><a class="cd-mark" href="/">${CD.wordmark}</a><button class="cd-btn" data-close>Close</button></div>${body}</div>`;
		d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
		document.body.append(d);
		return d;
	}

	// ---------- moving between days ----------
	// A day page gets a stepper around its date in the top bar (‹ date ›) and, on phones, a bar at the
	// bottom with the previous day, all days and the next day. A draft steps through drafts too.
	const order = day && day.draft ? all : days;
	const at = order.findIndex(d => d.date === id);
	if (day && at > -1) {
		const prev = order[at - 1], next = order[at + 1];
		// the newest published day has no next one yet: the slot says so instead of going dead
		const latest = !next && !day.draft;
		const arrow = (d, rel, glyph) => d
			? `<a class="cd-arrow" rel="${rel}" href="${d.path}" aria-label="${rel === "prev" ? "Previous" : "Next"} day, ${shortDate(d.date)}" aria-keyshortcuts="${rel === "prev" ? "[" : "]"}" title="${rel === "prev" ? "Previous day (press [)" : "Next day (press ])"}">${glyph}</a>`
			: rel === "next" && latest
				? `<span class="cd-arrow" role="img" aria-label="The next day comes tomorrow" title="The next day comes tomorrow">${glyph}</span>`
				: `<span class="cd-arrow" aria-hidden="true">${glyph}</span>`;
		const meta = document.querySelector(".cd-bar .cd-meta");
		if (meta) {
			const step = document.createElement("nav");
			step.className = "cd-step"; step.setAttribute("aria-label", "Previous and next day");
			meta.replaceWith(step);
			step.append(document.createRange().createContextualFragment(arrow(prev, "prev", "‹")), meta, document.createRange().createContextualFragment(arrow(next, "next", "›")));
		}
		// phones: everything the thumb needs at the bottom: previous day, all days, share, next day
		const bar = document.createElement("nav");
		bar.className = "cd-daynav"; bar.setAttribute("aria-label", "Previous day, all days, share, next day");
		bar.innerHTML = (prev ? `<a href="${prev.path}" rel="prev"><span aria-hidden="true">‹</span> ${shortDate(prev.date)}</a>` : `<span></span>`)
			+ `<a href="/" class="all">All days</a>`
			+ `<button type="button" class="share" data-open="cd-share">Share</button>`
			+ (next ? `<a href="${next.path}" rel="next">${shortDate(next.date)} <span aria-hidden="true">›</span></a>`
				: latest ? `<span class="soon">Tomorrow</span>` : `<span></span>`);
		document.body.append(bar);

		// [ and ] step to the previous and the next day from anywhere on the page: the arrow keys belong to
		// the chart. Not while the reader types or chooses in a field, or with the share panel open.
		document.addEventListener("keydown", e => {
			const d = e.key === "[" ? prev : e.key === "]" ? next : null;
			if (!d || e.defaultPrevented || e.metaKey || (e.ctrlKey && !e.altKey) || document.querySelector("dialog[open]")) return;
			if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
			e.preventDefault(); location.href = d.path;
		});
		// The neighbours' pages are fetched ahead once this one has loaded, so a step does not wait for
		// them: only the page itself, a few kilobytes, and not for a reader who asked to save data.
		const ahead = () => {
			if (navigator.connection && navigator.connection.saveData) return;
			for (const d of [prev, next]) if (d) {
				const l = document.createElement("link");
				if (l.relList && l.relList.supports && l.relList.supports("prefetch")) { l.rel = "prefetch"; l.href = d.path; document.head.append(l); }
				else fetch(d.path, { priority: "low" }).catch(() => {});   // Safari has no prefetch: this fills its cache instead
			}
		};
		if (document.readyState === "complete") ahead(); else addEventListener("load", ahead, { once: true });
	}

	if (day) {
		const share = panel("cd-share", "Share", `
			<section><h2>Share this view</h2><p class="cd-share-view"></p></section>
			<ul class="cd-list">
				<li><button data-act="copy" autofocus><span class="n">link</span><span>Copy link</span></button></li>
				${navigator.share ? '<li><button data-act="native"><span class="n">send</span><span>Share…</span></button></li>' : ""}
				<li><button data-act="png-tall"><span class="n">4:5</span><span>Download image, portrait</span></button></li>
				<li><button data-act="png-wide"><span class="n">16:9</span><span>Download image, wide</span></button></li>
			</ul>
			<section><h2>Follow</h2><ul class="cd-list">${CD.follow.map(f => `<li><a href="${f.href}"><span class="n">${f.n}</span><span>${f.label}</span></a></li>`).join("")}</ul></section>`);

		share.addEventListener("click", async e => {
			const b = e.target.closest("[data-act]"); if (!b) return;
			const act = b.dataset.act;
			if (act === "copy") {
				try { await navigator.clipboard.writeText(shareUrl()); CD.toast("Link copied"); }
				catch { prompt("Copy this link", shareUrl()); }
			} else if (act === "native") {
				try {
					const blob = await render(1080, 1350);
					const file = new File([blob], fileName(), { type: "image/png" });
					const data = { title: day ? day.title : document.title, url: shareUrl() };
					if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
					await navigator.share(data);
				} catch (err) { if (err && err.name !== "AbortError") CD.toast("Could not share"); }
			} else {
				const [w, h] = act === "png-tall" ? [1080, 1350] : [1600, 900];
				const blob = await render(w, h);
				const a = document.createElement("a");
				a.href = URL.createObjectURL(blob); a.download = fileName(w > h ? "wide" : "portrait");
				a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
				CD.toast("Image saved");
			}
		});

		// ---------- the heart ----------
		// A private like. A tap fills the heart and tells heart.casualdata.com (tools/heart), which adds
		// it to the day's count; a second tap takes it back. Readers never see a number: the owner reads
		// the counts with tools/heart/hearts.sh. Like the reader counter, only the real site sends, never
		// a local preview or an automated browser. This browser remembers the days it liked, so the
		// heart is still filled on a return visit.
		if (!day.draft) {
			const KEY = "cd-hearts", LIKE = "https://heart.casualdata.com/like";
			let mem = [];
			const liked = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return mem; } };
			const keep = list => { mem = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
			const send = delta => {
				if (location.hostname !== "casualdata.com" || navigator.webdriver) return;
				const body = JSON.stringify({ day: id, delta });
				try { if (navigator.sendBeacon && navigator.sendBeacon(LIKE, body)) return; } catch {}
				fetch(LIKE, { method: "POST", body, mode: "no-cors", keepalive: true }).catch(() => {});
			};
			const heart = document.createElement("button");
			heart.type = "button"; heart.className = "cd-btn cd-heart"; heart.setAttribute("aria-label", "Like this day");
			heart.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10.4C3.2 8.3 1 6.6 1 4.4 1 2.9 2.1 1.8 3.5 1.8c1.1 0 1.9.6 2.5 1.5.6-.9 1.4-1.5 2.5-1.5C9.9 1.8 11 2.9 11 4.4c0 2.2-2.2 3.9-5 6z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg><span class="label">Like</span>`;
			const show = on => heart.setAttribute("aria-pressed", on ? "true" : "false");
			show(liked().includes(id));
			heart.addEventListener("click", () => {
				const list = liked(), on = !list.includes(id);
				keep(on ? [...list, id] : list.filter(d => d !== id));
				show(on); send(on ? 1 : -1);
				heart.classList.remove("pop");
				if (on) { void heart.offsetWidth; heart.classList.add("pop"); }
			});
			const actions = document.querySelector(".cd-bar .cd-actions");
			if (actions) actions.insertBefore(heart, actions.querySelector("[data-open='cd-share']"));
		}
	}

	document.addEventListener("click", e => {
		const t = e.target.closest("[data-open]");
		const panelEl = t && document.getElementById(t.dataset.open);
		if (!panelEl) return;
		// the share panel says which reading the link and the image will carry
		const view = panelEl.querySelector(".cd-share-view");
		if (view) {
			const r = CD.exporter && CD.exporter.readout ? CD.exporter.readout() : null;
			view.innerHTML = r ? `The link and the image show <b></b>.` : "The link and the image show this view.";
			if (r) view.querySelector("b").textContent = r[0].replace(/\.$/, "");   // a reading that is a sentence ends itself; the line here has the full stop
		}
		panelEl.showModal();
	});

	const fileName = (kind = "") => `casualdata-${id || "today"}${kind ? "-" + kind : ""}.png`;

	// ---------- PNG export ----------
	// The wordmark files carry only a viewBox; they get a pixel size before drawing, since some browsers
	// draw a size-less SVG into a canvas at the wrong scale.
	const WORDMARK_RATIO = 5097.6 / 980.7;   // the mark-and-name file's viewBox
	const marks = {};
	const wordmarkImage = dark => marks[dark] || (marks[dark] = fetch(dark ? "/kit/wordmark.svg" : "/kit/wordmark-light.svg")
		.then(r => r.text())
		.then(svg => new Promise(res => {
			const img = new Image();
			img.onload = () => res(img); img.onerror = () => res(null);
			img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.replace("<svg ", '<svg width="1040" height="200" '));
		}))
		.catch(() => null));
	// the day's title as a headline, for an image whose drawing carries none: lines as even as they
	// can be, so no word is left alone on the last one
	function headline(ctx, text, w) {
		const wrap = max => {
			const out = [];
			for (const word of text.split(" ")) {
				const t = out.length ? out[out.length - 1] + " " + word : word;
				if (out.length && ctx.measureText(t).width <= max) out[out.length - 1] = t; else out.push(word);
			}
			return out;
		};
		const n = wrap(w).length;
		let lo = w * 0.4, hi = w;
		for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; wrap(m).length > n ? lo = m : hi = m; }
		return wrap(hi);
	}
	async function render(W, H, opts = {}) {
		await document.fonts.ready;
		// a day whose drawing needs images (a relief map, a photo) says when they are in, so an image shared
		// in the first instant is the finished one
		if (CD.exporter && CD.exporter.ready) await CD.exporter.ready();
		const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
		const ctx = cv.getContext("2d");
		const u = Math.min(W, H) / 1080;          // unit scale
		const p = Math.round(56 * u);
		ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);

		// the foot, the same on every image: the logo (mark, then name) at the left and the date at the
		// right. Each is said once: the name and the date together are the day's address.
		const fy = H - p, mh = Math.round(38 * u);
		const mark = await wordmarkImage(C.dark);
		if (mark) ctx.drawImage(mark, p, fy - mh * 0.7, mh * WORDMARK_RATIO, mh);   // the name's baseline sits 0.7 down the file
		ctx.textBaseline = "alphabetic";
		ctx.font = `400 ${22 * u}px ${C.mono}`;
		ctx.fillStyle = C.ink;
		// without the wordmark image the name is written out, so the image never goes unsigned
		if (!mark) ctx.fillText("casualdata.com", p, fy);
		ctx.textAlign = "right"; ctx.fillStyle = C.ink2;
		ctx.fillText(day ? fmtDate(day.date).toUpperCase() : "", W - p, fy);
		ctx.textAlign = "left";

		// the day's title, where it is asked for and the drawing has no sentence of its own: the size
		// and leading the other days' sentences take in a portrait image
		let top = p;
		if (opts.title && day && CD.exporter && CD.exporter.noTitle) {
			const fs = 54 * u;
			ctx.font = `600 ${fs}px ${C.sans}`; ctx.fillStyle = C.ink;
			const lines = headline(ctx, day.title, W - 2 * p);
			lines.forEach((l, i) => ctx.fillText(l, p, p + fs * 0.86 + i * fs * 1.12));
			top = p + lines.length * fs * 1.12 + 30 * u;
		}

		// everything else is the visualization
		if (CD.exporter) { ctx.save(); CD.exporter.draw(ctx, p, top, W - 2 * p, fy - 44 * u - top, u); ctx.restore(); }
		return new Promise(r => cv.toBlob(r, "image/png"));
	}
	CD.render = render;

	// ---------- the film (since 30 Nov 2026) ----------
	// A day with <body data-film="0:48"> also has a motion film of the same story: /<date>/film-wide.mp4 and
	// film-tall.mp4 (web encodes, with film-wide.webp and film-tall.webp as posters; since 9 Dec 2026 they carry a
	// spoken voice, so the film plays with its sound: the reader's press on Film is what starts it, and a reader who
	// mutes it stays muted on every day; a browser that refuses sound gets the film muted, with the controls there). The chart stays the
	// default; a Map · Film switch under the dek swaps the stage to the film. A wide stage gets the 16:9 cut beside
	// the title, a tall one the 9:16 cut, the element sized to the film so the player's controls sit on the picture.
	// Nothing is fetched until the reader asks. data-film-label, if set, is the video's aria-label. Going back to the
	// chart fires "cd:chart" on the stage, for a day that needs to repaint.
	// Since 5 Dec 2026 the two .mp4 cuts live in Cloudflare R2 at media.casualdata.com/<date>/ (git-ignored here,
	// so the site stays under GitHub Pages' 1 GB); the posters stay in the day's folder. Anywhere but casualdata.com
	// (a local preview) the page plays the copies in the day's own folder.
	const revision = document.body.dataset.filmRevision || "";
	const subdir = /^[a-z0-9-]+$/.test(revision) ? revision + "/" : "";
	const filmAt = location.hostname === "casualdata.com" && id ? `https://media.casualdata.com/${id}/${subdir}` : "";
	const filmLen = document.body.dataset.film, filmStage = document.querySelector(".cd-stage"), dek = document.querySelector(".cd-head .cd-dek");
	if (filmLen && filmStage && dek) {
		const chartName = document.body.dataset.filmChart || "Chart";
		const sw = document.createElement("p");
		sw.className = "cd-view"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "View");
		sw.innerHTML = `<button type="button" data-view="chart" aria-pressed="true"></button><span aria-hidden="true">·</span><button type="button" data-view="film" aria-pressed="false" aria-controls="cd-film">Film <span class="dur"></span></button>`;
		sw.firstChild.textContent = chartName; sw.querySelector(".dur").textContent = filmLen;
		dek.after(sw);
		const film = document.createElement("video");
		film.id = "cd-film"; film.hidden = true; film.controls = true; film.preload = "none";
		film.setAttribute("playsinline", "");
		film.setAttribute("aria-label", document.body.dataset.filmLabel || `A film of the same story, ${filmLen} long.`);
		// quiet: what the reader last chose (the mute button in the player's own controls), kept across days
		let quiet = false; try { quiet = localStorage.getItem("cd-film-muted") === "1"; } catch (e) {}
		film.muted = quiet;
		film.addEventListener("volumechange", () => {
			if (film.muted !== quiet) { quiet = film.muted; try { localStorage.setItem("cd-film-muted", quiet ? "1" : "0"); } catch (e) {} }
		});
		filmStage.appendChild(film);
		const views = sw.querySelectorAll("button"), still = matchMedia("(prefers-reduced-motion: reduce)");
		const local = document.body.hasAttribute("data-film-local");
		const retry = document.createElement("button");
		retry.hidden = true;
		retry.type = "button";
		retry.style.cssText = "position:absolute;transform:translate(-50%,-50%);background:#111;color:white;border:2px solid white;border-radius:32px;padding:14px 22px;cursor:pointer;font:500 17px var(--sans);white-space:nowrap";
		filmStage.append(retry);
		let backup = "", timer, request = 0;
		const prompt = label => {
			clearTimeout(timer);
			retry.textContent = label;
			retry.hidden = film.hidden || !label;
		};
		const play = () => {
			const token = ++request;
			prompt("");
			timer = setTimeout(() => {
				if (token === request && !film.hidden && film.readyState < 3) recover();
			}, 8000);
			film.play().catch(err => {
				if (token !== request || film.hidden || err.name === "AbortError") return;
				if (err.name === "NotAllowedError") prompt("▶ Play film");
				else if (film.error) prompt("Retry film");
				else recover();
			});
		};
		function recover() {
			if (film.hidden) return;
			if (!backup) { prompt("Retry film"); return; }
			const t = film.currentTime;
			film.src = backup;
			backup = "";
			if (t) film.currentTime = t;
			play();
		}
		film.addEventListener("error", recover);
		film.addEventListener("playing", () => prompt(""));
		retry.onclick = () => {
			if (film.error || (!film.paused && film.readyState < 3)) film.load();
			play();
		};
		const place = () => {
			const h = CD.headBox(filmStage), left = h ? Math.round(h.x + h.w + 24) : 0, gut = h ? Math.max(0, Math.round(h.x)) : 0;
			const r = filmStage.getBoundingClientRect(), aw = r.width - left - gut, ah = r.height;
			const cut = aw / ah >= 1 ? "wide" : "tall", a = cut === "wide" ? 16 / 9 : 9 / 16;
			const w = Math.min(aw, ah * a), fh = w / a;
			Object.assign(film.style, { left: Math.round(left + (aw - w) / 2) + "px", top: Math.round((ah - fh) / 2) + "px", width: Math.round(w) + "px", height: Math.round(fh) + "px" });
			retry.style.left = Math.round(left + aw / 2) + "px";
			retry.style.top = Math.round(ah / 2) + "px";
			if (film.dataset.cut !== cut) {
				const t = film.currentTime || 0, playing = !film.paused;
				film.dataset.cut = cut; film.poster = `film-${cut}.webp`; const name = `film-${cut}.mp4`;
				backup = local && filmAt ? filmAt + name : "";
				film.src = local ? name : filmAt + name;
				if (t) film.currentTime = t;
				if (playing) play();
			}
		};
		const show = on => {
			document.body.classList.toggle("film", on);
			views.forEach(b => b.setAttribute("aria-pressed", (b.dataset.view === "film") === on ? "true" : "false"));
			film.hidden = !on;
			if (on) { place(); if (!still.matches) play(); else prompt("▶ Play film"); film.focus(); }
			else { ++request; prompt(""); film.pause(); const c = filmStage.querySelector("canvas"); if (c) c.focus(); filmStage.dispatchEvent(new Event("cd:chart")); }
		};
		views.forEach(b => b.addEventListener("click", () => { const on = b.dataset.view === "film"; if (on === film.hidden) show(on); else if (on && film.paused) retry.click(); }));
		film.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); show(false); } });
		new ResizeObserver(() => { if (!film.hidden) place(); }).observe(filmStage);
	}
})();
