/**
 * Utility functions for image handling and validation
 */

export interface ImageLoadOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  crossOrigin?: boolean;
}

/**
 * Validates if a URL is a valid image URL
 */
export function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== 'string') return false;

  try {
    const urlObj = new URL(url);
    const validProtocols = ['http:', 'https:'];
    if (!validProtocols.includes(urlObj.protocol)) return false;

    // Verifica se a URL termina com extensão de imagem comum
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const hasImageExtension = imageExtensions.some(ext =>
      urlObj.pathname.toLowerCase().endsWith(ext)
    );

    // Se não tem extensão, assume que é válida (pode ser uma API)
    return hasImageExtension || urlObj.pathname.includes('/');
  } catch {
    return false;
  }
}

/**
 * Preloads an image with error handling and fallbacks
 */
export function preloadImage(
  url: string,
  options: ImageLoadOptions = {}
): Promise<HTMLImageElement | null> {
  const {
    timeout = 8000,
    retries = 1,
    retryDelay = 1000,
    crossOrigin = true,
  } = options;

  if (!isValidImageUrl(url)) {
    console.warn(`[image-utils] Invalid image URL: ${url}`);
    return Promise.resolve(null);
  }

  return new Promise(resolve => {
    let attempts = 0;
    let timeoutId: NodeJS.Timeout;

    const attemptLoad = () => {
      attempts++;

      const img = new Image();
      if (crossOrigin) {
        img.crossOrigin = 'Anonymous';
      }

      timeoutId = setTimeout(() => {
        console.warn(
          `[image-utils] Image load timeout for: ${url} (attempt ${attempts})`
        );
        if (attempts < retries) {
          setTimeout(attemptLoad, retryDelay);
        } else {
          resolve(null);
        }
      }, timeout);

      img.onload = () => {
        clearTimeout(timeoutId);
        console.log(`[image-utils] Successfully loaded image: ${url}`);
        resolve(img);
      };

      img.onerror = () => {
        clearTimeout(timeoutId);
        console.warn(
          `[image-utils] Failed to load image: ${url} (attempt ${attempts})`
        );

        if (attempts < retries) {
          setTimeout(attemptLoad, retryDelay);
        } else {
          resolve(null);
        }
      };

      try {
        img.src = url;
      } catch (error) {
        clearTimeout(timeoutId);
        console.warn(`[image-utils] Error setting image src: ${url}`, error);

        if (attempts < retries) {
          setTimeout(attemptLoad, retryDelay);
        } else {
          resolve(null);
        }
      }
    };

    attemptLoad();
  });
}

/**
 * Creates a fallback image element for when the main image fails to load
 */
export function createFallbackImage(
  width: number = 200,
  height: number = 200,
  text: string = 'No Image'
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Background
  ctx.fillStyle = '#374151';
  ctx.fillRect(0, 0, width, height);

  // Border
  ctx.strokeStyle = '#6B7280';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);

  // Text
  ctx.fillStyle = '#9CA3AF';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Quebra o texto em múltiplas linhas se necessário
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);

    if (metrics.width > width - 20) {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        lines.push(word);
      }
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  const lineHeight = 18;
  const totalHeight = lines.length * lineHeight;
  const startY = (height - totalHeight) / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, startY + index * lineHeight);
  });

  return canvas;
}

/**
 * Checks if an image is accessible (CORS-friendly)
 */
export async function isImageAccessible(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch {
    return false;
  }
}
