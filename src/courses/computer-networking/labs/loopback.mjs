import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createConnection, createServer } from 'node:net';

const host = '127.0.0.1';
const reading = '{"station":"Northbank","waterLevelM":1.42}\n';

// One newline-delimited request per connection. Bound the input and wait.
const server = createServer(socket => {
  socket.setEncoding('utf8');
  socket.setTimeout(2000, () => socket.destroy());
  socket.on('error', () => socket.destroy());

  let buffer = '';
  socket.on('data', chunk => {
    buffer += chunk;
    if (buffer.length > 256) {
      socket.destroy();
      return;
    }

    const newline = buffer.indexOf('\n');
    if (newline < 0) return;
    socket.end(buffer === reading ? 'accepted\n' : 'invalid\n');
  });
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
