const MIN_COLOR_VALUE = 0;
const MAX_COLOR_VALUE = 255;
const RED_WEIGHT = 0.3;
const GREEN_WEIGHT = 0.59;
const BLUE_WEIGHT = 0.11;
const MIN_DESATURATION = 0;
const MAX_DESATURATION = 1;
const HEX_BASE = 16;
const HEX_PADDING = 2;
const RED_START = 0;
const RED_END = 2;
const GREEN_START = 2;
const GREEN_END = 4;
const BLUE_START = 4;
const BLUE_END = 6;

export const adjustColor = (
  hexColor: string,
  options: { brightness?: number; desaturation?: number }
): string => {
  const { brightness = 0, desaturation = 0 } = options;
  const hex = hexColor.replace("#", "");
  const clamp = (val: number) =>
    Math.max(MIN_COLOR_VALUE, Math.min(MAX_COLOR_VALUE, val));

  let r = clamp(
    Number.parseInt(hex.slice(RED_START, RED_END), HEX_BASE) + brightness
  );
  let g = clamp(
    Number.parseInt(hex.slice(GREEN_START, GREEN_END), HEX_BASE) + brightness
  );
  let b = clamp(
    Number.parseInt(hex.slice(BLUE_START, BLUE_END), HEX_BASE) + brightness
  );

  if (desaturation > 0) {
    const gray = r * RED_WEIGHT + g * GREEN_WEIGHT + b * BLUE_WEIGHT;
    const desat = Math.min(
      MAX_DESATURATION,
      Math.max(MIN_DESATURATION, desaturation)
    );
    r = clamp(r * (1 - desat) + gray * desat);
    g = clamp(g * (1 - desat) + gray * desat);
    b = clamp(b * (1 - desat) + gray * desat);
  }

  const toHex = (val: number) =>
    Math.round(val).toString(HEX_BASE).padStart(HEX_PADDING, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};
