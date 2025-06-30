export const adjustColor = (
  hexColor: string,
  options: { brightness?: number; desaturation?: number }
) => {
  const { brightness = 0, desaturation = 0 } = options;
  const hex = hexColor.replace("#", "");
  const clamp = (val: number) => Math.max(0, Math.min(255, val));

  let r = clamp(Number.parseInt(hex.slice(0, 2), 16) + brightness);
  let g = clamp(Number.parseInt(hex.slice(2, 4), 16) + brightness);
  let b = clamp(Number.parseInt(hex.slice(4, 6), 16) + brightness);

  if (desaturation > 0) {
    const gray = r * 0.3 + g * 0.59 + b * 0.11;
    const desat = Math.min(1, Math.max(0, desaturation));
    r = clamp(r * (1 - desat) + gray * desat);
    g = clamp(g * (1 - desat) + gray * desat);
    b = clamp(b * (1 - desat) + gray * desat);
  }

  const toHex = (val: number) =>
    Math.round(val).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};
