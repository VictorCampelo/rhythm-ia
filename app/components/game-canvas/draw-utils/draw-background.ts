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
  // Canvas completamente transparente - não desenha nenhum elemento visual
  // Todo o background agora é gerenciado exclusivamente pelo MobileLayout

  // Mantendo apenas para limpar referências antigas se necessário
  if (!artworkUrl) {
    backgroundImage = null;
    lastSuccessfulUrl = null;
    loadingUrl = null;
  }
  
  // Não faz mais nenhum desenho no canvas
  return;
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
