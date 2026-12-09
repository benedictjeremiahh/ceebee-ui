import { describe, expect, it } from 'vitest';
import { resolveTones } from './chart-tones.js';

describe('resolveTones', () => {
  it('gives each unstated series the next preferred tone', () => {
    expect(resolveTones([undefined, undefined, undefined], [['brand', 'success', 'info'], ['brand', 'success', 'info'], ['brand', 'success', 'info']]))
      .toEqual(['brand', 'success', 'info']);
  });

  it('keeps a stated tone and does not give it to another series', () => {
    expect(resolveTones([undefined, 'brand'], [['brand', 'success'], ['brand']])).toEqual(['success', 'brand']);
  });

  it('falls back to any unused tone when the preferred ones are taken', () => {
    expect(resolveTones(['warning', undefined], [[], ['warning']])).toEqual(['warning', 'brand']);
  });

  it('repeats tones only once all six are used', () => {
    const tones = resolveTones(Array.from({ length: 7 }, () => undefined), []);
    expect(new Set(tones.slice(0, 6)).size).toBe(6);
    expect(tones).toHaveLength(7);
  });
});
