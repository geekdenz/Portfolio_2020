// Guided camera tour of everything in the scene. Each stop frames a set of
// points so they fill the screen whatever its shape, then holds long enough
// to read. Visitors can pause, step back and forward, or leave at any time.
import * as THREE from 'three';
import { careerBoards, boardSize } from './career';

// corners of an upright sign: centre x/z, rotation, width, bottom and top y
function sign(x, z, rotation, width, bottom, top) {
  const dx = (Math.cos(rotation) * width) / 2;
  const dz = (-Math.sin(rotation) * width) / 2;
  return [
    [x - dx, bottom, z - dz],
    [x + dx, bottom, z + dz],
    [x - dx, top, z - dz],
    [x + dx, top, z + dz],
  ];
}

// corners of an area on the floor
function floor(x1, z1, x2, z2, y = 0) {
  return [
    [x1, y, z1],
    [x2, y, z1],
    [x1, y, z2],
    [x2, y, z2],
  ];
}

// direction from a sign towards someone standing in front of it
function facing(rotation, rise = 0.15) {
  return [Math.sin(rotation), rise, Math.cos(rotation)];
}

const FROM_ABOVE = [0, 1.6, 1]; // floor text reads from the south
const board = (name) => careerBoards.find((b) => b.company === name);

function careerStop(name, title) {
  const b = board(name);
  const [x, z] = b.position;
  const rotation = b.rotation || 0;
  return {
    title: title || b.company,
    points: (() => {
      const size = boardSize();
      return sign(x, z, rotation, size.x, 5, 5 + size.y);
    })(),
    // on narrow screens the camera sits further back, so look down over
    // the boards in front
    from: (aspect) => facing(rotation, aspect < 1 ? 0.55 : 0.15),
    seconds: 6 + b.lines.length * 1.6,
  };
}

const stops = [
  {
    title: 'Welcome',
    text: 'An interactive portfolio. This tour visits each part of the world.',
    points: [...floor(-8, -22, 28, 36), [-8, 8, -22], [28, 8, -22]],
    from: [0, 0.9, 1],
    seconds: 7,
  },
  {
    title: 'Timeline',
    text: 'Where I have worked, newest first.',
    points: floor(25, -18, 85, 12),
    from: FROM_ABOVE,
    seconds: 10,
  },
  careerStop('FrogParking', 'FrogParking (now Nexity by Towne)'),
  careerStop('NEC New Zealand'),
  careerStop('Trio Technology'),
  careerStop('Innocraft (Matomo)'),
  {
    title: 'Experience at Manaaki Whenua',
    text: 'Eleven years of web and GIS development, 2010 - 2021.',
    points: [
      ...floor(-86, -73, -64, -51),
      ...sign(-80, -75, Math.PI * 0.22, 30, 5, 20),
    ],
    from: [0.25, 1.1, 1],
    seconds: 9,
  },
  {
    title: 'S-map Online',
    points: [...floor(-53, -73, -31, -51), ...sign(-45, -78, 0, 30, 5, 20)],
    from: [0, 0.7, 1],
    seconds: 10,
  },
  {
    title: 'Our Environment',
    points: [
      ...floor(-19, -73, 1, -46),
      ...sign(-17, -75, Math.PI * -0.15, 15, 2.5, 22.5),
    ],
    from: [0, 0.7, 1],
    seconds: 11,
  },
  {
    title: 'Our Environment - High Quality Print',
    points: [...floor(40, -82, 80, -22)],
    from: FROM_ABOVE,
    seconds: 7,
  },
  careerStop('Manaaki Whenua', 'More Manaaki Whenua projects'),
  {
    title: 'Skills',
    points: [...floor(-70, -9, -30, 40)],
    // steep, so the boards to the south don't hide the bottom row
    from: [0, 3, 1],
    seconds: 9,
  },
  {
    title: 'Gravity Source',
    text: 'A multiplayer arena game I made with Godot 4. It plays in the browser.',
    points: [...sign(2, 66, 0, 30, 5, 20), ...floor(-12, 74, 16, 83)],
    from: (aspect) => facing(0, aspect < 1 ? 0.6 : 0.35),
    seconds: 12,
  },
  careerStop('Achievements'),
  {
    title: 'Get in touch',
    text: 'Click a box to open GitHub, LinkedIn, email or how this site was made.',
    points: [
      [10, 0, -71],
      [37, 0, -71],
      [10, 9, -71],
      [37, 9, -71],
      ...floor(10, -62, 37, -56),
    ],
    from: [0, 0.5, 1],
    seconds: 9,
  },
];

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const FLY_SECONDS = 2.5;

