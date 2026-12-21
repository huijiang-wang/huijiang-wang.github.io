/* iArm / original cylinder meshes with reconstructed joint, tool and pedestal details.
   All geometric inputs are in millimetres. The six pivots are 150 mm apart. */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;
  const rad = Math.PI / 180,
    V = T.Vector3;
  const partCache = [];
  function cylinderMesh(index) {
    if (partCache[index]) return partCache[index];
    const [n, code] = window.iArmMeshes[index];
    const raw = Uint8Array.from(atob(code), (c) => c.charCodeAt(0)).buffer;
    const vertices = Float32Array.from(new Int16Array(raw, 0, 3 * n), (x) => x * 0.01);
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(vertices, 3));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(raw, 6 * n), 1));
    const triangles = geo.toNonIndexed();
    triangles.computeVertexNormals();
    return (partCache[index] = triangles);
  }
  function finish(color, metal = 0.45, glow = 0, kind = 0) {
    return new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) }, shine: { value: metal }, glow: { value: glow }, shell: { value: kind } },
      vertexShader: `
    varying vec3 N; varying vec3 P; varying vec3 L;
    void main(){
      N = normalize(normalMatrix * normal);
      L = position;
      vec4 pos=modelViewMatrix*vec4(position,1.);
      P = pos.xyz;
      gl_Position=projectionMatrix*pos;
    }`,
      fragmentShader: `
    uniform vec3 tint; uniform float shine;uniform float glow;uniform float shell;
    varying vec3 N; varying vec3 P; varying vec3 L;
    float lamp(vec3 r,vec3 pos,float falloff){return pow(max(dot(r,normalize(pos)),0.),falloff);}
    void main(){
      vec3 n=normalize(N);
      if(shell>0.5 && abs(n.z)<1.01 && length(L.xy)>39.93 && L.z>11.02 && L.z<138.98){
        n = normalize(normalMatrix * vec3(normalize(L.xy),0.));
      }
      vec3 eye=normalize(-P);
      vec3 r=reflect(-eye,n);
      float fres=pow(1.0-max(0.,dot(eye,n)),3.);
      vec3 key=normalize(vec3(-.55,.75,.58));
      float diffuse=max(dot(n,key),0.);
      vec3 light=vec3(.12,.17,.26)+vec3(1.08,1.1,1.14)*diffuse;
      light+=vec3(.18,.36,.55)*max(dot(n,normalize(vec3(.6,.15,-.3))),0.);
      float ao=1.;
      if(shell>.5){
        ao=mix(.42,1.,smoothstep(31.,40.,length(L.xy)));
        ao*=.78+.22*smoothstep(18.,46.,min(L.z,150.-L.z));
      }
      vec3 spec=vec3(.65,.83,1.)*(lamp(r,vec3(1.,.3,.1),12.)*.85+lamp(r,vec3(-1.,.2,-.5),16.));
      spec+=vec3(.8,.94,1.)*1.55*lamp(r,vec3(-.4,1.,.25),28.);
      spec+=vec3(.35,.83,1.)*2.*lamp(r,vec3(.85,.2,-.65),20.);
      spec+=vec3(.84,.95,1.)*smoothstep(.74,.96,r.y)*.5;
      spec+=vec3(.63,.84,1.)*smoothstep(.27,.29,r.x)*(1.-smoothstep(.30,.5,r.x))*.26;
      spec+=vec3(.96,.16,.31)*lamp(r,vec3(-.65,-.55,-.6),11.)*.52;
      vec3 col=(tint*light+spec*shine + fres*vec3(.16,.41,.58)*(.6+shine))*ao;
      col+=tint*glow;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`.replace("uniform vec3 tint;", "uniform mat3 normalMatrix; uniform vec3 tint;"),
    });
  }
  function makeScene(canvas, capture = false) {
    const options = {
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: capture,
    };
    const gl = canvas.getContext("webgl2", options) || canvas.getContext("webgl", options);
    const renderer = gl ? new T.WebGLRenderer({ ...options, context: gl }) : null;
    const plot = renderer ? null : canvas.getContext("2d");
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-800, 800, 520, -520, 1, 9500);
    const arm = new T.Group();
    scene.add(arm);
    arm.rotation.y = -Math.PI / 2;
    const silver = finish(0xc1d0da, 0.39, 0, 1),
      white = finish(0xd7e6ee, 0.42),
      steel = finish(0x546b82, 0.87),
      black = finish(0x122132, 0.48),
      deep = finish(0x050d1a, 0.28),
      gold = finish(0xc89247, 0.55),
      rose = finish(0xe71e5e, 0.28, 0.21),
      red = finish(0xb5073e, 0.32),
      light = finish(0x4ceaff, 0.18, 1.6),
      pink = finish(0xff2264, 0.1, 1.55);
    const ghost = new T.MeshBasicMaterial({ color: 0x9ed6ef, transparent: true, opacity: 0.105, depthWrite: false });
    const leadColor = [0xff336c, 0x47ecff, 0xffb64f];
    const leadMats = leadColor.map((c) => finish(c, 0.1, 1.2));
    const pieces = [],
      flanges = [],
      joints = [],
      guides = [];
    function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
      const obj = new T.Mesh(geo, mat);
      parent.add(obj);
      obj.position.set(x, y, z);
      return obj;
    }
    function group(parent, z = 0) {
      const obj = new T.Group();
      parent.add(obj);
      obj.position.z = z;
      return obj;
    }
    function drum(g, r, h, z, m, r2 = r, segs = 64) {
      const geo = new T.CylinderGeometry(r, r2, h, segs);
      geo.rotateX(Math.PI / 2);
      return mesh(g, geo, m, 0, 0, z);
    }
    function band(g, r, h, z, m) {
      return mesh(g, new T.CylinderGeometry(r, r, h, 72, 1, true).rotateX(Math.PI / 2), m, 0, 0, z);
    }
    function torus(g, r, d, z, m) {
      return mesh(g, new T.TorusGeometry(r, d, 8, 80), m, 0, 0, z);
    }
    function box(g, w, h, d, x, y, z, m) {
      return mesh(g, new T.BoxGeometry(w, h, d), m, x, y, z);
    }
    function radial(g, angle, d, z) {
      const a = group(g, z);
      a.rotation.z = angle;
      const b = group(a);
      b.position.x = d;
      return b;
    }
    function bolt(g, x, y, z, r) {
      let a = drum(g, r, r * 0.45, z, steel, r, 12);
      a.position.set(x, y, z);
      a = drum(g, r * 0.57, r * 0.5, z + 0.25, deep, r * 0.57, 6);
      a.position.set(x, y, z + 0.25);
    }

    // The origin is the first pivot. Nothing downstream can move the housing.
    const base = group(arm);
    box(base, 330, 354, 350, 0, 0, -259, black);
    box(base, 338, 322, 324, 0, 0, -259, steel);
    box(base, 340, 296, 287, 0, 0, -259, black);
    for (const dir of [-1, 1]) {
      box(base, 352, 19, 359, 0, dir * 171, -259, steel);
      box(base, 351, 4, 359, 0, dir * 159, -259, dir > 0 ? white : deep);
      box(base, 350, 344, 14, 0, 0, -259 + dir * 167, deep);
      box(base, 346, 344, 9, 0, 0, -259 + dir * 176, white);
      box(base, 344, 318, 6, 0, 0, -259 + dir * 182, steel);
      box(base, 8, 288, 300, dir * 170, 0, -260, steel);
      box(base, 9, 272, 284, dir * 172, 0, -260, black);
      box(base, 10, 202, 255, dir * 173, -28, -260, deep);
      for (let i = 0; i < 11; i++) box(base, 10, 6, 219, dir * 176, -105 + i * 15, -260, steel);
      box(base, 11, 6, 114, dir * 176, 99, -211, pink);
      for (let i = 0; i < 3; i++) box(base, 11, 8, 9, dir * 176, 99, -315 - i * 19, i === 0 ? light : gold);
      for (let k of [-1, 1]) {
        box(base, 66, 21, 57, dir * 125, -189, -259 + k * 125, deep);
        bolt(base, dir * 149, k * 143, -71, 9);
        bolt(base, dir * 149, k * 65, -71, 6);
      }
    }
    for (let i = 0; i < 4; i++) box(base, 264, 6, 4, 0, 104 + i * 11, -72, deep);
    box(base, 250, 14, 4, 0, -126, -72, black);
    box(base, 158, 4, 5, -30, -126, -69, light);
    [
      [93, 10, -68, deep],
      [84, 14, -57, steel],
      [76, 8, -46, black],
      [72, 4, -40, rose],
      [60, 13, -32, white],
      [55, 10, -22, steel],
      [49, 5, -14, black],
    ].forEach((v) => drum(base, ...v));
    for (let i = 0; i < 8; i++) bolt(base, 68 * Math.cos((i * Math.PI) / 4), 68 * Math.sin((i * Math.PI) / 4), -43, 5);
    const parts = [];
    let prev = arm;
    for (let i = 0; i < 6; i++) {
      const cross = group(prev, i === 0 ? 0 : 150);
      const seg = group(cross);
      joints.push({ cross, seg });
      const joint = group(cross);
      mesh(joint, new T.TorusGeometry(19.5, 4.4, 8, 12), gold);
      for (let j = 0; j < 4; j++) {
        const axis = radial(joint, (j * Math.PI) / 2, 22, 0);
        drum(axis, 4.1, 13, 0, steel).rotation.y = Math.PI / 2;
        const cap = drum(axis, 4.6, 1.8, 0, black, 4.6, 10);
        cap.rotation.y = Math.PI / 2;
        cap.position.x = 5;
      }
      const part = group(seg);
      parts.push(part);
      let body = group(part);
      body.rotation.z = ((i + 1) * Math.PI) / 2;
      const segment = mesh(body, cylinderMesh(i + 1), silver);
      pieces.push(segment);
      const detail = group(part);
      flanges.push(detail);
      for (const [z, dir] of [
        [11, 1],
        [139, -1],
      ]) {
        band(detail, 40.35, 3.8, z + dir * 2.2, black);
        band(detail, 40.55, 2.2, z + dir * 5.4, steel);
        band(detail, 40.22, 1.05, z + dir * 8.1, black);
        band(detail, 40.22, 0.9, z + dir * 10.3, white);
      }
      band(detail, 40.42, 2.4, 29, i === 5 ? pink : rose);
      band(detail, 40.15, 0.7, 32.7, steel);
      for (let j = 0; j < 4; j++) {
        const plate = radial(detail, (j * Math.PI) / 2, 40, 106);
        box(plate, 1, 13, 26, 0, 0, 0, steel);
        box(plate, 1, 11, 24, 0.32, 0, 0, black);
        box(plate, 1, 3, 12, 0.72, 0, -1, light);
        for (let k = 0; k < 3; k++) box(plate, 0.7, 9, 1, -0.06, 0, 18 + k * 3, steel);
      }
      const fork = group(part);
      for (let j = 0; j < 18 - 3 * i; j++) {
        const a = ((Math.floor(j / 3) + i) * 15 - 45 + (j % 3) * 120) * rad,
          r = 34;
        const w = drum(fork, 1.25, 20, 0, j % 3 === 0 ? gold : steel, 1.25, 6);
        w.position.set(r * Math.cos(a), r * Math.sin(a), 1);
      }
      guides.push(fork);
      prev = seg;
    }
    // The rectangular open gripper is styled after the red tool in the lab footage.
    const tool = group(prev, 150);
    drum(tool, 33, 18, 0, black);
    drum(tool, 37, 5, 10, steel);
    drum(tool, 28, 9, 16, white);
    drum(tool, 26, 4, 22, pink);
    drum(tool, 27, 10, 28, black);
    const jaw = group(tool, 35);
    jaw.rotation.z = -0.23;
    box(jaw, 28, 68, 20, 0, 0, 0, red);
    for (const d of [-1, 1]) {
      const side = group(jaw);
      side.rotation.z = d === 1 ? 0 : Math.PI;
      box(side, 24, 54, 16, 0, 44, 17, rose).rotation.x = 0.8;
      box(side, 24, 16, 52, 0, 61, 52, rose);
      box(side, 24, 16, 38, 0, 52, 89, rose).rotation.x = 0.56;
      box(side, 23, 10, 32, 0, 45, 83, black).rotation.x = 0.56;
      box(side, 20, 7, 30, 0, 52, 74, red).rotation.x = 0.56;
      const pin = drum(side, 6.5, 26, 0, steel, 6.5, 12);
      pin.position.set(0, 27, 4);
      pin.rotation.y = Math.PI / 2;
    }
    const indicator = torus(arm, 49, 1.8, 0, light);
    indicator.visible = false;
    const paths = leadMats.map((m) => mesh(scene, new T.BufferGeometry(), m));
    function update(angles, selected = 5, xray = false) {
      joints.forEach(({ cross, seg }, i) => {
        cross.rotation.x = angles[i][0] * rad;
        seg.rotation.y = angles[i][1] * rad;
        pieces[i].material = xray ? ghost : silver;
        flanges[i].visible = guides[i].visible = !xray;
      });
      joints[selected].seg.add(indicator);
      indicator.position.z = 19;
      indicator.visible = !capture;
      arm.updateMatrixWorld(true);
      const local = [],
        upstream = [],
        total = [];
      for (let k = 0; k < 3; k++) {
        const az = (selected * 15 - 45 + 120 * k) * rad,
          x = 34 * Math.cos(az),
          y = 34 * Math.sin(az),
          points = [];
        let extra = 0;
        for (let i = 0; i <= selected; i++) {
          const a = new V(x, y, -16);
          const b = new V(x, y, 6).applyQuaternion(joints[i].seg.quaternion).applyQuaternion(joints[i].cross.quaternion);
          const dl = b.distanceTo(a) - 22;
          if (i === selected) local[k] = dl;
          else extra += dl;
          if (xray) {
            const parent = i ? joints[i - 1].seg : arm;
            points.push(parent.localToWorld(new V(x, y, i ? 134 : -16)), joints[i].seg.localToWorld(new V(x, y, 6)));
          }
        }
        upstream[k] = extra;
        total[k] = extra + local[k];
        const line = paths[k];
        line.visible = xray;
        if (xray) {
          if (!selected) points.unshift(arm.localToWorld(new V(x, y, -60)));
          line.geometry.dispose();
          const path = new T.CurvePath();
          for (let j = 1; j < points.length; j++) path.add(new T.LineCurve3(points[j - 1], points[j]));
          line.geometry = new T.TubeGeometry(path, Math.max(selected * 20, 10), 2.6, 7, false);
        }
      }

      return { local, upstream, total };
    }
    const insert = group(scene);
    const leaders = new T.LineSegments(
      new T.BufferGeometry(),
      new T.LineDashedMaterial({ color: 0x73d4f7, transparent: true, opacity: 0.7, dashSize: 12, gapSize: 9 })
    );
    leaders.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(12), 3));
    leaders.frustumCulled = false;
    scene.add(leaders);
    const shell = mesh(
      insert,
      cylinderMesh(4),
      new T.MeshBasicMaterial({ color: 0x488cbb, transparent: true, opacity: 0.085, depthWrite: false }),
      0,
      0,
      -75
    );
    const edge = new T.LineSegments(
      new T.EdgesGeometry(shell.geometry, 28),
      new T.LineBasicMaterial({ color: 0x91d9ff, transparent: true, opacity: 0.17 })
    );
    shell.add(edge);
    for (const z of [-63, 63]) {
      torus(insert, 39.8, 1.05, z, steel);
      torus(insert, 27, 1.0, z, white);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * 120 + 15) * rad;
      const route = radial(insert, a, 34, 0);
      drum(route, 2.7, 204, 0, leadMats[i], 2.7, 12);
      drum(route, 4.4, 92, -31, steel, 4.4, 18);
      for (let z of [-65, 12, 64]) drum(route, 5, 6, z, leadMats[i], 5, 18);
    }
    insert.visible = leaders.visible = false;
    // Use the same projected pivots and guides when hardware acceleration is unavailable.
    function drawDiagram() {
      const w = canvas.width,
        h = canvas.height;
      camera.updateMatrixWorld();
      plot.clearRect(0, 0, w, h);
      plot.lineCap = "round";
      const scale = Math.min(w, h) / 1500;
      function screen(v) {
        const p = v.project(camera);
        return [((1 + p.x) * w) / 2, ((1 - p.y) * h) / 2];
      }
      function point(obj, x, y, z) {
        return screen(obj.localToWorld(new V(x, y, z)));
      }
      function stroke(a, b, width, color) {
        plot.strokeStyle = color;
        plot.lineWidth = width * scale;
        plot.beginPath();
        plot.moveTo(...a);
        plot.lineTo(...b);
        plot.stroke();
      }
      stroke(point(arm, 0, 0, -75), point(arm, 0, 0, -10), 100, "#63839c");
      const corners = [
        [0, -173, -429],
        [0, 173, -429],
        [0, 173, -75],
        [0, -173, -75],
      ].map((a) => point(arm, ...a));
      plot.beginPath();
      corners.forEach((p) => plot.lineTo(...p));
      plot.closePath();
      plot.fillStyle = "#284467";
      plot.fill();
      plot.strokeStyle = "#a7ddff";
      plot.lineWidth = 3 * scale;
      plot.stroke();
      for (let i = 0; i < 7; i++) stroke(point(arm, 0, 30 - 17 * i, -370), point(arm, 0, 30 - 17 * i, -130), 6, "#7592ad");
      stroke(point(arm, 0, 100, -370), point(arm, 0, 100, -210), 10, "#ff457e");
      for (const { seg } of joints) {
        const a = point(seg, 0, 0, 0),
          b = point(seg, 0, 0, 150);
        stroke(a, b, 44, "#3d5870");
        stroke(point(seg, 0, 0, 31), point(seg, 0, 0, 119), 72, paths[0].visible ? "#446582" : "#ceddea");
        stroke(a, a, 32, indicator.parent === seg ? "#61f6ff" : "#ec5889");
      }
      paths.forEach((path, k) => {
        if (!path.visible) return;
        const curves = path.geometry.parameters.path.curves;
        for (const part of curves) stroke(screen(part.v1.clone()), screen(part.v2.clone()), 6, "#" + leadColor[k].toString(16));
      });
      for (const d of [-1, 1]) {
        stroke(point(jaw, 0, 0, 0), point(jaw, 0, d * 63, 45), 22, "#fc5387");
        stroke(point(jaw, 0, d * 63, 45), point(jaw, 0, d * 43, 105), 22, "#fc5387");
      }
    }
    function render(az = -0.36, el = 0.21) {
      const w = canvas.clientWidth || canvas.width,
        h = canvas.clientHeight || canvas.height;
      let d = capture ? 1 : Math.min(1.7, devicePixelRatio);
      if (canvas.width !== Math.floor(w * d) || canvas.height !== Math.floor(h * d)) {
        if (renderer) {
          renderer.setPixelRatio(d);
          renderer.setSize(w, h, false);
        } else {
          canvas.width = Math.floor(w * d);
          canvas.height = Math.floor(h * d);
        }
      }

      // An orthographic, fixed frame. Presets never recenter on the moving links.
      const span = Math.max(1740, ((capture ? 1050 : 986) * w) / h);
      const hSpan = (span * h) / w;
      camera.left = -span * 0.685;
      camera.right = span * 0.315;
      camera.top = hSpan * (capture ? 0.622 : 0.535);
      camera.bottom = camera.top - hSpan;
      camera.updateProjectionMatrix();
      camera.position.set(3000 * Math.sin(az) * Math.cos(el), 3000 * Math.sin(el), 3000 * Math.cos(az) * Math.cos(el));
      camera.lookAt(0, 0, 0);
      if (renderer) renderer.render(scene, camera);
      else drawDiagram();
    }
    function hero(t) {
      const time = t * 16;
      const smooth = (from, to) => {
        const a = Math.min(1, Math.max(0, (time - from) / (to - from)));
        return a * a * (3 - 2 * a);
      };
      const lift = smooth(0, 2.2) - smooth(2.2, 4.6);
      const sBend = smooth(2.2, 4.6) - smooth(4.6, 6.4);
      const pop = smooth(6.4, 7.7) - smooth(12.2, 13.5);
      const back = smooth(13.5, 14.8) - smooth(14.8, 16);
      const pose = [-8, -13, -9, 12, 15, 13].map((n, i) => [
        n * lift + [10, 12, 7, -18, -18, -16][i] * sBend + [0, 0, -5, -15, -16, -15][i] * back,
        4 * (lift - sBend),
      ]);
      update(pose, 3, false);
      parts[3].visible = pop === 0;
      insert.visible = leaders.visible = pop > 0;
      if (pop > 0) {
        const q = smooth(7.7, 12.2);
        insert.position.set(-525, 370 * pop, 0);
        insert.scale.setScalar(1 + 2.24 * pop);
        insert.rotation.set(0, -Math.PI / 2 + (0.02 + 1.16 * q) * pop, pop * (-0.06 + 0.14 * q), "ZYX");
        insert.rotateZ(q * 1.68);
        insert.updateMatrixWorld(true);
        const arr = leaders.geometry.attributes.position;
        for (let i = 0; i < 2; i++) {
          const dir = i ? 1 : -1;
          const p = insert.localToWorld(new V(0, -35, dir * 64));
          arr.setXYZ(i * 2, -525 - dir * 64, 40, 0);
          arr.setXYZ(i * 2 + 1, p.x, p.y, p.z);
        }
        arr.needsUpdate = true;
        leaders.computeLineDistances();
      }
      render();
    }
    return { update, render, hero, schematic: !renderer, dispose: () => renderer?.dispose() };
  }
  window.iArmScene = makeScene;
})();
