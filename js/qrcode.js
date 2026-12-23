/**
 * LUREVIA — Offline ISO/IEC 18004 QR Code Generator (Byte Mode, Versions 1–10)
 * Pure JavaScript, zero external dependencies, works offline on file:// and https://.
 * Exposed globally as window.LureviaQR.create(text, ecLevel) -> { size, modules }
 */
(function (global) {
  "use strict";

  // Galois Field GF(256) tables with primitive polynomial 0x11D
  const EXP_TABLE = new Array(256);
  const LOG_TABLE = new Array(256);
  for (let i = 0; i < 8; i++) {
    EXP_TABLE[i] = 1 << i;
  }
  for (let i = 8; i < 256; i++) {
    EXP_TABLE[i] =
      EXP_TABLE[i - 4] ^
      EXP_TABLE[i - 5] ^
      EXP_TABLE[i - 6] ^
      EXP_TABLE[i - 8];
  }
  for (let i = 0; i < 255; i++) {
    LOG_TABLE[EXP_TABLE[i]] = i;
  }

  function glog(n) {
    if (n < 1) throw new Error("glog(" + n + ")");
    return LOG_TABLE[n];
  }

  function gexp(n) {
    while (n < 0) n += 255;
    while (n >= 256) n -= 255;
    return EXP_TABLE[n];
  }

  function Polynomial(num, shift) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Array(num.length - offset + (shift || 0));
    for (let i = 0; i < num.length - offset; i++) {
      this.num[i] = num[i + offset];
    }
    for (let i = num.length - offset; i < this.num.length; i++) {
      this.num[i] = 0;
    }
  }

  Polynomial.prototype.get = function (index) {
    return this.num[index];
  };

  Polynomial.prototype.getLength = function () {
    return this.num.length;
  };

  Polynomial.prototype.multiply = function (e) {
    const num = new Array(this.getLength() + e.getLength() - 1).fill(0);
    for (let i = 0; i < this.getLength(); i++) {
      for (let j = 0; j < e.getLength(); j++) {
        num[i + j] ^= gexp(glog(this.get(i)) + glog(e.get(j)));
      }
    }
    return new Polynomial(num, 0);
  };

  Polynomial.prototype.mod = function (e) {
    if (this.getLength() - e.getLength() < 0) return this;
    const ratio = glog(this.get(0)) - glog(e.get(0));
    const num = this.num.slice();
    for (let i = 0; i < e.getLength(); i++) {
      num[i] ^= gexp(glog(e.get(i)) + ratio);
    }
    return new Polynomial(num, 0).mod(e);
  };

  function getErrorCorrectPolynomial(ecLength) {
    let a = new Polynomial([1], 0);
    for (let i = 0; i < ecLength; i++) {
      a = a.multiply(new Polynomial([1, gexp(i)], 0));
    }
    return a;
  }

  // Error Correction Level codes (format indicator bits): L=1, M=0, Q=3, H=2
  const EC_LEVEL_MAP = { L: 1, M: 0, Q: 3, H: 2 };

  // RS Block table for Versions 1..10 (L, M, Q, H) — [count, totalCodewords, dataCodewords, ...]
  const RS_BLOCK_TABLE = [
    // V1
    [1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9],
    // V2
    [1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16],
    // V3
    [1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13],
    // V4
    [1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9],
    // V5
    [1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12],
    // V6
    [2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15],
    // V7
    [2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14],
    // V8
    [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15],
    // V9
    [2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13],
    // V10
    [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16]
  ];

  // Alignment pattern coordinates for Versions 1..10
  const PATTERN_POSITION_TABLE = [
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
  ];

  const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | 1;
  const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | 1;
  const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

  function getBCHDigit(data) {
    let digit = 0;
    while (data !== 0) {
      digit++;
      data >>>= 1;
    }
    return digit;
  }

  function getBCHTypeInfo(data) {
    let d = data << 10;
    while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
      d ^= G15 << (getBCHDigit(d) - getBCHDigit(G15));
    }
    return ((data << 10) | d) ^ G15_MASK;
  }

  function getBCHTypeNumber(data) {
    let d = data << 12;
    while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
      d ^= G18 << (getBCHDigit(d) - getBCHDigit(G18));
    }
    return (data << 12) | d;
  }

  function getRSBlocks(version, ecLevelName) {
    const ecOffset = { L: 0, M: 1, Q: 2, H: 3 }[ecLevelName];
    const list = RS_BLOCK_TABLE[(version - 1) * 4 + ecOffset];
    const blocks = [];
    for (let i = 0; i < list.length; i += 3) {
      const count = list[i];
      const totalCount = list[i + 1];
      const dataCount = list[i + 2];
      for (let j = 0; j < count; j++) {
        blocks.push({ totalCount, dataCount });
      }
    }
    return blocks;
  }

  function BitBuffer() {
    this.buffer = [];
    this.length = 0;
  }

  BitBuffer.prototype.put = function (num, length) {
    for (let i = 0; i < length; i++) {
      this.putBit(((num >>> (length - i - 1)) & 1) === 1);
    }
  };

  BitBuffer.prototype.putBit = function (bit) {
    const bufIndex = Math.floor(this.length / 8);
    if (this.buffer.length <= bufIndex) {
      this.buffer.push(0);
    }
    if (bit) {
      this.buffer[bufIndex] |= 0x80 >>> (this.length % 8);
    }
    this.length++;
  };

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    const encoded = unescape(encodeURIComponent(str));
    for (let i = 0; i < encoded.length; i++) {
      bytes.push(encoded.charCodeAt(i));
    }
    return bytes;
  }

  function getMaskBit(maskPattern, i, j) {
    switch (maskPattern) {
      case 0: return (i + j) % 2 === 0;
      case 1: return i % 2 === 0;
      case 2: return j % 3 === 0;
      case 3: return (i + j) % 3 === 0;
      case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
      case 5: return ((i * j) % 2) + ((i * j) % 3) === 0;
      case 6: return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0;
      case 7: return (((i * j) % 3) + ((i + j) % 2)) % 2 === 0;
      default: throw new Error("Invalid mask pattern: " + maskPattern);
    }
  }

  function createData(version, ecLevelName, bytes) {
    const rsBlocks = getRSBlocks(version, ecLevelName);
    const buffer = new BitBuffer();

    // Byte mode indicator (0100)
    buffer.put(4, 4);
    // Character count indicator: 8 bits for V1..9, 16 bits for V10+
    buffer.put(bytes.length, version < 10 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) {
      buffer.put(bytes[i], 8);
    }

    let totalDataCount = 0;
    for (let i = 0; i < rsBlocks.length; i++) {
      totalDataCount += rsBlocks[i].dataCount;
    }

    if (buffer.length > totalDataCount * 8) {
      return null;
    }

    // Terminator bits (up to 4 zero bits)
    if (buffer.length + 4 <= totalDataCount * 8) {
      buffer.put(0, 4);
    }
    while (buffer.length % 8 !== 0) {
      buffer.putBit(false);
    }
    // Pad codewords 0xEC, 0x11
    while (buffer.buffer.length < totalDataCount) {
      buffer.put(0xec, 8);
      if (buffer.buffer.length >= totalDataCount) break;
      buffer.put(0x11, 8);
    }

    let offset = 0;
    let maxDcCount = 0;
    let maxEcCount = 0;
    const dcdata = new Array(rsBlocks.length);
    const ecdata = new Array(rsBlocks.length);

    for (let r = 0; r < rsBlocks.length; r++) {
      const dcCount = rsBlocks[r].dataCount;
      const ecCount = rsBlocks[r].totalCount - dcCount;
      maxDcCount = Math.max(maxDcCount, dcCount);
      maxEcCount = Math.max(maxEcCount, ecCount);

      dcdata[r] = new Array(dcCount);
      for (let i = 0; i < dcCount; i++) {
        dcdata[r][i] = 0xff & buffer.buffer[i + offset];
      }
      offset += dcCount;

      const rsPoly = getErrorCorrectPolynomial(ecCount);
      const rawPoly = new Polynomial(dcdata[r], rsPoly.getLength() - 1);
      const modPoly = rawPoly.mod(rsPoly);

      ecdata[r] = new Array(rsPoly.getLength() - 1);
      for (let i = 0; i < ecdata[r].length; i++) {
        const modIndex = i + modPoly.getLength() - ecdata[r].length;
        ecdata[r][i] = modIndex >= 0 ? modPoly.get(modIndex) : 0;
      }
    }

    const data = [];
    for (let i = 0; i < maxDcCount; i++) {
      for (let r = 0; r < rsBlocks.length; r++) {
        if (i < dcdata[r].length) data.push(dcdata[r][i]);
      }
    }
    for (let i = 0; i < maxEcCount; i++) {
      for (let r = 0; r < rsBlocks.length; r++) {
        if (i < ecdata[r].length) data.push(ecdata[r][i]);
      }
    }

    return data;
  }

  function buildMatrix(version, ecLevelName, data, maskPattern, test) {
    const moduleCount = version * 4 + 17;
    const modules = Array.from({ length: moduleCount }, () => new Array(moduleCount).fill(null));

    function setupPositionProbePattern(row, col) {
      for (let r = -1; r <= 7; r++) {
        if (row + r <= -1 || moduleCount <= row + r) continue;
        for (let c = -1; c <= 7; c++) {
          if (col + c <= -1 || moduleCount <= col + c) continue;
          const isDark =
            (0 <= r && r <= 6 && (c === 0 || c === 6)) ||
            (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
            (2 <= r && r <= 4 && 2 <= c && c <= 4);
          modules[row + r][col + c] = isDark;
        }
      }
    }

    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(moduleCount - 7, 0);
    setupPositionProbePattern(0, moduleCount - 7);

    // Alignment patterns
    const pos = PATTERN_POSITION_TABLE[version - 1];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const row = pos[i];
        const col = pos[j];
        if (modules[row][col] !== null) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            modules[row + r][col + c] =
              r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0);
          }
        }
      }
    }

    // Timing patterns
    for (let r = 8; r < moduleCount - 8; r++) {
      if (modules[r][6] === null) modules[r][6] = r % 2 === 0;
    }
    for (let c = 8; c < moduleCount - 8; c++) {
      if (modules[6][c] === null) modules[6][c] = c % 2 === 0;
    }

    // Format info
    const ecBits = EC_LEVEL_MAP[ecLevelName];
    const formatBits = getBCHTypeInfo((ecBits << 3) | maskPattern);
    for (let i = 0; i < 15; i++) {
      const mod = !test && ((formatBits >> i) & 1) === 1;
      if (i < 6) modules[i][8] = mod;
      else if (i < 8) modules[i + 1][8] = mod;
      else modules[moduleCount - 15 + i][8] = mod;

      if (i < 8) modules[8][moduleCount - i - 1] = mod;
      else if (i < 9) modules[8][15 - i - 1 + 1] = mod;
      else modules[8][15 - i - 1] = mod;
    }
    // Fixed dark module
    modules[moduleCount - 8][8] = !test;

    // Version info for V7+
    if (version >= 7) {
      const verBits = getBCHTypeNumber(version);
      for (let i = 0; i < 18; i++) {
        const mod = !test && ((verBits >> i) & 1) === 1;
        modules[Math.floor(i / 3)][(i % 3) + moduleCount - 8 - 3] = mod;
        modules[(i % 3) + moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    }

    // Map data bits in zigzag order
    let inc = -1;
    let row = moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;

    for (let col = moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (let c = 0; c < 2; c++) {
          if (modules[row][col - c] === null) {
            let dark = false;
            if (byteIndex < data.length) {
              dark = ((data[byteIndex] >>> bitIndex) & 1) === 1;
            }
            if (getMaskBit(maskPattern, row, col - c)) {
              dark = !dark;
            }
            modules[row][col - c] = dark;
            bitIndex--;
            if (bitIndex === -1) {
              byteIndex++;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }

    return modules;
  }

  function evaluatePenalty(modules) {
    const n = modules.length;
    let lostPoint = 0;

    // Rule 1: adjacent modules in same row/col
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        let sameCount = 0;
        const dark = modules[row][col];
        for (let r = -1; r <= 1; r++) {
          if (row + r < 0 || n <= row + r) continue;
          for (let c = -1; c <= 1; c++) {
            if (col + c < 0 || n <= col + c || (r === 0 && c === 0)) continue;
            if (dark === modules[row + r][col + c]) sameCount++;
          }
        }
        if (sameCount > 5) lostPoint += 3 + sameCount - 5;
      }
    }

    // Rule 2: 2x2 blocks
    for (let row = 0; row < n - 1; row++) {
      for (let col = 0; col < n - 1; col++) {
        let count = 0;
        if (modules[row][col]) count++;
        if (modules[row + 1][col]) count++;
        if (modules[row][col + 1]) count++;
        if (modules[row + 1][col + 1]) count++;
        if (count === 0 || count === 4) lostPoint += 3;
      }
    }

    // Rule 3: finder-like patterns
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n - 6; col++) {
        if (
          modules[row][col] &&
          !modules[row][col + 1] &&
          modules[row][col + 2] &&
          modules[row][col + 3] &&
          modules[row][col + 4] &&
          !modules[row][col + 5] &&
          modules[row][col + 6]
        ) {
          lostPoint += 40;
        }
      }
    }
    for (let col = 0; col < n; col++) {
      for (let row = 0; row < n - 6; row++) {
        if (
          modules[row][col] &&
          !modules[row + 1][col] &&
          modules[row + 2][col] &&
          modules[row + 3][col] &&
          modules[row + 4][col] &&
          !modules[row + 5][col] &&
          modules[row + 6][col]
        ) {
          lostPoint += 40;
        }
      }
    }

    // Rule 4: dark ratio balance
    let darkCount = 0;
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (modules[row][col]) darkCount++;
      }
    }
    const ratio = Math.abs((100 * darkCount) / (n * n) - 50) / 5;
    lostPoint += ratio * 10;

    return lostPoint;
  }

  function create(text, ecLevelName) {
    const level = EC_LEVEL_MAP[ecLevelName] !== undefined ? ecLevelName : "M";
    const bytes = toUtf8Bytes(String(text || ""));
    let chosenVersion = null;
    let data = null;

    for (let v = 1; v <= 10; v++) {
      const candidate = createData(v, level, bytes);
      if (candidate !== null) {
        chosenVersion = v;
        data = candidate;
        break;
      }
    }

    if (!chosenVersion || !data) {
      throw new Error("Karekod metni çok uzun.");
    }

    let bestMask = 0;
    let minLostPoint = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const testMatrix = buildMatrix(chosenVersion, level, data, mask, true);
      const lost = evaluatePenalty(testMatrix);
      if (lost < minLostPoint) {
        minLostPoint = lost;
        bestMask = mask;
      }
    }

    const finalModules = buildMatrix(chosenVersion, level, data, bestMask, false);
    return {
      version: chosenVersion,
      size: finalModules.length,
      modules: finalModules
    };
  }

  global.LureviaQR = { create };
})(window);
