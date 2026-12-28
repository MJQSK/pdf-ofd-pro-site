/* PDF-OFD Pro, 108-Language Localization Engine
 * Core built-in: English / 简体中文 / 繁體中文 / Русский
 * Lazy-loaded packs (104): 104 additional global & regional languages with automatic RTL for ar/fa/ps/ur/sd/he
 * Preserves original English strings in WeakMaps for instant, lossless live switching
 * without losing open PDFs, edits, or scroll state.
 */
import { RU_DICT, translatePatternRu } from './i18n_ru.js';

const LANG_STORAGE_KEY = 'pdfstudio_lang';
const SUPPORTED_LANGS = ['en', 'zh-Hans', 'zh-Hant', 'yue', 'ru', 'es', 'pt', 'fr', 'de', 'it', 'nl', 'sv', 'da', 'no', 'fi', 'is', 'ga', 'ca', 'eu', 'gl', 'mt', 'pl', 'cs', 'sk', 'hu', 'ro', 'bg', 'hr', 'bs', 'sl', 'sr', 'mk', 'sq', 'lt', 'lv', 'et', 'el', 'tr', 'az', 'uz', 'kk', 'ky', 'tg', 'tk', 'mn', 'ka', 'hy', 'ku', 'ja', 'ko', 'id', 'ms', 'jv', 'su', 'tl', 'ceb', 'ilo', 'hmn', 'mi', 'vi', 'th', 'lo', 'my', 'km', 'hi', 'bho', 'mai', 'bn', 'as', 'or', 'pa', 'mr', 'gu', 'te', 'ta', 'kn', 'ml', 'ne', 'si', 'ar', 'fa', 'ps', 'ur', 'sd', 'he', 'af', 'sw', 'ha', 'yo', 'ig', 'ak', 'wo', 'ln', 'lg', 'ny', 'am', 'ti', 'om', 'so', 'rw', 'zu', 'xh', 'st', 'sn', 'mg', 'ht', 'qu', 'gn'];
const RTL_LANGS = new Set(['ar', 'fa', 'ps', 'ur', 'sd', 'he']);
const LANG_BADGES = {
  en: '🌐 EN',
  'zh-Hans': '🌐 简',
  'zh-Hant': '🌐 繁',
  yue: '🌐 粵',
  ru: '🌐 РУ',
  es: '🌐 ES',
  pt: '🌐 PT',
  fr: '🌐 FR',
  de: '🌐 DE',
  it: '🌐 IT',
  nl: '🌐 NL',
  sv: '🌐 SV',
  da: '🌐 DA',
  no: '🌐 NO',
  fi: '🌐 FI',
  is: '🌐 IS',
  ga: '🌐 GA',
  ca: '🌐 CA',
  eu: '🌐 EU',
  gl: '🌐 GL',
  mt: '🌐 MT',
  pl: '🌐 PL',
  cs: '🌐 CS',
  sk: '🌐 SK',
  hu: '🌐 HU',
  ro: '🌐 RO',
  bg: '🌐 BG',
  hr: '🌐 HR',
  bs: '🌐 BS',
  sl: '🌐 SL',
  sr: '🌐 SR',
  mk: '🌐 MK',
  sq: '🌐 SQ',
  lt: '🌐 LT',
  lv: '🌐 LV',
  et: '🌐 ET',
  el: '🌐 EL',
  tr: '🌐 TR',
  az: '🌐 AZ',
  uz: '🌐 UZ',
  kk: '🌐 KK',
  ky: '🌐 KY',
  tg: '🌐 TG',
  tk: '🌐 TK',
  mn: '🌐 MN',
  ka: '🌐 KA',
  hy: '🌐 HY',
  ku: '🌐 KU',
  ja: '🌐 日本',
  ko: '🌐 한',
  id: '🌐 ID',
  ms: '🌐 MS',
  jv: '🌐 JV',
  su: '🌐 SU',
  tl: '🌐 TL',
  ceb: '🌐 CEB',
  ilo: '🌐 ILO',
  hmn: '🌐 HMN',
  mi: '🌐 MI',
  vi: '🌐 VI',
  th: '🌐 TH',
  lo: '🌐 LO',
  my: '🌐 MY',
  km: '🌐 KM',
  hi: '🌐 HI',
  bho: '🌐 BHO',
  mai: '🌐 MAI',
  bn: '🌐 BN',
  as: '🌐 AS',
  or: '🌐 OR',
  pa: '🌐 PA',
  mr: '🌐 MR',
  gu: '🌐 GU',
  te: '🌐 TE',
  ta: '🌐 TA',
  kn: '🌐 KN',
  ml: '🌐 ML',
  ne: '🌐 NE',
  si: '🌐 SI',
  ar: '🌐 عر',
  fa: '🌐 فا',
  ps: '🌐 پښ',
  ur: '🌐 ار',
  sd: '🌐 سن',
  he: '🌐 עב',
  af: '🌐 AF',
  sw: '🌐 SW',
  ha: '🌐 HA',
  yo: '🌐 YO',
  ig: '🌐 IG',
  ak: '🌐 AK',
  wo: '🌐 WO',
  ln: '🌐 LN',
  lg: '🌐 LG',
  ny: '🌐 NY',
  am: '🌐 AM',
  ti: '🌐 TI',
  om: '🌐 OM',
  so: '🌐 SO',
  rw: '🌐 RW',
  zu: '🌐 ZU',
  xh: '🌐 XH',
  st: '🌐 ST',
  sn: '🌐 SN',
  mg: '🌐 MG',
  ht: '🌐 HT',
  qu: '🌐 QU',
  gn: '🌐 GN',
};
const LANG_SEARCH_ALIASES = {
  en: 'english',
  'zh-Hans': 'chinese simplified mandarin putonghua zhongwen jianti',
  'zh-Hant': 'chinese traditional fantizi fanti',
  yue: 'cantonese yue guangdonghua guangzhouhua',
  ru: 'russian russkiy',
  es: 'spanish espanol castellano',
  pt: 'portuguese portugues',
  fr: 'french francais',
  de: 'german deutsch',
  it: 'italian italiano',
  nl: 'dutch nederlands flemish',
  sv: 'swedish svenska',
  da: 'danish dansk',
  no: 'norwegian norsk bokmal nynorsk',
  fi: 'finnish suomi',
  is: 'icelandic islenska',
  ga: 'irish gaelic gaeilge',
  ca: 'catalan catala valencian',
  eu: 'basque euskara',
  gl: 'galician galego',
  mt: 'maltese malti',
  pl: 'polish polski',
  cs: 'czech cestina',
  sk: 'slovak slovencina',
  hu: 'hungarian magyar',
  ro: 'romanian romana',
  bg: 'bulgarian balgarski',
  hr: 'croatian hrvatski',
  bs: 'bosnian bosanski',
  sl: 'slovenian slovene slovenscina',
  sr: 'serbian srpski',
  mk: 'macedonian makedonski',
  sq: 'albanian shqip',
  lt: 'lithuanian lietuviu',
  lv: 'latvian latviesu',
  et: 'estonian eesti',
  el: 'greek ellinika',
  tr: 'turkish turkce',
  az: 'azerbaijani azeri azerbaycanca',
  uz: 'uzbek ozbek',
  kk: 'kazakh qazaqsha',
  ky: 'kyrgyz kirghiz kyrgyzcha',
  tg: 'tajik tojiki',
  tk: 'turkmen turkmence',
  mn: 'mongolian mongol',
  ka: 'georgian kartuli',
  hy: 'armenian hayeren',
  ku: 'kurdish kurdi kurmanji',
  ja: 'japanese nihongo',
  ko: 'korean hangul hangugeo hangukeo',
  id: 'indonesian bahasa',
  ms: 'malay bahasa melayu',
  jv: 'javanese basa jawa',
  su: 'sundanese basa sunda',
  tl: 'tagalog filipino pilipino',
  ceb: 'cebuano bisaya binisaya visayan',
  ilo: 'ilocano iloko ilokano',
  hmn: 'hmong hmoob',
  mi: 'maori te reo',
  vi: 'vietnamese tieng viet',
  th: 'thai phasa thai',
  lo: 'lao laotian',
  my: 'burmese myanmar',
  km: 'khmer cambodian',
  hi: 'hindi',
  bho: 'bhojpuri',
  mai: 'maithili',
  bn: 'bengali bangla',
  as: 'assamese asamiya',
  or: 'odia oriya',
  pa: 'punjabi panjabi',
  mr: 'marathi',
  gu: 'gujarati',
  te: 'telugu',
  ta: 'tamil',
  kn: 'kannada',
  ml: 'malayalam',
  ne: 'nepali nepalese',
  si: 'sinhala sinhalese',
  ar: 'arabic arabiya',
  fa: 'persian farsi',
  ps: 'pashto pushto',
  ur: 'urdu',
  sd: 'sindhi',
  he: 'hebrew ivrit',
  af: 'afrikaans',
  sw: 'swahili kiswahili',
  ha: 'hausa',
  yo: 'yoruba',
  ig: 'igbo',
  ak: 'akan twi',
  wo: 'wolof',
  ln: 'lingala',
  lg: 'luganda ganda',
  ny: 'chichewa nyanja chewa',
  am: 'amharic amarigna',
  ti: 'tigrinya tigrigna',
  om: 'oromo afaan oromoo',
  so: 'somali soomaali',
  rw: 'kinyarwanda rwanda',
  zu: 'zulu isizulu',
  xh: 'xhosa isixhosa',
  st: 'sesotho sotho southern sotho',
  sn: 'shona chishona',
  mg: 'malagasy',
  ht: 'haitian creole kreyol ayisyen',
  qu: 'quechua runasimi',
  gn: 'guarani avanee',
};
const KEY_ALIASES = {
  'Keyboard Shortcuts & Help (?)': 'Keyboard Shortcuts (?)',
  'Keyboard Shortcuts & Help': 'Keyboard Shortcuts',
  // Mobile Core UI aliases -> verified semantically accurate existing 108-language DICT keys
  'Files': 'File',
  'Sign': 'E-Sign',
  'OFD & e-Fapiao': 'Fapiao & OFD Manager',
  'OFD & Chinese e-Fapiao Inspector': 'Chinese Fapiao & OFD Inspector',
  'Quick Actions': 'All Tools',
  'Open File': 'Open File…',
  'Save PDF Copy': 'Download PDF Copy',
  'Apply Signature': 'Apply',
  'Create Signature': 'Add Signature to Vault',
  'Save to Vault': 'Save Signature',
  'View Page': 'View',
  'Organize Pages': 'Organize pages',
  'No Document Open': 'Open a PDF or OFD first',
  'Fit': 'Fit Width',
  'Play': 'Read',
  'Reading speed': 'Reading Speed',
  '+ Blank': '+ Blank Page',
  '+ Add PDFs or Images': 'Select files',
  'Photo': 'Upload Image',
  'Choose Signature Photo': 'Upload Image',
  'Filename': 'Output Filename',
  'Unsaved changes': 'Unsaved Changes',
  'Placement Preview': 'Place Signature',
  'Invoice #': 'Invoice No.',
  'Issue Date': 'Date',
  'Previous page': 'Previous Page',
  'Next page': 'Next Page',
  'Type your name…': 'Name or Initials',
};
function normalizeSearchText(str) {
  return (str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
const DYNAMIC_PACKS = {}; // lang -> { DICT, translatePattern }
const PACK_LOADERS = {};  // lang -> Promise

async function loadLangPack(lang) {
  if (!lang || ['en', 'zh-Hans', 'zh-Hant', 'ru'].includes(lang)) return null;
  if (DYNAMIC_PACKS[lang]) return DYNAMIC_PACKS[lang];
  if (!PACK_LOADERS[lang]) {
    PACK_LOADERS[lang] = import(`./i18n_${lang}.js?v=1.5.3`)
      .then((mod) => {
        DYNAMIC_PACKS[lang] = { DICT: mod.DICT || {}, translatePattern: mod.translatePattern || null };
        return DYNAMIC_PACKS[lang];
      })
      .catch((err) => {
        console.warn(`Could not load i18n pack for ${lang}:`, err);
        delete PACK_LOADERS[lang];
        return null;
      });
  }
  return PACK_LOADERS[lang];
}

// Exact phrase dictionary: English -> [Simplified Chinese (zh-Hans), Traditional Chinese (zh-Hant)]
const DICT = {
  // ---- Top Bar & File Menu ----
  'Menu': ['菜单', '選單'],
  'Outline': ['描边', '描邊'],
  'Auto (Detect)': ['自动检测', '自動偵測'],
  'Select All': ['全选', '全選'],
  'Clear Selection': ['清除选择', '清除選取'],
  'Duplicate Page': ['复制此页', '複製此頁'],
  'Delete Page': ['删除此页', '刪除此頁'],
  'Rotate +90°': ['顺时针旋转 90°', '順時針旋轉 90°'],
  'Download Diff PDF': ['下载差异 PDF', '下載差異 PDF'],
  'Add Open Tabs': ['添加已打开标签页', '加入已開啟分頁'],
  'Drop PDF, OFD, Office, or Image files here to combine': ['将 PDF、OFD、Office 或图片拖放到此处合并', '將 PDF、OFD、Office 或圖片拖放到此處合併'],
  'Home & Recent Files': ['主页与最近文件', '首頁與最近檔案'],
  'Undo': ['撤销', '復原'],
  'Redo': ['重做', '重做'],
  'Save': ['保存', '儲存'],
  'Print': ['打印', '列印'],
  'Undo (⌘Z)': ['撤销 (⌘Z)', '復原 (⌘Z)'],
  'Redo (⌘⇧Z)': ['重做 (⌘⇧Z)', '重做 (⌘⇧Z)'],
  'Save to Disk (⌘S)': ['保存到本地 (⌘S)', '儲存至磁碟 (⌘S)'],
  'Print PDF (⌘P)': ['打印 PDF (⌘P)', '列印 PDF (⌘P)'],
  'Download PDF Copy': ['下载 PDF 副本', '下載 PDF 副本'],
  'Find & Replace (⌘F)': ['查找与替换 (⌘F)', '尋找與取代 (⌘F)'],
  'Side-by-Side Split View (⌘⇧D)': ['左右分屏对照视图 (⌘⇧D)', '左右分割對照檢視 (⌘⇧D)'],
  'Command Palette (⌘K)': ['命令面板 (⌘K)', '命令面板 (⌘K)'],
  'Read / Presentation Mode (⌘\\)': ['阅读 / 演示模式 (⌘\\)', '閱讀 / 簡報模式 (⌘\\)'],
  'Read / Presentation Mode (⌘\\\\)': ['阅读 / 演示模式 (⌘\\)', '閱讀 / 簡報模式 (⌘\\)'],
  'Keyboard Shortcuts (?)': ['快捷键 (?)', '快捷鍵 (?)'],
  'Switch Dark Gray / Light Gray Theme': ['切换深色 / 浅色主题', '切換深色 / 淺色主題'],
  'Language / 语言 / 語言': ['语言 / Language / 語言 / Язык', '語言 / Language / 语言 / Язык'],
  'Language / 语言 / 語言 / Язык': ['语言 / Language / 語言 / Язык', '語言 / Language / 语言 / Язык'],

  'Open PDF / Office File…': ['打开 PDF / Office 文件…', '開啟 PDF / Office 檔案…'],
  'Open File (⌘O)': ['打开文件 (⌘O)', '開啟檔案 (⌘O)'],
  'Create Blank PDF': ['新建空白 PDF', '建立空白 PDF'],
  'New Blank PDF': ['新建空白 PDF', '建立空白 PDF'],
  'Hide Tools Panel': ['隐藏工具栏', '隱藏工具列'],
  'Show Tools Panel': ['显示工具栏', '顯示工具列'],
  'Tool': ['工具', '工具'],
  'OCR': ['OCR 识别', 'OCR 辨識'],
  'View': ['视图', '檢視'],
  'File': ['文件', '檔案'],
  'Audio': ['音频', '音訊'],
  'Security': ['安全', '安全'],
  'Forms': ['表单', '表單'],
  'Pages': ['页面', '頁面'],
  'Save / Save As…': ['保存 / 另存为…', '儲存 / 另存新檔…'],
  'Download Copy': ['下载副本', '下載副本'],
  'Print…': ['打印…', '列印…'],
  'Combine Files into PDF…': ['合并多个文件为 PDF…', '合併多個檔案為 PDF…'],
  'Compare Two PDFs…': ['对比两个 PDF 文件…', '比對兩個 PDF 檔案…'],
  'Advanced Search Across Folder…': ['跨文件夹高级搜索…', '跨資料夾進階搜尋…'],
  'Action Wizard (Batch)…': ['批量处理向导…', '批次處理精靈…'],
  'Document Properties…': ['文档属性…', '文件屬性…'],
  "Set as Default PDF / OFD App…": ["设为默认 PDF / OFD 应用…", "設為預設 PDF / OFD 應用程式…"],
  "Check for Updates…": ["检查更新…", "檢查更新…"],
  "Default PDF & OFD App": ["默认 PDF 与 OFD 应用", "預設 PDF 與 OFD 應用程式"],
  "Check for Updates": ["检查更新", "檢查更新"],
  "All stamped scores add to your Running Score Tally automatically. Switch to 1/2 Fraction anytime to mark out of /2, /4, /6, /10, or any question total.": ["所有加盖的分值会自动计入实时总分统计。随时切换到「1/2 分数」即可按 /2、/4、/6、/10 或任意满分批改。", "所有蓋上的分數都會自動計入即時總分統計。隨時切換到「1/2 分數」即可按 /2、/4、/6、/10 或任意滿分批改。"],
  "Custom question max marks": ["自定义单题满分", "自訂單題滿分"],
  "Pin score stamp to Dashboard": ["将分值印章固定到常用面板", "將分數印章釘選至常用面板"],
  "Windows note: Clicking Set as Default registers PDF-OFD Pro for your Windows account (no admin needed). For .ofd files it takes effect immediately; for .pdf files, Windows Settings will open so you can select PDF-OFD Pro.": ["Windows 说明：点击「设为默认」会将 PDF-OFD Pro 注册到您的 Windows 账户（无需管理员权限）。.ofd 文件会立即生效；.pdf 文件将打开 Windows 设置供您选择 PDF-OFD Pro。", "Windows 說明：點擊「設為預設」會將 PDF-OFD Pro 註冊至您的 Windows 帳戶（無需管理員權限）。.ofd 檔案會立即生效；.pdf 檔案將開啟 Windows 設定供您選擇 PDF-OFD Pro。"],
  "One-click default app switching is built into the standalone PDF-OFD Pro desktop app on macOS and Windows. On macOS, you can also right-click any .pdf or .ofd file in Finder, choose Get Info, select PDF-OFD Pro under Open with, and click Change All.": ["一键切换默认应用内置于 macOS 与 Windows 独立桌面版 PDF-OFD Pro 中。在 macOS 上，您也可以在访达中右键点击任意 .pdf 或 .ofd 文件，选择「显示简介」，在「打开方式」中选择 PDF-OFD Pro 并点击「全部更改」。", "一鍵切換預設應用程式內建於 macOS 與 Windows 獨立桌面版 PDF-OFD Pro 中。在 macOS 上，您也可以在 Finder 中右鍵點擊任意 .pdf 或 .ofd 檔案，選擇「取得資訊」，在「打開檔案的應用程式」中選擇 PDF-OFD Pro 並點擊「全部更改」。"],
  "Checking for updates…": ["正在检查更新…", "正在檢查更新…"],
  "Current version:": ["当前版本：", "目前版本："],
  "Check your internet connection or open the website directly.": ["请检查网络连接，或直接打开官网查看。", "請檢查網路連線，或直接開啟官網查看。"],
  "New version available:": ["发现新版本：", "發現新版本："],
  "Your saved signatures and Fapiao Ledger stay intact when you upgrade.": ["升级时您保存的签名和发票台账将完整保留。", "升級時您儲存的簽名與發票台帳將完整保留。"],
  "Download Update": ["下载更新", "下載更新"],
  "This is the latest version available.": ["已是最新可用版本。", "已是最新可用版本。"],
  "Could not check for updates:": ["无法检查更新：", "無法檢查更新："],
  "Open PDF and OFD files directly in PDF-OFD Pro by default.": ["将 PDF-OFD Pro 设为默认应用，双击直接打开 PDF 与 OFD 文件。", "將 PDF-OFD Pro 設為預設應用程式，按兩下直接開啟 PDF 與 OFD 檔案。"],
  "Set PDF-OFD Pro as your default viewer for OFD files.": ["将 PDF-OFD Pro 设为 OFD 发票与文档的默认打开方式。", "將 PDF-OFD Pro 設為 OFD 發票與文件的預設開啟程式。"],
  "Set PDF-OFD Pro as your default viewer for PDF files.": ["将 PDF-OFD Pro 设为 PDF 文档的默认打开方式。", "將 PDF-OFD Pro 設為 PDF 文件的預設開啟程式。"],
  "Set as Default…": ["设为默认…", "設為預設…"],
  "Set as Default": ["设为默认", "設為預設"],
  "Set Both as Default": ["同时设为默认", "同時設為預設"],
  "Register Both (.pdf & .ofd)": ["同时注册 (.pdf 与 .ofd)", "同時註冊 (.pdf 與 .ofd)"],
  "Open Default Apps": ["打开默认应用设置", "開啟預設應用程式設定"],
  "PDF Documents (.pdf)": ["PDF 文档 (.pdf)", "PDF 文件 (.pdf)"],
  "OFD Invoices & Documents (.ofd)": ["OFD 发票与文档 (.ofd)", "OFD 發票與文件 (.ofd)"],
  "Current default:": ["当前默认应用：", "目前預設程式："],
  "✓ Default": ["✓ 已设默认", "✓ 已設預設"],
  "Choose which document types open automatically in PDF-OFD Pro when you double-click them.": ["选择双击时自动使用 PDF-OFD Pro 打开的文件格式。", "選擇按兩下時自動使用 PDF-OFD Pro 開啟的檔案格式。"],
  "Changes take effect immediately on macOS. You can switch back to Apple Preview anytime from Finder (Get Info → Open with → Change All).": ["在 macOS 上立即生效。如需恢复为系统「预览」，随时可在访达中右键文件 → 显示简介 → 打开方式 → 全部更改。", "在 macOS 上立即生效。如需恢復為系統「預覽程式」，隨時可在 Finder 中右鍵檔案 → 取得資訊 → 打開檔案的應用程式 → 全部更改。"],
  "Default app updated": ["默认应用已更新", "預設應用程式已更新"],
  "You are up to date": ["当前已是最新版本", "目前已是最新版本"],
  "✓ Latest": ["✓ 最新版", "✓ 最新版"],
  "Open Website": ["打开官网", "開啟官網"],
  "Could not reach update server": ["无法连接更新服务器", "無法連線更新伺服器"],
  "Checking current default apps…": ["正在检测当前默认应用…", "正在偵測目前預設程式…"],
  "Dismiss": ["不再提示", "不再提示"],
  "🎯 Question Scores (IB / 1–10)": ["🎯 题目分值 (IB / 1–10)", "🎯 題目分值 (IB / 1–10)"],
  "1/2 Fraction": ["1/2 分数", "1/2 分數"],
  "2 Plain": ["2 纯数字", "2 純數字"],
  "+2 Plus": ["+2 加分", "+2 加分"],
  "−2 Minus": ["−2 扣分", "−2 扣分"],
  "Quick Deductions (−1 to −10)": ["快捷扣分 (−1 至 −10)", "快捷扣分 (−1 至 −10)"],
  "IB Full Marks (1-Click)": ["IB 满分速打 (一键)", "IB 滿分速打 (一鍵)"],
  "Quick Question Scores (1–10)": ["常用题目分值 (1–10)", "常用題目分值 (1–10)"],
  "Question Out Of (IB / Any)": ["本题满分 (IB / 自定义)", "本題滿分 (IB / 自訂)"],
  "Stamp Total": ["盖总分章", "蓋總分章"],
  "Unknown": ["未知", "未知"],
  "None": ["无", "無"],
  "Enter a score first": ["请先输入分数", "請先輸入分數"],
  "Could not update default app": ["无法更新默认应用", "無法更新預設應用程式"],
  "Registered PDF-OFD Pro. Select it in Windows Default Apps.": ["已注册 PDF-OFD Pro，请在 Windows 默认应用中选择。", "已註冊 PDF-OFD Pro，請在 Windows 預設應用程式中選擇。"],
  "Deductions (−1 to −10) automatically subtract from your Running Score Tally. Switch styles anytime. Your preference is saved automatically.": ["扣分 (−1 至 −10) 会自动从实时总分中扣除。随时可切换风格，偏好将自动保存。", "扣分 (−1 至 −10) 會自動從即時總分中扣除。隨時可切換風格，偏好將自動儲存。"],

  // ---- Primary Subbar ----
  'All tools': ['全部工具', '全部工具'],
  'Edit': ['编辑', '編輯'],
  'Convert': ['转换', '轉換'],
  'E-Sign': ['电子签名', '電子簽名'],
  'All Tools': ['全部工具', '全部工具'],

  // ---- Search & Signature Popovers ----
  'Find text in PDF': ['在 PDF 中查找文本', '在 PDF 中尋找文字'],
  'Find text in PDF…': ['在 PDF 中查找文本…', '在 PDF 中尋找文字…'],
  'Replace with text': ['替换为文本', '取代為文字'],
  'Replace with…': ['替换为…', '取代為…'],
  'Replace All': ['全部替换', '全部取代'],
  'Previous': ['上一个', '上一個'],
  'Next': ['下一个', '下一個'],
  'Show Find & Replace': ['显示查找与替换', '顯示尋找與取代'],
  'Search Across Folder of PDFs': ['跨文件夹搜索 PDF', '跨資料夾搜尋 PDF'],
  'Sign Yourself: Saved Signatures': ['亲自签名，已保存签名', '親自簽名，已儲存簽名'],
  '+ Add / Import Signature': ['+ 添加 / 导入签名', '+ 新增 / 匯入簽名'],

  // ---- Quick Action Rail & Bottom HUD ----
  'Select Text (V)': ['选择文本 (V)', '選取文字 (V)'],
  'Hand Tool / Pan (H)': ['抓手拖动工具 (H)', '手形拖曳工具 (H)'],
  'Add Sticky Comment': ['添加便签批注', '新增便利貼註解'],
  'Highlight Text': ['高亮文本', '螢光標示文字'],
  'Add Text (Typewriter)': ['添加文字（打字机）', '新增文字（打字機）'],
  'Draw Freehand': ['手绘涂鸦', '手繪筆跡'],
  'Sign Yourself': ['亲自签名', '親自簽名'],
  'Teacher Grading & Red-Pen Palette': ['红笔批改与评分工具', '紅筆批改與評分工具'],
  'Region OCR Snip (Drag Box → Copy Text/Table)': ['区域截图 OCR（框选→复制文字/表格）', '區域擷取 OCR（框選→複製文字/表格）'],
  'Add Stamp': ['添加图章', '新增圖章'],
  'Measure Distance / Area': ['测量距离 / 面积', '測量距離 / 面積'],
  'Mark for Permanent Redaction': ['标记永久密文脱敏', '標記永久密文遮蔽'],

  'Sync Scroll': ['同步滚动', '同步捲動'],
  'Split Zoom Out': ['分屏缩小', '分割檢視縮小'],
  'Split Zoom In': ['分屏放大', '分割檢視放大'],
  'Close Split View': ['关闭分屏视图', '關閉分割檢視'],
  'Previous Page': ['上一页', '上一頁'],
  'Next Page': ['下一页', '下一頁'],
  'Zoom Out': ['缩小', '縮小'],
  'Zoom In': ['放大', '放大'],
  'Fit Width': ['适合宽度', '符合寬度'],
  'Fit One Full Page': ['适合整页', '符合單頁'],
  'Page Display: Continuous / Single / Two-Page Spread': ['页面显示：连续 / 单页 / 双页对开', '頁面顯示：連續 / 單頁 / 雙頁對開'],
  'Reading Comfort: Normal / Sepia / Night Invert': ['阅读护眼：正常 / 护眼米黄 / 夜间反色', '閱讀護眼：一般 / 護眼米黃 / 夜間反白'],
  'Read Out Loud (Current Page)': ['朗读当前页', '朗讀目前頁面'],
  'Stop Reading Out Loud': ['停止朗读', '停止朗讀'],
  'Read Aloud': ['朗读', '朗讀'],
  'Read Aloud / Pause / Resume': ['朗读 / 暂停 / 继续', '朗讀 / 暫停 / 繼續'],
  'Read Aloud Controls': ['朗读控制栏', '朗讀控制列'],
  'Pause': ['暂停', '暫停'],
  'Resume': ['继续', '繼續'],
  'Stop': ['停止', '停止'],
  'Auto-Page': ['自动翻页', '自動翻頁'],
  'Automatically continue to next page': ['读完本页后自动朗读下一页', '讀完本頁後自動朗讀下一頁'],
  'Previous Sentence': ['上一句', '上一句'],
  'Next Sentence': ['下一句', '下一句'],
  'Reading Speed': ['朗读语速', '朗讀語速'],
  'Reading Language': ['朗读语言', '朗讀語言'],
  'Voice': ['语音', '語音'],
  'System Default Voice': ['系统默认语音', '系統預設語音'],
  'Ready': ['就绪', '就緒'],
  'Close Read Aloud Bar': ['关闭朗读控制栏', '關閉朗讀控制列'],
  'Read Selected Text Aloud': ['朗读所选文本', '朗讀選取文字'],
  'Read': ['朗读', '朗讀'],
  'Translate': ['翻译', '翻譯'],
  'Translate Selected Text': ['翻译所选文本', '翻譯選取文字'],
  'Translate Document': ['文档翻译', '文件翻譯'],
  'Translate this PDF or OFD while keeping images, tables & page layout intact, or generate a side-by-side bilingual PDF or Word file.': [
    '在保留图片、表格和原始版式的前提下翻译当前 PDF 或 OFD，还可生成左右对照双语 PDF 或 Word 文档。',
    '在保留圖片、表格與原始版面的前提下翻譯目前 PDF 或 OFD，亦可產生左右對照雙語 PDF 或 Word 文件。',
  ],
  'Source Language': ['源语言', '來源語言'],
  'Target Language': ['目标语言', '目標語言'],
  'Translate current page only': ['仅翻译当前页', '僅翻譯目前頁面'],
  'Translation Engine': ['翻译引擎', '翻譯引擎'],
  'Auto (Google + Fallback)': ['自动（Google + 备用引擎）', '自動（Google + 備用引擎）'],
  'Auto (Bing + Google Fallback)': ['自动（必应免梯 + Google 备用）', '自動（Bing 免翻牆 + Google 備用）'],
  'Bing Neural (Works in China, No VPN)': ['微软必应神经网络（中国直连免 VPN）', '微軟 Bing 神經網路（中國直連免 VPN）'],
  'Google Neural Translate': ['Google 神经网络翻译', 'Google 神經網路翻譯'],
  'MyMemory (Global Fallback)': ['MyMemory（通用备用引擎）', 'MyMemory（通用備用引擎）'],
  'Local AI (Ollama / LM Studio, 100% Offline)': ['本地 AI（Ollama / LM Studio，100% 离线）', '本機 AI（Ollama / LM Studio，100% 離線）'],
  'Local AI Server URL': ['本地 AI 服务地址', '本機 AI 伺服器位址'],
  'Local Model Name': ['本地模型名称', '本機模型名稱'],
  'Translate PDF (Keep Layout)': ['翻译 PDF（保留原版式）', '翻譯 PDF（保留原版面）'],
  'Side-by-Side Bilingual PDF': ['生成左右对照双语 PDF', '產生左右對照雙語 PDF'],
  'Preview Current Page': ['预览当前页译文', '預覽目前頁面譯文'],
  'Export Translated Word (.docx)': ['导出译文 Word (.docx)', '匯出譯文 Word (.docx)'],
  'Online engines only transmit text when you click Translate. Choose Local AI for 100% offline translation.': [
    '在线引擎仅在您点击“翻译”时发送文本；如需 100% 离线隐私翻译，请选择“本地 AI”。',
    '線上引擎僅在您點擊「翻譯」時傳送文字；如需 100% 離線隱私翻譯，請選擇「本機 AI」。',
  ],
  'Building bilingual PDF…': ['正在生成双语对照 PDF…', '正在產生雙語對照 PDF…'],
  'Translating PDF document…': ['正在翻译 PDF 文档…', '正在翻譯 PDF 文件…'],
  'Translating current page…': ['正在翻译当前页…', '正在翻譯目前頁面…'],
  'Exporting translated Word document…': ['正在导出译文 Word 文档…', '正在匯出譯文 Word 文件…'],
  'Read Translation Aloud': ['朗读译文', '朗讀譯文'],
  'Copied translation': ['已复制译文', '已複製譯文'],
  'Exported translated Word (.docx)': ['已导出译文 Word (.docx)', '已匯出譯文 Word (.docx)'],
  'Starting translation...': ['正在启动翻译...', '正在啟動翻譯...'],
  'Translating text...': ['正在翻译文本...', '正在翻譯文字...'],
  'Rendering pages...': ['正在生成译文页面...', '正在產生譯文頁面...'],
  'Cancelling...': ['正在取消...', '正在取消...'],
  'Translation cancelled': ['已取消翻译', '已取消翻譯'],
  'Original': ['原文', '原文'],
  'Translation': ['译文', '譯文'],
  'Save as Note': ['存为便签批注', '存為便利貼註解'],
  'Copy Translation': ['复制译文', '複製譯文'],
  'Saved translation as sticky note': ['已将译文保存为便签批注', '已將譯文儲存為便利貼註解'],
  'Open a PDF or OFD first': ['请先打开 PDF 或 OFD 文件', '請先開啟 PDF 或 OFD 檔案'],
  'Speech synthesis not supported in this browser': ['当前浏览器不支持语音合成朗读', '目前瀏覽器不支援語音合成朗讀'],

  // ---- Right Rail & Selection Bar ----
  'Page Thumbnails': ['页面缩略图', '頁面縮圖'],
  'Bookmarks / Outline': ['书签 / 目录', '書籤 / 大綱'],
  'Comments': ['批注列表', '註解清單'],
  'Attachments': ['附件', '附件'],
  'Document Info & Metadata': ['文档信息与元数据', '文件資訊與中繼資料'],
  'Highlight': ['高亮', '螢光標示'],
  'Highlight Selection': ['高亮所选文本', '螢光標示選取文字'],
  'Underline': ['下划线', '底線'],
  'Underline Selection': ['为所选文本加下划线', '為選取文字加底線'],
  'Strike': ['删除线', '刪除線'],
  'Strikethrough': ['删除线', '刪除線'],
  'Copy': ['复制', '複製'],
  'Copy Text (⌘C)': ['复制文本 (⌘C)', '複製文字 (⌘C)'],
  'Redact': ['密文脱敏', '密文遮蔽'],
  'Permanently Redact Selected Text': ['永久抹除所选文本', '永久抹除選取文字'],
  'Processing…': ['正在处理…', '正在處理…'],

  // ---- Home View ----
  'Welcome to PDF-OFD Pro': ['欢迎使用 PDF-OFD Pro', '歡迎使用 PDF-OFD Pro'],
  'Complete offline PDF & OFD workstation. 100% local, zero subscriptions, Apple Vision OCR & your saved signature ready.': [
    '全功能离线 PDF 与 OFD 工作站，100% 本地运行、免订阅、内置离线 OCR 与签名库。',
    '全功能離線 PDF 與 OFD 工作站，100% 本機執行、免訂閱、內建離線 OCR 與簽名庫。',
  ],
  'Complete offline PDF & OFD workstation. 100% local, zero subscriptions, with Apple Vision OCR, editing, signing & Office conversions.': [
    '全功能离线 PDF 与 OFD 工作站，100% 本地运行、免订阅，支持离线 OCR、编辑、签名与 Office 互转。',
    '全功能離線 PDF 與 OFD 工作站，100% 本機執行、免訂閱，支援離線 OCR、編輯、簽名與 Office 互轉。',
  ],
  'Saved Signature Ready ✓': ['已保存签名就绪 ✓', '已儲存簽名就緒 ✓'],
  '+ Add / Import Your Signature': ['+ 添加 / 导入您的签名', '+ 新增 / 匯入您的簽名'],
  'Open PDF / Office': ['打开 PDF / Office', '開啟 PDF / Office'],
  'Open PDF / Office / OFD': ['打开 PDF / Office / OFD 发票', '開啟 PDF / Office / OFD 發票'],
  'PDF, OFD, XML, DOCX, PPTX, XLSX, Image': ['PDF、OFD 航司发票、XML、Word、PPT、Excel、图片', 'PDF、OFD 航司發票、XML、Word、PPT、Excel、圖片'],
  'Fapiao & OFD Manager': ['中国发票与 OFD 报销管理', '中國發票與 OFD 報銷管理'],
  'Chinese e-Fapiao, airline OFD, Excel & 2-up print': ['数电发票、航司 OFD、Excel 报销单与 A4 双拼打印', '數電發票、航司 OFD、Excel 報銷表與 A4 雙拼列印'],
  'Merge multiple PDFs, OFDs & docs into one': ['将多个 PDF、OFD 发票与文档合并为一个', '將多個 PDF、OFD 發票與文件合併為單一檔案'],
  'Close tab (⌘W)': ['关闭标签页 (⌘W)', '關閉分頁 (⌘W)'],
  'PDF, DOCX, PPTX, XLSX, HTML, Image': ['PDF、Word、PPT、Excel、HTML、图片', 'PDF、Word、PPT、Excel、HTML、圖片'],
  'Start a fresh Letter or A4 document': ['创建全新 A4 或 Letter 空白文档', '建立全新 A4 或 Letter 空白文件'],
  'Combine Files': ['合并文件', '合併檔案'],
  'Merge multiple PDFs & docs into one': ['将多个 PDF 或文档合并为一个', '將多個 PDF 或文件合併為單一檔案'],
  'Compare Files': ['对比文件', '比對檔案'],
  'Visual red/green diff & word diff': ['红绿视觉差异对比与逐词比对', '紅綠視覺差異比對與逐字比對'],
  'Batch Wizard': ['批量向导', '批次精靈'],
  'Compress, OCR, Watermark or Bates N files': ['批量压缩、OCR、加水印或贝茨编号', '批次壓縮、OCR、加浮水印或貝茨編號'],
  'Signature Vault': ['签名库', '簽名庫'],
  'Manage or extract saved signatures': ['管理、创建或从 PDF 提取签名', '管理、建立或從 PDF 擷取簽名'],
  'Recent Files': ['最近打开的文件', '最近開啟的檔案'],
  'Saved locally across sessions': ['自动保存在本地，重启后可继续使用', '自動儲存於本機，重啟後可繼續使用'],
  'Tip: Drag & drop any PDF, Word, Excel, PowerPoint, or Image anywhere on this window to open it.': [
    '提示：将任意 PDF、Word、Excel、PowerPoint 或图片拖放到本窗口即可打开。',
    '提示：將任意 PDF、Word、Excel、PowerPoint 或圖片拖曳至此視窗即可開啟。',
  ],
  'Drop any PDF, Word, Excel, PowerPoint, or Image file here to begin': [
    '将任意 PDF、Word、Excel、PowerPoint 或图片拖放到此处即可开始',
    '將任意 PDF、Word、Excel、PowerPoint 或圖片拖曳至此處即可開始',
  ],
  'Your recently opened files will appear right here automatically. You can also press': [
    '您最近打开的文件会自动显示在这里。您也可以按',
    '您最近開啟的檔案會自動顯示在這裡。您也可以按',
  ],
  'or right-click any PDF or OFD in Finder → Open With → PDF-OFD Pro.': [
    '打开文件，或在访达中右键任意 PDF / OFD → 打开方式 → PDF-OFD Pro。',
    '開啟檔案，或在 Finder 中右鍵任意 PDF / OFD → 開啟方式 → PDF-OFD Pro。',
  ],
  'Your recently opened files will appear right here automatically as you work, or click Open PDF / Office above to pick a file.': [
    '您打开或保存过的文件会自动显示在这里，也可以点击上方“打开 PDF / Office”选择文件。',
    '您開啟或儲存過的檔案會自動顯示在這裡，也可以點擊上方「開啟 PDF / Office」選擇檔案。',
  ],
  'Workspace & Local Files (1-Click Open)': ['工作区与本地文件（一键打开）', '工作區與本機檔案（一鍵開啟）'],
  'Filter PDFs, Word, Excel, PowerPoint…': ['筛选 PDF、Word、Excel、PowerPoint…', '篩選 PDF、Word、Excel、PowerPoint…'],

  // ---- All 21 Core Tools ----
  'Edit a PDF': ['编辑 PDF', '編輯 PDF'],
  'Fill & Sign': ['填写与签名', '填寫與簽名'],
  'Fapiao & OFD Invoices': ['中国发票与 OFD 管理', '中國發票與 OFD 管理'],
  'Chinese Fapiao & OFD Inspector': ['中国发票与 OFD 智能识别', '中國發票與 OFD 智慧辨識'],
  'Chinese Fapiao & OFD Reimbursement Manager': ['中国发票与 OFD 批量报销管理', '中國發票與 OFD 批次報銷管理'],
  'Extract Fapiao Details': ['提取发票信息', '擷取發票資訊'],
  'Batch Reimbursement…': ['批量报销整理…', '批次報銷整理…'],
  'Copy Fapiao Summary': ['复制发票摘要', '複製發票摘要'],
  'Copied Fapiao summary': ['已复制发票摘要', '已複製發票摘要'],
  'Fapiao Files (.pdf, .ofd, .xml, .png, .jpg)': ['选择发票文件 (.pdf, .ofd, .xml, .png, .jpg)', '選擇發票檔案 (.pdf, .ofd, .xml, .png, .jpg)'],
  'Expected Buyer Name (optional check)': ['核验购买方抬头名称（可选）', '核驗購買方抬頭名稱（選填）'],
  'Expected Buyer Tax ID (optional check)': ['核验购买方 18 位税号（可选）', '核驗購買方 18 位統編/稅號（選填）'],
  'Company or School Name': ['公司或学校完整抬头名称', '公司或學校完整抬頭名稱'],
  '18-character Tax ID': ['18 位纳税人识别号 / 统一社会信用代码', '18 位納稅人識別號 / 統一社會信用代碼'],
  'Include Summary Cover Page': ['附带报销汇总封面页', '附帶報銷彙總封面頁'],
  'Dashed Cut Lines': ['显示裁剪虚线', '顯示裁切虛線'],
  'Analyze Fapiao Batch': ['开始批量识别与查重', '開始批次辨識與查重'],
  'Export Excel Ledger (.xlsx)': ['导出 Excel 报销明细表 (.xlsx)', '匯出 Excel 報銷明細表 (.xlsx)'],
  'Open A4 Print Sheet': ['打开 A4 双拼打印预览', '開啟 A4 雙拼列印預覽'],
  'Download Print Sheet PDF': ['下载 A4 报销排版 PDF', '下載 A4 報銷排版 PDF'],
  'Download Auto-Renamed ZIP': ['下载智能重命名 ZIP', '下載智慧重新命名 ZIP'],
  'Opened A4 Fapiao Print Sheet': ['已打开 A4 发票报销排版预览', '已開啟 A4 發票報銷排版預覽'],
  'Select one or more Fapiao files first': ['请先选择一个或多个发票文件', '請先選擇一個或多個發票檔案'],
  'Seller / Type': ['销售方 / 发票类型', '銷售方 / 發票類型'],
  'Invoice No.': ['发票号码', '發票號碼'],
  'Total': ['价税合计', '價稅合計'],
  'Status': ['核验状态', '核驗狀態'],
  'Grading & Red-Pen Stamps': ['红笔批改与评分章', '紅筆批改與評分章'],
  'Certificates & Digital IDs': ['证书与数字签名 ID', '憑證與數位簽名 ID'],
  'Add comments': ['添加批注', '新增註解'],
  'Organize pages': ['页面组织与管理', '頁面組織與管理'],
  'Export a PDF': ['导出 PDF', '匯出 PDF'],
  'Combine files': ['合并文件', '合併檔案'],
  'Compress a PDF': ['压缩 PDF', '壓縮 PDF'],
  'Scan, OCR & Region Snip': ['扫描增强、OCR 与区域识别', '掃描增強、OCR 與區域辨識'],
  'Redact a PDF': ['密文永久脱敏', '密文永久遮蔽'],
  'Protect a PDF': ['密码保护与加密', '密碼保護與加密'],
  'Prepare a form': ['准备表单与计算域', '準備表單與計算欄位'],
  'Print Production & Preflight': ['印前检查与印刷输出', '印前檢查與印刷輸出'],
  'Rich Media (Video/Audio/3D)': ['富媒体（视频/音频/3D）', '多媒體（視訊/音訊/3D）'],
  'Measure distance & area': ['测量距离与面积', '測量距離與面積'],
  'Watermark / Header / Bates': ['水印 / 页眉页脚 / 贝茨编号', '浮水印 / 頁首頁尾 / 貝茨編號'],
  'Compare files': ['对比两个文件', '比對兩個檔案'],
  'Search Across Folder': ['跨文件夹搜索', '跨資料夾搜尋'],
  'Prepare for accessibility': ['无障碍标签与替代文本', '無障礙標籤與替代文字'],
  'Action Wizard (Batch)': ['动作向导（批量处理）', '動作精靈（批次處理）'],
  '‹ All tools': ['‹ 全部工具', '‹ 全部工具'],

  // ---- Modals & Dialogs ----
  'Unsaved Changes': ['有未保存的更改', '有未儲存的變更'],
  'Confirm Action': ['确认操作', '確認操作'],
  'Edit Text Block': ['编辑文本块', '編輯文字區塊'],
  'Add Signature to Vault': ['添加签名到签名库', '新增簽名至簽名庫'],
  'Save PDF to Disk': ['保存 PDF 到本地', '儲存 PDF 至磁碟'],
  'Combine Files into One PDF': ['将多个文件合并为一个 PDF', '將多個檔案合併為單一 PDF'],
  'Compare Two PDFs': ['对比两个 PDF', '比對兩個 PDF'],
  'Action Wizard (Batch Process Multiple PDFs)': ['动作向导（批量处理多个 PDF）', '動作精靈（批次處理多個 PDF）'],
  'Add Clickable Hyperlink': ['添加可点击超链接', '新增可點擊超連結'],
  'Keyboard Shortcuts': ['快捷键说明', '快捷鍵說明'],
  'Add Calculated Form Field': ['添加自动计算表单域', '新增自動計算表單欄位'],
  'Create Personal X.509 Digital ID (.p12)': ['创建个人 X.509 数字身份证 (.p12)', '建立個人 X.509 數位憑證 (.p12)'],
  'Insert Multi-Paragraph Reflowing Pages': ['插入多段落自动分页文本', '插入多段落自動分頁文字'],
  'Add Page Background': ['添加页面背景', '新增頁面背景'],
  'Advanced Search Across Folder of PDFs': ['跨文件夹高级搜索 PDF', '跨資料夾進階搜尋 PDF'],
  'Region OCR Snip Result': ['区域 OCR 识别结果', '區域 OCR 辨識結果'],

  // ---- Signature Modal (4 Tabs) ----
  'Draw': ['手写绘制', '手寫繪製'],
  'Type': ['输入生成', '輸入產生'],
  'Upload Image': ['上传图片', '上傳圖片'],
  'Extract from Signed PDF': ['从已签名 PDF 提取', '從已簽名 PDF 擷取'],
  'Clear': ['清除', '清除'],
  'Save Signature': ['保存签名', '儲存簽名'],
  'Name or Initials': ['姓名或缩写', '姓名或縮寫'],
  'Style': ['字体风格', '字體風格'],
  'Ink Color': ['墨水颜色', '墨水顏色'],
  'Generate & Save': ['生成并保存', '產生並儲存'],
  'Image File (white background removed automatically)': ['签名图片文件（自动去除白色背景）', '簽名圖片檔案（自動去除白色背景）'],
  'Upload & Clean': ['上传并去底色', '上傳並去背'],
  'Previously Signed PDF': ['此前已签名的 PDF 文件', '先前已簽名的 PDF 檔案'],
  'Import Signature from PDF': ['从 PDF 导入签名', '從 PDF 匯入簽名'],
  'Already have a signature saved in Apple Preview or another PDF app? Select any PDF you previously signed, and PDF-OFD Pro will locate and extract your signature cleanly into your local Signature Vault.': [
    '已经在 Apple 预览或其他 PDF 软件中保存过签名？请选择任意一份您以前签过名的 PDF，PDF-OFD Pro 会自动定位并清晰提取您的签名保存到本地签名库。',
    '已經在 Apple 預覽程式或其他 PDF 軟體中儲存過簽名？請選擇任意一份您以前簽過名的 PDF，PDF-OFD Pro 會自動定位並清晰擷取您的簽名儲存至本機簽名庫。',
  ],

  // ---- Common Buttons & Labels ----
  'Cancel': ['取消', '取消'],
  'Close': ['关闭', '關閉'],
  'Confirm': ['确认', '確認'],
  'Apply': ['应用', '套用'],
  'Done': ['完成', '完成'],
  'Delete': ['删除', '刪除'],
  'Remove': ['移除', '移除'],
  'Save PDF': ['保存 PDF', '儲存 PDF'],
  'Save & Close': ['保存并关闭', '儲存並關閉'],
  'Discard & Close': ['放弃更改并关闭', '捨棄變更並關閉'],
  'Esc to Close': ['按 Esc 关闭', '按 Esc 關閉'],
  'Browse…': ['浏览…', '瀏覽…'],
  'Select files': ['选择文件', '選擇檔案'],
  'Open File…': ['打开文件…', '開啟檔案…'],
  'Apply Edit': ['应用修改', '套用修改'],
  'Copy Text': ['复制文本', '複製文字'],
  'Copy as Excel Table (TSV)': ['复制为 Excel 表格 (TSV)', '複製為 Excel 表格 (TSV)'],

  // ---- Tool Pane Controls & Sections ----
  '+ Add / Import': ['+ 添加 / 导入', '+ 新增 / 匯入'],
  'SAVED SIGNATURES': ['已保存签名', '已儲存簽名'],
  'No saved signatures yet': ['暂无已保存签名', '尚無已儲存簽名'],
  'Place Signature': ['放置签名', '放置簽名'],
  'Sign Yourself ▾': ['亲自签名 ▾', '親自簽名 ▾'],
  'Ab Add Text': ['Ab 添加文字', 'Ab 新增文字'],
  'T Add Text': ['T 添加文字', 'T 新增文字'],
  'Edit Text': ['编辑文字', '編輯文字'],
  'Edit Images': ['编辑图片', '編輯圖片'],
  'Add Image': ['添加图片', '新增圖片'],
  'Add Link': ['添加链接', '新增連結'],
  'Fill Mode': ['填写模式', '填寫模式'],
  'Checkmark': ['对勾 ✓', '打勾 ✓'],
  'Check': ['对勾', '打勾'],
  'Cross': ['叉号', '叉號'],
  'Cross (X)': ['叉号 (X)', '叉號 (X)'],
  'Circle': ['圆圈', '圓圈'],
  'Dot': ['圆点', '圓點'],
  'Date': ['日期', '日期'],
  'Date Stamp': ['日期章', '日期章'],
  'Flatten All Annotations': ['拼合所有批注与表单', '平面化所有註解與表單'],
  'Save & Flatten': ['保存并拼合', '儲存並平面化'],
  'Save Values': ['保存表单值', '儲存表單值'],
  'Export Form JSON': ['导出表单 JSON', '匯出表單 JSON'],
  'Auto-Detect': ['自动识别', '自動偵測'],
  'Auto-Detect Form Fields': ['自动识别表单域', '自動偵測表單欄位'],
  'Calc Field': ['计算域', '計算欄位'],
  'Add Field': ['添加字段', '新增欄位'],
  '+ Text Field': ['+ 文本框', '+ 文字欄位'],
  '+ Checkbox': ['+ 复选框', '+ 核取方塊'],
  '+ Dropdown': ['+ 下拉列表', '+ 下拉式選單'],
  '+ Sig Field': ['+ 签名域', '+ 簽名欄位'],
  '+ Blank Page': ['+ 空白页', '+ 空白頁'],
  '+ Attach File': ['+ 添加附件', '+ 新增附件'],
  '+ Create ID': ['+ 创建数字 ID', '+ 建立數位 ID'],
  'Import .p12': ['导入 .p12', '匯入 .p12'],
  '+ Save as Custom Stamp': ['+ 保存为自定义图章', '+ 儲存為自訂圖章'],
  'Save Graded Copy…': ['保存批改副本…', '儲存批改副本…'],
  'Score (+/-)': ['分值 (+/-)', '分數 (+/-)'],
  'Stamp Label': ['图章文字', '圖章文字'],
  'Custom Label': ['自定义文字', '自訂文字'],
  'Pen Color': ['画笔颜色', '畫筆顏色'],
  'Color': ['颜色', '顏色'],
  'Font': ['字体', '字體'],
  'Font Size': ['字号', '字體大小'],
  'Font Size (pt)': ['字号 (pt)', '字體大小 (pt)'],
  'Size (pt)': ['大小 (pt)', '大小 (pt)'],
  'Line Width': ['线宽', '線寬'],
  'Opacity': ['透明度', '透明度'],
  'Opacity (0.05 – 1.0)': ['透明度 (0.05-1.0)', '透明度 (0.05-1.0)'],
  'Angle': ['角度', '角度'],
  'Post Note': ['发布批注', '發佈註解'],
  'Export Comments Summary PDF': ['导出批注汇总 PDF', '匯出註解摘要 PDF'],

  // ---- Organize / Export / Convert / Compress / OCR / Redact / Protect ----
  'All Pages': ['全部页面', '全部頁面'],
  'This Page': ['当前页', '目前頁面'],
  'Rotate -90°': ['左旋 90°', '向左旋轉 90°'],
  'Rotate 90°': ['右旋 90°', '向右旋轉 90°'],
  'Rotate 90° CW': ['顺时针旋转 90°', '順時針旋轉 90°'],
  'Rotate 180°': ['旋转 180°', '旋轉 180°'],
  'Duplicate': ['复制页面', '複製頁面'],
  'Extract': ['提取页面', '擷取頁面'],
  'Extract PDF': ['提取为 PDF', '擷取為 PDF'],
  'Replace…': ['替换页面…', '取代頁面…'],
  'Remove Blank': ['删除空白页', '刪除空白頁'],
  'Reverse Order': ['反转页序', '反轉頁序'],
  'Crop Pages': ['裁剪页面', '裁切頁面'],
  'Normalize All Pages': ['统一所有页面尺寸', '統一所有頁面尺寸'],
  'Page Background…': ['页面背景…', '頁面背景…'],
  'Insert Reflowing Pages…': ['插入自动分页文本…', '插入自動分頁文字…'],
  'Export Imposed PDF': ['导出拼版/小册子 PDF', '匯出拼版/小冊子 PDF'],
  'Split & Download ZIP': ['拆分并下载 ZIP', '分割並下載 ZIP'],
  'Every N Pages': ['每 N 页拆分', '每 N 頁分割'],
  'Into N Files': ['拆分为 N 份', '分割為 N 份'],

  'Word (.docx)': ['Word 文档 (.docx)', 'Word 文件 (.docx)'],
  'Excel (.xlsx)': ['Excel 表格 (.xlsx)', 'Excel 試算表 (.xlsx)'],
  'PowerPoint (.pptx)': ['PowerPoint 演示文稿 (.pptx)', 'PowerPoint 簡報 (.pptx)'],
  'JPEG Images': ['JPEG 图片', 'JPEG 圖片'],
  'Extract JSON+CSV': ['提取结构化 JSON+CSV', '擷取結構化 JSON+CSV'],
  'Export All Embedded Images (.zip)': ['导出所有嵌入图片 (.zip)', '匯出所有嵌入圖片 (.zip)'],
  'Select File to Convert to PDF…': ['选择文件转换为 PDF…', '選擇檔案轉換為 PDF…'],

  'Compress': ['压缩', '壓縮'],
  'Compress PDF': ['压缩 PDF', '壓縮 PDF'],
  'Quality Preset': ['压缩质量预设', '壓縮品質預設'],
  'Optimize for Fast Web View': ['优化快速网页浏览（线性化）', '最佳化快速網頁瀏覽（線性化）'],

  'Scan & OCR': ['扫描与 OCR', '掃描與 OCR'],
  'Recognize Text (OCR)': ['识别文字 (OCR)', '辨識文字 (OCR)'],
  'Region OCR Snip (Drag Box → Copy)': ['区域截图 OCR（框选→复制）', '區域擷取 OCR（框選→複製）'],
  'Enhance Scanned Pages': ['增强扫描页面', '增強掃描頁面'],
  'Enhancement Preset': ['增强预设', '增強預設'],
  'Languages': ['识别语言', '辨識語言'],

  'Find & Permanently Redact': ['查找并永久抹除', '尋找並永久抹除'],
  'Terms (comma-separated)': ['脱敏关键词（逗号分隔）', '遮蔽關鍵字（逗號分隔）'],
  'Custom Regex': ['自定义正则表达式', '自訂正規表示式'],
  'Overlay Text (optional)': ['覆盖文字（可选）', '覆蓋文字（選填）'],

  'Open Password': ['打开密码', '開啟密碼'],
  'Permissions Owner Password': ['权限所有者密码', '權限擁有者密碼'],
  'Encrypt & Download PDF': ['加密并下载 PDF', '加密並下載 PDF'],
  'Remove Password Protection…': ['移除密码保护…', '移除密碼保護…'],
  'Unlock': ['解锁', '解鎖'],
  'Sanitize Metadata, JS & Attachments': ['清理元数据、脚本与附件', '清理中繼資料、指令碼與附件'],
  'Apply SHA-256 Digital Seal': ['加盖 SHA-256 数字防篡改印章', '加蓋 SHA-256 數位防竄改印章'],

  'Selected Digital ID': ['当前数字 ID', '目前數位 ID'],
  'Create Digital ID': ['创建数字 ID', '建立數位 ID'],
  'Sign PDF with PKCS#7 Certificate': ['使用 PKCS#7 证书签名', '使用 PKCS#7 憑證簽名'],
  'Verify Document Signatures': ['验证文档数字签名', '驗證文件數位簽名'],
  'Full Name (Common Name)': ['姓名（通用名称）', '姓名（通用名稱）'],
  'Organization': ['组织 / 单位', '組織 / 單位'],
  'Email Address': ['电子邮箱', '電子郵件'],
  'Passphrase (required when signing)': ['私钥口令（签名时需要）', '私鑰密碼（簽名時需要）'],
  'ID Passphrase': ['数字 ID 口令', '數位 ID 密碼'],
  'Reason': ['签名原因', '簽名原因'],
  'Location': ['签名地点', '簽名地點'],

  // ---- Print Production / Accessibility / Watermark / Measure / Rich Media ----
  'Run Preflight & Ink Coverage': ['运行印前检查与油墨覆盖率分析', '執行印前檢查與油墨覆蓋率分析'],
  'Convert to Archival PDF/A-2b': ['转换为归档标准 PDF/A-2b', '轉換為歸檔標準 PDF/A-2b'],
  'Convert Embedded Images to CMYK': ['将嵌入图片转换为 CMYK', '將嵌入圖片轉換為 CMYK'],
  'Apply Bleed / Trim / Art Boxes': ['应用出血 / 裁切 / 作品框', '套用出血 / 裁切 / 作品框'],
  'Bleed': ['出血', '出血'],
  'Trim': ['裁切', '裁切'],
  'Art': ['作品框', '作品框'],
  'Run Check': ['运行检查', '執行檢查'],
  'Auto-Tag PDF': ['自动生成 PDF 标签', '自動產生 PDF 標籤'],
  'Inspect Tags & Figures': ['检查标签树与图片替代文本', '檢查標籤樹與圖片替代文字'],
  'Save Alt Texts to PDF/UA Tree': ['保存替代文本到 PDF/UA 结构树', '儲存替代文字至 PDF/UA 結構樹'],
  'Describe image for screen readers…': ['为屏幕阅读器描述此图片…', '為螢幕閱讀器描述此圖片…'],
  'Quick Embed File…': ['快速嵌入媒体文件…', '快速嵌入媒體檔案…'],
  'Drag Area on Page': ['在页面上框选区域', '在頁面上框選區域'],
  'Distance': ['测距', '測距'],
  'Rect Area': ['矩形面积', '矩形面積'],
  'Scale (1 : N)': ['比例尺 (1 : N)', '比例尺 (1 : N)'],
  'Units': ['单位', '單位'],
  'Apply Watermark': ['应用水印', '套用浮水印'],
  'Apply Header & Footer': ['应用页眉页脚', '套用頁首頁尾'],
  'Apply Bates Numbers': ['应用贝茨编号', '套用貝茨編號'],
  'Watermark / Headers / Bates': ['水印 / 页眉页脚 / 贝茨编号', '浮水印 / 頁首頁尾 / 貝茨編號'],
  'Watermark / Headers / Bates…': ['水印 / 页眉页脚 / 贝茨编号…', '浮水印 / 頁首頁尾 / 貝茨編號…'],
  'Footer Center': ['页脚居中内容', '頁尾置中內容'],
  'Prefix': ['前缀', '前綴'],
  'Start #': ['起始编号', '起始編號'],
  'Page Ranges (blank = all pages)': ['页码范围（留空 = 全部页面）', '頁碼範圍（留空 = 全部頁面）'],
  'Page Ranges (blank = all)': ['页码范围（留空 = 全部）', '頁碼範圍（留空 = 全部）'],
  'Page Ranges (e.g. 1-3,4-8)': ['页码范围（如 1-3,4-8）', '頁碼範圍（如 1-3,4-8）'],
  'Page Size': ['页面尺寸', '頁面尺寸'],
  'Save Metadata': ['保存元数据', '儲存中繼資料'],

  // ---- Combine / Compare / Search Folder / Batch / Misc Modals ----
  'Output Filename': ['输出文件名', '輸出檔案名稱'],
  'Files to Combine': ['要合并的文件', '要合併的檔案'],
  'Combine & Open': ['合并并打开', '合併並開啟'],
  'Old File (Version A)': ['旧文件（版本 A）', '舊檔案（版本 A）'],
  'New File (Version B)': ['新文件（版本 B）', '新檔案（版本 B）'],
  'Compare': ['开始对比', '開始比對'],
  'Compare PDFs': ['对比 PDF', '比對 PDF'],
  'Folder Path (leave blank for Workspace / Documents)': ['文件夹路径（留空默认“文档”文件夹）', '資料夾路徑（留空預設「文件」資料夾）'],
  'Default Workspace or ~/Documents': ['默认“文档”目录', '預設「文件」目錄'],
  'Search Query': ['搜索关键词', '搜尋關鍵字'],
  'Type keyword or regex…': ['输入关键词或正则表达式…', '輸入關鍵字或正規表示式…'],
  'Case-Sensitive': ['区分大小写', '區分大小寫'],
  'Regex': ['正则', '正規'],
  'Search Folder': ['搜索文件夹', '搜尋資料夾'],
  'Enter a query and click Search Folder.': ['请输入搜索词并点击“搜索文件夹”。', '請輸入搜尋詞並點擊「搜尋資料夾」。'],
  'Action': ['批量操作', '批次動作'],
  'Files': ['选择文件', '選擇檔案'],
  'Parameter (Watermark text / Bates prefix / Password)': ['参数（水印文字 / 贝茨前缀 / 密码）', '參數（浮水印文字 / 貝茨前綴 / 密碼）'],
  'Run Batch & Download ZIP': ['执行批处理并下载 ZIP', '執行批次處理並下載 ZIP'],
  'Type a tool or command (e.g. ocr, grading, split, sign, preflight, redact)…': [
    '输入工具或命令名称（如 ocr、签名、分屏、压缩、导出、脱敏）…',
    '輸入工具或命令名稱（如 ocr、簽名、分割、壓縮、匯出、遮蔽）…',
  ],
  'Save PDF (⌘S)': ['保存 PDF (⌘S)', '儲存 PDF (⌘S)'],
  'Save As… (⌘⇧S)': ['另存为… (⌘⇧S)', '另存新檔… (⌘⇧S)'],
  'Toggle Side-by-Side Split View (⌘⇧D)': ['切换左右分屏视图 (⌘⇧D)', '切換左右分割檢視 (⌘⇧D)'],
  'Toggle Dark / Light Theme': ['切换深色 / 浅色主题', '切換深色 / 淺色主題'],
  'Open PDF / Office File (⌘O)': ['打开 PDF / Office 文件 (⌘O)', '開啟 PDF / Office 檔案 (⌘O)'],
  'Field Name': ['字段名称', '欄位名稱'],
  'Formula (e.g. SUM(a, b), AVG(q1, q2), or qty * price)': ['计算公式（如 SUM(a, b)、AVG(q1, q2) 或 qty * price）', '計算公式（如 SUM(a, b)、AVG(q1, q2) 或 qty * price）'],
  'Options (comma-separated)': ['下拉选项（逗号分隔）', '下拉選項（逗號分隔）'],
  'Background Tint Color': ['背景底色', '背景底色'],
  'Or Background Image (optional, overrides color)': ['或背景图片（可选，将覆盖底色）', '或背景圖片（選填，將覆蓋底色）'],
  'Apply Background': ['应用背景', '套用背景'],
  'Heading / Title (optional)': ['标题（可选）', '標題（選填）'],
  'Multi-Paragraph Text (auto-paginates across pages)': ['多段落正文（自动跨页排版）', '多段落內文（自動跨頁排版）'],
  'Insert Reflowing Pages': ['插入自动分页页面', '插入自動分頁頁面'],
  'Replace with New Image…': ['替换为新图片…', '取代為新圖片…'],
  'Extract Original Image': ['提取原图', '擷取原圖'],
  'Delete Image from Page': ['从页面删除图片', '從頁面刪除圖片'],
  'External Web URL (e.g. https://example.com)': ['外部网页链接（如 https://example.com）', '外部網頁連結（如 https://example.com）'],
  'Text (leave empty to erase cleanly)': ['文本内容（留空即可干净擦除）', '文字內容（留空即可乾淨擦除）'],
  'File Path (workspace-relative or absolute)': ['文件路径', '檔案路徑'],

  // ---- Metadata & Info Labels ----
  'Pages:': ['页数：', '頁數：'],
  'Size:': ['大小：', '大小：'],
  'Version:': ['版本：', '版本：'],
  'Encrypted:': ['加密状态：', '加密狀態：'],
  'Tagged:': ['标签结构：', '標籤結構：'],
  'Searchable:': ['可搜索文本：', '可搜尋文字：'],
  'Images:': ['图片数量：', '圖片數量：'],
  'Name': ['名称', '名稱'],
  'Text': ['文字', '文字'],
  'Password': ['密码', '密碼'],
  'Signer Name': ['签名人姓名', '簽名者姓名'],
  'Place': ['放置', '放置'],

  // ---- Toasts & Status Feedback ----
  'Open a PDF first to use this tool': ['请先打开一个 PDF 文件再使用此工具', '請先開啟一個 PDF 檔案再使用此工具'],
  'Open a PDF first': ['请先打开一个 PDF 文件', '請先開啟一個 PDF 檔案'],
  'Created blank PDF': ['已创建空白 PDF', '已建立空白 PDF'],
  'Undone': ['已撤销', '已復原'],
  'Redone': ['已重做', '已重做'],
  'Saved signature': ['已保存签名', '已儲存簽名'],
  'Saved typed signature': ['已保存输入签名', '已儲存輸入簽名'],
  'Uploaded signature': ['已上传签名', '已上傳簽名'],
  'Signature placed!': ['签名已放置！', '簽名已放置！'],
  'Signature deleted': ['签名已删除', '簽名已刪除'],
  'Default signature updated': ['已更新默认签名', '已更新預設簽名'],
  'Copied selected text': ['已复制所选文本', '已複製選取文字'],
  'Copied recognized text': ['已复制识别文本', '已複製辨識文字'],
  'Copied tab-separated table (paste into Excel/Sheets)': ['已复制表格（可直接粘贴到 Excel）', '已複製表格（可直接貼上至 Excel）'],
  'Text updated': ['文本已更新', '文字已更新'],
  'Text added': ['文本已添加', '文字已新增'],
  'Image inserted': ['图片已插入', '圖片已插入'],
  'Sticky note added': ['便签批注已添加', '便利貼註解已新增'],
  'Comment updated': ['批注已更新', '註解已更新'],
  'Deleted annotation': ['批注已删除', '註解已刪除'],
  'Updated annotation': ['批注已更新', '註解已更新'],
  'Hyperlink added': ['超链接已添加', '超連結已新增'],
  'Watermark applied': ['水印已应用', '浮水印已套用'],
  'Headers & footers applied': ['页眉页脚已应用', '頁首頁尾已套用'],
  'Bates numbering applied': ['贝茨编号已应用', '貝茨編號已套用'],
  'Pages reordered': ['页面顺序已更新', '頁面順序已更新'],
  'Inserted blank page': ['已插入空白页', '已插入空白頁'],
  'Reversed page order': ['已反转页序', '已反轉頁序'],
  'Page background applied': ['页面背景已应用', '頁面背景已套用'],
  'Enhanced scanned pages': ['扫描页增强完成', '掃描頁增強完成'],
  'Document sanitized': ['文档已深度清理', '文件已深度清理'],
  'Optimized for Fast Web View': ['已优化为快速网页视图', '已最佳化為快速網頁檢視'],
  'Password removed': ['密码保护已移除', '密碼保護已移除'],
  'Flattened all annotations & forms': ['已拼合所有批注和表单', '已平面化所有註解與表單'],
  'Permanently redacted selected text': ['已永久抹除所选文本', '已永久抹除選取文字'],
  'Metadata saved': ['元数据已保存', '中繼資料已儲存'],
  'Bookmark added': ['书签已添加', '書籤已新增'],
  'Auto-tagged document': ['已自动生成无障碍标签', '已自動產生無障礙標籤'],
  'PDF cryptographically signed (PKCS#7 / SHA-256)': ['已完成 PKCS#7 / SHA-256 数字证书签名', '已完成 PKCS#7 / SHA-256 數位憑證簽名'],
  'Converted to Archival PDF/A-2b (sRGB OutputIntent + XMP)': ['已转换为归档标准 PDF/A-2b', '已轉換為歸檔標準 PDF/A-2b'],
  'Updated BleedBox, TrimBox & ArtBox': ['已更新出血框、裁切框与作品框', '已更新出血框、裁切框與作品框'],
  'Saved Figure Alt Texts to PDF/UA structure tree': ['已保存图片替代文本到 PDF/UA 结构树', '已儲存圖片替代文字至 PDF/UA 結構樹'],
  'Stopped Read Out Loud': ['已停止朗读', '已停止朗讀'],
  'No selectable text on this page. Run OCR first.': ['当前页没有可选文本，请先运行 OCR 识别', '目前頁面無可選文字，請先執行 OCR 辨識'],
  'Click anywhere on the PDF to place your signature (Esc to cancel)': ['点击 PDF 任意位置放置签名（按 Esc 取消）', '點擊 PDF 任意位置放置簽名（按 Esc 取消）'],
  'Drag a box over any text or table on the page to OCR & copy': ['在页面上框选任意文字或表格即可 OCR 识别并复制', '在頁面上框選任意文字或表格即可 OCR 辨識並複製'],
  'Cannot delete last page': ['无法删除最后一页', '無法刪除最後一頁'],
  'Cannot delete the only page': ['无法删除唯一页面', '無法刪除唯一頁面'],
  'Enter a search term': ['请输入搜索词', '請輸入搜尋詞'],
  'Enter text to find first': ['请先输入要查找的文本', '請先輸入要尋找的文字'],
  'Choose both PDFs': ['请选择两个 PDF 文件', '請選擇兩個 PDF 檔案'],
  'Select at least 2 files': ['请至少选择 2 个文件', '請至少選擇 2 個檔案'],
  'Create or import a Digital ID first': ['请先创建或导入数字 ID', '請先建立或匯入數位 ID'],

  // ---- Educator Red-Marking, Math, Proofreading & IB Command Terms ----
  'Running Score Tally': ['当前总分统计', '目前總分統計'],
  'Document Total': ['文档总分', '文件總分'],
  'Save your own frequent stamps or rubric comments above.': ['在上方保存常用的自定义印章或评分评语。', '在上方儲存常用的自訂印章或評分評語。'],
  'Red-Pen Marking': ['红笔批改标记', '紅筆批改標記'],
  'Stamp': ['印章', '印章'],
  'Note': ['批注', '註解'],
  'Select / Move': ['选择 / 移动', '選取 / 移動'],
  'Click page to stamp mark': ['点击页面放置红笔标记', '點擊頁面放置紅筆標記'],
  'Freehand red pen drawing': ['自由手绘红笔批注', '自由手繪紅筆批註'],
  'Click page to type red text or math': ['点击页面输入红字或数学公式', '點擊頁面輸入紅字或數學公式'],
  'Drop a margin comment note': ['点击页面添加便签批注', '點擊頁面新增便利貼註解'],
  'Drag to circle student work': ['拖拽圈出学生作答内容', '拖曳圈出學生作答內容'],
  'Draw freely anywhere on the page with your pen.': ['在页面任意位置自由手绘批注。', '在頁面任意位置自由手繪批註。'],
  'Drag on the page to circle work in pen color.': ['在页面上拖拽即可用当前笔色圈出内容。', '在頁面上拖曳即可用目前筆色圈出內容。'],
  'Click on the page to type inline red text or math symbols.': ['点击页面任意位置输入红笔文字或数学符号。', '點擊頁面任意位置輸入紅筆文字或數學符號。'],
  'Click on the page to attach a sticky comment.': ['点击页面任意位置添加便签批注。', '點擊頁面任意位置新增便利貼註解。'],
  'Thickness': ['笔触粗细', '筆觸粗細'],
  'Thin (1.5)': ['细 (1.5)', '細 (1.5)'],
  'Medium (2.5)': ['中 (2.5)', '中 (2.5)'],
  'Thick (4.0)': ['粗 (4.0)', '粗 (4.0)'],
  'Label / Math': ['标签 / 数学式', '標籤 / 數學式'],
  'e.g. +2 or x² ≠ 0': ['例如 +2 或 x² ≠ 0', '例如 +2 或 x² ≠ 0'],
  'Size': ['字号', '字級'],
  'Badge': ['边框徽章', '邊框徽章'],
  'Plain': ['纯文字', '純文字'],
  'Subjects, Numbers, and Symbols': ['学科、数字与符号', '學科、數字與符號'],
  'Numbers': ['数字', '數字'],
  'Math': ['数学', '數學'],
  'Logic & Geo': ['逻辑与几何', '邏輯與幾何'],
  'Chem': ['化学', '化學'],
  'Physics': ['物理', '物理'],
  'Bio': ['生物', '生物'],
  'Econ': ['经济', '經濟'],
  'Business': ['商科', '商管'],
  'Bio & Econ': ['生物/经济', '生物/經濟'],
  'CS': ['计算机', '電腦科學'],
  '1-Click': ['单击印章', '單擊印章'],
  '+ Build': ['+ 拼接公式', '+ 拼接公式'],
  'Append clicked symbols into the Label box to build an equation': ['将点击的符号拼接到标签栏以组合数学式', '將點擊的符號拼接到標籤欄以組合數學式'],
  'Use Score Stamp': ['设为分数印章', '設為分數印章'],
  'IB Command Terms': ['IB 指令动词评语', 'IB 指令動詞評語'],
  'All': ['全部', '全部'],
  'Short Tag': ['简短标签', '簡短標籤'],
  'Quick Comment': ['完整评语', '完整評語'],
  'Proofreading & Rubric Marks': ['校对与评分标准标记', '校對與評分標準標記'],
  'Editing': ['批改校对', '批改校對'],
  'Rubric Codes': ['评分代码', '評分代碼'],
  'T Red-Pen Text / Math': ['T 红笔文字 / 数学', 'T 紅筆文字 / 數學'],
  'Type feedback or math…': ['输入评语或数学公式…', '輸入評語或數學公式…'],
  'Enter both numerator and denominator': ['请输入分子和分母', '請輸入分子與分母'],
  'Smart ✨': ['智能 ✨', '智慧 ✨'],
  'Custom': ['自定义', '自訂'],
  'Clean Dashboard': ['空白批改面板', '空白批改面板'],
  'Learns automatically as you grade': ['批改时自动学习常用标记', '批改時自動學習常用標記'],
  'Save as Custom': ['存为自定义', '存為自訂'],
  'Drag chips to reorder': ['拖拽按钮可排序', '拖曳按鈕可排序'],
  'Empty board': ['当前为空面板', '目前為空面板'],
  'Start Clean': ['清空面板', '清空面板'],
  'Defaults': ['恢复默认', '恢復預設'],
  'Copy Smart': ['复制智能', '複製智慧'],
  '+ Add to Dashboard': ['+ 添加到主面板', '+ 新增至主面板'],
  'Keys: 1–9 marks • S stamp • D draw • T text • N note • C circle • V select': ['快捷键：1-9 标记 • S 印章 • D 手绘 • T 文字 • N 批注 • C 圈画 • V 选择', '快速鍵：1-9 標記 • S 印章 • D 手繪 • T 文字 • N 註解 • C 圈畫 • V 選取'],
  'Use': ['使用', '使用'],
  '+ Pin': ['+ 固定', '+ 釘選'],
  'Pin to Dashboard': ['固定到主面板', '釘選至主面板'],
  'On Custom Dashboard (click to remove)': ['已在自定义面板中（点击移除）', '已在自訂面板中（點擊移除）'],
  'Remove from dashboard': ['从面板移除', '從面板移除'],
  'Saved Smart Dashboard as Custom Dashboard': ['已将智能面板保存为自定义面板', '已將智慧面板儲存為自訂面板'],
  'Reset Smart Dashboard learning': ['已重置智能面板学习记录', '已重設智慧面板學習紀錄'],
  'Dashboard cleared. Pin marks from drawers below.': ['已清空面板，可从下方抽屉点击 + 固定常用标记', '已清空面板，可從下方抽屜點擊 + 釘選常用標記'],
  'Loaded default score marks into Custom Dashboard': ['已将默认评分标记载入自定义面板', '已將預設評分標記載入自訂面板'],
  'Copied top Smart marks into Custom Dashboard': ['已将高频智能标记复制到自定义面板', '已將高頻智慧標記複製至自訂面板'],

  // ---- Mobile Core UI (Accurate Touch & Mobile-Specific Labels) ----
  'Share File': ['分享文件', '分享檔案'],
  'Save / Share': ['保存 / 分享', '儲存 / 分享'],
  'Save & Share': ['保存与分享', '儲存與分享'],
  'Export CSV (Excel)': ['导出 CSV (Excel)', '匯出 CSV (Excel)'],
  'Export Summary PDF': ['导出汇总 PDF', '匯出彙總 PDF'],
  'Open PDF / OFD / XML': ['打开 PDF / OFD / XML', '開啟 PDF / OFD / XML'],
  'Open .ofd / .xml': ['打开 .ofd / .xml', '開啟 .ofd / .xml'],
  'PDF, OFD, XML, Images': ['PDF、OFD、XML、图片', 'PDF、OFD、XML、圖片'],
  'Merge PDFs & Photos': ['合并 PDF 与图片', '合併 PDF 與圖片'],
  'Fresh A4 document': ['新建空白 A4 文档', '建立空白 A4 文件'],
  'Inspect & Ledger': ['发票查验与台账', '發票查驗與台帳'],
  'Tap a signature to place it on the current page': ['轻点签名以放置到当前页', '輕點簽名以放置到目前頁面'],
  'Pan': ['平移', '平移'],
  'OFD': ['OFD', 'OFD'],
  'Grade': ['批改', '批改'],
  'Red Pen': ['红笔', '紅筆'],
  'About': ['关于', '關於'],
  'About PDF-OFD Pro': ['关于 PDF-OFD Pro', '關於 PDF-OFD Pro'],
  'Fapiao Ledger': ['发票台账', '發票台帳'],
  'Save to Fapiao Ledger': ['存入发票台账', '存入發票台帳'],
  'Invoices': ['发票数', '發票數'],
  'Subtotal / Tax': ['金额 / 税额', '金額 / 稅額'],
  'Convert OFD to PDF': ['将 OFD 转为 PDF', '將 OFD 轉為 PDF'],
  'Convert OFD to PDF & Save': ['将 OFD 转为 PDF 并保存', '將 OFD 轉為 PDF 並儲存'],
  'Viewing OFD / XML document locally': ['正在本地查看 OFD / XML 文档', '正在本機檢視 OFD / XML 文件'],
  'Search': ['搜索', '搜尋'],
  '+ PDF/Img': ['+ PDF/图片', '+ PDF/圖片'],
  'Remove white background (transparent PNG)': ['去除白色背景（透明 PNG）', '去除白色背景（透明 PNG）'],
  'No photo selected': ['未选择照片', '未選擇相片'],
  'Offline OCR Results': ['离线 OCR 识别结果', '離線 OCR 辨識結果'],
  'Save OCR Text as PDF': ['将 OCR 文本保存为 PDF', '將 OCR 文字儲存為 PDF'],
  'Normal': ['正常', '一般'],
  'Black': ['黑色', '黑色'],
  'Blue': ['蓝色', '藍色'],
  'Red': ['红色', '紅色'],
  'Runtime Environment': ['运行环境', '執行環境'],
  '100% Local · Offline Ready': ['100% 本地 · 离线可用', '100% 本機 · 離線可用'],
  '100% Local · Zero Cloud Uploads': ['100% 本地 · 零云端上传', '100% 本機 · 零雲端上傳'],
  'No matching languages': ['未找到匹配的语言', '找不到相符的語言'],
  'Search 108 languages…': ['搜索 108 种语言…', '搜尋 108 種語言…'],
  'Filter languages': ['筛选语言', '篩選語言'],
  'Interface Languages': ['界面语言', '介面語言'],
  'Buyer': ['购买方', '購買方'],
  'Seller': ['销售方', '銷售方'],
  'Subtotal': ['金额（不含税）', '金額（未稅）'],
  'Tax': ['税额', '稅額'],
  'Item / Description': ['货物或应税劳务 / 项目', '品項 / 說明'],
  'Flight / Train Itinerary': ['机票 / 火车行程单', '機票 / 火車行程單'],
  'v1.5.3 · 108 Languages · PDF & OFD': ['v1.5.3 · 108 种语言 · PDF 与 OFD', 'v1.5.3 · 108 種語言 · PDF 與 OFD'],
  'Open a PDF, OFD, e-Fapiao XML, or create a blank PDF to begin.': ['打开 PDF、OFD、数电发票 XML，或创建空白 PDF 以开始。', '開啟 PDF、OFD、數電發票 XML，或建立空白 PDF 以開始。'],
  'Page scrubber': ['页面进度滑块', '頁面進度滑桿'],
  'Open or create a PDF to reorder, rotate, duplicate, delete, or extract pages.': ['打开或创建 PDF 以重新排序、旋转、复制、删除或提取页面。', '開啟或建立 PDF 以重新排序、旋轉、複製、刪除或擷取頁面。'],
  'Open or create a PDF to stamp scores, draw red-pen feedback, and tally marks.': ['打开或创建 PDF 以加盖分数章、红笔批注并自动统计总分。', '開啟或建立 PDF 以加蓋分數章、紅筆批註並自動統計總分。'],
  'Open any Chinese e-Fapiao (.ofd or .xml) to extract invoice fields, render offline, convert to PDF, or add to your Reimbursement Ledger.': ['打开任意中国数电发票 (.ofd 或 .xml) 以提取发票字段、离线渲染、转为 PDF 或加入报销台账。', '開啟任意中國數電發票 (.ofd 或 .xml) 以擷取發票欄位、離線算繪、轉為 PDF 或加入報銷台帳。'],
  'Primary Navigation': ['主导航栏', '主導覽列'],
  'Extracted text from current page:': ['当前页提取的文本：', '目前頁面擷取的文字：'],
  'OCR text will appear here…': ['OCR 识别文本将显示在此处…', 'OCR 辨識文字將顯示於此處…'],
  'PDF-OFD Pro Mobile': ['PDF-OFD Pro 移动版', 'PDF-OFD Pro 行動版'],
  'v1.5.3 · 100% Local · 108 Languages · Zero Cloud Uploads': ['v1.5.3 · 100% 本地 · 108 种语言 · 零云端上传', 'v1.5.3 · 100% 本機 · 108 種語言 · 零雲端上傳'],
  'All PDF viewing, page organization, signing, Red-Pen grading, OFD decoding, e-Fapiao ledger accounting, Read Aloud, and on-device OCR run 100% locally on your device. No document bytes, signatures, or invoices ever leave your device.': ['所有 PDF 浏览、页面整理、电子签名、红笔批改、OFD 解码、数电发票台账核算、语音朗读与端侧 OCR 均 100% 在您的设备本地运行。任何文档数据、签名或发票都不会离开您的设备。', '所有 PDF 檢視、頁面整理、電子簽名、紅筆批改、OFD 解碼、數電發票台帳核算、語音朗讀與裝置端 OCR 皆 100% 在您的裝置本機執行。任何文件資料、簽名或發票都不會離開您的裝置。'],
  'Install': ['安装', '安裝'],
  'Install on Chromebook': ['安装到 Chromebook', '安裝至 Chromebook'],
  'PDF-OFD Pro - Chromebook Offline PDF and OFD Suite': ['PDF-OFD Pro - Chromebook 离线 PDF 与 OFD 套件', 'PDF-OFD Pro - Chromebook 離線 PDF 與 OFD 套件'],
  'All PDF viewing, page organization, signing, Red-Pen grading, OFD decoding, e-Fapiao ledger accounting, Read Aloud, and local PDF/OFD text extraction run 100% locally on your device. No document bytes, signatures, or invoices ever leave your device.': ['所有 PDF 浏览、页面整理、电子签名、红笔批改、OFD 解码、数电发票台账核算、语音朗读与本地 PDF/OFD 文本提取均 100% 在您的设备本地运行。任何文档数据、签名或发票都不会离开您的设备。', '所有 PDF 檢視、頁面整理、電子簽名、紅筆批改、OFD 解碼、數電發票台帳核算、語音朗讀與本機 PDF/OFD 文字擷取皆 100% 在您的裝置本機執行。任何文件資料、簽名或發票都不會離開您的裝置。'],
  'Drop PDF, OFD, XML, or Image': ['拖放 PDF、OFD、XML 或图片', '拖放 PDF、OFD、XML 或圖片'],
  'Opens 100% locally on your Chromebook': ['100% 在您的 Chromebook 本地打开', '100% 在您的 Chromebook 本機開啟'],
  'Language pack unavailable offline': ['离线状态下语言包不可用', '離線狀態下語言套件無法使用'],
  'Open or create a PDF first': ['请先打开或创建 PDF 文件', '請先開啟或建立 PDF 檔案'],
  'Open or create a document first': ['请先打开或创建文档', '請先開啟或建立文件'],
  'No grading marks to save': ['没有可保存的批改标记', '沒有可儲存的批改標記'],
  'Saved Red-Pen marks into PDF': ['已将红笔批改保存到 PDF', '已將紅筆批改儲存至 PDF'],
  'Enter custom stamp text': ['请输入自定义图章文字', '請輸入自訂圖章文字'],
  'No marks to undo on this page': ['当前页没有可撤销的标记', '目前頁面沒有可復原的標記'],
  'No marks to clear on this page': ['当前页没有可清除的标记', '目前頁面沒有可清除的標記'],
  'Clear all Red-Pen marks on this page?': ['确定清除当前页的所有红笔标记吗？', '確定清除目前頁面的所有紅筆標記嗎？'],
  'Unsaved Red-Pen marks cleared after page reorder/delete': ['页面排序或删除后，未保存的红笔标记已清除', '頁面排序或刪除後，未儲存的紅筆標記已清除'],
  'Unable to modify PDF': ['无法修改 PDF', '無法修改 PDF'],
  'Please wait for the current operation to finish': ['请等待当前操作完成', '請等待目前操作完成'],
  'You have unsaved changes. Discard them and open a new document?': ['您有未保存的更改。要放弃更改并打开新文档吗？', '您有未儲存的變更。要捨棄變更並開啟新文件嗎？'],
  'Converted OFD to editable PDF': ['已将 OFD 转换为可编辑 PDF', '已將 OFD 轉換為可編輯 PDF'],
  'Clear all invoices from the Fapiao Ledger?': ['确定清空发票台账中的所有发票吗？', '確定清空發票台帳中的所有發票嗎？'],
  'Page:': ['本页：', '本頁：'],
  'Doc:': ['文档：', '文件：'],
  'Save Marks to PDF': ['将批改保存到 PDF', '將批改儲存至 PDF'],
  'Custom…': ['自定义…', '自訂…'],
  'Custom stamp text': ['自定义印章文字', '自訂印章文字'],
  'Red-Pen Grading Studio': ['红笔批改工作室', '紅筆批改工作室'],
};

// Dynamic regex patterns for parameterized messages & headings
const PATTERNS = [
  [/^Open a PDF to use (.+?)\.?$/, (m, l) => {
    const tool = translateString(m[1].trim(), l);
    return l === 'zh-Hans' ? `请先打开一个 PDF 以使用「${tool}」。` : `請先開啟一個 PDF 以使用「${tool}」。`;
  }],
  [/^Saved (.+)$/, (m, l) => l === 'zh-Hans' ? `已保存 ${m[1]}` : `已儲存 ${m[1]}`],
  [/^Saving (.+)…$/, (m, l) => l === 'zh-Hans' ? `正在保存 ${m[1]}…` : `正在儲存 ${m[1]}…`],
  [/^Preparing (.+)…$/, (m, l) => l === 'zh-Hans' ? `正在准备 ${m[1]}…` : `正在準備 ${m[1]}…`],
  [/^Reading Page (\d+) aloud(.*)$/, (m, l) => l === 'zh-Hans' ? `正在朗读第 ${m[1]} 页` : `正在朗讀第 ${m[1]} 頁`],
  [/^Combined (\d+) files$/, (m, l) => l === 'zh-Hans' ? `已合并 ${m[1]} 个文件` : `已合併 ${m[1]} 個檔案`],
  [/^New (.+) Form Field$/, (m, l) => l === 'zh-Hans' ? `新建 ${m[1]} 表单域` : `建立 ${m[1]} 表單欄位`],
  [/^Edit Embedded Image \(xref #(\d+)\)$/, (m, l) => l === 'zh-Hans' ? `编辑嵌入图片 (xref #${m[1]})` : `編輯嵌入圖片 (xref #${m[1]})`],
  [/^(\d+) pages$/, (m, l) => l === 'zh-Hans' ? `${m[1]} 页` : `${m[1]} 頁`],
  [/^Page (\d+)$/, (m, l) => l === 'zh-Hans' ? `第 ${m[1]} 页` : `第 ${m[1]} 頁`],
  [/^Saved Custom Stamps \((\d+)\)$/, (m, l) => l === 'zh-Hans' ? `已保存自定义印章 (${m[1]})` : `已儲存自訂印章 (${m[1]})`],
  [/^Active stamp: (.+)$/, (m, l) => l === 'zh-Hans' ? `当前印章：${m[1]}` : `目前印章：${m[1]}`],
  [/^Active score stamp: (.+)$/, (m, l) => l === 'zh-Hans' ? `当前分数印章：${m[1]}` : `目前分數印章：${m[1]}`],
  [/^Active IB mark: (.+)$/, (m, l) => l === 'zh-Hans' ? `当前 IB 评语：${m[1]}` : `目前 IB 評語：${m[1]}`],
  [/^Active mark: (.+)$/, (m, l) => l === 'zh-Hans' ? `当前标记：${m[1]}` : `目前標記：${m[1]}`],
  [/^Stamped "(.+)"$/, (m, l) => l === 'zh-Hans' ? `已盖章「${m[1]}」` : `已蓋章「${m[1]}」`],
  [/^Stamped (.+)$/, (m, l) => l === 'zh-Hans' ? `已盖章 ${m[1]}` : `已蓋章 ${m[1]}`],
  [/^Grading curriculum: (.+)$/, (m, l) => l === 'zh-Hans' ? `评分体系：${m[1]}` : `評分體系：${m[1]}`],
  [/^Stamp ready: (.+)$/, (m, l) => l === 'zh-Hans' ? `图章就绪：${m[1]}` : `圖章就緒：${m[1]}`],
  [/^Failed to save marks: (.+)$/, (m, l) => {
    const reason = translateString(m[1].trim(), l);
    return l === 'zh-Hans' ? `保存批改失败：${reason}` : `儲存批改失敗：${reason}`;
  }],
  [/^\((\d+) marks?\)$/, (m, l) => l === 'zh-Hans' ? `(${m[1]} 处评分)` : `(${m[1]} 處評分)`],
  [/^Auto-curated • (\d+) uses$/, (m, l) => l === 'zh-Hans' ? `自动优选 • 已记录 ${m[1]} 次` : `自動優選 • 已紀錄 ${m[1]} 次`],
  [/^Pinned "(.+)" to Dashboard$/, (m, l) => l === 'zh-Hans' ? `已固定「${m[1]}」到主面板` : `已釘選「${m[1]}」至主面板`],
  [/^Added "(.+)" to Dashboard$/, (m, l) => l === 'zh-Hans' ? `已添加「${m[1]}」到主面板` : `已新增「${m[1]}」至主面板`],
  [/^Removed "(.+)" from Custom Dashboard$/, (m, l) => l === 'zh-Hans' ? `已从自定义面板移除「${m[1]}」` : `已從自訂面板移除「${m[1]}」`],
  [/^Removed "(.+)"$/, (m, l) => l === 'zh-Hans' ? `已移除「${m[1]}」` : `已移除「${m[1]}」`],
  [/^Translated (\d+) page\(s\) \((.+)\)$/, (m, l) => l === 'zh-Hans' ? `已翻译 ${m[1]} 页 (${m[2]})` : `已翻譯 ${m[1]} 頁 (${m[2]})`],
];

// Leading icon/symbol prefix helper: strips only leading punctuation/emoji symbols before a space
// (preserves ALL Unicode letters, combining diacritics/vowel marks, and digits across all 11 scripts!)
const LEADING_ICON_RE = /^([^\p{L}\p{M}\p{N}\s]+)\s+(.+)$/u;

const origTextMap = new WeakMap();
const origAttrMap = new WeakMap(); // el -> { title, placeholder, 'aria-label' }

let currentLang = 'en';
let isTranslating = false;
let observer = null;

function isWindowsUI() {
  return Boolean(window.__PDF_STUDIO_WIN__ || window.__PDF_STUDIO_LINUX__ || /Windows|Linux|CrOS/i.test(navigator.userAgent || ''));
}

function adaptShortcuts(str) {
  if (!str || !isWindowsUI()) return str;
  return str.replace(/⌘⇧/g, 'Ctrl+Shift+').replace(/⌘⌥/g, 'Ctrl+Alt+').replace(/⌘/g, 'Ctrl+');
}

export function getLang() {
  return currentLang;
}

export function translateString(raw, lang = currentLang) {
  if (!raw || typeof raw !== 'string') return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (lang === 'en') return adaptShortcuts(raw);

  const idx = lang === 'zh-Hans' ? 0 : 1;
  const lead = raw.slice(0, raw.indexOf(trimmed));
  const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);

  // Normalize Windows Ctrl+ back to ⌘ for dictionary lookup so both macOS and Windows match!
  const normalizedKey = trimmed.replace(/Ctrl\+Shift\+/g, '⌘⇧').replace(/Ctrl\+Alt\+/g, '⌘⌥').replace(/Ctrl\+/g, '⌘');
  const lookupKey = KEY_ALIASES[normalizedKey] || normalizedKey;

  if (lang === 'ru') {
    if (RU_DICT[lookupKey]) {
      return lead + adaptShortcuts(RU_DICT[lookupKey]) + trail;
    }
    const mIconRu = lookupKey.match(LEADING_ICON_RE);
    if (mIconRu) {
      const [, icon, body] = mIconRu;
      if (RU_DICT[body]) {
        return lead + icon + ' ' + adaptShortcuts(RU_DICT[body]) + trail;
      }
      const pRu = translatePatternRu(body, translateString);
      if (pRu) return lead + icon + ' ' + adaptShortcuts(pRu) + trail;
    }
    const pRu = translatePatternRu(lookupKey, translateString);
    if (pRu) return lead + adaptShortcuts(pRu) + trail;
    return adaptShortcuts(raw);
  }

  if (lang !== 'zh-Hans' && lang !== 'zh-Hant') {
    const pack = DYNAMIC_PACKS[lang];
    if (!pack) return adaptShortcuts(raw);
    if (pack.DICT[lookupKey]) {
      return lead + adaptShortcuts(pack.DICT[lookupKey]) + trail;
    }
    const mIconDyn = lookupKey.match(LEADING_ICON_RE);
    if (mIconDyn) {
      const [, icon, body] = mIconDyn;
      if (pack.DICT[body]) {
        return lead + icon + ' ' + adaptShortcuts(pack.DICT[body]) + trail;
      }
      const pDyn = pack.translatePattern ? pack.translatePattern(body, translateString) : null;
      if (pDyn) return lead + icon + ' ' + adaptShortcuts(pDyn) + trail;
    }
    const pDyn = pack.translatePattern ? pack.translatePattern(lookupKey, translateString) : null;
    if (pDyn) return lead + adaptShortcuts(pDyn) + trail;
    return adaptShortcuts(raw);
  }

  if (DICT[lookupKey]) {
    return lead + adaptShortcuts(DICT[lookupKey][idx]) + trail;
  }

  // Try stripping a leading emoji/symbol icon (e.g. "↶ Undo" -> "↶ " + t("Undo"))
  const mIcon = lookupKey.match(LEADING_ICON_RE);
  if (mIcon) {
    const [, icon, body] = mIcon;
    if (DICT[body]) {
      return lead + icon + ' ' + adaptShortcuts(DICT[body][idx]) + trail;
    }
    for (const [rx, fn] of PATTERNS) {
      const pm = body.match(rx);
      if (pm) return lead + icon + ' ' + adaptShortcuts(fn(pm, lang)) + trail;
    }
  }

  for (const [rx, fn] of PATTERNS) {
    const pm = lookupKey.match(rx);
    if (pm) return lead + adaptShortcuts(fn(pm, lang)) + trail;
  }

  return adaptShortcuts(raw);
}

function shouldSkipElement(el, forText = false) {
  if (!el) return true;
  const tag = el.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE') return true;
  if (forText && tag === 'TEXTAREA') return true;
  if (el.closest && el.closest('.text-layer, .page-text-layer, .doc-tab-name, .combine-name, .file-row-name, .doc-title, .list-item-title, .fapiao-val, #aboutPlatformInfo, [data-no-i18n="true"]')) return true;
  return false;
}

function translateAttributes(el, isLangSwitch = false) {
  if (!el || el.nodeType !== 1 || shouldSkipElement(el, false)) return;
  const prevTranslating = isTranslating;
  isTranslating = true;
  try {
    let saved = origAttrMap.get(el);
    if (!saved) {
      saved = {};
      origAttrMap.set(el, saved);
    }
    for (const attr of ['title', 'placeholder', 'aria-label']) {
      const cur = el.getAttribute(attr);
      if (cur == null) continue;
      if (!(attr in saved)) {
        saved[attr] = cur;
      } else if (!isLangSwitch) {
        const expected = translateString(saved[attr], currentLang);
        if (cur !== expected && cur !== saved[attr]) {
          saved[attr] = cur;
        }
      }
      const target = translateString(saved[attr], currentLang);
      if (cur !== target) el.setAttribute(attr, target);
    }
  } finally {
    isTranslating = prevTranslating;
  }
}

function translateTextNode(node, isLangSwitch = false) {
  if (!node || node.nodeType !== 3) return;
  const parent = node.parentElement;
  if (!parent || shouldSkipElement(parent, true)) return;
  const cur = node.nodeValue || '';
  if (!cur.trim()) return;

  let orig = origTextMap.get(node);
  if (orig === undefined) {
    orig = cur;
    origTextMap.set(node, orig);
  } else if (!isLangSwitch) {
    // Only capture new dynamic text during normal app mutations, never during a language switch
    const expectedPrev = translateString(orig, currentLang);
    if (cur !== expectedPrev && cur !== orig) {
      orig = cur;
      origTextMap.set(node, orig);
    }
  }
  const target = translateString(orig, currentLang);
  if (cur !== target) node.nodeValue = target;
}

export function translateSubtree(root = document.body, isLangSwitch = false) {
  if (!root || isTranslating) return;
  isTranslating = true;
  try {
    if (root.nodeType === 1) translateAttributes(root, isLangSwitch);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === 1) translateAttributes(node, isLangSwitch);
      else if (node.nodeType === 3) translateTextNode(node, isLangSwitch);
      node = walker.nextNode();
    }
  } finally {
    isTranslating = false;
  }
}

function updateLangChrome() {
  const btn = document.getElementById('btnLangToggle');
  if (btn) {
    const raw = LANG_BADGES[currentLang] || '🌐 EN';
    const shortCode = raw.replace(/^🌐\s*/, '').trim() || 'EN';
    const lbl = btn.querySelector('#langBadgeText');
    if (lbl) lbl.textContent = shortCode;
    else btn.textContent = raw;
  }
  document.querySelectorAll('#langDropdown [data-lang]').forEach((item) => {
    const active = item.dataset.lang === currentLang;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', active ? 'true' : 'false');
    const chk = item.querySelector('.lang-chk');
    if (chk) chk.textContent = active ? '✓' : '';
  });
}

let setLangSeq = 0;

export async function setLang(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) lang = 'en';
  const mySeq = ++setLangSeq;
  const needsPack = !['en', 'zh-Hans', 'zh-Hant', 'ru'].includes(lang);
  const btn = typeof document !== 'undefined' ? document.getElementById('btnLangToggle') : null;
  if (needsPack) {
    btn?.setAttribute('aria-busy', 'true');
    const loaded = await loadLangPack(lang);
    if (mySeq === setLangSeq) btn?.removeAttribute('aria-busy');
    if (mySeq !== setLangSeq) return false;
    if (!loaded) {
      window.__pdfOfdShowToast?.('Language pack unavailable offline', 'error');
      return false;
    }
  } else {
    btn?.removeAttribute('aria-busy');
  }
  currentLang = lang;
  try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch (_) {}
  const dir = RTL_LANGS.has(lang) ? 'rtl' : 'ltr';
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
  document.body.dir = dir;
  document.body.dataset.lang = lang;
  updateLangChrome();
  translateSubtree(document.body, true);
  window.dispatchEvent(new CustomEvent('pdfofd-lang-changed', { detail: { lang, dir } }));
  return true;
}

