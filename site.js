/* PDF-OFD Pro Website: Interactive Mockup, Bilingual EN/ZH Switcher, OS Highlight & SHA-256 Copy */
(function () {
  var lang = 'en';

  var STRINGS = {
    zh: {
      nav_features: '核心功能',
      nav_languages: '多语言支持',
      nav_downloads: '版本下载',
      nav_why: '开发初衷',
      nav_faq: '常见问题',
      nav_support: '帮助支持',
      nav_get: '免费下载',
      hero_eyebrow: '100% 本地运行 · 免费桌面套件',
      hero_h1_top: '全能 PDF 与 OFD 桌面套件',
      hero_h1_accent: '告别昂贵订阅费',
      hero_sub: '专业 PDF 工作站应有的一切功能，全部在您的本地电脑私密运行。编辑与导入签名、Office 双向互转、离线 OCR、保留原排版翻译、红笔批改及 OFD 电子发票整理，一款极速应用全搞定，支持 Mac、Windows 与 12 种语言。',
      hero_cta_primary: '下载 Mac 版 (Apple M 系列) ↓',
      hero_cta_all: '全部版本 (Intel Mac 与 Windows)',
      badge_notarized: 'Apple 官方公证',
      badge_private: '文件绝不上传云端',
      badge_ads: '无广告 · 免注册登录',
      badge_langs: '12 种界面语言 + RTL',
      tab_fapiao: 'OFD 与发票',
      tab_translate: '排版翻译',
      tab_sign: '编辑与签名',
      tab_grade: '红笔批改',
      chip_fapiao_t: 'OFD 与发票',
      chip_fapiao_s: '台账 · Excel · Word',
      chip_tr_t: '保留排版翻译',
      chip_tr_s: '12 种语言与双语对照',
      chip_sign_t: '编辑与签名',
      chip_sign_s: '轻松导入个人签名',
      chip_grade_t: '红笔批改',
      chip_grade_s: 'IB 分值与 9 大符号库',
      stat_size: '精简全能 Mac 安装包 (已公证)',
      stat_boot: '本地极速重复启动，零云端延迟',
      stat_langs: '种界面语言，含完整阿拉伯语 RTL',
      stat_cost: '永久免费，无订阅，无广告',
      dl_heading: '下载 PDF-OFD Pro v1.5.1',
      dl_sub: '开箱即用的独立安装包，无需额外安装运行环境。',
      dl_rec_mac: '新款 Mac 推荐',
      dl_rec_win: '您的 Windows 电脑推荐',
      dl_arm_t: 'macOS (Apple 芯片)',
      dl_arm_d: '适用于所有 Apple M 系列芯片 Mac (M1 / M2 / M3 / M4 / M5 及更新机型)。已通过 Apple 开发者签名与公证，内置 Apple Vision 离线 OCR。',
      dl_arm_btn: '下载 Apple 芯片版 .dmg ↓',
      dl_x86_t: 'macOS (Intel 芯片)',
      dl_x86_d: '适用于旧款 Intel 处理器 Mac (x86_64)。已通过 Apple 开发者签名与公证，支持原生离线 Apple Vision OCR。',
      dl_x86_btn: '下载 Intel Mac 版 .dmg ↓',
      dl_win_t: 'Windows 10 / 11 (64 位)',
      dl_win_d: '绿色便携 64 位 Windows 压缩包，已内置 RapidOCR 离线识别模型。请先右键「全部解压缩」，再双击 Start PDF-OFD Pro.vbs 启动。',
      dl_win_btn: '下载 Windows 版 .zip ↓',
      copy_sha: '复制',
      dl_install_note: '<strong>快速安装：</strong>Mac 用户双击 .dmg 将 PDF-OFD Pro 拖入「应用程序」即可使用（无 Gatekeeper 拦截），并可在文件菜单一键设为默认 PDF / OFD 应用。Windows 用户请先右键 .zip 选择<strong>全部解压缩</strong>，再双击 <strong>Start PDF-OFD Pro.vbs</strong> 启动（如遇 SmartScreen 提示请参见<a href="support.html">帮助支持</a>）。下载即表示同意<a href="terms.html">使用条款与免责声明</a>。',
      feat_heading: '日常办公与教学所需，一站搞定',
      feat_sub: '基于自研 PDF-OFD Engine Pro 纯净本地引擎打造，兼顾速度、准确度与隐私安全。',
      f1_t: 'PDF 编辑、填表与轻松电子签名',
      f1_d: '支持文字与图片编辑、合并、拆分、旋转、裁剪、压缩及永久涂黑脱敏。支持手写、输入或一键导入个人签名图片，完整支持表单填写、PKCS#7 数字证书签章及一键设为默认 PDF / OFD 应用。',
      f2_t: '原生 OFD 与电子发票台账',
      f2_d: '无需插件即可原生打开官方 .ofd 文档与数电 PDF 发票，精准提取价税合计、不含税金额、税额、购销方名称、税号及航班行程；可逐张保存到侧边发票台账，一键导出 Excel、Word、PDF 或双拼/四拼 A4 打印单。',
      f3_t: '保留原排版翻译与 12 种语言',
      f3_d: '支持整份 PDF 原位替换翻译，或生成左右双语对照 PDF 与 Word 文档，完整保留原有字体、表格、卡片与配色。支持 12 种原生界面语言即时切换，含完整阿拉伯语 RTL 排版。',
      f4_t: '红笔批改与教学评分工作室',
      f4_d: '专为教学打造的红笔批注、IB 与通用 1–10 题目分值面板（支持 1/2 分数、纯数字、+ 加分与 − 扣分）、自动总分与百分比统计、一键盖总分章、指令词库及 9 大学科符号库。',
      f5_t: '本地离线 OCR 与 14 语种朗读',
      f5_d: 'Mac 采用 Apple Vision，Windows 采用 RapidOCR，无需联网即可将扫描件转换为可搜索文本，并支持 14 种语言的逐词高亮朗读。',
      f6_t: 'Office 双向格式转换',
      f6_d: '支持将 Word (.docx)、Excel (.xlsx)、PowerPoint (.pptx)、CSV、Markdown、HTML、纯文本及图片转为高清 PDF，也可将 PDF 导出为可编辑的 Word、Excel、PPT 或图片。',
      lang_h: '面向全球团队与多语言办公打造',
      lang_sub: '整个界面支持 12 种原生语言即时切换（含完整阿拉伯语 RTL 镜像排版），整份 PDF 保留版式翻译，并内置离线 OCR 与 14 语种逐词高亮朗读。',
      lang_badge: '12 种界面语言 · 完整 RTL',
      lm_1_t: '保留排版文档翻译',
      lm_1_s: '支持原位替换 PDF、左右双语对照与 Word (.docx) 导出，可选在线翻译或 Ollama / LM Studio 100% 本地离线 AI。',
      lm_2_t: '14 语种自然语音朗读',
      lm_2_s: '调用系统本地语音引擎，支持在 PDF 页面上实时逐句与逐词高亮跟读。',
      lm_3_t: '多语言本地离线 OCR',
      lm_3_s: 'Mac 原生调用 Apple Vision，Windows 内置 RapidOCR 模型，无需上传任何扫描件到云端。',
      why_h: '为什么开发 PDF-OFD Pro',
      why_p1: '最初开发这款工具，是因为厌倦了为昂贵却始终无法满足日常全部需求的 PDF 订阅软件付费：干净地编辑和签名文档、不破坏原排版的多语言翻译、高效批改学生作业、原生打开 OFD 文件，以及整理各类发票与电子发票用于报销。',
      why_p2: '而网上大多数所谓的「免费」PDF 网站和软件充斥着广告、弹窗与 Bug，将私人文件上传到陌生服务器也让人不放心。PDF-OFD Pro 让所有操作都在您的本地电脑上完成，免费分享给全球用户。',
      chk_1: '所有文件 100% 保留在您的本地电脑',
      chk_2: '零订阅费、零广告、无需注册账号',
      chk_3: '已通过 Apple 开发者签名与官方公证',
      chk_4: '零数据采集、零行为追踪',
      faq_heading: '常见问题',
      q1: 'Mac 应该下载 Apple 芯片版还是 Intel 版？',
      a1: '点击 Mac 屏幕左上角苹果图标 →「关于本机」。如果「芯片」显示 Apple M1 / M2 / M3 / M4 / M5 或更新型号（2020 年底及之后的大多数新款 Mac），请下载 Apple 芯片版 .dmg；如果「处理器」显示 Intel，请下载 Intel 版 .dmg。',
      q2: '软件会把我的 PDF 或文档上传到云端吗？',
      a2: '不会。打开、编辑、签名、脱敏、OCR、OFD 转换及发票台账均 100% 在本地运行。仅在您主动点击时才会联网：在线文档翻译（同样支持通过 Ollama / LM Studio 完全离线运行）和手动「检查更新」。',
      q3: '为什么 Windows 首次打开会提示 SmartScreen？',
      a3: 'Mac 安装包已通过 Apple 公证，而免费的 Windows 绿色便携版暂未购买商业代码签名。请先全部解压缩后，在首次启动提示窗口点击「更多信息」→「仍要运行」即可正常使用。',
      q5: '软件界面和文档翻译支持哪些语言？',
      a5: '桌面界面支持 12 种语言即时切换：英语、简体中文、繁体中文、西班牙语、德语、俄语、阿拉伯语（完整 RTL 排版）、越南语、泰语、印地语、他加禄语和高棉语。文档翻译支持 21+ 种语言原位或双语对照输出，完整保留原有排版。',
      q4: '什么是 OFD？侧边发票台账如何汇总多张发票？',
      a4: 'OFD（开放版式文档）是中国官方电子公文与发票标准。PDF-OFD Pro 可在 Mac 与 Windows 上原生打开 .ofd 发票，提取金额、税额、购销方与行程，并逐张保存到本地台账，一键导出 Excel、Word 或 PDF 报销单。',
      footer_copy: '© 2026 PDF-OFD Pro · 免费独立桌面工具。',
      foot_support: '关于与帮助',
      foot_privacy: '隐私政策',
      foot_terms: '条款与免责声明'
    }
  };

  var PREVIEWS = {
    fapiao: function () {
      if (lang === 'zh') {
        return (
          '<div class="p-head"><div><div class="p-title">发票报销台账 (3 张)</div><div class="p-sub">原生支持数电 PDF / 航空行程单 / OFD · 自动查重</div></div><span class="stamp-green">总计 ¥3,560.15</span></div>' +
          '<div class="p-box">' +
            '<div class="p-row"><span><span aria-hidden="true">✈️</span> 中国国际航空 · CA101 / CA112 (OFD)</span><span class="p-amt">¥2,958.00</span></div>' +
            '<div class="p-row"><span><span aria-hidden="true">🚕</span> 北京滴滴出行 · *客运服务费 (3%)</span><span class="p-amt">¥258.85</span></div>' +
            '<div class="p-row"><span><span aria-hidden="true">🚕</span> 北京滴滴出行 · *客运服务费 (3%)</span><span class="p-amt">¥343.30</span></div>' +
          '</div>' +
          '<div class="p-foot"><span>不含税 ¥3,542.61 · 税额 ¥17.54</span><strong>一键导出 Excel · Word · PDF</strong></div>'
        );
      }
      return (
        '<div class="p-head"><div><div class="p-title">Fapiao Reimbursement Ledger (3)</div><div class="p-sub">Native Chinese OFD &amp; STA PDF · Auto Duplicate Check</div></div><span class="stamp-green">Total ¥3,560.15</span></div>' +
        '<div class="p-box">' +
          '<div class="p-row"><span><span aria-hidden="true">✈️</span> Air China · CA101 / CA112 (OFD)</span><span class="p-amt">¥2,958.00</span></div>' +
          '<div class="p-row"><span><span aria-hidden="true">🚕</span> Didi Mobility · Passenger Service (3%)</span><span class="p-amt">¥258.85</span></div>' +
          '<div class="p-row"><span><span aria-hidden="true">🚕</span> Didi Mobility · Passenger Service (3%)</span><span class="p-amt">¥343.30</span></div>' +
        '</div>' +
        '<div class="p-foot"><span>Subtotal ¥3,542.61 · Tax ¥17.54</span><strong>Export Excel · Word · PDF</strong></div>'
      );
    },
    translate: function () {
      var isZh = lang === 'zh';
      return (
        '<div class="p-head"><div><div class="p-title">' + (isZh ? '保留排版双语对照翻译' : 'Side-by-Side Bilingual Translation') + '</div><div class="p-sub">' + (isZh ? '完整保留字号、卡片边框、表格与配色' : 'Preserves font sizing, cards, tables, and colors') + '</div></div><span class="stamp-green">EN → 简体中文</span></div>' +
        '<div class="p-bilingual">' +
          '<div class="p-col"><div class="p-col-lbl">' + (isZh ? '原文 (Original)' : 'Original') + '</div>CloudBite Bakery is a fast-growing Shanghai bakery chain known for flaky French-style morning pastries and specialty lattes.</div>' +
          '<div class="p-col"><div class="p-col-lbl">' + (isZh ? '译文 (Translated)' : 'Translated') + '</div>CloudBite 面包店是一家快速发展的上海连锁面包店，以酥脆的法式早餐糕点和特色拿铁闻名。</div>' +
        '</div>' +
        '<div class="p-foot"><span>' + (isZh ? '原位替换 PDF · 双语对照 · Word (.docx)' : 'In-Place PDF · Bilingual Spread · Word (.docx)') + '</span><strong>' + (isZh ? '12 种界面语言 + RTL' : '12 UI Languages + RTL') + '</strong></div>'
      );
    },
    sign: function () {
      var isZh = lang === 'zh';
      return (
        '<div class="p-head"><div><div class="p-title">' + (isZh ? 'PDF 电子签名与表单填写' : 'PDF Signing &amp; Easy Signature Import') + '</div><div class="p-sub">' + (isZh ? '支持导入透明签名图片、手写或数字证书签章' : 'Import a signature photo, draw, type, or PKCS#7 sign') + '</div></div><span class="stamp-green">' + (isZh ? 'PKCS#7 已验证 ✓' : 'PKCS#7 Verified ✓') + '</span></div>' +
        '<div class="p-box">' +
          '<div class="p-row"><span>' + (isZh ? '1. 导入或手写个人签名（自动去白底）' : '1. Import signature image (auto transparent background)') + '</span><strong>' + (isZh ? '一键去底' : '1-Click') + '</strong></div>' +
          '<div class="p-row"><span>' + (isZh ? '2. 拖放到页面任意位置并保存个人签名库' : '2. Place anywhere on page &amp; save in local vault') + '</span><strong>' + (isZh ? '本地签名库' : 'Local Vault') + '</strong></div>' +
          '<div class="p-row"><span>' + (isZh ? '3. 永久涂黑脱敏与 AES-256 加密保护' : '3. Forensic redaction &amp; AES-256 encryption') + '</span><strong>' + (isZh ? '零信息泄露' : '0 Leaks') + '</strong></div>' +
        '</div>' +
        '<div class="p-foot"><svg width="116" height="24" viewBox="0 0 160 36" fill="none" aria-hidden="true"><path d="M8 26 C14 7, 20 7, 22 24 C25 13, 33 6, 37 22 C41 16, 47 13, 52 19 C57 25, 65 9, 71 19 C76 26, 85 11, 95 17 C106 23, 122 14, 148 16" stroke="#1e3a8a" stroke-width="2.2" stroke-linecap="round"/></svg><strong>' + (isZh ? '100% 本地安全保存' : '100% Stored Locally') + '</strong></div>'
      );
    },
    grade: function () {
      var isZh = lang === 'zh';
      return (
        '<div class="p-head"><div><div class="p-title">' + (isZh ? '红笔批改与 9 大学科符号库' : 'Red-Pen Grading &amp; 9 Subject Banks') + '</div><div class="p-sub">' + (isZh ? '支持自动累计总分、评语印章与 IB 指令词' : 'Running score tallies, rubric stamps &amp; IB terms') + '</div></div><span class="stamp-red">EVALUATE +4 ✓</span></div>' +
        '<div class="p-box">' +
          '<div class="p-row"><span>' + (isZh ? '数学与逻辑' : 'Math &amp; Logic') + '</span><strong>∑ ∫ ∂ ∞ ≠ ≤ ≥ ∀ ∃ ∈ ⇒</strong></div>' +
          '<div class="p-row"><span>' + (isZh ? '理科 (化学 / 物理 / 生物)' : 'Science (Chem / Phys / Bio)') + '</span><strong>⇌ ΔH Ω λ ℏ χ² CO₂ ATP</strong></div>' +
          '<div class="p-row"><span>' + (isZh ? '商管 / 经济 / 计算机' : 'Business / Econ / CS') + '</span><strong>ROCE SWOT STEEPLE O(n log n)</strong></div>' +
        '</div>' +
        '<div class="p-foot"><span>' + (isZh ? '本页总分：18 / 20 · 文档总分：46 / 50' : 'Page Total: 18 / 20 · Doc Total: 46 / 50') + '</span><strong>' + (isZh ? '319 个矢量学科符号' : '319 Crisp Vector Symbols') + '</strong></div>'
      );
    }
  };

  var enOriginals = {};
  var activePreview = 'sign';
  var EN_TITLE = document.title;

  function captureOriginals() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k && !(k in enOriginals)) enOriginals[k] = el.innerHTML;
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

  function applyLang(nextLang, persist) {
    captureOriginals();
    lang = nextLang;
    document.documentElement.lang = (lang === 'zh') ? 'zh-Hans' : 'en';
    document.title = (lang === 'zh')
      ? 'PDF-OFD Pro | 免费本地 PDF 与 OFD 桌面套件 (Mac 与 Windows)'
      : EN_TITLE;
    var btn = document.getElementById('btnLangToggle');
    if (btn) {
      btn.textContent = (lang === 'zh') ? 'English' : '中文';
      btn.setAttribute('aria-label', (lang === 'zh') ? 'Switch to English' : '切换为中文');
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (lang === 'zh' && STRINGS.zh[k]) {
        el.innerHTML = STRINGS.zh[k];
      } else if (k in enOriginals) {
        el.innerHTML = enOriginals[k];
      }
    });
    renderPreview(activePreview);
    highlightVisitorOS();
    if (persist !== false) {
      try { localStorage.setItem('pdf_ofd_site_lang', lang); } catch (_) {}
    }
  }

  function highlightVisitorOS() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var heroBtn = document.getElementById('heroPrimaryBtn');
    var heroSec = document.getElementById('heroSecondaryBtn');
    var cardArm = document.getElementById('cardArm64');
    var cardWin = document.getElementById('cardWin64');
    var tagMac = document.getElementById('recTagMac');
    var tagWin = document.getElementById('recTagWin');
    if (ua.indexOf('windows') >= 0 && cardWin && cardArm) {
      cardArm.classList.remove('recommended');
      cardWin.classList.add('recommended');
      var armBtn = cardArm.querySelector('a.btn');
      var winBtn = cardWin.querySelector('a.btn');
      if (armBtn) { armBtn.classList.remove('btn-primary'); armBtn.classList.add('btn-ghost'); }
      if (winBtn) { winBtn.classList.remove('btn-ghost'); winBtn.classList.add('btn-primary'); }
      if (tagMac) tagMac.style.display = 'none';
      if (tagWin) tagWin.style.display = 'inline-block';
      if (heroBtn) {
        heroBtn.textContent = (lang === 'zh') ? '下载 Windows 10/11 版 ↓' : 'Download for Windows 10/11 ↓';
        heroBtn.setAttribute('href', '#cardWin64');
      }
      if (heroSec) {
        heroSec.textContent = (lang === 'zh') ? '全部版本 (Apple 芯片与 Intel Mac)' : 'All Platforms (Apple Silicon & Intel Mac)';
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
        var next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabEls.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabEls.length) % tabEls.length;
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

    var langBtn = document.getElementById('btnLangToggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        applyLang(lang === 'en' ? 'zh' : 'en', true);
      });
    }

    document.querySelectorAll('.sha-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sha = btn.getAttribute('data-sha') || '';
        var lbl = btn.querySelector('span:last-child');
        if (!sha) return;
        copyText(sha).then(function () {
          if (!lbl) return;
          clearTimeout(btn._copyTimer);
          lbl.textContent = (lang === 'zh') ? '已复制 ✓' : 'Copied ✓';
          btn._copyTimer = setTimeout(function () {
            lbl.textContent = (lang === 'zh') ? STRINGS.zh.copy_sha : 'Copy';
          }, 1600);
        }).catch(function () {});
      });
    });

    renderPreview('sign');
    highlightVisitorOS();

    try {
      var saved = localStorage.getItem('pdf_ofd_site_lang');
      if (saved === 'zh') {
        applyLang('zh', false);
      } else if (!saved && /^zh/i.test(navigator.language || '')) {
        applyLang('zh', false);
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
