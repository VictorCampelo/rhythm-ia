const COMBO_PULSE_MAX = 1.1;
const COMBO_PULSE_DIVISOR = 80;
const TIME_PULSE_FREQUENCY = 0.02;
const TIME_PULSE_AMPLITUDE = 0.05;
const TIME_PULSE_BASE = 0.95;

const GRADIENT_STOP_INNER = 0;
const GRADIENT_STOP_MID = 0.5;
const GRADIENT_STOP_OUTER = 1;

const GRADIENT_INNER_ALPHA_FACTOR = 0.85;
const GRADIENT_MID_ALPHA_FACTOR = 0.6;
const GRADIENT_OUTER_ALPHA_FACTOR = 0.4;

const FEVER_COMBO_THRESHOLD = 30;
const FEVER_PULSE_FREQUENCY = 0.002;
const FEVER_BASE_ALPHA = 0.02;
const FEVER_PULSE_AMOUNT = 0.04;

const BACKGROUND_BLUR_VALUE = 1;

const BACKGROUND_COLORS = [
  { inner: "40, 20, 60", mid: "35, 25, 70", outer: "20, 10, 40" },
  { inner: "60, 20, 80", mid: "50, 25, 90", outer: "30, 15, 50" },
  { inner: "50, 10, 70", mid: "40, 15, 80", outer: "25, 5, 45" }
];

const COLOR_TRANSITION_SPEED = 0.0002;

const STAR_SPEED_BASE = 0.02;
const STAR_SPEED_COMBO_MULTIPLIER = 0.0003;

// Dynamic star count and size based on screen size
const getStarConfig = (width: number, height: number, isMobile: boolean) => {
  const area = width * height;
  const pixelRatio = window.devicePixelRatio || 1;

  let starCount = 30;
  let starSizeMultiplier = 1;

  if (isMobile) {
    if (area < 200000) {
      starCount = 20;
      starSizeMultiplier = 0.8;
    } else if (area < 400000) {
      starCount = 25;
      starSizeMultiplier = 0.9;
    } else {
      starCount = 30;
      starSizeMultiplier = 1.0;
    }
  } else {
    if (area < 400000) {
      starCount = 25;
      starSizeMultiplier = 0.8;
    } else if (area < 800000) {
      starCount = 35;
      starSizeMultiplier = 1.0;
    } else if (area < 1200000) {
      starCount = 45;
      starSizeMultiplier = 1.2;
    } else {
      starCount = 60;
      starSizeMultiplier = 1.4;
    }
  }

  return {
    count: Math.max(15, Math.min(80, starCount)),
    sizeMultiplier: Math.max(0.5, Math.min(2.0, starSizeMultiplier * pixelRatio))
  };
};

let stars: { x: number; y: number; z: number; alpha: number }[] = [];
let canvasWidth = 0;
let canvasHeight = 0;
let colorIndex = 0;
let colorTransition = 0;
let lastCombo = 0;
let cachedGradient: CanvasGradient | null = null;
let lastGradientTime = 0;
let frameCount = 0;
let backgroundImage: HTMLImageElement | null = null;
let lastSuccessfulUrl: string | null = null;
let loadingUrl: string | null = null;
let starConfig = { count: 30, sizeMultiplier: 1 };
let imageLoadPromise: Promise<HTMLImageElement> | null = null;

// Versão assíncrona que retorna uma Promise para permitir preload
export const preloadBackgroundImage = (url: string | null): Promise<HTMLImageElement | null> => {
  if (!url) {
    backgroundImage = null;
    lastSuccessfulUrl = null;
    loadingUrl = null;
    imageLoadPromise = null;
    return Promise.resolve(null);
  }
  
  if (lastSuccessfulUrl === url && backgroundImage) {
    // Já está carregada, retorna imediatamente
    return Promise.resolve(backgroundImage);
  }
  
  if (loadingUrl === url && imageLoadPromise) {
    // Já está carregando, retorna a promise existente
    return imageLoadPromise;
  }
  
  loadingUrl = url;
  
  imageLoadPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    
    img.onload = () => {
      if (loadingUrl === url) {
        backgroundImage = img;
        lastSuccessfulUrl = url;
        loadingUrl = null;
        resolve(img);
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
        reject(new Error(`Failed to load image: ${url}`));
      }
    };
    
    img.src = url;
  });
  
  return imageLoadPromise;
};

// Versão legada para compatibilidade com código existente
const loadImage = (url: string) => {
  preloadBackgroundImage(url).catch(err => {
    // Erro já é logado na função preloadBackgroundImage
  });
};

const initializeStars = (width: number, height: number, isMobile: boolean) => {
  if (canvasWidth === width && canvasHeight === height && stars.length > 0) return;

  canvasWidth = width;
  canvasHeight = height;
  starConfig = getStarConfig(width, height, isMobile);
  stars = [];

  for (let i = 0; i < starConfig.count; i++) {
    stars.push({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * width,
      alpha: Math.random() * 0.7 + 0.3,
    });
  }
};

const updateStars = (combo: number) => {
  frameCount++;
  if (frameCount % 2 !== 0) return;

  const speed = STAR_SPEED_BASE + combo * STAR_SPEED_COMBO_MULTIPLIER;

  for (const star of stars) {
    star.z -= speed * 15;
    if (star.z <= 0) {
      star.x = Math.random() * canvasWidth - canvasWidth / 2;
      star.y = Math.random() * canvasHeight - canvasHeight / 2;
      star.z = canvasWidth;
      star.alpha = Math.random() * 0.7 + 0.3;
    }
  }
};

const createGradient = (ctx: CanvasRenderingContext2D, currentTime: number, combo: number) => {
  const timeDiff = Math.abs(currentTime - lastGradientTime);
  if (cachedGradient && timeDiff < 200 && combo === lastCombo) {
    return cachedGradient;
  }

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
  const comboEffect = Math.min(combo / COMBO_PULSE_DIVISOR, 1) * 0.15;

  const radius = Math.max(canvasWidth, canvasHeight) * (0.75 + pulse * 0.25 + comboEffect);

  const gradient = ctx.createRadialGradient(
    canvasWidth / 2,
    canvasHeight / 2,
    0,
    canvasWidth / 2,
    canvasHeight / 2,
    radius
  );

  const innerColor = lerpColor(currentColor.inner, nextColor.inner, colorTransition);
  const midColor = lerpColor(currentColor.mid, nextColor.mid, colorTransition);
  const outerColor = lerpColor(currentColor.outer, nextColor.outer, colorTransition);

  gradient.addColorStop(GRADIENT_STOP_INNER, `rgba(${innerColor}, ${GRADIENT_INNER_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_MID, `rgba(${midColor}, ${GRADIENT_MID_ALPHA_FACTOR})`);
  gradient.addColorStop(GRADIENT_STOP_OUTER, `rgba(${outerColor}, ${GRADIENT_OUTER_ALPHA_FACTOR})`);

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
    ctx.translate(canvas.width / 2, canvas.height / 2);

    const halfWidth = canvas.width / 2;
    const halfHeight = canvas.height / 2;

    for (const star of stars) {
      const x = (star.x / star.z) * canvas.width;
      const y = (star.y / star.z) * canvas.height;

      if (Math.abs(x) < halfWidth && Math.abs(y) < halfHeight) {
        const baseSize = Math.max(1, (1 - star.z / canvas.width) * 1.5);
        const size = baseSize * starConfig.sizeMultiplier;
        ctx.globalAlpha = star.alpha * (1 - star.z / canvas.width);
        ctx.fillStyle = "#E8D8FF";
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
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
