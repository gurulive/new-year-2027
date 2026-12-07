import fs from "fs";
import path from "path";

const EXCEL_PATH = path.resolve("ของรางวัลปีใหม่.xls");
const OUT_DIR = path.resolve("public/products");

// ============================================================
// 1. Minimal OLE2 / Compound Binary File (CFB) Reader
// ============================================================
function readOle2Stream(buf, targetNames) {
  const sig = buf.subarray(0, 8).toString("hex");
  if (sig !== "d0cf11e0a1b11ae1") {
    throw new Error("Not a valid OLE2/BIFF8 .xls file");
  }

  const sectorShift = buf.readUInt16LE(30);
  const sectorSize = 1 << sectorShift; // usually 512
  const miniSectorShift = buf.readUInt16LE(32);
  const miniSectorSize = 1 << miniSectorShift; // usually 64
  const firstDirSector = buf.readInt32LE(48);
  const miniStreamCutoff = buf.readUInt32LE(56);
  const firstMiniFatSector = buf.readInt32LE(60);
  const firstDifatSector = buf.readInt32LE(68);
  const numDifatSectors = buf.readUInt32LE(72);

  const sectorOffset = (sec) => (sec + 1) * sectorSize;

  // Build DIFAT list of FAT sectors
  const fatSectors = [];
  for (let i = 0; i < 109; i++) {
    const s = buf.readInt32LE(76 + i * 4);
    if (s >= 0) fatSectors.push(s);
  }
  let difatSec = firstDifatSector;
  for (let i = 0; i < numDifatSectors && difatSec >= 0; i++) {
    const off = sectorOffset(difatSec);
    const entries = sectorSize / 4 - 1;
    for (let j = 0; j < entries; j++) {
      const s = buf.readInt32LE(off + j * 4);
      if (s >= 0) fatSectors.push(s);
    }
    difatSec = buf.readInt32LE(off + entries * 4);
  }

  // Build FAT table
  const fat = [];
  for (const s of fatSectors) {
    const off = sectorOffset(s);
    for (let i = 0; i < sectorSize / 4; i++) {
      fat.push(buf.readInt32LE(off + i * 4));
    }
  }

  function readChain(startSec, maxLen = Infinity) {
    const chunks = [];
    let cur = startSec;
    let total = 0;
    const seen = new Set();
    while (cur >= 0 && cur !== 0xfffffffe && !seen.has(cur) && total < maxLen) {
      seen.add(cur);
      const off = sectorOffset(cur);
      const slice = buf.subarray(off, off + sectorSize);
      chunks.push(slice);
      total += slice.length;
      cur = fat[cur];
    }
    const full = Buffer.concat(chunks);
    return maxLen < Infinity ? full.subarray(0, maxLen) : full;
  }

  // Read directory entries
  const dirBuf = readChain(firstDirSector);
  const numEntries = Math.floor(dirBuf.length / 128);
  let rootStart = -1;
  let rootSize = 0;
  const entries = [];

  for (let i = 0; i < numEntries; i++) {
    const off = i * 128;
    const nameLen = dirBuf.readUInt16LE(off + 64);
    if (nameLen < 2 || nameLen > 64) continue;
    const name = dirBuf
      .subarray(off, off + nameLen - 2)
      .toString("utf16le");
    const type = dirBuf.readUInt8(off + 66);
    const startSec = dirBuf.readInt32LE(off + 116);
    const size = dirBuf.readUInt32LE(off + 120);
    if (type === 5) {
      rootStart = startSec;
      rootSize = size;
    }
    entries.push({ name, type, startSec, size });
  }

  const target = entries.find((e) =>
    targetNames.some((n) => n.toLowerCase() === e.name.toLowerCase())
  );
  if (!target) {
    throw new Error(
      `Stream not found (${targetNames.join(", ")}). Available: ${entries
        .map((e) => e.name)
        .join(", ")}`
    );
  }

  if (target.size >= miniStreamCutoff || target.type === 5) {
    return readChain(target.startSec, target.size);
  }

  // Mini stream fallback
  const miniFatBuf = readChain(firstMiniFatSector);
  const miniFat = [];
  for (let i = 0; i < miniFatBuf.length / 4; i++) {
    miniFat.push(miniFatBuf.readInt32LE(i * 4));
  }
  const rootStream = readChain(rootStart, rootSize);
  const chunks = [];
  let cur = target.startSec;
  let total = 0;
  while (cur >= 0 && total < target.size) {
    const off = cur * miniSectorSize;
    chunks.push(rootStream.subarray(off, off + miniSectorSize));
    total += miniSectorSize;
    cur = miniFat[cur];
  }
  return Buffer.concat(chunks).subarray(0, target.size);
}

