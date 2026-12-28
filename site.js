/* PDF-OFD Pro Website: 108-Language Switcher (Lazy-Loaded Packs + Auto RTL), Interactive Preview, OS Highlight & SHA-256 Copy */
(function () {
  var lang = 'en';
  var hasAppliedInitialLang = false;
  var allLangPillsExpanded = false;
  var macArch = null;
  var isWechatBrowser = /MicroMessenger/i.test(navigator.userAgent || '');
  var wechatBannerDismissed = false;
  var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true, sd: true, he: true };
  var FEATURED_PILLS = {
    en: true, 'zh-Hans': true, 'zh-Hant': true, yue: true, es: true,
    pt: true, fr: true, de: true, it: true, ru: true,
    ja: true, ko: true, ar: true, hi: true, bn: true,
    id: true, vi: true, th: true, tr: true, sw: true
  };
  var LANG_META = {
    'en': { short: 'EN', label: 'English', en: 'English' },
    'zh-Hans': { short: '简体', label: '简体中文', en: 'Chinese Simplified', aliases: 'mandarin zhongwen putonghua jianti' },
    'zh-Hant': { short: '繁體', label: '繁體中文', en: 'Chinese Traditional', aliases: 'mandarin zhongwen fantizi fanti' },
    'yue': { short: '粵', label: '粵語', en: 'Cantonese', aliases: 'chinese yueyu guangdonghua' },
    'es': { short: 'ES', label: 'Español', en: 'Spanish', aliases: 'castellano espanol' },
    'pt': { short: 'PT', label: 'Português', en: 'Portuguese', aliases: 'portugues brazil brasil' },
    'fr': { short: 'FR', label: 'Français', en: 'French', aliases: 'francais' },
    'de': { short: 'DE', label: 'Deutsch', en: 'German', aliases: 'deutsch' },
    'it': { short: 'IT', label: 'Italiano', en: 'Italian', aliases: 'italiano' },
    'nl': { short: 'NL', label: 'Nederlands', en: 'Dutch', aliases: 'flemish nederlands' },
    'sv': { short: 'SV', label: 'Svenska', en: 'Swedish', aliases: 'svenska' },
    'da': { short: 'DA', label: 'Dansk', en: 'Danish', aliases: 'dansk' },
    'no': { short: 'NO', label: 'Norsk', en: 'Norwegian', aliases: 'bokmal nynorsk norsk' },
    'fi': { short: 'FI', label: 'Suomi', en: 'Finnish', aliases: 'suomi' },
    'is': { short: 'IS', label: 'Íslenska', en: 'Icelandic', aliases: 'islenska' },
    'ga': { short: 'GA', label: 'Gaeilge', en: 'Irish', aliases: 'gaelic gaeilge' },
    'ca': { short: 'CA', label: 'Català', en: 'Catalan', aliases: 'valencian catala' },
    'eu': { short: 'EU', label: 'Euskara', en: 'Basque', aliases: 'euskara' },
    'gl': { short: 'GL', label: 'Galego', en: 'Galician', aliases: 'galego' },
    'mt': { short: 'MT', label: 'Malti', en: 'Maltese', aliases: 'malti' },
    'pl': { short: 'PL', label: 'Polski', en: 'Polish', aliases: 'polski' },
    'cs': { short: 'CS', label: 'Čeština', en: 'Czech', aliases: 'cestina' },
    'sk': { short: 'SK', label: 'Slovenčina', en: 'Slovak', aliases: 'slovencina' },
    'hu': { short: 'HU', label: 'Magyar', en: 'Hungarian', aliases: 'magyar' },
    'ro': { short: 'RO', label: 'Română', en: 'Romanian', aliases: 'moldovan romana' },
    'bg': { short: 'BG', label: 'Български', en: 'Bulgarian', aliases: 'balgarski bulgarski' },
    'hr': { short: 'HR', label: 'Hrvatski', en: 'Croatian', aliases: 'hrvatski' },
    'bs': { short: 'BS', label: 'Bosanski', en: 'Bosnian', aliases: 'bosanski' },
    'sl': { short: 'SL', label: 'Slovenščina', en: 'Slovenian', aliases: 'slovene slovenscina' },
    'sr': { short: 'SR', label: 'Srpski', en: 'Serbian', aliases: 'srpski' },
    'mk': { short: 'MK', label: 'Македонски', en: 'Macedonian', aliases: 'makedonski' },
    'sq': { short: 'SQ', label: 'Shqip', en: 'Albanian', aliases: 'shqip' },
    'lt': { short: 'LT', label: 'Lietuvių', en: 'Lithuanian', aliases: 'lietuviu' },
    'lv': { short: 'LV', label: 'Latviešu', en: 'Latvian', aliases: 'latviesu' },
    'et': { short: 'ET', label: 'Eesti', en: 'Estonian', aliases: 'eesti' },
    'el': { short: 'EL', label: 'Ελληνικά', en: 'Greek', aliases: 'ellinika hellenic' },
    'tr': { short: 'TR', label: 'Türkçe', en: 'Turkish', aliases: 'turkce' },
    'az': { short: 'AZ', label: 'Azərbaycanca', en: 'Azerbaijani', aliases: 'azeri azerbaycanca' },
    'uz': { short: 'UZ', label: 'Oʻzbek', en: 'Uzbek', aliases: 'ozbek uzbekcha' },
    'kk': { short: 'KK', label: 'Қазақша', en: 'Kazakh', aliases: 'qazaqsha' },
    'ky': { short: 'KY', label: 'Кыргызча', en: 'Kyrgyz', aliases: 'kirghiz kyrgyzcha' },
    'tg': { short: 'TG', label: 'Тоҷикӣ', en: 'Tajik', aliases: 'tojiki' },
    'tk': { short: 'TK', label: 'Türkmençe', en: 'Turkmen', aliases: 'turkmence' },
    'mn': { short: 'MN', label: 'Монгол', en: 'Mongolian', aliases: 'mongol' },
    'ka': { short: 'KA', label: 'ქართული', en: 'Georgian', aliases: 'kartuli' },
    'hy': { short: 'HY', label: 'Հայերեն', en: 'Armenian', aliases: 'hayeren' },
    'ku': { short: 'KU', label: 'Kurdî', en: 'Kurdish', aliases: 'kurmanji kurdi' },
    'ru': { short: 'RU', label: 'Русский', en: 'Russian', aliases: 'russkiy' },
    'ja': { short: 'JA', label: '日本語', en: 'Japanese', aliases: 'nihongo jp' },
    'ko': { short: 'KO', label: '한국어', en: 'Korean', aliases: 'hangul hangugeo kr' },
    'id': { short: 'ID', label: 'Bahasa Indonesia', en: 'Indonesian', aliases: 'bahasa indonesia' },
    'ms': { short: 'MS', label: 'Bahasa Melayu', en: 'Malay', aliases: 'bahasa melayu malaysian' },
    'jv': { short: 'JV', label: 'Basa Jawa', en: 'Javanese', aliases: 'basa jawa' },
    'su': { short: 'SU', label: 'Basa Sunda', en: 'Sundanese', aliases: 'basa sunda' },
    'tl': { short: 'TL', label: 'Tagalog', en: 'Filipino Tagalog', aliases: 'pilipino fil' },
    'ceb': { short: 'CEB', label: 'Binisaya', en: 'Cebuano', aliases: 'bisaya binisaya visayan' },
    'ilo': { short: 'ILO', label: 'Ilokano', en: 'Ilocano', aliases: 'ilokano iloko' },
    'hmn': { short: 'HMN', label: 'Hmoob', en: 'Hmong', aliases: 'hmoob miao' },
    'mi': { short: 'MI', label: 'Te Reo Māori', en: 'Maori', aliases: 'te reo maori' },
    'vi': { short: 'VI', label: 'Tiếng Việt', en: 'Vietnamese', aliases: 'tieng viet' },
    'th': { short: 'TH', label: 'ไทย', en: 'Thai', aliases: 'phasa thai' },
    'lo': { short: 'LO', label: 'ລາວ', en: 'Lao', aliases: 'laotian phasa lao' },
    'my': { short: 'MY', label: 'မြန်မာဘာသာ', en: 'Burmese Myanmar', aliases: 'myanmar' },
    'km': { short: 'KM', label: 'ខ្មែរ', en: 'Khmer Cambodian', aliases: 'cambodia' },
    'hi': { short: 'HI', label: 'हिन्दी', en: 'Hindi', aliases: 'indian' },
    'bho': { short: 'BHO', label: 'भोजपुरी', en: 'Bhojpuri', aliases: 'bhojpuri' },
    'mai': { short: 'MAI', label: 'मैथिली', en: 'Maithili', aliases: 'maithili' },
    'bn': { short: 'BN', label: 'বাংলা', en: 'Bengali Bangla', aliases: 'bangladesh' },
    'as': { short: 'AS', label: 'অসমীয়া', en: 'Assamese', aliases: 'asamiya' },
    'or': { short: 'OR', label: 'ଓଡ଼ିଆ', en: 'Odia Oriya', aliases: 'odia oriya' },
    'pa': { short: 'PA', label: 'ਪੰਜਾਬੀ', en: 'Punjabi Panjabi', aliases: 'punjabi panjabi' },
    'mr': { short: 'MR', label: 'मराठी', en: 'Marathi', aliases: 'marathi' },
    'gu': { short: 'GU', label: 'ગુજરાતી', en: 'Gujarati', aliases: 'gujarati' },
    'te': { short: 'TE', label: 'తెలుగు', en: 'Telugu', aliases: 'telugu' },
    'ta': { short: 'TA', label: 'தமிழ்', en: 'Tamil', aliases: 'tamil' },
    'kn': { short: 'KN', label: 'ಕನ್ನಡ', en: 'Kannada', aliases: 'kannada' },
    'ml': { short: 'ML', label: 'മലയാളം', en: 'Malayalam', aliases: 'malayalam' },
    'ne': { short: 'NE', label: 'नेपाली', en: 'Nepali Nepalese', aliases: 'nepali' },
    'si': { short: 'SI', label: 'සිංහල', en: 'Sinhala Sinhalese', aliases: 'sinhala' },
    'ar': { short: 'AR', label: 'العربية', en: 'Arabic', aliases: 'arabiya' },
    'fa': { short: 'FA', label: 'فارسی', en: 'Persian Farsi', aliases: 'dari iranian' },
    'ps': { short: 'PS', label: 'پښتو', en: 'Pashto Pushto', aliases: 'afghan' },
    'ur': { short: 'UR', label: 'اردو', en: 'Urdu', aliases: 'urdu' },
    'sd': { short: 'SD', label: 'سنڌي', en: 'Sindhi', aliases: 'sindhi' },
    'he': { short: 'HE', label: 'עברית', en: 'Hebrew', aliases: 'ivrit' },
    'af': { short: 'AF', label: 'Afrikaans', en: 'Afrikaans', aliases: 'afrikaans' },
    'sw': { short: 'SW', label: 'Kiswahili', en: 'Swahili', aliases: 'kiswahili' },
    'ha': { short: 'HA', label: 'Hausa', en: 'Hausa', aliases: 'hausa' },
    'yo': { short: 'YO', label: 'Yorùbá', en: 'Yoruba', aliases: 'yoruba' },
    'ig': { short: 'IG', label: 'Igbo', en: 'Igbo', aliases: 'igbo' },
    'ak': { short: 'AK', label: 'Twi', en: 'Akan Twi', aliases: 'fanti' },
    'wo': { short: 'WO', label: 'Wolof', en: 'Wolof', aliases: 'wolof' },
    'ln': { short: 'LN', label: 'Lingála', en: 'Lingala', aliases: 'lingala' },
    'lg': { short: 'LG', label: 'Luganda', en: 'Luganda Ganda', aliases: 'ganda' },
    'ny': { short: 'NY', label: 'Chichewa', en: 'Chichewa Nyanja', aliases: 'chewa' },
    'am': { short: 'AM', label: 'አማርኛ', en: 'Amharic', aliases: 'ethiopian' },
    'ti': { short: 'TI', label: 'ትግርኛ', en: 'Tigrinya', aliases: 'tigrigna' },
    'om': { short: 'OM', label: 'Afaan Oromoo', en: 'Oromo', aliases: 'afaan oromoo' },
    'so': { short: 'SO', label: 'Soomaali', en: 'Somali', aliases: 'soomaali' },
    'rw': { short: 'RW', label: 'Kinyarwanda', en: 'Kinyarwanda', aliases: 'rwandan' },
    'zu': { short: 'ZU', label: 'isiZulu', en: 'Zulu', aliases: 'isizulu' },
    'xh': { short: 'XH', label: 'isiXhosa', en: 'Xhosa', aliases: 'isixhosa' },
    'st': { short: 'ST', label: 'Sesotho', en: 'Sesotho Southern Sotho', aliases: 'sotho' },
    'sn': { short: 'SN', label: 'chiShona', en: 'Shona', aliases: 'chishona' },
    'mg': { short: 'MG', label: 'Malagasy', en: 'Malagasy', aliases: 'malagasy' },
    'ht': { short: 'HT', label: 'Kreyòl Ayisyen', en: 'Haitian Creole', aliases: 'kreyol ayisyen' },
    'qu': { short: 'QU', label: 'Runasimi', en: 'Quechua', aliases: 'runasimi' },
    'gn': { short: 'GN', label: 'Avañe\'ẽ', en: 'Guarani', aliases: 'avanee' }
  };

  window.__PDF_OFD_SITE_LANGS__ = window.__PDF_OFD_SITE_LANGS__ || {};

  var EN_PREVIEWS = {
    sign: {
      title: 'PDF Signing & Easy Signature Import',
      sub: 'Import a signature photo, draw, type, or PKCS#7 sign',
      badge: 'PKCS#7 Verified ✓',
      rows: [
        ['1. Import signature image (auto transparent background)', '1-Click'],
        ['2. Place anywhere on page & save in local vault', 'Local Vault'],
        ['3. Forensic redaction & AES-256 encryption', '0 Leaks']
      ],
      footRight: '100% Stored Locally'
    },
    translate: {
      title: 'Side-by-Side Bilingual Translation',
      sub: 'Preserves font sizing, cards, tables, and colors',
      badge: 'EN → 50+ Langs',
      origLbl: 'Original',
      trLbl: 'Translated',
      origText: 'CloudBite Bakery is a fast-growing bakery chain known for flaky French-style morning pastries and specialty lattes.',
      trText: 'CloudBite 面包店是一家快速发展的连锁面包店，以酥脆的法式早餐糕点和特色拿铁闻名。',
      footLeft: 'In-Place PDF · Bilingual Spread · Word (.docx)',
      footRight: '108 Native Languages'
    },
    grade: {
      title: 'Red-Pen Grading & 9 Subject Banks',
      sub: 'Toggleable IB, A-Levels & AP panels (IB default) · running tallies',
      badge: 'EVALUATE +4 ✓',
      rows: [
        ['Math & Logic', '∑ ∫ ∂ ∞ ≠ ≤ ≥ ∀ ∃ ∈ ⇒'],
        ['Science (Chem / Phys / Bio)', '⇌ ΔH Ω λ ℏ χ² CO₂ ATP'],
        ['Business / Econ / CS', 'ROCE SWOT STEEPLE O(n log n)']
      ],
      footLeft: 'Page Total: 18 / 20 · Doc Total: 46 / 50',
      footRight: '319 Crisp Vector Symbols'
    },
    fapiao: {
      title: 'Fapiao Reimbursement Ledger (3)',
      sub: 'Native OFD & PDF E-Invoices · Auto Duplicate Check',
      badge: 'Total ¥3,560.15',
      rows: [
        ['✈️ Air China · CA101 / CA112 (OFD)', '¥2,958.00'],
        ['🚕 Didi Mobility · Passenger Service (3%)', '¥258.85'],
        ['🚕 Didi Mobility · Passenger Service (3%)', '¥343.30']
      ],
      footLeft: 'Subtotal ¥3,542.61 · Tax ¥17.54',
      footRight: 'Export Excel · Word · PDF'
    }
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function foldSearch(s) {
    var str = String(s || '');
    if (str.normalize) {
      str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return str.toLowerCase();
  }

  function setSafeNoteHtml(el, htmlStr) {
    var tpl = document.createElement('template');
    tpl.innerHTML = String(htmlStr || '');
    var frag = document.createDocumentFragment();
    var ALLOWED_TAGS = { STRONG: true, B: true, CODE: true, A: true };
    var SAFE_HREF = /^(support|terms|privacy)\.html$/;
    function walk(node, parent) {
      for (var child = node.firstChild; child; child = child.nextSibling) {
        if (child.nodeType === 3) {
          parent.appendChild(document.createTextNode(child.nodeValue || ''));
        } else if (child.nodeType === 1) {
          var tag = child.tagName;
          if (hasOwn(ALLOWED_TAGS, tag)) {
            if (tag === 'A') {
              var href = (child.getAttribute('href') || '').trim();
              if (!SAFE_HREF.test(href)) {
                walk(child, parent);
                continue;
              }
              var a = document.createElement('a');
              a.setAttribute('href', href);
              walk(child, a);
              parent.appendChild(a);
            } else {
              var safeEl = document.createElement(tag.toLowerCase());
              walk(child, safeEl);
              parent.appendChild(safeEl);
            }
          } else {
            walk(child, parent);
          }
        }
      }
    }
    walk(tpl.content, frag);
    el.textContent = '';
    el.appendChild(frag);
  }

  function getPack(code) {
    if (!code || code === 'en' || !hasOwn(window.__PDF_OFD_SITE_LANGS__, code)) return null;
    return window.__PDF_OFD_SITE_LANGS__[code] || null;
  }

  function getPreviewData(key) {
    var pack = getPack(lang);
    var p = pack && pack.previews && pack.previews[key];
    return p || EN_PREVIEWS[key];
  }

  var PREVIEWS = {
    sign: function () {
      var d = getPreviewData('sign');
      return (
        '<div class="p-head"><div><div class="p-title">' + escHtml(d.title) + '</div><div class="p-sub">' + escHtml(d.sub) + '</div></div><span class="stamp-green">' + escHtml(d.badge) + '</span></div>' +
        '<div class="p-box">' +
          d.rows.map(function (r) {
            return '<div class="p-row"><span>' + escHtml(r[0]) + '</span><strong>' + escHtml(r[1]) + '</strong></div>';
          }).join('') +
        '</div>' +
        '<div class="p-foot"><svg width="116" height="24" viewBox="0 0 160 36" fill="none" aria-hidden="true"><path d="M8 26 C14 7, 20 7, 22 24 C25 13, 33 6, 37 22 C41 16, 47 13, 52 19 C57 25, 65 9, 71 19 C76 26, 85 11, 95 17 C106 23, 122 14, 148 16" stroke="#1e3a8a" stroke-width="2.2" stroke-linecap="round"/></svg><strong>' + escHtml(d.footRight) + '</strong></div>'
      );
    },
    translate: function () {
      var d = getPreviewData('translate');
      return (
        '<div class="p-head"><div><div class="p-title">' + escHtml(d.title) + '</div><div class="p-sub">' + escHtml(d.sub) + '</div></div><span class="stamp-green">' + escHtml(d.badge) + '</span></div>' +
        '<div class="p-bilingual">' +
          '<div class="p-col" dir="ltr"><div class="p-col-lbl" dir="auto">' + escHtml(d.origLbl) + '</div>' + escHtml(d.origText) + '</div>' +
          '<div class="p-col" dir="auto"><div class="p-col-lbl">' + escHtml(d.trLbl) + '</div>' + escHtml(d.trText) + '</div>' +
        '</div>' +
        '<div class="p-foot"><span>' + escHtml(d.footLeft) + '</span><strong>' + escHtml(d.footRight) + '</strong></div>'
      );
    },
    grade: function () {
      var d = getPreviewData('grade');
      return (
        '<div class="p-head"><div><div class="p-title">' + escHtml(d.title) + '</div><div class="p-sub">' + escHtml(d.sub) + '</div></div><span class="stamp-red">' + escHtml(d.badge) + '</span></div>' +
        '<div class="p-box">' +
          d.rows.map(function (r) {
            return '<div class="p-row"><span>' + escHtml(r[0]) + '</span><strong dir="ltr">' + escHtml(r[1]) + '</strong></div>';
          }).join('') +
        '</div>' +
        '<div class="p-foot"><span>' + escHtml(d.footLeft) + '</span><strong>' + escHtml(d.footRight) + '</strong></div>'
      );
    },
    fapiao: function () {
      var d = getPreviewData('fapiao');
      var planeSvg = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-end:5px" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2Z"/></svg>';
      var carSvg = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-end:5px" aria-hidden="true"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18.7 10l-1.9-4.2C16.5 5.3 16 5 15.4 5H8.6c-.6 0-1.1.3-1.4.8L5.3 10l-1.8 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>';
      return (
        '<div class="p-head"><div><div class="p-title">' + escHtml(d.title) + '</div><div class="p-sub">' + escHtml(d.sub) + '</div></div><span class="stamp-green">' + escHtml(d.badge) + '</span></div>' +
        '<div class="p-box">' +
          d.rows.map(function (r) {
            var label = String(r[0] || '');
            var ico = '';
            if (label.indexOf('✈') !== -1) {
              ico = planeSvg;
              label = label.replace(/✈️?\s*/g, '');
            } else if (label.indexOf('🚕') !== -1) {
              ico = carSvg;
              label = label.replace(/🚕\s*/g, '');
            }
            return '<div class="p-row"><span>' + ico + escHtml(label) + '</span><span class="p-amt" dir="ltr">' + escHtml(r[1]) + '</span></div>';
          }).join('') +
        '</div>' +
        '<div class="p-foot"><span>' + escHtml(d.footLeft) + '</span><strong>' + escHtml(d.footRight) + '</strong></div>'
      );
    }
  };

  var enOriginals = {};
  var enSearchPh = null;
  var HTML_KEYS = { dl_install_note: true };
  var pendingLoads = {};
  var activePreview = 'sign';
  var EN_TITLE = document.title;
  var langLoadSeq = 0;

  function captureOriginals() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k && !hasOwn(enOriginals, k)) {
        enOriginals[k] = hasOwn(HTML_KEYS, k) ? el.innerHTML : el.textContent;
      }
    });
    if (enSearchPh === null) {
      var searchEl = document.getElementById('siteLangSearch');
      enSearchPh = (searchEl && searchEl.getAttribute('placeholder')) || 'Search 108 languages\u2026';
    }
  }

  function renderPreview(key) {
    activePreview = key;
    var paper = document.getElementById('previewPaper');
    if (paper && PREVIEWS[key]) {
      paper.innerHTML = PREVIEWS[key]();
      paper.setAttribute('aria-labelledby', 'tab-' + key);
    }
    document.querySelectorAll('[data-preview]').forEach(function (el) {
      var isOn = el.getAttribute('data-preview') === key;
      el.classList.toggle('active', isOn);
      if (el.getAttribute('role') === 'tab') {
        el.setAttribute('aria-selected', isOn ? 'true' : 'false');
        el.setAttribute('tabindex', isOn ? '0' : '-1');
      } else if (el.classList.contains('win-chip')) {
        el.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
    });
  }

  function matchSupportedLang(code) {
    if (!code) return null;
    var c = String(code).trim();
    if (!c) return null;
    if (c === 'yue' || /^yue[-_]/i.test(c) || /^zh[-_]yue/i.test(c)) return 'yue';
    if (/^(zh|cmn)[-_]hans/i.test(c)) return 'zh-Hans';
    if (/^(zh|cmn)[-_](hant|tw|hk|mo)/i.test(c)) return 'zh-Hant';
    if (c === 'zh' || /^zh[-_](cn|sg)/i.test(c) || /^cmn([-_]|$)/i.test(c)) return 'zh-Hans';
    if (hasOwn(LANG_META, c)) return c;
    var base = c.toLowerCase().split(/[-_]/)[0];
    if (base === 'zh' || base === 'cmn') return 'zh-Hans';
    if (base === 'fil') return 'tl';
    if (base === 'in') return 'id';
    if (base === 'jw') return 'jv';
    if (base === 'mo') return 'ro';
    if (base === 'ckb' || base === 'kmr') return 'ku';
    if (base === 'nb' || base === 'nn') return 'no';
    if (base === 'iw') return 'he';
    if (base === 'sh') return 'sr';
    if (base === 'tw') return 'ak';
    if (base === 'prs' || base === 'pes') return 'fa';
    if (hasOwn(LANG_META, base)) return base;
    return null;
  }

  function normalizeLang(code) {
    return matchSupportedLang(code) || 'en';
  }

  function detectBrowserLang() {
    var candidates = [];
    if (navigator.languages && navigator.languages.length) {
      for (var i = 0; i < navigator.languages.length; i++) {
        if (navigator.languages[i]) candidates.push(navigator.languages[i]);
      }
    }
    if (navigator.language) candidates.push(navigator.language);
    try {
      var intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
      if (intlLocale) candidates.push(intlLocale);
    } catch (_) {}
    for (var j = 0; j < candidates.length; j++) {
      var m = matchSupportedLang(candidates[j]);
      if (m) return m;
    }
    return 'en';
  }

  function getAppHref(activeLang) {
    return (activeLang && activeLang !== 'en')
      ? ('app/?lang=' + encodeURIComponent(activeLang))
      : 'app/';
  }

  function syncAppLinks(activeLang) {
    var href = getAppHref(activeLang);
    document.querySelectorAll('#cardChromebook a[href^="app/"]').forEach(function (a) {
      a.setAttribute('href', href);
    });
    var heroBtn = document.getElementById('heroPrimaryBtn');
    if (heroBtn && /^app\//.test(heroBtn.getAttribute('href') || '')) {
      heroBtn.setAttribute('href', href);
    }
  }

  function loadLangPack(code) {
    if (code === 'en') return Promise.resolve(null);
    if (hasOwn(window.__PDF_OFD_SITE_LANGS__, code)) {
      return Promise.resolve(window.__PDF_OFD_SITE_LANGS__[code]);
    }
    if (hasOwn(pendingLoads, code)) {
      return pendingLoads[code];
    }
    var p = new Promise(function (resolve) {
      var settled = false;
      var s = document.createElement('script');
      s.src = 'langs/' + encodeURIComponent(code) + '.js?v=153d';
      s.async = true;
      var finish = function (pack) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        delete pendingLoads[code];
        if (!pack && s.parentNode) s.parentNode.removeChild(s);
        resolve(pack || null);
      };
      var timer = setTimeout(function () { finish(null); }, 10000);
      s.onload = function () {
        var pack = hasOwn(window.__PDF_OFD_SITE_LANGS__, code) ? window.__PDF_OFD_SITE_LANGS__[code] : null;
        finish(pack);
      };
      s.onerror = function () {
        finish(null);
      };
      document.head.appendChild(s);
    });
    pendingLoads[code] = p;
    return p;
  }

  function setDropdownOpen(isOpen) {
    var dd = document.getElementById('langDropdown');
    var btn = document.getElementById('btnLangMenu');
    if (dd) dd.classList.toggle('open', isOpen);
    if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function syncLangPills(activeCode) {
    var pillsWrap = document.getElementById('langPills');
    var toggleBtn = document.getElementById('btnToggleAllLangs');
    var hiddenCount = 0;
    document.querySelectorAll('.lang-pill[data-set-lang]').forEach(function (pill) {
      var code = pill.getAttribute('data-set-lang');
      var on = code === activeCode;
      pill.classList.toggle('active', on);
      pill.setAttribute('aria-pressed', on ? 'true' : 'false');
      var shouldHide = !allLangPillsExpanded && !hasOwn(FEATURED_PILLS, code) && !on;
      pill.hidden = shouldHide;
      if (shouldHide) hiddenCount++;
    });
    if (pillsWrap) {
      pillsWrap.classList.toggle('lang-pills-collapsed', !allLangPillsExpanded);
    }
    if (toggleBtn) {
      var pack = getPack(activeCode);
      var strings = (pack && pack.strings) || {};
      toggleBtn.setAttribute('aria-expanded', allLangPillsExpanded ? 'true' : 'false');
      if (allLangPillsExpanded) {
        toggleBtn.textContent = (activeCode !== 'en' && strings.lang_fewer) ? strings.lang_fewer : 'Show fewer';
      } else {
        var moreTpl = (activeCode !== 'en' && strings.lang_more_tpl) ? strings.lang_more_tpl : '+{n} more (All 108)';
        toggleBtn.textContent = moreTpl.replace(/\{n\}/g, String(hiddenCount));
      }
    }
  }

  function updateLangControls(code) {
    var meta = LANG_META[code] || LANG_META.en;
    var btn = document.getElementById('btnLangMenu');
    if (btn) {
      var lbl = btn.querySelector('.lang-btn-text');
      if (lbl) lbl.textContent = meta.short;
      else btn.textContent = meta.short;
      btn.setAttribute('aria-label', 'Language: ' + meta.label);
    }
    document.querySelectorAll('.lang-option').forEach(function (opt) {
      var on = opt.getAttribute('data-lang') === code;
      opt.classList.toggle('active', on);
      opt.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    syncLangPills(code);
  }

  function getWechatBannerCopy(activeLang) {
    var code = String(activeLang || lang || 'en').toLowerCase();
    if (code === 'zh-hans' || code === 'zh-cn' || code === 'zh' || /^zh[-_](hans|cn|sg)\b/.test(code)) {
      return {
        text: '检测到微信内置浏览器：微信会拦截安装包下载，请点击右上角「⋯」选择「在浏览器中打开」下载。',
        dismiss: '关闭提示'
      };
    }
    if (code === 'zh-hant' || code === 'yue' || /^(zh[-_](hant|tw|hk|mo)|yue)\b/.test(code)) {
      return {
        text: '偵測到微信內建瀏覽器：微信會攔截安裝檔下載，請點擊右上角「⋯」選擇「在瀏覽器中開啟」下載。',
        dismiss: '關閉提示'
      };
    }
    return {
      text: 'WeChat in-app browser detected: WeChat blocks direct .dmg, .zip, and .apk downloads. Tap \u201c\u22ef\u201d in the top-right corner and choose \u201cOpen in Browser\u201d to download.',
      dismiss: 'Dismiss notice'
    };
  }

  function updateWechatBanner(activeLang) {
    if (!isWechatBrowser || wechatBannerDismissed) return;
    var dlSection = document.getElementById('downloads');
    if (!dlSection) return;
    var dlGrid = dlSection.querySelector('.dl-grid');
    if (!dlGrid || !dlGrid.parentNode) return;

    var banner = document.getElementById('wechatBrowserBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'wechatBrowserBanner';
      banner.className = 'wechat-banner';
      banner.setAttribute('role', 'alert');

      var iconWrap = document.createElement('span');
      iconWrap.className = 'wechat-banner-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

      var msg = document.createElement('p');
      msg.className = 'wechat-banner-text';

      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'wechat-banner-close';
      closeBtn.textContent = '\u00d7';
      closeBtn.addEventListener('click', function () {
        wechatBannerDismissed = true;
        if (banner.parentNode) banner.parentNode.removeChild(banner);
      });

      banner.appendChild(iconWrap);
      banner.appendChild(msg);
      banner.appendChild(closeBtn);
      dlGrid.parentNode.insertBefore(banner, dlGrid);
    }

    var copy = getWechatBannerCopy(activeLang);
    var textEl = banner.querySelector('.wechat-banner-text');
    var btnEl = banner.querySelector('.wechat-banner-close');
    if (textEl) textEl.textContent = copy.text;
    if (btnEl) btnEl.setAttribute('aria-label', copy.dismiss);
  }

  function applyLang(nextLang, persist) {
    captureOriginals();
    var target = normalizeLang(nextLang);
    var mySeq = ++langLoadSeq;
    var btn = document.getElementById('btnLangMenu');
    if (btn && target !== 'en') btn.setAttribute('aria-busy', 'true');
    if (!hasAppliedInitialLang) {
      document.documentElement.lang = target;
    }

    loadLangPack(target).then(function (pack) {
      if (mySeq !== langLoadSeq) return;
      if (btn) btn.setAttribute('aria-busy', 'false');
      var loadFailed = (target !== 'en' && !pack);
      if (loadFailed) {
        if (hasAppliedInitialLang) {
          return;
        }
        target = 'en';
      }
      lang = target;
      hasAppliedInitialLang = true;
      var strings = (pack && pack.strings) || {};
      var isRtl = !!RTL_LANGS[lang];

      document.documentElement.lang = lang;
      document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
      document.title = (lang !== 'en' && pack && pack.title) ? pack.title : EN_TITLE;
      updateLangControls(lang);

      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-i18n');
        var val = (lang !== 'en' && hasOwn(strings, k)) ? strings[k] : (hasOwn(enOriginals, k) ? enOriginals[k] : null);
        if (val !== null) {
          if (hasOwn(HTML_KEYS, k)) setSafeNoteHtml(el, val);
          else el.textContent = val;
        }
      });

      var langSearchEl = document.getElementById('siteLangSearch');
      if (langSearchEl) {
        var ph = (lang !== 'en' && hasOwn(strings, 'lang_search_ph')) ? strings.lang_search_ph : (enSearchPh || 'Search 108 languages\u2026');
        langSearchEl.setAttribute('placeholder', ph);
      }

      renderPreview(activePreview);
      highlightVisitorOS();
      syncAppLinks(lang);
      updateWechatBanner(lang);

      if (persist !== false && !loadFailed) {
        try { localStorage.setItem('pdf_ofd_site_lang', lang); } catch (_) {}
        try {
          if (window.location.search && window.history && typeof window.history.replaceState === 'function') {
            var sp = new URLSearchParams(window.location.search);
            if (sp.has('lang')) {
              sp.set('lang', lang);
              var qs = sp.toString();
              window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || ''));
            }
          }
        } catch (_) {}
      }
    });
  }

  function highlightVisitorOS() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var heroBtn = document.getElementById('heroPrimaryBtn');
    var heroSec = document.getElementById('heroSecondaryBtn');
    var cardArm = document.getElementById('cardArm64');
    var cardX86 = document.getElementById('cardX86');
    var cardWin = document.getElementById('cardWin64');
    var cardLin = document.getElementById('cardLinux64');
    var cardCros = document.getElementById('cardChromebook');
    var cardAnd = document.getElementById('cardAndroid');
    var tagMac = document.getElementById('recTagMac');
    var tagX86 = document.getElementById('recTagX86');
    var tagWin = document.getElementById('recTagWin');
    var tagLin = document.getElementById('recTagLin');
    var tagCros = document.getElementById('recTagCros');
    var tagAnd = document.getElementById('recTagAnd');
    var pack = getPack(lang);
    var strings = (pack && pack.strings) || {};
    var isCrOS = /cros/i.test(ua);
    var isAndroid = !isCrOS && /android/i.test(ua);
    var isMobile = !isCrOS && (/android|iphone|ipad|ipod|mobile|phone|tablet|harmonyos|openharmony/i.test(ua) ||
      (ua.indexOf('macintosh') >= 0 && navigator.maxTouchPoints > 1));
    var isWin = !isCrOS && !isMobile && ua.indexOf('windows') >= 0;
    var isLin = !isCrOS && !isWin && !isMobile && ua.indexOf('linux') >= 0 &&
      !/android|harmonyos|openharmony|mobile|phone|tablet|ipad|iphone|cros|aarch64|arm64|armv/i.test(ua);
    var isMac = !isCrOS && !isMobile && !isWin && !isLin && (ua.indexOf('macintosh') >= 0 || ua.indexOf('mac os x') >= 0);

    var setCardPrimary = function (card, on) {
      if (!card) return;
      card.classList.toggle('recommended', on);
      var b = card.querySelector('a.btn');
      if (b) {
        b.classList.toggle('btn-primary', on);
        b.classList.toggle('btn-ghost', !on);
      }
    };

    var clearAllRec = function () {
      setCardPrimary(cardArm, false);
      setCardPrimary(cardX86, false);
      setCardPrimary(cardWin, false);
      setCardPrimary(cardLin, false);
      setCardPrimary(cardCros, false);
      setCardPrimary(cardAnd, false);
      if (tagMac) tagMac.style.display = 'none';
      if (tagX86) tagX86.style.display = 'none';
      if (tagWin) tagWin.style.display = 'none';
      if (tagLin) tagLin.style.display = 'none';
      if (tagCros) tagCros.style.display = 'none';
      if (tagAnd) tagAnd.style.display = 'none';
    };

    var allPlatformsLabel = strings.hero_cta_all || enOriginals.hero_cta_all || 'All Platforms';
    var featuresLabel = strings.nav_features || enOriginals.nav_features || 'Features';

    if (isCrOS && cardCros) {
      clearAllRec();
      setCardPrimary(cardCros, true);
      if (tagCros) tagCros.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.cros_cta_primary || 'Open & Install on Chromebook →';
        heroBtn.setAttribute('href', getAppHref(lang));
      }
      if (heroSec) {
        heroSec.textContent = allPlatformsLabel;
        heroSec.setAttribute('href', '#downloads');
      }
    } else if (isAndroid && cardAnd) {
      clearAllRec();
      setCardPrimary(cardAnd, true);
      if (tagAnd) tagAnd.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.and_cta_primary || 'Download Android .apk ↓';
        heroBtn.setAttribute('href', '#cardAndroid');
      }
      if (heroSec) {
        heroSec.textContent = allPlatformsLabel;
        heroSec.setAttribute('href', '#downloads');
      }
    } else if (isMobile) {
      clearAllRec();
      if (heroBtn) {
        heroBtn.textContent = strings.dl_heading || enOriginals.dl_heading || 'Download PDF-OFD Pro v1.5.3';
        heroBtn.setAttribute('href', '#downloads');
      }
      if (heroSec) {
        heroSec.textContent = featuresLabel;
        heroSec.setAttribute('href', '#features');
      }
    } else if (isWin && cardWin && cardArm) {
      clearAllRec();
      setCardPrimary(cardWin, true);
      if (tagWin) tagWin.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.win_cta_primary || 'Download for Windows 10/11 ↓';
        heroBtn.setAttribute('href', '#cardWin64');
      }
      if (heroSec) {
        heroSec.textContent = allPlatformsLabel;
        heroSec.setAttribute('href', '#downloads');
      }
    } else if (isLin && cardLin && cardArm) {
      clearAllRec();
      setCardPrimary(cardLin, true);
      if (tagLin) tagLin.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.lin_cta_primary || 'Download for Linux (x86_64) ↓';
        heroBtn.setAttribute('href', '#cardLinux64');
      }
      if (heroSec) {
        heroSec.textContent = allPlatformsLabel;
        heroSec.setAttribute('href', '#downloads');
      }
    } else if (isMac && macArch === 'x86' && cardX86 && cardArm) {
      clearAllRec();
      setCardPrimary(cardX86, true);
      if (tagX86) tagX86.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.dl_x86_btn || enOriginals.dl_x86_btn || 'Download Intel Mac .dmg ↓';
        heroBtn.setAttribute('href', '#cardX86');
      }
      if (heroSec) {
        heroSec.textContent = allPlatformsLabel;
        heroSec.setAttribute('href', '#downloads');
      }
    } else if (!isMac) {
      clearAllRec();
      if (heroBtn) {
        heroBtn.textContent = strings.dl_heading || enOriginals.dl_heading || 'Download PDF-OFD Pro v1.5.3';
        heroBtn.setAttribute('href', '#downloads');
      }
      if (heroSec) {
        heroSec.textContent = featuresLabel;
        heroSec.setAttribute('href', '#features');
      }
    }

    syncAppLinks(lang);

    if (isMac && macArch === null && navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
      macArch = 'pending';
      navigator.userAgentData.getHighEntropyValues(['architecture']).then(function (vals) {
        var arch = String((vals && vals.architecture) || '').toLowerCase();
        macArch = arch === 'x86' ? 'x86' : (arch === 'arm' ? 'arm' : '');
        if (macArch === 'x86') highlightVisitorOS();
      }).catch(function () {
        macArch = '';
      });
    }
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '0';
        ta.style.fontSize = '16px';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        try { ta.focus({ preventScroll: true }); } catch (_) { ta.focus(); }
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('copy failed'));
      } catch (e) {
        reject(e);
      }
    });
  }

  function copyText(text) {
    if (!window.isSecureContext || !navigator.clipboard || !navigator.clipboard.writeText) {
      return legacyCopy(text);
    }
    return navigator.clipboard.writeText(text).catch(function () {
      return legacyCopy(text);
    });
  }

  function init() {
    captureOriginals();

    var tabEls = Array.prototype.slice.call(document.querySelectorAll('.win-tab[role="tab"]'));
    tabEls.forEach(function (tab, idx) {
      tab.addEventListener('keydown', function (e) {
        var isRtl = document.documentElement.dir === 'rtl';
        var next = null;
        if (e.key === 'ArrowRight') next = (idx + (isRtl ? -1 : 1) + tabEls.length) % tabEls.length;
        else if (e.key === 'ArrowLeft') next = (idx + (isRtl ? 1 : -1) + tabEls.length) % tabEls.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabEls.length - 1;
        if (next !== null) {
          e.preventDefault();
          var targetTab = tabEls[next];
          renderPreview(targetTab.getAttribute('data-preview'));
          targetTab.focus();
        }
      });
    });

    document.querySelectorAll('[data-preview]').forEach(function (el) {
      el.addEventListener('click', function () {
        renderPreview(el.getAttribute('data-preview'));
      });
    });

    var langBtn = document.getElementById('btnLangMenu');
    var langDd = document.getElementById('langDropdown');
    var langSearch = document.getElementById('siteLangSearch');
    var langEmpty = document.getElementById('langEmpty');
    if (langBtn && langDd) {
      var optEls = Array.prototype.slice.call(langDd.querySelectorAll('.lang-option'));
      var optSearchIndex = optEls.map(function (o) {
        var code = o.getAttribute('data-lang') || '';
        var meta = LANG_META[code] || {};
        return foldSearch([code, o.textContent || '', meta.label || '', meta.en || '', meta.aliases || ''].join(' '));
      });
      var getVisOpts = function () {
        return optEls.filter(function (o) { return !o.hidden; });
      };
      var filterSiteLangs = function (q) {
        var needle = foldSearch(String(q || '').trim());
        var visCount = 0;
        optEls.forEach(function (o, i) {
          var match = !needle || optSearchIndex[i].indexOf(needle) !== -1;
          o.hidden = !match;
          if (match) visCount++;
        });
        if (langEmpty) langEmpty.hidden = visCount > 0;
      };
      if (langSearch) {
        langSearch.addEventListener('click', function (e) { e.stopPropagation(); });
        langSearch.addEventListener('input', function () { filterSiteLangs(langSearch.value); });
        langSearch.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            setDropdownOpen(false);
            langBtn.focus();
          } else if (e.key === 'ArrowDown') {
            var visDown = getVisOpts();
            if (visDown.length) {
              e.preventDefault();
              visDown[0].focus();
            }
          } else if (e.key === 'Enter') {
            var visEnter = getVisOpts();
            if (visEnter.length) {
              e.preventDefault();
              setDropdownOpen(false);
              langBtn.focus();
              var c = visEnter[0].getAttribute('data-lang');
              if (c) applyLang(c, true);
            }
          }
        });
      }
      langBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !langDd.classList.contains('open');
        setDropdownOpen(willOpen);
        if (willOpen) {
          if (langSearch) { langSearch.value = ''; filterSiteLangs(''); }
          var activeOpt = langDd.querySelector('.lang-option.active') || optEls[0];
          if (activeOpt && activeOpt.scrollIntoView) activeOpt.scrollIntoView({ block: 'nearest' });
          if (langSearch) {
            if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) {
              setTimeout(function () { langSearch.focus(); }, 10);
            }
          } else if (activeOpt) {
            activeOpt.focus();
          }
        }
      });
      langBtn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setDropdownOpen(true);
          if (langSearch) { langSearch.value = ''; filterSiteLangs(''); }
          var visOpts = getVisOpts();
          var activeOpt = langDd.querySelector('.lang-option.active:not([hidden])') || visOpts[0];
          if (activeOpt) {
            if (activeOpt.scrollIntoView) activeOpt.scrollIntoView({ block: 'nearest' });
            activeOpt.focus();
          }
        }
      });
      optEls.forEach(function (opt) {
        opt.addEventListener('click', function () {
          var code = opt.getAttribute('data-lang');
          setDropdownOpen(false);
          langBtn.focus();
          if (code) applyLang(code, true);
        });
        opt.addEventListener('keydown', function (e) {
          var visOpts = getVisOpts();
          var vIdx = visOpts.indexOf(opt);
          if (vIdx === -1) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            visOpts[(vIdx + 1) % visOpts.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (vIdx === 0 && langSearch) {
              langSearch.focus();
            } else {
              visOpts[(vIdx - 1 + visOpts.length) % visOpts.length].focus();
            }
          } else if (e.key === 'Home') {
            e.preventDefault();
            visOpts[0].focus();
          } else if (e.key === 'End') {
            e.preventDefault();
            visOpts[visOpts.length - 1].focus();
          }
        });
      });
      var langPicker = document.getElementById('langPicker');
      if (langPicker) {
        langPicker.addEventListener('focusout', function (e) {
          if (!langDd.classList.contains('open')) return;
          if (e.relatedTarget && !langPicker.contains(e.relatedTarget)) {
            setDropdownOpen(false);
          }
        });
      }
      document.addEventListener('click', function (e) {
        if (!langDd.contains(e.target) && e.target !== langBtn) {
          setDropdownOpen(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && langDd.classList.contains('open')) {
          setDropdownOpen(false);
          langBtn.focus();
        }
      });
    }

    document.querySelectorAll('.lang-pill[data-set-lang]').forEach(function (pill) {
      pill.addEventListener('click', function () {
        var code = pill.getAttribute('data-set-lang');
        if (code) applyLang(code, true);
      });
    });

    var toggleAllLangsBtn = document.getElementById('btnToggleAllLangs');
    if (toggleAllLangsBtn) {
      toggleAllLangsBtn.addEventListener('click', function () {
        allLangPillsExpanded = !allLangPillsExpanded;
        syncLangPills(lang);
      });
    }

    var copyStatusLive = document.getElementById('copyStatusLive');
    document.querySelectorAll('.sha-btn[data-sha]').forEach(function (btn) {
      var initSha = (btn.getAttribute('data-sha') || '').trim();
      var previewSpan = btn.querySelector('span[dir="ltr"]');
      if (initSha.length >= 15 && previewSpan) {
        previewSpan.textContent = 'SHA-256: ' + initSha.slice(0, 8) + '\u2026' + initSha.slice(-7);
      }
      btn.addEventListener('click', function () {
        var sha = btn.getAttribute('data-sha') || '';
        var lbl = btn.querySelector('span:last-child');
        if (!sha) return;
        copyText(sha).then(function () {
          var pack = getPack(lang);
          var strings = (pack && pack.strings) || {};
          if (copyStatusLive) {
            var liveMsg = strings.copied_sha || 'SHA-256 copied';
            copyStatusLive.textContent = '';
            setTimeout(function () { copyStatusLive.textContent = liveMsg; }, 20);
          }
          if (!lbl) return;
          clearTimeout(btn._copyTimer);
          lbl.textContent = strings.copied_sha || 'Copied ✓';
          btn._copyTimer = setTimeout(function () {
            var curPack = getPack(lang);
            var curStr = (curPack && curPack.strings) || {};
            lbl.textContent = curStr.copy_sha || 'Copy';
          }, 1600);
        }).catch(function () {
          try { window.prompt('SHA-256:', sha); } catch (_) {}
        });
      });
    });

    renderPreview('sign');
    highlightVisitorOS();
    updateLangControls('en');

    var urlLang = null;
    try {
      var params = new URLSearchParams(window.location.search || '');
      urlLang = params.get('lang');
    } catch (_) {}
    var saved = null;
    try {
      saved = localStorage.getItem('pdf_ofd_site_lang');
    } catch (_) {}
    var initialLang = 'en';
    if (urlLang) {
      initialLang = normalizeLang(urlLang);
    } else if (saved) {
      initialLang = normalizeLang(saved);
    } else {
      initialLang = detectBrowserLang();
    }
    updateWechatBanner(initialLang);
    if (initialLang !== 'en') {
      applyLang(initialLang, false);
    } else {
      hasAppliedInitialLang = true;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
