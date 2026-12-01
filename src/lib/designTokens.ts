import primitives from '../styles/design-tokens/primitive.tokens.json';
import typography from '../styles/design-tokens/typography.tokens.json';
import colorAliases from '../styles/design-tokens/color.tokens.json';

function getByPath(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function resolveColorToken(tokenName: string): string {
  const seen = new Set<string>();
  let current: any = tokenName.replace(/[{}]/g, '').trim();

  while (typeof current === 'string' && !current.startsWith('#') && !seen.has(current)) {
    seen.add(current);
    if ((colorAliases as Record<string, string>)[current]) {
      current = (colorAliases as Record<string, string>)[current];
    } else {
      const fromPrim = getByPath(primitives, current);
      if (fromPrim !== undefined) {
        current = fromPrim;
        break;
      }
      break;
    }
  }
  return typeof current === 'string' && current.startsWith('#') ? current : '#000000';
}

export function generateCssVariables(): string {
  const lines: string[] = [];

  // 1. Colori semantici (tutti i token di color.tokens.json)
  for (const key of Object.keys(colorAliases)) {
    lines.push(`  --${key}: ${resolveColorToken(key)};`);
  }

  // 2. Primitive principali utili direttamente (Turquoise, Tangerine, Purple, Fuchsia, Pink, Gray, Brand)
  for (const [palette, shades] of Object.entries(primitives)) {
    if (typeof shades === 'object' && shades !== null) {
      for (const [shade, hex] of Object.entries(shades)) {
        lines.push(`  --${palette.toLowerCase()}-${shade}: ${hex};`);
      }
    }
  }

  // 3. Tipografia (typography.tokens.json)
  for (const [key, val] of Object.entries(typography['Font size'])) {
    lines.push(`  --font-size-${key}: ${val};`);
  }
  for (const [key, val] of Object.entries(typography['Line height'])) {
    lines.push(`  --line-height-${key}: ${val};`);
  }

  // 4. Radius, Spacing, Ombre & Bottoni Web (40px height, 8px radius, text-md)
  lines.push(`  --font-display: 'Expletus Sans', system-ui, sans-serif;`);
  lines.push(`  --font-body: 'Bespoke Serif', Georgia, serif;`);
  lines.push(`  --radius-xs: 4px;`);
  lines.push(`  --radius-sm: 6px;`);
  lines.push(`  --radius-md: 8px;`);
  lines.push(`  --radius-lg: 10px;`);
  lines.push(`  --radius-xl: 12px;`);
  lines.push(`  --radius-2xl: 16px;`);
  lines.push(`  --radius-4xl: 24px;`);
  lines.push(`  --shadow-sm: 0 1px 3px rgba(10, 13, 18, 0.10), 0 1px 2px -1px rgba(10, 13, 18, 0.10);`);

  return `:root {\n${lines.join('\n')}\n}`;
}