// ============================================================
// 2. BIFF8 Record Reader & Escher Parser
// ============================================================
function parseBiff8Records(wb) {
  const records = [];
  let pos = 0;
  while (pos + 4 <= wb.length) {
    const id = wb.readUInt16LE(pos);
    const len = wb.readUInt16LE(pos + 2);
    const data = wb.subarray(pos + 4, pos + 4 + len);
    records.push({ id, len, data, offset: pos });
    pos += 4 + len;
  }
  return records;
}

function decodeRK(rk) {
  let val;
  if (rk & 0x02) {
    val = rk >> 2;
  } else {
    const tmp = Buffer.alloc(8);
    tmp.writeUInt32LE(0, 0);
    tmp.writeUInt32LE(rk & 0xfffffffc, 4);
    val = tmp.readDoubleLE(0);
  }
  if (rk & 0x01) val /= 100;
  return val;
}

function parseSST(records) {
  const sstIdx = records.findIndex((r) => r.id === 0x00fc);
  if (sstIdx === -1) return [];
  const chunks = [records[sstIdx].data];
  for (let i = sstIdx + 1; i < records.length && records[i].id === 0x003c; i++) {
    chunks.push(records[i].data);
  }

  let chunkIdx = 0;
  let pos = 8; // skip cstTotal, cstUnique
  const totalUnique = chunks[0].readUInt32LE(4);
  const strings = [];

  function ensureBytes(n) {
    while (chunkIdx < chunks.length && pos >= chunks[chunkIdx].length) {
      chunkIdx++;
      pos = 0;
    }
    return chunkIdx < chunks.length && pos + n <= chunks[chunkIdx].length;
  }

  for (let s = 0; s < totalUnique && chunkIdx < chunks.length; s++) {
    if (!ensureBytes(3)) break;
    const cch = chunks[chunkIdx].readUInt16LE(pos);
    pos += 2;
    let flags = chunks[chunkIdx].readUInt8(pos);
    pos += 1;
    let isUnicode = (flags & 0x01) !== 0;
    const hasRich = (flags & 0x08) !== 0;
    const hasExt = (flags & 0x04) !== 0;

    let cRun = 0;
    let cbExt = 0;
    if (hasRich) {
      cRun = chunks[chunkIdx].readUInt16LE(pos);
      pos += 2;
    }
    if (hasExt) {
      cbExt = chunks[chunkIdx].readUInt32LE(pos);
      pos += 4;
    }

    let charsLeft = cch;
    let str = "";
    while (charsLeft > 0 && chunkIdx < chunks.length) {
      const avail = chunks[chunkIdx].length - pos;
      if (avail <= 0) {
        chunkIdx++;
        pos = 0;
        if (chunkIdx >= chunks.length) break;
        const contFlags = chunks[chunkIdx].readUInt8(pos);
        pos += 1;
        isUnicode = (contFlags & 0x01) !== 0;
        continue;
      }
      const bpc = isUnicode ? 2 : 1;
      const canRead = Math.min(charsLeft, Math.floor(avail / bpc));
      if (isUnicode) {
        str += chunks[chunkIdx]
          .subarray(pos, pos + canRead * 2)
          .toString("utf16le");
        pos += canRead * 2;
      } else {
        str += chunks[chunkIdx]
          .subarray(pos, pos + canRead)
          .toString("latin1");
        pos += canRead;
      }
      charsLeft -= canRead;
    }

    // Skip rich text formatting runs and extended data across continue boundaries
    let skipBytes = cRun * 4 + cbExt;
    while (skipBytes > 0 && chunkIdx < chunks.length) {
      const avail = chunks[chunkIdx].length - pos;
      if (avail <= skipBytes) {
        skipBytes -= avail;
        chunkIdx++;
        pos = 0;
      } else {
        pos += skipBytes;
        skipBytes = 0;
      }
    }
    strings.push(str);
  }
  return strings;
}

