// Renders each day's link-preview image, /YYYY-MM-DD/card.png (1200×630, day theme),
// with the page's own share-image code (CD.render), so the card matches the PNG a
// reader downloads. Run from the repo root with a local server on port 8000:
//   python3 -m http.server 8000 &  node tools/cards.js [YYYY-MM-DD ...]
// With no dates it renders every day in kit/days.js, drafts included.
// It also writes the home grid's pictures when cwebp is installed: thumb.webp (720×480) and
// thumb-1200.webp (1200×800) by day, thumb-night.webp and thumb-night-1200.webp by night, and for
// the newest day's large tile lead.webp and lead-night.webp (1440×960). A picture is the day's
// chart as its own page draws it on a small screen, so it keeps its numbers and labels at a size
// that reads in a tile, and has no headline, source line, logo or date, which the tile's caption
// or the page already say (see thumbs() below). With --thumbs it writes only these.
// And the Instagram image, /YYYY-MM-DD/ig.jpg (1080×1440, 3:4, day theme, JPEG because the
// Instagram API takes only JPEG; tools/instagram.js posts it). With --ig it writes only ig.jpg.
// The few days whose drawing carries no sentence (noTitle on their exporter) get the day's title
// written above the drawing in this image only.
// A card over 300 KB is written again as a palette PNG, the same picture under the same name (see
// squeeze() below): link previews drop a heavy image. With --squeeze it renders nothing and only does
// that to the cards already in the day folders.
const fs = require("fs");
const path = require("path");
const os = require("os");
const zlib = require("zlib");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const base = process.env.CD_BASE || "http://localhost:8000";
// Instagram shows 3:4 full screen and in the profile grid. Meta's API reference still lists 4:5
// as the tallest it publishes; if it refuses 3:4, use 1080×1350 here.
const IG_W = 1080, IG_H = 1440;

// The home grid's picture is the page's own canvas, not the share image: the day page is opened
// with the bar, the title block and the foot taken away, the page margin set to nothing and the
// chart's stage fixed at a small size, so the chart lays itself out as it does on a phone: fewer
// labels, each large enough to read when the picture is a tile. Motion is reduced so the chart is
// caught in its finished state, and the page's ground is cleared, so the picture is clear wherever
// the chart itself paints nothing.
// Two sizes. A tile's picture is laid out 480×320 CSS pixels, at 2.5 device pixels each. The newest
// day's tile is about twice as wide, so its picture is laid out 720×480, at 2: more of the chart's
// detail, at the same reading size. Only the newest published day (and any draft after it) keeps
// its lead pictures; older ones are deleted at the end of a run.
const SIZES = [{ w: 480, h: 320, dpr: 2.5, lead: false }, { w: 720, h: 480, dpr: 2, lead: true }];
const thumbCss = (w, h) => `
	:root { --gut: 0px !important; }
	html, body { background: transparent !important; }
	.cd-bar, .cd-head, .cd-foot, .cd-step, .cd-toast { display: none !important; }
	.cd-stage { position: fixed !important; left: 0 !important; top: 400px !important; width: ${w}px !important; height: ${h}px !important; margin: 0 !important; }
	.cd-stage canvas { cursor: default !important; }`;

// ---------- a light card ----------
// A link preview shows the card only if the file is light enough: WhatsApp's documentation asks for
// under 600 KB, and people who publish there report images over 300 KB being dropped. A chart in flat
// colours is well under that as rendered and is left exactly as it is. A card with a relief map, a
// photo or a lit 3D scene can pass a megabyte in full colour, so a card over CARD_MAX is written again
// with a palette: 256 colours, then 128 and 64 while it is still too heavy. Same picture, same name.
const CARD_MAX = 300 * 1024;

