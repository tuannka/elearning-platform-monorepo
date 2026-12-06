import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { borderRadius, colors, designTokens, spacing, tailwindPreset, typography } from './index';

describe('@elearning/design-tokens', () => {
  it('exposes complete brand and semantic color tokens', () => {
    assert.ok(colors.primary.DEFAULT);
    assert.ok(colors.secondary.DEFAULT);
    assert.ok(colors.surface.DEFAULT);
    assert.ok(colors.border.DEFAULT);
    assert.ok(colors.success.DEFAULT);
    assert.ok(colors.warning.DEFAULT);
    assert.ok(colors.danger.DEFAULT);
  });

  it('exposes typography, spacing, and borderRadius scales', () => {
    assert.ok(typography.fontFamily.sans.length > 0);
    assert.equal(spacing.md, '16px');
    assert.equal(borderRadius.md, '10px');
    assert.equal(designTokens.colors.primary.DEFAULT, colors.primary.DEFAULT);
  });

  it('builds a valid Tailwind preset synced with tokens', () => {
    assert.equal(tailwindPreset.theme.extend.colors.primary.DEFAULT, colors.primary.DEFAULT);
    assert.equal(tailwindPreset.theme.extend.colors.danger.DEFAULT, colors.danger.DEFAULT);
    assert.equal(tailwindPreset.theme.extend.spacing.lg, spacing.lg);
    assert.equal(tailwindPreset.theme.extend.borderRadius.lg, borderRadius.lg);
  });
});
