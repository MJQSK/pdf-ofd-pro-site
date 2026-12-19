/* PDF-OFD Pro Mobile - 100% Local Offline OFD & Chinese e-Fapiao Engine
 * Uses window.JSZip and window.PDFLib from ./vendor/ (zero external network calls).
 */

const MAX_MEMBER_BYTES = 32 * 1024 * 1024; // 32 MB per archive entry
const MAX_TOTAL_BYTES = 96 * 1024 * 1024;  // 96 MB total decompressed
const MAX_ARCHIVE_ENTRIES = 1200;
const MM_TO_PT = 72 / 25.4;
const LEDGER_STORAGE_KEY = 'pdfofd_mobile_fapiao_ledger';
let ofdRenderSeq = 0;

export function clampCanvasScale(cssW, cssH, desiredDpr, maxPixels = 12_000_000, maxDim = 4096) {
  return Math.max(
    0.5,
    Math.min(
      desiredDpr,
      maxDim / Math.max(1, cssW, cssH),
      Math.sqrt(maxPixels / Math.max(1, cssW * cssH))
    )
  );
}

export function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeImgSrc(src) {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function decodeTextSmart(uint8Array) {
  const bytes = uint8Array instanceof Uint8Array ? uint8Array : new Uint8Array(uint8Array || 0);
  if (!bytes.length) return '';

  // Detect UTF-16LE / UTF-16BE / UTF-8 BOMs
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    try {
      return new TextDecoder('utf-16le').decode(bytes.subarray(2));
    } catch (_) {}
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    try {
      return new TextDecoder('utf-16be').decode(bytes.subarray(2));
    } catch (_) {}
  }
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes.subarray(3));
  }

  // Sniff XML header ASCII for explicit GBK / GB18030 / GB2312 declaration
  const headLen = Math.min(bytes.length, 256);
  let headAscii = '';
  for (let i = 0; i < headLen; i++) {
    headAscii += String.fromCharCode(bytes[i]);
  }
  const encMatch = headAscii.match(/encoding\s*=\s*["']([^"']+)["']/i);
  const declared = encMatch ? encMatch[1].trim().toLowerCase() : '';
  if (declared === 'gbk' || declared === 'gb2312' || declared === 'gb18030') {
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch (_) {
      // Fall through
    }
  }

  // Try strict UTF-8 first
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (_) {
    // Fallback to GB18030 for Chinese legacy XML/OFD files
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch (__) {
      return new TextDecoder('utf-8').decode(bytes);
    }
  }
}

export function parseSafeXml(xmlText) {
  const cleaned = String(xmlText || '').replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    throw new Error('Empty XML document');
  }
  if (/<!\s*(DOCTYPE|ENTITY)\b/i.test(cleaned)) {
    throw new Error('Blocked unsafe XML containing DOCTYPE or ENTITY declaration');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(cleaned, 'application/xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    throw new Error('Invalid XML structure');
  }
  return doc;
}

function normalizeZipPath(baseDir, relPath) {
  const raw = String(relPath || '').replace(/\\/g, '/').trim();
  if (!raw) return '';
  const combined = raw.startsWith('/') ? raw.slice(1) : (baseDir ? `${baseDir}/${raw}` : raw);
  const parts = [];
  for (const seg of combined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      if (parts.length) parts.pop();
    } else {
      parts.push(seg);
    }
  }
  return parts.join('/');
}

function dirnameOf(p) {
  const idx = String(p || '').lastIndexOf('/');
  return idx >= 0 ? p.slice(0, idx) : '';
}

function byLocalName(root, localName) {
  if (!root) return [];
  const target = localName.toLowerCase();
  const out = [];
  const all = root.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    const el = all[i];
    const ln = (el.localName || el.nodeName.split(':').pop() || '').toLowerCase();
    if (ln === target) out.push(el);
  }
  return out;
}

function firstByLocalName(root, localName) {
  const list = byLocalName(root, localName);
  return list.length ? list[0] : null;
}

function parseBox(boxStr) {
  const nums = String(boxStr || '')
    .trim()
    .split(/\s+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  if (nums.length >= 4) {
    return { x: nums[0], y: nums[1], w: nums[2], h: nums[3] };
  }
  return null;
}

function parseOfdColor(el, fallback = '#111111') {
  if (!el) return fallback;
  const val = el.getAttribute('Value') || el.getAttribute('value') || '';
  const parts = val.trim().split(/\s+/).map(Number);
  if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
    const r = Math.max(0, Math.min(255, Math.round(parts[0])));
    const g = Math.max(0, Math.min(255, Math.round(parts[1])));
    const b = Math.max(0, Math.min(255, Math.round(parts[2])));
    const alphaAttr = el.getAttribute('Alpha') ?? el.getAttribute('alpha');
    if (alphaAttr != null && alphaAttr !== '') {
      const aNum = Number(alphaAttr);
      if (Number.isFinite(aNum) && aNum < 255) {
        const a = Math.max(0, Math.min(1, aNum / 255));
        return `rgba(${r},${g},${b},${a.toFixed(3)})`;
      }
    }
    return `rgb(${r},${g},${b})`;
  }
  return fallback;
}

function parseOfdCtm(ctmStr) {
  if (!ctmStr) return null;
  const nums = String(ctmStr).trim().split(/\s+/).map(Number);
  if (nums.length >= 6 && nums.slice(0, 6).every((n) => Number.isFinite(n))) {
    return nums.slice(0, 6);
  }
  return null;
}

function applyOfdCtm(ctm, x, y) {
  if (!ctm) return [x, y];
  return [
    ctm[0] * x + ctm[2] * y + ctm[4],
    ctm[1] * x + ctm[3] * y + ctm[5],
  ];
}

function expandOfdDelta(attrStr) {
  if (!attrStr) return [];
  const tokens = String(attrStr).trim().split(/\s+/);
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok) continue;
    if (tok === 'g' || tok === 'G') {
      const count = parseInt(tokens[i + 1], 10);
      const step = parseFloat(tokens[i + 2]);
      if (Number.isFinite(count) && count > 0 && Number.isFinite(step)) {
        const safeCount = Math.min(count, 10000);
        for (let k = 0; k < safeCount; k++) out.push(step);
      }
      i += 2;
    } else {
      const n = parseFloat(tok);
      if (Number.isFinite(n)) out.push(n);
    }
  }
  return out;
}

function arcToCubicBeziers(x1, y1, rxIn, ryIn, rotDeg, largeArcFlag, sweepFlag, x2, y2) {
  if (Math.abs(x1 - x2) < 1e-6 && Math.abs(y1 - y2) < 1e-6) return [];
  let rx = Math.abs(rxIn);
  let ry = Math.abs(ryIn);
  if (rx < 1e-6 || ry < 1e-6) {
    return [{ line: true, x: x2, y: y2 }];
  }

  const phi = (rotDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);

  const dx2 = (x1 - x2) / 2;
  const dy2 = (y1 - y2) / 2;
  const x1p = cosPhi * dx2 + sinPhi * dy2;
  const y1p = -sinPhi * dx2 + cosPhi * dy2;

  const x1pSq = x1p * x1p;
  const y1pSq = y1p * y1p;
  let rxSq = rx * rx;
  let rySq = ry * ry;

  const lambda = x1pSq / rxSq + y1pSq / rySq;
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
    rxSq = rx * rx;
    rySq = ry * ry;
  }

  const fA = largeArcFlag ? 1 : 0;
  const fS = sweepFlag ? 1 : 0;
  const sign = fA === fS ? -1 : 1;
  const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
  const den = rxSq * y1pSq + rySq * x1pSq;
  const coef = den > 1e-12 ? sign * Math.sqrt(num / den) : 0;
  const cxp = coef * ((rx * y1p) / ry);
  const cyp = coef * (-(ry * x1p) / rx);

  const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

  const vecAngle = (ux, uy, vx, vy) => {
    const dot = ux * vx + uy * vy;
    const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    const ang = Math.acos(Math.max(-1, Math.min(1, len > 1e-12 ? dot / len : 1)));
    return ux * vy - uy * vx < 0 ? -ang : ang;
  };

  const ux = (x1p - cxp) / rx;
  const uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx;
  const vy = (-y1p - cyp) / ry;

  const theta1 = vecAngle(1, 0, ux, uy);
  let dTheta = vecAngle(ux, uy, vx, vy);
  if (!fS && dTheta > 0) dTheta -= 2 * Math.PI;
  if (fS && dTheta < 0) dTheta += 2 * Math.PI;

  const nSegs = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
  const segAngle = dTheta / nSegs;
  const alpha = (4 / 3) * Math.tan(segAngle / 4);

  const mapPt = (px, py) => [
    cx + cosPhi * rx * px - sinPhi * ry * py,
    cy + sinPhi * rx * px + cosPhi * ry * py,
  ];

  const beziers = [];
  for (let k = 0; k < nSegs; k++) {
    const t1 = theta1 + k * segAngle;
    const t2 = t1 + segAngle;
    const c1 = Math.cos(t1);
    const s1 = Math.sin(t1);
    const c2 = Math.cos(t2);
    const s2 = Math.sin(t2);

    const [bx1, by1] = mapPt(c1 - alpha * s1, s1 + alpha * c1);
    const [bx2, by2] = mapPt(c2 + alpha * s2, s2 - alpha * c2);
    const [bx3, by3] = k === nSegs - 1 ? [x2, y2] : mapPt(c2, s2);
    beziers.push({ x1: bx1, y1: by1, x2: bx2, y2: by2, x3: bx3, y3: by3 });
  }
  return beziers;
}

