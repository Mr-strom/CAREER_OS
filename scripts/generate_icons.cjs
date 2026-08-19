const fs = require("fs");
const path = require("path");

// Create minimal valid PNG generator or write PNG buffer
function createSolidPNG(width, height, r, g, b, a = 255) {
  const zlib = require("zlib");
  
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8); // bit depth
  ihdr.writeUInt8(6, 9); // color type (RGBA)
  ihdr.writeUInt8(0, 10); // compression
  ihdr.writeUInt8(0, 11); // filter
  ihdr.writeUInt8(0, 12); // interlace
  
  const ihdrChunk = createChunk("IHDR", ihdr);
  
  // Raw image data with scanline filter bytes
  const rowBytes = width * 4 + 1;
  const rawData = Buffer.alloc(rowBytes * height);
  
  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowBytes;
    rawData[rowOffset] = 0; // Filter byte: None
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      // Draw golden diamond / star in the center
      const cx = width / 2;
      const cy = height / 2;
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const dist = (dx + dy) / (width * 0.45);
      
      if (dist < 1.0) {
        // Gold / Brass: #DCB159
        rawData[pixelOffset] = 220;
        rawData[pixelOffset + 1] = 177;
        rawData[pixelOffset + 2] = 89;
        rawData[pixelOffset + 3] = 255;
      } else {
        // Navy: #15263F
        rawData[pixelOffset] = 21;
        rawData[pixelOffset + 1] = 38;
        rawData[pixelOffset + 2] = 63;
        rawData[pixelOffset + 3] = 255;
      }
    }
  }
  
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk("IDAT", compressed);
  const iendChunk = createChunk("IEND", Buffer.alloc(0));
  
  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = data.length;
  const chunk = Buffer.alloc(8 + length + 4);
  chunk.writeUInt32BE(length, 0);
  chunk.write(type, 4, 4, "ascii");
  data.copy(chunk, 8);
  
  // Calculate CRC
  const crc = crc32(Buffer.concat([Buffer.from(type, "ascii"), data]));
  chunk.writeUInt32BE(crc >>> 0, 8 + length);
  return chunk;
}

// Simple CRC32 implementation
function crc32(buf) {
  let table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

// Generate icons
const iconsDir = path.resolve(__dirname, "..", "src-tauri", "icons");
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

fs.writeFileSync(path.join(iconsDir, "32x32.png"), createSolidPNG(32, 32));
fs.writeFileSync(path.join(iconsDir, "128x128.png"), createSolidPNG(128, 128));
fs.writeFileSync(path.join(iconsDir, "128x128@2x.png"), createSolidPNG(256, 256));
fs.writeFileSync(path.join(iconsDir, "icon.png"), createSolidPNG(512, 512));
fs.writeFileSync(path.join(iconsDir, "icon.ico"), createSolidPNG(256, 256));
fs.writeFileSync(path.join(iconsDir, "icon.icns"), createSolidPNG(256, 256));

console.log("CareerOS icons generated successfully in src-tauri/icons/");
