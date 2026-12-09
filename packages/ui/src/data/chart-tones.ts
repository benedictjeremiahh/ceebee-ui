import { createCssProbe } from '../lib/css-probe.js';

/**
 * The tones a categorical chart colours its series with, and how a series without a stated tone
 * takes the next one nobody else has. Shared by the charts that draw several series from one palette.
 */

export type ChartTone = 'brand' | 'success' | 'info' | 'warning' | 'danger' | 'neutral';

export const CHART_TONES: readonly ChartTone[] = ['brand', 'success', 'info', 'warning', 'danger', 'neutral'];

/**
 * Gives every series a tone. A stated tone is kept; a series without one takes the first tone in its
 * own preference list that nothing else uses, then the first unused tone of all. Past six series the
 * tones repeat, because there are no more of them.
 */
export function resolveTones(requested: readonly (ChartTone | undefined)[], preferences: readonly (readonly ChartTone[])[]): ChartTone[] {
  const used = new Set<ChartTone>();
  for (const tone of requested) if (tone) used.add(tone);
  return requested.map((tone, index) => {
    if (tone) return tone;
    const choice = [...(preferences[index] ?? []), ...CHART_TONES].find((candidate) => !used.has(candidate));
    const picked = choice ?? CHART_TONES[index % CHART_TONES.length] ?? 'brand';
    used.add(picked);
    return picked;
  });
}

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function finite(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export interface TonePalette {
  text: string;
  grid: string;
  surface: string;
  font: string;
  tones: Readonly<Record<ChartTone, string>>;
}

/**
 * Resolves the Tokens a categorical chart paints with. Null when any of them does not resolve (a
 * server-rendered first paint, a Skin that has not landed): nothing is drawn rather than inventing a
 * colour, and the table stands in.
 */
export function readTonePalette(host: HTMLElement): TonePalette | null {
  const probe = createCssProbe(host);
  const text = probe.color('--cb-fg-muted');
  const grid = probe.color('--cb-border');
  const surface = probe.color('--cb-surface');
  const found = CHART_TONES.map((tone) => [tone, probe.color(`--cb-tone-${tone}`)] as const);
  probe.done();
  const font = getComputedStyle(host).fontFamily;
  if (!text || !grid || !surface || !font) return null;
  const tones: Partial<Record<ChartTone, string>> = {};
  for (const [tone, colour] of found) {
    if (!colour) return null;
    tones[tone] = colour;
  }
  const { brand, success, info, warning, danger, neutral } = tones;
  if (!brand || !success || !info || !warning || !danger || !neutral) return null;
  return { text, grid, surface, font, tones: { brand, success, info, warning, danger, neutral } };
}
