// Career billboards and timeline, drawn on canvases so the text is easy to
// edit here instead of in image files.
import * as THREE from 'three';
import { URL } from './textures';

const YELLOW = '#ecaf36';
const TEAL = '#24bd9b';
const FONT = 'Roboto, Helvetica, Arial, sans-serif';

// Newest first. Positions are [x, z] on the southern half of the floor, facing
// the camera, clear of the start area and the skills and timeline sections.
// The outer front boards are angled towards the middle so they read easily.
export const careerBoards = [
  {
    company: 'FrogParking',
    note: 'now Nexity by Towne',
    role: 'Full-stack Developer',
    period: 'Nov 2025 - 2026',
    lines: [
      'Parking solutions with C#.NET and Angular',
      'Solar kiosk hardware and software',
      'Linux ARM64 deployments with Ansible and Bash',
      'Device fleet management',
      'Windcave payment integrations',
    ],
    url: 'https://www.frogparking.com',
    position: [-34, 44],
  },
  {
    company: 'NEC New Zealand',
    role: 'Contract Senior Software Engineer',
    period: 'Apr - Jul 2025',
    lines: [
      'Biometrics with Java 11, J2EE, Spring and JPA',
      'Database purge maintenance task',
      'Security vulnerability analysis',
      'Version endpoints for faster fault analysis',
    ],
    url: 'https://www.nec.co.nz',
    position: [-70, 50],
    rotation: Math.PI * 0.15,
  },
  {
    company: 'Trio Technology',
    role: 'Senior Software Developer',
    period: '2021 - 2024',
    lines: [
      'Secure web app for a major Australian bank',
      '    Angular and Spring Boot (Java)',
      'Mobile apps with Kotlin, React Native, Expo',
      'APIs with Kotlin and Spring Boot',
      'Vue.js, Laravel Inertia, PHP 8 and .NET',
    ],
    url: URL.LinkedIn,
    position: [38, 44],
  },
  {
    company: 'Innocraft (Matomo)',
    role: 'Senior Remote Full-stack Developer',
    period: 'Jul - Sep 2021',
    lines: [
      'Matomo: the open-source alternative',
      '    to Google Analytics',
      'Custom PHP framework and JavaScript',
    ],
    url: 'https://matomo.org',
    position: [72, 50],
    rotation: Math.PI * -0.15,
  },
  {
    company: 'Manaaki Whenua',
    note: 'more projects',
    role: 'Web/Software Developer',
    period: '2010 - 2021',
    lines: [
      'Led S-map Online for 20,000+ users',
      'Antarctic Environments Portal: multilingual,',
      '    full-text search, SilverStripe',
      'FRAG: interactive reports on ObservableHQ',
      'WMS-V client in TypeScript and OpenLayers,',
      '    presented at FOSS4G Nottingham',
    ],
    url: URL.smap,
    position: [-52, 80],
  },
  {
    company: 'Achievements',
    role: 'BSc Information Systems, Massey University',
    period: '',
    lines: [
      '#1 on HackerRank for C++ and Python 3 practice',
      'Startup Weekend Wellington winner 2016',
      'Speaker at FOSS4G and the Regional GIS Forum',
      'Open-source contributor, including MapFish Print',
    ],
    url: 'https://www.hackerrank.com/profile/th_heuer',
    position: [55, 80],
  },
];

// The web font may still be loading when the scene is built
function whenFontReady(draw) {
  if (document.fonts && document.fonts.load) {
    document.fonts.load(`48px ${FONT}`).then(draw, draw);
  }
  draw();
}

function canvasTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.encoding = THREE.sRGBEncoding;
  return texture;
}

// Phones held upright get narrower, taller boards with bigger wrapped text,
// so a board that fills the screen width is still easy to read.
export const narrowScreen = () => window.innerWidth < window.innerHeight;
export const boardSize = () =>
  narrowScreen() ? { x: 16, y: 20 } : { x: 26, y: 13 };

// bullet points, with indented continuation lines joined onto their bullet
function bullets(lines) {
  const out = [];
  lines.forEach((line) => {
    if (line.startsWith('    ') && out.length) out[out.length - 1] += ' ' + line.trim();
    else out.push(line.trim());
  });
  return out;
}

function wrap(ctx, text, width) {
  const rows = [];
  let row = '';
  text.split(' ').forEach((word) => {
    const next = row ? row + ' ' + word : word;
    if (row && ctx.measureText(next).width > width) {
      rows.push(row);
      row = word;
    } else row = next;
  });
  if (row) rows.push(row);
  return rows;
}

