// The figures of 27 Dec 2026: flat drawn women, front view, feet at (x, y), h tall. look(seed, red) gives each one her own hair and clothes.
window.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
window.body = (c) => { // whole silhouette, unit 100
	c.beginPath(); c.moveTo(-5, -75); c.bezierCurveTo(-13, -74, -16, -71, -17, -63); c.lineTo(-19, -38); c.lineTo(-13, -36); c.lineTo(-12.5, -30); c.lineTo(-10.5, 0); c.lineTo(10.5, 0); c.lineTo(12.5, -30); c.lineTo(13, -36); c.lineTo(19, -38); c.lineTo(17, -63); c.bezierCurveTo(16, -71, 13, -74, 5, -75); c.closePath(); };
window.hairBack = (c, k) => { c.beginPath();
	if (k === 0) { c.moveTo(-11.5, -88); c.bezierCurveTo(-13, -104, 13, -104, 11.5, -88); c.lineTo(12.5, -76); c.quadraticCurveTo(0, -72, -12.5, -76); }          // bob
	if (k === 1) { c.moveTo(-11, -88); c.bezierCurveTo(-13, -104, 13, -104, 11, -88); c.lineTo(13, -60); c.quadraticCurveTo(0, -56, -13, -60); }              // long
	if (k === 2) { c.arc(0, -103, 5.6, 0, 7); c.moveTo(-10.6, -88); c.bezierCurveTo(-12, -103, 12, -103, 10.6, -88); c.lineTo(8, -80); c.lineTo(-8, -80); }       // bun
	if (k === 3) { c.moveTo(-10.6, -88); c.bezierCurveTo(-12, -103, 12, -103, 10.6, -88); c.lineTo(8, -80); c.bezierCurveTo(19, -84, 20, -68, 15, -58); c.bezierCurveTo(12, -66, 9, -72, 4, -80); c.lineTo(-8, -80); } // side ponytail
	if (k === 4) { c.moveTo(-10.8, -84); c.bezierCurveTo(-14, -105, 14, -105, 10.8, -84); c.lineTo(8, -80); c.lineTo(-8, -80); }                          // short
	if (k === 5) { c.moveTo(-11, -90); c.bezierCurveTo(-13, -105, 13, -105, 11, -90); c.bezierCurveTo(18, -86, 12, -80, 17, -74); c.bezierCurveTo(20, -66, 12, -62, 7, -64); c.lineTo(-7, -64); c.bezierCurveTo(-12, -62, -20, -66, -17, -74); c.bezierCurveTo(-12, -80, -18, -86, -11, -90); } // waves
	c.closePath(); };
