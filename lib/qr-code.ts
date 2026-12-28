const ECC_CODEWORDS_PER_BLOCK_M = [
  0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26,
  30, 22, 22, 24, 24, 28, 28, 26, 26, 26,
]

const NUM_EC_BLOCKS_M = [
  0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5,
  5, 8, 9, 9, 10, 10, 11, 13, 14, 16,
]

const MAX_VERSION = 20

const EXP_TABLE = new Uint8Array(512)
const LOG_TABLE = new Uint8Array(256)

for (let i = 0, x = 1; i < 255; i++) {
  EXP_TABLE[i] = x
  LOG_TABLE[x] = i
  x <<= 1
  if (x & 0x100) x ^= 0x11d
}
for (let i = 255; i < 512; i++) EXP_TABLE[i] = EXP_TABLE[i - 255]

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return EXP_TABLE[LOG_TABLE[a] + LOG_TABLE[b]]
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0)
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], EXP_TABLE[i])
    }
    poly = next
  }
  return poly
}

function rsRemainder(data: number[], degree: number): number[] {
  const gen = rsGeneratorPoly(degree)
  const work = new Array<number>(data.length + degree).fill(0)
  for (let i = 0; i < data.length; i++) work[i] = data[i]
  for (let i = 0; i < data.length; i++) {
    const coef = work[i]
    if (coef !== 0) {
      for (let j = 1; j <= degree; j++) work[i + j] ^= gfMul(gen[j], coef)
    }
  }
  return work.slice(data.length)
}

function getNumRawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const numAlign = Math.floor(version / 7) + 2
    result -= (25 * numAlign - 10) * numAlign - 55
    if (version >= 7) result -= 36
  }
  return result
}

function getNumDataCodewords(version: number): number {
  return (
    Math.floor(getNumRawDataModules(version) / 8) -
    ECC_CODEWORDS_PER_BLOCK_M[version] * NUM_EC_BLOCKS_M[version]
  )
}

const ALIGNMENT_POSITIONS: number[][] = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
  [6, 30, 54],
  [6, 32, 58],
  [6, 34, 62],
  [6, 26, 46, 66],
  [6, 26, 48, 70],
  [6, 26, 50, 74],
  [6, 30, 54, 78],
  [6, 30, 56, 82],
  [6, 30, 58, 86],
  [6, 34, 62, 90],
]

function getAlignmentPositions(version: number): number[] {
  return ALIGNMENT_POSITIONS[version - 1] ?? []
}

function getBit(x: number, i: number): boolean {
  return ((x >>> i) & 1) !== 0
}

function maskBit(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0
    case 1:
      return y % 2 === 0
    case 2:
      return x % 3 === 0
    case 3:
      return (x + y) % 3 === 0
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  }
}

function computePenalty(modules: boolean[][]): number {
  const size = modules.length
  let penalty = 0

  for (let y = 0; y < size; y++) {
    let runColor = false
    let runLen = 0
    for (let x = 0; x < size; x++) {
      const c = modules[y][x]
      if (x === 0 || c !== runColor) {
        runColor = c
        runLen = 1
      } else {
        runLen++
        if (runLen === 5) penalty += 3
        else if (runLen > 5) penalty += 1
      }
    }
  }

  for (let x = 0; x < size; x++) {
    let runColor = false
    let runLen = 0
    for (let y = 0; y < size; y++) {
      const c = modules[y][x]
      if (y === 0 || c !== runColor) {
        runColor = c
        runLen = 1
      } else {
        runLen++
        if (runLen === 5) penalty += 3
        else if (runLen > 5) penalty += 1
      }
    }
  }

  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x]
      if (
        c === modules[y][x + 1] &&
        c === modules[y + 1][x] &&
        c === modules[y + 1][x + 1]
      ) {
        penalty += 3
      }
    }
  }

  const patA = [true, false, true, true, true, false, true, false, false, false, false]
  const patB = [false, false, false, false, true, false, true, true, true, false, true]
  for (let y = 0; y < size; y++) {
    for (let x = 0; x <= size - 11; x++) {
      let a = true
      let b = true
      for (let k = 0; k < 11; k++) {
        const v = modules[y][x + k]
        if (v !== patA[k]) a = false
        if (v !== patB[k]) b = false
      }
      if (a || b) penalty += 40
    }
  }

  for (let x = 0; x < size; x++) {
    for (let y = 0; y <= size - 11; y++) {
      let a = true
      let b = true
      for (let k = 0; k < 11; k++) {
        const v = modules[y + k][x]
        if (v !== patA[k]) a = false
        if (v !== patB[k]) b = false
      }
      if (a || b) penalty += 40
    }
  }

  let dark = 0
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) dark++
    }
  }
  penalty += Math.floor(Math.abs((dark * 100) / (size * size) - 50) / 5) * 10
  return penalty
}

