/* iArm / original cylinder meshes with reconstructed joint, tool and pedestal details.
   All geometric inputs are in millimetres. The eight pivots are 150 mm apart. */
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
      camera = new T.PerspectiveCamera(27, 1, 2, 9500);
    const arm = new T.Group();
    scene.add(arm);
    arm.rotation.x = -Math.PI / 2;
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
    const base = group(arm);
    [
      [164, 18, -164, black],
      [156, 4, -153, light],
      [160, 20, -142, steel],
      [146, 9, -129, black],
      [116, 24, -116, steel, 139],
      [113, 4, -102, deep],
      [111, 10, -96, white],
      [85, 4, -88, black],
      [75, 9, -82, steel, 82],
      [57, 8, -75, black],
      [53, 24, -60, steel, 53],
      [53, 3, -47, pink],
      [54, 6, -42, deep],
      [48, 14, -32, steel, 54],
    ].forEach((a) => drum(base, ...a));
    for (let i = 0; i < 16; i++) {
      let b = radial(base, (i * Math.PI) / 8, 147, -131);
      bolt(b, 0, 0, 0, 7);
    }
    for (let i = 0; i < 40; i++) box(radial(base, (i * Math.PI) / 20, 118, -116), 6, 3, 19, 0, 0, 0, deep).rotation.y = -0.72;
    torus(base, 158, 1.7, -146, black);
    torus(base, 157, 1.5, -134, black);
    mesh(arm, cylinderMesh(0), steel);
    let prev = arm;
    for (let i = 0; i < 8; i++) {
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
      let body = group(seg);
      body.rotation.z = ((i + 1) * Math.PI) / 2;
      const segment = mesh(body, cylinderMesh(i + 1), silver);
      pieces.push(segment);
      const detail = group(seg);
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
      band(detail, 40.42, 2.4, 29, i === 7 ? pink : rose);
      band(detail, 40.15, 0.7, 32.7, steel);
      for (let j = 0; j < 4; j++) {
        const plate = radial(detail, (j * Math.PI) / 2, 40, 106);
        box(plate, 1, 13, 26, 0, 0, 0, steel);
        box(plate, 1, 11, 24, 0.32, 0, 0, black);
        box(plate, 1, 3, 12, 0.72, 0, -1, light);
        for (let k = 0; k < 3; k++) box(plate, 0.7, 9, 1, -0.06, 0, 18 + k * 3, steel);
      }
      const fork = group(seg);
      for (let j = 0; j < 24 - 3 * i; j++) {
        const a = (j * 15 - 45) * rad,
          r = 34;
        const w = drum(fork, 1.25, 20, 0, j % 8 === 0 ? gold : steel, 1.25, 6);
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
    jaw.rotation.z = -0.74;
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
    function update(angles, selected = 7, xray = false) {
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
      const anchors = [new V(0, -173, 0), ...joints.map((j) => j.seg.getWorldPosition(new V())), prev.localToWorld(new V(0, 0, 295))];
      const center = new T.Box3().setFromPoints(anchors).getCenter(new V());
      const radius = Math.max(...anchors.map((p) => p.distanceTo(center)));
      return { local, upstream, total, center: center.toArray(), radius };
    }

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
      stroke(point(arm, 0, 0, -142), point(arm, 0, 0, -30), 99, "#63839c");
      stroke(point(arm, -122, 0, -153), point(arm, 122, 0, -153), 36, "#79c5e2");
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
    function render(az, el, center, distance) {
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
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const target = new V(...center);
      camera.position.set(distance * Math.sin(az) * Math.cos(el), distance * Math.sin(el), distance * Math.cos(az) * Math.cos(el)).add(target);
      camera.lookAt(target);
      if (renderer) renderer.render(scene, camera);
      else drawDiagram();
    }
    function hero(t) {
      const a = t * Math.PI * 2;
      const angles = [1, 8, 15, 19, 19, 19, 18, 16].map((r, i) => [
        (i < 4 ? 4.5 : 6) * Math.cos(i * 0.54 + a),
        -r + Math.cos(a - i * 0.35) * (r >= 18 ? 0.85 : 3.6),
      ]);
      update(angles);
      render(-0.36 + 0.15 * Math.sin(a), 0.17, [-390, 306, 0], 2300);
    }
    return { update, render, hero, schematic: !renderer, dispose: () => renderer?.dispose() };
  }
  window.iArmScene = makeScene;
})();
