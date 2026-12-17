import type { VbMatrixConfig } from '../../src/config/index.js';
import type { PointTarget, ZoneTarget } from '../../src/core/commands.js';

export function matrixConfig(): VbMatrixConfig {
  return {
    host: '127.0.0.1',
    port: 6980,
    streamName: 'Command1',
    timeoutMs: 2000,
    logLevel: 'error',
    writes: {
      allow: true,
      allowAllSuids: true,
      allowedSuids: [],
      allowDestructive: true,
    },
    rawCommands: { disabled: false },
  };
}

export function matrixPoint(inputChannel: number, outputChannel: number): PointTarget {
  return { inputSuid: 'VASIO8', inputChannel, outputSuid: 'ASIO128', outputChannel };
}

export function matrixZone(firstOutput: number, lastOutput: number): ZoneTarget {
  return {
    startInputSuid: 'VASIO8',
    startInputChannel: 1,
    startOutputSuid: 'ASIO128',
    startOutputChannel: firstOutput,
    endInputSuid: 'VASIO8',
    endInputChannel: 2,
    endOutputSuid: 'ASIO128',
    endOutputChannel: lastOutput,
  };
}