export function createTour(camera, { onStop } = {}) {
  const probe = new THREE.PerspectiveCamera();
  const v = new THREE.Vector3();
  const fromPos = new THREE.Vector3();
  const fromLook = new THREE.Vector3();
  const toPos = new THREE.Vector3();
  const toLook = new THREE.Vector3();
  const look = new THREE.Vector3();
  let active = false;
  let paused = false;
  let index = 0;
  let elapsed = 0;

  const el = (id) => document.getElementById(id);

  // closest camera position along `from` that keeps every point on screen,
  // in the space above the tour panel
  function frame(stop) {
    const panel = el('tour-panel');
    const panelShare = (panel.offsetHeight + 30) / window.innerHeight;
    const top = 0.85;
    const bottom = Math.min(-1 + 2 * panelShare, 0.3);
    const half = (top - bottom) / 2;
    const pts = stop.points.map((p) => new THREE.Vector3(...p));
    const box = new THREE.Box3().setFromPoints(pts);
    const center = box.getCenter(new THREE.Vector3());
    const from =
      typeof stop.from === 'function' ? stop.from(camera.aspect) : stop.from;
    const dir = new THREE.Vector3(...from).normalize();
    probe.fov = camera.fov;
    probe.aspect = camera.aspect;
    probe.near = camera.near;
    probe.far = camera.far;
    probe.updateProjectionMatrix();
    const fits = (d) => {
      probe.position.copy(center).addScaledVector(dir, d);
      probe.lookAt(center);
      probe.updateMatrixWorld();
      return pts.every((p) => {
        v.copy(p).project(probe);
        return Math.abs(v.x) <= 0.88 && Math.abs(v.y) <= half && v.z < 1;
      });
    };
    let lo = 1;
    let hi = 400;
    for (let i = 0; i < 25; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    // move the view down so the framed points sit between panel and top
    probe.position.copy(center).addScaledVector(dir, hi);
    probe.lookAt(center);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(probe.quaternion);
    const shift =
      ((top + bottom) / 2) * hi * Math.tan(THREE.MathUtils.degToRad(probe.fov / 2));
    toPos.copy(probe.position).addScaledVector(up, -shift);
    toLook.copy(center).addScaledVector(up, -shift);
  }

  function currentLook() {
    camera.getWorldDirection(v);
    return look.copy(camera.position).addScaledVector(v, 20);
  }

  function go(i) {
    index = (i + stops.length) % stops.length;
    elapsed = 0;
    fromPos.copy(camera.position);
    fromLook.copy(currentLook());
    frame(stops[index]);
    render();
  }

  function render() {
    const stop = stops[index];
    el('tour-title').textContent = stop.title;
    el('tour-text').textContent = stop.text || '';
    el('tour-step').textContent = `${index + 1} / ${stops.length}`;
    el('tour-pause').textContent = paused ? 'Play' : 'Pause';
  }

  function start() {
    active = true;
    paused = false;
    el('tour-panel').style.display = 'block';
    go(0);
  }

  function stop() {
    if (!active) return;
    active = false;
    el('tour-panel').style.display = 'none';
    if (onStop) onStop();
  }

  function update(delta) {
    if (!active) return;
    if (!paused) elapsed += delta;
    const t = ease(Math.min(elapsed / FLY_SECONDS, 1));
    camera.position.lerpVectors(fromPos, toPos, t);
    look.lerpVectors(fromLook, toLook, t);
    camera.lookAt(look);
    const total = FLY_SECONDS + stops[index].seconds;
    el('tour-progress').style.width = `${Math.min(elapsed / total, 1) * 100}%`;
    if (elapsed >= total) {
      if (index === stops.length - 1) stop();
      else go(index + 1);
    }
  }

  // keep camera framing right if the window changes shape mid-stop
  function refit() {
    if (active) frame(stops[index]);
  }

  function setup() {
    const panel = el('tour-panel');
    // clicks on the panel must not reach the 3D links behind it
    panel.addEventListener('click', (e) => e.stopPropagation());
    panel.addEventListener('pointerdown', (e) => e.stopPropagation());
    el('tour-prev').addEventListener('click', () => go(index - 1));
    el('tour-next').addEventListener('click', () => go(index + 1));
    el('tour-pause').addEventListener('click', () => {
      paused = !paused;
      render();
    });
    el('tour-exit').addEventListener('click', stop);
    window.addEventListener('resize', refit);
    document.addEventListener('keydown', (e) => {
      if (!active) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === ' ') {
        paused = !paused;
        render();
      } else if (e.key === 'Escape') stop();
      else return;
      e.preventDefault();
    });
  }

  return {
    setup,
    start,
    stop,
    update,
    get active() {
      return active;
    },
  };
}