function extractBlipFromBSE(bseData) {
  // BSE record header is 36 bytes + nameLen bytes (at offset 33)
  if (bseData.length < 36) return null;
  const btWin32 = bseData.readUInt8(0);
  const nameLen = bseData.readUInt8(33);
  const blipPos = 36 + nameLen;
  if (blipPos + 8 > bseData.length) return null;

  const verInst = bseData.readUInt16LE(blipPos);
  const inst = (verInst >> 4) & 0x0fff;
  const recType = bseData.readUInt16LE(blipPos + 2);
  const recLen = bseData.readUInt32LE(blipPos + 4);
  const payload = bseData.subarray(blipPos + 8, blipPos + 8 + recLen);

  // Determine header skip inside Blip record (UID1 = 16 bytes, optional UID2 = 16 bytes, + 1 tag byte)
  // PNG: 0xF01E (inst 0x6E0=1 UID, 0x6E1=2 UIDs)
  // JPEG: 0xF01D (inst 0x46A=1 UID, 0x46B=2 UIDs) or 0xF02A
  // DIB: 0xF01F (inst 0x7A8=1 UID, 0x7A9=2 UIDs)
  // Detect directly by magic bytes inside payload for maximum reliability!
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const jpgSig = Buffer.from([0xff, 0xd8, 0xff]);
  const gifSig = Buffer.from("GIF8");

  const pngIdx = payload.indexOf(pngSig);
  if (pngIdx >= 0 && pngIdx <= 40) {
    return { ext: "png", data: payload.subarray(pngIdx) };
  }
  const jpgIdx = payload.indexOf(jpgSig);
  if (jpgIdx >= 0 && jpgIdx <= 40) {
    return { ext: "jpg", data: payload.subarray(jpgIdx) };
  }
  const gifIdx = payload.indexOf(gifSig);
  if (gifIdx >= 0 && gifIdx <= 40) {
    return { ext: "gif", data: payload.subarray(gifIdx) };
  }

  // Fallback by record type
  const hasTwoUids =
    inst === 0x6e1 || inst === 0x46b || inst === 0x7a9 || inst === 0x6e3;
  const skip = (hasTwoUids ? 32 : 16) + 1;
  if (recType === 0xf01e) return { ext: "png", data: payload.subarray(skip) };
  if (recType === 0xf01d || recType === 0xf02a)
    return { ext: "jpg", data: payload.subarray(skip) };
  if (recType === 0xf01f) {
    // BMP / DIB: prepend 14-byte BITMAPFILEHEADER
    const dib = payload.subarray(skip);
    const hdr = Buffer.alloc(14);
    hdr.write("BM", 0);
    hdr.writeUInt32LE(14 + dib.length, 2);
    hdr.writeUInt32LE(54, 10);
    return { ext: "bmp", data: Buffer.concat([hdr, dib]) };
  }
  return {
    ext: "bin",
    data: payload,
    meta: { btWin32, recType: recType.toString(16), inst: inst.toString(16) },
  };
}

function parseBlipsFromDrawingGroup(dgBuf) {
  const blips = [];
  function walk(buf, start, end) {
    let pos = start;
    while (pos + 8 <= end) {
      const verInst = buf.readUInt16LE(pos);
      const ver = verInst & 0x0f;
      const recType = buf.readUInt16LE(pos + 2);
      const recLen = buf.readUInt32LE(pos + 4);
      const bodyStart = pos + 8;
      const bodyEnd = Math.min(end, bodyStart + recLen);

      if (recType === 0xf007) {
        // BSE
        blips.push(extractBlipFromBSE(buf.subarray(bodyStart, bodyEnd)));
      } else if (ver === 0x0f) {
        // Container record (DggContainer 0xF000, BStoreContainer 0xF001, etc.)
        walk(buf, bodyStart, bodyEnd);
      }
      pos = bodyEnd;
    }
  }
  walk(dgBuf, 0, dgBuf.length);
  return blips;
}

