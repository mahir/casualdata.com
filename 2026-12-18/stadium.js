// 2026-12-18 — the stadium built from the minutes. Shared by the page (viz.js) and the film (a copy in .daily/2026-12-18/film/).
// STADIUM.model(D): every seat, from window.DAY_DATA at load time. One stand per set of games, one row per game in the order
// played (front row first), one seat per minute from kick-off (the west end) to full time (the east end), coloured by the
// score at that minute. The north stand holds the 52 games of the run, with the last draw (Rayo, 31 Aug 2025) set apart in
// front of it; the south stand the 76 league games of the two seasons before. It throws unless the seats give back the
// counts that data.js states, so the picture can never disagree with the page.
// STADIUM.view(THREE, model): the three.js stadium (seats, terraces, pitch, floodlights) and a camera; it renders into its
// own canvas, which the page and the film draw into their 2D canvas, with the words on top.
(function () {
	const TMAX = 97, NK = 97, DELTA = 0.17;                    // 97 seats a row: minutes 0..90, then added time
	// minute on the clock → position 0..TMAX: first-half added time squeezed in, second-half added time up to 7 minutes
	const tm = (m, a) => m === 45 ? 45 + Math.min(a, 5) * 0.12 : m >= 90 ? 90 + Math.min(a, 7) : m;
	const A = 60, BZ = 41, D0 = 3.2, DEP = 0.86, RISE = 0.44;   // the bowl: inner semi-axes (m), row depth and rise
	const HINGE_GAP = 1.4;                                      // rows of space between the last draw and the run

	function model(DD) {
		const B = DD.barcelona, LI = B.games.findIndex(g => g.iso === B.lastDraw);
		const run = B.games.slice(LI + 1), hinge = B.games[LI], before = B.before.games;
		// state per seat: 0 level, 1 Barcelona ahead, -1 behind; the seat k covers the clock from k to k+1, and the last seat is
		// full time (it counts a goal in any added time, even past the seven minutes drawn)
		const states = g => {
			const ev = g.goals.map(([m, a, w]) => [tm(m, a), w]);
			const out = new Int8Array(NK);
			for (let k = 0; k < NK; k++) { let b = 0, o = 0; for (const [t, w] of ev) if (t <= k + 0.5 || k === NK - 1) { if (w) b++; else o++; } out[k] = Math.sign(b - o); }
			return out;
		};
		// level after 80 minutes, exactly as make_data.py's level_after: a goal at 80′ or 80+ counts as scored
		const levelAfter = (g, minute) => { let b = 0, o = 0; for (const [m, a, w] of g.goals) if (m < minute || (m === minute)) { if (w) b++; else o++; } return b === o; };
		const final = g => Math.sign(g.gf - g.ga);
		const rows = [];
		const add = (stand, g, row, kind) => rows.push({ stand, g, row, kind, st: states(g), l80: levelAfter(g, 80), fin: final(g) });
		add(0, hinge, 0, "hinge");
		run.forEach((g, i) => add(0, g, i + 1, "run"));
		before.forEach((g, i) => add(1, g, i, "before"));
		const R = rows.filter(r => r.kind === "run"), P = rows.filter(r => r.kind === "before");
		// the truth checks: the seats must say what data.js says
		const late = new Set(B.late.games), lr = R.filter(r => r.l80);
		const must = (ok, what) => { if (!ok) throw new Error("stadium: " + what); };
		must(R.length === B.run.games && R.length === 52, "52 games in the run");
		must(P.length === B.before.games.length && P.length === 76, "76 games before");
		must(lr.length === late.size && lr.every(r => late.has(r.g.iso)), "the run's games level after 80′ are data.js's late games");
		must(P.filter(r => r.l80).length === B.before.level80, "level after 80′ before the run");
		must(P.filter(r => r.l80 && r.fin === 0).length === B.before.level80Drawn, "level after 80′ and drawn, before");
		must(P.filter(r => r.fin === 0).length === B.before.draws && P.filter(r => r.st[NK - 1] === 0).length === B.before.draws, "the old draws end level");
		must(R.every(r => r.fin !== 0 && r.st[NK - 1] !== 0), "no game in the run ends level");
		must(R.every(r => r.fin === Math.sign(r.st[NK - 1])), "every row ends on its score");
		must(hinge.r === "d" && hinge.gf === hinge.ga, "the last draw is a draw");
		return { rows, run: R, before: P, hinge: rows[0], TMAX, NK, tm, B };
	}

	// the seat's place: stand 0 (north, z < 0) runs west to east through φ = π..2π; stand 1 (south) mirrors it, so both
	// kick-offs sit at the west end and both full times at the east end
	function seatGeo(stand, row, k) {
		const u = (k + 0.5) / NK, ph = stand === 0 ? Math.PI + DELTA + u * (Math.PI - 2 * DELTA) : Math.PI - DELTA - u * (Math.PI - 2 * DELTA);
		const rr = stand === 0 && row > 0 ? row + HINGE_GAP : row;
		const d = D0 + rr * DEP, rx = A + d, rz = BZ + d, y = (rr + 1) * RISE;
		const c = Math.cos(ph), s = Math.sin(ph);
		const nx = c / rx, nz = s / rz, nl = Math.hypot(nx, nz);
		const tl = Math.hypot(rx * s, rz * c) * (Math.PI - 2 * DELTA) / NK;   // the arc a seat spans
		return { x: rx * c, y, z: rz * s, yaw: Math.atan2(-nx / nl, -nz / nl), w: tl, d };
	}
	// the far edge of a row, for labels: the point just behind the seat
	function rowBack(stand, row, k, up) { const p = seatGeo(stand, row, k); const c = Math.sin(p.yaw), s = Math.cos(p.yaw); return { x: p.x - c * DEP * 0.6, y: p.y + (up || 0), z: p.z - s * DEP * 0.6 }; }

	function view(THREE, M, opt) {
		opt = opt || {};
		const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
		R.setPixelRatio(1); R.outputColorSpace = THREE.SRGBColorSpace;
		const S = new THREE.Scene(), CAM = new THREE.PerspectiveCamera(30, 1, 4, 3000);
		const hemi = new THREE.HemisphereLight(0xffffff, 0xb8b4ac, 2.1); S.add(hemi);
		const sun = new THREE.DirectionalLight(0xffffff, 1.25); sun.position.set(-60, 140, 90); S.add(sun);
		S.fog = new THREE.Fog(0xffffff, 400, 1400);
		const rows = M.rows, NR = rows.length, N = NR * NK;
		// seats and the terrace under each
		const seatG = new THREE.BoxGeometry(1, 1, 1); seatG.translate(0, 0.5, 0);
		const seats = new THREE.InstancedMesh(seatG, new THREE.MeshLambertMaterial(), N);
		const terr = new THREE.InstancedMesh(seatG, new THREE.MeshLambertMaterial(), N);
		seats.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		const base = [];
		const put = (mesh, i, x, y, z, yaw, sx, sy, sz) => {
			const e = mesh.instanceMatrix.array, o = i * 16, c = Math.cos(yaw), s = Math.sin(yaw);
			e[o] = c * sx; e[o + 1] = 0; e[o + 2] = -s * sx; e[o + 3] = 0;
			e[o + 4] = 0; e[o + 5] = sy; e[o + 6] = 0; e[o + 7] = 0;
			e[o + 8] = s * sz; e[o + 9] = 0; e[o + 10] = c * sz; e[o + 11] = 0;
			e[o + 12] = x; e[o + 13] = y; e[o + 14] = z; e[o + 15] = 1;
		};
		rows.forEach((r, ri) => {
			for (let k = 0; k < NK; k++) {
				const p = seatGeo(r.stand, r.row, k), i = ri * NK + k;
				base.push(p);
				put(terr, i, p.x, 0, p.z, p.yaw, p.w * 1.02, p.y, DEP * 1.02);
				put(seats, i, p.x, p.y, p.z, p.yaw, p.w * 0.8, 0.34, DEP * 0.5);
			}
		});
		terr.instanceMatrix.needsUpdate = true;
		S.add(terr); S.add(seats);
		// opt.ghost: the next game's row, built behind the run's last, its seats still empty
		let ghost = null;
		if (opt.ghost) {
			const gr = M.run.length + 1, gt = new THREE.InstancedMesh(seatG, new THREE.MeshLambertMaterial(), NK);
			ghost = new THREE.InstancedMesh(seatG, new THREE.MeshLambertMaterial({ transparent: true, opacity: 1 }), NK);
			for (let k = 0; k < NK; k++) { const p = seatGeo(0, gr, k); put(gt, k, p.x, 0, p.z, p.yaw, p.w * 1.02, p.y, DEP * 1.02); put(ghost, k, p.x, p.y, p.z, p.yaw, p.w * 0.8, 0.34, DEP * 0.5); }
			gt.instanceMatrix.needsUpdate = ghost.instanceMatrix.needsUpdate = true;
			ghost.userData.terr = gt; S.add(gt); S.add(ghost); gt.visible = ghost.visible = false;
		}
		// the pitch, painted
		const pc = document.createElement("canvas"); pc.width = 1024; pc.height = 664;
		const PT = new THREE.CanvasTexture(pc); PT.colorSpace = THREE.SRGBColorSpace; PT.anisotropy = 8;
		const pitch = new THREE.Mesh(new THREE.PlaneGeometry(112, 72.6), new THREE.MeshLambertMaterial({ map: PT }));
		pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.15; S.add(pitch);
		const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: 0xffffff }));
		ground.rotation.x = -Math.PI / 2; S.add(ground);
		// the bowl's floor around the pitch: an ellipse to the front row
		const fl = new THREE.Shape(); for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; const x = (A + D0) * Math.cos(a), z = (BZ + D0) * Math.sin(a); i ? fl.lineTo(x, z) : fl.moveTo(x, z); }
		const floor = new THREE.Mesh(new THREE.ShapeGeometry(fl, 64), new THREE.MeshLambertMaterial()); floor.rotation.x = Math.PI / 2; floor.position.y = 0.05; S.add(floor);
		// four floodlight masts at the corners
		const masts = new THREE.Group(), mastM = new THREE.MeshLambertMaterial(), panM = new THREE.MeshLambertMaterial();
		for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
			const h = 46, x = sx * (A + 22), z = sz * (BZ + (sz > 0 ? 40 : 30));
			const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, h, 8), mastM); pole.position.set(x, h / 2, z); masts.add(pole);
			const pan = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 1.2), panM); pan.position.set(x, h + 2, z); pan.lookAt(0, 0, 0); masts.add(pan);
		}
		S.add(masts);
		const col = new THREE.Color();
		let pal = null;
		function paintPitch(p) {
			const g = pc.getContext("2d"), W = pc.width, H = pc.height, s = W / 112;
			for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? p.pitch : p.pitch2; g.fillRect(i * W / 14, 0, W / 14 + 1, H); }
			g.strokeStyle = p.line; g.lineWidth = 0.14 * s * 2.2;
			const X = x => (x + 56) * s, Y = y => (y + 36.3) * s;
			g.strokeRect(X(-52.5), Y(-34), 105 * s, 68 * s);
			g.beginPath(); g.moveTo(X(0), Y(-34)); g.lineTo(X(0), Y(34)); g.stroke();
			g.beginPath(); g.arc(X(0), Y(0), 9.15 * s, 0, 7); g.stroke();
			for (const sd of [-1, 1]) {
				g.strokeRect(sd < 0 ? X(-52.5) : X(52.5 - 16.5), Y(-20.16), 16.5 * s, 40.32 * s);
				g.strokeRect(sd < 0 ? X(-52.5) : X(52.5 - 5.5), Y(-9.16), 5.5 * s, 18.32 * s);
				g.beginPath(); g.arc(X(sd * 41.5), Y(0), 9.15 * s, sd < 0 ? -0.93 : Math.PI - 0.93, sd < 0 ? 0.93 : Math.PI + 0.93); g.stroke();
			}
			g.fillStyle = p.line; g.beginPath(); g.arc(X(0), Y(0), 0.5 * s, 0, 7); g.fill();
			PT.needsUpdate = true;
		}
		function palette(p) {
			pal = p;
			R.setClearColor(p.paper, 1); S.fog.color.set(p.paper);
			ground.material.color.set(p.ground); floor.material.color.set(p.apron);
			terr.material.color.set(p.concrete); if (ghost) ghost.userData.terr.material.color.set(p.concrete); mastM.color.set(p.mast); panM.color.set(p.mast);
			hemi.intensity = p.night ? 1.5 : 2.1; sun.intensity = p.night ? 0.8 : 1.25;
			hemi.groundColor.set(p.night ? 0x202020 : 0xb8b4ac);
			paintPitch(p);
		}
		// colour every seat by the score at that minute; dim(row, row index, k) → 0..1 fades a seat to the terrace's grey
		const seatColor = (r, k) => { const st = r.st[k]; return st === 0 ? (k >= 80 ? pal.level : pal.levelPale) : st > 0 ? pal.ahead : pal.behind; };
		const dimC = new THREE.Color(), cc = new THREE.Color();
		function colour(dim) {
			for (let ri = 0; ri < NR; ri++) {
				const r = rows[ri];
				for (let k = 0; k < NK; k++) {
					const dm = dim ? dim(r, ri, k) : 0;
					cc.set(seatColor(r, k));
					if (dm > 0) { dimC.set(pal.concrete); cc.lerp(dimC, dm); }
					seats.setColorAt(ri * NK + k, cc);
				}
			}
			seats.instanceColor.needsUpdate = true;
		}
		// show seats: f(row index, k) → scale 0..1 (0 hidden) and lift in metres
		function show(f) {
			for (let ri = 0; ri < NR; ri++) for (let k = 0; k < NK; k++) {
				const i = ri * NK + k, p = base[i], v = f ? f(rows[ri], ri, k) : [1, 0], sc = v[0], lift = v[1] || 0;
				if (sc <= 0) put(seats, i, p.x, -5, p.z, p.yaw, 0, 0, 0);
				else put(seats, i, p.x, p.y, p.z, p.yaw, p.w * 0.8 * Math.min(1, 0.5 + sc / 2), 0.34 * sc + lift, DEP * 0.5);
			}
			seats.instanceMatrix.needsUpdate = true;
		}
		const pv = new THREE.Vector3();
		let vw = 1, vh = 1;
		function camera(c, w, h) {
			// c: { tx, ty, tz, yaw (rad, 0 = looking west from the east end), pitch (rad above the ground), dist, fov }
			if (w !== vw || h !== vh) { R.setSize(w, h, false); vw = w; vh = h; }
			CAM.aspect = w / h; CAM.fov = c.fov || 30;
			const cp = Math.cos(c.pitch);
			CAM.position.set(c.tx + Math.cos(c.yaw) * cp * c.dist, c.ty + Math.sin(c.pitch) * c.dist, c.tz + Math.sin(c.yaw) * cp * c.dist);
			CAM.up.set(0, 1, 0); CAM.lookAt(c.tx, c.ty, c.tz);
			if (c.ox || c.oy) CAM.setViewOffset(w, h, c.ox || 0, c.oy || 0, w, h); else CAM.clearViewOffset();
			CAM.updateProjectionMatrix(); CAM.updateMatrixWorld();
		}
		function render() { R.render(S, CAM); return R.domElement; }
		// a world point → [x, y] in the view's pixels, z for depth (> 1 behind the camera)
		function project(p) { pv.set(p.x, p.y, p.z).project(CAM); return [(pv.x + 1) / 2 * vw, (1 - pv.y) / 2 * vh, pv.z]; }
		// the seat under a view pixel: [row index, k] or null
		const ray = new THREE.Raycaster(), nv = new THREE.Vector2();
		function pick(x, y) {
			nv.set(x / vw * 2 - 1, -(y / vh) * 2 + 1); ray.setFromCamera(nv, CAM);
			const hit = ray.intersectObject(seats, false)[0];
			return hit && hit.instanceId != null ? [Math.floor(hit.instanceId / NK), hit.instanceId % NK] : null;
		}
		return { R, S, CAM, palette, colour, show, camera, render, project, pick, canvas: R.domElement, ghost, extras: { masts, pitch } };
	}
	window.STADIUM = { model, view, seatGeo, rowBack, TMAX, NK, A, BZ, D0, DEP, RISE, HINGE_GAP, DELTA, tm };
})();
