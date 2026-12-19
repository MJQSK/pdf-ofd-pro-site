/* PDF-OFD Pro Website: 108-Language Switcher (Lazy-Loaded Packs + Auto RTL), Interactive Preview, OS Highlight & SHA-256 Copy */
(function () {
  var lang = 'en';
  var RTL_LANGS = { ar: true, fa: true, ps: true, ur: true, sd: true, he: true };
  var LANG_META = {
    'en': { short: 'EN', label: 'English' },
    'zh-Hans': { short: '简体', label: '简体中文' },
    'zh-Hant': { short: '繁體', label: '繁體中文' },
    'yue': { short: '粵', label: '粵語' },
    'es': { short: 'ES', label: 'Español' },
    'pt': { short: 'PT', label: 'Português' },
    'fr': { short: 'FR', label: 'Français' },
    'de': { short: 'DE', label: 'Deutsch' },
    'it': { short: 'IT', label: 'Italiano' },
    'nl': { short: 'NL', label: 'Nederlands' },
    'sv': { short: 'SV', label: 'Svenska' },
    'da': { short: 'DA', label: 'Dansk' },
    'no': { short: 'NO', label: 'Norsk' },
    'fi': { short: 'FI', label: 'Suomi' },
    'is': { short: 'IS', label: 'Íslenska' },
    'ga': { short: 'GA', label: 'Gaeilge' },
    'ca': { short: 'CA', label: 'Català' },
    'eu': { short: 'EU', label: 'Euskara' },
    'gl': { short: 'GL', label: 'Galego' },
    'mt': { short: 'MT', label: 'Malti' },
    'pl': { short: 'PL', label: 'Polski' },
    'cs': { short: 'CS', label: 'Čeština' },
    'sk': { short: 'SK', label: 'Slovenčina' },
    'hu': { short: 'HU', label: 'Magyar' },
    'ro': { short: 'RO', label: 'Română' },
    'bg': { short: 'BG', label: 'Български' },
    'hr': { short: 'HR', label: 'Hrvatski' },
    'bs': { short: 'BS', label: 'Bosanski' },
    'sl': { short: 'SL', label: 'Slovenščina' },
    'sr': { short: 'SR', label: 'Srpski' },
    'mk': { short: 'MK', label: 'Македонски' },
    'sq': { short: 'SQ', label: 'Shqip' },
    'lt': { short: 'LT', label: 'Lietuvių' },
    'lv': { short: 'LV', label: 'Latviešu' },
    'et': { short: 'ET', label: 'Eesti' },
    'el': { short: 'EL', label: 'Ελληνικά' },
    'tr': { short: 'TR', label: 'Türkçe' },
    'az': { short: 'AZ', label: 'Azərbaycanca' },
    'uz': { short: 'UZ', label: 'Oʻzbek' },
    'kk': { short: 'KK', label: 'Қазақша' },
    'ky': { short: 'KY', label: 'Кыргызча' },
    'tg': { short: 'TG', label: 'Тоҷикӣ' },
    'tk': { short: 'TK', label: 'Türkmençe' },
    'mn': { short: 'MN', label: 'Монгол' },
    'ka': { short: 'KA', label: 'ქართული' },
    'hy': { short: 'HY', label: 'Հայերեն' },
    'ku': { short: 'KU', label: 'Kurdî' },
    'ru': { short: 'RU', label: 'Русский' },
    'ja': { short: 'JA', label: '日本語' },
    'ko': { short: 'KO', label: '한국어' },
    'id': { short: 'ID', label: 'Bahasa Indonesia' },
    'ms': { short: 'MS', label: 'Bahasa Melayu' },
    'jv': { short: 'JV', label: 'Basa Jawa' },
    'su': { short: 'SU', label: 'Basa Sunda' },
    'tl': { short: 'TL', label: 'Tagalog' },
    'ceb': { short: 'CEB', label: 'Binisaya' },
    'ilo': { short: 'ILO', label: 'Ilokano' },
    'hmn': { short: 'HMN', label: 'Hmoob' },
    'mi': { short: 'MI', label: 'Te Reo Māori' },
    'vi': { short: 'VI', label: 'Tiếng Việt' },
    'th': { short: 'TH', label: 'ไทย' },
    'lo': { short: 'LO', label: 'ລາວ' },
    'my': { short: 'MY', label: 'မြန်မာဘာသာ' },
    'km': { short: 'KM', label: 'ខ្មែរ' },
    'hi': { short: 'HI', label: 'हिन्दी' },
    'bho': { short: 'BHO', label: 'भोजपुरी' },
    'mai': { short: 'MAI', label: 'मैथिली' },
    'bn': { short: 'BN', label: 'বাংলা' },
    'as': { short: 'AS', label: 'অসমীয়া' },
    'or': { short: 'OR', label: 'ଓଡ଼ିଆ' },
    'pa': { short: 'PA', label: 'ਪੰਜਾਬੀ' },
    'mr': { short: 'MR', label: 'मराठी' },
    'gu': { short: 'GU', label: 'ગુજરાતી' },
    'te': { short: 'TE', label: 'తెలుగు' },
    'ta': { short: 'TA', label: 'தமிழ்' },
    'kn': { short: 'KN', label: 'ಕನ್ನಡ' },
    'ml': { short: 'ML', label: 'മലയാളം' },
    'ne': { short: 'NE', label: 'नेपाली' },
    'si': { short: 'SI', label: 'සිංහල' },
    'ar': { short: 'AR', label: 'العربية' },
    'fa': { short: 'FA', label: 'فارسی' },
    'ps': { short: 'PS', label: 'پښتو' },
    'ur': { short: 'UR', label: 'اردو' },
    'sd': { short: 'SD', label: 'سنڌي' },
    'he': { short: 'HE', label: 'עברית' },
    'af': { short: 'AF', label: 'Afrikaans' },
    'sw': { short: 'SW', label: 'Kiswahili' },
    'ha': { short: 'HA', label: 'Hausa' },
    'yo': { short: 'YO', label: 'Yorùbá' },
    'ig': { short: 'IG', label: 'Igbo' },
    'ak': { short: 'AK', label: 'Twi' },
    'wo': { short: 'WO', label: 'Wolof' },
    'ln': { short: 'LN', label: 'Lingála' },
    'lg': { short: 'LG', label: 'Luganda' },
    'ny': { short: 'NY', label: 'Chichewa' },
    'am': { short: 'AM', label: 'አማርኛ' },
    'ti': { short: 'TI', label: 'ትግርኛ' },
    'om': { short: 'OM', label: 'Afaan Oromoo' },
    'so': { short: 'SO', label: 'Soomaali' },
    'rw': { short: 'RW', label: 'Kinyarwanda' },
    'zu': { short: 'ZU', label: 'isiZulu' },
    'xh': { short: 'XH', label: 'isiXhosa' },
    'st': { short: 'ST', label: 'Sesotho' },
    'sn': { short: 'SN', label: 'chiShona' },
    'mg': { short: 'MG', label: 'Malagasy' },
    'ht': { short: 'HT', label: 'Kreyòl Ayisyen' },
    'qu': { short: 'QU', label: 'Runasimi' },
    'gn': { short: 'GN', label: 'Avañe\'ẽ' }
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
      sub: 'Running score tallies, rubric stamps & IB terms',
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

  function normalizeLang(code) {
    if (!code) return 'en';
    var c = String(code).trim();
    if (c === 'yue' || /^yue[-_]/i.test(c) || /^zh[-_]yue/i.test(c)) return 'yue';
    if (c === 'zh' || /^zh[-_](cn|sg|hans)/i.test(c)) return 'zh-Hans';
    if (/^zh[-_](tw|hk|mo|hant)/i.test(c)) return 'zh-Hant';
    if (hasOwn(LANG_META, c)) return c;
    var base = c.toLowerCase().split(/[-_]/)[0];
    if (base === 'zh') return 'zh-Hans';
    if (base === 'fil') return 'tl';
    if (base === 'in') return 'id';
    if (base === 'nb' || base === 'nn') return 'no';
    if (base === 'iw') return 'he';
    if (base === 'sh') return 'sr';
    if (base === 'tw') return 'ak';
    if (base === 'prs' || base === 'pes') return 'fa';
    if (hasOwn(LANG_META, base)) return base;
    return 'en';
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
      var s = document.createElement('script');
      s.src = 'langs/' + encodeURIComponent(code) + '.js?v=152e';
      s.async = true;
      s.onload = function () {
        delete pendingLoads[code];
        resolve(hasOwn(window.__PDF_OFD_SITE_LANGS__, code) ? window.__PDF_OFD_SITE_LANGS__[code] : null);
      };
      s.onerror = function () {
        delete pendingLoads[code];
        if (s.parentNode) s.parentNode.removeChild(s);
        resolve(null);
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
    document.querySelectorAll('.lang-pill[data-set-lang]').forEach(function (pill) {
      var on = pill.getAttribute('data-set-lang') === code;
      pill.classList.toggle('active', on);
      pill.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function applyLang(nextLang, persist) {
    captureOriginals();
    var target = normalizeLang(nextLang);
    var mySeq = ++langLoadSeq;

    loadLangPack(target).then(function (pack) {
      if (mySeq !== langLoadSeq) return;
      var loadFailed = (target !== 'en' && !pack);
      if (loadFailed) target = 'en';
      lang = target;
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
          if (hasOwn(HTML_KEYS, k)) el.innerHTML = val;
          else el.textContent = val;
        }
      });

      renderPreview(activePreview);
      highlightVisitorOS();

      if (persist !== false && !loadFailed) {
        try { localStorage.setItem('pdf_ofd_site_lang', lang); } catch (_) {}
      }
    });
  }

  function highlightVisitorOS() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var heroBtn = document.getElementById('heroPrimaryBtn');
    var heroSec = document.getElementById('heroSecondaryBtn');
    var cardArm = document.getElementById('cardArm64');
    var cardWin = document.getElementById('cardWin64');
    var cardLin = document.getElementById('cardLinux64');
    var tagMac = document.getElementById('recTagMac');
    var tagWin = document.getElementById('recTagWin');
    var tagLin = document.getElementById('recTagLin');
    var pack = getPack(lang);
    var strings = (pack && pack.strings) || {};
    var isWin = ua.indexOf('windows') >= 0;
    var isLin = !isWin && ua.indexOf('linux') >= 0 && ua.indexOf('android') < 0 && !/aarch64|arm64|armv/i.test(ua);
    var setCardPrimary = function (card, on) {
      if (!card) return;
      card.classList.toggle('recommended', on);
      var b = card.querySelector('a.btn');
      if (b) {
        b.classList.toggle('btn-primary', on);
        b.classList.toggle('btn-ghost', !on);
      }
    };
    if (isWin && cardWin && cardArm) {
      setCardPrimary(cardArm, false);
      setCardPrimary(cardWin, true);
      setCardPrimary(cardLin, false);
      if (tagMac) tagMac.style.display = 'none';
      if (tagWin) tagWin.style.display = 'inline-block';
      if (tagLin) tagLin.style.display = 'none';
      if (heroBtn) {
        heroBtn.textContent = strings.win_cta_primary || 'Download for Windows 10/11 ↓';
        heroBtn.setAttribute('href', '#cardWin64');
      }
      if (heroSec) {
        heroSec.textContent = strings.win_cta_all || 'All Platforms (Mac & Linux)';
      }
    } else if (isLin && cardLin && cardArm) {
      setCardPrimary(cardArm, false);
      setCardPrimary(cardWin, false);
      setCardPrimary(cardLin, true);
      if (tagMac) tagMac.style.display = 'none';
      if (tagWin) tagWin.style.display = 'none';
      if (tagLin) tagLin.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = strings.lin_cta_primary || 'Download for Linux (x86_64) ↓';
        heroBtn.setAttribute('href', '#cardLinux64');
      }
      if (heroSec) {
        heroSec.textContent = strings.lin_cta_all || 'All Platforms (Mac & Windows)';
      }
    }
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        ta.style.pointerEvents = 'none';
        document.body.appendChild(ta);
        ta.select();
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
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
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
    if (langBtn && langDd) {
      var optEls = Array.prototype.slice.call(langDd.querySelectorAll('.lang-option'));
      var filterSiteLangs = function (q) {
        var needle = String(q || '').trim().toLowerCase();
        optEls.forEach(function (o) {
          var code = (o.getAttribute('data-lang') || '').toLowerCase();
          var txt = (o.textContent || '').toLowerCase();
          o.style.display = (!needle || code.indexOf(needle) !== -1 || txt.indexOf(needle) !== -1) ? '' : 'none';
        });
      };
      if (langSearch) {
        langSearch.addEventListener('click', function (e) { e.stopPropagation(); });
        langSearch.addEventListener('input', function () { filterSiteLangs(langSearch.value); });
        langSearch.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') {
            setDropdownOpen(false);
            langBtn.focus();
          } else if (e.key === 'Enter') {
            var vis = optEls.find(function (o) { return o.style.display !== 'none'; });
            if (vis) {
              setDropdownOpen(false);
              var c = vis.getAttribute('data-lang');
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
          if (langSearch) setTimeout(function () { langSearch.focus(); }, 10);
          else if (activeOpt) activeOpt.focus();
        }
      });
      langBtn.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          setDropdownOpen(true);
          var activeOpt = langDd.querySelector('.lang-option.active') || optEls[0];
          if (activeOpt) activeOpt.focus();
        }
      });
      optEls.forEach(function (opt, idx) {
        opt.addEventListener('click', function () {
          var code = opt.getAttribute('data-lang');
          setDropdownOpen(false);
          langBtn.focus();
          if (code) applyLang(code, true);
        });
        opt.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowDown') next = (idx + 1) % optEls.length;
          else if (e.key === 'ArrowUp') next = (idx - 1 + optEls.length) % optEls.length;
          else if (e.key === 'Home') next = 0;
          else if (e.key === 'End') next = optEls.length - 1;
          if (next !== null) {
            e.preventDefault();
            optEls[next].focus();
          }
        });
      });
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

    document.querySelectorAll('.sha-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sha = btn.getAttribute('data-sha') || '';
        var lbl = btn.querySelector('span:last-child');
        if (!sha) return;
        copyText(sha).then(function () {
          if (!lbl) return;
          var pack = getPack(lang);
          var strings = (pack && pack.strings) || {};
          clearTimeout(btn._copyTimer);
          lbl.textContent = strings.copied_sha || 'Copied ✓';
          btn._copyTimer = setTimeout(function () {
            var curPack = getPack(lang);
            var curStr = (curPack && curPack.strings) || {};
            lbl.textContent = curStr.copy_sha || 'Copy';
          }, 1600);
        }).catch(function () {});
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
    if (urlLang) {
      var normUrl = normalizeLang(urlLang);
      if (normUrl !== 'en') applyLang(normUrl, false);
    } else if (saved) {
      var normSaved = normalizeLang(saved);
      if (normSaved !== 'en') applyLang(normSaved, false);
    } else if (navigator.language) {
      var normNav = normalizeLang(navigator.language);
      if (normNav !== 'en') applyLang(normNav, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
