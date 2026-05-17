
const https = require('https');
const fs = require('fs');
const path = require('path');

const libs = [
  { url: 'https://cdn.jsdelivr.net/npm/@visactor/vtable@1.11.0/dist/vtable.min.js', file: 'vtable.min.js' },
  { url: 'https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js', file: 'echarts.min.js' },
  { url: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', file: 'xlsx.full.min.js' }
];

async function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => { fileStream.close(resolve); });
    }).on('error', reject);
  });
}

async function main() {
  const libDir = path.join(__dirname, 'frontend', 'libs');
  if (!fs.existsSync(libDir)) fs.mkdirSync(libDir);
  for (const lib of libs) {
    const dest = path.join(libDir, lib.file);
    console.log('Downloading', lib.url, '→', lib.file);
    await downloadFile(lib.url, dest);
    console.log('✓', lib.file, 'downloaded');
  }
  console.log('All files downloaded!');
}

main().catch(console.error);
