/* DADZERO: the live 3D view of the ship on the AR page, with arrow and zoom buttons, drag and keyboard.
   It shows the same .glb files the Android AR view uses. (The site's hero has its own small viewer, hero3d.js.)
   create(canvas, { home: { az, pol, zoom }, spin: radians per second until the first touch }) */
import * as THREE from "./vendor/three.module.min.js";
import { GLTFLoader } from "./vendor/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "./vendor/jsm/environments/RoomEnvironment.js";

export function create(canvas, opts) {
  opts = opts || {};
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  scene.environmentIntensity = .95;
  const camera = new THREE.PerspectiveCamera(30, 1, .01, 50), loader = new GLTFLoader();
  /* az: angle round the ship (0 = from the starboard side), pol: angle down from straight above, zoom: 1 = whole model */
  const HOME = Object.assign({ az: .61, pol: 1.2, zoom: 1 }, opts.home), now = Object.assign({}, HOME), goal = Object.assign({}, HOME);
  const centre = new THREE.Vector3();
  let model = null, hx = .34, hy = .09, hz = .15, raf = 0, ticket = 0;
  /* slow turn: only until someone touches the model, only while it is on screen, never with reduced motion */
  const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let spin = opts.spin && !calm ? opts.spin : 0, onScreen = true, lastT = 0;
  function still() { spin = 0; }

  /* distance at which the model's box stays inside the frame at this tilt, whichever way it is turned.
     It follows the tilt, so the model also stays in view from above; turning never changes the size */
  function fit(pol) {
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanH = tanV * camera.aspect, sp = Math.sin(pol), cp = Math.cos(pol);
    let need = 0;
    for (let i = 0; i < 16; i++) {                       /* a half turn covers every view of a box */
      const az = i * Math.PI / 16, ca = Math.cos(az), sa = Math.sin(az);
      for (let k = 0; k < 8; k++) {
        const x = k & 1 ? hx : -hx, y = k & 2 ? hy : -hy, z = k & 4 ? hz : -hz;
        const side = x * ca - z * sa, near = x * sa + z * ca, depth = near * sp + y * cp, up = y * sp - near * cp;
        need = Math.max(need, Math.abs(side) / tanH + depth, Math.abs(up) / tanV + depth);
      }
    }
    return need * 1.04;
  }
  function clamp() { goal.pol = Math.min(1.5, Math.max(.12, goal.pol)); goal.zoom = Math.min(6, Math.max(.6, goal.zoom)); }
  function frame(t) {
    raf = 0;
    let moving = false;
    if (spin && model && onScreen && !document.hidden) { const dt = lastT ? Math.min(.1, (t - lastT) / 1000) : 0; goal.az += spin * dt; now.az = goal.az; moving = true; }
    lastT = t;
    for (const k of ["az", "pol", "zoom"]) { const d = goal[k] - now[k]; if (Math.abs(d) > 1e-4) { now[k] += d * .2; moving = true; } else { now[k] = goal[k]; } }
    const dist = fit(now.pol) / now.zoom, s = Math.sin(now.pol);
    camera.position.set(centre.x + dist * s * Math.sin(now.az), centre.y + dist * Math.cos(now.pol), centre.z + dist * s * Math.cos(now.az));
    camera.near = dist * .02; camera.far = dist * 12; camera.updateProjectionMatrix(); camera.lookAt(centre);
    renderer.render(scene, camera);
    if (moving) { draw(); }
  }
  function draw() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) { return; }
    renderer.setSize(w, h, false); camera.aspect = w / h; draw();
  }
  function act(what) {
    const STEP = Math.PI / 6;
    still();
    if (what === "left") { goal.az -= STEP; } else if (what === "right") { goal.az += STEP; }
    else if (what === "up") { goal.pol -= STEP / 2; } else if (what === "down") { goal.pol += STEP / 2; }
    else if (what === "in") { goal.zoom *= 1.3; } else if (what === "out") { goal.zoom /= 1.3; }
    else if (what === "reset") { goal.az = HOME.az + Math.round((now.az - HOME.az) / (2 * Math.PI)) * 2 * Math.PI; goal.pol = HOME.pol; goal.zoom = HOME.zoom; }
    clamp(); draw();
  }
  /* data: the file's bytes, when the page has already started downloading them (a promise of an ArrayBuffer) */
  function load(name, data) {
    const mine = ++ticket, file = function () { return loader.loadAsync(name + ".glb"); };
    const got = data ? data.then(function (buf) { return new Promise(function (ok, no) { loader.parse(buf, "", ok, no); }); }).catch(file) : file();
    return got.then(function (g) {
      if (mine !== ticket) { return; }                     /* a newer choice was made while this one loaded */
      if (model) { scene.remove(model); model.traverse(function (o) { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); }
      model = g.scene; scene.add(model);
      const box = new THREE.Box3().setFromObject(model), d = box.getSize(new THREE.Vector3()); box.getCenter(centre);
      hx = d.x / 2; hy = d.y / 2; hz = d.z / 2; goal.zoom = HOME.zoom; size();
    });
  }

  /* drag: sideways turns the ship; up and down tilts with a mouse (on touch, vertical swipes scroll the page).
     Two fingers: pinch to zoom. */
  let drag = null, free = false;       /* free: a finger may tilt too (full-screen view, where the page does not scroll) */
  const fingers = new Map(); let spread = 0;
  function gap() { const p = Array.from(fingers.values()); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  canvas.addEventListener("pointerdown", function (e) {
    still(); fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size === 2) { spread = gap(); drag = null; } else { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {} canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", function (e) {
    if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); }
    if (fingers.size === 2 && spread) { const d = gap(); if (d > 0) { goal.zoom *= d / spread; spread = d; clamp(); now.zoom = goal.zoom; draw(); } return; }
    if (!drag || drag.id !== e.pointerId) { return; }
    goal.az -= (e.clientX - drag.x) * .008; if (free || e.pointerType === "mouse") { goal.pol -= (e.clientY - drag.y) * .006; }
    drag.x = e.clientX; drag.y = e.clientY; clamp(); now.az = goal.az; now.pol = goal.pol; draw();
  });
  ["pointerup", "pointercancel"].forEach(function (n) { canvas.addEventListener(n, function (e) { fingers.delete(e.pointerId); spread = 0; drag = null; canvas.style.cursor = ""; }); });
  canvas.addEventListener("keydown", function (e) {
    const k = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", "+": "in", "=": "in", "-": "out", "0": "reset" }[e.key];
    if (k) { e.preventDefault(); act(k); }
  });
  if (window.ResizeObserver) { new ResizeObserver(size).observe(canvas); } else { window.addEventListener("resize", size); }
  canvas.addEventListener("webglcontextrestored", draw);
  if (spin && window.IntersectionObserver) { new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; lastT = 0; draw(); }).observe(canvas); }
  document.addEventListener("visibilitychange", function () { lastT = 0; draw(); });
  function setFree(on) { free = !!on; canvas.style.touchAction = free ? "none" : ""; }
  return { load: load, act: act, size: size, free: setFree, state: function () { return { now: Object.assign({}, now), goal: Object.assign({}, goal), loaded: !!model }; } };
}
