const COMBO_PULSE_MAX = 1.2;
const COMBO_PULSE_DIVISOR = 100;
const TIME_PULSE_FREQUENCY = 0.002;
const TIME_PULSE_AMPLITUDE = 0.08;
const TIME_PULSE_BASE = 0.9;

const GRADIENT_STOP_INNER = 0;
const GRADIENT_STOP_MID_INNER = 0.3;
const GRADIENT_STOP_MID_OUTER = 0.6;
const GRADIENT_STOP_OUTER = 1;

const GRADIENT_INNER_ALPHA_FACTOR = 0.9;
const GRADIENT_MID_ALPHA_FACTOR = 0.7;
const GRADIENT_OUTER_ALPHA_FACTOR = 0.5;

const FEVER_COMBO_THRESHOLD = 30;
const FEVER_PULSE_FREQUENCY = 0.005;
const FEVER_BASE_ALPHA = 0.03;
const FEVER_PULSE_AMOUNT = 0.05;

const BACKGROUND_COLORS = [
  { inner: "45, 25, 65", midInner: "38, 30, 75", midOuter: "30, 35, 85", outer: "20, 15, 45" },
  { inner: "50, 20, 80", midInner: "42, 25, 90", midOuter: "35, 30, 100", outer: "25, 15, 60" },
  { inner: "55, 15, 75", midInner: "48, 20, 85", midOuter: "40, 25, 95", outer: "22, 10, 55" }
];

const COLOR_TRANSITION_SPEED = 0.0003;
const GLOW_PULSE_FREQUENCY = 0.001;
const GLOW_PULSE_AMPLITUDE = 0.1;

const STAR_COUNT = 100;
const STAR_SPEED_BASE = 0.03;
const STAR_SPEED_COMBO_MULTIPLIER = 0.0005;

let stars: { x: number; y: number; z: number; alpha: number }[] = [];
let canvasWidth = 0;
let canvasHeight = 0;
let colorIndex = 0;
let colorTransition = 0;

const initializeStars = (width: number, height: number) => {
  if (canvasWidth === width && canvasHeight === height && stars.length > 0) return;

  canvasWidth = width;
  canvasHeight = height;
  stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * width,
      alpha: Math.random() * 0.8 + 0.2,
    });
  }
};

const updateStars = (combo: number) => {
  const speed = STAR_SPEED_BASE + combo * STAR_SPEED_COMBO_MULTIPLIER;

  for (const star of stars) {
    star.z -= speed * 20;
    if (star.z <= 0) {
      star.x = Math.random() * canvasWidth - canvasWidth / 2;
      star.y = Math.random() * canvasHeight - canvasHeight / 2;
      star.z = canvasWidth;
      star.alpha = Math.random() * 0.8 + 0.2;
    }
  }
};

export const drawBackground = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  isMobile: boolean,
  performanceMode: boolean
) => {
  const canvas = ctx.canvas;

  if (performanceMode) {
    ctx.fillStyle = "#1A0D1A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return;
  }

  initializeStars(canvas.width, canvas.height);

  colorTransition += COLOR_TRANSITION_SPEED;
  if (colorTransition >= 1) {
    colorTransition = 0;
    colorIndex = (colorIndex + 1) % BACKGROUND_COLORS.length;
  }

  const currentColor = BACKGROUND_COLORS[colorIndex];
  const nextColor = BACKGROUND_COLORS[(colorIndex + 1) % BACKGROUND_COLORS.length];

  const lerpColor = (color1: string, color2: string, t: number) => {
    const [r1, g1, b1] = color1.split(", ").map(Number);
    const [r2, g2, b2] = color2.split(", ").map(Number);
    return `${Math.round(r1 + (r2 - r1) * t)}, ${Math.round(g1 + (g2 - g1) * t)}, ${Math.round(b1 + (b2 - b1) * t)}`;
  };

  const pulse = Math.sin(currentTime * TIME_PULSE_FREQUENCY) * TIME_PULSE_AMPLITUDE + TIME_PULSE_BASE;
  const comboEffect = Math.min(combo / COMBO_PULSE_DIVISOR, 1) * 0.2;

  const radius = Math.max(canvas.width, canvas.height) * (0.8 + pulse * 0.3 + comboEffect);

  const gradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    0,
    canvas.width / 2,
    canvas.height / 2,
    radius
  );

  const innerColor = lerpColor(currentColor.inner, nextColor.inner, colorTransition);
  const midInnerColor = lerpColor(currentColor.midInner, nextColor.midInner, colorTransition);
  const midOuterColor = lerpColor(currentColor.midOuter, nextColor.midOuter, colorTransition);
  const outerColor = lerpColor(currentColor.outer, nextColor.outer, colorTransition);

  gradient.addColorStop(GRADIENT_STOP_INNER, `rgba(${innerColor}, ${GRADIENT_INNER_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_MID_INNER, `rgba(${midInnerColor}, ${GRADIENT_MID_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_MID_OUTER, `rgba(${midOuterColor}, ${GRADIENT_MID_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_OUTER, `rgba(${outerColor}, ${GRADIENT_OUTER_ALPHA_FACTOR})`);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  updateStars(combo);

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);

  for (const star of stars) {
    const x = ((star.x / star.z) * canvas.width) | 0;
    const y = ((star.y / star.z) * canvas.height) | 0;
    const size = Math.max(1, ((1 - star.z / canvas.width) * 2) | 0);

    if (Math.abs(x) < canvas.width / 2 && Math.abs(y) < canvas.height / 2) {
      ctx.globalAlpha = star.alpha * (1 - star.z / canvas.width);
      ctx.fillStyle = "#E0D0FF";
      ctx.fillRect((x - size / 2) | 0, (y - size / 2) | 0, size, size);
    }
  }

  ctx.restore();
};

export const drawFeverEffect = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  performanceMode: boolean
) => {
  if (performanceMode || combo <= FEVER_COMBO_THRESHOLD) return;

  const feverAmount = Math.min(1, (combo - FEVER_COMBO_THRESHOLD) / 40);
  const pulse = Math.sin(currentTime * FEVER_PULSE_FREQUENCY) * 0.5 + 0.5;
  const alpha = feverAmount * (FEVER_BASE_ALPHA + pulse * FEVER_PULSE_AMOUNT);

  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#6A00E0";
  ctx.globalCompositeOperation = "lighter";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
};
