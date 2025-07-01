const COMBO_PULSE_MAX = 1.2;
const COMBO_PULSE_DIVISOR = 100;
const TIME_PULSE_FREQUENCY = 0.003;
const TIME_PULSE_AMPLITUDE = 0.1;
const TIME_PULSE_BASE = 0.9;

const GRADIENT_STOP_INNER = 0;
const GRADIENT_STOP_MID_INNER = 0.4;
const GRADIENT_STOP_MID_OUTER = 0.7;
const GRADIENT_STOP_OUTER = 1;

const GRADIENT_INNER_ALPHA_FACTOR = 0.9;
const GRADIENT_MID_ALPHA_FACTOR = 0.8;
const GRADIENT_OUTER_ALPHA_FACTOR = 0.7;

const FEVER_COMBO_THRESHOLD = 30;
const FEVER_COMBO_MAX = 70;
const FEVER_PULSE_FREQUENCY = 0.01;
const FEVER_BASE_ALPHA = 0.05;
const FEVER_PULSE_AMOUNT = 0.1;
const FEVER_MAX_ALPHA = 0.2;
const FEVER_PULSE_BASE = 0.7;
const FEVER_PULSE_AMPLITUDE = 0.3;
const FEVER_GRADIENT_INNER_RADIUS_FACTOR = 3;
const FEVER_GRADIENT_OUTER_RADIUS_FACTOR = 2;

const BACKGROUND_COLORS = [
  { inner: "26, 26, 46", midInner: "22, 33, 62", midOuter: "15, 52, 96", outer: "10, 25, 47" },
  { inner: "30, 20, 50", midInner: "25, 30, 65", midOuter: "20, 45, 90", outer: "15, 20, 50" },
  { inner: "35, 15, 40", midInner: "30, 25, 55", midOuter: "25, 40, 80", outer: "15, 15, 45" }
];

const COLOR_TRANSITION_SPEED = 0.0005;
const GLOW_PULSE_FREQUENCY = 0.002;
const GLOW_PULSE_AMPLITUDE = 0.15;

const STAR_COUNT = 400;
const STAR_COLOR = "#FFFFFF";
const STAR_SPEED_BASE = 0.05;
const STAR_SPEED_COMBO_MULTIPLIER = 0.001;

let stars: { x: number; y: number; z: number }[] = [];
let canvasWidth = 0;
let canvasHeight = 0;

const initializeStars = (width: number, height: number) => {
  canvasWidth = width;
  canvasHeight = height;
  stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * width,
    });
  }
};

const BACKGROUND_COLOR_INNER = "#0D0D1A";
const BACKGROUND_COLOR_OUTER = "#040408";

export const drawBackground = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  isMobile: boolean,
  performanceMode: boolean
) => {
  const canvas = ctx.canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    0,
    canvas.width / 2,
    canvas.height / 2,
    Math.max(canvas.width, canvas.height) / 1.8
  );

  gradient.addColorStop(0, BACKGROUND_COLOR_INNER);
  gradient.addColorStop(1, BACKGROUND_COLOR_OUTER);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
};

export const drawFeverEffect = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  performanceMode: boolean
) => {
  if (performanceMode || combo <= FEVER_COMBO_THRESHOLD) return;

  const feverAmount = Math.min(1, (combo - FEVER_COMBO_THRESHOLD) / 40);
  const pulse = (Math.sin(currentTime * FEVER_PULSE_FREQUENCY) + 1) * 0.5;
  const alpha = feverAmount * (FEVER_BASE_ALPHA + pulse * FEVER_PULSE_AMOUNT);

  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#4A00E0"; // Vibrant purple for fever
  ctx.globalCompositeOperation = "lighter";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
};
