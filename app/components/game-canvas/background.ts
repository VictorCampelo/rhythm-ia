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

const PARTICLE_COUNT_MOBILE = 5;
const PARTICLE_COUNT_DESKTOP = 10;
const PARTICLE_SPEED = 0.05;
const PARTICLE_OFFSET = 100;
const PARTICLE_MARGIN = 50;
const PARTICLE_VERTICAL_FREQUENCY = 0.001;
const PARTICLE_VERTICAL_AMPLITUDE = 20;
const PARTICLE_SPACING = 40;
const PARTICLE_OPACITY_FREQUENCY = 0.002;
const PARTICLE_OPACITY_PHASE = 0.5;
const PARTICLE_OPACITY_AMPLITUDE = 0.04;
const PARTICLE_RADIUS = 2;
const PARTICLE_COLOR = "#ffffff";

const FEVER_COMBO_THRESHOLD = 30;
const FEVER_COMBO_MAX = 70;
const FEVER_PULSE_FREQUENCY = 0.01;
const FEVER_BASE_ALPHA = 0.1;
const FEVER_MAX_ALPHA = 0.2;
const FEVER_PULSE_BASE = 0.7;
const FEVER_PULSE_AMPLITUDE = 0.3;
const FEVER_GRADIENT_INNER_RADIUS_FACTOR = 3;
const FEVER_GRADIENT_OUTER_RADIUS_FACTOR = 2;

export const drawBackground = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  isMobile: boolean,
  performanceMode: boolean
) => {
  const canvas = ctx.canvas;
  const isHighQuality = !performanceMode;

  const comboPulse = Math.min(COMBO_PULSE_MAX, 1 + combo / COMBO_PULSE_DIVISOR);
  const gradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    0,
    canvas.width / 2,
    canvas.height / 2,
    Math.max(canvas.width, canvas.height) / 2
  );

  if (isHighQuality) {
    const pulseIntensity =
      (Math.sin(currentTime * TIME_PULSE_FREQUENCY) * TIME_PULSE_AMPLITUDE +
        TIME_PULSE_BASE) *
      comboPulse;
    gradient.addColorStop(
      GRADIENT_STOP_INNER,
      `rgba(26, 26, 46, ${pulseIntensity})`
    );
    gradient.addColorStop(
      GRADIENT_STOP_MID_INNER,
      `rgba(22, 33, 62, ${pulseIntensity * GRADIENT_INNER_ALPHA_FACTOR})`
    );
    gradient.addColorStop(
      GRADIENT_STOP_MID_OUTER,
      `rgba(15, 52, 96, ${pulseIntensity * GRADIENT_MID_ALPHA_FACTOR})`
    );
    gradient.addColorStop(
      GRADIENT_STOP_OUTER,
      `rgba(10, 25, 47, ${pulseIntensity * GRADIENT_OUTER_ALPHA_FACTOR})`
    );
  } else {
    gradient.addColorStop(GRADIENT_STOP_INNER, "rgba(26, 26, 46, 1)");
    gradient.addColorStop(GRADIENT_STOP_OUTER, "rgba(10, 25, 47, 1)");
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (isHighQuality) {
    const particleCount = isMobile
      ? PARTICLE_COUNT_MOBILE
      : PARTICLE_COUNT_DESKTOP;
    for (let i = 0; i < particleCount; i++) {
      const x =
        ((currentTime * PARTICLE_SPEED + i * PARTICLE_SPACING) %
          (canvas.width + PARTICLE_OFFSET)) -
        PARTICLE_MARGIN;
      const y =
        Math.sin(currentTime * PARTICLE_VERTICAL_FREQUENCY + i) *
          PARTICLE_VERTICAL_AMPLITUDE +
        (i * canvas.height) / 20;
      const opacity =
        (Math.sin(
          currentTime * PARTICLE_OPACITY_FREQUENCY + i * PARTICLE_OPACITY_PHASE
        ) +
          1) *
        PARTICLE_OPACITY_AMPLITUDE;
      ctx.globalAlpha = opacity;
      ctx.fillStyle = PARTICLE_COLOR;
      ctx.beginPath();
      ctx.arc(x, y % canvas.height, PARTICLE_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.globalAlpha = 1;
};

export const drawFeverEffect = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  performanceMode: boolean
) => {
  if (performanceMode || combo <= FEVER_COMBO_THRESHOLD) return;

  const canvas = ctx.canvas;
  const feverAmount = Math.min(
    1,
    (combo - FEVER_COMBO_THRESHOLD) / FEVER_COMBO_MAX
  );
  const pulse = (Math.sin(currentTime * FEVER_PULSE_FREQUENCY) + 1) * 0.5;
  const alpha =
    (FEVER_BASE_ALPHA + feverAmount * FEVER_MAX_ALPHA) *
    (FEVER_PULSE_BASE + pulse * FEVER_PULSE_AMPLITUDE);
  const gradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    canvas.width / FEVER_GRADIENT_INNER_RADIUS_FACTOR,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width / FEVER_GRADIENT_OUTER_RADIUS_FACTOR
  );

  gradient.addColorStop(0, "rgba(0, 150, 255, 0)");
  gradient.addColorStop(1, `rgba(0, 120, 220, ${alpha})`);

  ctx.save();
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
};