function parseShapesFromDrawing(drawingBuf) {
  const shapes = [];

  function parseSpContainer(buf, start, end) {
    let pos = start;
    let blipId = null;
    let anchor = null;

    while (pos + 8 <= end) {
      const verInst = buf.readUInt16LE(pos);
      const ver = verInst & 0x0f;
      const inst = (verInst >> 4) & 0x0fff;
      const recType = buf.readUInt16LE(pos + 2);
      const recLen = buf.readUInt32LE(pos + 4);
      const bodyStart = pos + 8;
      const bodyEnd = Math.min(end, bodyStart + recLen);

      if (recType === 0xf00b || recType === 0xf122) {
        // Opt / TertiaryOpt: inst = number of properties, each 6 bytes (2-byte id + 4-byte val)
        for (let i = 0; i < inst && bodyStart + (i + 1) * 6 <= bodyEnd; i++) {
          const propId = buf.readUInt16LE(bodyStart + i * 6) & 0x3fff;
          const propVal = buf.readUInt32LE(bodyStart + i * 6 + 2);
          if (propId === 0x0104) {
            // pib (1-based index into BStoreContainer)
            blipId = propVal;
          }
        }
      } else if (recType === 0xf010 && recLen >= 18) {
        // ClientAnchor
        const col1 = buf.readUInt16LE(bodyStart + 2);
        const dx1 = buf.readUInt16LE(bodyStart + 4);
        const row1 = buf.readUInt16LE(bodyStart + 6);
        const dy1 = buf.readUInt16LE(bodyStart + 8);
        const col2 = buf.readUInt16LE(bodyStart + 10);
        const dx2 = buf.readUInt16LE(bodyStart + 12);
        const row2 = buf.readUInt16LE(bodyStart + 14);
        const dy2 = buf.readUInt16LE(bodyStart + 16);
        anchor = { col1, dx1, row1, dy1, col2, dx2, row2, dy2 };
      } else if (ver === 0x0f) {
        parseSpContainer(buf, bodyStart, bodyEnd);
      }

      pos = bodyEnd;
    }

    if (blipId !== null && anchor !== null) {
      shapes.push({ blipId, anchor });
    }
  }

  function walk(buf, start, end) {
    let pos = start;
    while (pos + 8 <= end) {
      const verInst = buf.readUInt16LE(pos);
      const ver = verInst & 0x0f;
      const recType = buf.readUInt16LE(pos + 2);
      const recLen = buf.readUInt32LE(pos + 4);
      const bodyStart = pos + 8;
      const bodyEnd = Math.min(end, bodyStart + recLen);

      if (recType === 0xf004) {
        parseSpContainer(buf, bodyStart, bodyEnd);
      } else if (ver === 0x0f) {
        walk(buf, bodyStart, bodyEnd);
      }
      pos = bodyEnd;
    }
  }

  walk(drawingBuf, 0, drawingBuf.length);
  return shapes;
}

// ============================================================
// 3. Main Extraction Pipeline
// ============================================================
const fileBuf = fs.readFileSync(EXCEL_PATH);
const wbStream = readOle2Stream(fileBuf, ["Workbook", "Book"]);
const records = parseBiff8Records(wbStream);
const sst = parseSST(records);

// Collect MSODRAWINGGROUP (0x00EB) + its CONTINUE (0x003C) records
const dgChunks = [];
let inDg = false;
for (const r of records) {
  if (r.id === 0x00eb) {
    inDg = true;
    dgChunks.push(r.data);
  } else if (inDg && r.id === 0x003c) {
    dgChunks.push(r.data);
  } else {
    inDg = false;
  }
}
const dgBuf = Buffer.concat(dgChunks);
const blips = parseBlipsFromDrawingGroup(dgBuf);
console.log(`Found ${blips.length} embedded images in BStoreContainer.`);