function parseAbbreviatedData(dataStr, ctm) {
  const raw = String(dataStr || '').trim();
  if (!raw) return [];
  const tokens = raw.split(/\s+/);
  const cmds = [];
  let i = 0;
  let curX = 0;
  let curY = 0;
  let startX = 0;
  let startY = 0;
  const num = () => {
    const v = parseFloat(tokens[i++]);
    return Number.isFinite(v) ? v : 0;
  };
  const pt = (x, y) => applyOfdCtm(ctm, x, y);

  while (i < tokens.length) {
    const op = tokens[i++];
    if (op === 'S' || op === 'M') {
      if (i + 1 < tokens.length) {
        const rx = num();
        const ry = num();
        curX = rx;
        curY = ry;
        startX = rx;
        startY = ry;
        const [x, y] = pt(rx, ry);
        cmds.push({ op: 'M', x, y });
      }
    } else if (op === 'L') {
      if (i + 1 < tokens.length) {
        const rx = num();
        const ry = num();
        curX = rx;
        curY = ry;
        const [x, y] = pt(rx, ry);
        cmds.push({ op: 'L', x, y });
      }
    } else if (op === 'Q') {
      if (i + 3 < tokens.length) {
        const qx1 = num();
        const qy1 = num();
        const qx2 = num();
        const qy2 = num();
        curX = qx2;
        curY = qy2;
        const [x1, y1] = pt(qx1, qy1);
        const [x2, y2] = pt(qx2, qy2);
        cmds.push({ op: 'Q', x1, y1, x2, y2 });
      }
    } else if (op === 'B') {
      if (i + 5 < tokens.length) {
        const bx1 = num();
        const by1 = num();
        const bx2 = num();
        const by2 = num();
        const bx3 = num();
        const by3 = num();
        curX = bx3;
        curY = by3;
        const [x1, y1] = pt(bx1, by1);
        const [x2, y2] = pt(bx2, by2);
        const [x3, y3] = pt(bx3, by3);
        cmds.push({ op: 'B', x1, y1, x2, y2, x3, y3 });
      }
    } else if (op === 'A') {
      // OFD A rx ry rotation largeArc sweep x y -> exact cubic Bezier arc conversion before CTM
      if (i + 6 < tokens.length) {
        const rx = num();
        const ry = num();
        const rotDeg = num();
        const largeArc = num();
        const sweep = num();
        const ex = num();
        const ey = num();
        const segs = arcToCubicBeziers(curX, curY, rx, ry, rotDeg, largeArc, sweep, ex, ey);
        for (const seg of segs) {
          if (seg.line) {
            const [lx, ly] = pt(seg.x, seg.y);
            cmds.push({ op: 'L', x: lx, y: ly });
          } else {
            const [x1, y1] = pt(seg.x1, seg.y1);
            const [x2, y2] = pt(seg.x2, seg.y2);
            const [x3, y3] = pt(seg.x3, seg.y3);
            cmds.push({ op: 'B', x1, y1, x2, y2, x3, y3 });
          }
        }
        curX = ex;
        curY = ey;
      }
    } else if (op === 'C') {
      curX = startX;
      curY = startY;
      cmds.push({ op: 'C' });
    }
  }
  return cmds;
}

function buildPlainTextFromItems(textItems) {
  if (!textItems || !textItems.length) return '';
  const items = textItems
    .filter((t) => t && t.text)
    .map((t) => ({ x: Number(t.x) || 0, y: Number(t.y) || 0, sizeMm: Number(t.sizeMm) || 3.5, text: String(t.text) }))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  for (const it of items) {
    const tol = Math.max(1.2, it.sizeMm * 0.45);
    let targetLine = null;
    for (let k = lines.length - 1; k >= 0; k--) {
      if (Math.abs(lines[k].y - it.y) <= tol) {
        targetLine = lines[k];
        break;
      }
      if (it.y - lines[k].y > tol * 2) break;
    }
    if (!targetLine) {
      lines.push({ y: it.y, items: [it] });
    } else {
      targetLine.items.push(it);
    }
  }
  lines.sort((a, b) => a.y - b.y);
  return lines
    .map((ln) => {
      ln.items.sort((a, b) => a.x - b.x);
      return ln.items.map((it) => it.text).join(' ').replace(/\s+/g, ' ').trim();
    })
    .filter(Boolean)
    .join('\n');
}

