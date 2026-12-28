export const width = 480;
export const height = 176;

export const horizon = 138;
export const rippleDuration = 1.25;

export type Ripple = { x: number; y: number; start: number };

const day = [
  0xaadbf9, 0xffefd5, 0xffc79b, 0xffffff, 0xffefd6, 0xe59e83, 0xb08383, 0x826884, 0x505078, 0x263055, 0x161d38,
  0x68add4, 0xfffada, 0xf97745,
];

const sunset = [
  0xffdbc7, 0xffcca2, 0xff8b68, 0xfff8c5, 0xffc48e, 0xe98169, 0xb65962, 0x904761, 0x613659, 0x382448, 0x201932,
  0x9a547b, 0xffed9c, 0xff633e,
];

const night = [
  0x101741, 0x474889, 0xf28f97, 0x7772ae, 0x635a9c, 0x885483, 0x694578, 0x473963, 0x2a2851, 0x181a3b, 0x0b0d26,
  0x252657, 0xffedb4, 0xff8859,
];

function mix(a: number, b: number, amount: number) {
  const inverse = 1 - amount;

  return (
    (Math.round((a >> 16) * inverse + (b >> 16) * amount) << 16) |
    (Math.round(((a >> 8) & 255) * inverse + ((b >> 8) & 255) * amount) << 8) |
    Math.round((a & 255) * inverse + (b & 255) * amount)
  );
}

export const isMoonUp = (hour: number) => hour < 6 || hour > 18;
export const isNight = (hour: number) => hour < 5.25 || hour >= 18.8;

const { round, sin, cos, abs, floor } = Math;

const pyramidBase = 132;
const pyramidHeight = 28;
export const pyramidTop = pyramidBase - pyramidHeight;

export const reflectionRow = (depth: number) => horizon - 1 - round(depth * 26);

type SceneOptions = {
  stopAfter?: "sky" | "pyramids" | "buildings" | "city" | "river";
  reflectionRows?: number;
  onlyStreak?: { y: number; index: number };
};

