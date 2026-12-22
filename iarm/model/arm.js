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
  // Linear-light studio model. Broad diffuse lobes keep the white polymer matte.
  function finish(color, shell = false) {
    return new T.ShaderMaterial({
      uniforms: { tint: { value: new T.Color(color) } },
      defines: shell ? { PLA_TUBE: 1 } : {},
      vertexShader: `
        varying vec3 N;
        varying vec3 L;
        void main(){
          N = normalMatrix * normal;
          L = position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform mat3 normalMatrix;
        uniform vec3 tint;
        varying vec3 N;
        varying vec3 L;
        float wrapLight(vec3 n, vec3 l) {
          float d=dot(n,normalize(l));
          return .5*(d+sqrt(d*d+.11));
        }
        void main(){
          vec3 n=normalize(N);
          float occlusion=1.;
          #ifdef PLA_TUBE
            float dist=length(L.xy);
            float shoulder=min(L.z,150.-L.z);
            if(dist>39.92 && shoulder>11.02){
              n = normalize(normalMatrix * vec3(normalize(L.xy),0.));
            }
            occlusion=mix(.48,1.,smoothstep(34.,40.,dist));
            occlusion*=.77+.23*smoothstep(12.,32.,shoulder);
          #endif
          // Wide softbox above left, neutral overhead fill and reflected light from the table.
          float up=dot(n,vec3(0.,.978,.208));
          vec3 light=mix(vec3(.28,.30,.34),vec3(.46,.455,.45),up*.5+.5);
          light+=vec3(.56,.54,.52)*wrapLight(n,vec3(-.58,.84,.58));
          light+=vec3(.16,.17,.18)*wrapLight(n,vec3(.9,.34,.1));
          light+=vec3(.105,.096,.10)*smoothstep(.72,1.,-up);
          float grazing=pow(1.-clamp(n.z,0.,1.),3.);
          light*=1.-.19*grazing;
          gl_FragColor=vec4(tint*light*occlusion,1.);
          #include <colorspace_fragment>
        }`,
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

    const tube = finish(0xfffefa, true),
      white = finish(0xfffefa),
      porcelain = finish(0xf0f0ef),
      trim = finish(0xc6c8cd),
      steel = finish(0x8e939e),
      black = finish(0x505262),
      deep = finish(0x393946),
      gold = finish(0xb49d80),
      rose = finish(0xe11b69),
      red = finish(0xb20850),
      light = finish(0xb30d58),
      pink = finish(0xe21c6b);
    const ghost = new T.MeshBasicMaterial({ color: 0x979cb1, transparent: true, opacity: 0.2, depthWrite: false });
    const leadColor = [0xec1163, 0x008d95, 0xe49616];
    const leadMats = leadColor.map((c) => finish(c));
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

    // The fixed drive box uses a softly radiused, two-piece plastic enclosure.
    function casing(g, w, h, d, radius, x, y, z, m) {
      const geo = new T.BoxGeometry(w, h, d, 8, 8, 8);
      const { position, normal } = geo.attributes;
      const corner = new V(w / 2 - radius, h / 2 - radius, d / 2 - radius);
      const low = corner.clone().negate();
      const p = new V(),
        q = new V();
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i);
        // Concentrate vertices along the fillet rather than the flat faces.
        for (const axis of ["x", "y", "z"]) {
          if (p[axis] !== 0) p[axis] = Math.sign(p[axis]) * (corner[axis] + (radius * ((4 * Math.abs(p[axis])) / (corner[axis] + radius) - 1)) / 3);
        }
        q.copy(p).clamp(low, corner);
        p.sub(q).normalize();
        normal.setXYZ(i, p.x, p.y, p.z);
        p.multiplyScalar(radius).add(q);
        position.setXYZ(i, p.x, p.y, p.z);
      }
      return mesh(g, geo, m, x, y, z);
    }
    const base = group(arm);
    casing(base, 348, 356, 355, 19, 0, -2, -259, white);
    casing(base, 351, 337, 343, 15, 0, -2, -259, trim);
    casing(base, 355, 330, 339, 14, 0, -2, -259, porcelain);
    casing(base, 357, 322, 331, 11, 0, -2, -259, white);
    for (const dir of [-1, 1]) {
      casing(base, 324, 324, 18, 9, 0, -2, -259 + dir * 173, porcelain);
      casing(base, 315, 315, 15, 7, 0, -2, -259 + dir * 177, white);
      for (let i = 0; i < 10; i++) {
        casing(base, 6, 7, 196, 2.8, dir * 178, -105 + i * 14, -257, steel);
        box(base, 6, 3.6, 192, dir * 178.6, -104 + i * 14, -257, black);
      }
      casing(base, 7, 10, 86, 3, dir * 178, 103, -201, rose);
      for (let i = 0; i < 3; i++) casing(base, 7, 9, 9, 3, dir * 178, 103, -320 - i * 16, i === 0 ? pink : trim);
      for (let k of [-1, 1]) {
        casing(base, 62, 27, 57, 7, dir * 125, -186, -259 + k * 125, black);
        bolt(base, dir * 130, k * 130, -72, 6);
      }
    }
    for (let i = 0; i < 3; i++) casing(base, 187, 5, 5, 2, 0, 105 + i * 10, -74, steel);
    box(base, 162, 6, 4, 0, -120, -73, trim);
    box(base, 62, 6, 5, -50, -120, -72, rose);
    const collars = [
      [93, 10, -68, trim],
      [84, 14, -57, porcelain],
      [76, 8, -46, steel],
      [72, 5, -40, rose],
      [60, 13, -32, white],
      [55, 10, -22, trim],
      [49, 5, -14, black],
    ].map((v) => ({ body: drum(base, ...v), material: v[3] }));
    // Finite, feathered contact shadows follow the housing, independent of the joint transforms.
    function shadow(x, z, halfW, halfD, spread, opacity) {
      const pad = spread * 3;
      const plane = new T.PlaneGeometry(2 * (halfW + pad), 2 * (halfD + pad));
      const material = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { halfSize: { value: new T.Vector2(halfW, halfD) }, blur: { value: spread }, density: { value: opacity } },
        vertexShader: `
          varying vec2 local;
          varying float edge;
          void main(){
            local=position.xy;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            edge=gl_Position.x;
          }`,
        fragmentShader: `
          uniform vec2 halfSize;
          uniform float blur;
          uniform float density;
          varying vec2 local;
          varying float edge;
          void main(){
            float d=length(max(abs(local)-halfSize,vec2(0.)))/blur;
            gl_FragColor=vec4(.09,.073,.105,density*exp(-d*d)*(1.-smoothstep(.85,1.,edge)));
            #include <colorspace_fragment>
          }`,
      });
      const shade = mesh(base, plane, material, x, -200, z);
      shade.rotation.x = -Math.PI / 2;
    }
    shadow(4, -269, 112, 125, 132, 0.17);
    shadow(0, -259, 120, 131, 59, 0.25);
    for (const x of [-125, 125]) for (const z of [-384, -134]) shadow(x, z, 25, 24, 16, 0.52);
    for (let i = 0; i < 8; i++) bolt(base, 68 * Math.cos((i * Math.PI) / 4), 68 * Math.sin((i * Math.PI) / 4), -43, 5);
    // From the base to the tip, each joint owns a triplet of guide holes.
    // Use the same offsets for the physical guides and the cable centerlines.
    const colors = ["#ce105d", "#aa7107", "#00817e", "#7249b8", "#cc5124", "#176dc3"];
    const holes = colors.map((_, target) =>
      Array.from({ length: 3 }, (_, k) => {
        const az = (target * 15 - 45 + k * 120) * rad;
        return { x: 34 * Math.cos(az), y: 34 * Math.sin(az) };
      })
    );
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
      const segment = mesh(body, cylinderMesh(i + 1), tube);
      pieces.push(segment);
      const detail = group(part);
      flanges.push(detail);
      for (const [z, dir] of [
        [11, 1],
        [139, -1],
      ]) {
        band(detail, 40.35, 3.8, z + dir * 2.2, trim);
        band(detail, 40.55, 2.2, z + dir * 5.4, porcelain);
        band(detail, 40.22, 1.05, z + dir * 8.1, trim);
        band(detail, 40.22, 0.9, z + dir * 10.3, white);
      }
      band(detail, 40.42, 3.3, 29, i === 5 ? pink : rose);
      band(detail, 40.15, 0.7, 33.7, trim);
      for (let j = 0; j < 4; j++) {
        const plate = radial(detail, (j * Math.PI) / 2, 40, 106);
        box(plate, 1, 13, 26, 0, 0, 0, trim);
        box(plate, 1, 11, 24, 0.32, 0, 0, porcelain);
        box(plate, 1, 3, 12, 0.72, 0, -1, light);
        for (let k = 0; k < 3; k++) box(plate, 0.7, 9, 1, -0.06, 0, 18 + k * 3, steel);
      }
      const fork = group(part);
      for (const triplet of holes.slice(i)) {
        triplet.forEach(({ x, y }, k) => {
          const w = drum(fork, 1.25, 20, 0, k === 0 ? gold : steel, 1.25, 6);
          w.position.set(x, y, 1);
        });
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
    // Each cable runs through the upstream links, ending 6 mm beyond its own pivot.
    // Cache the guides in their link frames. Only the transforms change during motion.
    const wiring = group(scene);
    const shaft = new T.CylinderGeometry(1, 1, 1, 8).rotateX(Math.PI / 2);
    const bead = new T.SphereGeometry(1, 12, 8);
    const bundles = holes.map((triplet, target) => {
      const material = new T.MeshBasicMaterial({ color: colors[target] });
      const runs = triplet.map(({ x, y }) => {
        const guide = (node, z) => ({ node, local: new V(x, y, z), world: new V() });
        const points = [guide(arm, -72)];
        for (let i = 0; i <= target; i++) {
          points.push(guide(i ? joints[i - 1].seg : arm, i ? 134 : -16), guide(joints[i].seg, 6));
        }
        return { points, anchor: mesh(wiring, bead, material) };
      });
      const count = runs.reduce((sum, run) => sum + run.points.length - 1, 0);
      const spans = new T.InstancedMesh(shaft, material, count);
      spans.frustumCulled = false;
      spans.instanceMatrix.setUsage(T.DynamicDrawUsage);
      wiring.add(spans);
      return { runs, spans, material };
    });
    const indicator = torus(arm, 49, 1.8, 0, new T.MeshBasicMaterial());
    const transform = new T.Object3D(),
      direction = new V(),
      axis = new V(0, 0, 1);
    let focus = -1;
    function routeCables() {
      bundles.forEach(({ runs, spans, material }, target) => {
        const active = target === focus;
        const muted = focus !== -1 && !active;
        material.color.set(muted ? "#c3c0cc" : colors[target]);
        material.depthTest = !active;
        spans.renderOrder = active ? 2 : 0;
        const radius = active ? 2.8 : muted ? 1 : 1.6;
        let index = 0;
        for (const { points, anchor } of runs) {
          for (const p of points) p.world.copy(p.local).applyMatrix4(p.node.matrixWorld);
          for (let i = 1; i < points.length; i++) {
            const a = points[i - 1].world,
              b = points[i].world;
            direction.subVectors(b, a);
            transform.position.lerpVectors(a, b, 0.5);
            transform.scale.set(radius, radius, direction.length() + 0.4);
            transform.quaternion.setFromUnitVectors(axis, direction.normalize());
            transform.updateMatrix();
            spans.setMatrixAt(index++, transform.matrix);
          }
          anchor.position.copy(points[points.length - 1].world);
          anchor.scale.setScalar(active ? 7 : muted ? 2.4 : 5);
          anchor.renderOrder = active ? 3 : 1;
        }
        spans.instanceMatrix.needsUpdate = true;
      });
    }
    function update(angles, selected = -1, xray = false) {
      joints.forEach(({ cross, seg }, i) => {
        cross.rotation.x = angles[i][0] * rad;
        seg.rotation.y = angles[i][1] * rad;
        pieces[i].material = xray ? ghost : tube;
        flanges[i].visible = guides[i].visible = !xray;
      });
      for (const { body, material } of collars) body.material = xray ? ghost : material;
      wiring.visible = xray;
      indicator.visible = !capture && xray && selected >= 0;
      if (indicator.visible && indicator.parent !== joints[selected].seg) {
        joints[selected].seg.add(indicator);
        indicator.position.z = 19;
        indicator.material.color.set(colors[selected]);
      }
      arm.updateMatrixWorld(true);
      if (xray) {
        focus = selected;
        routeCables();
      }
      const target = selected < 0 ? joints.length - 1 : selected;
      const local = [],
        upstream = [],
        total = [];
      holes[target].forEach(({ x, y }, k) => {
        let extra = 0;
        for (let i = 0; i <= target; i++) {
          const a = new V(x, y, -16);
          const b = new V(x, y, 6).applyQuaternion(joints[i].seg.quaternion).applyQuaternion(joints[i].cross.quaternion);
          const dl = b.distanceTo(a) - 22;
          if (i === target) local[k] = dl;
          else extra += dl;
        }
        upstream[k] = extra;
        total[k] = extra + local[k];
      });
      return { local, upstream, total };
    }
    const insert = group(scene);
    const leaders = new T.LineSegments(
      new T.BufferGeometry(),
      new T.LineDashedMaterial({ color: 0xbe4379, transparent: true, opacity: 0.7, dashSize: 12, gapSize: 9 })
    );
    leaders.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(12), 3));
    leaders.frustumCulled = false;
    scene.add(leaders);
    const shell = mesh(
      insert,
      cylinderMesh(4),
      new T.MeshBasicMaterial({ color: 0xa3a5b7, transparent: true, opacity: 0.12, depthWrite: false }),
      0,
      0,
      -75
    );
    const edge = new T.LineSegments(
      new T.EdgesGeometry(shell.geometry, 28),
      new T.LineBasicMaterial({ color: 0x595974, transparent: true, opacity: 0.16 })
    );
    shell.add(edge);
    for (const z of [-63, 63]) {
      torus(insert, 39.8, 1.05, z, steel);
      torus(insert, 27, 1.0, z, white);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * 120 + 15) * rad;
      const route = radial(insert, a, 34, 0);
      drum(route, 3.1, 204, 0, leadMats[i], 3.1, 12);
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
      const scale = w / (camera.right - camera.left);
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
      function face(vertices, fill) {
        plot.beginPath();
        for (const v of vertices) plot.lineTo(...point(arm, ...v));
        plot.closePath();
        plot.fillStyle = fill;
        plot.fill();
        plot.strokeStyle = "#aaa6b1";
        plot.lineWidth = 2 * scale;
        plot.stroke();
      }
      for (const z of [-380, -134]) stroke(point(arm, 126, -187, z - 18), point(arm, 126, -187, z + 18), 20, "#585363");
      face(
        [
          [-175, -178, -80],
          [-175, 178, -80],
          [175, 178, -80],
          [175, -178, -80],
        ],
        "#f5f4f1"
      );
      face(
        [
          [-175, 178, -435],
          [175, 178, -435],
          [175, 178, -80],
          [-175, 178, -80],
        ],
        "#fffefc"
      );
      face(
        [
          [175, -178, -435],
          [175, 178, -435],
          [175, 178, -80],
          [175, -178, -80],
        ],
        "#e2e1e5"
      );
      for (let i = 0; i < 10; i++) stroke(point(arm, 176, 22 - 14 * i, -362), point(arm, 176, 22 - 14 * i, -160), 6, "#777584");
      stroke(point(arm, 176, 100, -245), point(arm, 176, 100, -160), 9, "#cc0054");
      stroke(point(arm, 0, 0, -72), point(arm, 0, 0, -45), 109, "#95909d");
      stroke(point(arm, 0, 0, -40), point(arm, 0, 0, -10), 78, "#5d5966");
      for (const { seg } of joints) {
        const pt = (z) => point(seg, 0, 0, z);
        stroke(pt(0), pt(150), 39, "#6a6573");
        stroke(pt(42), pt(108), 81, "#b8b6c0");
        stroke(pt(42), pt(108), 76, wiring.visible ? "#eceaf0" : "#fdfcf9");
        stroke(pt(0), pt(0), 17, "#d31160");
      }
      stroke(point(tool, 0, 0, 0), point(jaw, 0, 0, 0), 42, "#5d5966");
      if (wiring.visible) {
        function drawBundle(target) {
          const { runs, material } = bundles[target];
          const color = material.color.getStyle();
          const active = target === focus;
          const width = Math.max(active ? 5.6 : focus < 0 ? 3.2 : 2, (active ? 1.6 : 0.85) / scale);
          for (const { points, anchor } of runs) {
            let pt = screen(points[0].world.clone());
            for (let i = 1; i < points.length; i++) {
              const next = screen(points[i].world.clone());
              stroke(pt, next, width, color);
              pt = next;
            }
            stroke(pt, pt, Math.max(2 * anchor.scale.x, 2.4 * width), color);
          }
        }
        for (let j = 0; j < bundles.length; j++) if (j !== focus) drawBundle(j);
        if (focus >= 0) drawBundle(focus);
      }
      for (const d of [-1, 1]) {
        stroke(point(jaw, 0, 0, 0), point(jaw, 0, d * 63, 45), 22, "#d20b5f");
        stroke(point(jaw, 0, d * 63, 45), point(jaw, 0, d * 43, 105), 22, "#d20b5f");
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
      camera.left = -span * (capture ? 0.685 : 0.649);
      camera.right = camera.left + span;
      camera.top = hSpan * (capture ? 0.622 : 0.495);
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
    return { update, render, hero, colors, holes, schematic: !renderer, dispose: () => renderer?.dispose() };
  }
  window.iArmScene = makeScene;
})();
