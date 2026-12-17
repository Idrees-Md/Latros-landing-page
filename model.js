(function () {
  'use strict';
  var holder = document.getElementById('model');
  if (!holder || !window.THREE) return;
  var renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { holder.classList.add('nogl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  holder.appendChild(renderer.domElement);
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(34, 1, 1, 1200);
  camera.position.set(120, 92, 215);
  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 46, 0);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enableZoom = false; controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.25; controls.maxPolarAngle = Math.PI * 0.52;
  controls.autoRotate = true; controls.autoRotateSpeed = 1.6;
  controls.update();
  // ---------- lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9cfc4, 0.75));
  var sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(90, 180, 120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  var sc = sun.shadow.camera; sc.left = -150; sc.right = 150; sc.top = 150; sc.bottom = -150; sc.near = 10; sc.far = 500;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  var fill = new THREE.DirectionalLight(0xffe9d6, 0.25); fill.position.set(-120, 60, -90); scene.add(fill);
  var bayLight = new THREE.PointLight(0xfff3e0, 0, 140); bayLight.position.set(0, 42, -22); scene.add(bayLight);

  // ---------- ground
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  var gc = document.createElement('canvas'); gc.width = gc.height = 256;
  var gx = gc.getContext('2d'); var gr = gx.createRadialGradient(128, 128, 20, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
  var glow = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.05; scene.add(glow);

  // ---------- materials
  var nc = document.createElement('canvas'); nc.width = nc.height = 256;
  var nx = nc.getContext('2d'); nx.fillStyle = '#f3f1f7'; nx.fillRect(0, 0, 256, 256);
  for (var i = 0; i < 2600; i++) { var g = 225 + Math.random() * 25; nx.fillStyle = 'rgba(' + g + ',' + g + ',' + (g + 6) + ',0.35)'; nx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  var foamTex = new THREE.CanvasTexture(nc); foamTex.wrapS = foamTex.wrapT = THREE.RepeatWrapping; foamTex.repeat.set(2, 2);
  var foam = new THREE.MeshStandardMaterial({ color: 0xffffff, map: foamTex, roughness: 0.92, metalness: 0 });
  var foamIn = new THREE.MeshStandardMaterial({ color: 0xe6e3ee, roughness: 0.95 });
  var dark = new THREE.MeshStandardMaterial({ color: 0x1c1c21, roughness: 0.7 });
  var recess = new THREE.MeshStandardMaterial({ color: 0x3a3a42, roughness: 1 });
  var black = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.5 });
  var redCap = new THREE.MeshStandardMaterial({ color: 0xd62d2d, roughness: 0.35 });
  var tape = new THREE.MeshStandardMaterial({ color: 0xb9b9c1, roughness: 0.9 });
  var pcb = new THREE.MeshStandardMaterial({ color: 0x8a4a2a, roughness: 0.8 });
  var pcbBlue = new THREE.MeshStandardMaterial({ color: 0x1f62c4, roughness: 0.6 });
  var pcbGreen = new THREE.MeshStandardMaterial({ color: 0x1f9d55, roughness: 0.6 });
  var pcbBlack = new THREE.MeshStandardMaterial({ color: 0x17171b, roughness: 0.55 });
  var silver = new THREE.MeshStandardMaterial({ color: 0xc4c8ce, roughness: 0.3, metalness: 0.85 });
  var gold = new THREE.MeshStandardMaterial({ color: 0xd9b24c, roughness: 0.3, metalness: 0.9 });

  var rig = new THREE.Group(); scene.add(rig);

  function box(w, h, d, x, y, z, mat, parent, shadow) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    (parent || rig).add(m); return m;
  }
  function edges(mesh, op) {
    var l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry), new THREE.LineBasicMaterial({ color: 0xa9a5ba, transparent: true, opacity: op || 0.45 }));
    mesh.add(l);
  }
  function cyl(r, h, x, y, z, mat, parent, axis) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), mat);
    if (axis === 'z') m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z); m.castShadow = true; (parent || rig).add(m); return m;
  }

  // ---------- dimensions (units, width 100)
  var D = 76, LID_H = 21, BODY_H = 79, BW = 94, BD = 72, T = 2.2;
  var FRONT = BD / 2; // 36

  // lid (top band, slightly wider than the body)
  var lid = box(100, LID_H, D, 0, BODY_H + LID_H / 2, 0, foam); edges(lid);
  // base and side walls
  var base = box(BW, 4, BD, 0, 2, 0, foam); edges(base, 0.3);
  var wl = box(T, BODY_H - 4, BD, -BW / 2 + T / 2, 4 + (BODY_H - 4) / 2, 0, foam); edges(wl, 0.3);
  var wr = box(T, BODY_H - 4, BD, BW / 2 - T / 2, 4 + (BODY_H - 4) / 2, 0, foam); edges(wr, 0.3);
  // inner back plate of the drawer block
  box(BW - 2 * T, BODY_H - 4, 2, 0, 4 + (BODY_H - 4) / 2, -5, foam);
  // dark recess behind the drawers
  box(BW - 2 * T, BODY_H - 8, 0.5, 0, 41, FRONT - 3.6, recess, rig, false);

  // front frame bars
  var colX = [-32.25, -10.75, 10.75, 32.25];
  var rowY = [69.5, 52.3, 35.1, 17.9];
  var barZ = FRONT - 1.2;
  [-43, -21.5, 0, 21.5, 43].forEach(function (x) { box(1.6, BODY_H - 6, 2.4, x, 41, barZ, foam); });
  [77.8, 60.9, 43.7, 26.5, 9.3].forEach(function (y) { box(BW - 2 * T, 1.6, 2.4, 0, y, barZ, foam); });

  // ---------- LEDs (one per compartment) and drawers
  var ledMats = [], ledSpheres = [];
  var drawers = [];
  var drawerGroup = new THREE.Group(); rig.add(drawerGroup);
  for (var r = 0; r < 4; r++) {
    for (var c = 0; c < 4; c++) {
      var cx = colX[c], cy = rowY[r];
      // LED hole + LED
      cyl(0.95, 0.5, cx, cy + 8.6, FRONT + 0.05, black, rig, 'z');
      var lm = new THREE.MeshStandardMaterial({ color: 0x4a1212, emissive: 0x000000, roughness: 0.4 });
      var led = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), lm); led.position.set(cx, cy + 8.6, FRONT + 0.35); rig.add(led);
      ledMats.push(lm); ledSpheres.push(led);
      // drawer
      var g = new THREE.Group(); g.position.set(cx, cy, 0);
      var face = new THREE.Mesh(new THREE.BoxGeometry(19.2, 15, 1.4), foam); face.position.z = FRONT + 0.7; face.castShadow = true; face.receiveShadow = true; g.add(face); edges(face, 0.4);
      var tray = new THREE.Mesh(new THREE.BoxGeometry(17.2, 12.6, 38), foamIn); tray.position.z = FRONT - 19.5; tray.castShadow = true; g.add(tray);
      var tab = new THREE.Mesh(new THREE.BoxGeometry(7, 2.4, 1.2), foam); tab.position.set(2.6, 0.8, FRONT + 2); tab.castShadow = true; g.add(tab); edges(tab, 0.5);
      g.userData = { idx: r * 4 + c, row: r, pop: 0, vel: 0, target: 0, tilt: 0 };
      face.userData.drawer = g; tab.userData.drawer = g; tray.userData.drawer = g;
      drawerGroup.add(g); drawers.push(g);
    }
  }

  // ---------- lid details: SOS buttons, camera opening, label tape
  var lidFront = D / 2; // 38
  function sosButton(x) {
    var ring = cyl(5.8, 1.4, x, 89.5, lidFront + 0.5, black, rig, 'z');
    var cap = cyl(4.2, 3.2, x, 89.5, lidFront + 1.9, redCap, rig, 'z');
    var dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), redCap);
    dome.rotation.x = Math.PI / 2; dome.position.set(x, 89.5, lidFront + 3.4); dome.castShadow = true; rig.add(dome);
  }
  sosButton(-37); sosButton(34);
  // face camera (ESP32-CAM, OV2640 lens) behind the lid opening
  var camG = new THREE.Group(); camG.position.set(1.6, 86, lidFront + 0.1); rig.add(camG);
  var camBezel = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.2, 32), black); camBezel.rotation.x = Math.PI / 2; camBezel.position.z = 0.3; camG.add(camBezel);
  var camRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.45, 12, 32), silver); camRing.position.z = 0.95; camG.add(camRing);
  var camLens = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.8, 28), new THREE.MeshStandardMaterial({ color: 0x0b1530, roughness: 0.08, metalness: 0.6 })); camLens.rotation.x = Math.PI / 2; camLens.position.z = 0.95; camG.add(camLens);
  var camGlint = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x6f8fd8 })); camGlint.position.set(-0.6, 0.6, 1.4); camG.add(camGlint);
  var tapeM = new THREE.Mesh(new THREE.PlaneGeometry(14, 4.4), tape); tapeM.position.set(-18, 83.6, lidFront + 0.07); tapeM.rotation.z = 0.03; rig.add(tapeM);

  // ---------- speaker (right side)
  var spk = new THREE.Group(); spk.position.set(BW / 2 + 0.1, 38, 2); spk.rotation.y = Math.PI / 2; rig.add(spk);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(8.6, 1.7, 14, 48), black); ring.castShadow = true; spk.add(ring);
  var cone = new THREE.Mesh(new THREE.CircleGeometry(8.4, 40), new THREE.MeshStandardMaterial({ color: 0x232328, roughness: 0.9 })); cone.position.z = -0.2; spk.add(cone);
  var dust = new THREE.Mesh(new THREE.CircleGeometry(3, 32), new THREE.MeshStandardMaterial({ color: 0x3a3a42, roughness: 0.6 })); dust.position.z = 0.05; spk.add(dust);

  // ---------- GSM antenna (left side, near the back)
  var ant = new THREE.Group(); ant.position.set(-52.5, 40, -27); rig.add(ant);
  var sma = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 4.2, 6), gold); sma.position.y = 2.1; sma.castShadow = true; ant.add(sma);
  var rod = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 22, 16), black); rod.position.y = 4.2 + 11; rod.castShadow = true; ant.add(rod);
  var tip = new THREE.Mesh(new THREE.SphereGeometry(1.35, 14, 10), black); tip.position.y = 26.2; ant.add(tip);

  // ---------- Type-C charging port (left side, low, towards the back)
  var usb = new THREE.Group(); usb.position.set(-BW / 2 - 0.1, 14, -18); usb.rotation.y = -Math.PI / 2; rig.add(usb);
  var usbPlate = new THREE.Mesh(new THREE.BoxGeometry(14, 8, 0.8), pcbBlack); usbPlate.position.z = 0.1; usbPlate.castShadow = true; usb.add(usbPlate);
  var usbShell = new THREE.Mesh(new THREE.BoxGeometry(9, 3.4, 1.6), silver); usbShell.position.z = 0.9; usb.add(usbShell);
  var usbHole = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.6, 1.7), dark); usbHole.position.z = 0.95; usb.add(usbHole);
  var usbTongue = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 1.5), gold); usbTongue.position.z = 0.9; usb.add(usbTongue);
  var chgLed = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), new THREE.MeshStandardMaterial({ color: 0x25c26e, emissive: 0x25c26e, emissiveIntensity: 1 })); chgLed.position.set(5, 2.6, 0.7); usb.add(chgLed);

  // ---------- rear door (hinged at the bottom edge)
  var doorPivot = new THREE.Group(); doorPivot.position.set(0, 4, -BD / 2 - 1.1); rig.add(doorPivot);
  var door = box(BW, BODY_H - 4, 2.2, 0, (BODY_H - 4) / 2, 0, foam, doorPivot); edges(door, 0.3);
  var doorTape = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), tape); doorTape.position.set(20, 52, -1.15); doorTape.rotation.y = Math.PI; doorPivot.add(doorTape);

  // ---------- electronics bay: perfboard with the real modules
  var board = new THREE.Group(); board.position.set(0, 40, -6.4); board.rotation.y = Math.PI; rig.add(board);
  box(46, 34, 1, 0, 0, 0, pcb, board);
  for (var hx = -20; hx <= 20; hx += 5) for (var hy = -14; hy <= 14; hy += 4.4) { var hole = new THREE.Mesh(new THREE.CircleGeometry(0.28, 6), new THREE.MeshBasicMaterial({ color: 0xd9b24c })); hole.position.set(hx, hy, 0.52); board.add(hole); }
  // boost converter (blue, coil, heatsink)
  var bo = new THREE.Group(); bo.position.set(-18, 1, 0.5); board.add(bo);
  box(7, 12, 1.2, 0, 0, 0.6, pcbBlue, bo); cyl(2.1, 2.4, 0, 3.4, 2.4, black, bo, 'z'); box(5, 3.6, 2.6, 0, -3.2, 2, silver, bo); cyl(1.1, 2.6, -2, -0.2, 2.2, black, bo, 'z'); cyl(1.1, 2.6, 2, -0.2, 2.2, black, bo, 'z');
  // voice module (MP3-TF-16P with SD slot)
  var vo = new THREE.Group(); vo.position.set(-5.9, 3, 0.5); board.add(vo);
  box(7, 7, 1, 0, 0, 0.5, pcbBlack, vo); box(5.6, 5.6, 1.5, 0, 0.2, 1.4, silver, vo); box(4.6, 0.7, 0.4, 0, 0.2, 2.2, dark, vo);
  // ESP32
  var es = new THREE.Group(); es.position.set(3.4, 5.7, 0.5); board.add(es);
  box(9, 19, 1, 0, 0, 0.5, pcbBlack, es); box(6.6, 7.6, 1.8, 0, 3.2, 1.6, silver, es); box(1.6, 1.2, 1.2, 0, -8.4, 1.3, silver, es);
  box(0.9, 16.5, 2, -3.7, 0, 1.6, black, es); box(0.9, 16.5, 2, 3.7, 0, 1.6, black, es);
  // MCP23017 breakout (green, pin headers)
  var mc = new THREE.Group(); mc.position.set(13.4, 3.8, 0.5); board.add(mc);
  box(6, 25, 1, 0, 0, 0.5, pcbGreen, mc); box(1, 22.5, 2.4, -2.2, 0, 1.7, black, mc); box(1, 22.5, 2.4, 2.2, 0, 1.7, black, mc); box(1.8, 4, 0.8, 0, -10, 1.2, silver, mc);
  // SIM800L GSM
  var sm = new THREE.Group(); sm.position.set(-1.4, -11.4, 0.5); board.add(sm);
  box(10, 10, 1, 0, 0, 0.5, pcbBlue, sm); box(6.2, 6.2, 1.4, -0.4, 0.6, 1.4, silver, sm); box(3, 2.4, 0.8, 2, -3.4, 1.2, dark, sm);
  var gled = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2020, emissiveIntensity: 1.2 })); gled.position.set(-3.6, -3.6, 1.1); sm.add(gled);
  // wires
  function wire(pts, color, r) {
    var curve = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
    var m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r || 0.32, 6, false), new THREE.MeshStandardMaterial({ color: color, roughness: 0.6 }));
    m.castShadow = true; board.add(m);
  }
  wire([[3.4, 15, 2], [5, 22, 6], [9, 34, 4], [10, 44, 2]], 0x111111);
  wire([[-6, 8, 2], [-9, 20, 7], [-12, 32, 5], [-14, 44, 2]], 0xe8c533);
  wire([[13, 17, 2], [14, 26, 8], [20, 36, 5], [22, 44, 2]], 0x2f6fe0);
  wire([[-18, 7, 2], [-22, 16, 7], [-24, 28, 3]], 0x1f9d55);
  wire([[-1, -6, 2], [-6, -4, 8], [-14, -8, 6], [-22, -12, 3]], 0xffffff);
  wire([[6, -2, 2], [9, 4, 8], [4, 12, 8], [-3, 18, 4]], 0x8a4bd1);
  wire([[16, -10, 2], [20, -16, 6], [14, -22, 5], [8, -20, 2]], 0xd62d2d);
  wire([[-10, -6, 2], [-8, -14, 6], [0, -20, 4], [6, -17, 2]], 0x1f9d55);
  // board standoffs (visual)
  [[-21, 15], [21, 15], [-21, -15], [21, -15]].forEach(function (p) { cyl(0.9, 2, p[0], p[1], -1, silver, board, 'z'); });

  // ---------- drawers: damped spring, API for the page
  function setDrawer(i, open) { drawerOpen[i] = open; drawers[i].userData.target = open ? 7 : 0; drawers[i].userData.tilt = open && (i === 2) ? 0.05 : 0; }
  var drawerOpen = new Array(16).fill(false);
  var blink = { on: false, t: 0, idx: 1 };
  var view = null, resumeAt = 0, doorTarget = 0, doorT = 0;
  function ledOff() { ledMats.forEach(function (m) { m.emissive.setHex(0x000000); m.color.setHex(0x4a1212); }); }
  function look(az, el, dist, holdMs) {
    var d = camera.position.clone().sub(controls.target);
    view = { az: az, el: el, dist: dist, cur: { az: Math.atan2(d.x, d.z), el: Math.asin(d.y / d.length()), dist: d.length() } };
    controls.autoRotate = false; resumeAt = performance.now() + (holdMs || 4500);
  }
  // public site: show only the outer product, never the electronics
  [camG, ant, usb, board, spk].forEach(function (g) { g.visible = false; });
  window.latrosModel = {
    alarm: function () { blink.on = true; blink.t = 0; setDrawer(blink.idx, false); setTimeout(function () { setDrawer(blink.idx, true); }, 1600); setTimeout(function () { blink.on = false; ledOff(); setDrawer(blink.idx, false); }, 5200); },
    drawers: function (open) { for (var i = 0; i < 16; i++) setDrawer(i, open && i < 8 ? true : false); },
    rear: function () {},
    view: function (name) {
      var V = { front: [0.35, 0.28, 235], left: [-1.25, 0.2, 230], right: [1.3, 0.2, 230], rear: [Math.PI - 0.5, 0.35, 240], top: [0.3, 0.75, 250] };
      var v = V[name] || V.front; look(v[0], v[1], v[2]);
    }
  };
  // pointer parallax tilt of the whole rig
  var tiltX = 0, tiltY = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - 0.5) * 0.18; ty = (e.clientY / innerHeight - 0.5) * 0.08; }, { passive: true });
  // click a drawer to open it
  var ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), down = null;
  renderer.domElement.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', function (e) {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; }
    down = null;
    var rc = renderer.domElement.getBoundingClientRect();
    mouse.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    var hits = ray.intersectObjects(drawerGroup.children, true);
    for (var i = 0; i < hits.length; i++) {
      var g = hits[i].object.userData.drawer;
      if (g) { var k = g.userData.idx; setDrawer(k, !drawerOpen[k]); break; }
    }
  });
  function resize() {
    var w = holder.clientWidth, h = holder.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h; camera.fov = w / h < 0.85 ? 44 : 34; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();
  if (window.ResizeObserver) new ResizeObserver(resize).observe(holder);
  var visible = true;
  if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(holder);
  var clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!visible) { clock.getDelta(); return; }
    var dt = Math.min(clock.getDelta(), 0.05);
    drawers.forEach(function (g) {
      var u = g.userData; u.vel += (u.target - u.pop) * 60 * dt; u.vel *= Math.pow(0.0015, dt); u.pop += u.vel * dt;
      g.position.z = u.pop; g.rotation.y = u.tilt * Math.min(1, u.pop / 7);
    });
    doorT += (doorTarget - doorT) * Math.min(1, dt * 5);
    doorPivot.rotation.x = -doorT * (Math.PI / 2 - 0.05); bayLight.intensity = doorT * 0.9;
    if (blink.on) {
      blink.t += dt; var on = Math.floor(blink.t * 2.5) % 2 === 0, m = ledMats[blink.idx];
      m.emissive.setHex(on ? 0xff2a2a : 0x000000); m.color.setHex(on ? 0xff5a5a : 0x4a1212);
    }
    if (view) {
      var c = view.cur; c.az += (view.az - c.az) * Math.min(1, dt * 3); c.el += (view.el - c.el) * Math.min(1, dt * 3); c.dist += (view.dist - c.dist) * Math.min(1, dt * 3);
      camera.position.set(controls.target.x + c.dist * Math.cos(c.el) * Math.sin(c.az), controls.target.y + c.dist * Math.sin(c.el), controls.target.z + c.dist * Math.cos(c.el) * Math.cos(c.az));
      if (performance.now() > resumeAt) { view = null; controls.autoRotate = true; }
    }
    tiltX += (tx - tiltX) * 0.05; tiltY += (ty - tiltY) * 0.05; rig.rotation.y = tiltX; rig.rotation.x = tiltY * 0.5;
    controls.update(); renderer.render(scene, camera);
  }
  tick();
})();
