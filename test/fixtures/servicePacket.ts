export function buildServicePacket(
  module: { VBAN_HEADER_SIZE: number; VBAN_SERVICE_PROTOCOL: number },
  streamName: string,
  payload: string
): Buffer {
  const header = Buffer.alloc(module.VBAN_HEADER_SIZE);
  Buffer.from('VBAN', 'ascii').copy(header, 0);
  header[4] = module.VBAN_SERVICE_PROTOCOL;
  header[5] = 0x80;
  header[6] = 0x02;
  Buffer.from(streamName, 'utf8').copy(header, 8);
  header.writeUInt32LE(1, 24);
  return Buffer.concat([header, Buffer.from(payload, 'utf8')]);
}