window.person = (c, x, y, h, o) => { c.save(); c.translate(x, y); c.scale(h / 100, h / 100); if (o.flip) c.scale(-1, 1);
	if (o.line) { const parts = [() => body(c), () => hairBack(c, o.style === 3 ? 4 : o.style), () => { c.beginPath(); c.ellipse(0, -88.4, 8.4, 9.6, 0, 0, 7); }, () => { c.beginPath(); c.rect(-5, -84, 10, 14); }];
		c.strokeStyle = o.line; c.lineWidth = 2 * (o.lw || 1.2) * 100 / h; c.lineJoin = "round"; c.fillStyle = o.fill;
		for (const p of parts) { p(); c.stroke(); } for (const p of parts) { p(); c.fill(); } c.restore(); return; }
	const f = (col, d) => { c.fillStyle = col; c.beginPath(); d(); c.fill(); };
	c.fillStyle = o.hair; hairBack(c, o.style); c.fill();
	f(o.legs, () => { c.moveTo(-12, -40); c.lineTo(12, -40); c.lineTo(10, -2); c.lineTo(1.8, -2); c.lineTo(0, -30); c.lineTo(-1.8, -2); c.lineTo(-10, -2); });
	f(o.shoe || o.hair, () => { c.roundRect(-11.5, -3.5, 9.5, 3.5, 1.5); c.roundRect(2, -3.5, 9.5, 3.5, 1.5); });
	f(o.skin, () => { c.ellipse(-16.8, -37, 2.6, 3.4, 0, 0, 7); c.moveTo(19, -37); c.ellipse(16.8, -37, 2.6, 3.4, 0, 0, 7); });
	// the coat, sweater or dress
	f(o.top, () => { c.moveTo(-5, -76); c.bezierCurveTo(-13, -75, -16, -71, -17, -63); c.lineTo(-19.6, -39); c.lineTo(-14, -38); c.lineTo(o.wear === 2 ? -15 : -12.5, o.wear === 2 ? -24 : -36); c.lineTo(o.wear === 2 ? 15 : 12.5, o.wear === 2 ? -24 : -36); c.lineTo(14, -38); c.lineTo(19.6, -39); c.lineTo(17, -63); c.bezierCurveTo(16, -71, 13, -75, 5, -76); });
	c.strokeStyle = o.shade; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-12.4, -63); c.lineTo(-13.4, -39); c.moveTo(12.4, -63); c.lineTo(13.4, -39); c.stroke();
	f(o.skin, () => { c.rect(-3.6, -82, 7.2, 8); c.moveTo(-3.6, -74.5); c.lineTo(3.6, -74.5); c.lineTo(0, -70.5); });
	if (o.wear === 0) { c.fillStyle = o.shade; c.beginPath(); c.roundRect(-5.6, -78, 11.2, 5, 2.4); c.fill(); }                     // roll neck
	if (o.wear === 1) { f(o.shirt, () => { c.moveTo(-5, -76); c.lineTo(5, -76); c.lineTo(1.2, -52); c.lineTo(-1.2, -52); }); f(o.skin, () => { c.moveTo(-3.4, -76.5); c.lineTo(3.4, -76.5); c.lineTo(0, -71); }); c.beginPath(); c.moveTo(0, -52); c.lineTo(0, -36); c.stroke(); } // open coat
	if (o.wear === 2) { c.beginPath(); c.moveTo(-12, -50); c.lineTo(12, -50); c.stroke(); }
	if (o.wear === 3) { f(o.shirt, () => { c.moveTo(-6.5, -77); c.lineTo(0, -71); c.lineTo(-4, -68); c.lineTo(-8, -74); c.moveTo(6.5, -77); c.lineTo(0, -71); c.lineTo(4, -68); c.lineTo(8, -74); }); } // collar
	f(o.skin, () => c.ellipse(0, -88.4, 8.4, 9.6, 0, 0, 7));
	c.fillStyle = o.hair; c.beginPath();                                                                                              // fringe
	if (o.fringe === 0) { c.moveTo(-9, -88); c.bezierCurveTo(-10, -102, 10, -102, 9, -88); c.quadraticCurveTo(7, -94, 4, -92.6); c.lineTo(-6, -92.6); c.quadraticCurveTo(-8, -92, -9, -88); }
	else if (o.fringe === 1) { c.moveTo(-9, -86); c.bezierCurveTo(-11, -102, 11, -102, 9, -86); c.quadraticCurveTo(8, -93, -2, -96.5); c.quadraticCurveTo(-7, -93, -9, -86); }
	else { c.moveTo(-9, -86); c.bezierCurveTo(-10, -102, 10, -102, 9, -86); c.quadraticCurveTo(6.5, -92, 0, -96.6); c.quadraticCurveTo(-6.5, -92, -9, -86); }
	c.fill();
	if (o.face !== false) { f(o.ink, () => { c.arc(-3.1, -87.6, .85, 0, 7); c.moveTo(4, -87.6); c.arc(3.1, -87.6, .85, 0, 7); });
		c.strokeStyle = o.ink; c.lineWidth = .8; c.lineCap = "round"; c.beginPath(); if (o.calm) c.arc(0, -86.4, 3.4, 1.05, Math.PI - 1.05); else c.arc(0, -84.4, 2, .35, Math.PI - .35); c.stroke();
		if (o.glasses) { c.beginPath(); c.arc(-3.3, -87.6, 2.6, 0, 7); c.moveTo(5.9, -87.6); c.arc(3.3, -87.6, 2.6, 0, 7); c.moveTo(-.7, -87.8); c.lineTo(.7, -87.8); c.stroke(); } }
	c.restore(); };
const HAIR = ["#1B1719", "#241C1C", "#33241F", "#4A3128", "#1F1B22", "#6B4632"], SKIN = ["#F3CDAE", "#EFC3A0", "#F6D6BC", "#E6B48F"];
const TOPS = [["#2F5D73", "#234757"], ["#E2A93B", "#C08A25"], ["#7FA08A", "#64856F"], ["#F2E6D2", "#D5C5AA"], ["#8E6C88", "#735470"], ["#3B3F58", "#2B2E43"], ["#C98F6B", "#A97250"], ["#9DB9C6", "#7E9BA9"]];
window.look = (seed, red) => { const r = rng(seed * 7919 + 13), pick = a => a[r() * a.length | 0]; r(); const t = pick(TOPS), k = ["#E8341C", "#B92411"];
	return { style: r() * 6 | 0, hair: pick(HAIR), skin: pick(SKIN), top: red ? k[0] : t[0], shade: red ? k[1] : t[1], shirt: pick(["#FFF7EA", "#F2E6D2", "#2B2E43"]), legs: pick(["#2B2E43", "#4A4247", "#5B6B7A", "#3B4256"]), wear: r() * 4 | 0, fringe: r() * 3 | 0, glasses: r() < .2, flip: r() < .5, ink: "#2A1D1A", calm: r() < .45 }; };