// Find first worksheet BOF (0x0809 with dt === 0x0010)
let sheet1Start = -1;
let sheet1End = records.length;
for (let i = 0; i < records.length; i++) {
  const r = records[i];
  if (r.id === 0x0809 && r.len >= 4) {
    const dt = r.data.readUInt16LE(2);
    if (dt === 0x0010) {
      if (sheet1Start === -1) {
        sheet1Start = i;
      } else {
        sheet1End = i;
        break;
      }
    }
  }
}

// Parse cells & MSODRAWING records in Sheet 1
const rowToItemId = new Map(); // 0-based row -> item number (1..33)
const rowToName = new Map();
const drawingRecordGroups = [];
let seenDrawing = false;

for (let i = sheet1Start; i < sheet1End; i++) {
  const r = records[i];
  if (r.id === 0x00ec) {
    seenDrawing = true;
    drawingRecordGroups.push([r.data]);
  } else if (seenDrawing && r.id === 0x003c) {
    // In BIFF8, CONTINUE records after OBJ (0x005D) can contain subsequent Escher SpContainer records!
    if (
      r.data.length >= 8 &&
      (r.data.readUInt16LE(2) === 0xf004 ||
        r.data.readUInt16LE(2) === 0xf003 ||
        r.data.readUInt16LE(2) === 0xf002)
    ) {
      drawingRecordGroups.push([r.data]);
    } else if (drawingRecordGroups.length > 0) {
      drawingRecordGroups[drawingRecordGroups.length - 1].push(r.data);
    }
  }

  // Cell records: col 0 = ลำดับ, col 1 = รายการ
  if (r.id === 0x0203 && r.len >= 14) {
    // NUMBER
    const row = r.data.readUInt16LE(0);
    const col = r.data.readUInt16LE(2);
    const val = r.data.readDoubleLE(6);
    if (col === 0 && Number.isInteger(val) && val >= 1 && val <= 33) {
      rowToItemId.set(row, val);
    }
  } else if (r.id === 0x027e && r.len >= 10) {
    // RK
    const row = r.data.readUInt16LE(0);
    const col = r.data.readUInt16LE(2);
    const val = decodeRK(r.data.readUInt32LE(6));
    if (col === 0 && Number.isInteger(val) && val >= 1 && val <= 33) {
      rowToItemId.set(row, val);
    }
  } else if (r.id === 0x00bd && r.len >= 6) {
    // MULRK
    const row = r.data.readUInt16LE(0);
    const colFirst = r.data.readUInt16LE(2);
    if (colFirst === 0) {
      const val = decodeRK(r.data.readUInt32LE(6));
      if (Number.isInteger(val) && val >= 1 && val <= 33) {
        rowToItemId.set(row, val);
      }
    }
  } else if (r.id === 0x00fd && r.len >= 10) {
    // LABELSST
    const row = r.data.readUInt16LE(0);
    const col = r.data.readUInt16LE(2);
    const sstIdx = r.data.readUInt32LE(6);
    const str = sst[sstIdx] ?? "";
    if (col === 0) {
      const n = parseInt(str.trim(), 10);
      if (!Number.isNaN(n) && n >= 1 && n <= 33) {
        rowToItemId.set(row, n);
      }
    } else if (col === 1) {
      rowToName.set(row, str.replace(/\s+/g, " ").trim());
    }
  }
}

const shapes = [];
for (const group of drawingRecordGroups) {
  const buf = Buffer.concat(group);
  // In BIFF8, the first MSODRAWING starts with DgContainer (0xF002) and SpgrContainer (0xF003)
  // whose lengths cover ALL subsequent MSODRAWING records, while subsequent MSODRAWING records
  // start directly with SpContainer (0xF004).
  // So we parse all SpContainers inside each MSODRAWING buffer!
  let pos = 0;
  // Unwrap leading container headers (0xF002 / 0xF003) if their recLen exceeds buf.length
  while (pos + 8 <= buf.length) {
    const verInst = buf.readUInt16LE(pos);
    const ver = verInst & 0x0f;
    const recType = buf.readUInt16LE(pos + 2);
    const recLen = buf.readUInt32LE(pos + 4);
    if (ver === 0x0f && (recType === 0xf002 || recType === 0xf003)) {
      pos += 8; // step inside container
      continue;
    }
    if (recType === 0xf004) {
      const end = Math.min(buf.length, pos + 8 + recLen);
      shapes.push(...parseShapesFromDrawing(buf.subarray(pos, end)));
      pos = end;
    } else {
      pos += 8 + recLen;
    }
  }
}
console.log(`Found ${shapes.length} image shapes with anchors in Sheet1.`);

