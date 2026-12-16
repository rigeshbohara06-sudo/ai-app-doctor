import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { translations } from '../src/i18n/translations.ts';

function collectStringLeafPaths(obj: unknown, prefix = ''): string[] {
  if (typeof obj === 'string') {
    assert.ok(obj.trim().length > 0, `Empty translation string at ${prefix}`);
    return [prefix];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) =>
      collectStringLeafPaths(item, `${prefix}[${idx}]`)
    );
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([key, val]) =>
      collectStringLeafPaths(val, prefix ? `${prefix}.${key}` : key)
    );
  }
  return [];
}

describe('Bilingual Translation Parity (EN / NE)', () => {
  it('has identical translation structure and non-empty strings in English and Nepali', () => {
    const enPaths = collectStringLeafPaths(translations.en).sort();
    const nePaths = collectStringLeafPaths(translations.ne).sort();
    assert.deepEqual(nePaths, enPaths);
  });

  it('defines all 10 rollout stages in both languages', () => {
    for (let stage = 1; stage <= 10; stage += 1) {
      assert.ok(translations.en.roadmap.stages[stage]);
      assert.ok(translations.ne.roadmap.stages[stage]);
    }
  });
});
