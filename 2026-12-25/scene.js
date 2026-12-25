// One scene: a subway car standing at a station, inside the whole city. view.t takes the camera from the car (0) up to the sky (1).
// The car has 100 fixed places: count(n) puts n riders in red in them and leaves the rest as pale figures. The city has a tower for each
// of the 424 stations: red is Christmas Day, grey an ordinary Thursday, for an hour or for the whole day. Used by the page (viz.js) and
// by the day's film. three.js (lib/, MIT).
import * as THREE from "./lib/three.module.min.js";
const S = 4, GROUND = -0.16, CZ = -11, LEN = 23.6, TURN = -0.35;       // metres to a map unit; the car's floor, middle and length; the map's turn
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const LINE = { 1: "#D82233", 2: "#D82233", 3: "#D82233", 4: "#009952", 5: "#009952", 6: "#009952", 7: "#9A38A1", A: "#0062CF", C: "#0062CF", E: "#0062CF", B: "#EB6800", D: "#EB6800", F: "#EB6800", M: "#EB6800", G: "#799534", J: "#8E5C33", Z: "#8E5C33", L: "#7C858C", N: "#F6BC26", Q: "#F6BC26", R: "#F6BC26", W: "#F6BC26", S: "#7C858C" };

// the palettes: [day, night]. ink draws every line, red is only for people who came
const K = { paper: [0xffffff, 0x0e0e0e], ink: [0x17264f, 0x0b1226], wall: [0xc4dbee, 0x24365f], wall2: [0xaecbe3, 0x1d2c50], ceil: [0xdceaf6, 0x1a2848], lamp: [0xeff6fc, 0xf6efd8], floor: [0x9fbfdb, 0x182440], floor2: [0x86a9c9, 0x101a30], steel: [0xf3f8fc, 0x6f86b5], seat: [0xffb81c, 0xf2a90f], gone: [0xe9f2fa, 0x2f4474], goneL: [0x35507f, 0x9db4e0], haze: [0xc4dbee, 0x24365f], water: [0xa9cbe6, 0x101a33], water2: [0xbcd7ec, 0x16223f], land: [0xf6f2e6, 0x2a3c68], park: [0xc9dcb4, 0x2f5560], edge: [0x17264f, 0x080d1c], track: [0x17264f, 0x7f98cc], name: ["#8b93a8", "#8299cc"], pale: 0xfff6e4 };

