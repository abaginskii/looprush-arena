// Orthographic toy world. X and Z match the arena simulation, Y is height.
function createIsland(canvas) {
  const Q = THREE,
    tau = Math.PI * 2,
    { sin, cos } = Math;
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  if (!context) return null;
  const renderer = new Q.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const camera = new Q.OrthographicCamera(-1, 1, 1, -1, 0.1, 1800);
  const group = (parent, x = 0, y = 0, z = 0) => {
    let g = new Q.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  function scene() {
    let s = new Q.Scene();
    s.add(new Q.HemisphereLight(0xfffcff, 0xa7c8ff, 1.98));
    for (let [x, y, z, col, v] of [
      [-5, 10, 6, 0xfff6e2, 2.1],
      [4, 6, -6, 0xcdffff, 2.15],
    ]) {
      let l = new Q.DirectionalLight(col, v);
      l.position.set(x, y, z);
      s.add(l);
    }
    return s;
  }
  let menuScene = scene(),
    arena = scene();
  const materials = new Map(),
    assets = new Map();
  function mat(col, flat = false) {
    if (col.isMaterial) return col;
    let k = col + ":" + flat;
    if (!materials.has(k))
      materials.set(
        k,
        flat
          ? new Q.MeshBasicMaterial({ color: col })
          : new Q.MeshPhongMaterial({
              color: col,
              shininess: 38,
              specular: 0x282435,
            }),
      );
    return materials.get(k);
  }
  function cached(k, fn) {
    if (!assets.has(k)) assets.set(k, fn());
    return assets.get(k);
  }
  function mesh(g, geo, col, x = 0, y = 0, z = 0) {
    let m = new Q.Mesh(geo, mat(col));
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function ball(g, col, x, y, z, w, h = w, d = w, seg = 20) {
    let b = mesh(
      g,
      cached(
        "ball" + seg,
        () => new Q.SphereGeometry(1, seg, Math.ceil(seg * 0.7)),
      ),
      col,
      x,
      y,
      z,
    );
    b.scale.set(w, h, d);
    return b;
  }
  function box(g, col, x, y, z, w, h, d, r = 0.12) {
    let geo = cached(
      [w, h, d, r].join("/"),
      () => new Q.RoundedBoxGeometry(w, h, d, 3, r),
    );
    return mesh(g, geo, col, x, y, z);
  }
  function cyl(g, col, x, y, z, r, h, bot = r, n = 48) {
    const geo = cached(
      "c" + [r, h, bot, n],
      () => new Q.CylinderGeometry(r, bot, h, n),
    );
    return mesh(g, geo, col, x, y, z);
  }
  function ring(g, col, x, y, z, r, t) {
    let b = mesh(
      g,
      cached("t" + [r, t], () => new Q.TorusGeometry(r, t, 10, 64)),
      col,
      x,
      y,
      z,
    );
    b.rotation.x = -Math.PI / 2;
    return b;
  }
  function line(g, col, pts, w) {
    let curve = new Q.CatmullRomCurve3(pts.map((a) => new Q.Vector3(...a)));
    return mesh(
      g,
      cached("l" + [pts, w], () => new Q.TubeGeometry(curve, 24, w, 8, false)),
      col,
    );
  }
  function shape(g, col, pts, depth, bevel = 0.035) {
    let sh = new Q.Shape(pts.map((p) => new Q.Vector2(...p)));
    return mesh(
      g,
      cached(
        "shape" + [pts, depth, bevel],
        () =>
          new Q.ExtrudeGeometry(sh, {
            depth,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 3,
          }),
      ),
      col,
    );
  }
  function star(g, x, y, z, size, col = "#ffb500") {
    let pts = Array.from({ length: 10 }, (_, i) => {
      let a = (tau * i) / 10,
        r = (i % 2 ? 0.54 : 1) * size;
      return [sin(a) * r, cos(a) * r];
    });
    let s = shape(g, col, pts, size * 0.26, size * 0.1);
    s.position.set(x, y, z);
    return s;
  }
  const white = "#fffdf0",
    navy = "#151434",
    peach = "#ff577e",
    gold = "#ffb319";
  const soft = document.createElement("canvas");
  soft.width = soft.height = 96;
  let ctx = soft.getContext("2d"),
    grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, "#1c197496");
  grad.addColorStop(0.58, "#18116255");
  grad.addColorStop(1, "#0e388200");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  let shade = new Q.MeshBasicMaterial({
    map: new Q.CanvasTexture(soft),
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  function shadow(g, x, y, z, w, d = w) {
    let p = mesh(
      g,
      cached("plane", () => new Q.PlaneGeometry(2, 2)),
      shade,
      x,
      y,
      z,
    );
    p.rotation.x = -Math.PI / 2;
    p.scale.set(w, d, 1);
    return p;
  }
  // Combine decorations that move together into one draw call with vertex colours.
  function bake(root) {
    root.updateMatrixWorld(true);
    let inv = root.matrixWorld.clone().invert(),
      geos = [];
    root.traverse((m) => {
      if (!m.isMesh) return;
      let geo = m.geometry.index
        ? m.geometry.toNonIndexed()
        : m.geometry.clone();
      geo.applyMatrix4(inv.clone().multiply(m.matrixWorld));
      geo.deleteAttribute("uv");
      let pos = geo.attributes.position,
        cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) m.material.color.toArray(cols, i * 3);
      geo.setAttribute("color", new Q.Float32BufferAttribute(cols, 3));
      geos.push(geo);
    });
    let fused = Q.mergeGeometries(geos);
    root.clear();
    mesh(root, fused, gloss);
    for (let g of geos) g.dispose();
    return root;
  }
  let gloss = new Q.MeshPhongMaterial({
    vertexColors: true,
    shininess: 34,
    specular: 0x222033,
  });
  function hat(g, index) {
    if (index === 4) {
      line(
        g,
        "#1b1648",
        [
          [-1.28, 1.31, 0],
          [-1.18, 2.38, 0],
          [0, 2.84, 0],
          [1.18, 2.38, 0],
          [1.28, 1.31, 0],
        ],
        0.139,
      );
      line(
        g,
        "#00f7ff",
        [
          [-1.28, 1.31, 0.118],
          [-1.18, 2.38, 0.118],
          [0, 2.84, 0.118],
          [1.18, 2.38, 0.118],
          [1.28, 1.31, 0.118],
        ],
        0.043,
      );
      for (let d of [-1, 1]) {
        let b = group(g, d * 1.17, 1.32, 0.15);
        b.rotation.y = 0.83 * d;
        ball(b, "#2c1558", 0, 0, 0, 0.378, 0.531, 0.367);
        let rim = ring(b, mat("#25fbff", true), 0, 0, 0.25, 0.287, 0.051);
        rim.rotation.x = 0;
        rim.scale.y = 1.28;
        star(b, 0, 0, 0.378, 0.178, "#ff47be");
      }
    } else if (index === 0) {
      let crown = group(g, -0.16, 2.25, 0);
      crown.rotation.z = 0.14;
      cyl(crown, gold, 0, 0.12, 0, 0.48, 0.28, 0.42);
      ring(crown, "#ffe04b", 0, 0, 0, 0.415, 0.052);
      for (let j = 0; j < 6; j++) {
        let a = (j * tau) / 6,
          tip = group(crown, 0.45 * sin(a), 0.25, 0.45 * cos(a));
        tip.rotation.y = a;
        shape(
          tip,
          gold,
          [
            [-0.223, -0.045],
            [0, 0.376],
            [0.223, -0.045],
          ],
          0.042,
          0.022,
        ).rotation.x = 0.17;
        ball(tip, "#ffcb1b", 0, 0.39, 0.082, 0.075);
      }
      ball(crown, "#ff3386", 0, 0.15, 0.46, 0.098, 0.117, 0.045);
    } else if (index === 1) {
      let cap = group(g, 0, 2.12, 0);
      cap.rotation.z = -0.12;
      ball(cap, "#fa3e57", 0, 0.06, 0, 0.94, 0.46, 0.78);
      ball(cap, "#ac1b49", 0, 0.04, 0.68, 1.05, 0.08, 0.56);
      ball(cap, "#ff4356", 0, 0.082, 0.67, 1.055, 0.084, 0.56);
      ball(cap, white, 0, 0.54, 0, 0.09);
      star(cap, 0, 0.29, 0.69, 0.15);
    } else if (index === 2) {
      let p = group(g, 0, 2.17, 0.02);
      ball(p, "#1d224d", 0, 0.12, 0, 0.87, 0.55, 0.72);
      let brim = shape(
        p,
        "#201739",
        [
          [-1.18, 0.52],
          [-0.64, 0.37],
          [0, 0.88],
          [0.64, 0.37],
          [1.18, 0.52],
          [0.93, -0.04],
          [-0.93, -0.04],
        ],
        0.14,
        0.055,
      );
      brim.position.z = 0.42;
      line(
        p,
        gold,
        [
          [-1.14, 0.52, 0.62],
          [-0.64, 0.37, 0.62],
          [0, 0.88, 0.62],
          [0.64, 0.37, 0.62],
          [1.14, 0.52, 0.62],
        ],
        0.038,
      );
      ball(p, white, 0, 0.36, 0.63, 0.24, 0.2, 0.04);
      for (let side of [-1, 1])
        ball(p, navy, 0.09 * side, 0.36, 0.68, 0.056, 0.067, 0.017);
      box(p, white, 0, 0.18, 0.63, 0.23, 0.13, 0.06, 0.02);
    } else {
      let h = group(g, 0, 2.25, 0.02);
      ball(h, "#7f36e8", 0, 0.02, 0, 1.19, 0.13, 1.15);
      cyl(h, "#6724c6", 0, 0.52, 0, 0.08, 1.13, 0.77);
      cyl(h, "#ff8b16", 0, 0.24, 0, 0.563, 0.2, 0.698);
      star(h, 0, 1.21, 0.04, 0.24);
      star(h, 0, 0.27, 0.68, 0.18);
    }
  }
  function kitty(parent, col, style, detail, kind = 0) {
    let g = group(parent),
      body = group(g),
      ink = navy;
    const seg = detail ? 42 : 16;
    let head = box(body, col, 0, 1.27, 0, 2.42, 2.08, 1.89, 0.81);
    if (kind === 4) {
      box(body, navy, 0, 1.42, 0.85, 1.89, 0.78, 0.26, 0.13);
      box(body, "#57ffe7", 0, 0.89, 0.97, 0.45, 0.105, 0.1, 0.047);
      ink = "#20f6ff";
    }
    for (let s of [-1, 1]) {
      if (kind === 2) {
        ball(body, navy, s * 0.89, 2.1, 0, 0.49, 0.5, 0.32);
        ball(body, peach, s * 0.94, 2.14, 0.28, 0.266, 0.276, 0.071);
        ball(body, navy, s * 0.49, 1.43, 0.88, 0.392, 0.43, 0.105).rotation.z =
          s * 0.48;
        ink = white;
      } else if (kind === 3) {
        for (let j = -1; j <= 1; j++) {
          ball(
            body,
            "#f62885",
            s * 1.27,
            1.35 + j * 0.42,
            -0.01,
            0.26,
            0.5,
            0.19,
          ).rotation.z = -s * (Math.PI / 2 - j * 0.76);
          ball(
            body,
            "#ff87ad",
            s * (j ? 1.52 : 1.75),
            1.35 + j * 0.74,
            -0.01,
            0.19,
          );
        }
      } else if (kind === 4) {
        ball(body, navy, s * 1.17, 1.4, 0, 0.29, 0.45, 0.4);
        ball(body, "#52ebff", s * 1.3, 1.4, 0, 0.22, 0.33, 0.31);
        line(
          body,
          navy,
          [
            [s * 0.84, 2, 0],
            [s * 1, 2.37, 0],
            [s * 1.29, 2.65, 0],
          ],
          0.055,
        );
        ball(body, peach, s * 1.29, 2.65, 0, 0.16);
      } else {
        let ear = group(body, s * 0.855, 2.06, 0);
        ear.rotation.z = -s * 0.18;
        let shell = shape(
          ear,
          col,
          [
            [-0.37, -0.21],
            [-0.32, 0.16],
            [-0.07, 0.58],
            [0.045, 0.59],
            [0.31, 0.16],
            [0.36, -0.21],
          ],
          0.32,
          0.117,
        );
        shell.position.z = -0.18;
        let core = shape(
          ear,
          "#ff8098",
          [
            [-0.22, -0.045],
            [0, 0.418],
            [0.22, -0.045],
          ],
          0.064,
          0.045,
        );
        core.position.z = 0.228;
        if (kind === 1) {
          ear.scale.set(1.05, 1.46, 1);
          ear.rotation.z = -s * 0.39;
          shell.material = mat("#692544");
          core.material = mat(white);
          ball(
            body,
            white,
            s * 0.69,
            0.93,
            0.825,
            0.44,
            0.255,
            0.119,
          ).rotation.z = s * 0.42;
          ball(
            body,
            "#924735",
            s * 0.47,
            1.8,
            0.907,
            0.2,
            0.06,
            0.05,
          ).rotation.z = -s * 0.24;
        }
        if (kind === 5) {
          ear.scale.set(1.08, 1.38, 1);
          shell.material = mat("#321459");
          const wing = shape(
            body,
            "#442578",
            [
              [0, 0],
              [0.44, 0.55],
              [1.03, 0.64],
              [0.83, 0.24],
              [0.89, -0.11],
              [0.53, -0.09],
              [0.35, -0.42],
              [0, -0.27],
            ],
            0.19,
            0.06,
          );
          wing.position.set(s * 0.99, 1.13, -0.31);
          wing.scale.x = s;
          cyl(body, white, s * 0.24, 0.921, 1.025, 0.082, 0.23, 0.004, 12);
        }
      }

      ball(
        body,
        "#ff7389",
        s * 0.8,
        1.14,
        0.847,
        0.174,
        0.098,
        0.05,
        seg,
      ).rotation.y = s * 0.37;
      ball(body, white, s * 0.85, 0.35, 0.76, 0.32, 0.255, 0.338, seg);
      if (detail)
        for (let k = -1; k <= 1; k++)
          ball(
            body,
            "#f1bbbf",
            s * 0.85 + k * 0.107,
            0.32,
            1.067 - Math.abs(k) * 0.01,
            0.028,
            0.045,
            0.02,
          );
    }
    if (kind !== 4) {
      ball(body, white, 0, 0.84, 0.838, 0.683, 0.445, 0.151, seg);
      ball(body, "#442047", 0, 0.936, 1.001, 0.156, 0.159, 0.033, seg);
      ball(body, "#ff647f", 0, 0.875, 1.037, 0.087, 0.063, 0.023);
      for (let s of [-1, 1]) {
        ball(body, white, s * 0.14, 1.12, 0.98, 0.195, 0.133, 0.066);
        line(
          body,
          "#492139",
          [
            [0, 1.112, 1.067],
            [s * 0.105, 1.027, 1.066],
            [s * 0.211, 1.07, 1.048],
          ],
          0.023,
        );
      }
      ball(body, "#44213b", 0, 1.156, 1.068, 0.086, 0.055, 0.047);
    }
    if (kind === 0 || kind === 1) {
      line(
        body,
        col,
        [
          [-0.4, 0.48, -0.4],
          [-1.33, 0.58, -0.64],
          [-1.63, 1.12, -0.49],
          [-1.53, 1.39, -0.31],
        ],
        kind === 1 ? 0.37 : 0.16,
      );
      ball(body, white, -1.53, 1.39, -0.31, kind === 1 ? 0.37 : 0.168);
    }
    if (style >= 0) hat(body, style);
    if (detail)
      for (let k = -1; k <= 1; k++)
        ball(
          body,
          "#ffffff",
          k * 0.198,
          2.07 - Math.abs(k) * 0.017,
          0.783,
          0.064,
          0.148 - Math.abs(k) * 0.032,
          0.036,
        ).rotation.x = -0.69;
    if (!detail) bake(body);
    let eyes = group(g, 0, 1.43, 0);
    for (let s of [-1, 1]) {
      ball(
        eyes,
        ink,
        s * 0.488,
        0,
        kind === 4 || kind === 2 ? 1.011 : 0.934,
        0.145,
        0.218,
        0.088,
        seg,
      );
      ball(
        eyes,
        kind === 2 ? navy : "#fff",
        s * 0.488 - 0.046,
        0.075,
        kind === 4 || kind === 2 ? 1.094 : 1.018,
        0.046,
        0.054,
        0.018,
      );
      if (detail) ball(eyes, "#e2f6ff", s * 0.488 + 0.043, -0.081, 1.01, 0.023);
    }
    bake(eyes);
    g.userData.eyes = eyes;
    return g;
  }
  function palm(root, x, y, z, size, tilt) {
    let g = group(root, x, y, z);
    g.scale.setScalar(size);
    g.rotation.z = tilt;
    for (let j = 0; j < 6; j++) {
      let stem = cyl(
        g,
        j % 2 ? "#b66032" : "#db8035",
        0.07 * sin(j * 0.7),
        j * 0.332,
        0,
        0.134,
        0.41,
        0.19,
        9,
      );
      stem.rotation.z = -0.12 * cos(j * 0.7);
    }
    for (let j = 0; j < 9; j++) {
      let leaf = group(g, 0, 1.8, 0);
      leaf.rotation.y = (tau * j) / 9;
      let geo = new Q.SphereGeometry(1, 14, 9),
        pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let t = (1 + pos.getZ(i)) / 2;
        pos.setXYZ(
          i,
          pos.getX(i) * 0.35,
          pos.getY(i) * 0.076 + t * (2.5 - t * 2.9) + (j % 2) * t * 0.52,
          1.62 * t,
        );
      }
      geo.computeVertexNormals();
      mesh(leaf, geo, ["#15bc6e", "#6fd938", "#12a875", "#9ee331"][j % 4]);
    }
    for (let s = -1; s < 2; s++)
      ball(g, "#91411a", 0.19 * s, 1.66 + 0.08 * Math.abs(s), 0.17, 0.18);
  }
  function island(side) {
    let g = group(menuScene),
      d = group(g);
    ball(d, "#f49643", 0, -0.17, 0, 2.9, 0.38, 1.78);
    ball(d, "#ffdf83", 0, -0.025, 0, 2.87, 0.4, 1.77);
    for (let j = 0; j < 10; j++)
      ball(
        d,
        j % 2 ? "#75d934" : "#2ebb68",
        2.4 * cos(j * 2.33),
        0.17,
        0.61 * sin(j * 2.33) - 0.27,
        0.45,
        0.28 + (j % 3) * 0.09,
        0.36,
      );
    palm(d, -side * 0.59, 0.35, 0, 1.44, 0.22 * side);
    palm(d, side * 1, 0.3, 0, 0.86, -0.24 * side);
    for (let i of [-1, 1]) {
      let b = box(d, "#908da1", 1.8 * i, 0.2, 0.81, 0.76, 0.61, 0.8, 0.23);
      b.rotation.z = i * 0.3;
    }
    bake(d);
    for (let i of [1, 2])
      ring(
        g,
        mat("#b1fbff", true),
        0,
        -0.21,
        0,
        2.74 + i * 0.39,
        0.039,
      ).scale.y = 0.68;
    return g;
  }
  const shores = [island(-1), island(1)];
  const raft = group(menuScene),
    bobber = group(raft);
  function floatie(g) {
    let base = group(g);
    for (let j = 0; j < 12; j++) {
      let o = mesh(
        base,
        new Q.TorusGeometry(1.38, 0.359, 24, 10, tau / 12 + 0.002),
        j % 2 ? white : "#ff404e",
      );
      o.rotation.order = "YXZ";
      o.rotation.x = -Math.PI / 2;
      o.rotation.y = (j * tau) / 12;
    }
    cyl(base, "#ef444d", 0, -0.08, 0, 1.33, 0.16);
    bake(base);
  }
  floatie(bobber);
  shadow(raft, 0, -0.42, 0.09, 2.27, 2.06);
  let seat = shadow(bobber, 0, 0.01, 0, 1.57, 1.52);
  let ripples = [1.93, 2.35, 2.91].map((r) =>
    ring(raft, mat("#b4ffff", true), 0, -0.393, 0, r, 0.024),
  );
  let mascot = null,
    shown = "",
    turn = 0,
    hop = -3,
    held = false,
    spin = 0;
  let decor = [];
  for (let j = 0; j < 8; j++) {
    let side = j % 2 === 0 ? -1 : 1,
      x = side * [1.78, 1.74, 2.17, 2.15, 1.86, 1.64, 1.5, 2.03][j];
    let y = [2.09, 1.57, 1.69, 2.11, 0.58, 2.43, 0.34, 0.81][j];
    let obj =
      j < 2
        ? star(raft, x, y, 0, 0.22)
        : ball(
            raft,
            j % 3 === 0 ? "#fff" : "#94f4ff",
            x,
            y,
            0.2,
            0.067,
            0.13,
            0.076,
          );
    obj.rotation.z = side * -0.5;
    decor.push([obj, y]);
  }
  function disposeBaked(root) {
    root.traverse((m) => {
      if (m.material === gloss) m.geometry.dispose();
    });
    root.removeFromParent();
  }
  function orth(width, height, angle, x, y, z, offset = 0) {
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2 + offset;
    camera.bottom = -height / 2 + offset;
    camera.position.set(x, y + 700 * sin(angle), z + 700 * cos(angle));
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  let previous = 0;
  // Render portraits from the same models as the arena. Cache the small cutouts.
  const portraits = [];
  function portrait(id) {
    if (portraits[id]) return portraits[id];
    let room = scene(),
      model = kitty(room, crew[id].color, -1, true, id);
    model.rotation.y = 0.22;
    let size = Math.min(W, H) / (id === 5 ? 4.38 : 3.85);
    orth(W / size, H / size, 0.17, 0, 1.48, 0);
    renderer.render(room, camera);
    const cv = document.createElement("canvas"),
      edge = Math.min(canvas.width, canvas.height);
    cv.width = cv.height = 216;
    cv.getContext("2d").drawImage(
      canvas,
      (canvas.width - edge) / 2,
      (canvas.height - edge) / 2,
      edge,
      edge,
      0,
      0,
      216,
      216,
    );
    disposeBaked(model);
    return (portraits[id] = cv.toDataURL());
  }
  let treasureRoom, trunk, hinge, lootHero, sparkles, coins;
  function buildChest() {
    treasureRoom = scene();
    trunk = group(treasureRoom);
    hinge = group(trunk, 0, 0.08, -0.9);
    const lid = group(hinge, 0, 0, 0.9);
    box(trunk, "#7031db", 0, -0.49, 0, 3.23, 1.28, 2.01, 0.26);
    box(trunk, "#461aac", 0, -0.98, 0, 3.29, 0.35, 2.07, 0.15);
    box(trunk, gold, 0, 0.053, 0, 3.39, 0.24, 2.17, 0.094);
    box(trunk, mat("#fff77e", true), 0, 0.167, 0, 3.12, 0.06, 1.88, 0.03);
    box(lid, "#a55bff", 0, 0.555, 0, 3.27, 1.05, 2.04, 0.36);
    box(lid, "#ffbe28", 0, 0.14, 0, 3.41, 0.2, 2.19, 0.08);
    for (let s of [-1, 1]) {
      box(trunk, gold, 1.18 * s, -0.49, 0, 0.35, 1.36, 2.09, 0.12);
      box(lid, "#ffd53b", 1.18 * s, 0.585, 0, 0.35, 1.15, 2.13, 0.185);
      for (let y of [-0.77, -0.36])
        ball(trunk, "#fff087", 1.18 * s, y, 1.02, 0.089);
      ball(lid, "#fff185", 1.18 * s, 0.54, 1.061, 0.089);
      box(trunk, gold, 1.68 * s, -0.46, 0, 0.22, 0.45, 0.94, 0.11);
    }
    box(lid, "#ff9918", 0, 0, 1.08, 1.03, 1.03, 0.29, 0.14);
    box(lid, "#ffe354", 0, 0.028, 1.155, 0.95, 0.93, 0.24, 0.1);
    box(lid, "#292080", 0, 0.022, 1.282, 0.54, 0.54, 0.09, 0.04).rotation.z =
      0.785;
    box(lid, "#19e5ff", 0, 0.04, 1.33, 0.422, 0.422, 0.18, 0.082).rotation.z =
      0.785;
    ball(lid, white, -0.066, 0.15, 1.424, 0.063, 0.034, 0.02);
    sparkles = Array.from({ length: 16 }, (_, i) =>
      star(
        treasureRoom,
        0,
        0,
        0,
        0.09 + (i % 3) * 0.045,
        i % 2 ? "#ffe333" : white,
      ),
    );
    coins = group(treasureRoom);
    for (let j = -1; j <= 1; j++) {
      const coin = group(coins, j * 1.02, j ? -0.22 : 0.25, j ? 0 : 0.75);
      coin.rotation.z = j * -0.36;
      coin.rotation.y = j * 0.35;
      cyl(coin, gold, 0, 0, 0, 0.79, 0.24).rotation.x = Math.PI / 2;
      ring(coin, "#ffea79", 0, 0, 0.118, 0.678, 0.076).rotation.x = 0;
      star(coin, 0, 0, 0.13, 0.5, "#fff279");
    }
  }
  function vault(now, elapsed, id) {
    if (!treasureRoom) buildChest();
    const scale = Math.min(H * 0.133, W * 0.185);
    orth(W / scale, H / scale, 0.248, 0, 0, 0, (-H * 0.079) / scale);
    const clamp = (n) => Math.min(1, Math.max(0, n)),
      opening = clamp((elapsed - 0.24) / 0.36),
      reveal = clamp((elapsed - 0.51) / 0.49);
    if (lootHero && lootHero.userData.id !== id) {
      disposeBaked(lootHero);
      lootHero = null;
    }
    if (id >= 0 && !lootHero) {
      lootHero = kitty(treasureRoom, crew[id].color, -1, true, id);
      lootHero.userData.id = id;
    }
    hinge.rotation.x = -(1 - (1 - opening) ** 3) * 1.95;
    trunk.rotation.y = 0.27 + 0.14 * sin(now * 1.8);
    trunk.rotation.z =
      elapsed >= 0 && elapsed < 0.32
        ? 0.074 * sin(elapsed * 57)
        : 0.035 * sin(now * 2);
    trunk.position.y = 0.095 * sin(now * 2.7) - reveal * 1.58;
    trunk.scale.setScalar(1 - 0.99 * reveal);
    trunk.visible = reveal < 1;
    const prize = lootHero || coins;
    coins.visible = !lootHero && reveal > 0;
    prize.visible = reveal > 0;
    prize.scale.setScalar(
      Math.max(0.001, 1 - (1 - reveal) ** 3 + sin(reveal * Math.PI) * 0.21),
    );
    prize.position.y =
      0.11 * sin(now * 3) - (lootHero ? 1.44 : 0) - (1 - reveal) * 1.1;
    prize.rotation.y = 0.14 + 0.26 * sin(now * 2) + 6.28 * (1 - reveal) ** 3;
    sparkles.forEach((v, i) => {
      const a = i * 2.4 + now * 0.36,
        r = 2.27 + 0.35 * sin(i * 7 + now) - opening * (1 - reveal) * 1.65;
      v.position.set(r * cos(a), r * 0.69 * sin(a), 0.34);
      v.rotation.z = a + now;
      v.scale.setScalar(
        0.58 + 0.42 * sin(i + now * 3) + 0.7 * sin(reveal * Math.PI),
      );
    });
    renderer.render(treasureRoom, camera);
  }
  function lobby(now, color, style, kind) {
    ambiance();
    let dt = Math.min(0.05, Math.max(0, now - previous));
    previous = now;
    if (shown !== color + style + kind) {
      if (mascot) disposeBaked(mascot);
      mascot = kitty(bobber, color, style, true, kind);
      shown = color + style + kind;
      hop = now;
      turn = 0.44;
    }
    let tiny = H <= 550,
      sz = Math.min(W * 0.139, H * (tiny ? 0.076 : 0.082));
    let a = 0.325,
      center = H * (tiny ? 0.44 : 0.48);
    orth(W / sz, H / sz, a, 0, 1.07, 0, (center - H / 2) / sz);
    for (let i = 0; i < 2; i++) {
      let b = shores[i],
        s = i ? 1 : -1;
      b.scale.setScalar(Math.min((W / sz) * 0.061, 0.83) * (i ? 0.88 : 1));
      b.position.set(
        ((s * W) / sz) * 0.461,
        (center - H * (i ? 0.455 : 0.413)) / sz + 1.07 - 1.42,
        -4,
      );
    }
    if (!held) {
      turn += spin * dt;
      spin *= Math.exp(-dt * 5.7);
      turn = atan(turn) * Math.exp(-dt * 3);
    }
    let jump = Math.max(0, 1 - (now - hop) / 0.56);
    bobber.position.y = 0.065 * sin(now * 2.6);
    bobber.rotation.z = 0.042 * sin(now * 2.1);
    mascot.position.y = 0.024 + 0.55 * sin(jump * Math.PI);
    mascot.rotation.y = turn + 0.12 * sin(now * 1.14) + 0.13;
    mascot.rotation.x = -0.078;
    mascot.userData.eyes.scale.y =
      1 - 0.94 * Math.max(0, 1 - Math.abs((now % 3.6) - 0.12) / 0.12);
    ripples.forEach((v, i) => {
      v.scale.setScalar(1 + 0.058 * sin(now * 2 - i));
      v.position.z = 0.13 * sin(now * 2 - i);
    });
    decor.forEach(([o, y], i) => {
      o.position.y = y + 0.108 * sin(now * 2 + i);
      if (i < 2) o.rotation.y = now * 1.24 + i;
    });
    renderer.render(menuScene, camera);
  }
  function atan(angle) {
    return Math.atan2(sin(angle), cos(angle));
  }
  function rotate(dx, release = false) {
    held = !release;
    turn += dx;
    spin = release ? spin : dx * 30;
  }
  function bounce() {
    hop = performance.now() / 1000;
  }
  // Playfield and props
  const floor = group(arena, 200, 0, 200);
  cyl(floor, "#f8934f", 0, -4, 0, 196, 7, 194, 160);
  cyl(floor, "#ffe9a5", 0, -1.34, 0, 196, 2.4, 197, 160);
  cyl(floor, mat("#dff8ef", true), 0, -0.2, 0, 195, 0.4, 195, 192);
  ring(floor, white, 0, -0.05, 0, 195, 0.88);
  for (let i = 0; i < 20; i++) {
    let a = (i * tau) / 20;
    let g = group(floor, 208 * sin(a), -2, 208 * cos(a));
    g.scale.setScalar(5.5 + (i % 3));
    ball(g, "#ffcb71", 0, -0.18, 0, 1.34, 0.4, 1.09, 12);
    palm(g, 0, 0.2, 0, 0.87, 0.27 * sin(a * 7));
    bake(g);
  }
  let spots = new Q.InstancedMesh(
    new Q.CircleGeometry(1, 6),
    mat("#c5ede3", true),
    1200,
  );
  const temp = new Q.Object3D();
  let seed = 127;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1200; i++) {
    let a = rnd() * tau,
      r = 194 * Math.sqrt(rnd());
    temp.position.set(r * cos(a), 0.018, r * sin(a));
    temp.scale.setScalar(0.14 + rnd() * 0.38);
    temp.rotation.x = -Math.PI / 2;
    temp.updateMatrix();
    spots.setMatrixAt(i, temp.matrix);
  }
  floor.add(spots);
  let sea = new Q.MeshBasicMaterial({ color: "#3cceeb" });
  cyl(floor, sea, 0, -3.3, 0, 870, 1);
  for (let i = 0; i < 5; i++)
    ring(
      floor,
      mat(i === 0 ? "#99ffff" : "#68e4ed", true),
      0,
      -2.81,
      0,
      199 + i * 4,
      0.44,
    );
  // A chamfer distance field adds a rolled glossy lip to each captured region.
  // Only upload this mask after a change of territory.
  const dist = new Uint8Array(400 * 400);
  const edgeTexture = new Q.DataTexture(dist, 400, 400, Q.RedFormat);
  edgeTexture.minFilter = edgeTexture.magFilter = Q.LinearFilter;
  edgeTexture.unpackAlignment = 1;
  function edges() {
    dist.fill(0);
    for (let i = 401; i < land.length - 401; i++) {
      let owner = land[i];
      if (!owner || owner === 255) continue;
      if (
        land[i - 1] === owner &&
        land[i + 1] === owner &&
        land[i - 400] === owner &&
        land[i + 400] === owner
      ) {
        dist[i] = Math.min(
          255,
          dist[i - 1] + 24,
          dist[i - 400] + 24,
          dist[i - 401] + 34,
          dist[i - 399] + 34,
        );
      }
    }
    for (let i = land.length - 402; i >= 401; i--) {
      if (dist[i])
        dist[i] = Math.min(
          dist[i],
          dist[i + 1] + 24,
          dist[i + 400] + 24,
          dist[i + 401] + 34,
          dist[i + 399] + 34,
        );
    }
    edgeTexture.needsUpdate = true;
  }
  function jelly(col) {
    let k = "jelly" + col;
    if (materials.has(k)) return materials.get(k);
    let m = new Q.MeshPhongMaterial({
      color: col,
      shininess: 30,
      specular: 0x151420,
      flatShading: true,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.borderDist = { value: edgeTexture };
      shader.vertexShader =
        "varying vec3 islandPoint;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n islandPoint=(modelMatrix * vec4(position,1.0)).xyz;",
        );
      shader.fragmentShader =
        "varying vec3 islandPoint; uniform sampler2D borderDist;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
    vec2 surf=islandPoint.xz/400.;
    float depthIn=texture2D(borderDist,surf).r;
    float rim=texture2D(borderDist,surf+vec2(.002,.003)).r-texture2D(borderDist,surf-vec2(.002,.003)).r;
    float factor=smoothstep(.86,1.37,islandPoint.y);
    float bright=smoothstep(.0,.31,depthIn);
    outgoingLight *= mix(.46,.79,factor)*(.85+.15*bright);
    outgoingLight += vec3(.1,.14,.18)*max(rim,0.)+vec3(.17)*factor*(1.-smoothstep(.0,.115,depthIn));
    outgoingLight += vec3(.44)*factor*smoothstep(.12,.22,rim)*(1.-smoothstep(.155,.28,depthIn));
    #include <opaque_fragment>`,
        );
    };
    materials.set(k, m);
    return m;
  }
  function tile(t, index) {
    if (!t.rings.length) return null;
    let shapes = [];
    for (let polygon of t.rings) {
      let shape = new Q.Shape();
      for (let j = 0; j < polygon.length; j++) {
        let path = j ? new Q.Path() : shape,
          pts = polygon[j];
        let [x, y] = pts.at(-1),
          [u, v] = pts[0];
        path.moveTo((x + u) / 2, -(y + v) / 2);
        for (let i = 0; i < pts.length; i++) {
          let [x, y] = pts[i],
            [u, v] = pts[(i + 1) % pts.length];
          path.quadraticCurveTo(x, -y, (x + u) / 2, -(y + v) / 2);
        }
        path.closePath();
        if (j) shape.holes.push(path);
      }
      shapes.push(shape);
    }
    let geo = new Q.ExtrudeGeometry(shapes, {
      depth: 1.04,
      bevelSegments: 2,
      bevelSize: 0.28,
      bevelThickness: 0.36,
      curveSegments: 2,
    });
    let tile = mesh(arena, geo, jelly(t.col), 0, 0.03 + index * 0.014, 0);
    tile.rotation.x = -Math.PI / 2;
    return tile;
  }
  function pickup(type) {
    let g = new Q.Group();
    if (type === "gem") {
      let points = [
        [-0.54, 0.12],
        [-0.32, 0.42],
        [0.32, 0.42],
        [0.54, 0.12],
        [0, -0.52],
      ];
      let solid = shape(g, "#8e38ff", points, 0.2, 0.04);
      let facet = shape(
        g,
        "#ffaeff",
        [
          [-0.28, 0.117],
          [0.28, 0.117],
          [0, -0.43],
        ],
        0.014,
        0.012,
      );
      facet.position.z = 0.246;
      let top = shape(
        g,
        "#ffd7fd",
        [
          [-0.26, 0.158],
          [0.26, 0.158],
          [0, 0.404],
        ],
        0.016,
        0.01,
      );
      top.position.z = 0.245;
    } else if (type === "magnet") {
      line(
        g,
        "#fe2356",
        [
          [-0.3, 0.28, 0],
          [-0.3, -0.17, 0],
          [0, -0.42, 0],
          [0.3, -0.17, 0],
          [0.3, 0.28, 0],
        ],
        0.137,
      );
      for (let sign of [-1, 1])
        box(g, "#e1fbff", sign * 0.3, 0.35, 0, 0.28, 0.23, 0.27, 0.03);
    } else if (type === "ice") {
      for (let i = 0; i < 6; i++) {
        let arm = group(g);
        arm.rotation.z = (i * tau) / 6;
        box(arm, "#0376ff", 0, 0.28, 0, 0.116, 0.61, 0.15, 0.046);
        for (let s of [-1, 1])
          box(
            arm,
            "#1595ff",
            s * 0.095,
            0.36,
            0,
            0.099,
            0.31,
            0.15,
            0.043,
          ).rotation.z = -s * 0.78;
      }
      ball(g, white, 0, 0, 0.09, 0.13);
    } else if (type === "star") star(g, 0, 0, 0, 0.52);
    else if (type === "chest") {
      box(g, "#9b4620", 0, -0.137, 0, 1.08, 0.54, 0.73, 0.11);
      box(g, "#ed4b31", 0, 0.174, 0, 1.08, 0.45, 0.73, 0.16);
      box(g, gold, 0, 0.01, 0, 1.1, 0.105, 0.76, 0.038);
      for (let s of [-1, 1])
        box(g, "#ffb515", s * 0.386, 0, 0, 0.126, 0.84, 0.77, 0.075);
      box(g, gold, 0, -0.016, 0.416, 0.31, 0.32, 0.11, 0.056);
      ball(g, navy, 0, 0.012, 0.48, 0.06, 0.076, 0.02);
    } else {
      box(g, "#6534bd", 0, 0.02, 0, 9, 0.54, 13, 0.25);
      box(g, "#ff4496", 0, 0.32, 0, 8.5, 0.36, 12.5, 0.16);
      for (let j = -1; j < 2; j++)
        for (let s of [-1, 1])
          box(
            g,
            white,
            s * 1.35,
            0.61,
            j * 3.48,
            3.98,
            0.25,
            1.53,
            0.1,
          ).rotation.y = -s * 0.63;
    }
    return bake(g);
  }
  let prototypes = {};
  for (let type of ["gem", "ice", "star", "chest", "magnet", "pad"])
    prototypes[type] = pickup(type);
  let pools = {};
  function spawn(kind, i) {
    let list = (pools[kind] ??= []);
    if (!list[i]) {
      let g = group(arena),
        m = prototypes[kind].clone();
      g.add(m);
      if (kind !== "pad") shadow(g, 0, 0, 0, 1.05, 0.73);
      list[i] = g;
    }
    return list[i];
  }
  function floating(kind, i, x, z, size, t, visible) {
    let g = spawn(kind, i);
    g.visible = visible;
    if (!visible) return;
    let y = land[at(x, z)] ? 1.57 : 0.13;
    g.position.set(x, y, z);
    g.scale.setScalar(size);
    let m = g.children[0];
    m.position.y = 0.69 + 0.109 * sin(i + t * 2.7);
    m.rotation.x = -0.72;
    m.rotation.y = sin(t * 2 + i) * 0.51;
  }
  const bead = new Q.SphereGeometry(1, 8, 6);
  const paint = new Q.MeshPhongMaterial({
    color: 0xc9c9d8,
    shininess: 28,
    specular: 0x353544,
  });
  const stripes = new Q.InstancedMesh(bead, paint, 6000);
  stripes.frustumCulled = false;
  stripes.instanceMatrix.setUsage(Q.DynamicDrawUsage);
  arena.add(stripes);
  let count = 0,
    tint = new Q.Color();
  function drop(x, y, z, r, color, h = 1.28) {
    if (count >= 6000) return;
    temp.position.set(x, y, z);
    temp.scale.set(r, h, r);
    temp.rotation.set(0, 0, 0);
    temp.updateMatrix();
    stripes.setMatrixAt(count, temp.matrix);
    stripes.setColorAt(count++, tint.set(color));
  }
  let gates = [-1, 1].map((side) => {
    let g = group(arena);
    ring(g, mat("#6a26ea", true), 0, 0, 0, 8.5, 1.25);
    ring(g, mat("#f19cff", true), 0, 0.87, 0, 8.5, 0.51);
    ring(g, mat("#a527fa", true), 0, 0.3, 0, 6.6, 0.59);
    for (let j = 0; j < 6; j++) {
      let a = (tau * j) / 6;
      ball(g, mat("#fff", true), 8.5 * sin(a), 1.45, 8.5 * cos(a), 0.77);
    }
    return g;
  });
  let beaconObject = group(arena);
  ring(beaconObject, mat("#ffb400", true), 0, 0.12, 0, 18, 1.04);
  ring(beaconObject, mat("#fff5ae", true), 0, 0.72, 0, 18, 0.64);
  for (let i = 0; i < 8; i++) {
    let a = (tau * i) / 8;
    star(beaconObject, 18 * cos(a), 1.2, 18 * sin(a), 1.34).rotation.x = -1;
  }
  const tower = group(beaconObject);
  cyl(tower, "#30399d", 0, 0.35, 0, 3.8, 0.7, 4.2);
  cyl(tower, white, 0, 2.1, 0, 2.43, 2.9, 3.2);
  cyl(tower, "#ff314c", 0, 4.35, 0, 2, 1.9, 2.48);
  cyl(tower, white, 0, 6.27, 0, 1.58, 2, 2);
  cyl(tower, "#242957", 0, 7.36, 0, 2.55, 0.61, 2.55);
  cyl(tower, mat("#fff68e", true), 0, 8.94, 0, 1.7, 2.68);
  cyl(tower, "#fe353e", 0, 11.3, 0, 0.06, 2.25, 2.4);
  ball(tower, mat("#ffe323", true), 0, 12.58, 0, 0.68);
  const shaft = mesh(
    tower,
    new Q.CylinderGeometry(4, 0.3, 15, 12),
    new Q.MeshBasicMaterial({
      color: "#fff383",
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
    }),
    7,
    9,
    0,
  );
  shaft.rotation.z = -Math.PI / 2;
  let nightOn;
  function ambiance() {
    if (nightOn === pref.night) return;
    nightOn = pref.night;
    mat("#dff8ef", true).color.set(nightOn ? "#252551" : "#dff8ef");
    spots.material.color.set(nightOn ? "#474175" : "#c5ede3");
    sea.color.set(nightOn ? "#120f44" : "#3cceeb");
    mat("#68e4ed", true).color.set(nightOn ? "#4539a0" : "#68e4ed");
    mat("#142a87", true).color.set(nightOn ? "#fffab7" : "#142a87");
    for (let island of shores)
      island.children[0].traverse((m) => {
        if (m.isMesh) {
          m.material = nightOn ? dusk : gloss;
        }
      });
  }
  let dusk = new Q.MeshPhongMaterial({
    vertexColors: true,
    color: "#8983dc",
    emissive: "#20114e",
  });
  let units = [],
    ground = [],
    tracked,
    level,
    zoomFactor = 1,
    angle = 1,
    screenScale = 1;
  function begin() {
    for (let unit of units) {
      disposeBaked(unit.kitty);
      unit.removeFromParent();
    }
    for (let tile of ground)
      if (tile) {
        tile.geometry.dispose();
        tile.removeFromParent();
      }
    for (let list of Object.values(pools))
      for (let v of list) if (v) v.visible = false;
    ground = [];
    tracked = players;
    level = [];
    zoomFactor = 1;
    angle = wide ? 1.39 : 1.006;
    units = players.map((p, i) => {
      let g = group(arena);
      g.kitty = kitty(g, p.t.col, i ? -1 : wear, false, p.hero);
      g.kitty.scale.setScalar(i ? 3.29 : 4.15);
      g.shadow = shadow(g, 0, 0.12, 0, 7.6, 6.1);
      g.arrow = group(g);
      let v = shape(
        g.arrow,
        mat("#142a87", true),
        [
          [-2.2, -1],
          [0, 2.6],
          [2.2, -1],
          [0, -0.24],
        ],
        0.36,
        0.18,
      );
      v.rotation.x = -Math.PI / 2;
      v.position.z = -10;
      v.position.y = 2.2;
      g.aura = ring(g, mat("#ffec5d", true), 0, 1.9, 0, 6.9, 0.45);
      return g;
    });
  }
  function game(t, dt) {
    ambiance();
    if (tracked !== players) begin();
    let damping = 1 - Math.exp(-dt * 7);
    let target = wide ? 1.39 : 1.006;
    angle += (target - angle) * damping;
    zoomFactor +=
      ((wide ? 0.63 : 1) * (cool - time > 5.2 ? 0.91 : 1) - zoomFactor) *
      damping;
    let s = Math.max(1.7, Math.min(7.5, Math.min(W, H) / 126)) * zoomFactor;
    screenScale = s;
    orth(W / s, H / s, angle, me.x, 4, me.y);
    if (teams.some((t, i) => level[i] !== t.rings)) edges();
    for (let i = 0; i < teams.length; i++) {
      let team = teams[i];
      if (level[i] === team.rings) continue;
      if (ground[i]) {
        ground[i].geometry.dispose();
        ground[i].removeFromParent();
      }
      ground[i] = tile(team, i);
      level[i] = team.rings;
    }
    items.forEach(([x, z, gold], i) => {
      for (let type of ["star", "ice"])
        floating(type, i, x, z, 7, t, (type === "star") === !!gold);
    });
    gems.forEach((v, i) =>
      floating("gem", i, v.x, v.y, 5.75, t, v.back <= time),
    );
    chests.forEach((v, i) =>
      floating("chest", i, v.x, v.y, 9, t, v.back <= time),
    );
    pads.forEach((v, i) => {
      let g = spawn("pad", i);
      g.visible = true;
      g.position.set(v.x, land[at(v.x, v.y)] ? 1.52 : 0.12, v.y);
      g.rotation.y = -v.dir - Math.PI / 2;
    });
    gates.forEach((g, i) => {
      let v = portals[i];
      g.position.set(v.x, land[at(v.x, v.y)] ? 1.63 : 0.27, v.y);
      g.rotation.y = t * 1.66;
    });
    beaconObject.visible = !!zone;
    if (zone) {
      beaconObject.position.set(zone.x, 1.8, zone.y);
      beaconObject.rotation.y = t * 0.37;
    }
    magnets.forEach((v, i) =>
      floating("magnet", i, v.x, v.y, 8, t, v.back <= time),
    );
    for (let i = 0; i < 12; i++) {
      let m = shower[i];
      floating(
        "gem",
        i + 42,
        m?.x || 0,
        m?.y || 0,
        6.6,
        t,
        !!m && m.back <= time,
      );
      if (m && m.back <= time) {
        let g = pools.gem[i + 42];
        g.children[0].position.y += Math.max(0, (m.ends - time - 9) * 5);
      }
    }
    count = 0;
    for (let j = 0; j < players.length; j++) {
      let p = players[j],
        unit = units[j],
        k = unit.kitty;
      unit.visible = !p.dead;
      if (p.dead) continue;
      let groundY = land[at(p.x, p.y)] ? 1.56 : 0.16;
      unit.position.set(p.x, 0, p.y);
      unit.shadow.position.y = groundY;
      unit.shadow.position.z = 1.15;
      unit.arrow.rotation.y = -p.a - Math.PI / 2;
      unit.arrow.visible = p === me;
      unit.aura.visible =
        p.shield ||
        p.superEnd > time ||
        p.sprint > time ||
        (p === me && cool - time > 5.2);
      unit.aura.scale.setScalar(0.97 + 0.05 * sin(6 * t));
      k.position.y = groundY + 0.24 + 0.28 * sin(6 * t + j);
      k.rotation.order = "ZXY";
      k.rotation.x = -angle + 0.23;
      k.rotation.z = -cos(p.a) * 0.126;
      k.rotation.y = 0.27 * cos(p.a);
      k.userData.eyes.scale.y =
        1 - 0.93 * Math.max(0, 1 - Math.abs(((t + j) % 3) - 0.11) / 0.11);
      for (let i = 0; i < p.path.length; i++) {
        let v = p.path[i],
          r = v.w || 2.4;
        if (
          Math.abs(v.x - me.x) * s > W * 0.55 + 24 ||
          Math.abs(v.y - me.y) * s * sin(angle) > H * 0.55 + 30
        )
          continue;
        let y = land[at(v.x, v.y)] ? 1.78 : 0.39;
        drop(v.x, y, v.y, r, r > 5 ? "#ffbf05" : p.t.col);
        if (!j && profile.style) {
          if (profile.style === 1 && i % 6 === 0)
            drop(v.x, y + 1.35, v.y, 1.17, "#ffffff", 0.76);
          if (profile.style === 2)
            drop(
              v.x,
              y + 1,
              v.y,
              1.66,
              "hsl(" + ((i * 5) % 360) + ",94%,64%)",
              0.76,
            );
          if (profile.style === 3 && (i + Math.floor(time * 15)) % 12 < 4)
            drop(v.x, y + 1.12, v.y, 1.38, "#fff232", 0.66);
        }
      }
    }
    for (let v of fx) {
      let age = time - v.start,
        r = 1.45 * (1 - age / 0.55);
      if (r > 0)
        drop(
          v.x + age * v.vx,
          4 + 10 * sin((age / 0.55) * Math.PI),
          v.y + age * v.vy,
          r,
          v.col,
          r,
        );
    }
    stripes.count = count;
    stripes.instanceMatrix.needsUpdate = true;
    if (stripes.instanceColor) stripes.instanceColor.needsUpdate = true;
    renderer.render(arena, camera);
  }
  function resize(w, h, d) {
    renderer.setPixelRatio(
      pref.quality
        ? Math.min(1, d, Math.sqrt(850000 / (w * h)))
        : Math.min(2, d, Math.sqrt(2350000 / (w * h))),
    );
    renderer.setSize(w, h, false);
  }
  return {
    resize,
    lobby,
    portrait,
    vault,
    game,
    bounce,
    rotate,
    get tilt() {
      return sin(angle);
    },
    get scale() {
      return screenScale;
    },
  };
}