// Map each shape to the nearest item row (checking row1, center row, or exact row match)
fs.mkdirSync(OUT_DIR, { recursive: true });

const itemRows = Array.from(rowToItemId.entries()).sort((a, b) => a[0] - b[0]);
console.log(`Found ${itemRows.length} item rows (1..33) in Sheet1.`);

// Clear old files in public/products before writing fresh ones
for (const oldFile of fs.readdirSync(OUT_DIR)) {
  if (/^item-\d+\./.test(oldFile)) {
    fs.unlinkSync(path.join(OUT_DIR, oldFile));
  }
}

// Group shapes by mapped item ID using exact fractional vertical center
const itemToShapes = new Map();
for (const sh of shapes) {
  const { row1, dy1, row2, dy2, col1, col2 } = sh.anchor;
  const topY = row1 + dy1 / 256;
  const botY = row2 + dy2 / 256;
  const centerY = (topY + botY) / 2;

  let matchedItemId = undefined;
  let bestDist = Infinity;
  for (const [r, id] of itemRows) {
    const dist = Math.abs(centerY - (r + 0.5));
    if (dist < bestDist && dist <= 1.2) {
      bestDist = dist;
      matchedItemId = id;
    }
  }

  if (matchedItemId !== undefined) {
    const arr = itemToShapes.get(matchedItemId) || [];
    arr.push({ ...sh, centerY, dist: bestDist, col1, col2 });
    itemToShapes.set(matchedItemId, arr);
  } else {
    console.log(
      `[Unmapped shape] blipId=${sh.blipId} row1=${row1} row2=${row2} centerY=${centerY.toFixed(
        2
      )} col1=${col1}`
    );
  }
}

// Write best image per item (closest to row center, then prefer col C, then largest)
const manifest = {};
let missing = [];

for (let id = 1; id <= 33; id++) {
  const candidates = itemToShapes.get(id) || [];
  if (candidates.length === 0) {
    missing.push(id);
    continue;
  }

  candidates.sort((a, b) => {
    const aInColC = a.col1 === 2 ? 1 : 0;
    const bInColC = b.col1 === 2 ? 1 : 0;
    if (aInColC !== bInColC) return bInColC - aInColC;
    if (Math.abs(a.dist - b.dist) > 0.05) return a.dist - b.dist;
    const aSize = blips[a.blipId - 1]?.data?.length ?? 0;
    const bSize = blips[b.blipId - 1]?.data?.length ?? 0;
    return bSize - aSize;
  });

  const chosen = candidates[0];
  const blip = blips[chosen.blipId - 1];
  if (!blip || !blip.data || blip.data.length === 0) {
    missing.push(id);
    continue;
  }

  const filename = `item-${id}.${blip.ext}`;
  fs.writeFileSync(path.join(OUT_DIR, filename), blip.data);
  manifest[id] = `/products/${filename}`;

  const rowEntry = itemRows.find(([, itemId]) => itemId === id);
  const rowNum = rowEntry ? rowEntry[0] + 1 : "?";
  const name = rowEntry ? (rowToName.get(rowEntry[0]) || "").slice(0, 40) : "";
  console.log(
    `Item #${String(id).padStart(2, "0")} (Row ${String(rowNum).padStart(
      2,
      " "
    )}) -> ${filename.padEnd(12, " ")} (${(blip.data.length / 1024).toFixed(
      1
    )} KB, candidates=${candidates.length}, col=${chosen.col1}) | ${name}`
  );
}

console.log("\nSummary:");
console.log(`Extracted: ${Object.keys(manifest).length} / 33 items`);
if (missing.length > 0) {
  console.log(`Missing items: ${missing.join(", ")}`);
}
