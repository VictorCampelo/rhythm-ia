const FEVER_COMBO_THRESHOLD = 25;
const FEVER_PULSE_FREQUENCY = 0.0015;
const FEVER_BASE_ALPHA = 0.02;
const FEVER_PULSE_AMOUNT = 0.025;

// P4-QA-004: Use a per-key cache map instead of bare module-level variables.
// This prevents stale image state from bleeding across client-side navigations
// or between multiple simultaneous game sessions.
interface BackgroundCache {
  image: HTMLImageElement | null;
  lastUrl: string | null;
  loadingUrl: string | null;
  loadPromise: Promise<HTMLImageElement | null> | null;
}

const bgCacheMap = new Map<string, BackgroundCache>();

function getCache(key = 'default'): BackgroundCache {
  if (!bgCacheMap.has(key)) {
    bgCacheMap.set(key, {
      image: null,
      lastUrl: null,
      loadingUrl: null,
      loadPromise: null,
    });
  }
  return bgCacheMap.get(key)!;
}

/** Call this when the game session ends to free image memory. */
export const clearBackgroundCache = (key = 'default') => {
  bgCacheMap.delete(key);
};

// Versão assíncrona que retorna uma Promise para permitir preload
export const preloadBackgroundImage = (
  url: string | null,
  cacheKey = 'default'
): Promise<HTMLImageElement | null> => {
  const cache = getCache(cacheKey);

  if (!url) {
    cache.image = null;
    cache.lastUrl = null;
    cache.loadingUrl = null;
    cache.loadPromise = null;
    return Promise.resolve(null);
  }

  if (cache.lastUrl === url && cache.image) {
    // Já está carregada, retorna imediatamente
    return Promise.resolve(cache.image);
  }

  if (cache.loadingUrl === url && cache.loadPromise) {
    // Já está carregando, retorna a promise existente
    return cache.loadPromise;
  }

  cache.loadingUrl = url;

  cache.loadPromise = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';

    // Timeout para evitar bloqueio indefinido
    const timeoutId = setTimeout(() => {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[draw-background] Image load timeout for: ${url}`);
      }
      if (cache.loadingUrl === url) {
        cache.loadingUrl = null;
        cache.loadPromise = null;
      }
      resolve(null); // Resolve com null em caso de timeout
    }, 8000); // 8 segundos de timeout

    img.onload = () => {
      clearTimeout(timeoutId);
      if (cache.loadingUrl === url) {
        cache.image = img;
        cache.lastUrl = url;
        cache.loadingUrl = null;
        cache.loadPromise = null;
        if (process.env.NODE_ENV === 'development') {
          console.log(`[draw-background] Successfully loaded image: ${url}`);
        }
        resolve(img);
      }
    };

    img.onerror = () => {
      clearTimeout(timeoutId);
      if (cache.loadingUrl === url) {
        cache.loadingUrl = null;
        cache.loadPromise = null;
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[draw-background] Failed to load image: ${url}`);
        }
        // Em caso de erro, resolve com null em vez de rejeitar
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
      if (cache.loadingUrl === url) {
        cache.loadingUrl = null;
        cache.loadPromise = null;
      }
      resolve(null);
    }
  });

  return cache.loadPromise;
};

export const drawBackground = (artworkUrl?: string | null, cacheKey = 'default') => {
  // Canvas completamente transparente - não desenha nenhum elemento visual
  // Todo o background agora é gerenciado exclusivamente pelo MobileLayout
  const cache = getCache(cacheKey);
  if (!artworkUrl) {
    cache.image = null;
    cache.lastUrl = null;
    cache.loadingUrl = null;
  }
  return;
};

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 2);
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
  ctx.fillRect(0, 0, displayWidth, displayHeight);
  ctx.restore();
};