function addInterleavedCodewords(dataCodewords: number[], version: number): number[] {
  const numBlocks = NUM_EC_BLOCKS_M[version]
  const blockEccLen = ECC_CODEWORDS_PER_BLOCK_M[version]
  const rawCodewords = Math.floor(getNumRawDataModules(version) / 8)
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks)
  const shortBlockDataLen =
    Math.floor(rawCodewords / numBlocks) - blockEccLen

  const blocks: { data: number[]; ecc: number[] }[] = []
  let k = 0
  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortBlockDataLen + (i < numShortBlocks ? 0 : 1)
    const dat = dataCodewords.slice(k, k + datLen)
    k += datLen
    blocks.push({ data: dat, ecc: rsRemainder(dat, blockEccLen) })
  }

  const result: number[] = []
  for (let i = 0; i <= shortBlockDataLen; i++) {
    for (let b = 0; b < numBlocks; b++) {
      if (i < blocks[b].data.length) result.push(blocks[b].data[i])
    }
  }
  for (let i = 0; i < blockEccLen; i++) {
    for (let b = 0; b < numBlocks; b++) {
      result.push(blocks[b].ecc[i])
    }
  }
  return result
}

export function buildQrMatrix(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text))

  let version = 0
  for (let v = 1; v <= MAX_VERSION; v++) {
    const ccBits = v <= 9 ? 8 : 16
    const needed = 4 + ccBits + bytes.length * 8
    if (needed <= getNumDataCodewords(v) * 8 && bytes.length < 2 ** ccBits) {
      version = v
      break
    }
  }
  if (version === 0) throw new Error("QR content too long")

  const ccBits = version <= 9 ? 8 : 16
  const capacityBits = getNumDataCodewords(version) * 8
  const bits: number[] = []
  const appendBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1)
  }

  appendBits(4, 4)
  appendBits(bytes.length, ccBits)
  for (const b of bytes) appendBits(b, 8)

  const terminator = Math.min(4, capacityBits - bits.length)
  appendBits(0, terminator)
  while (bits.length % 8 !== 0) bits.push(0)

  const dataCodewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j]
    dataCodewords.push(byte)
  }
  const padBytes = [0xec, 0x11]
  for (let pad = 0; dataCodewords.length < capacityBits / 8; pad++) {
    dataCodewords.push(padBytes[pad % 2])
  }

  const allCodewords = addInterleavedCodewords(dataCodewords, version)
  const size = version * 4 + 17
  const modules: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false),
  )
  const isFunction: boolean[][] = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false),
  )

  const setFunction = (x: number, y: number, dark: boolean) => {
    if (x < 0 || x >= size || y < 0 || y >= size) return
    modules[y][x] = dark
    isFunction[y][x] = true
  }

  const drawFinder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        setFunction(cx + dx, cy + dy, dist !== 2 && dist !== 4)
      }
    }
  }

  drawFinder(3, 3)
  drawFinder(size - 4, 3)
  drawFinder(3, size - 4)

  const alignPos = getAlignmentPositions(version)
  for (const ax of alignPos) {
    for (const ay of alignPos) {
      if (isFunction[ay][ax]) continue
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy))
          setFunction(ax + dx, ay + dy, dist !== 1)
        }
      }
    }
  }

  for (let i = 0; i < size; i++) {
    if (!isFunction[6][i]) setFunction(i, 6, i % 2 === 0)
    if (!isFunction[i][6]) setFunction(6, i, i % 2 === 0)
  }

  const drawFormatBits = (mask: number) => {
    const data = (0 << 3) | mask
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bitsVal = ((data << 10) | rem) ^ 0x5412

    for (let i = 0; i <= 5; i++) setFunction(8, i, getBit(bitsVal, i))
    setFunction(8, 7, getBit(bitsVal, 6))
    setFunction(8, 8, getBit(bitsVal, 7))
    setFunction(7, 8, getBit(bitsVal, 8))
    for (let i = 9; i < 15; i++) setFunction(14 - i, 8, getBit(bitsVal, i))

    for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, getBit(bitsVal, i))
    for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, getBit(bitsVal, i))
    setFunction(8, size - 8, true)
  }

  drawFormatBits(0)

  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bitsVal = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const bit = getBit(bitsVal, i)
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFunction(a, b, bit)
      setFunction(b, a, bit)
    }
  }

  let bitIndex = 0
  const totalBits = allCodewords.length * 8
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vert : vert
        if (!isFunction[y][x] && bitIndex < totalBits) {
          modules[y][x] = getBit(allCodewords[bitIndex >>> 3], 7 - (bitIndex & 7))
          bitIndex++
        }
      }
    }
  }

  let bestMask = 0
  let minPenalty = Infinity
  for (let mask = 0; mask < 8; mask++) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunction[y][x] && maskBit(mask, x, y)) {
          modules[y][x] = !modules[y][x]
        }
      }
    }
    drawFormatBits(mask)
    const penalty = computePenalty(modules)
    if (penalty < minPenalty) {
      minPenalty = penalty
      bestMask = mask
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunction[y][x] && maskBit(mask, x, y)) {
          modules[y][x] = !modules[y][x]
        }
      }
    }
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isFunction[y][x] && maskBit(bestMask, x, y)) {
        modules[y][x] = !modules[y][x]
      }
    }
  }
  drawFormatBits(bestMask)

  return modules
}

export function buildQrSvgPath(text: string): { path: string; size: number } {
  const modules = buildQrMatrix(text)
  const size = modules.length
  const parts: string[] = []
  for (let y = 0; y < size; y++) {
    let x = 0
    while (x < size) {
      if (modules[y][x]) {
        let end = x
        while (end < size && modules[y][end]) end++
        parts.push(`M${x} ${y}h${end - x}v1h-${end - x}z`)
        x = end
      } else {
        x++
      }
    }
  }
  return { path: parts.join(""), size }
}