export function matchSupportedLang(code) {
  if (!code) return null;
  const c = String(code).trim();
  if (!c) return null;
  if (c === 'yue' || /^yue[-_]/i.test(c) || /^zh[-_]yue/i.test(c)) return 'yue';
  if (/^(zh|cmn)[-_](cn|sg|hans)/i.test(c) || /^zh[-_]cmn[-_](cn|sg|hans)/i.test(c)) return 'zh-Hans';
  if (/^(zh|cmn)[-_](tw|hk|mo|hant)/i.test(c) || /^zh[-_]cmn[-_](tw|hk|mo|hant)/i.test(c)) return 'zh-Hant';
  if (c === 'zh' || c === 'cmn') return 'zh-Hans';
  if (SUPPORTED_LANGS.includes(c)) return c;
  const base = c.toLowerCase().split(/[-_]/)[0];
  if (base === 'zh' || base === 'cmn') return 'zh-Hans';
  if (base === 'fil') return 'tl';
  if (base === 'in') return 'id';
  if (base === 'jw') return 'jv';
  if (base === 'mo') return 'ro';
  if (base === 'nb' || base === 'nn') return 'no';
  if (base === 'iw') return 'he';
  if (base === 'sh') return 'sr';
  if (base === 'tw') return 'ak';
  if (base === 'prs' || base === 'pes') return 'fa';
  if (base === 'ckb' || base === 'kmr') return 'ku';
  if (SUPPORTED_LANGS.includes(base)) return base;
  return null;
}

