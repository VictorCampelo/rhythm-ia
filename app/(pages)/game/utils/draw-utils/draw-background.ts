const FEVER_COMBO_THRESHOLD = 25;
const FEVER_PULSE_FREQUENCY = 0.0015;
const FEVER_BASE_ALPHA = 0.02;
const FEVER_PULSE_AMOUNT = 0.025;

let backgroundImage: HTMLImageElement | null = null;
let lastSuccessfulUrl: string | null = null;
let loadingUrl: string | null = null;
let imageLoadPromise: Promise<HTMLImageElement | null> | null = null;

// Versão assíncrona que retorna uma Promise para permitir preload
export const preloadBackgroundImage = (
  url: string | null
): Promise<HTMLImageElement | null> => {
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

  imageLoadPromise = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';

    // Timeout para evitar bloqueio indefinido
    const timeoutId = setTimeout(() => {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[draw-background] Image load timeout for: ${url}`);
      }
      if (loadingUrl === url) {
        loadingUrl = null;
        imageLoadPromise = null;
      }
      resolve(null); // Resolve com null em caso de timeout
    }, 8000); // 8 segundos de timeout

    img.onload = () => {
      clearTimeout(timeoutId);
      if (loadingUrl === url) {
        backgroundImage = img;
        lastSuccessfulUrl = url;
        loadingUrl = null;
        imageLoadPromise = null;
        if (process.env.NODE_ENV === 'development') {
          console.log(`[draw-background] Successfully loaded image: ${url}`);
        }
        resolve(img);
      }
    };

    img.onerror = () => {
      clearTimeout(timeoutId);
      if (loadingUrl === url) {
        loadingUrl = null;
        imageLoadPromise = null;
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[draw-background] Failed to load image: ${url}`);
        }
        // Em caso de erro, resolve com null em vez de rejeitar
        // Isso permite que o jogo continue mesmo se a imagem falhar
        resolve(null);
      }
    };

    // Tenta carregar a imagem
    try {
      img.src = url;
    } catch (error) {
      clearTimeout(timeoutId);
      if (process.env.NODE_ENV === 'development') {
        console.warn(
          `[draw-background] Error setting image src: ${url}`,
          error
        );
      }
      if (loadingUrl === url) {
        loadingUrl = null;
        imageLoadPromise = null;
      }
      resolve(null);
    }
  });

  return imageLoadPromise;
};

export const drawBackground = (artworkUrl?: string | null) => {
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

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 3);
}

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

  if (alpha <= 0.005) return;

  // Use display dimensions (CSS pixels) for proper rendering with DPI scaling
  const displayWidth = ctx.canvas.width / cachedDpr;
  const displayHeight = ctx.canvas.height / cachedDpr;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#7A00FF';
  ctx.globalCompositeOperation = 'screen';
  ctx.fillRect(0, 0, displayWidth, displayHeight);
  ctx.restore();
};