function narrowBoardTexture(board) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1280;
  const texture = canvasTexture(canvas);
  const ctx = canvas.getContext('2d');
  const pad = 56;
  const width = canvas.width - pad * 2;

  whenFontReady(() => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'alphabetic';

    let y = 110;
    const header = [];
    ctx.font = `bold 88px ${FONT}`;
    wrap(ctx, board.company, width).forEach((t) =>
      header.push([t, `bold 88px ${FONT}`, YELLOW, 100])
    );
    if (board.note) header.push([board.note, `52px ${FONT}`, '#bbbbbb', 66]);
    ctx.font = `56px ${FONT}`;
    wrap(ctx, board.role, width).forEach((t) =>
      header.push([t, `56px ${FONT}`, TEAL, 68])
    );
    if (board.period) header.push([board.period, `56px ${FONT}`, '#ffffff', 68]);
    const headerHeight = 40 + header.reduce((h, r) => h + r[3], 0);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(0, 0, canvas.width, headerHeight + 10);
    y = 40;
    header.forEach(([t, font, color, step]) => {
      y += step;
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.fillText(t, pad, y - 14);
    });

    ctx.font = `58px ${FONT}`;
    y = headerHeight + 100;
    bullets(board.lines).forEach((line) => {
      ctx.fillStyle = YELLOW;
      ctx.fillRect(pad + 4, y - 34, 20, 20);
      ctx.fillStyle = '#1b1b1b';
      wrap(ctx, line, width - 60).forEach((t) => {
        ctx.fillText(t, pad + 54, y);
        y += 70;
      });
      y += 18;
    });
    texture.needsUpdate = true;
  });

  return texture;
}

export function careerBoardTexture(board) {
  if (narrowScreen()) return narrowBoardTexture(board);
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const texture = canvasTexture(canvas);
  const ctx = canvas.getContext('2d');

  whenFontReady(() => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(0, 0, canvas.width, 270);

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = YELLOW;
    ctx.font = `bold 120px ${FONT}`;
    ctx.fillText(board.company, 80, 150);
    if (board.note) {
      const width = ctx.measureText(board.company).width;
      ctx.fillStyle = '#bbbbbb';
      ctx.font = `64px ${FONT}`;
      ctx.fillText(board.note, 80 + width + 40, 150);
    }

    ctx.fillStyle = TEAL;
    ctx.font = `68px ${FONT}`;
    ctx.fillText(board.role, 80, 235);
    if (board.period) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(board.period, canvas.width - 80, 235);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#1b1b1b';
    ctx.font = `72px ${FONT}`;
    board.lines.forEach((line, i) => {
      const y = 380 + i * 112;
      const indented = line.startsWith('    ');
      if (!indented) {
        ctx.fillStyle = YELLOW;
        ctx.fillRect(84, y - 38, 22, 22);
        ctx.fillStyle = '#1b1b1b';
      }
      ctx.fillText(line.trim(), 140, y);
    });
    texture.needsUpdate = true;
  });

  return texture;
}

// Rows of the floor timeline, newest first. `logo` is a crop of the old
// timeline image: [x, y, width, height].
const timelineRows = [
  {
    name: 'Enable NZ',
    note: 'Software Engineer: C#.NET, PIM systems, accessible websites',
    years: '2026 - NOW',
  },
  { name: 'FrogParking', note: 'now Nexity by Towne', years: '2025 - 2026' },
  { name: 'NEC New Zealand', years: '2025' },
  { logo: [183, 232, 500, 142], years: '2021 - 2024' },
  { name: 'Innocraft', note: 'Matomo', years: '2021' },
  { logo: [132, 467, 763, 142], years: '2010 - 2021' },
  { name: 'Unlimited Realities', years: '2007 - 2010' },
];

export function timelineTexture(oldTimelineUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const texture = canvasTexture(canvas);
  const ctx = canvas.getContext('2d');
  const image = new Image();

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // "TIMELINE" heading from the old image
    if (image.complete && image.naturalWidth) {
      ctx.drawImage(image, 535, 2, 924, 146, 535, 2, 924, 146);
    }
    const top = 175;
    // rows share the space below the heading, so more rows get smaller
    const rowHeight = Math.min(148, (canvas.height - top - 8) / timelineRows.length);
    const k = rowHeight / 148;
    timelineRows.forEach((row, i) => {
      const y = top + i * rowHeight;
      if (row.logo) {
        if (image.complete && image.naturalWidth) {
          const [sx, sy, sw, sh] = row.logo;
          const scale = (rowHeight - 12) / sh;
          ctx.drawImage(image, sx, sy, sw, sh, 130, y, sw * scale, sh * scale);
        }
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = `${Math.round(84 * k)}px ${FONT}`;
        ctx.fillText(row.name, 130, y + 80 * k);
        if (row.note) {
          ctx.fillStyle = '#bbbbbb';
          ctx.font = `${Math.round(48 * k)}px ${FONT}`;
          // keep notes clear of the years column
          ctx.fillText(row.note, 134, y + 130 * k, 1080 - 134 - 30);
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = `${Math.round(100 * k)}px ${FONT}`;
      ctx.fillText(row.years, 1080, y + 100 * k);
    });
    texture.needsUpdate = true;
  };

  image.onload = () => whenFontReady(draw);
  image.src = oldTimelineUrl;
  whenFontReady(draw);
  return texture;
}

// The skills logos with a row for game development added underneath.
export function skillsTexture(skillsImageUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const texture = canvasTexture(canvas);
  const ctx = canvas.getContext('2d');
  const image = new Image();
  image.onload = () =>
    whenFontReady(() => {
      const size = 1700;
      ctx.drawImage(image, (canvas.width - size) / 2, 0, size, size);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#ffffff';
      ctx.font = `110px ${FONT}`;
      ctx.fillText('Game Development', canvas.width / 2, 1860);
      ctx.fillStyle = TEAL;
      ctx.font = `72px ${FONT}`;
      ctx.fillText('Godot 4, three.js, ammo.js physics', canvas.width / 2, 1980);
      texture.needsUpdate = true;
    });
  image.src = skillsImageUrl;
  return texture;
}
