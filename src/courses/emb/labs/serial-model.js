// Edge times are in microseconds. Each line starts with its idle logic level.
const bits = (word, length) => Array.from({ length }, (_, i) => (word >> (length - i - 1)) & 1);

function traceLine(name, idle) {
  const edges = [[0, idle]];
  return {
    name, edges,
    set(time, level) {
      if (level !== edges.at(-1)[1]) edges.push([time, level]);
    },
  };
}

function uartFrame(byte, baud) {
  const tx = traceLine('TX', 1);
  const rx = traceLine('RX', 1);
  const bitTime = 1e6 / baud;
  const data = bits(byte, 8).reverse();
  const frameBits = [0, ...data, 1];
  const samples = frameBits.map((value, index) => {
    tx.set((index + 1) * bitTime, value);
    const field = index === 0 ? 'START' : index === 9 ? 'STOP' : 'D' + (index - 1);
    return { time: (index + 1.5) * bitTime, line: 'TX', field, value };
  });
  return { lines: [tx, rx], samples, end: 12 * bitTime, frameTime: 10 * bitTime, data };
}

function spiFrame(byte, cpol, cpha) {
  const cs = traceLine('CS', 1);
  const clock = traceLine('SCLK', cpol);
  const mosi = traceLine('MOSI', 0);
  const data = bits(byte, 8);
  cs.set(0.5, 0);
  const samples = data.map((value, index) => {
    // 1 MHz: leading and trailing clock edges are half a microsecond apart.
    const leading = index + 1.5;
    const trailing = leading + 0.5;
    mosi.set(cpha ? leading : leading - 0.5, value);
    clock.set(leading, 1 - cpol);
    clock.set(trailing, cpol);
    return { time: cpha ? trailing : leading, line: 'MOSI', field: 'D' + (7 - index), value };
  });
  cs.set(9.5, 1);
  return { lines: [cs, clock, mosi], samples, end: 10, frameTime: 9, data };
}

function i2cFrame(byte, address, acknowledge) {
  const scl = traceLine('SCL', 1);
  const sda = traceLine('SDA', 1);
  const addressBits = [...bits(address, 7), 0];
  const data = acknowledge === 'address-nack' ? [] : bits(byte, 8);
  const frameBits = [...addressBits, Number(acknowledge === 'address-nack')];
  if (data.length) frameBits.push(...data, Number(acknowledge === 'data-nack'));
  sda.set(5, 0); // START while SCL is high.
  const samples = frameBits.map((value, index) => {
    const low = 10 + 10 * index;
    scl.set(low, 0);
    sda.set(low + 2, value);
    scl.set(low + 5, 1);
    let field;
    if (index < 7) field = 'A' + (6 - index);
    else if (index === 7) field = 'W';
    else if (index === 8 || index === 17) field = value ? 'NACK' : 'ACK';
    else field = 'D' + (16 - index);
    return { time: low + 7.5, line: 'SDA', field, value };
  });
  const stopLow = 10 + frameBits.length * 10;
  scl.set(stopLow, 0);
  sda.set(stopLow + 2, 0);
  scl.set(stopLow + 5, 1);
  // Standard-mode STOP setup is at least 4 µs after SCL rises.
  const stop = stopLow + 9;
  sda.set(stop, 1); // STOP after the acknowledgment bit, with SCL high.
  return { lines: [scl, sda], samples, start: 5, stop, end: stop + 8, frameTime: stop - 5, data };
}

export function serialFrame({
  protocol = 'UART', byte = 0xA5, baud = 115200, cpol = 0, cpha = 0,
  address = 0x48, acknowledge = 'ack',
} = {}) {
  if (protocol === 'UART') return uartFrame(byte, baud);
  if (protocol === 'SPI') return spiFrame(byte, cpol, cpha);
  return i2cFrame(byte, address, acknowledge);
}
