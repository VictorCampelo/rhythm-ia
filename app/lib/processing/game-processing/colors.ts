const colors = [
  '#FF2D95', // Hot Pink - vibrant and energetic
  '#00D4FF', // Cyan - clear and bright
  '#39FF14', // Neon Green - vivid and distinct
  '#FF4D4D', // Bright Red - warm and noticeable
  '#A855F7', // Purple - elegant and visible
  '#FFD700', // Gold - bright and attention-grabbing
  '#00E5CC', // Turquoise - cool and distinct
  '#FF6B35', // Orange Red - energetic
  '#E879F9', // Orchid Pink - soft purple
  '#00FF85', // Spring Green - bright green
  '#FF7EB3', // Pink - vibrant
  '#5B8DEF', // Royal Blue - strong blue
  '#FFAA00', // Orange - warm and bright
  '#B45EFF', // Violet - deep purple
  '#22D3EE', // Aqua - light cyan
  '#EF4444', // Red - vibrant red
  '#A78BFA', // Lavender - purple-blue
  '#FB923C', // Light Orange - rich orange
  '#818CF8', // Indigo - soft blue
  '#4ADE80', // Emerald - bright green
];

export const groupColor = (i: number) => colors[i % colors.length];
