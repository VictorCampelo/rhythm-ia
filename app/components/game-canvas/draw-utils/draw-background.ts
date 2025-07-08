// Performance-conscious constants
const COMBO_PULSE_DIVISOR = 100;
const TIME_PULSE_FREQUENCY = 0.015;
const TIME_PULSE_AMPLITUDE = 0.04;
const TIME_PULSE_BASE = 0.96;

const GRADIENT_STOP_INNER = 0;
const GRADIENT_STOP_MID = 0.4;
const GRADIENT_STOP_OUTER = 1;

const GRADIENT_INNER_ALPHA_FACTOR = 0.8;
const GRADIENT_MID_ALPHA_FACTOR = 0.5;
const GRADIENT_OUTER_ALPHA_FACTOR = 0.3;

const FEVER_COMBO_THRESHOLD = 30;
const FEVER_PULSE_FREQUENCY = 0.0015;
const FEVER_BASE_ALPHA = 0.015;
const FEVER_PULSE_AMOUNT = 0.03;

const BACKGROUND_COLORS = [
  { inner: "40, 20, 60", mid: "35, 25, 70", outer: "20, 10, 40" },
  { inner: "60, 20, 80", mid: "50, 25, 90", outer: "30, 15, 50" },
  { inner: "50, 10, 70", mid: "40, 15, 80", outer: "25, 5, 45" }
];

const COLOR_TRANSITION_SPEED = 0.00015;

const STAR_SPEED_BASE = 0.015;
const STAR_SPEED_COMBO_MULTIPLIER = 0.0002;

const getStarConfig = (width: number, height: number, isMobile: boolean) => {
  const area = width * height;
  const baseCount = isMobile ? 20 : 35;
  const countMultiplier = Math.sqrt(area) / (isMobile ? 500 : 1000);
  const starCount = Math.floor(baseCount * countMultiplier);
  
  return {
    count: Math.max(15, Math.min(isMobile ? 40 : 70, starCount)),
    sizeMultiplier: isMobile ? 0.9 : 1.2
  };
};

// State variables with better scoping
let stars: { x: number; y: number; z: number; alpha: number }[] = [];
let canvasWidth = 0;
let canvasHeight = 0;
let colorIndex = 0;
let colorTransition = 0;
let lastCombo = -1;
let cachedGradient: CanvasGradient | null = null;
let lastGradientTime = -1;
let backgroundImage: HTMLImageElement | null = null;
let lastSuccessfulUrl: string | null = null;
let loadingUrl: string | null = null;
let starConfig = { count: 30, sizeMultiplier: 1 };

const loadImage = (url: string) => {
  if (loadingUrl === url) return;
  loadingUrl = url;

  const img = new Image();
  img.crossOrigin = "Anonymous";
  img.src = url;
  img.onload = () => {
    if (loadingUrl === url) {
      backgroundImage = img;
      lastSuccessfulUrl = url;
      loadingUrl = null;
    }
  };
  img.onerror = () => {
    console.error(`Failed to load background image: ${url}`);
    if (loadingUrl === url) {
      loadingUrl = null;
      if (lastSuccessfulUrl === url) {
        lastSuccessfulUrl = null;
        backgroundImage = null;
      }
    }
  };
};

const initializeStars = (width: number, height: number, isMobile: boolean) => {
  // Only re-initialize if necessary
  if (canvasWidth === width && canvasHeight === height && stars.length === starConfig.count) return;

  canvasWidth = width;
  canvasHeight = height;
  starConfig = getStarConfig(width, height, isMobile);
  stars = [];

  for (let i = 0; i < starConfig.count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 0.8 + 0.2, // Use z for parallax effect (depth)
      alpha: Math.random() * 0.6 + 0.2,
    });
  }
};

const updateStars = (combo: number) => {
  const speed = (STAR_SPEED_BASE + combo * STAR_SPEED_COMBO_MULTIPLIER);

  for (const star of stars) {
    // Simplified 2D movement with parallax
    star.y += speed * star.z * 10;
    if (star.y > canvasHeight) {
      star.x = Math.random() * canvasWidth;
      star.y = 0;
      star.z = Math.random() * 0.8 + 0.2;
      star.alpha = Math.random() * 0.6 + 0.2;
    }
  }
};

