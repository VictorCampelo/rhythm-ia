"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.groupColor = void 0;
const colors = [
    "#FF1493", // Deep Pink - vibrant and energetic
    "#00BFFF", // Deep Sky Blue - clear and bright
    "#32CD32", // Lime Green - vivid and distinct
    "#FF6347", // Tomato Red - warm and noticeable
    "#9370DB", // Medium Purple - elegant and visible
    "#FFD700", // Gold - bright and attention-grabbing
    "#00CED1", // Dark Turquoise - cool and distinct
    "#FF4500", // Orange Red - energetic
    "#DA70D6", // Orchid - soft purple
    "#00FF7F", // Spring Green - bright green
    "#FF69B4", // Hot Pink - vibrant
    "#4169E1", // Royal Blue - strong blue
    "#FFA500", // Orange - warm and bright
    "#9932CC", // Dark Violet - deep purple
    "#20B2AA", // Light Sea Green - aqua
    "#DC143C", // Crimson - deep red
    "#8A2BE2", // Blue Violet - purple-blue
    "#FF8C00", // Dark Orange - rich orange
    "#7B68EE", // Medium Slate Blue - soft blue
    "#00FA9A", // Medium Spring Green - bright green
];
const groupColor = (i) => colors[i % colors.length];
exports.groupColor = groupColor;
