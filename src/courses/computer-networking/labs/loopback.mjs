import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createConnection, createServer } from 'node:net';

const host = '127.0.0.1';
const reading = '{"station":"Northbank","waterLevelM":1.42}\n';

// This fixture handles the first newline-delimited record and ignores bytes after it.
// Bound the first record in bytes and limit idle time.
const server = createServer(socket => {
  socket.setEncoding('utf8');
  socket.setTimeout(2000, () => socket.destroy());
  socket.on('error', () => socket.destroy());

  let buffer = '';
  function receive(chunk) {
    buffer += chunk;
    const newline = buffer.indexOf('\n');
    const record = newline < 0 ? buffer : buffer.slice(0, newline + 1);
    if (Buffer.byteLength(record) > 256) {
      socket.destroy();
      return;
    }
    if (newline < 0) return;
    socket.off('data', receive);
    socket.end(record === reading ? 'accepted\n' : 'invalid\n');
  }
  socket.on('data', receive);
});

const listening = once(server, 'listening');
server.listen(0, host);
await listening;
try {
  const client = createConnection({ host, port: server.address().port });
  client.setEncoding('utf8');
  client.setTimeout(2000, () => client.destroy(new Error('Receipt timed out')));
  try {
    await once(client, 'connect');
    // Two writes demonstrate why the receiver must look for a delimiter.
    client.write(reading.slice(0, 15));
    client.write(reading.slice(15));
    let receipt = '';
    for await (const chunk of client) receipt += chunk;
    assert.equal(receipt, 'accepted\n');
    process.stdout.write(receipt);
  } finally {
    client.destroy();
  }
} finally {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