function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function guessImageMime(path, formatAttr = '') {
  const fmt = String(formatAttr || '').trim().toLowerCase();
  if (fmt === 'png') return 'image/png';
  if (fmt === 'jpg' || fmt === 'jpeg') return 'image/jpeg';
  if (fmt === 'gif') return 'image/gif';
  if (fmt === 'webp') return 'image/webp';
  const lower = String(path || '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  return '';
}

function parseAmount(val) {
  if (val == null) return 0;
  const cleaned = String(val).replace(/[¥￥,\s]/g, '').replace(/[^0-9.\-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(n) {
  const val = Number.isFinite(Number(n)) ? Number(n) : 0;
  return val.toFixed(2);
}

function createEmptyInvoice(filename = '') {
  return {
    sourceFile: filename,
    invoiceType: '',
    invoiceNumber: '',
    invoiceCode: '',
    issueDate: '',
    buyerName: '',
    buyerTaxId: '',
    sellerName: '',
    sellerTaxId: '',
    subtotal: 0,
    tax: 0,
    total: 0,
    itemDescription: '',
    itinerary: '',
    remarks: '',
  };
}

function pickXmlText(doc, names) {
  for (const name of names) {
    const el = firstByLocalName(doc, name);
    if (el && el.textContent && el.textContent.trim()) {
      return el.textContent.trim();
    }
  }
  return '';
}

export function extractFapiaoFromXmlDoc(doc, filename = '') {
  const inv = createEmptyInvoice(filename);
  if (!doc) return inv;

  // Scope header / basic-info blocks before falling back to generic Code / Amount tags
  const headerScope =
    firstByLocalName(doc, 'Header') ||
    firstByLocalName(doc, 'BasicInformation') ||
    firstByLocalName(doc, 'EInvoiceData') ||
    doc;
  const basicScope =
    firstByLocalName(doc, 'BasicInformation') ||
    firstByLocalName(doc, 'EInvoiceData') ||
    doc;

  inv.invoiceType = pickXmlText(headerScope, [
    'InvoiceType', 'InvType', 'GeneralOrSpecialVAT', 'HeaderTitle', 'TypeName',
  ]) || pickXmlText(doc, [
    'InvoiceType', 'InvType', 'GeneralOrSpecialVAT', 'HeaderTitle', 'Title', 'TypeName',
  ]);
  inv.invoiceNumber = pickXmlText(headerScope, [
    'InvoiceNo', 'InvoiceNumber', 'Fphm', 'EInvoiceNumber', 'InvNo', 'DigitalInvoiceNumber',
  ]) || pickXmlText(doc, [
    'InvoiceNo', 'InvoiceNumber', 'Fphm', 'EInvoiceNumber', 'InvNo', 'DigitalInvoiceNumber', 'Number',
  ]);
  inv.invoiceCode =
    pickXmlText(headerScope, ['InvoiceCode', 'Fpdm', 'InvCode']) ||
    pickXmlText(doc, ['InvoiceCode', 'Fpdm', 'InvCode']) ||
    pickXmlText(headerScope, ['Code']);
  inv.issueDate = pickXmlText(basicScope, [
    'IssueDate', 'IssueTime', 'Kprq', 'BillingDate', 'InvoiceDate', 'InvoicingDate', 'Date',
  ]) || pickXmlText(doc, [
    'IssueDate', 'IssueTime', 'Kprq', 'BillingDate', 'Date', 'InvoiceDate', 'InvoicingDate',
  ]);

  // Buyer & Seller blocks (supports standard Chinese Tax Bureau EInvoice XML, OFD CustomDatas, and airline/rail XML)
  const buyerNode = firstByLocalName(doc, 'Buyer') || firstByLocalName(doc, 'BuyerInfo') || firstByLocalName(doc, 'Purchaser');
  if (buyerNode) {
    inv.buyerName = pickXmlText(buyerNode, ['BuyerName', 'Name', 'Title', 'GmfMc']) || buyerNode.getAttribute('BuyerName') || '';
    inv.buyerTaxId = pickXmlText(buyerNode, ['BuyerTaxID', 'BuyerTaxNo', 'TaxID', 'TaxNo', 'IdNum', 'GmfNsrsbh']) || buyerNode.getAttribute('BuyerTaxID') || '';
  }
  if (!inv.buyerName) inv.buyerName = pickXmlText(doc, ['BuyerName', 'GmfMc', 'PurchaserName', 'PassengerName']);
  if (!inv.buyerTaxId) inv.buyerTaxId = pickXmlText(doc, ['BuyerTaxID', 'BuyerTaxNo', 'GmfNsrsbh', 'PurchaserTaxID']);

  const sellerNode = firstByLocalName(doc, 'Seller') || firstByLocalName(doc, 'SellerInfo') || firstByLocalName(doc, 'Issuer');
  if (sellerNode) {
    inv.sellerName = pickXmlText(sellerNode, ['SellerName', 'Name', 'Title', 'XsfMc']) || sellerNode.getAttribute('SellerName') || '';
    inv.sellerTaxId = pickXmlText(sellerNode, ['SellerTaxID', 'SellerTaxNo', 'TaxID', 'TaxNo', 'IdNum', 'XsfNsrsbh']) || sellerNode.getAttribute('SellerTaxID') || '';
  }
  if (!inv.sellerName) inv.sellerName = pickXmlText(doc, ['SellerName', 'XsfMc', 'IssuerName', 'CarrierName']);
  if (!inv.sellerTaxId) inv.sellerTaxId = pickXmlText(doc, ['SellerTaxID', 'SellerTaxNo', 'XsfNsrsbh', 'IssuerTaxID']);

  // Amounts (prefer specific totals or BasicInformation/EInvoiceData scope before generic Amount/Tax)
  const subRaw =
    pickXmlText(basicScope, ['TotalAmWithoutTax', 'TaxExclusiveTotalAmount', 'TotalAmount', 'Hjje', 'Fare']) ||
    pickXmlText(doc, ['TotalAmWithoutTax', 'TaxExclusiveTotalAmount', 'TotalAmount', 'Hjje', 'Fare']) ||
    pickXmlText(basicScope, ['Amount']);
  const taxRaw =
    pickXmlText(basicScope, ['TotalTaxAm', 'TaxTotalAmount', 'TotalTax', 'Hjse', 'TaxAmount']) ||
    pickXmlText(doc, ['TotalTaxAm', 'TaxTotalAmount', 'TotalTax', 'Hjse', 'TaxAmount']) ||
    pickXmlText(basicScope, ['Tax']);
  const totRaw =
    pickXmlText(basicScope, ['TotalTax-includedAmount', 'TaxInclusiveTotalAmount', 'TotalInFigures', 'Jshj', 'GrandTotal', 'TotalPrice']) ||
    pickXmlText(doc, ['TotalTax-includedAmount', 'TaxInclusiveTotalAmount', 'TotalInFigures', 'Jshj', 'GrandTotal', 'TotalPrice']);

  inv.subtotal = parseAmount(subRaw);
  inv.tax = parseAmount(taxRaw);
  inv.total = parseAmount(totRaw);
  if (!inv.total && (inv.subtotal || inv.tax)) {
    inv.total = Number((inv.subtotal + inv.tax).toFixed(2));
  }
  if (!inv.subtotal && inv.total) {
    inv.subtotal = Number(Math.max(0, inv.total - inv.tax).toFixed(2));
  }

  // Items
  const itemNames = [];
  const itemNodes = [
    ...byLocalName(doc, 'ItemName'),
    ...byLocalName(doc, 'GoodsName'),
    ...byLocalName(doc, 'ProjectName'),
    ...byLocalName(doc, 'Xmmc'),
  ];
  for (const n of itemNodes) {
    const txt = (n.textContent || '').trim();
    if (txt && !itemNames.includes(txt)) itemNames.push(txt);
  }
  inv.itemDescription = itemNames.slice(0, 4).join('; ');

  // Flight / Train Itinerary fields
  const itinParts = [];
  const dep = pickXmlText(doc, ['DepartureStation', 'FromStation', 'Origin', 'DepCity', 'Departure']);
  const arr = pickXmlText(doc, ['ArrivalStation', 'ToStation', 'Destination', 'ArrCity', 'Arrival']);
  const trainNo = pickXmlText(doc, ['TrainNumber', 'TrainNo', 'FlightNumber', 'FlightNo']);
  const travelDate = pickXmlText(doc, ['TravelDate', 'FlightDate', 'DepartureDate', 'BoardDate']);
  const passenger = pickXmlText(doc, ['PassengerName', 'TravelerName', 'NameOfPassenger']);
  if (trainNo) itinParts.push(trainNo);
  if (dep || arr) itinParts.push(`${dep || '?'} -> ${arr || '?'}`);
  if (travelDate) itinParts.push(travelDate);
  if (passenger && passenger !== inv.buyerName) itinParts.push(passenger);
  inv.itinerary = itinParts.join(' | ');

  inv.remarks = pickXmlText(doc, ['Remark', 'Remarks', 'Note', 'Bz']);

  // Also check OFD CustomData key/value pairs (<CustomData Name="...">value</CustomData>)
  const customNodes = byLocalName(doc, 'CustomData');
  for (const cn of customNodes) {
    const key = (cn.getAttribute('Name') || '').trim();
    const val = (cn.textContent || '').trim();
    if (!key || !val) continue;
    const lk = key.toLowerCase();
    if (!inv.invoiceNumber && (lk.includes('invoiceno') || lk.includes('invoicenumber') || key.includes('发票号码'))) inv.invoiceNumber = val;
    if (!inv.invoiceCode && (lk.includes('invoicecode') || key.includes('发票代码'))) inv.invoiceCode = val;
    if (!inv.issueDate && (lk.includes('date') || key.includes('开票日期'))) inv.issueDate = val;
    if (!inv.buyerName && (lk.includes('buyername') || key.includes('购买方名称'))) inv.buyerName = val;
    if (!inv.buyerTaxId && (lk.includes('buyertax') || key.includes('购买方税号'))) inv.buyerTaxId = val;
    if (!inv.sellerName && (lk.includes('sellername') || key.includes('销售方名称'))) inv.sellerName = val;
    if (!inv.sellerTaxId && (lk.includes('sellertax') || key.includes('销售方税号'))) inv.sellerTaxId = val;
    if (!inv.total && (lk.includes('total') || key.includes('价税合计'))) inv.total = parseAmount(val);
  }

  return inv;
}

function mergeInvoiceData(base, patch) {
  if (!patch) return base;
  const out = { ...base };
  const strFields = [
    'invoiceType', 'invoiceNumber', 'invoiceCode', 'issueDate',
    'buyerName', 'buyerTaxId', 'sellerName', 'sellerTaxId',
    'itemDescription', 'itinerary', 'remarks',
  ];
  for (const k of strFields) {
    if (!out[k] && patch[k]) out[k] = patch[k];
  }
  if (!out.subtotal && patch.subtotal) out.subtotal = patch.subtotal;
  if (!out.tax && patch.tax) out.tax = patch.tax;
  if (!out.total && patch.total) out.total = patch.total;
  if (!out.total && (out.subtotal || out.tax)) {
    out.total = Number((out.subtotal + out.tax).toFixed(2));
  }
  return out;
}

function extractFapiaoFromPlainText(allText, filename = '') {
  const inv = createEmptyInvoice(filename);
  const text = String(allText || '');
  if (!text.trim()) return inv;

  const flat = text.replace(/\r/g, '\n');

  const numMatch = flat.match(/发票号码[：:\s]*([0-9]{8,22})/) || flat.match(/Invoice\s*(?:No\.?|Number)[：:\s]*([A-Za-z0-9\-]{6,24})/i);
  if (numMatch) inv.invoiceNumber = numMatch[1].trim();

  const codeMatch = flat.match(/发票代码[：:\s]*([0-9]{10,14})/);
  if (codeMatch) inv.invoiceCode = codeMatch[1].trim();

  const dateMatch =
    flat.match(/开票日期[：:\s]*([0-9]{4}\s*年\s*[0-9]{1,2}\s*月\s*[0-9]{1,2}\s*日?)/) ||
    flat.match(/开票日期[：:\s]*([0-9]{4}[-/.][0-9]{1,2}[-/.][0-9]{1,2})/) ||
    flat.match(/([0-9]{4}年[0-9]{1,2}月[0-9]{1,2}日)/);
  if (dateMatch) inv.issueDate = dateMatch[1].replace(/\s+/g, '');

  // Tax IDs (15-20 alphanumeric uppercase)
  const taxIds = [];
  const taxRe = /(?:统一社会信用代码|纳税人识别号)[\/／纳税人识别号：:\s]*([0-9A-Z]{15,20})/g;
  let tm;
  while ((tm = taxRe.exec(flat)) !== null) {
    if (!taxIds.includes(tm[1])) taxIds.push(tm[1]);
  }
  if (taxIds[0]) inv.buyerTaxId = taxIds[0];
  if (taxIds[1]) inv.sellerTaxId = taxIds[1];

  // Names
  const buyerMatch = flat.match(/购买方[^\n]{0,16}?名称[：:\s]*([^\n\r]{2,60})/) || flat.match(/购\s*名\s*称[：:\s]*([^\n\r]{2,60})/);
  if (buyerMatch) inv.buyerName = buyerMatch[1].trim();
  const sellerMatch = flat.match(/销售方[^\n]{0,16}?名称[：:\s]*([^\n\r]{2,60})/) || flat.match(/销\s*名\s*称[：:\s]*([^\n\r]{2,60})/);
  if (sellerMatch) inv.sellerName = sellerMatch[1].trim();

  // Total (价税合计 / 小写)
  const totalMatch =
    flat.match(/(?:价税合计|小写)[^\n0-9¥￥]{0,16}[¥￥]?\s*([0-9,]+\.[0-9]{2})/) ||
    flat.match(/[¥￥]\s*([0-9,]+\.[0-9]{2})/);
  if (totalMatch) inv.total = parseAmount(totalMatch[1]);

  const subMatch = flat.match(/合\s*计[^\n0-9¥￥]{0,12}[¥￥]?\s*([0-9,]+\.[0-9]{2})/);
  if (subMatch) inv.subtotal = parseAmount(subMatch[1]);

  const taxAmtMatch = flat.match(/税\s*额[^\n0-9¥￥]{0,12}[¥￥]?\s*([0-9,]+\.[0-9]{2})/);
  if (taxAmtMatch) inv.tax = parseAmount(taxAmtMatch[1]);

  if (!inv.subtotal && inv.total) {
    inv.subtotal = Number(Math.max(0, inv.total - inv.tax).toFixed(2));
  }

  // Item line (e.g. *餐饮服务*餐费 or *航空运输*机票)
  const itemMatch = flat.match(/(\*[^*\n]{1,20}\*[^\n\r\t]{1,40})/);
  if (itemMatch) inv.itemDescription = itemMatch[1].trim();

  // Train/flight itinerary
  const railMatch = flat.match(/([GDZKTCLY][0-9]{1,4})\s*次?/) || flat.match(/航班号[：:\s]*([A-Z0-9]{4,8})/);
  if (railMatch) inv.itinerary = railMatch[1];

  return inv;
}

function buildVisualPageForXmlInvoice(inv, filename) {
  // Standard Chinese e-Fapiao landscape ratio: 210mm x 140mm
  const widthMm = 210;
  const heightMm = 140;
  const texts = [];
  const paths = [
    { x: 10, y: 10, w: 190, h: 120, stroke: '#b91c1c', lineWidth: 0.6 },
    { x: 12, y: 28, w: 186, h: 98, stroke: '#b91c1c', lineWidth: 0.35 },
    { x: 12, y: 52, w: 186, h: 0.2, stroke: '#b91c1c', lineWidth: 0.3 },
    { x: 12, y: 94, w: 186, h: 0.2, stroke: '#b91c1c', lineWidth: 0.3 },
    { x: 12, y: 106, w: 186, h: 0.2, stroke: '#b91c1c', lineWidth: 0.3 },
  ];

  const addText = (x, y, text, sizeMm, color = '#1f2937', bold = false) => {
    if (!text) return;
    texts.push({ x, y, text: String(text), sizeMm, color, bold });
  };

  addText(64, 20, inv.invoiceType || '电子发票 (Electronic Invoice)', 5.6, '#b91c1c', true);
  addText(134, 16, inv.invoiceNumber ? `发票号码: ${inv.invoiceNumber}` : `File: ${filename}`, 3.1, '#111827', false);
  addText(134, 22, inv.issueDate ? `开票日期: ${inv.issueDate}` : '', 3.1, '#111827', false);
  if (inv.invoiceCode) addText(15, 22, `发票代码: ${inv.invoiceCode}`, 3.0, '#374151', false);

  addText(16, 36, `购买方 Buyer: ${inv.buyerName || '-'}`, 3.4, '#111827', true);
  addText(16, 44, `税号 Tax ID: ${inv.buyerTaxId || '-'}`, 3.1, '#374151', false);

  addText(108, 36, `销售方 Seller: ${inv.sellerName || '-'}`, 3.4, '#111827', true);
  addText(108, 44, `税号 Tax ID: ${inv.sellerTaxId || '-'}`, 3.1, '#374151', false);

  addText(16, 61, '项目名称 / Description', 3.1, '#b91c1c', true);
  addText(16, 70, inv.itemDescription || '(See XML details)', 3.4, '#111827', false);
  if (inv.itinerary) {
    addText(16, 80, `行程 Itinerary: ${inv.itinerary}`, 3.2, '#1d4ed8', false);
  }
  if (inv.remarks) {
    addText(16, 89, `备注 Remarks: ${inv.remarks.slice(0, 80)}`, 2.9, '#4b5563', false);
  }

  addText(16, 102, `合计金额 Subtotal: ¥${formatMoney(inv.subtotal)}`, 3.4, '#111827', false);
  addText(108, 102, `合计税额 Tax: ¥${formatMoney(inv.tax)}`, 3.4, '#111827', false);
  addText(16, 117, `价税合计 Total: ¥${formatMoney(inv.total)}`, 4.6, '#b91c1c', true);

  return {
    index: 0,
    widthMm,
    heightMm,
    widthPt: widthMm * MM_TO_PT,
    heightPt: heightMm * MM_TO_PT,
    texts,
    images: [],
    paths,
    plainText: texts.map((t) => t.text).join('\n'),
  };
}

export async function parseOfdArchive(uint8Array, filename = 'document.ofd') {
  const bytes = uint8Array instanceof Uint8Array ? uint8Array : new Uint8Array(uint8Array || 0);
  if (!bytes.length) throw new Error('Empty file');

  // Detect standalone XML e-Fapiao
  const headStr = decodeTextSmart(bytes.subarray(0, Math.min(bytes.length, 64))).trim();
  const isXmlFile = /\.xml$/i.test(filename) || headStr.startsWith('<?xml') || (headStr.startsWith('<') && !(bytes[0] === 0x50 && bytes[1] === 0x4b));
  if (isXmlFile) {
    const xmlText = decodeTextSmart(bytes);
    const doc = parseSafeXml(xmlText);
    const invoice = extractFapiaoFromXmlDoc(doc, filename);
    const page = buildVisualPageForXmlInvoice(invoice, filename);
    return {
      kind: 'xml-fapiao',
      filename,
      pages: [page],
      invoice,
      pageCount: 1,
      rawText: page.plainText,
    };
  }

  if (!window.JSZip) {
    throw new Error('Offline ZIP engine (JSZip) is unavailable');
  }

  const zip = await window.JSZip.loadAsync(bytes);
  const entryNames = Object.keys(zip.files);
  if (entryNames.length > MAX_ARCHIVE_ENTRIES) {
    throw new Error(`Archive has too many entries (${entryNames.length} > ${MAX_ARCHIVE_ENTRIES})`);
  }

  // Case-insensitive lookup map
  const entryMap = new Map();
  for (const name of entryNames) {
    entryMap.set(name.replace(/\\/g, '/').toLowerCase(), zip.files[name]);
  }

  let totalDecompressed = 0;
  const bytesCache = new Map();
  const xmlCache = new Map();

  async function readEntryBytes(relPath) {
    const key = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    if (bytesCache.has(key)) return bytesCache.get(key);
    const entry = entryMap.get(key);
    if (!entry || entry.dir) return null;
    const estSize = entry._data && typeof entry._data.uncompressedSize === 'number' ? entry._data.uncompressedSize : 0;
    if (estSize > MAX_MEMBER_BYTES) {
      throw new Error(`Archive member exceeds 32 MB safety limit: ${relPath}`);
    }
    const buf = await entry.async('uint8array');
    if (buf.byteLength > MAX_MEMBER_BYTES) {
      throw new Error(`Archive member exceeds 32 MB safety limit: ${relPath}`);
    }
    totalDecompressed += buf.byteLength;
    if (totalDecompressed > MAX_TOTAL_BYTES) {
      throw new Error('Archive decompressed size exceeds 96 MB safety limit');
    }
    bytesCache.set(key, buf);
    return buf;
  }

  async function readEntryXml(relPath) {
    const key = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    if (xmlCache.has(key)) return xmlCache.get(key);
    const buf = await readEntryBytes(relPath);
    if (!buf) return null;
    const doc = parseSafeXml(decodeTextSmart(buf));
    xmlCache.set(key, doc);
    return doc;
  }

  // 1. Parse OFD.xml
  const ofdDocXml = await readEntryXml('OFD.xml');
  if (!ofdDocXml) {
    throw new Error('Missing OFD.xml in archive');
  }

  const docRootEl = firstByLocalName(ofdDocXml, 'DocRoot');
  const docRootPath = normalizeZipPath('', docRootEl ? docRootEl.textContent.trim() : 'Doc_0/Document.xml');
  const docDir = dirnameOf(docRootPath);

  let invoice = extractFapiaoFromXmlDoc(ofdDocXml, filename);

  // 2. Parse Document.xml
  const docXml = await readEntryXml(docRootPath);
  if (!docXml) {
    throw new Error(`Missing Document.xml at ${docRootPath}`);
  }
  invoice = mergeInvoiceData(invoice, extractFapiaoFromXmlDoc(docXml, filename));

  const commonData = firstByLocalName(docXml, 'CommonData');
  const physBoxEl = firstByLocalName(commonData || docXml, 'PhysicalBox');
  const defaultBox = parseBox(physBoxEl ? physBoxEl.textContent : '') || { x: 0, y: 0, w: 210, h: 297 };

  // 3. Parse PublicRes & DocumentRes for images and fonts
  const mediaMap = new Map(); // id -> { path, mime }
  const fontMap = new Map();  // id -> name

  async function loadResFile(resPath) {
    const resXml = await readEntryXml(resPath);
    if (!resXml) return;
    const resDir = dirnameOf(resPath);
    const resRoot = resXml.documentElement;
    const baseLocAttr = resRoot ? (resRoot.getAttribute('BaseLoc') || '') : '';
    const baseDir = baseLocAttr ? normalizeZipPath(resDir, baseLocAttr) : resDir;

    for (const f of byLocalName(resXml, 'Font')) {
      const id = f.getAttribute('ID') || '';
      const name = f.getAttribute('FontName') || f.getAttribute('FamilyName') || '';
      if (id) fontMap.set(id, name);
    }

    for (const mm of byLocalName(resXml, 'MultiMedia')) {
      const id = mm.getAttribute('ID') || '';
      const formatAttr = mm.getAttribute('Format') || mm.getAttribute('format') || '';
      const fileEl = firstByLocalName(mm, 'MediaFile');
      const mediaRel = fileEl ? fileEl.textContent.trim() : '';
      if (id && mediaRel) {
        const fullPath = normalizeZipPath(baseDir, mediaRel);
        const mime = guessImageMime(fullPath, formatAttr);
        if (mime) mediaMap.set(id, { path: fullPath, mime, dataUrl: null });
      }
    }
  }

  for (const tag of ['PublicRes', 'DocumentRes']) {
    for (const el of byLocalName(commonData || docXml, tag)) {
      const loc = (el.textContent || '').trim();
      if (loc) {
        await loadResFile(normalizeZipPath(docDir, loc));
      }
    }
  }

  // 4. Inspect Attachments XML & any embedded invoice XMLs for e-Fapiao metadata (deduplicated)
  const scannedXmlPaths = new Set();
  const scanInvoiceXml = async (xmlPath) => {
    const key = String(xmlPath || '').replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
    if (!key || scannedXmlPaths.has(key)) return;
    scannedXmlPaths.add(key);
    try {
      const subXml = await readEntryXml(xmlPath);
      if (subXml) invoice = mergeInvoiceData(invoice, extractFapiaoFromXmlDoc(subXml, filename));
    } catch (_) {}
  };

  const attachLocEl = firstByLocalName(docXml, 'Attachments');
  if (attachLocEl && attachLocEl.textContent.trim()) {
    const attachXmlPath = normalizeZipPath(docDir, attachLocEl.textContent.trim());
    const attachDir = dirnameOf(attachXmlPath);
    try {
      const attachXml = await readEntryXml(attachXmlPath);
      if (attachXml) {
        for (const fl of byLocalName(attachXml, 'FileLoc')) {
          const fp = normalizeZipPath(attachDir, fl.textContent.trim());
          if (/\.xml$/i.test(fp)) {
            await scanInvoiceXml(fp);
          }
        }
      }
    } catch (_) {}
  }

  // Scan any remaining attachment XMLs (e.g. original_invoice.xml)
  for (const name of entryNames) {
    if (/\.xml$/i.test(name) && /invoice|fapiao|attach|custom/i.test(name)) {
      await scanInvoiceXml(name);
    }
  }

  // 4b. Parse CommonData <TemplatePage ID="..." BaseLoc="...">
  const templatePathMap = new Map(); // id -> zip path
  const templateLayerCache = new Map(); // id -> parsed layer object
  for (const tplEl of byLocalName(commonData || docXml, 'TemplatePage')) {
    const id = tplEl.getAttribute('ID') || '';
    const baseLoc = tplEl.getAttribute('BaseLoc') || '';
    if (id && baseLoc) {
      templatePathMap.set(id, normalizeZipPath(docDir, baseLoc));
    }
  }

  async function extractLayerFromXml(xmlRoot, fallbackBox) {
    const texts = [];
    const images = [];
    const paths = [];
    if (!xmlRoot) return { texts, images, paths };

    // Extract PathObjects (full AbbreviatedData + Stroke/Fill + CTM)
    for (const po of byLocalName(xmlRoot, 'PathObject')) {
      const b = parseBox(po.getAttribute('Boundary'));
      if (!b) continue;
      const strokeAttr = po.getAttribute('Stroke');
      const fillAttr = po.getAttribute('Fill');
      const doStroke = strokeAttr == null ? true : !/^(false|0)$/i.test(strokeAttr.trim());
      const doFill = fillAttr == null ? false : /^(true|1)$/i.test(fillAttr.trim());
      const strokeEl = firstByLocalName(po, 'StrokeColor');
      const fillEl = firstByLocalName(po, 'FillColor');
      const strokeColor = parseOfdColor(strokeEl, '#111111');
      const fillColor = parseOfdColor(fillEl, '#111111');
      const lw = parseFloat(po.getAttribute('LineWidth') || '0.35') || 0.35;
      const ctm = parseOfdCtm(po.getAttribute('CTM'));
      const abbrEl = firstByLocalName(po, 'AbbreviatedData');
      const commands = abbrEl ? parseAbbreviatedData(abbrEl.textContent, ctm) : [];
      paths.push({
        x: b.x,
        y: b.y,
        w: b.w,
        h: b.h,
        stroke: doStroke ? strokeColor : '',
        fill: doFill ? fillColor : '',
        lineWidth: lw,
        commands,
      });
    }

    // Extract ImageObjects (with optional CTM)
    for (const io of byLocalName(xmlRoot, 'ImageObject')) {
      const b = parseBox(io.getAttribute('Boundary'));
      const resId = io.getAttribute('ResourceID') || '';
      const ctm = parseOfdCtm(io.getAttribute('CTM'));
      const media = mediaMap.get(resId);
      if (b && media) {
        if (!media.dataUrl) {
          try {
            const imgBytes = await readEntryBytes(media.path);
            if (imgBytes && imgBytes.byteLength <= 8 * 1024 * 1024) {
              const candidate = `data:${media.mime};base64,${bytesToBase64(imgBytes)}`;
              media.dataUrl = safeImgSrc(candidate);
            }
          } catch (_) {}
        }
        if (media.dataUrl) {
          images.push({ x: b.x, y: b.y, w: b.w, h: b.h, ctm, dataUrl: media.dataUrl });
        }
      }
    }

    // Extract TextObjects with DeltaX / DeltaY expansion and CTM
    for (const to of byLocalName(xmlRoot, 'TextObject')) {
      const b = parseBox(to.getAttribute('Boundary')) || { x: 0, y: 0, w: fallbackBox.w, h: 10 };
      const sizeMm = parseFloat(to.getAttribute('Size') || '3.5') || 3.5;
      const fillEl = firstByLocalName(to, 'FillColor');
      const color = parseOfdColor(fillEl, '#111111');
      const fontId = to.getAttribute('Font') || '';
      const fontName = fontMap.get(fontId) || '';
      const bold = /bold|hei|黑体/i.test(fontName) || Number(to.getAttribute('Weight') || 400) >= 600;
      const ctm = parseOfdCtm(to.getAttribute('CTM'));

      const textCodes = byLocalName(to, 'TextCode');
      for (const tc of textCodes) {
        const txt = tc.textContent || '';
        if (!txt) continue;
        const tx = parseFloat(tc.getAttribute('X') || '0') || 0;
        const ty = parseFloat(tc.getAttribute('Y') || String(sizeMm)) || sizeMm;
        const dxArr = expandOfdDelta(tc.getAttribute('DeltaX'));
        const dyArr = expandOfdDelta(tc.getAttribute('DeltaY'));
        const [startX, startY] = applyOfdCtm(ctm, tx, ty);
        const absX = b.x + startX;
        const absY = b.y + startY;

        let glyphs = null;
        let localGlyphs = null;
        if (dxArr.length || dyArr.length) {
          const chars = Array.from(txt);
          glyphs = [];
          localGlyphs = [];
          let gx = tx;
          let gy = ty;
          for (let ci = 0; ci < chars.length; ci++) {
            const [cx, cy] = applyOfdCtm(ctm, gx, gy);
            glyphs.push({ ch: chars[ci], x: b.x + cx, y: b.y + cy });
            localGlyphs.push({ ch: chars[ci], x: gx, y: gy });
            if (ci < dxArr.length) gx += dxArr[ci];
            if (ci < dyArr.length) gy += dyArr[ci];
          }
        }

        texts.push({
          x: absX,
          y: absY,
          bx: b.x,
          by: b.y,
          lx: tx,
          ly: ty,
          ctm,
          text: txt,
          glyphs,
          localGlyphs,
          sizeMm,
          color,
          bold,
        });
      }
    }

    return { texts, images, paths };
  }

  async function getTemplateLayer(templateId, fallbackBox) {
    if (templateLayerCache.has(templateId)) return templateLayerCache.get(templateId);
    const tplPath = templatePathMap.get(templateId);
    if (!tplPath) return null;
    try {
      const tplXml = await readEntryXml(tplPath);
      if (!tplXml) return null;
      const layer = await extractLayerFromXml(tplXml, fallbackBox);
      templateLayerCache.set(templateId, layer);
      return layer;
    } catch (_) {
      return null;
    }
  }

  // 5. Parse Pages
  const pagesContainer = firstByLocalName(docXml, 'Pages') || docXml;
  const pageEls = byLocalName(pagesContainer, 'Page');
  const pages = [];
  const allPlainText = [];

  for (let pIdx = 0; pIdx < pageEls.length; pIdx++) {
    const pEl = pageEls[pIdx];
    const baseLoc = pEl.getAttribute('BaseLoc') || '';
    if (!baseLoc) continue;
    const pageXmlPath = normalizeZipPath(docDir, baseLoc);
    const pageXml = await readEntryXml(pageXmlPath);
    if (!pageXml) continue;

    const pBoxEl = firstByLocalName(pageXml, 'PhysicalBox');
    const pBox = parseBox(pBoxEl ? pBoxEl.textContent : '') || defaultBox;

    // Resolve <Template TemplateID="..." ZOrder="..."> references
    const bgLayers = [];
    const fgLayers = [];
    for (const tRef of byLocalName(pageXml, 'Template')) {
      const tid = tRef.getAttribute('TemplateID') || '';
      if (!tid) continue;
      const zOrder = (tRef.getAttribute('ZOrder') || 'Background').trim().toLowerCase();
      const tplLayer = await getTemplateLayer(tid, pBox);
      if (!tplLayer) continue;
      if (zOrder === 'foreground') fgLayers.push(tplLayer);
      else bgLayers.push(tplLayer);
    }

    const contentRoot = firstByLocalName(pageXml, 'Content') || pageXml;
    const bodyLayer = await extractLayerFromXml(contentRoot, pBox);
    const layers = [...bgLayers, bodyLayer, ...fgLayers];

    const texts = [];
    const images = [];
    const paths = [];
    for (const layer of layers) {
      texts.push(...layer.texts);
      images.push(...layer.images);
      paths.push(...layer.paths);
    }

    const plainText = buildPlainTextFromItems(texts);
    allPlainText.push(plainText);
    pages.push({
      index: pages.length,
      widthMm: pBox.w,
      heightMm: pBox.h,
      widthPt: pBox.w * MM_TO_PT,
      heightPt: pBox.h * MM_TO_PT,
      layers,
      texts,
      images,
      paths,
      plainText,
    });
  }

  if (!pages.length) {
    throw new Error('No renderable pages found in OFD archive');
  }

  const combinedText = allPlainText.join('\n');
  invoice = mergeInvoiceData(invoice, extractFapiaoFromPlainText(combinedText, filename));

  return {
    kind: 'ofd',
    filename,
    pages,
    invoice,
    pageCount: pages.length,
    rawText: combinedText,
  };
}

function loadImageElement(dataUrl) {
  return new Promise((resolve) => {
    const safe = safeImgSrc(dataUrl);
    if (!safe) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = safe;
  });
}

export async function renderOfdPageToCanvas(ofdDoc, pageIndex, canvas, scale = 1.0, dprOverride = null) {
  if (!ofdDoc || !ofdDoc.pages || !ofdDoc.pages[pageIndex]) return;
  const page = ofdDoc.pages[pageIndex];
  const seq = ++ofdRenderSeq;
  canvas._ofdRenderSeq = seq;

  const desiredDpr = dprOverride != null ? Number(dprOverride) : Math.min(window.devicePixelRatio || 1, 2);
  const cssW = Math.max(1, Math.round(page.widthPt * scale));
  const cssH = Math.max(1, Math.round(page.heightPt * scale));
  const dpr = clampCanvasScale(cssW, cssH, desiredDpr, 12_000_000, 4096);

  canvas.width = Math.max(1, Math.round(cssW * dpr));
  canvas.height = Math.max(1, Math.round(cssH * dpr));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  // Crisp paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, cssW, cssH);

  const mmToPx = MM_TO_PT * scale;
  const layers = page.layers && page.layers.length
    ? page.layers
    : [{ images: page.images || [], paths: page.paths || [], texts: page.texts || [] }];

  try {
    for (const layer of layers) {
      if (canvas._ofdRenderSeq !== seq) return;

      // 1. Images (with CTM matrix support and async cancellation guard)
      for (const im of layer.images || []) {
        const imgEl = await loadImageElement(im.dataUrl);
        if (canvas._ofdRenderSeq !== seq) return;
        if (!imgEl) continue;

        if (im.ctm && Math.abs(im.ctm[0] * im.ctm[3] - im.ctm[1] * im.ctm[2]) > 1e-6) {
          const [a, b, c, d, e, f] = im.ctm;
          ctx.save();
          if (im.w > 0 && im.h > 0) {
            ctx.beginPath();
            ctx.rect(im.x * mmToPx, im.y * mmToPx, im.w * mmToPx, im.h * mmToPx);
            ctx.clip();
          }
          ctx.translate(im.x * mmToPx, im.y * mmToPx);
          ctx.transform(a * mmToPx, b * mmToPx, c * mmToPx, d * mmToPx, e * mmToPx, f * mmToPx);
          ctx.drawImage(imgEl, 0, 0, 1, 1);
          ctx.restore();
        } else {
          ctx.drawImage(imgEl, im.x * mmToPx, im.y * mmToPx, im.w * mmToPx, im.h * mmToPx);
        }
      }

      if (canvas._ofdRenderSeq !== seq) return;

      // 2. Paths (full AbbreviatedData vector commands or synthetic box/line fallback)
      for (const p of layer.paths || []) {
        if (p.commands && p.commands.length) {
          const ox = p.x * mmToPx;
          const oy = p.y * mmToPx;
          ctx.beginPath();
          for (const cmd of p.commands) {
            if (cmd.op === 'M') {
              ctx.moveTo(ox + cmd.x * mmToPx, oy + cmd.y * mmToPx);
            } else if (cmd.op === 'L') {
              ctx.lineTo(ox + cmd.x * mmToPx, oy + cmd.y * mmToPx);
            } else if (cmd.op === 'Q') {
              ctx.quadraticCurveTo(
                ox + cmd.x1 * mmToPx,
                oy + cmd.y1 * mmToPx,
                ox + cmd.x2 * mmToPx,
                oy + cmd.y2 * mmToPx
              );
            } else if (cmd.op === 'B') {
              ctx.bezierCurveTo(
                ox + cmd.x1 * mmToPx,
                oy + cmd.y1 * mmToPx,
                ox + cmd.x2 * mmToPx,
                oy + cmd.y2 * mmToPx,
                ox + cmd.x3 * mmToPx,
                oy + cmd.y3 * mmToPx
              );
            } else if (cmd.op === 'C') {
              ctx.closePath();
            }
          }
          if (p.fill) {
            ctx.fillStyle = p.fill;
            ctx.fill();
          }
          if (p.stroke) {
            ctx.strokeStyle = p.stroke;
            ctx.lineWidth = Math.max(0.5, (p.lineWidth || 0.35) * mmToPx);
            ctx.stroke();
          }
        } else {
          if (p.fill) {
            ctx.fillStyle = p.fill;
            ctx.fillRect(p.x * mmToPx, p.y * mmToPx, p.w * mmToPx, p.h * mmToPx);
          }
          if (p.stroke) {
            ctx.strokeStyle = p.stroke;
            ctx.lineWidth = Math.max(0.6, (p.lineWidth || 0.35) * mmToPx);
            if (p.h <= 0.5) {
              ctx.beginPath();
              ctx.moveTo(p.x * mmToPx, p.y * mmToPx);
              ctx.lineTo((p.x + p.w) * mmToPx, p.y * mmToPx);
              ctx.stroke();
            } else if (p.w <= 0.5) {
              ctx.beginPath();
              ctx.moveTo(p.x * mmToPx, p.y * mmToPx);
              ctx.lineTo(p.x * mmToPx, (p.y + p.h) * mmToPx);
              ctx.stroke();
            } else {
              ctx.strokeRect(p.x * mmToPx, p.y * mmToPx, p.w * mmToPx, p.h * mmToPx);
            }
          }
        }
      }

      // 3. Text runs (per-glyph DeltaX/DeltaY positioning and CTM matrix when available)
      ctx.textBaseline = 'alphabetic';
      for (const t of layer.texts || []) {
        const fontPx = Math.max(6, t.sizeMm * mmToPx);
        ctx.font = `${t.bold ? '600 ' : ''}${fontPx.toFixed(1)}px "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, sans-serif`;
        ctx.fillStyle = t.color || '#111111';
        if (t.ctm && Math.abs(t.ctm[0] * t.ctm[3] - t.ctm[1] * t.ctm[2]) > 1e-6) {
          const [a, b, c, d, e, f] = t.ctm;
          ctx.save();
          ctx.translate(((t.bx || 0) + e) * mmToPx, ((t.by || 0) + f) * mmToPx);
          ctx.transform(a, b, c, d, 0, 0);
          if (t.localGlyphs && t.localGlyphs.length) {
            for (const g of t.localGlyphs) {
              ctx.fillText(g.ch, g.x * mmToPx, g.y * mmToPx);
            }
          } else {
            ctx.fillText(t.text, (t.lx || 0) * mmToPx, (t.ly || 0) * mmToPx);
          }
          ctx.restore();
        } else if (t.glyphs && t.glyphs.length) {
          for (const g of t.glyphs) {
            ctx.fillText(g.ch, g.x * mmToPx, g.y * mmToPx);
          }
        } else {
          ctx.fillText(t.text, t.x * mmToPx, t.y * mmToPx);
        }
      }
    }
  } finally {
    ctx.restore();
  }
}

export async function exportOfdToPdfBytes(ofdDoc) {
  if (!window.PDFLib) throw new Error('PDFLib is unavailable');
  if (!ofdDoc || !ofdDoc.pages || !ofdDoc.pages.length) throw new Error('No OFD pages to export');

  const pdfDoc = await window.PDFLib.PDFDocument.create();
  pdfDoc.setTitle(ofdDoc.filename || 'Converted OFD');
  pdfDoc.setCreator('PDF-OFD Pro Mobile');

  const offscreen = document.createElement('canvas');
  try {
    for (let i = 0; i < ofdDoc.pages.length; i++) {
      const pg = ofdDoc.pages[i];
      const exportScale = Math.min(
        2.0,
        4096 / Math.max(1, pg.widthPt, pg.heightPt),
        Math.sqrt(12_000_000 / Math.max(1, pg.widthPt * pg.heightPt))
      );
      await renderOfdPageToCanvas(ofdDoc, i, offscreen, exportScale, 1);
      const pngDataUrl = offscreen.toDataURL('image/png');
      const pngImage = await pdfDoc.embedPng(pngDataUrl);
      const pdfPage = pdfDoc.addPage([pg.widthPt, pg.heightPt]);
      pdfPage.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: pg.widthPt,
        height: pg.heightPt,
      });
    }
  } finally {
    offscreen.width = 0;
    offscreen.height = 0;
  }

  return await pdfDoc.save();
}

/* ---------- Persistent Chinese e-Fapiao Ledger ---------- */

export function loadFapiaoLedger() {
  try {
    const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function saveFapiaoLedger(list) {
  const safeList = Array.isArray(list) ? list : [];
  try {
    localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(safeList));
    return true;
  } catch (_) {
    return false;
  }
}

export function addFapiaoToLedger(invoice) {
  const ledger = loadFapiaoLedger();
  const invNum = String(invoice.invoiceNumber || '').trim();
  const invCode = String(invoice.invoiceCode || '').trim();

  const isDup = ledger.some((existing) => {
    if (invNum && existing.invoiceNumber) {
      return existing.invoiceNumber === invNum && (!invCode || !existing.invoiceCode || existing.invoiceCode === invCode);
    }
    return (
      existing.sellerName === (invoice.sellerName || '') &&
      existing.issueDate === (invoice.issueDate || '') &&
      Number(existing.total || 0) === Number(invoice.total || 0) &&
      existing.sourceFile === (invoice.sourceFile || '')
    );
  });

  if (isDup) {
    return { added: false, duplicate: true, item: null, ledger };
  }

  const item = {
    id: `fp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    addedAt: new Date().toISOString(),
    sourceFile: String(invoice.sourceFile || ''),
    invoiceType: String(invoice.invoiceType || ''),
    invoiceNumber: invNum,
    invoiceCode: invCode,
    issueDate: String(invoice.issueDate || ''),
    buyerName: String(invoice.buyerName || ''),
    buyerTaxId: String(invoice.buyerTaxId || ''),
    sellerName: String(invoice.sellerName || ''),
    sellerTaxId: String(invoice.sellerTaxId || ''),
    subtotal: Number(invoice.subtotal || 0),
    tax: Number(invoice.tax || 0),
    total: Number(invoice.total || 0),
    itemDescription: String(invoice.itemDescription || ''),
    itinerary: String(invoice.itinerary || ''),
  };

  ledger.unshift(item);
  const saved = saveFapiaoLedger(ledger);
  return { added: saved, duplicate: false, saved, item: saved ? item : null, ledger };
}

export function deleteFapiaoFromLedger(id) {
  const next = loadFapiaoLedger().filter((x) => x.id !== id);
  return saveFapiaoLedger(next);
}

export function clearFapiaoLedger() {
  return saveFapiaoLedger([]);
}

export function getFapiaoLedgerTotals(ledger) {
  const list = Array.isArray(ledger) ? ledger : [];
  let subtotal = 0;
  let tax = 0;
  let total = 0;
  for (const item of list) {
    subtotal += Number(item.subtotal || 0);
    tax += Number(item.tax || 0);
    total += Number(item.total || 0);
  }
  return {
    count: list.length,
    subtotal: Number(subtotal.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    total: Number(total.toFixed(2)),
  };
}

function csvCell(val, isNumeric = false) {
  if (isNumeric) {
    return formatMoney(val);
  }
  let s = String(val == null ? '' : val);
  // Guard Excel formula / tab / CR injection before and after newline flattening
  if (/^[\t\r=+\-@]/.test(s)) s = `'${s}`;
  s = s.replace(/\r\n|\r|\n/g, ' ');
  if (/^[\t\r=+\-@]/.test(s)) s = `'${s}`;
  if (/[",]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportLedgerToCsv(ledger) {
  const list = Array.isArray(ledger) ? ledger : [];
  const totals = getFapiaoLedgerTotals(list);
  const headers = [
    'Invoice Number', 'Invoice Code', 'Issue Date', 'Buyer Name', 'Buyer Tax ID',
    'Seller Name', 'Seller Tax ID', 'Subtotal', 'Tax', 'Total', 'Description', 'Itinerary', 'Source File',
  ];
  const rows = [headers.join(',')];
  for (const r of list) {
    rows.push([
      csvCell(r.invoiceNumber),
      csvCell(r.invoiceCode),
      csvCell(r.issueDate),
      csvCell(r.buyerName),
      csvCell(r.buyerTaxId),
      csvCell(r.sellerName),
      csvCell(r.sellerTaxId),
      csvCell(r.subtotal, true),
      csvCell(r.tax, true),
      csvCell(r.total, true),
      csvCell(r.itemDescription),
      csvCell(r.itinerary),
      csvCell(r.sourceFile),
    ].join(','));
  }
  rows.push([
    csvCell('TOTAL'), '', '', '', '', '', csvCell(`${totals.count} invoices`),
    csvCell(totals.subtotal, true),
    csvCell(totals.tax, true),
    csvCell(totals.total, true),
    '', '', '',
  ].join(','));
  return `\uFEFF${rows.join('\r\n')}\r\n`;
}

export async function exportLedgerSummaryPdfBytes(ledger) {
  if (!window.PDFLib) throw new Error('PDFLib is unavailable');
  const list = Array.isArray(ledger) ? ledger : [];
  const totals = getFapiaoLedgerTotals(list);

  // Render A4 pages via high-DPI canvas so Chinese buyer/seller/item text renders cleanly offline
  const pageW = 595.28;
  const pageH = 841.89;
  const scale = 2;
  const rowsPerPage = 16;
  const pageCount = Math.max(1, Math.ceil(list.length / rowsPerPage));

  const pdfDoc = await window.PDFLib.PDFDocument.create();
  pdfDoc.setTitle('Fapiao Reimbursement Summary');
  pdfDoc.setCreator('PDF-OFD Pro Mobile');

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pageW * scale);
  canvas.height = Math.round(pageH * scale);
  const ctx = canvas.getContext('2d');

  try {
    for (let p = 0; p < pageCount; p++) {
      ctx.save();
      ctx.scale(scale, scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageW, pageH);

      // Header
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, pageW, 66);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
      ctx.fillText('Fapiao Reimbursement Summary / 发票报销汇总单', 32, 34);
      ctx.font = '400 10.5px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
      ctx.fillStyle = '#c7d2fe';
      ctx.fillText(
        `Generated ${new Date().toISOString().slice(0, 10)}   |   Invoices: ${totals.count}   |   Page ${p + 1} / ${pageCount}`,
        32,
        52
      );

      // Summary boxes
      const boxes = [
        { label: 'Subtotal / 不含税金额', val: `¥${formatMoney(totals.subtotal)}`, x: 32 },
        { label: 'Tax / 税额', val: `¥${formatMoney(totals.tax)}`, x: 212 },
        { label: 'Grand Total / 价税合计', val: `¥${formatMoney(totals.total)}`, x: 392 },
      ];
      for (const b of boxes) {
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(b.x, 82, 170, 44);
        ctx.strokeStyle = '#d1d5db';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, 82, 170, 44);
        ctx.fillStyle = '#4b5563';
        ctx.font = '500 9.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(b.label, b.x + 10, 99);
        ctx.fillStyle = '#111827';
        ctx.font = '700 14px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(b.val, b.x + 10, 118);
      }

      // Table header
      let y = 148;
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(32, y, 531, 24);
      ctx.fillStyle = '#111827';
      ctx.font = '700 9.5px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('#', 38, y + 16);
      ctx.fillText('Invoice # / 发票号码', 58, y + 16);
      ctx.fillText('Date / 日期', 176, y + 16);
      ctx.fillText('Seller / 销售方', 248, y + 16);
      ctx.fillText('Item / 项目', 384, y + 16);
      ctx.fillText('Total / 合计', 494, y + 16);
      y += 24;

      const slice = list.slice(p * rowsPerPage, (p + 1) * rowsPerPage);
      if (!slice.length) {
        ctx.fillStyle = '#6b7280';
        ctx.font = '400 11px "PingFang SC", sans-serif';
        ctx.fillText('No invoices in ledger.', 40, y + 28);
      } else {
        slice.forEach((item, idx) => {
          const rowH = 38;
          if (idx % 2 === 1) {
            ctx.fillStyle = '#f9fafb';
            ctx.fillRect(32, y, 531, rowH);
          }
          ctx.strokeStyle = '#e5e7eb';
          ctx.beginPath();
          ctx.moveTo(32, y + rowH);
          ctx.lineTo(563, y + rowH);
          ctx.stroke();

          ctx.fillStyle = '#111827';
          ctx.font = '400 9px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillText(String(p * rowsPerPage + idx + 1), 38, y + 16);
          ctx.fillText((item.invoiceNumber || '-').slice(0, 20), 58, y + 16);
          ctx.fillText((item.issueDate || '-').slice(0, 12), 176, y + 16);
          ctx.fillText((item.sellerName || '-').slice(0, 20), 248, y + 16);
          ctx.fillText((item.itemDescription || item.itinerary || '-').slice(0, 16), 384, y + 16);
          ctx.font = '700 9.5px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillText(`¥${formatMoney(item.total)}`, 494, y + 16);

          ctx.fillStyle = '#6b7280';
          ctx.font = '400 8px "PingFang SC", "Microsoft YaHei", sans-serif';
          if (item.buyerName) {
            ctx.fillText(`Buyer: ${item.buyerName.slice(0, 32)}`, 58, y + 30);
          }
          ctx.fillText(`Sub ¥${formatMoney(item.subtotal)} | Tax ¥${formatMoney(item.tax)}`, 384, y + 30);
          y += rowH;
        });
      }

      // Footer
      ctx.fillStyle = '#6b7280';
      ctx.font = '400 8.5px -apple-system, sans-serif';
      ctx.fillText('PDF-OFD Pro Mobile · 100% Local Offline Export', 32, pageH - 22);
      ctx.restore();

      const png = await pdfDoc.embedPng(canvas.toDataURL('image/png'));
      const pdfPage = pdfDoc.addPage([pageW, pageH]);
      pdfPage.drawImage(png, { x: 0, y: 0, width: pageW, height: pageH });
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }

  return await pdfDoc.save();
}
