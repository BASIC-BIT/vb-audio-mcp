import { describe, expect, test, vi } from 'vitest';
import { toolHandler } from '../fixtures/toolHandler.js';
import type { PresetPatchState } from '../../src/core/commands.js';
import type { VbMatrixClient } from '../../src/core/client.js';
import { registerPresetPatchTools, writePresetPatch } from '../../src/tools/presetPatches.js';
import { PresetPatchOperationSchema } from '../../src/tools/schemas.js';
import { matrixConfig } from '../fixtures/matrix.js';

const config = matrixConfig();

const before: PresetPatchState = {
  name: 'Cue A',
  comment: 'before',
  apply: '0 / 2',
  mute: '0 / 2',
  phase: '0 / 2',
  gain: '0.0',
  zone: '1',
  point: '2',
};

describe('preset patch tools', () => {
  test('schema requires operation-specific values', () => {
    const parsed = PresetPatchOperationSchema.parse({ index: 1, operation: 'gain', gainDb: -3 });
    expect(parsed).toMatchObject({ index: 1, operation: 'gain', gainDb: -3, dryRun: true });
    expect(() => PresetPatchOperationSchema.parse({ index: 0, operation: 'apply' })).toThrow();
    expect(() => PresetPatchOperationSchema.parse({ index: 1, operation: 'load' })).toThrow();
    expect(() => PresetPatchOperationSchema.parse({ index: 1, operation: 'gain', gainDb: -101 })).toThrow();
  });

  test('dry-runs grouped preset patch commands without sending writes', async () => {
    const presetPatch = toolHandler(registerPresetPatchTools, 'vbmatrix_preset_patch');

    const result = await presetPatch({ index: 1, operation: 'apply' });

    expect(result.structuredContent).toMatchObject({
      ok: true,
      dryRun: true,
      index: 1,
      operation: 'apply',
      destructive: true,
      command: 'PresetPatch[1].Apply;',
    });
  });

  test('returns partial-success state when the post-write query fails', async () => {
    const queryPresetPatchState = vi
      .fn<() => Promise<PresetPatchState>>()
      .mockResolvedValueOnce(before)
      .mockRejectedValueOnce(new Error('No response for query: PresetPatch[1].Name=?;'));
    const send = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const client = { config, queryPresetPatchState, send } as unknown as VbMatrixClient;

    await expect(writePresetPatch(1, 'apply', 'PresetPatch[1].Apply;', client)).resolves.toMatchObject({
      ok: false,
      partial: true,
      commandSent: true,
      index: 1,
      operation: 'apply',
      command: 'PresetPatch[1].Apply;',
      before,
      afterError: 'No response for query: PresetPatch[1].Name=?;',
    });
    expect(send).toHaveBeenCalledWith('PresetPatch[1].Apply;');
  });
});