export function detectDeviceLang() {
  const candidates = [];
  try {
    if (typeof navigator !== 'undefined') {
      if (Array.isArray(navigator.languages) && navigator.languages.length) {
        candidates.push(...navigator.languages);
      }
      if (navigator.language) candidates.push(navigator.language);
    }
    if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
      const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
      if (intlLocale) candidates.push(intlLocale);
    }
  } catch (_) {}
  for (const tag of candidates) {
    const matched = matchSupportedLang(tag);
    if (matched) return matched;
  }
  return 'en';
}

export function initI18n() {
  let saved = null;
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const qLang = new URLSearchParams(window.location.search).get('lang');
      const matchedQuery = matchSupportedLang(qLang);
      if (matchedQuery) {
        saved = matchedQuery;
        try { localStorage.setItem(LANG_STORAGE_KEY, matchedQuery); } catch (_) {}
      }
    }
  } catch (_) {}

  if (!saved) {
    try {
      const s = localStorage.getItem(LANG_STORAGE_KEY);
      if (s && SUPPORTED_LANGS.includes(s)) saved = s;
    } catch (_) {}
  }

  if (!saved) {
    try {
      const siteLang = localStorage.getItem('pdf_ofd_site_lang');
      const matchedSite = matchSupportedLang(siteLang);
      if (matchedSite) saved = matchedSite;
    } catch (_) {}
  }

  if (!saved) {
    saved = detectDeviceLang();
  }

  const needsPack = !['en', 'zh-Hans', 'zh-Hant', 'ru'].includes(saved);
  const btn = document.getElementById('btnLangToggle');
  const menu = document.getElementById('langDropdown');
  const searchInp = document.getElementById('langSearchInput');
  const langEmpty = document.getElementById('langEmpty');

  if (needsPack) {
    currentLang = 'en';
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.body.dir = 'ltr';
    document.body.dataset.lang = 'en';
    btn?.setAttribute('aria-busy', 'true');
  } else {
    currentLang = saved;
    const dir = RTL_LANGS.has(currentLang) ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dir;
    document.body.dir = dir;
    document.body.dataset.lang = currentLang;
  }

  // Bind Language Switcher Dropdown (with instant English + exonym + NFD search & keyboard nav across all 108 languages)
  if (btn && menu) {
    const items = Array.from(menu.querySelectorAll('[data-lang]'));
    const seps = Array.from(menu.querySelectorAll('.menu-sep'));
    const setMenuOpen = (open) => {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const getVisibleItems = () => items.filter((it) => it.style.display !== 'none' && !it.hidden);
    btn.setAttribute('aria-expanded', menu.classList.contains('open') ? 'true' : 'false');

    const filterLangs = (q) => {
      const needle = normalizeSearchText((q || '').trim());
      let visibleCount = 0;
      items.forEach((it) => {
        const code = it.dataset.lang || '';
        const alias = LANG_SEARCH_ALIASES[code] || '';
        const candidate = normalizeSearchText(`${code} ${it.textContent || ''} ${alias}`);
        const match = !needle || candidate.includes(needle);
        it.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });
      seps.forEach((sep) => { sep.style.display = needle ? 'none' : ''; });
      if (langEmpty) langEmpty.hidden = visibleCount > 0;
    };

    if (searchInp) {
      searchInp.addEventListener('click', (e) => e.stopPropagation());
      searchInp.addEventListener('input', () => filterLangs(searchInp.value));
      searchInp.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setMenuOpen(false);
          btn.focus();
        } else if (e.key === 'Enter') {
          const first = getVisibleItems()[0];
          if (first) {
            e.preventDefault();
            setMenuOpen(false);
            setLang(first.dataset.lang);
            btn.focus();
          }
        } else if (e.key === 'ArrowDown') {
          const vis = getVisibleItems();
          if (vis.length) {
            e.preventDefault();
            vis[0].focus();
          }
        }
      });
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('appDropdown')?.classList.remove('open');
      document.getElementById('sigPopover')?.classList.remove('open');
      document.getElementById('pageCtxMenu')?.classList.remove('open');
      const willOpen = !menu.classList.contains('open');
      setMenuOpen(willOpen);
      if (willOpen) {
        if (searchInp) { searchInp.value = ''; filterLangs(''); }
        const activeIt = menu.querySelector('[data-lang].active');
        if (activeIt) activeIt.scrollIntoView({ block: 'nearest' });
        if (searchInp && (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches)) {
          setTimeout(() => searchInp.focus(), 10);
        }
      }
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        if (!menu.classList.contains('open')) {
          document.getElementById('appDropdown')?.classList.remove('open');
          document.getElementById('sigPopover')?.classList.remove('open');
          document.getElementById('pageCtxMenu')?.classList.remove('open');
          setMenuOpen(true);
          if (searchInp) { searchInp.value = ''; filterLangs(''); }
        }
        const vis = getVisibleItems();
        if (!vis.length) return;
        const activeIt = vis.find((it) => it.classList.contains('active'));
        const target = activeIt || (e.key === 'ArrowUp' ? vis[vis.length - 1] : vis[0]);
        target.scrollIntoView({ block: 'nearest' });
        target.focus();
      } else if (e.key === 'Escape' && menu.classList.contains('open')) {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen(false);
        btn.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#langDropdown') && !e.target.closest('#btnLangToggle')) {
        if (menu.classList.contains('open')) setMenuOpen(false);
      }
    });

    items.forEach((item) => {
      item.addEventListener('click', () => {
        setMenuOpen(false);
        setLang(item.dataset.lang);
      });
      item.addEventListener('keydown', (e) => {
        const vis = getVisibleItems();
        if (!vis.length) return;
        const idx = vis.indexOf(item);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          vis[(idx + 1) % vis.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (idx <= 0 && searchInp) searchInp.focus();
          else vis[(idx - 1 + vis.length) % vis.length].focus();
        } else if (e.key === 'Home') {
          e.preventDefault();
          vis[0].focus();
        } else if (e.key === 'End') {
          e.preventDefault();
          vis[vis.length - 1].focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          setMenuOpen(false);
          btn.focus();
        }
      });
    });
  }

  updateLangChrome();
  translateSubtree(document.body);

  if (needsPack) {
    const mySeq = ++setLangSeq;
    loadLangPack(saved).then((loaded) => {
      btn?.removeAttribute('aria-busy');
      if (mySeq === setLangSeq && loaded) {
        currentLang = saved;
        const activeDir = RTL_LANGS.has(currentLang) ? 'rtl' : 'ltr';
        document.documentElement.lang = currentLang;
        document.documentElement.dir = activeDir;
        document.body.dir = activeDir;
        document.body.dataset.lang = currentLang;
        updateLangChrome();
        translateSubtree(document.body, true);
        window.dispatchEvent(new CustomEvent('pdfofd-lang-changed', { detail: { lang: currentLang, dir: activeDir } }));
      }
    });
  }

  // Auto-translate all dynamically rendered modals, panels, Home views, attributes, and toasts
  if (!observer) {
    let scheduled = false;
    const pendingRoots = new Set();
    const pendingAttrEls = new Set();
    observer = new MutationObserver((mutations) => {
      if (isTranslating) return;
      if (currentLang === 'en' && !isWindowsUI()) return;
      for (const m of mutations) {
        if (m.type === 'childList') {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1 || n.nodeType === 3) pendingRoots.add(n);
          });
        } else if (m.type === 'characterData' && m.target) {
          pendingRoots.add(m.target);
        } else if (m.type === 'attributes' && m.target && m.target.nodeType === 1) {
          pendingAttrEls.add(m.target);
        }
      }
      if (!scheduled && (pendingRoots.size || pendingAttrEls.size)) {
        scheduled = true;
        queueMicrotask(() => {
          scheduled = false;
          const roots = Array.from(pendingRoots);
          const attrEls = Array.from(pendingAttrEls);
          pendingRoots.clear();
          pendingAttrEls.clear();
          for (const r of roots) {
            if (r.nodeType === 3) {
              isTranslating = true;
              try { translateTextNode(r); } finally { isTranslating = false; }
            } else if (r.nodeType === 1 && document.body.contains(r)) {
              translateSubtree(r);
            }
          }
          for (const el of attrEls) {
            if (document.body.contains(el)) {
              translateAttributes(el);
            }
          }
        });
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'],
    });
  }

  window.__PDF_STUDIO_I18N__ = { getLang, setLang, t: translateString, translateSubtree };
}
