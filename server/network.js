/* Rilevamento automatico IP LAN Wi-Fi + QR Code SVG offline + scansione dinamica img/ */
const fs = require('fs');
const path = require('path');
const os = require('os');
const QRCode = require('qrcode');

const IGNORED_IFACE = /loopback|vethernet|wsl|virtualbox|vmware|docker|hyper-v|tailscale|zerotier|hamachi/i;
const IMG_EXT_RE = /\.(jpg|jpeg|png|webp|jfif|avif)$/i;

function getLanIPv4() {
  const ifaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(ifaces)) {
    if (IGNORED_IFACE.test(name)) continue;
    for (const info of ifaces[name] || []) {
      if (info.family !== 'IPv4' || info.internal) continue;
      if (info.address.startsWith('169.254.')) continue;
      const priority = /wi-?fi|wlan|wireless/i.test(name)
        ? 1
        : (/ethernet|lan/i.test(name) ? 2 : 3);
      candidates.push({ name, address: info.address, priority });
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);
  return candidates.length > 0 ? candidates[0].address : '127.0.0.1';
}

async function generateQrSvg(url) {
  return QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#070b1a',
      light: '#fef08a'
    }
  });
}

/* Scansiona img/ gestendo estensioni multiple (es. monforte.jpg.jpeg -> slug "monforte") */
function scanImageMap(rootDir) {
  const map = {};
  const imgDir = path.join(rootDir, 'img');
  try {
    if (!fs.existsSync(imgDir)) return map;
    const files = fs.readdirSync(imgDir);
    for (const file of files) {
      if (!IMG_EXT_RE.test(file)) continue;
      let slug = file;
      while (IMG_EXT_RE.test(slug)) {
        slug = slug.replace(IMG_EXT_RE, '');
      }
      slug = slug.trim().toLowerCase();
      if (!slug) continue;
      /* Preferisce il match più pulito (es. foo.jpg rispetto a foo.jpg.jpeg se entrambi esistono) */
      if (!map[slug] || file.length < decodeURIComponent(map[slug]).replace(/^\/img\//, '').length) {
        map[slug] = '/img/' + encodeURIComponent(file);
      }
    }
  } catch (e) {
    /* Ignora errori disco */
  }
  return map;
}

module.exports = {
  getLanIPv4,
  generateQrSvg,
  scanImageMap
};