const createGradient = (ctx: CanvasRenderingContext2D, currentTime: number, combo: number) => {
  const timeDiff = Math.abs(currentTime - lastGradientTime);
  const comboChanged = combo !== lastCombo;

  // More robust caching
  if (cachedGradient && timeDiff < 250 && !comboChanged) {
    return cachedGradient;
  }

  colorTransition += COLOR_TRANSITION_SPEED * (timeDiff / 16.67); // Normalize speed
  if (colorTransition >= 1) {
    colorTransition = 0;
    colorIndex = (colorIndex + 1) % BACKGROUND_COLORS.length;
  }

  const currentColor = BACKGROUND_COLORS[colorIndex];
  const nextColor = BACKGROUND_COLORS[(colorIndex + 1) % BACKGROUND_COLORS.length];

  const lerpColor = (c1: string, c2: string, t: number) => {
    const [r1, g1, b1] = c1.split(",").map(Number);
    const [r2, g2, b2] = c2.split(",").map(Number);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return `${r},${g},${b}`;
  };

  const pulse = Math.sin(currentTime * TIME_PULSE_FREQUENCY) * TIME_PULSE_AMPLITUDE + TIME_PULSE_BASE;
  const comboEffect = Math.min(combo / COMBO_PULSE_DIVISOR, 1) * 0.1;
  const radius = Math.max(canvasWidth, canvasHeight) * (0.8 + pulse * 0.2 + comboEffect);

  const gradient = ctx.createRadialGradient(canvasWidth / 2, canvasHeight / 2, 0, canvasWidth / 2, canvasHeight / 2, radius);

  const inner = lerpColor(currentColor.inner, nextColor.inner, colorTransition);
  const mid = lerpColor(currentColor.mid, nextColor.mid, colorTransition);
  const outer = lerpColor(currentColor.outer, nextColor.outer, colorTransition);

  gradient.addColorStop(GRADIENT_STOP_INNER, `rgba(${inner}, ${GRADIENT_INNER_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_MID, `rgba(${mid}, ${GRADIENT_MID_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_OUTER, `rgba(${outer}, ${GRADIENT_OUTER_ALPHA_FACTOR})`);

  cachedGradient = gradient;
  lastGradientTime = currentTime;
  lastCombo = combo;

  return gradient;
};

export const drawBackground = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  isMobile: boolean,
  performanceMode: boolean,
  artworkUrl?: string | null
) => {
  const canvas = ctx.canvas;

  if (performanceMode) {
    ctx.fillStyle = "#1A0D1A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return;
  }

  if (artworkUrl && artworkUrl !== lastSuccessfulUrl && artworkUrl !== loadingUrl) {
    loadImage(artworkUrl);
  }

  if (artworkUrl && lastSuccessfulUrl === artworkUrl && backgroundImage) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "low";

    const canvasAspect = canvas.width / canvas.height;
    const imageAspect = backgroundImage.width / backgroundImage.height;
    let sx, sy, sWidth, sHeight;

    if (canvasAspect > imageAspect) {
      sWidth = backgroundImage.width;
      sHeight = backgroundImage.width / canvasAspect;
      sx = 0;
      sy = (backgroundImage.height - sHeight) / 2;
    } else {
      sHeight = backgroundImage.height;
      sWidth = backgroundImage.height * canvasAspect;
      sy = 0;
      sx = (backgroundImage.width - sWidth) / 2;
    }

    ctx.drawImage(
      backgroundImage,
      sx,
      sy,
      sWidth,
      sHeight,
      0,
      0,
      canvas.width,
      canvas.height
    );
    ctx.restore();
  } else {
    if (!artworkUrl) {
      backgroundImage = null;
      lastSuccessfulUrl = null;
      loadingUrl = null;
    }
    initializeStars(canvas.width, canvas.height, isMobile);

    const gradient = createGradient(ctx, currentTime, combo);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    updateStars(combo);

    ctx.save();
    ctx.fillStyle = "#E8D8FF";
    for (const star of stars) {
      const size = star.z * starConfig.sizeMultiplier;
      ctx.globalAlpha = star.alpha * (star.y / canvasHeight);
      ctx.fillRect(star.x - size / 2, star.y - size / 2, size, size);
    }
    ctx.restore();
  }
};

export const drawFeverEffect = (
  ctx: CanvasRenderingContext2D,
  currentTime: number,
  combo: number,
  performanceMode: boolean
) => {
  if (performanceMode || combo <= FEVER_COMBO_THRESHOLD) return;

  const feverAmount = Math.min(1, (combo - FEVER_COMBO_THRESHOLD) / 35);
  const pulse = Math.sin(currentTime * FEVER_PULSE_FREQUENCY) * 0.5 + 0.5;
  const alpha = feverAmount * (FEVER_BASE_ALPHA + pulse * FEVER_PULSE_AMOUNT);

  if (alpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#7A00FF";
  ctx.globalCompositeOperation = "screen";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
};