// Median cut. The image's own colours, each with its count of pixels, go in one box; the box with the
// widest spread for its weight is cut in two at the middle pixel along its longest side, until there
// are `max` boxes. A box's colour is the mean of its pixels. Returns the palette and each pixel's index.
function quantize(px, max) {
	const count = new Map();
	for (let i = 0; i < px.length; i += 4) { const k = px[i] << 16 | px[i + 1] << 8 | px[i + 2]; count.set(k, (count.get(k) || 0) + 1); }
	const box = list => {
		const lo = [255, 255, 255], hi = [0, 0, 0]; let n = 0;
		for (const c of list) { for (let j = 0; j < 3; j++) { if (c[j] < lo[j]) lo[j] = c[j]; if (c[j] > hi[j]) hi[j] = c[j]; } n += c[3]; }
		const ax = [0, 1, 2].reduce((a, j) => hi[j] - lo[j] > hi[a] - lo[a] ? j : a, 0);
		return { list, n, ax, range: hi[ax] - lo[ax] };
	};
	const boxes = [box([...count].map(([k, n]) => [k >> 16, k >> 8 & 255, k & 255, n]))];
	while (boxes.length < max) {
		let at = -1, most = 0;
		boxes.forEach((b, i) => { const v = b.range * Math.sqrt(b.n); if (v > most) { most = v; at = i; } });
		if (at < 0) break;   // every box is one colour: the image has fewer colours than the palette
		const b = boxes[at]; b.list.sort((p, q) => p[b.ax] - q[b.ax]);
		let cut = 0, seen = 0;
		while (cut < b.list.length - 1 && seen + b.list[cut][3] <= b.n / 2) seen += b.list[cut++][3];
		cut = Math.max(1, cut);
		boxes.splice(at, 1, box(b.list.slice(0, cut)), box(b.list.slice(cut)));
	}
	const pal = [], where = new Map();
	boxes.forEach((b, i) => {
		const sum = [0, 0, 0];
		for (const c of b.list) { for (let j = 0; j < 3; j++) sum[j] += c[j] * c[3]; where.set(c[0] << 16 | c[1] << 8 | c[2], i); }
		pal.push(...sum.map(v => Math.round(v / b.n)));
	});
	const idx = Buffer.alloc(px.length / 4);
	for (let i = 0, j = 0; i < px.length; i += 4, j++) idx[j] = where.get(px[i] << 16 | px[i + 1] << 8 | px[i + 2]);
	return { pal: Buffer.from(pal), idx };
}