export function drawScene(
  pixels: Uint8ClampedArray,
  hour: number,
  seconds: number,
  w = width,
  sky = 0,
  ripples: readonly Ripple[] = [],
  { stopAfter, reflectionRows, onlyStreak }: SceneOptions = {},
) {
  const bottom = pixels.length / (4 * w) - sky;
  const riverHeight = bottom - horizon;
  const expanded = sky > 0;
  let seed = 17;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const xAt = (fraction: number) => round(w * fraction);
  const angle = ((hour - 6) * Math.PI) / 12;
  const elevation = sin(angle);
  const dark = isMoonUp(hour);

  const intensity = Math.min(1, abs(elevation) * 2.4);
  const palette = dark ? night : day;

  const [top, middle, low, light, cloud, sand, rose, hills, town, bank, ink, river, glow, red] = sunset.map(
    (color, i) => mix(color, palette[i], intensity),
  );

  const sunX = xAt(0.5 - cos(angle) * (dark ? -0.135 : 0.135));
  const sunY = 118 - round(abs(elevation) * 11);

  function line(x: number, y: number, length: number, color: number) {
    if (y < -sky || y >= bottom) return;
    const end = Math.min(w, x + length);

    for (let i = ((y + sky) * w + Math.max(0, x)) * 4; i < ((y + sky) * w + end) * 4; i += 4) {
      pixels[i] = color >> 16;
      pixels[i + 1] = (color >> 8) & 255;
      pixels[i + 2] = color & 255;
      pixels[i + 3] = 255;
    }
  }

  function rect(x: number, y: number, length: number, rows: number, color: number) {
    for (let dy = 0; dy < rows; dy++) line(x, y + dy, length, color);
  }

  function disc(x: number, y: number, r: number, color: number) {
    for (let dy = -r; dy <= r; dy++) {
      const span = floor(Math.sqrt(r * r + r - dy * dy));
      line(x - span, y + dy, span * 2 + 1, color);
    }
  }

  for (let y = -sky; y < horizon; y++) {
    const t = (floor((y + sky) / 3) * 3) / (horizon + sky);
    const color = t < 0.63 ? mix(top, middle, t / 0.63) : mix(middle, low, (t - 0.63) / 0.37);
    line(0, y, w, color);
  }

  for (let i = 0; i < w / 2; i++) {
    const x = floor(random() * w);
    const y = floor(random() * (106 + sky)) - sky;
    const shine = sin(seconds * 1.4 + i * 21);

    const row = (y + sky) / (height + sky);
    const margin = abs(x / w - 0.5);

    const openSky =
      sky === 0
        ? row < 0.045 || (row < 0.16 && margin > 0.25) || (row > 0.2 && margin > 0.35)
        : row < 0.022 || (row > 0.13 && margin > (w < 360 ? 0.46 : 0.4)) || row > 0.72;

    if (dark && (openSky || y > 88)) {
      const star = mix(middle, glow, (0.6 + shine * 0.38) * Math.min(1, -elevation * 4));

      if (i % 10 === 0) {
        line(x - 1, y, 3, star);
        rect(x, y - 1, 1, 3, star);
      } else line(x, y, 1, star);
    }
  }

  function moon() {
    for (let y = -10; y <= 10; y++)
      for (let x = -10; x <= 10; x++)
        if (x * x + y * y <= 110 && (x + 4) ** 2 + (y + 4) ** 2 > 90) line(sunX + x, sunY + y, 1, glow);
  }

  function clouds(cx: number, y: number, size: number) {
    for (let i = 0; i < 12; i++) {
      const offset = round((random() - 0.5) * size * 5);
      const r = round((0.3 + random() * 0.65) * size * (1 - abs(offset) / size / 3));
      const x = cx + offset;

      for (let h = 0; h <= r; h++) {
        const span = round(Math.sqrt(r * r - h * h) * 1.6);
        line(x - span, y - h, 2 * span + 1, h > r * 0.65 ? light : cloud);
      }
    }

    for (let i = 0; i < 9; i++)
      line(cx + round((random() - 0.65) * size * 7), y + round(random() * 5), round(size * random() * 3), cloud);
  }

  if (expanded && w > 320) {
    clouds(xAt(0.015), 42 - round(sky * 0.35), 17);
    clouds(xAt(0.985), 30 - round(sky * 0.25), 19);
  }

  if (w > 320) {
    clouds(xAt(0.04), 66, 12);
    clouds(xAt(0.96), 54, 11);
  }

  clouds(xAt(0.22), 96, 7);
  clouds(xAt(0.76), 89, 8);
  clouds(xAt(0.05), 107, 15);
  clouds(xAt(0.98), 102, 13);

  for (let i = 0; i < 26; i++) line(floor(random() * w), 98 + round(random() * 29), 2 + round(random() * 27), cloud);

  if (dark) moon();
  else disc(sunX, sunY, 14, glow);

  for (let x = 0; x < w; x++) {
    const ridge = sin(x * 0.085) * 2 + sin(x * 0.18) * 1.4 + sin(x * 0.45) * 0.55;
    const y = round(129 + ridge - abs(x / w - 0.5) * 17);
    rect(x, y, 1, horizon - y, sand);
  }

  const waterColor = (depth: number) => mix(low, river, Math.sqrt(depth));

  if (stopAfter === "sky" || stopAfter === "pyramids") {
    for (let y = horizon; y < bottom; y++) line(0, y, w, waterColor((y - horizon) / riverHeight));

    if (stopAfter === "sky") return;
  }

  function pyramid(x: number, size: number) {
    for (let h = 0; h < size; h++) {
      const y = pyramidBase - size + h;
      const edge = round(h * 1.15);
      const spine = round(h * 0.37);
      line(x - edge, y, edge + spine + 1, hills);
      line(x + spine, y, edge - spine + 1, rose);
    }
  }

  pyramid(xAt(0.32), 17);
  pyramid(xAt(0.235), pyramidHeight);
  pyramid(xAt(0.15), 21);

  if (stopAfter === "pyramids") return;

  function mosque(x: number, y: number, color: number) {
    rect(x - 7, y, 15, horizon - y, color);
    disc(x, y, 6, color);
    rect(x, y - 9, 1, 6, color);

    for (const dx of [-10, 10]) {
      rect(x + dx - 1, y - 11, 3, horizon + 11 - y, color);
      rect(x + dx, y - 16, 1, 6, color);
      line(x + dx - 2, y - 7, 5, color);
      line(x + dx - 2, y - 3, 5, color);
    }
  }

  mosque(xAt(0.81), 117, hills);
  mosque(xAt(0.71), 128, hills);

  for (let i = 0; i < 2; i++) {
    const color = i === 0 ? hills : town;

    for (let x = 0; x < w;) {
      const dist = abs(x / w - 0.5);
      const y = round(135 + i * 4 - (dist * 26 + 1) * random() - dist * 10);
      const size = 2 + round(random() * 7);
      rect(x, y, size, horizon - y, color);
      rect(x + 1, y - 1, size - 3, 2, color);

      for (let dx = 1; dx < size - 1; dx += 2)
        for (let dy = y + 2; dy < horizon - 1; dy += 3)
          if (random() < 0.26 && stopAfter !== "buildings") line(x + dx, dy, 1, dark ? glow : sand);
      x += size;
    }
  }

  rect(0, horizon - 2, w, 2, town);

  let selected: { x: number; length: number } | undefined;

  for (let y = horizon; y < bottom; y++) {
    const depth = (y - horizon) / riverHeight;
    const surface = waterColor(depth);
    line(0, y, w, surface);

    if (
      stopAfter === "buildings" ||
      stopAfter === "city" ||
      (reflectionRows !== undefined && y - horizon >= reflectionRows)
    )
      continue;

    const sourceRow = sky + reflectionRow(depth);

    for (let i = 0; i < w / 10; i++) {
      const x = floor(random() * w + sin(seconds * 1.6 + y * 7 + i) * 2);
      const length = round(1 + random() * 10);
      const strength = 0.2 + random() * 0.55;

      if (onlyStreak) {
        if (y !== onlyStreak.y || i !== onlyStreak.index) continue;
        selected = { x, length };
      }

      const from = (w * sourceRow + Math.min(w - 1, Math.max(0, x))) * 4;
      const reflection = (pixels[from] << 16) | (pixels[from + 1] << 8) | pixels[from + 2];
      line(x, y, length, mix(surface, reflection, strength));
    }

    const spread = round(5 + random() * 11);

    for (let i = 0; i < 3; i++) {
      const dx = round((random() - 0.5) * spread * 2 + sin(y * 53 + i + seconds * 2) * 4);
      const length = round(random() * spread);
      const color = mix(surface, glow, 0.2 + 0.8 * random());

      if (!onlyStreak) line(sunX + dx, y, length, color);
    }
  }

  if (stopAfter) return selected;

  for (const ripple of ripples) {
    const age = (seconds - ripple.start) / rippleDuration;
    const radius = 3 + 26 * (1 - (1 - age) ** 2);

    for (let dx = -floor(radius); dx <= radius; dx++) {
      const dy = round(Math.sqrt(radius ** 2 - dx ** 2) * 0.26);

      for (const side of [-1, 1]) {
        const x = ripple.x + dx;
        const y = ripple.y + dy * side;

        if (x < 0 || x >= w || y < horizon || y >= bottom || sin(dx * 0.67 + side) < -0.65) continue;
        const i = ((y + sky) * w + x) * 4;
        const surface = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
        line(x, y, 1, mix(surface, glow, 1 - age));
      }
    }
  }

  function palm(x: number, base: number, size: number, lean: number, color: number) {
    const tip = base - size;

    for (let i = 0; i < size; i++) {
      const offset = round(lean * (1 - i / size) ** 2);
      line(x + offset, base - i, 1 + floor(((1.3 - (i / size) * 0.55) * size) / 16), color);
    }

    for (const dir of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const length = round(size * ([0.19, 0.36, 0.5, 0.45, 0.26][j] + random() * 0.07));
        const rise = size * (0.38 - j * 0.075);

        for (let i = 0; i <= length; i++) {
          const t = i / length;
          const y = round(tip - rise * t * (2 - t) + t * t * size * (0.12 + j * 0.045));
          const frond = round(sin(t * Math.PI) * size * (0.04 + random() * 0.1));
          rect(x + lean + i * dir, y, 1, 1 + frond, color);
        }
      }
    }
  }

  const leaf = mix(ink, bank, 0.8);
  const petal = dark ? mix(glow, rose, 0.28) : red;
  const slope = expanded ? (bottom - 151) * 12 : 255;

  for (const side of [-1, 1]) {
    const edge = (distance: number) => (side === -1 ? distance : w - 1 - distance);

    for (const distance of [0.07, 0.1, 0.16, 0.19, 0.32])
      palm(edge(xAt(distance)), 140, round(9 + random() * 12), side * 2, bank);

    for (let i = 0; i < w * 0.26; i++) {
      const y = round(135 + random() * 4 + (i / w) * 10);
      rect(edge(i), y, 1, 145 - y - round((i / w) * 22), bank);
    }

    palm(edge(xAt(0.035)), 157, side === 1 ? 73 : 62, -side * round(w * 0.032), bank);
    palm(edge(xAt(0.13)), 156, side === 1 ? 37 : 49, side * 6, ink);
    palm(edge(xAt(0.012)), 162, 53, side * 2, ink);

    for (let i = 0; i < w * 0.35; i++) {
      const y = round(151 + sin(i * 0.075) * 2 + random() * 3 + (i / w) ** 2 * slope);
      rect(edge(i), y, 1, bottom - y, ink);

      if (i < w * 0.18) disc(edge(i), y - 1, round(random() * 6), ink);

      if (random() < 0.15) {
        const stem = round(2 + random() * 7);

        for (let j = 0; j < stem; j++) {
          line(edge(i + floor(j * 0.45)), y - j, 1, ink);
          line(edge(i - floor(j * 0.55)), y - j, 1, ink);
        }
      }
    }

    if (expanded) {
      for (let i = 0; i < w * 0.34; i++) {
        const t = i / w;
        const y = bottom - round((0.56 - 6.8 * t * t) * riverHeight + 2 * sin(0.24 * i) + random() * 3);
        rect(edge(i), y, 1, bottom - y, ink);

        if (random() > 0.33) continue;
        const length = round(4 + random() * 15 * (1 - t * 2));
        const lean = random() * 1.4 - 0.5;
        const color = random() < 0.45 ? leaf : ink;

        for (let j = 0; j < length; j++) {
          line(edge(i + round((lean * j * j) / length)), y + 2 - j, j < length / 2 ? 2 : 1, color);
        }

        if (random() < 0.33) {
          const x = edge(i + round(lean * length));
          const tip = y - length + 2;
          line(x - 1, tip, 3, petal);
          line(x, tip - 1, 1, light);
        }
      }
    }
  }

  const boat = xAt(0.45 + sin(seconds * 0.07) * 0.054);
  const base = (expanded ? horizon + round(riverHeight * 0.4) : 156) + round(sin(seconds * 1.4) * 0.7);

  for (let i = 0; i < 10; i++)
    line(boat - 9 + round(random() * 11), base + 4 + i, round(random() * 14), i % 3 === 1 ? light : town);

  for (let i = 0; i < 23; i++) {
    const left = round(i * 0.78);
    line(boat - 8 + left, base - i - 3, round((23 - i) * 0.53), 0xfff6da);
    line(boat - 9 + left, base - i - 3, 1, ink);
  }

  rect(boat, base - 15, 1, 16, ink);
  line(boat + 10, base - 25, 5, red);
  line(boat + 10, base - 24, 3, red);

  for (let i = 0; i < 4; i++) line(boat - 12 + i * 2, base + i, 25 - i * 4, ink);
  line(boat - 9, base + 1, 19, red);

  for (const [part, y] of [
    [0.29, 84],
    [0.32, 79],
    [0.345, 90],
    [0.68, 83],
    [0.71, 79],
  ]) {
    const x = xAt(part);
    line(x - 2, y, 2, ink);
    line(x, y + 1, 1, ink);
    line(x + 1, y, 2, ink);
  }
}
