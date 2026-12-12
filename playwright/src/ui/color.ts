/**
 * WCAG relative luminance (0 = black, 1 = white) of an opaque CSS `rgb()` color. Anything else
 * throws: a transparent background would read as black and pass for a dark theme.
 */
export function relativeLuminance(cssColor: string): number {
  const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(cssColor);
  if (!match) throw new Error(`Not an opaque rgb() color: ${cssColor}`);
  const [r = 0, g = 0, b = 0] = match.slice(1).map((value) => {
    const channel = Number(value) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