export const RAMP = [[14, "#4C7FC4"], [33, "#F4E3CF"], [56, "#E8341C"]];
export function create(canvas, DATA, MAP, LINES, PLACES, night = false) {
	const g = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
	const s = new THREE.Scene(); s.background = new THREE.Color();
	let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	// every colour is one value, or a day and a night value; paint() sets them
	const pairs = [], two = (m, k) => { pairs.push([m, Array.isArray(k) ? k : [k, k]]); return m; };
	const depth = () => new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true });     // drawn before a pale shape, so pale shapes don't pile up
	// the car is drawn like a print: flat colour with one step of shade by which way a face looks, no lamps, no shine; line() is an even outline
	const NORMAL = "vec3 fn = normal;\n#ifdef USE_INSTANCING\nfn /= vec3(dot(instanceMatrix[0], instanceMatrix[0]), dot(instanceMatrix[1], instanceMatrix[1]), dot(instanceMatrix[2], instanceMatrix[2])); fn = mat3(instanceMatrix) * fn;\n#endif\nfn = normalize(mat3(modelMatrix) * fn);";
	const hazeC = { value: new THREE.Color() }, hazeK = { value: 1 };     // the far end of the car fades towards the colour of its walls
	const flat = (m, shade = 0.8, haze = 0.6) => { m.onBeforeCompile = q => { q.uniforms.hazeC = hazeC; q.uniforms.hazeK = hazeK; q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vFn; varying float vD;").replace("#include <begin_vertex>", `#include <begin_vertex>\n${NORMAL}\nvFn = fn;`).replace("#include <project_vertex>", "#include <project_vertex>\nvD = -mvPosition.z;"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vFn; varying float vD; uniform vec3 hazeC; uniform float hazeK;").replace("#include <color_fragment>", `#include <color_fragment>\nfloat lit = dot(normalize(vFn), normalize(vec3(-0.5, 0.75, 0.42))); diffuseColor.rgb *= mix(${shade.toFixed(3)}, 1.0, smoothstep(0.08, 0.1, lit)); diffuseColor.rgb = mix(diffuseColor.rgb, hazeC, hazeK * ${haze.toFixed(3)} * smoothstep(5.0, 22.0, vD));`); }; m.customProgramCacheKey = () => "flat" + shade + "h" + haze; return m; };
	const F = (k, o = {}, shade, haze) => flat(two(new THREE.MeshBasicMaterial(o), k), shade, haze), B = (k, o = {}) => two(new THREE.MeshBasicMaterial(o), k);
	const px = { value: new THREE.Vector2(1, 1) }, line = (k, w, haze = 0) => { const m = two(new THREE.MeshBasicMaterial({ side: THREE.BackSide }), k); m.onBeforeCompile = q => { q.uniforms.px = px; q.uniforms.hazeC = hazeC; q.uniforms.hazeK = hazeK; q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vD; uniform vec3 hazeC; uniform float hazeK;").replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, hazeC, hazeK * ${haze.toFixed(2)} * smoothstep(4.0, 15.0, vD));`); q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nuniform vec2 px; varying float vD;").replace("#include <project_vertex>", `#include <project_vertex>\n${NORMAL}\nvD = -mvPosition.z; vec4 cn = projectionMatrix * viewMatrix * vec4(fn, 0.0); gl_Position.xy += normalize(cn.xy + 1e-5) * px * ${w.toFixed(2)} * gl_Position.w;`); }; m.customProgramCacheKey = () => "line" + w + "h" + haze; return m; };
	// red things mark the stencil and pale things keep off it, so a rider is never seen through a missing one
	const solid = m => Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp }), behind = m => Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc });

	// ---------------------------------------------------------------- the city
	const G = new THREE.Group(), root = new THREE.Group(); G.rotation.x = -Math.PI / 2; G.scale.setScalar(S); root.rotation.z = TURN; G.add(root); s.add(G);
	const onLand = m => Object.assign(m, { stencilWrite: true, stencilRef: 2, stencilZPass: THREE.ReplaceStencilOp });
	const land = onLand(B(K.land)), edge = B(K.edge), shp = v => { const f = r => r.map(([x, y]) => new THREE.Vector2(x - 560, 430 - y)), q = new THREE.Shape(f(v.p[0])); for (const h of v.h || []) q.holes.push(new THREE.Path(f(h))); return q; };
	for (const v of MAP) root.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shp(v), { depth: 5, bevelEnabled: false }), [land, edge]));
	{ const f = n => DATA.stations.find(a => a.name.startsWith(n)).p, a = f("59 St-Columbus"), b = f("5 Av/59"), c = f("Cathedral Pkwy (110 St) (C"), q = new THREE.Shape([a, b, [c[0] + b[0] - a[0], c[1] + b[1] - a[1]], c].map(([x, y]) => new THREE.Vector2(x - 560, 430 - y))), m = new THREE.Mesh(new THREE.ShapeGeometry(q), onLand(B(K.park))); m.position.z = 5.003; root.add(m); }
	// the water, with the coast drawn again and again as it goes out, the way old charts do
	const wc = document.createElement("canvas"); wc.width = wc.height = 4096; const waterT = new THREE.CanvasTexture(wc); waterT.colorSpace = THREE.SRGBColorSpace; waterT.anisotropy = 16; const WX = 1500;
	const water = new THREE.Mesh(new THREE.PlaneGeometry(WX, WX), new THREE.MeshBasicMaterial({ map: waterT })); water.position.set(0, 0, 4.3); root.add(water);
	const hex = k => "#" + k.toString(16).padStart(6, "0");
	function drawWater() { const x = wc.getContext("2d"), k = 4096 / WX; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = hex(K.water[+night]); x.fillRect(0, 0, 4096, 4096); x.setTransform(k, 0, 0, k, 2048, 2048); x.lineJoin = "round"; for (const [d, w] of [[40, 0.9], [27, 1.2], [16, 1.6], [7, 2]]) for (const [r, c] of [[d + w, K.water2], [d, K.water]]) { x.strokeStyle = hex(c[+night]); x.lineWidth = r * 2; x.beginPath(); for (const v of MAP) for (const q of [...v.p, ...(v.h || [])]) { q.forEach(([a, b], i) => i ? x.lineTo(a - 560, b - 430) : x.moveTo(a - 560, b - 430)); x.closePath(); } x.stroke(); }
		x.strokeStyle = hex(K.edge[+night]); x.lineWidth = 1.5; x.beginPath(); for (const v of MAP) for (const q of [...v.p, ...(v.h || [])]) { q.forEach(([a, b], i) => i ? x.lineTo(a - 560, b - 430) : x.moveTo(a - 560, b - 430)); x.closePath(); } x.stroke(); waterT.needsUpdate = true; }
	// the lines in their own colours, side by side where they share a street, and the boroughs' names lying on the map
	const flats = [], tracks = {};     // the lines come up out of the land's own colour
	for (const fam in LINES) {
		const P = [], I = [], W2 = fam === "S" ? 1 : 1.75; for (const p of LINES[fam]) p.forEach(([x, y], i) => { const k = P.length / 3; P.push(x - 560, 430 - y, 0); for (let a = 0; a < 12; a++) P.push(x - 560 + Math.cos(a * Math.PI / 6) * W2, 430 - y + Math.sin(a * Math.PI / 6) * W2, 0), I.push(k, k + 1 + a, k + 1 + (a + 1) % 12); if (i) { const [ax, ay] = p[i - 1], L = Math.hypot(x - ax, y - ay) || 1, nx = (y - ay) / L * W2, ny = (x - ax) / L * W2, j = P.length / 3; for (const [u, v] of [[ax + nx, ay - ny], [ax - nx, ay + ny], [x - nx, y + ny], [x + nx, y - ny]]) P.push(u - 560, 430 - v, 0); I.push(j, j + 1, j + 2, j, j + 2, j + 3); } });
		const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), o = new THREE.Mesh(b, m); root.add(o); tracks[fam] = o;
	}
	const nameT = []; for (const k in PLACES) { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(250, 39), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(PLACES[k][0] - 560, 430 - PLACES[k][1], 5.6); m.rotation.z = -TURN; m.renderOrder = 0; root.add(m); nameT.push([k, c, t]); flats.push([m, 1, k, 5.6, 5.6]); }
	function drawNames() { for (const [k, c, t] of nameT) { const x = c.getContext("2d"); x.clearRect(0, 0, 1024, 160); x.font = '600 104px "Host Grotesk", Helvetica, Arial, sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = K.name[+night]; x.fillText(k, 512, 84); t.needsUpdate = true; } }
	const FAMS = Object.keys(LINES).filter(k => k !== "S"), FAMC = Object.fromEntries(Object.keys(LINES).map(k => [k, new THREE.Color(LINE[k[0]])]));
	const ST = DATA.stations.map(a => ({ ...a, fams: (r => FAMS.filter(f => [...f].some(c => r.includes(c))))([...a.name.matchAll(/\(([^)]*)\)/g)].flatMap(q => q[1].split(",").map(c => c.trim()))), name: a.name.replace(/ \([^)]*\)$/, ""), lines: (a.name.match(/\(([^)]*)\)$/) || [, ""])[1].split(","), mx: a.p[0] - 560, my: 430 - a.p[1] }));
	const KD = 230 / ST[0].o, KH = 230 / Math.max(...ST.map(q => Math.max(...q.ho)));
	const show = { a: 24, b: 24, u: 0, red: 1 };                                       // the hour the towers show (24: the whole day), or part of the way from a to b
	const hv = (q, k, c) => k === 24 ? (c ? q.x : q.o) * KD : (c ? q.hx[k] : q.ho[k]) * KH, val = (q, c) => mix(hv(q, show.a, c), hv(q, show.b, c), show.u), redH = q => mix(val(q, 0), val(q, 1), show.red);
	const unit = new THREE.CylinderGeometry(0.5, 0.5, 1, 40); unit.rotateX(Math.PI / 2); unit.translate(0, 0, 0.5);
	const puffed = unit.clone(); { const p = puffed.attributes.position, n = puffed.attributes.normal; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i) * 2, p.getY(i) * 2, p.getZ(i) > 0.5 ? 0.8 : -0.8).normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
	const towerSet = (m, ro, geo = unit) => { const i = new THREE.InstancedMesh(geo, m, ST.length); i.frustumCulled = false; i.renderOrder = ro; root.add(i); return i; };
	const redT = solid(F([0xe8341c, 0xff5a3d], {}, 0.78, 0)), tr = towerSet(redT, 1), tp = towerSet(depth(), 1), tg = towerSet(behind(F(K.gone, { transparent: true, opacity: 0.62, depthWrite: false }, 0.9, 0)), 2), tl = towerSet(line(K.goneL, 1), 0.5, puffed);
	const shade = B(K.ink, { transparent: true, opacity: 0.16, depthWrite: false }); Object.assign(shade, { stencilWrite: true, stencilRef: 2, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.IncrementStencilOp }); const tsh = towerSet(shade, -2);
	const m4 = new THREE.Matrix4(), put = (im, i, q, w, h) => { m4.makeScale(w, w, h); m4.setPosition(q.mx, q.my, 5); im.setMatrixAt(i, m4); };
	// one line: its stations stand equally tall (each tower 100 usual riders), the rest lie down. pick.a and pick.b are line colours, pick.u the way from one to the other
	// or a kind of place (groups: name -> station ids), or "*", every station
	const groups = {}, drain = {}, pick = { a: null, b: null, u: 1, eq: 40, w: 1.5 }, on = (q, k) => k === null ? 0 : k === "*" ? 1 : (groups[k] ? groups[k].has(q.id) : q.fams.includes(k)) ? 1 : -1;
	const bright = (k, p) => p === null || p === "*" ? 1 : groups[p] ? 0.42 : p === k ? 1 : night ? 0.09 : 0.16;     // how strongly a line shows while p is picked
	const part = (q, k, c) => { const o = on(q, k), rd = drain[q.id] ?? show.red;     // drain: one station's own way from usual to Christmas (the film)
		 if (k === "*") return pick.eq * mix(1, q.x / q.o, show.red); return o === 0 ? (c ? redH(q) : val(q, 0)) : o > 0 ? pick.eq * (c ? mix(1, Math.min(100, q.share) / 100, rd) : 1) : 0; };
	const tall = (q, c) => mix(part(q, pick.a, c), part(q, pick.b, c), pick.u), fat = q => mix(...[pick.a, pick.b].map(k => k === "*" ? 0.86 : [0.5, 0.8, groups[k] ? 1.7 : pick.w][on(q, k) + 1]), pick.u);
	// with every station up, colour says it too: blue emptied, red stayed busy. RAMP is shared with the page's ranking
	const heat = v => { const R = RAMP, i = v <= R[0][0] ? 0 : v >= R[2][0] ? 1 : v < R[1][0] ? 0 : 1, u = clamp((v - R[i][0]) / (R[i + 1][0] - R[i][0])); return tc.set(R[i][1]).lerp(tb.set(R[i + 1][1]), u); };
	const tc = new THREE.Color(), tb = new THREE.Color(), one = new THREE.Color(1, 1, 1);
	let lastT = "";
	function towers(gr, hot) {
		const key = [gr, hot, focus, show.a, show.b, show.u, show.red, night, pick.a, pick.b, pick.u, pick.eq].join(); if (key === lastT) return; lastT = key;
		for (const m of [tr, tp, tg, tl, tsh]) m.visible = gr > 0.001;
		ST.forEach((q, i) => { const w = (i === hot ? 1.7 : 1 - 0.6 * focus) * fat(q), h = tall(q, 0) * gr + 0.13; m4.set(5.2 * w, 0, h * 0.34, q.mx, 0, 5.2 * w, -h * 0.13, q.my, 0, 0, 0.001, 5.03, 0, 0, 0, 1); tsh.setMatrixAt(i, m4); put(tl, i, q, 5.4 * w, h); { const r1 = tall(q, 1); const off = mix(on(q, pick.a) < 0 ? 1 : 0, on(q, pick.b) < 0 ? 1 : 0, pick.u); put(tr, i, q, r1 > 0 ? 5 * w * (1 - ss(0.35, 0.8, off)) + 0.001 : 0.001, Math.max(0.6, r1) * gr + 0.13); }; put(tp, i, q, 5.4 * w, h); put(tg, i, q, 5.4 * w, h); { const all = mix(pick.a === "*" ? 1 : 0, pick.b === "*" ? 1 : 0, pick.u) * show.red, b = redT.color; heat(100 * q.x / q.o); tc.setRGB(tc.r / b.r, tc.g / b.g, tc.b / b.b); tr.setColorAt(i, tb.copy(one).lerp(tc, all)); } });
		tr.instanceColor.needsUpdate = true;
		for (const m of [tr, tp, tg, tl, tsh]) m.instanceMatrix.needsUpdate = true;
	}
	const cT = Math.cos(TURN), sT = Math.sin(TURN);
	const local = (x, y, z = 5) => new THREE.Vector3((x * cT - y * sT) * S, z * S, -(x * sT + y * cT) * S);      // a map point in the scene, before G.position
	const world = (x, y, z) => local(x, y, z).add(G.position);

	// ---------------------------------------------------------------- the car
	const car = new THREE.Group(), lid = new THREE.Group(); s.add(car); car.add(lid);
	const box = (x, y, z, w, h, d, m, p = car) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
	const cyl = (x, y, z, r, h, m, rx = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), m); o.position.set(x, y, z); o.rotation.x = rx; car.add(o); return o; };
	const ink = B(K.ink), wall = F(K.wall, {}, 0.94), wall2 = F(K.wall2, {}, 0.9), steel = F(K.steel, {}, 0.84), shell = F(K.wall2), seat = F(K.seat, {}, 0.86, 0.35), under = B(K.floor2), black = B(0x121212);
	const mid = 1.6 - LEN / 2; box(0, -0.05, mid, 3, 0.1, LEN, F(K.floor, {}, 1, 0.5));
	// what is outside: the sky of the hour over two rows of roofs, or a dark tunnel when no hour is shown (view.hour null)
	const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, far: { value: new THREE.Color() }, near: { value: new THREE.Color() }, lit: { value: 0 }, ride: { value: 0 }, tunnel: { value: 0 }, lampC: { value: new THREE.Color(0xffd27a) } };
	const glass = new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: "varying vec3 w; void main() { vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }", fragmentShader: `varying vec3 w; uniform vec3 top, low, far, near, lampC; uniform float lit, ride, tunnel;
		float hash(float n) { return fract(sin(n * 127.1) * 43758.5); }
		void main() {
			vec3 d = w - cameraPosition; float v = (w.y - 1.02) / 0.95, side = sign(w.x);
			vec3 c = mix(low, top, clamp(v * 0.95, 0.0, 1.0));
			for (int i = 0; i < 2; i++) {
				float X = i == 0 ? 16.0 : 8.0, wd = i == 0 ? 5.0 : 4.2, z = cameraPosition.z + d.z * (side * X - cameraPosition.x) / d.x + ride + side * 37.0, id = floor(z / wd), k = hash(id + float(i) * 57.0), h = (i == 0 ? 0.42 : 0.12) + k * (i == 0 ? 0.42 : 0.36), u = fract(z / wd);
				if (k > 0.72 && u > 0.3 && u < 0.62) h += 0.11;
				if (v < h) { c = i == 0 ? far : near; vec2 q = vec2(u * 6.0, v * 15.0), f = fract(q); float on = step(1.0 - lit, hash(floor(q.x) * 3.1 + floor(q.y) * 17.7 + id * 5.3)); if (i == 1 && v < h - 0.05 && f.x > 0.3 && f.x < 0.7 && f.y > 0.25 && f.y < 0.75) c = mix(c, lampC, on); }
			}
			if (tunnel > 0.5) { c = near; float z = cameraPosition.z + d.z * (side * 2.2 - cameraPosition.x) / d.x + ride; if (fract(z / 6.0) < 0.2 && abs(v - 0.72) < 0.045) c = lampC; }
			gl_FragColor = vec4(c, 1.0);
			#include <colorspace_fragment>
		}` });
	const SKY = [[0, 0x17204a, 0x2c3a78, 0x232f66, 0x0f1737, 0.3], [5, 0x17204a, 0x3a4688, 0x263268, 0x0f1737, 0.25], [6.5, 0x5d74b8, 0xf2a99a, 0x5a6399, 0x2a3464, 0.3], [8, 0x9cc9ec, 0xffe2b8, 0x8fb0d2, 0x4b6b9c, 0.06], [12, 0x8cc4ee, 0xd9eefb, 0x9dbfdf, 0x55799f, 0], [15, 0x93c0e8, 0xffe9c2, 0x93b2d3, 0x4e6f9c, 0], [16.7, 0x6f7fc4, 0xffb08a, 0x6a6ca6, 0x363d72, 0.25], [18, 0x222c60, 0x5a508f, 0x2f3a75, 0x141c42, 0.35], [24, 0x17204a, 0x2c3a78, 0x232f66, 0x0f1737, 0.3]];
	const c2 = new THREE.Color();
	function sky(h) { skyU.tunnel.value = h === null ? 1 : 0; if (h === null) { skyU.near.value.set(night ? 0x080d1c : K.ink[0]); return; } let i = 1; while (i < SKY.length - 1 && SKY[i][0] < h) i++; const a = SKY[i - 1], b = SKY[i], u = clamp((h - a[0]) / (b[0] - a[0])); ["top", "low", "far", "near"].forEach((n, j) => { skyU[n].value.set(a[j + 1]).lerp(c2.set(b[j + 1]), u); if (night) skyU[n].value.multiplyScalar(0.62); }); skyU.lit.value = mix(a[5], b[5], u); }
	const rr = (w, h, r) => { const q = new THREE.Shape(), a = w / 2, b = h / 2; q.moveTo(-a + r, -b); q.lineTo(a - r, -b); q.absarc(a - r, -b + r, r, -Math.PI / 2, 0); q.lineTo(a, b - r); q.absarc(a - r, b - r, r, 0, Math.PI / 2); q.lineTo(-a + r, b); q.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); q.lineTo(-a, -b + r); q.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return new THREE.ShapeGeometry(q, 8); };
	const pane = (sd, y, z, w, h, r, m, off) => { const o = new THREE.Mesh(rr(w, h, r), m); o.position.set(sd * off, y, z); o.rotation.y = -sd * Math.PI / 2; car.add(o); return o; };
	// a seat seen from its end, drawn along the car
	const prof = new THREE.Shape(); prof.moveTo(0.02, 0.98); prof.quadraticCurveTo(0.09, 1.02, 0.11, 0.95); prof.lineTo(0.15, 0.58); prof.quadraticCurveTo(0.165, 0.475, 0.26, 0.465); prof.lineTo(0.47, 0.478); prof.quadraticCurveTo(0.53, 0.47, 0.52, 0.42); prof.quadraticCurveTo(0.5, 0.38, 0.44, 0.385); prof.lineTo(0.1, 0.38); prof.lineTo(0.02, 0.45);
	const seatG = new THREE.ExtrudeGeometry(prof, { depth: 0.468, bevelEnabled: false, curveSegments: 10 }); seatG.translate(0, 0, -0.234);
	for (const sd of [-1, 1]) {
		box(sd * 1.53, 1.2, mid, 0.07, 2.5, LEN, wall); box(sd * 1.58, 1.2, mid, 0.03, 2.5, LEN, shell); box(sd * 1.488, 0.5, mid, 0.02, 1.0, LEN, wall2);
		for (let k = 0; k < 4; k++) {
			const z0 = -1.2 - k * 5.4;
			box(sd * 1.475, 1.03, z0 - 4.6, 0.05, 2.06, 1.4, steel); for (const d of [-1, 1]) { pane(sd, 1.44, z0 - 4.6 + d * 0.35, 0.52, 0.94, 0.09, ink, 1.447); pane(sd, 1.44, z0 - 4.6 + d * 0.35, 0.46, 0.88, 0.07, glass, 1.444); } box(sd * 1.448, 1.03, z0 - 4.6, 0.012, 2.06, 0.018, ink);
			for (let w = 0; w < 2; w++) { const z = z0 - 0.95 - w * 1.95; pane(sd, 1.5, z, 1.86, 0.98, 0.14, steel, 1.492); pane(sd, 1.5, z, 1.76, 0.88, 0.1, ink, 1.489); pane(sd, 1.5, z, 1.7, 0.82, 0.08, glass, 1.486); }
			for (let i = 0; i < 8; i++) { const o = new THREE.Mesh(seatG, seat); o.position.set(sd * 1.485, 0, z0 - 0.1 - i * 0.48); if (sd > 0) o.rotation.y = Math.PI; car.add(o); }
			box(sd * 1.28, 0.19, z0 - 1.8, 0.3, 0.38, 3.7, under);
			for (const z of k ? [z0 + 0.2, z0 - 3.8] : [z0 - 3.8]) { cyl(sd * 0.92, 1.22, z, 0.021, 2.45, steel); cyl(sd * 1.18, 0.95, z, 0.017, 0.5, steel, Math.PI / 2); }
			// the row of cards over the windows
			for (let i = 0; i < 6; i++) { const m = [wall2, seat, wall2, steel, wall2, steel][(i + k * 2 + (sd > 0 ? 3 : 0)) % 6]; pane(sd, 2.13, z0 - 0.05 - i * 0.88, 0.8, 0.2, 0.012, m, 1.487); }
		}
		cyl(sd * 0.92, 2.02, mid, 0.02, LEN, steel, Math.PI / 2);
	}
	for (const e of [1.6, 1.6 - LEN]) { box(0, 1.2, e, 3.1, 2.5, 0.08, wall); if (e < 0) { box(0, 1.02, e + 0.06, 0.86, 2.04, 0.05, steel); box(0, 1.45, e + 0.09, 0.5, 0.7, 0.05, ink); } }
	const roofM = F(K.ceil, { transparent: true }, 1, 0.4), roof2 = F(K.wall2, { transparent: true }, 1, 0.4), lampM = two(new THREE.MeshBasicMaterial({ transparent: true }), K.lamp), lidM = [roofM, roof2, lampM];
	box(0, 2.5, mid, 3.16, 0.08, LEN, roofM, lid);
	for (const sd of [-1, 1]) { box(sd * 1.34, 2.36, mid, 0.44, 0.05, LEN, roof2, lid).rotation.z = -sd * 0.62; box(sd * 0.7, 2.45, mid, 0.3, 0.05, LEN - 0.4, lampM, lid); }
	for (const x of [-0.2, 0, 0.2]) box(x, 2.455, mid, 0.05, 0.02, LEN, roof2, lid);
	// the hanging sign, set like the ones on the platforms: a name, then its trains
	const sc = document.createElement("canvas"); sc.width = 1536; sc.height = 256; const sx = sc.getContext("2d"), signT = new THREE.CanvasTexture(sc); signT.colorSpace = THREE.SRGBColorSpace; signT.anisotropy = 8;
	const signM = new THREE.MeshBasicMaterial({ map: signT, transparent: true }), sign = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.31), signM); sign.position.set(0, 2.2, -3.1); lid.add(sign);
	const signB = box(0, 2.2, -3.13, 1.9, 0.35, 0.04, black, lid);
	const FONT = '"Host Grotesk", Helvetica, Arial, sans-serif';
	function drawSign(name, lines, note) {
		sx.fillStyle = "#121212"; sx.fillRect(0, 0, 1536, 256); sx.fillStyle = "#fff"; sx.fillRect(0, 22, 1536, 7); sx.textBaseline = "middle"; sx.textAlign = "left";
		const r = lines.length > 7 ? 31 : 40, nw = note ? (sx.font = `500 84px ${FONT}`, sx.measureText(note).width + 40) : lines.length * (r * 2 + 10);
		let f = 118; do { sx.font = `600 ${f}px ${FONT}`; f -= 4; } while (sx.measureText(name).width > 1440 - nw && f > 40);
		sx.fillText(name, 42, 150);
		if (note) { sx.font = `500 84px ${FONT}`; sx.textAlign = "right"; sx.fillText(note, 1494, 152); }
		else lines.forEach((l, i) => { const x = 1500 - nw + r + i * (r * 2 + 10); sx.fillStyle = LINE[l] || "#7C858C"; sx.beginPath(); sx.arc(x, 146, r, 0, 7); sx.fill(); sx.fillStyle = "NQRW".includes(l) ? "#121212" : "#fff"; sx.font = `700 ${r * 1.3}px ${FONT}`; sx.textAlign = "center"; sx.fillText(l, x, 149); });
		signT.needsUpdate = true;
	}
	// ---------------------------------------------------------------- a hundred people, each with a place of their own
	const join = list => { const P = [], N = [], I = []; let n = 0; for (const q of list) { const p = q.attributes.position; P.push(...p.array); N.push(...q.attributes.normal.array); for (const i of q.index.array) I.push(i + n); n += p.count; } const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); b.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); b.setIndex(I); return b; };
	const V = (x, y, z) => new THREE.Vector3(x, y, z);
	const limb = (a, b, r, r2 = r) => { const d = b.clone().sub(a), L = d.length(), y = r2 - r, c = new THREE.CapsuleGeometry(r, L, 6, 16), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + y / r * clamp(p.getY(i) / L + 0.5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return c; };
	const orb = (p, r, a = 1, b = 1, c = 1) => { const o = new THREE.SphereGeometry(r, 26, 18); o.scale(a, b, c); o.translate(p.x, p.y, p.z); return o; };
	const lathe = (pts, y, zs) => { const l = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 32); l.scale(1, 1, zs); l.translate(0, y, 0); l.computeVertexNormals(); return l; };
	// a coat, plain or quilted, from the hem to the collar
	function coat(y, hem, puff) {
		const long = hem < -0.2, rh = long ? 0.255 : hem < -0.05 ? 0.215 : 0.19;
		const curve = new THREE.CatmullRomCurve3([[rh, hem], [mix(rh, 0.17, 0.5), mix(hem, 0.2, 0.5)], [0.17, 0.2], [0.192, 0.37], [0.18, 0.47], [0.12, 0.54], [0.074, 0.575], [0.07, 0.625]].map(p => V(p[0], p[1], 0)), false, "catmullrom", 0.35).getPoints(puff ? 44 : 30).map(p => [p.x, p.y]);
		if (puff) for (const p of curve) if (p[1] < 0.56) p[0] += 0.012 + 0.024 * Math.pow(Math.abs(Math.sin((p[1] - hem) / 0.125 * Math.PI)), 0.7);
		return lathe([[0.001, hem], ...curve, [0.001, 0.626]], y, puff ? 0.78 : 0.7);
	}
	// nine ways a person sits or stands, facing +z: coat, skin, dark and pale parts
	const KIND = [{ sit: 1, hair: 0 }, { sit: 1, hair: 1, phone: 1 }, { hair: 2, bag: 1, scarf: 1 }, { hair: 0, reach: 1, puff: 1 }, { hair: 1, phone: 1 }, { sit: 1, hair: 2, puff: 1 }, { hair: 3, long: 1, scarf: 1 }, { hair: 4, puff: 1, phone: 1 }, { sit: 1, hair: 3, cross: 1, scarf: 1 }];
	const SIT = [0, 1, 5, 8], UP = [2, 3, 4, 6, 7];
	function person({ sit, hair, phone, bag, reach, puff, long, scarf, cross }) {
		const A = { coat: [], skin: [], dark: [], pale: [] }, y = sit ? 1.27 : 1.63, z = sit ? 0.03 : 0.02;
		A.skin.push(orb(V(0, y, z), 0.088, 0.86, 1.14, 0.98), orb(V(0, y - 0.045, z + 0.022), 0.062, 0.9, 1, 0.98), limb(V(0, y - 0.17, z - 0.022), V(0, y - 0.05, z - 0.01), 0.042, 0.038));
		{ const n = new THREE.ConeGeometry(0.017, 0.05, 12); n.rotateX(0.5); n.translate(0, y - 0.006, z + 0.088); A.skin.push(n); }
		if (hair === 1) { A.coat.push(orb(V(0, y + 0.036, z - 0.012), 0.099, 0.92, 1.02, 1.02)); const b = new THREE.TorusGeometry(0.083, 0.02, 10, 28); b.rotateX(Math.PI / 2 - 0.12); b.scale(0.95, 1.1, 1.05); b.translate(0, y + 0.03, z - 0.01); A.coat.push(b); A.dark.push(orb(V(0, y - 0.035, z - 0.04), 0.088, 0.98, 1.1, 0.8)); }
		else if (hair === 4) { A.dark.push(orb(V(0, y + 0.01, z - 0.028), 0.09, 0.95, 1.05, 0.95)); A.pale.push(orb(V(0, y + 0.045, z - 0.008), 0.094, 0.93, 0.78, 1.02)); const b = new THREE.CylinderGeometry(0.066, 0.066, 0.012, 24); b.scale(1, 1, 1.25); b.translate(0, y + 0.036, z + 0.085); A.pale.push(b); }
		else A.dark.push(orb(V(0, y + 0.034, z - 0.022), 0.097, 0.93, 1.02, 1.0));
		if (hair === 2) A.dark.push(limb(V(0, y + 0.01, z - 0.045), V(0, y - 0.2, z - 0.075), 0.085, 0.06));
		if (hair === 3) A.dark.push(orb(V(0, y + 0.12, z - 0.055), 0.045));
		if (scarf) { const t = new THREE.TorusGeometry(0.075, 0.036, 12, 30); t.rotateX(Math.PI / 2 + 0.12); t.scale(1.05, 1.15, 0.95); t.translate(0, y - 0.135, z - 0.01); A.pale.push(t); A.pale.push(limb(V(0.05, y - 0.16, z + 0.09), V(0.075, y - 0.42, z + 0.135), 0.03, 0.036)); }
		const shoe = (x, h, zz, a = 0) => { const s = limb(V(x, h, zz), V(x + a, h - 0.004, zz + 0.13), 0.044, 0.036); A.dark.push(s); const l = orb(V(0, 0, 0), 1, 0.05, 0.02, 0.122); l.rotateY(a * 5); l.translate(x + a / 2, h - 0.03, zz + 0.066); A.pale.push(l); };
		if (sit) {
			A.coat.push(coat(0.51, -0.02, puff));
			for (const d of [-1, 1]) {
				if (cross && d > 0) { A.dark.push(limb(V(0.09, 0.56, 0.02), V(-0.02, 0.62, 0.42), 0.082, 0.06), limb(V(-0.02, 0.61, 0.43), V(-0.1, 0.25, 0.52), 0.058, 0.04)); shoe(-0.105, 0.2, 0.53, -0.02); }
				else { const f = phone ? 0.07 * d : 0.02 * d; A.dark.push(limb(V(d * 0.09, 0.545, 0.02), V(d * 0.105, 0.535, 0.43), 0.082, 0.06), limb(V(d * 0.105, 0.52, 0.44), V(d * 0.1, 0.12, 0.42 + f), 0.058, 0.04)); shoe(d * 0.1, 0.055, 0.41 + f, d * 0.02); }
				const el = V(d * 0.25, 0.77, 0.05), hand = phone ? V(d * 0.045, 0.89, 0.31) : V(d * 0.035, 0.665, 0.3), w = puff ? 0.07 : 0.056;
				A.coat.push(limb(V(d * 0.165, 1.0, 0), el, w, w * 0.92), limb(el, hand, w * 0.92, w * 0.66)); A.skin.push(orb(hand.clone().lerp(el, -0.16), 0.034, 0.9, 0.9, 1.15));
			}
		} else {
			A.coat.push(coat(0.88, long ? -0.42 : -0.1, puff));
			for (const d of [-1, 1]) {
				A.dark.push(limb(V(d * 0.08, 0.84, 0), V(d * 0.092, 0.1, d * 0.05), 0.076, 0.042)); shoe(d * 0.092, 0.055, d * 0.05 - 0.02, d * 0.02);
				let el = V(d * 0.25, 1.13, -0.02), hand = V(d * 0.225, 0.88, 0.05); const w = puff ? 0.07 : 0.055;
				if (reach && d > 0) { el = V(0.29, 1.62, 0.05); hand = V(0.2, 1.88, 0.09); }
				if (phone) { el = V(d * 0.245, 1.14, 0.05); hand = V(d * 0.045, 1.25, 0.28); }
				A.coat.push(limb(V(d * 0.165, 1.37, 0), el, w, w * 0.92), limb(el, hand, w * 0.92, w * 0.66)); A.skin.push(orb(hand.clone().lerp(el, -0.16), 0.034, 0.9, 1.15, 0.9));
			}
		}
		if (phone) { const p = new THREE.BoxGeometry(0.078, 0.145, 0.012); p.rotateX(-0.45); p.translate(0, sit ? 0.94 : 1.3, sit ? 0.36 : 0.33); A.dark.push(p); }
		if (bag) { const b = new THREE.CapsuleGeometry(0.13, 0.16, 6, 18); b.scale(1, 1, 0.6); b.translate(0, 1.16, -0.19); A.dark.push(b); }
		return A;
	}
	const seats = []; for (let k = 0; k < 4; k++) for (let i = 0; i < 8; i++) for (const sd of [-1, 1]) seats.push([sd, -1.3 - k * 5.4 - i * 0.48]);
	const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
	const first = [2, 5, 10, 13, 17, 6, 9, 14, 21], places = [];     // the first seats to fill: ones the reader can see
	[...first, ...shuffle(seats.map((_, i) => i).filter(i => !first.includes(i))).slice(0, 43)].forEach((i, n) => { const [sd, z] = seats[i]; places.push({ k: n < 9 ? [0, 1, 5, 8, 5, 1, 0, 8, 0][n] : SIT[R() * 4 | 0], x: sd * 1.2, z, ry: -sd * Math.PI / 2 + (R() - 0.5) * 0.3, h: 0.94 + R() * 0.1 }); });
	const stand = []; for (let r = 0; stand.length < 48; r++) for (let q = 0; q < 3 && stand.length < 48; q++) if (r > 1 || q < 1 || (r && q < 2)) stand.push({ x: -0.52 + q * 0.52 + (R() - 0.5) * 0.14, z: -2.5 - r * 1.14 + (R() - 0.5) * 0.44 + (q === 1 ? 0.35 : 0) });
	const up = p => ({ k: UP[R() * 5 | 0], x: p.x, z: p.z, ry: (R() - 0.5) * 2.4 + (R() < 0.45 ? Math.PI : 0), h: 0.92 + R() * 0.14 }), early = [2, 5].map(i => stand[i]);
	places.push(...shuffle(stand.filter(p => !early.includes(p))).map(up)); places.splice(4, 0, { ...up(early[0]), k: 2, ry: 0.35 }); places.splice(8, 0, { ...up(early[1]), k: 7, ry: -0.5 });     // and two who stand in the aisle
	const REDS = [0xe8341c, 0xe8341c, 0xc9240f, 0xf4553a], SK = [0x8a5638, 0xc98f68, 0xe8bb9a, 0x5c3a28], DK = [0x17264f, 0x17264f, 0x101a38, 0x22346a];
	const foot = sit => { const c = new THREE.CircleGeometry(1, 28); c.rotateX(-Math.PI / 2); c.scale(sit ? 0.24 : 0.27, 1, sit ? 0.2 : 0.2); c.translate(sit ? 0.03 : 0.05, 0.006, sit ? 0.48 : 0.03); return c; };
	const pool = KIND.map((Q, k) => {
		const A = person(Q), me = places.filter(p => p.k === k), n = Math.max(1, me.length), parts = {}, c = new THREE.Color(), inst = (geo, m, ro = 0) => { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; im.renderOrder = ro; car.add(im); return im; };
		for (const t of ["coat", "skin", "dark", "pale"]) if (A[t].length) { const m = new THREE.MeshBasicMaterial(); if (t === "pale") m.color.set(K.pale); parts[t] = inst(join(A[t]), solid(flat(m, { coat: 0.74, skin: 0.84, dark: 0.72, pale: 0.86 }[t], 0))); }
		const all = join([...A.coat, ...A.skin, ...A.dark, ...A.pale]); parts.rim = inst(all, solid(line([K.pale, K.ink[1]], 0.9))); parts.foot = inst(foot(Q.sit), under);
		const gg = inst(all, F(K.gone, {}, 0.95, 0.75)), gp = inst(all, line(K.goneL, 1, 0.8));
		me.forEach((p, i) => { p.i = i; p.m = new THREE.Matrix4().compose(V(p.x, 0, p.z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), p.ry), V(p.h, p.h, p.h)); parts.coat.setColorAt(i, c.set(REDS[R() * 4 | 0])); parts.skin.setColorAt(i, c.set(SK[R() * 4 | 0])); parts.dark.setColorAt(i, c.set(DK[R() * 4 | 0])); });
		return { parts, gone: [gg, gp] };     // a missing rider: its fill and its outline
	});
	const NIL = new THREE.Matrix4().makeScale(0, 0, 0); let shown = -1;
	function count(c) {
		c = Math.round(c); if (c === shown) return; shown = c;
		places.forEach((p, r) => { const on = r < c, q = pool[p.k]; for (const n in q.parts) q.parts[n].setMatrixAt(p.i, on ? p.m : NIL); for (const m of q.gone) m.setMatrixAt(p.i, on ? NIL : p.m); });
		for (const q of pool) for (const m of [...Object.values(q.parts), ...q.gone]) m.instanceMatrix.needsUpdate = true;
	}

	// ---------------------------------------------------------------- light
	function paint(n) { night = n; for (const [m, k] of pairs) m.color.set(k[+n]); hazeC.value.set(K.haze[+n]); drawNames(); drawWater(); lastSky = NaN; }
	let lastSky = NaN;
	paint(night);

	// ---------------------------------------------------------------- where the car stands, and where the camera is
	let anchor = -1;
	function at(i) { anchor = i; const q = ST[Math.max(0, i)], p = local(q.mx, q.my); G.position.set(-p.x, GROUND - p.y, CZ - p.z); G.updateMatrixWorld(true); }
	const cam = new THREE.PerspectiveCamera(60, 1, 0.05, 9000), view = { t: 0, panX: 0, panY: 0, zoom: 1, yaw: 0, tilt: 0, ride: null, shot: null, hour: 8 }; let W = 1, H = 1;
	function size(w, h, dpr) { W = w; H = h; g.setPixelRatio(dpr); g.setSize(w, h, false); cam.aspect = w / h; const k = Math.max(1, Math.min(w, h) / 620); px.value.set(2 * k / w, 2 * k / h); }
	const tgt = V(0, 0, 0);
	function aim(t) {
		let d, p, f; const tall = clamp((1.25 - W / H) / 0.6);
		if (view.shot) { const q = view.shot; cam.position.set(...q.p); tgt.set(...q.l); f = q.f; d = cam.position.distanceTo(tgt); }
		else {
			const A = { d: 9.25, p: 0.205, f: mix(50, 62, tall) }, B = { d: mix(26, 31, tall), p: 1.22, f: 46 }, C = { d: mix(1040, 1370, tall) * S / view.zoom, p: mix(0.6, 0.82, tall), f: 30 };
			const pA = V(0, 0.2, -8), pB = V(0, 0.6, CZ + 1), x = mix(-10, -15, tall) + view.panX, y = mix(-5, -40, tall) + view.panY, pC = world(x * cT + y * sT, -x * sT + y * cT, 30);
			if (t < 0.42) { const u = ss(0, 0.42, t); d = Math.exp(mix(Math.log(A.d), Math.log(B.d), u)); p = mix(A.p, B.p, ss(0, 0.3, t)); f = mix(A.f, B.f, u); tgt.lerpVectors(pA, pB, u); }
			else { const u0 = ss(0.36, 1, 0.42), v = (ss(0.36, 1, t) - u0) / (1 - u0); d = Math.exp(mix(Math.log(B.d), Math.log(C.d), v)); p = mix(B.p, C.p, ss(0.25, 1, v)); f = mix(B.f, C.f, v); tgt.lerpVectors(pB, pC, clamp((d - B.d) / (C.d - B.d))); }
			cam.position.set(0, Math.sin(p) * d, Math.cos(p) * d).add(tgt);
			const k = 1 - ss(0, 0.2, t); if (k && (view.yaw || view.tilt)) { const v = tgt.clone().sub(cam.position); v.applyAxisAngle(V(0, 1, 0), view.yaw * k); v.y += view.tilt * k * d; tgt.copy(cam.position).add(v); }
		}
		if (view.ride !== null) { const r = view.ride; cam.position.x += Math.sin(r * 0.21) * 0.018; cam.position.y += Math.sin(r * 0.47) * 0.009; }
		cam.up.set(0, 1, 0); cam.fov = f; cam.near = clamp(d * 0.02, 0.05, 20); cam.far = d * 6 + 60; cam.lookAt(tgt); cam.updateProjectionMatrix();
	}
	let hot = -1, grow = null, focus = 0; const bgc = new THREE.Color();
	function render() {
		const t = view.t, o = ss(0.002, 0.024, t), c = ss(0.42, 0.62, t);
		for (const m of lidM) { m.opacity = 1 - o; m.depthWrite = o === 0; } signM.opacity = 1 - o; lid.visible = o < 1; signB.visible = o < 0.5; car.visible = t < 0.8;
		{ const u = ss(0.14, 0.34, t); Object.keys(tracks).forEach((k, i) => { const o = tracks[k], lit = mix(bright(k, pick.a), bright(k, pick.b), pick.u); o.visible = u > 0; o.position.z = mix(5.004, 5.1, ss(0.8, 0.95, t)) + (k === "S" ? 0 : (i + 1) * 0.002) + (lit > 0.5 && pick.b === k ? 0.1 * ss(0.8, 0.95, t) : 0); o.material.color.set(K.land[+night]).lerp(FAMC[k], u * lit); }); }
		for (const [m, op, k, z0, z1] of flats) { m.visible = c > 0 && !(k !== "Queens" && W < 600); m.material.opacity = op * c; m.position.z = mix(z0, z1, c); }
		if (view.hour !== lastSky) { lastSky = view.hour; sky(view.hour); } skyU.ride.value = view.ride ?? 0; hazeK.value = 1 - ss(0, 0.15, t);
		towers(grow === null ? ss(0.62, 0.97, t) : grow, hot);
		s.background.set(K.land[+night]).lerp(bgc.set(K.water[+night]), ss(0.55, 0.7, t));
		aim(t); cam.updateMatrixWorld(true);
		if (c > 0) for (const [m, op] of flats) { const e = [-1, 1].map(a => m.localToWorld(pv.set(a * 0.36 * 250, 0, 0)).project(cam).x), y = m.localToWorld(pv.set(0, 0, 0)).project(cam).y, far = Math.max(Math.abs(e[0]), Math.abs(e[1]), Math.abs(y)); m.material.opacity = op * c * (1 - ss(0.96, 1.06, far)); }     // a name leaves the picture whole, never cut
		g.render(s, cam);
	}
	const pv = V(0, 0, 0);
	function project(i, h) { const q = ST[i]; pv.copy(world(q.mx, q.my, 5 + (h ?? tall(q, 0)))).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, pv.z < 1]; }
	// the nearest station on the screen, measured to the line its tower makes: thumbs are wider than towers
	function near(x, y, max = 26) { let b = -1, bd = max; ST.forEach((q, i) => { if (pick.b !== null && on(q, pick.b) < 0) return; const a = project(i, 0), c = project(i), dx = c[0] - a[0], dy = c[1] - a[1], u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y); if (d < bd) { bd = d; b = i; } }); return b; }
	// the pan and zoom that fit one line's stations, names and all; null: the whole city
	function fit(k) {
		if (k === null || k === "*") return { panX: 0, panY: 0, zoom: 1, eq: k ? 62 : pick.eq }; const keep = { ...view }, kp = { ...pick }, I = ST.map((q, i) => on(q, k) > 0 ? i : -1).filter(i => i >= 0); let out = { panX: 0, panY: 0, zoom: 1, eq: 40 };
		view.t = 1; pick.a = pick.b = k; for (let n = 0; n < 14; n++) {
			Object.assign(view, out); pick.eq = out.eq; aim(1); cam.updateMatrixWorld(true); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of I) { const a = project(i, 0), b = project(i); x0 = Math.min(x0, a[0], b[0]); x1 = Math.max(x1, a[0], b[0]); y0 = Math.min(y0, b[1]); y1 = Math.max(y1, a[1]); }
			const mx = Math.min(70, W * 0.1), top = 64, bot = 34, z = Math.min((W - 2 * mx) / (x1 - x0), (H - top - bot) / (y1 - y0)), per = 640 / (out.zoom * H); out.panX += ((x0 + x1) / 2 - W / 2) * per; out.panY -= ((y0 + y1) / 2 - (H + top - bot) / 2) * per * 1.5; out.zoom = clamp(out.zoom * Math.pow(z, 0.8), 0.9, groups[k] ? 2.6 : 5); out.eq = 46 / Math.sqrt(out.zoom);
		}
		Object.assign(view, keep); Object.assign(pick, kp); return out;
	}
	at(-1);
	return { pick, groups, drain, set stale(v) { lastT = ""; }, fit, FAMC, tall: i => tall(ST[i], 0),  set focus(v) { focus = v; }, set plain(k) { redT.color.set(night ? 0xff5a3d : 0xe8341c).lerp(bgc.set(night ? 0x7488b4 : 0x9fb0cd), k); },     // plain: the solid towers in the ordinary day's grey (the film)
		 ST, view, drawNames, pose: () => ({ p: cam.position.toArray(), l: tgt.toArray(), f: cam.fov }), show, size, render, count, at, project, near, drawSign, paint, world, S, info: () => g.info.render, get shown() { return shown; }, set hot(v) { hot = v; }, get hot() { return hot; }, set grow(v) { grow = v; }, get anchor() { return anchor; } };
}