// A PNG with a palette: 8 bits a pixel, every line unfiltered, which is what packs flat colour best.
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function palettePng(w, h, pal, idx) {
	const chunk = (type, data) => {
		const body = Buffer.concat([Buffer.from(type, "latin1"), data]), out = Buffer.alloc(body.length + 8);
		let c = 0xFFFFFFFF; for (const v of body) c = CRC[(c ^ v) & 255] ^ (c >>> 8);
		out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE((c ^ 0xFFFFFFFF) >>> 0, body.length + 4);
		return out;
	};
	const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 3;
	const lines = Buffer.alloc((w + 1) * h);
	for (let y = 0; y < h; y++) idx.copy(lines, y * (w + 1) + 1, y * w, (y + 1) * w);
	return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("PLTE", pal),
		chunk("IDAT", zlib.deflateSync(lines, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// Writes /<date>/card.png again with a palette if it is over CARD_MAX. `page` is any page open on the
// site: it reads the file's pixels, since Node has no PNG reader of its own.
async function squeeze(page, d) {
	const file = path.join(root, d, "card.png");
	if (!fs.existsSync(file)) return;
	const before = fs.statSync(file).size, kb = n => Math.round(n / 1024) + " KB";
	if (before <= CARD_MAX) return;
	const { w, h, b64 } = await page.evaluate(async url => {
		const bmp = await createImageBitmap(await (await fetch(url, { cache: "no-store" })).blob());
		const cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height;
		const ctx = cv.getContext("2d"); ctx.drawImage(bmp, 0, 0);
		const data = ctx.getImageData(0, 0, bmp.width, bmp.height).data;
		let s = ""; for (let i = 0; i < data.length; i += 0x8000) s += String.fromCharCode.apply(null, data.subarray(i, i + 0x8000));
		return { w: bmp.width, h: bmp.height, b64: btoa(s) };
	}, `${base}/${d}/card.png`);
	const px = Buffer.from(b64, "base64");
	for (let i = 3; i < px.length; i += 4) if (px[i] !== 255) { console.warn(`${file}: ${kb(before)}, left as it is (it is see-through in places)`); return; }
	let out, colours;
	for (colours of [256, 128, 64]) { const q = quantize(px, colours); out = palettePng(w, h, q.pal, q.idx); if (out.length <= CARD_MAX) break; }
	if (out.length >= before) return;
	fs.writeFileSync(file, out);
	console.log(`${file}: ${kb(before)} to ${kb(out.length)}, ${colours} colours` + (out.length > CARD_MAX ? `, still over ${kb(CARD_MAX)}: check its link preview` : ""));
}

(async () => {
	const igOnly = process.argv.includes("--ig"), thumbsOnly = process.argv.includes("--thumbs"), squeezeOnly = process.argv.includes("--squeeze");
	let dates = process.argv.slice(2).filter(a => !a.startsWith("--"));
	if (!dates.length) {
		const src = fs.readFileSync(path.join(root, "kit/days.js"), "utf8");
		dates = [...src.matchAll(/date: "(\d{4}-\d{2}-\d{2})"/g)].map(m => m[1]);
	}
	const browser = await chromium.launch();
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	for (const size of SIZES) size.page = await (await browser.newContext({ viewport: { width: 800, height: 1000 }, deviceScaleFactor: size.dpr, reducedMotion: "reduce" })).newPage();
	if (squeezeOnly) {
		await page.goto(`${base}/robots.txt`);
		for (const d of dates) await squeeze(page, d);
		await browser.close();
		return;
	}
	for (const d of dates) {
		const errors = [];
		page.removeAllListeners("pageerror");
		page.on("pageerror", e => errors.push(e.message));
		const shot = async (theme, w = 1200, h = 630, type = "image/png", opts = {}) => {
			await page.goto(`${base}/${d}/?theme=${theme}`, { waitUntil: "networkidle" });
			await page.waitForFunction(() => window.CD && CD.exporter && CD.render);
			const b64 = await page.evaluate(async ([w, h, type, opts]) => {
				let blob = await CD.render(w, h, opts);
				if (type !== "image/png") {
					const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
					cv.getContext("2d").drawImage(await createImageBitmap(blob), 0, 0);
					blob = await new Promise(r => cv.toBlob(r, type, 0.92));
				}
				const buf = new Uint8Array(await blob.arrayBuffer());
				let s = ""; for (const c of buf) s += String.fromCharCode(c);
				return btoa(s);
			}, [w, h, type, opts]);
			return Buffer.from(b64, "base64");
		};
		// the home grid's pictures: the page's own chart at a small size, in each theme
		const thumbs = async () => {
			try {
				for (const size of SIZES) for (const [theme, night] of [["light", ""], ["dark", "-night"]]) {
					const pg = size.page;
					await pg.goto(`${base}/${d}/?theme=${theme}`, { waitUntil: "networkidle" });
					await pg.waitForFunction(() => window.CD && CD.exporter);
					await pg.addStyleTag({ content: thumbCss(size.w, size.h) });
					await pg.evaluate(() => document.fonts.ready);
					await pg.waitForTimeout(1500);   // the chart redraws at its new size, and any opening motion ends
					const png = path.join(os.tmpdir(), `cd-${d}-${size.lead ? "lead" : "thumb"}${night}.png`);
					await pg.locator(".cd-stage").screenshot({ path: png, omitBackground: true });
					const q = ["-quiet", "-q", "86", "-alpha_q", "100", "-sharp_yuv", "-m", "6"];
					if (size.lead) execFileSync("cwebp", [...q, png, "-o", path.join(root, d, `lead${night}.webp`)]);
					else {
						execFileSync("cwebp", [...q, "-resize", "720", "0", png, "-o", path.join(root, d, `thumb${night}.webp`)]);
						execFileSync("cwebp", [...q, png, "-o", path.join(root, d, `thumb${night}-1200.webp`)]);
					}
				}
			} catch (e) { console.warn("thumbnails skipped (is cwebp installed?):", e.message); }
		};
		const done = f => console.log(f, errors.length ? "errors: " + errors.join("; ") : "");
		if (thumbsOnly) { await thumbs(); done(path.join(root, d, "thumb*.webp")); continue; }
		const ig = path.join(root, d, "ig.jpg");
		// on Instagram the image stands alone, so a day whose drawing has no sentence gets its title
		fs.writeFileSync(ig, await shot("light", IG_W, IG_H, "image/jpeg", { title: true }));
		if (igOnly) { done(ig); continue; }
		const out = path.join(root, d, "card.png");
		fs.writeFileSync(out, await shot("light"));
		await squeeze(page, d);
		await thumbs();
		done(out);
	}
	await browser.close();
	// the lead pictures belong to the newest published day (and drafts after it) only
	const entries = fs.readFileSync(path.join(root, "kit/days.js"), "utf8").split(/\n\t\{/).slice(1)
		.map(e => ({ date: (e.match(/date: "(\d{4}-\d{2}-\d{2})"/) || [])[1], draft: /draft:\s*true/.test(e) })).filter(e => e.date);
	const newest = entries.filter(e => !e.draft).map(e => e.date).sort().pop();
	for (const e of entries) if (newest && e.date < newest) for (const f of ["lead.webp", "lead-night.webp"]) fs.rmSync(path.join(root, e.date, f), { force: true });
})();
