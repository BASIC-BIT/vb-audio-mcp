import { describe, expect, test } from 'vitest';
import { registerPointTools } from '../../src/tools/points.js';
import { toolHandler } from '../fixtures/toolHandler.js';

describe('point range tool', () => {
  const apply = toolHandler(registerPointTools, 'vbmatrix_apply_point_range');
  const target = {
    inputSuid: 'VASIO8',
    inputChannels: { start: 1, end: 2 },
    outputSuid: 'ASIO128',
    outputChannels: { start: 125, end: 126 },
  };

  test.each([
    { operation: 'gain', args: { gainDb: 0 }, suffix: 'dBGain=0;' },
    { operation: 'mute', args: { muted: false }, suffix: 'Mute=0;' },
    { operation: 'phase', args: { phaseReversed: false }, suffix: 'Phase=0;' },
    { operation: 'remove', args: {}, suffix: 'Remove;' },
  ])('previews $operation without applying it', async ({ operation, args, suffix }) => {
    const result = await apply({ ...target, operation, ...args });
    expect(result.structuredContent).toMatchObject({
      ok: true,
      dryRun: true,
      command: 'Point(VASIO8.IN[1..2],ASIO128.OUT[125..126]).' + suffix,
      stateQuery: { supported: false },
    });
  });

  test.each([
    ['gain', 'gainDb'],
    ['mute', 'muted'],
    ['phase', 'phaseReversed'],
  ])('rejects %s without its required value', async (operation, key) => {
    const result = await apply({ ...target, operation });
    expect(result.isError).toBe(true);
    expect(result.structuredContent?.error).toBe(key + ' is required when operation is ' + operation);
  });

  test('rejects execution without explicit confirmation', async () => {
    const result = await apply({ ...target, operation: 'remove', dryRun: false });
    expect(result.structuredContent?.error).toBe('confirmApply=true is required when dryRun is false');
  });
});
