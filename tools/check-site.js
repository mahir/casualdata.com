// Checks the whole site before a push: every day and every archive page still opens. Every day loads the
// same code from kit/, so a change there can break a day published weeks ago. It needs Playwright and no
// server (it runs its own):
//   node tools/check-site.js                                  (a machine with Playwright installed)
//   NODE_PATH=.daily/node_modules node tools/check-site.js    (the owner's Mac)
// .github/workflows/check.yml runs it on every push to main and every pull request.
//
// It fails (exit 1) on:
//   - a script error, a missing file, sideways scroll or a share image that can't be made, at phone and
//     desktop size
//   - a day that asks another site for anything
//   - a link, picture or stylesheet address that points at no file in the repo
//   - a ?v= stamp that doesn't match its file: run python3 tools/seo.py
// It can't see a label over another, a wrong number, or a fault that only Safari has.
const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const SITE = "https://casualdata.com";
const SIZES = [["phone", 390, 844], ["desktop", 1440, 900]];
// two unlinked archive pages are drawn by libraries on other sites, which this check blocks
const SKIP = ["extra/secim2011/googlegeo.html", "extra/tbmmtweets/index.html"];
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const problems = [];

// what is committed or about to be: git-ignored files are not on the site, so a link to one is broken
const files = new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
	.split("\0").filter(f => f && fs.existsSync(path.join(root, f))));
const isDay = f => /^\d{4}-\d\d-\d\d\//.test(f);
const dir = f => f.replace(/index\.html$/, "");

// ---------- the addresses in the files ----------
function checkAddresses() {
	for (const file of files) {
		if (!/\.(html|css)$/.test(file)) continue;
		const text = read(file).replace(/<!--(?! seo)[\s\S]*?-->/g, "");
		const refs = [...text.matchAll(/\b(?:href|src|poster)="([^"]+)"/g), ...text.matchAll(/url\(["']?([^"')]+)/g)].map(m => m[1]);
		for (const [, set] of text.matchAll(/\bsrcset="([^"]+)"/g)) refs.push(...set.split(",").map(s => s.trim().split(/\s/)[0]));
		for (const ref of refs) {
			const [address, query = ""] = ref.replace(/&amp;/g, "&").replace(SITE, "").split("#")[0].split("?");
			if (!address || /^([a-z][a-z+.-]*:|\/\/)/i.test(address) || address.includes("${")) continue;
			let target;
			try { target = path.posix.join(address[0] === "/" ? "." : path.posix.dirname(file), decodeURIComponent(address)); }
			catch { problems.push(`${file}: unreadable address ${ref}`); continue; }
			const found = [target, path.posix.join(target, "index.html")].find(f => files.has(f));
			// a link to a folder with no page of its own is a 404 on Pages too
			if (!found) { problems.push(`${file}: ${ref} is not in the repo`); continue; }
			const stamp = (query.match(/^v=([0-9a-f]{8})$/) || [])[1];
			if (stamp && isDay(file) && stamp !== crypto.createHash("sha1").update(fs.readFileSync(path.join(root, found))).digest("hex").slice(0, 8))
				problems.push(`${file}: the stamp on ${address} is old; run python3 tools/seo.py`);
		}
	}
}

// ---------- the pages in a browser ----------
const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", webp: "image/webp", png: "image/png", jpg: "image/jpeg", gif: "image/gif", woff2: "font/woff2" };
const server = http.createServer((req, res) => {
	let file;
	try { file = path.posix.join(".", decodeURIComponent(new URL(req.url, "http://localhost").pathname)); } catch { file = ""; }
	if (!files.has(file)) file = path.posix.join(file, "index.html");
	if (!files.has(file)) { res.writeHead(404).end(); return; }
	res.writeHead(200, { "Content-Type": TYPES[path.extname(file).slice(1).toLowerCase()] || "application/octet-stream" });
	fs.createReadStream(path.join(root, file)).pipe(res);
});

async function checkPage(browser, base, file, [size, width, height]) {
	const found = new Set();
	const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
	try {
		// nothing leaves this machine, so a slow or blocked outside site can't fail the check
		await context.route(url => url.origin !== base, route => {
			if (isDay(file)) found.add(`asks another site for ${route.request().url()}`);
			return route.abort();
		});
		const page = await context.newPage();
		page.on("pageerror", e => found.add(`script error: ${e.message}`));
		page.on("response", r => { if (r.status() >= 400) found.add(`${r.status()} for ${r.url().replace(base, "")}`); });
		await page.goto(`${base}/${dir(file)}`, { waitUntil: "load", timeout: 30000 });
		await page.waitForTimeout(400);       // the first drawing waits for the fonts
		const seen = await page.evaluate(async day => {
			const out = { over: document.documentElement.scrollWidth - innerWidth };
			if (day) try {
				if (!window.CD || !CD.exporter) out.share = "the day sets no CD.exporter";
				else if (!await CD.render(540, 675)) out.share = "it came out empty";
			} catch (e) { out.share = e.message; }
			return out;
		}, isDay(file));
		if (seen.over > 0) found.add(`scrolls sideways by ${seen.over}px`);
		if (seen.share) found.add(`no share image: ${seen.share}`);
	} catch (e) {
		found.add(`did not open: ${e.message.split("\n")[0]}`);
	} finally { await context.close(); }
	for (const f of found) problems.push(`/${dir(file)} (${size}): ${f}`);
}

(async () => {
	checkAddresses();
	const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE + "/", "")).map(u => u === "" || u.endsWith("/") ? u + "index.html" : u);
	const pages = [...new Set([...listed, "404.html", ...[...files].filter(f => /^[^/]+\/index\.html$/.test(f) && isDay(f))])].filter(f => !SKIP.includes(f));
	await new Promise(ok => server.listen(0, "127.0.0.1", ok));
	const base = `http://127.0.0.1:${server.address().port}`;
	const browser = await chromium.launch();
	const jobs = pages.flatMap(p => SIZES.map(s => [p, s]));
	await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await checkPage(browser, base, ...jobs.shift()); }));
	await browser.close();
	server.closeAllConnections(); server.close();
	problems.sort().forEach(p => console.log("FAIL  " + p));
	console.log(`${pages.length} pages at ${SIZES.length} sizes, ${problems.length} problem${problems.length === 1 ? "" : "s"}`);
	process.exitCode = problems.length ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });
