import * as THREE from './three/three.module.min.js';

const amber = 0xffbb58;
const mint = 0x77fbe7;
const paper = 0xffedbd;
const navy = 0x183564;
const ink = 0x102440;
const ramp = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b);

function group(parent, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

function mesh(parent, geometry, color, x, y, z, lit = false) {
  const material = lit ? new THREE.MeshStandardMaterial({ color, roughness: .4 })
    : new THREE.MeshBasicMaterial({ color });
  const item = new THREE.Mesh(geometry, material);
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}

function slab(parent, w, h, depth, color, x, y, z) {
  const r = Math.min(.09, w / 2, h / 2);
  const a = w / 2, b = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-a + r, b);
  shape.lineTo(a - r, b).quadraticCurveTo(a, b, a, b - r);
  shape.lineTo(a, -b + r).quadraticCurveTo(a, -b, a - r, -b);
  shape.lineTo(-a + r, -b).quadraticCurveTo(-a, -b, -a, -b + r);
  shape.lineTo(-a, b - r).quadraticCurveTo(-a, b, -a + r, b);
  return mesh(parent, new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: false, curveSegments: 4
  }), color, x, y, z, depth > .1);
}

function caption(parent, text, x, y) {
  const surface = document.createElement('canvas');
  surface.width = 512;
  surface.height = 104;
  const ctx = surface.getContext('2d');
  ctx.fillStyle = '#fff4d8';
  ctx.textAlign = 'center';
  ctx.font = '600 66px system-ui';
  ctx.fillText(text, 256, 75);
  const map = new THREE.CanvasTexture(surface);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }));
  sprite.position.set(x, y, .4);
  sprite.scale.set(2.54, .516, 1);
  parent.add(sprite);
}

function documentPage(parent, color, lines) {
  slab(parent, 1.28, 1.56, .13, color, 0, 0, 0);
  for (let i = 0; i < lines; i++) {
    slab(parent, i === lines - 1 ? .52 : .88, .075, .02, ink, i === lines - 1 ? -.18 : 0, .48 - i * .22, .14);
  }
}

function factory(press, manual, order) {
  const hot = 0xff6740;
  for (const x of [-.65, .65]) {
    slab(press, .16, 1.48, .25, mint, x, -.04, 0);
  }
  slab(press, 1.7, .26, .4, navy, 0, -.76, -.07);
  slab(press, 1.7, .27, .4, amber, 0, .68, -.07);
  slab(press, .34, .57, .25, navy, 0, .37, 0);
  slab(press, 1.07, .16, .4, paper, 0, .01, -.08);
  const tire = mesh(press, new THREE.TorusGeometry(.36, .16, 16, 36), ink, 0, -.32, .25, true);
  tire.rotation.x = 1.15;
  const dial = group(press, 0, .61, .4);
  mesh(dial, new THREE.CircleGeometry(.48, 40), ink, 0, 0, 0);
  mesh(dial, new THREE.TorusGeometry(.46, .04, 8, 40), paper, 0, 0, .01);
  mesh(dial, new THREE.TorusGeometry(.36, .055, 8, 20, 1.05), hot, 0, 0, .025);
  const needle = group(dial, 0, 0, .05);
  slab(needle, .055, .37, .02, paper, 0, .16, 0);
  mesh(needle, new THREE.CircleGeometry(.08, 16), amber, 0, 0, .03);

  const book = group(manual, 0, 0, .32);
  for (const side of [-1, 1]) {
    const page = group(book);
    page.rotation.y = -.32 * side;
    slab(page, .85, 1.27, .11, navy, .43 * side, 0, 0);
    slab(page, .79, 1.17, .04, paper, .4 * side, .04, .12);
    for (let row = 0; row < 5; row++) {
      slab(page, .55, .054, .02, ink, .4 * side, .43 - row * .19, .17);
    }
  }
  const scan = slab(book, 1.64, .09, .02, hot, 0, .4, .56);
  const agents = [-1, 1].map(side => {
    const agent = group(manual, side * 1.15, .6, .59);
    slab(agent, .61, .46, .17, side < 0 ? mint : amber, 0, 0, 0);
    slab(agent, .49, .29, .05, ink, 0, 0, .18);
    for (const x of [-.1, .1]) slab(agent, .066, .14, .03, paper, x, 0, .24);
    agent.rotation.z = side * .22;
    return agent;
  });

  documentPage(order, paper, 3);
  slab(order, .66, .22, .08, amber, 0, .73, .16);
  const clock = group(order, 0, -.35, .27);
  mesh(clock, new THREE.CircleGeometry(.32, 40), ink, 0, 0, 0);
  mesh(clock, new THREE.TorusGeometry(.32, .034, 8, 40), amber, 0, 0, .02);
  slab(clock, .052, .25, .03, paper, 0, .107, .04);
  slab(clock, .052, .19, .03, paper, .06, -.05, .04).rotation.z = .89;

  return t => {
    needle.rotation.z = .88 - 1.97 * THREE.MathUtils.smoothstep(t, .05, .28);
    scan.position.y = .46 - .79 * THREE.MathUtils.smoothstep(t, .28, .65);
    agents.forEach((agent, i) => {
      agent.position.y = .61 + .17 * Math.sin(14 * t + i * Math.PI);
      agent.scale.setScalar(.62 + .38 * THREE.MathUtils.smoothstep(t, .13 + i * .19, .3 + i * .19));
    });
  };
}

function factoryFilm(scene) {
  const source = group(scene, -2.58, -.44);
  const core = group(scene, 0, .76);
  const result = group(scene, 2.58, -.44);
  const animate = factory(source, core, result);
  caption(scene, 'CP-003', -2.58, -1.84);
  caption(scene, 'Plant manual', 0, 2.55);
  caption(result, 'Draft order', 0, -1.36);
  const camera = new THREE.PerspectiveCamera(41, 900 / 760, .1, 52);
  const light = new THREE.PointLight(0xffbb70, 15);
  scene.add(new THREE.HemisphereLight(0xfff3d4, 0x7879ff, 2.1), light);
  const tunnel = group(scene, 0, .76, 0);
  for (let i = 0; i < 12; i++) {
    const ring = mesh(tunnel, new THREE.TorusGeometry(3.2 + .15 * i, .035, 6, 80), 0x316790, 0, 0, -2 - 1.5 * i);
    ring.material.transparent = true;
    ring.material.opacity = .55 - .04 * i;
  }
  const gyroscope = group(scene, 0, .76, 0);
  for (let i = 0; i < 3; i++) {
    const orbit = mesh(gyroscope, new THREE.TorusGeometry(1.18 + .16 * i, .017, 8, 80), [mint, amber, paper][i], 0, 0, 0);
    orbit.rotation.set(.32 + i * .61, i * .75, 0);
    mesh(orbit, new THREE.SphereGeometry(.075), paper, 1.18 + .16 * i, 0, 0);
  }
  const wire = new THREE.CatmullRomCurve3([
    [-2.58, -.44, .2], [-1.78, -.94, 1.1], [-1.2, .15, .85], [0, .76, 0],
    [1.25, .25, -.8], [1.85, -.9, -.32], [2.58, -.44, .44]
  ].map(point => new THREE.Vector3(...point)));
  for (let i = -1; i <= 1; i++) {
    mesh(scene, new THREE.TubeGeometry(wire, 80, i ? .012 : .034, 6), i ? 0x377c95 : mint, 0, i * .13, 0);
  }
  const pulse = mesh(scene, new THREE.SphereGeometry(.155), paper, 0, 0, 0);
  const halo = mesh(pulse, new THREE.SphereGeometry(.3), amber, 0, 0, 0);
  halo.material.transparent = true;
  halo.material.opacity = .28;
  return t => {
    animate(t);
    wire.getPointAt(ramp(.12, .86, t), pulse.position);
    light.position.copy(pulse.position);
    light.position.z += 1.7;
    pulse.scale.setScalar((.9 + .17 * Math.sin(t * 40)) * (1 - ramp(.72, .84, t)));
    gyroscope.rotation.set(t, 2 * t, 5 * t);
    tunnel.rotation.y = .28 * Math.sin(t * 5);
    source.rotation.y = -.4 + .72 * t;
    core.rotation.y = Math.sin(t * 6) * .48;
    core.scale.setScalar(.65 + .35 * Math.sin(t * Math.PI));
    const reveal = ramp(.56, .78, t);
    result.visible = reveal > 0;
    result.scale.setScalar(1.07 * reveal);
    result.rotation.y = (1 - reveal) * 1.04;
    camera.position.set(-1.95 + 3.9 * t, 1.2 - t, 10.7 - Math.sin(Math.PI * t) * .65);
    camera.lookAt((t - .5) * .9, .1, 0);
    return camera;
  };
}

// Match the drawing's viewBox so each object can land exactly on its illustrated still.
function route(...points) {
  return new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, -y, 0)));
}

function stream(scene) {
  const track = route([241, 279], [373, 261], [458, 300], [485, 410], [418, 515]);
  const event = group(scene);
  const row = group(event);
  slab(row, 198, 37, 6, amber, 0, 0, 0);
  for (const x of [-66, 0, 66]) slab(row, x ? 31 : 64, 11, 1, ink, x, 0, 7);
  const envelope = group(event);
  slab(envelope, 100, 68, 7, amber, 0, 0, 0);
  const flap = group(envelope, 0, 33, 8);
  for (const side of [-1, 1]) {
    slab(flap, 55, 7, 2, ink, side * 23, -17, 0).rotation.z = side * .62;
  }
  slab(envelope, 60, 7, 2, ink, 0, -17, 8);
  return t => {
    track.getPointAt(ramp(.16, .94, t), event.position);
    const fold = ramp(.32, .6, t);
    row.visible = fold < .5;
    envelope.visible = !row.visible;
    flap.rotation.x = Math.PI * (1 - ramp(.46, .76, t));
    event.rotation.y = Math.PI * (fold < .5 ? fold : fold - 1);
    event.rotation.z = .14 - .4 * Math.sin(fold * Math.PI) + .35 * ramp(.74, .94, t);
  };
}

function search(scene) {
  const passage = group(scene);
  const arc = route([560, 515], [675, 463], [722, 370], [607, 306]);
  slab(passage, 172, 25, 5, amber, 0, 0, 0);
  slab(passage, 151, 7, 1, 0x783344, 0, 0, 6);
  const quotes = group(passage);
  for (const x of [-85, -59]) slab(quotes, 15, 34, 3, paper, x, 37, 0).rotation.z = -.37;
  return t => {
    const match = ramp(.09, .53, t);
    const lift = ramp(.55, .93, t);
    arc.getPointAt(lift, passage.position);
    passage.position.y += 29 * (1 - match) * Math.cos(21 * t);
    passage.rotation.z = .24 * (1 - lift);
    passage.rotation.x = Math.sin(lift * Math.PI) * .96;
    passage.scale.set(.77 + .23 * lift, .3 + .7 * match, 1);
    quotes.scale.setScalar(ramp(.68, .86, t));
  };
}

function standby(scene) {
  const bridge = route([227, 360], [227, 254], [280, 178], [448, 135], [616, 178], [669, 254], [669, 385]);
  const blocks = [0, 1, 2].map(() => {
    const block = group(scene);
    slab(block, 55, 43, 10, amber, 0, 0, 0);
    for (const y of [-7, 7]) slab(block, 31, 6, 1, ink, 0, y, 11);
    return block;
  });
  return t => {
    blocks.forEach((block, i) => {
      const p = ramp(.05, .8, t - i * .07);
      bridge.getPointAt(p, block.position);
      block.rotation.z = Math.sin(p * Math.PI * 2) * .38;
      block.rotation.y = Math.sin(p * Math.PI) * .5;
      block.position.x += (i - 1) * 58 * ramp(.82, 1, p);
      block.scale.setScalar(ramp(0, .06, p));
    });
  };
}

function events(scene) {
  const values = [0, 1, 2].map(i => {
    const token = group(scene);
    const track = route([288 + i * 12, 271 + i * 67], [367, 243], [460, 205], [556, 238], [629, 364]);
    mesh(token, new THREE.CylinderGeometry(29, 29, 9, 36), mint, 0, 0, 0, true).rotation.x = Math.PI / 2;
    mesh(token, new THREE.TorusGeometry(28, 3, 8, 36), paper, 0, 0, 5);
    if (i === 0) {
      slab(token, 30, 28, 1, ink, 0, 0, 6);
      slab(token, 27, 4, 1, mint, 0, 5, 8);
      for (const x of [-8, 8]) slab(token, 5, 9, 1, ink, x, 14, 8);
    } else if (i === 1) {
      mesh(token, new THREE.TorusGeometry(10, 5, 8, 32), ink, 0, 6, 8);
      mesh(token, new THREE.CircleGeometry(14, 3, Math.PI / 2), ink, 0, -5, 8).rotation.z = Math.PI;
    } else {
      for (const x of [-10, 10]) {
        mesh(token, new THREE.CircleGeometry(7, 20), ink, x, 6, 8);
        slab(token, 19, 10, 1, ink, x, -9, 8);
      }
    }
    return { track, token };
  });
  return t => {
    values.forEach(({ token, track }, i) => {
      const p = ramp(.09, .64, t - .14 * i);
      track.getPointAt(p, token.position);
      token.rotation.y = .93 * Math.sin(2 * Math.PI * p);
      token.scale.setScalar(ramp(0, .12, p) * (1 - ramp(.92, 1, p)));
    });
  };
}

export function createFilm(canvas, context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new THREE.OrthographicCamera(0, 900, 0, -760, 1, 800);
  camera.position.z = 400;
  const films = [factoryFilm, stream, search, standby, events];
  const sets = new Map();
  return {
    render(index, t) {
      const width = Math.min(1530, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
      if (canvas.width !== width) renderer.setSize(width, Math.round(width * 760 / 900), false);
      if (!sets.has(index)) {
        const scene = new THREE.Scene();
        if (index) scene.add(new THREE.HemisphereLight(0xfff9ea, 0xe2e4ff, 3));
        sets.set(index, { scene, animate: films[index](scene) });
      }
      const { scene, animate } = sets.get(index);
      const view = animate(t);
      renderer.render(scene, view || camera);
    }
  };
}
