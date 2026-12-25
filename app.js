(function () {
  'use strict';

  // =========================================================
  // CONSTANTS & METADATA
  // =========================================================
  var STORAGE_KEYS = {
    profile: 'dompetku:profile',
    transactions: 'dompetku:transactions',
    goals: 'dompetku:goals',
    streak: 'dompetku:streak',
    categoryBudgets: 'dompetku:categoryBudgets',
    ui: 'dompetku_ui'
  };

  // Nama kunci versi lama, hanya dipakai untuk migrasi.
  var LEGACY_KEYS = {
    profile: 'profile',
    transactions: 'transactions',
    goals: 'goals',
    streak: 'streak',
    categoryBudgets: 'categoryBudgets'
  };

  var DEFAULT_ACCOUNTS = [
    { name: 'm-BCA', badge: 'BCA', color: '#005CE6', group: 'Bank' },
    { name: 'MyBCA', badge: 'my', color: '#0284C7', group: 'Bank' },
    { name: "Livin' by Mandiri", badge: 'LV', color: '#B45309', group: 'Bank' },
    { name: 'Bank Jago', badge: 'JG', color: '#D97706', group: 'Bank' },
    { name: 'GoPay', badge: 'GP', color: '#0369A1', group: 'E-Wallet' },
    { name: 'Tunai', badge: 'TN', color: '#15803D', group: 'Lainnya' }
  ];

  var CATEGORY_GROUPS = [
    { name: 'Makanan & minuman', subs: ['Restoran', 'Minuman & Kopi', 'Belanja Harian'] },
    { name: 'Transportasi', subs: ['Transportasi'] },
    { name: 'Kebutuhan rumah', subs: ['Tagihan & Utilitas'] },
    { name: 'Shopping', subs: ['Belanja Online'] },
    { name: 'Langganan & hiburan', subs: ['Langganan', 'Hiburan'] },
    { name: 'Kesehatan & edukasi', subs: ['Kesehatan', 'Pendidikan'] },
    { name: 'Pemasukan', subs: ['Gaji', 'Bonus & THR', 'Bisnis & Freelance', 'Investasi', 'Hadiah & Kiriman'] },
    { name: 'Lainnya', subs: ['Lainnya'] }
  ];

  var EXPENSE_CATEGORIES = [
    'Restoran', 'Minuman & Kopi', 'Belanja Harian', 'Transportasi',
    'Langganan', 'Tagihan & Utilitas', 'Belanja Online', 'Kesehatan',
    'Hiburan', 'Pendidikan', 'Lainnya'
  ];

  var INCOME_CATEGORIES = [
    'Gaji', 'Bonus & THR', 'Bisnis & Freelance', 'Investasi', 'Hadiah & Kiriman', 'Lainnya'
  ];

  var CHART_COLORS = [
    '#C2410C', '#005CE6', '#15803D', '#B45309',
    '#6D28D9', '#0E7490', '#BE123C', '#475569'
  ];

  var MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  var MONTHS_SHORT_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  var DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var DAYS_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  var CURRENCY_SYMBOLS = { IDR: 'Rp', USD: '$', SGD: 'S$' };

  var ACCOUNT_ALIASES = [
    { keys: ['mybca', 'my bca'], name: 'MyBCA', group: 'Bank' },
    { keys: ['m-bca', 'mbca', 'm bca', 'bca'], name: 'm-BCA', group: 'Bank' },
    { keys: ['livin', 'mandiri'], name: "Livin' by Mandiri", group: 'Bank' },
    { keys: ['bank jago', 'jago'], name: 'Bank Jago', group: 'Bank' },
    { keys: ['seabank', 'sea bank'], name: 'SeaBank', group: 'Bank' },
    { keys: ['brimo', 'bri'], name: 'BRI', group: 'Bank' },
    { keys: ['wondr', 'bni'], name: 'BNI', group: 'Bank' },
    { keys: ['bsi'], name: 'BSI', group: 'Bank' },
    { keys: ['gopay', 'go-pay', 'go pay'], name: 'GoPay', group: 'E-Wallet' },
    { keys: ['shopeepay', 'spay', 'shopee pay'], name: 'ShopeePay', group: 'E-Wallet' },
    { keys: ['ovo'], name: 'OVO', group: 'E-Wallet' },
    { keys: ['dana'], name: 'Dana', group: 'E-Wallet' },
    { keys: ['bibit', 'ajaib', 'stockbit', 'pluang', 'bareksa'], name: 'Investasi', group: 'Investasi' },
    { keys: ['tunai', 'cash', 'dompet'], name: 'Tunai', group: 'Lainnya' }
  ];

  var EXPENSE_KEYWORD_MAP = [
    { category: 'Restoran', words: ['makan', 'sarapan', 'lunch', 'dinner', 'geprek', 'ayam', 'bakso', 'mie', 'nasi', 'warteg', 'sate', 'sushi', 'pizza', 'burger', 'resto', 'restoran', 'kantin', 'padang', 'seblak', 'soto', 'gorengan', 'jajan'] },
    { category: 'Minuman & Kopi', words: ['kopi', 'coffee', 'kenangan', 'janji jiwa', 'starbucks', 'fore', 'tuku', 'teh', 'boba', 'matcha', 'minum', 'jus', 'es '] },
    { category: 'Langganan', words: ['subscribe', 'langganan', 'google play', 'play store', 'pmbyrn google', 'app store', 'apple.com', 'netflix', 'spotify', 'youtube', 'icloud', 'chatgpt', 'claude', 'canva', 'microsoft', 'adobe', 'wifi', 'internet', 'indihome', 'biznet', 'vidio', 'disney'] },
    { category: 'Transportasi', words: ['grab', 'gojek', 'gocar', 'goride', 'maxim', 'bluebird', 'taksi', 'bensin', 'pertamax', 'pertalite', 'spbu', 'shell', 'parkir', 'tol', 'krl', 'mrt', 'lrt', 'transjakarta', 'kereta', 'kai', 'pesawat', 'tiket', 'ojek'] },
    { category: 'Belanja Harian', words: ['indomaret', 'alfamart', 'alfamidi', 'superindo', 'hypermart', 'pasar', 'sayur', 'buah', 'beras', 'galon', 'aqua', 'sabun', 'deterjen', 'grocery', 'sembako'] },
    { category: 'Tagihan & Utilitas', words: ['listrik', 'pln', 'token', 'pdam', 'air', 'pulsa', 'kuota', 'paket data', 'telkomsel', 'indosat', 'xl', 'kos', 'sewa', 'kontrakan', 'cicilan', 'pajak', 'bpjs'] },
    { category: 'Belanja Online', words: ['tokopedia', 'shopee', 'lazada', 'blibli', 'tiktok shop', 'baju', 'sepatu', 'celana', 'skincare', 'parfum'] },
    { category: 'Kesehatan', words: ['obat', 'apotek', 'kimia farma', 'k24', 'halodoc', 'dokter', 'klinik', 'rumah sakit', 'vitamin', 'gigi'] },
    { category: 'Hiburan', words: ['bioskop', 'xxi', 'cgv', 'nonton', 'konser', 'game', 'steam', 'valorant', 'mlbb', 'topup', 'karaoke', 'liburan', 'hotel'] },
    { category: 'Pendidikan', words: ['buku', 'kursus', 'les', 'kuliah', 'spp', 'seminar', 'udemy'] }
  ];

  var INCOME_KEYWORD_MAP = [
    { category: 'Gaji', words: ['gaji', 'salary', 'payroll', 'upah'] },
    { category: 'Bonus & THR', words: ['bonus', 'thr', 'insentif', 'komisi'] },
    { category: 'Bisnis & Freelance', words: ['freelance', 'proyek', 'project', 'client', 'klien', 'jual', 'omzet', 'dagang', 'honor'] },
    { category: 'Investasi', words: ['dividen', 'bunga', 'deposito', 'reksadana', 'saham', 'kupon', 'return'] },
    { category: 'Hadiah & Kiriman', words: ['hadiah', 'kiriman', 'ibu', 'ayah', 'ortu', 'uang saku', 'angpao', 'refund', 'cashback', 'hibah'] }
  ];

  // =========================================================
  // DATE & NUMBER UTILITIES
  // =========================================================
  function toLocalISODate(d) {
    var date = d instanceof Date ? d : new Date();
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseISODate(iso) {
    if (!iso || typeof iso !== 'string') return new Date();
    var parts = iso.split('-');
    if (parts.length !== 3) return new Date();
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function shiftDays(dateObj, deltaDays) {
    var d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    d.setDate(d.getDate() + deltaDays);
    return d;
  }

  function getMonthKey(isoDate) {
    return String(isoDate).slice(0, 7);
  }

  function shiftMonthKey(monthKey, delta) {
    var parts = monthKey.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1 + delta, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function formatMonthLabel(monthKey) {
    var parts = monthKey.split('-');
    return (MONTHS_ID[Number(parts[1]) - 1] || '') + ' ' + Number(parts[0]);
  }

  function formatShortDate(iso) {
    var d = parseISODate(iso);
    return DAYS_SHORT_ID[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_SHORT_ID[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatLongDate(iso) {
    var d = parseISODate(iso);
    return DAYS_ID[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_ID[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatMoney(amount, currency, hideAmounts) {
    var code = currency || (state && state.profile && state.profile.currency) || 'IDR';
    var sym = CURRENCY_SYMBOLS[code] || 'Rp';
    if (hideAmounts) return sym + '••••••';
    var num = Number(amount) || 0;
    var sign = num < 0 ? '-' : '';
    var abs = Math.abs(num);
    var formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 4
    }).format(abs);
    return sign + sym + formatted;
  }

  function formatCompactMoney(amount) {
    var abs = Math.abs(Number(amount) || 0);
    if (abs >= 1000000) return (abs / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt';
    if (abs >= 1000) return (abs / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'rb';
    return String(abs);
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function simplePinHash(pin) {
    var s = 'dompetku:' + String(pin || '');
    var h = 0;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return 'h_' + Math.abs(h).toString(36);
  }

  function inferAccountGroup(name) {
    if (state && state.profile && state.profile.accountTypes && state.profile.accountTypes[name]) {
      return state.profile.accountTypes[name];
    }
    var lower = String(name || '').toLowerCase();
    for (var i = 0; i < DEFAULT_ACCOUNTS.length; i++) {
      if (DEFAULT_ACCOUNTS[i].name.toLowerCase() === lower) return DEFAULT_ACCOUNTS[i].group;
    }
    for (var j = 0; j < ACCOUNT_ALIASES.length; j++) {
      for (var k = 0; k < ACCOUNT_ALIASES[j].keys.length; k++) {
        if (lower.indexOf(ACCOUNT_ALIASES[j].keys[k]) !== -1) return ACCOUNT_ALIASES[j].group;
      }
    }
    if (/gopay|ovo|dana|shopeepay|spay|linkaja|e-wallet/i.test(lower)) return 'E-Wallet';
    if (/bibit|ajaib|stockbit|reksadana|saham|invest|crypto|pintu|pluang|emas/i.test(lower)) return 'Investasi';
    if (/tunai|cash|dompet/i.test(lower)) return 'Lainnya';
    return 'Bank';
  }

  // =========================================================
  // SMART INDONESIAN TEXT PARSER
  // =========================================================
  function normalizeIndoNumber(rawNum, hasUnit) {
    var s = String(rawNum).trim();
    if (hasUnit) {
      if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ''));
      return Number(s.replace(/\./g, function (_, offset) {
        return s.indexOf(',', offset) !== -1 ? '' : '.';
      }).replace(',', '.'));
    }
    if (/^\d{1,3}(\.\d{3})+(,\d{1,4})?$/.test(s)) return Number(s.replace(/\./g, '').replace(',', '.'));
    if (/^\d{1,3}(,\d{3})+(\.\d{1,4})?$/.test(s)) return Number(s.replace(/,/g, ''));
    return Number(s.replace(',', '.'));
  }

  function extractDateFromText(text, refDate) {
    var base = refDate instanceof Date ? new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()) : new Date();
    var working = text;

    var explicitMatch = working.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/);
    if (explicitMatch) {
      var day = Number(explicitMatch[1]);
      var mon = Number(explicitMatch[2]) - 1;
      var yr = explicitMatch[3] ? Number(explicitMatch[3]) : base.getFullYear();
      if (yr < 100) yr += 2000;
      if (mon >= 0 && mon <= 11 && day >= 1 && day <= 31) {
        working = working.replace(explicitMatch[0], ' ');
        return { date: toLocalISODate(new Date(yr, mon, day)), cleaned: working };
      }
    }

    var monthMap = {
      jan: 0, januari: 0, feb: 1, februari: 1, mar: 2, maret: 2,
      apr: 3, april: 3, mei: 4, jun: 5, juni: 5, jul: 6, juli: 6,
      agu: 7, ags: 7, agt: 7, agustus: 7, sep: 8, september: 8,
      okt: 9, oktober: 9, nov: 10, november: 10, des: 11, desember: 11
    };
    var indoMonthMatch = working.match(/\b(\d{1,2})\s+(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|ags|agt|september|sep|oktober|okt|november|nov|desember|des)\b(?:\s+(\d{4}))?/i);
    if (indoMonthMatch) {
      var dNum = Number(indoMonthMatch[1]);
      var mIdx = monthMap[indoMonthMatch[2].toLowerCase()];
      var yNum = indoMonthMatch[3] ? Number(indoMonthMatch[3]) : base.getFullYear();
      if (mIdx !== undefined && dNum >= 1 && dNum <= 31) {
        working = working.replace(indoMonthMatch[0], ' ');
        return { date: toLocalISODate(new Date(yNum, mIdx, dNum)), cleaned: working };
      }
    }

    var daysAgoMatch = working.match(/\b(\d+)\s+hari\s+(?:yang\s+)?lalu\b/i);
    if (daysAgoMatch) {
      working = working.replace(daysAgoMatch[0], ' ');
      return { date: toLocalISODate(shiftDays(base, -Number(daysAgoMatch[1]))), cleaned: working };
    }

    var twoDaysMatch = working.match(/\b(?:kemarin\s+lusa|lusa\s+kemarin)\b/i);
    if (twoDaysMatch) {
      working = working.replace(twoDaysMatch[0], ' ');
      return { date: toLocalISODate(shiftDays(base, -2)), cleaned: working };
    }

    var weekdayMap = { minggu: 0, ahad: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, "jum'at": 5, sabtu: 6 };
    var weekdayMatch = working.match(/\b(minggu|ahad|senin|selasa|rabu|kamis|jum'at|jumat|sabtu)(?:\s+(?:kemarin|kmrn|lalu|minggu\s+lalu))?\b/i);
    if (weekdayMatch) {
      var targetDay = weekdayMap[weekdayMatch[1].toLowerCase()];
      var diff = (base.getDay() - targetDay + 7) % 7;
      if (diff === 0) diff = 7;
      working = working.replace(weekdayMatch[0], ' ');
      return { date: toLocalISODate(shiftDays(base, -diff)), cleaned: working };
    }

    var yesterdayMatch = working.match(/\b(?:kemarin|kmrn)\b/i);
    if (yesterdayMatch) {
      working = working.replace(yesterdayMatch[0], ' ');
      return { date: toLocalISODate(shiftDays(base, -1)), cleaned: working };
    }

    var todayMatch = working.match(/\b(?:hari\s+ini|tadi\s+(?:pagi|siang|sore|malam)|tadi|barusan|sekarang)\b/i);
    if (todayMatch) working = working.replace(todayMatch[0], ' ');

    return { date: toLocalISODate(base), cleaned: working };
  }

  function extractAmountFromText(text) {
    var m1 = text.match(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)\b/i);
    if (m1) {
      var mult = /^(jt|juta)$/i.test(m1[2]) ? 1000000 : 1000;
      var amt1 = normalizeIndoNumber(m1[1], true) * mult;
      if (amt1 > 0 && isFinite(amt1)) return { amount: amt1, cleaned: text.replace(m1[0], ' ') };
    }
    var m2 = text.match(/\b(?:rp\.?|idr)\s*(\d+(?:[.,]\d{3})*(?:[.,]\d{1,4})?|\d+(?:[.,]\d+)?)/i);
    if (m2) {
      var amt2 = normalizeIndoNumber(m2[1], false);
      if (amt2 > 0 && isFinite(amt2)) return { amount: amt2, cleaned: text.replace(m2[0], ' ') };
    }
    var m3 = text.match(/\b(\d{1,3}(?:\.\d{3})+(?:,\d{1,4})?|\d{4,}(?:[.,]\d{1,4})?)\b/);
    if (m3) {
      var amt3 = normalizeIndoNumber(m3[1], false);
      if (amt3 > 0 && isFinite(amt3)) return { amount: amt3, cleaned: text.replace(m3[0], ' ') };
    }
    var m4 = text.match(/\b(\d+(?:[.,]\d+)?)\b/);
    if (m4) {
      var amt4 = normalizeIndoNumber(m4[1], false);
      if (amt4 > 0 && isFinite(amt4)) return { amount: amt4, cleaned: text.replace(m4[0], ' ') };
    }
    return { amount: null, cleaned: text };
  }

  function extractAccountFromText(text, userAccounts) {
    var lower = text.toLowerCase();
    var configured = Array.isArray(userAccounts) && userAccounts.length ? userAccounts : ['Tunai'];
    var sortedUser = configured.slice().sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < sortedUser.length; i++) {
      var acc = sortedUser[i];
      var escaped = acc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var hit = text.match(new RegExp('(?:\\b(?:lewat|pakai|via|dari|ke|masuk|di)\\s+)?\\b' + escaped + '\\b', 'i'));
      if (hit) return { account: acc, cleaned: text.replace(hit[0], ' ') };
    }
    for (var j = 0; j < ACCOUNT_ALIASES.length; j++) {
      var alias = ACCOUNT_ALIASES[j];
      for (var k = 0; k < alias.keys.length; k++) {
        var key = alias.keys[k];
        var escKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (new RegExp('(?:\\b(?:lewat|pakai|via|dari|ke|masuk|di)\\s+)?\\b' + escKey + '\\b', 'i').test(lower)) {
          var matchedName = alias.name;
          for (var u = 0; u < sortedUser.length; u++) {
            if (sortedUser[u].toLowerCase().indexOf(key) !== -1 || sortedUser[u].toLowerCase() === alias.name.toLowerCase()) {
              matchedName = sortedUser[u];
              break;
            }
          }
          return {
            account: matchedName,
            cleaned: text.replace(new RegExp('(?:\\b(?:lewat|pakai|via|dari|ke|masuk|di)\\s+)?\\b' + escKey + '\\b', 'i'), ' ')
          };
        }
      }
    }
    return { account: configured[0] || 'Tunai', cleaned: text };
  }

  function detectTypeFromText(rawText) {
    var lower = rawText.toLowerCase();
    var hasExpenseCue = /\b(beli|bayar|makan|minum|jajan|ongkir|subscribe|langganan|topup|keluar|cicilan|belanja|parkir|bensin)\b/i.test(lower);
    var hasIncomeCue = /\b(gaji|pemasukan|terima|dapat|dpt|bonus|thr|refund|cashback|dividen|komisi|omzet|uang\s*saku|kiriman|honor|freelance|transfer\s+masuk)\b/i.test(lower)
      || /\bmasuk\s+(?:ke\s+)?(?:rekening|bank|bca|mybca|m-bca|jago|mandiri|livin|gopay|ovo|dana|tunai|dompet)\b/i.test(lower);
    if (hasIncomeCue && !hasExpenseCue) return 'income';
    if (/\b(gaji|bonus|thr|pemasukan|refund|cashback|dividen)\b/i.test(lower)) return 'income';
    return 'expense';
  }

  function detectCategoryFromText(text, type) {
    var lower = text.toLowerCase();
    var table = type === 'income' ? INCOME_KEYWORD_MAP : EXPENSE_KEYWORD_MAP;
    for (var i = 0; i < table.length; i++) {
      for (var j = 0; j < table[i].words.length; j++) {
        if (lower.indexOf(table[i].words[j]) !== -1) return table[i].category;
      }
    }
    return 'Lainnya';
  }

  function parseSmartLine(line, refDate, userAccounts) {
    var original = String(line || '').trim();
    if (!original) return null;
    var type = detectTypeFromText(original);
    var dateRes = extractDateFromText(original, refDate);
    var amountRes = extractAmountFromText(dateRes.cleaned);
    if (!amountRes.amount || amountRes.amount <= 0) {
      return { ok: false, raw: original, error: 'Nominal tidak ditemukan. Contoh: "makan ayam geprek 15k bank jago".' };
    }
    var accountRes = extractAccountFromText(amountRes.cleaned, userAccounts);
    var category = detectCategoryFromText(original, type);
    var note = accountRes.cleaned.replace(/\b(lewat|pakai|via|dari|masuk)\s*$/i, '').replace(/\s+/g, ' ').trim() || category;
    return { ok: true, raw: original, type: type, amount: amountRes.amount, category: category, account: accountRes.account, date: dateRes.date, note: note };
  }

  function parseSmartTransactions(multilineText, refDate, userAccounts) {
    var lines = String(multilineText || '').split(/\r?\n|;/).map(function (s) { return s.trim(); }).filter(Boolean);
    var truncated = lines.length > 10;
    var results = lines.slice(0, 10).map(function (l) { return parseSmartLine(l, refDate, userAccounts); }).filter(Boolean);
    return { results: results, truncated: truncated, totalLines: lines.length };
  }

  // =========================================================
  // RECEIPT OCR PARSER (Tesseract.js on demand)
  // =========================================================
  var tesseractPromise = null;

  function loadTesseract() {
    if (window.Tesseract && typeof window.Tesseract.recognize === 'function') return Promise.resolve(window.Tesseract);
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      script.async = true;
      script.crossOrigin = 'anonymous';
      var timer = setTimeout(function () { tesseractPromise = null; reject(new Error('Waktu muat Tesseract.js habis.')); }, 15000);
      script.onload = function () {
        clearTimeout(timer);
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('Tesseract.js tidak tersedia setelah dimuat.'));
      };
      script.onerror = function () {
        clearTimeout(timer);
        tesseractPromise = null;
        reject(new Error('Gagal memuat Tesseract.js dari CDN (periksa koneksi internet).'));
      };
      document.head.appendChild(script);
    });
    return tesseractPromise;
  }

  function parseReceiptDate(text) {
    var s = String(text || '');
    // Handle split line date like "14/02/ \n 2022"
    var normalized = s.replace(/(\d{1,2}[\/\.\-])(\d{1,2})[\/\.\-]\s*\r?\n\s*(\d{2,4})/g, '$1$2/$3');
    // Match YYYY-MM-DD
    var mIso = normalized.match(/\b(20\d{2})[\-\/\.](\d{1,2})[\-\/\.](\d{1,2})\b/);
    if (mIso) {
      var y1 = Number(mIso[1]), mo1 = Number(mIso[2]), d1 = Number(mIso[3]);
      if (mo1 >= 1 && mo1 <= 12 && d1 >= 1 && d1 <= 31) {
        return y1 + '-' + String(mo1).padStart(2, '0') + '-' + String(d1).padStart(2, '0');
      }
    }
    // Match DD/MM/YYYY or DD.MM.YY or DD-MM-YYYY
    var mId = normalized.match(/\b(\d{1,2})[\/\.\-](\d{1,2})[\/\.\-](20\d{2}|\d{2})\b/);
    if (mId) {
      var d2 = Number(mId[1]), mo2 = Number(mId[2]), yRaw = mId[3];
      var y2 = yRaw.length === 2 ? (2000 + Number(yRaw)) : Number(yRaw);
      if (mo2 >= 1 && mo2 <= 12 && d2 >= 1 && d2 <= 31 && y2 >= 2000 && y2 <= 2100) {
        return y2 + '-' + String(mo2).padStart(2, '0') + '-' + String(d2).padStart(2, '0');
      }
    }
    return null;
  }

  function detectReceiptAccount(text, userAccounts) {
    var configured = Array.isArray(userAccounts) && userAccounts.length ? userAccounts : ['Tunai'];
    function findAccount(keyword, fallbackName) {
      var kl = keyword.toLowerCase();
      for (var i = 0; i < configured.length; i++) {
        if (configured[i].toLowerCase().indexOf(kl) !== -1) return configured[i];
      }
      return fallbackName || configured[0];
    }
    var upper = String(text || '').toUpperCase();
    // Prioritize payment method lines on Indonesian receipts (incl. OCR typos like "TNA")
    if (/\b(TUNAI|CASH|TNA|TUNA1|UANG\s*TUNAI)\b/.test(upper)) return findAccount('tunai', 'Tunai');
    if (/\b(GOPAY|GO-PAY)\b/.test(upper)) return findAccount('gopay', 'GoPay');
    if (/\b(SHOPEEPAY|SPAY)\b/.test(upper)) return findAccount('shopee', 'ShopeePay');
    if (/\b(OVO)\b/.test(upper)) return findAccount('ovo', 'OVO');
    if (/\b(DANA)\b/.test(upper)) return findAccount('dana', 'DANA');
    if (/\b(SEABANK)\b/.test(upper)) return findAccount('seabank', 'SeaBank');
    if (/\b(JAGO|BANK\s*JAGO)\b/.test(upper)) return findAccount('jago', 'Bank Jago');
    if (/\b(BCA|M-BCA|FLAZZ|DEBIT\s*BCA)\b/.test(upper)) return findAccount('bca', 'm-BCA');
    return extractAccountFromText(String(text || '').toLowerCase(), configured).account;
  }

  function parseReceiptOCRText(ocrText, userAccounts) {
    var lines = String(ocrText || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var defaultAcc = (userAccounts && userAccounts[0]) || 'Tunai';
    if (!lines.length) {
      return { amount: null, note: '', category: 'Lainnya', account: defaultAcc, date: null };
    }
    var fullText = lines.join('\n');
    var fullLower = lines.join(' ').toLowerCase();

    // 1. Total amount
    var totalAmount = null;
    var finalTotalRegex = /\b(grand\s*total|total\s*bayar|total\s*belanja|total\s*harga|total|jumlah\s*bayar|tagihan|rp\.?\s*bayar)\b/i;
    var subtotalRegex = /\b(harga\s*jual|subtotal)\b/i;
    var voucherRegex = /\b(voucher|diskon|discount|potongan)\b/i;
    var skipLineRegex = /\b(kembalian|kembali|change|hemat|poin|point|npwp|telp|call|sms|qty|referensi|kode\s*pembayaran|no\.?\s*tagihan|cancel)\b|\d{4,}\/[a-z]+\/\d+/i;
    var moneyTokenRegex = /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d{4,}(?:[.,]\d{1,2})?)/gi;

    for (var i = lines.length - 1; i >= 0; i--) {
      if (skipLineRegex.test(lines[i])) continue;
      if (finalTotalRegex.test(lines[i])) {
        var matches = lines[i].match(moneyTokenRegex);
        if (matches && matches.length) {
          var cand = normalizeIndoNumber(matches[matches.length - 1].replace(/rp\.?\s*/i, ''), false);
          if (cand >= 100 && cand < 1000000000) { totalAmount = cand; break; }
        }
      }
    }
    if (!totalAmount) {
      var hargaJual = null;
      for (var s = lines.length - 1; s >= 0; s--) {
        if (skipLineRegex.test(lines[s])) continue;
        if (subtotalRegex.test(lines[s])) {
          var sm = lines[s].match(moneyTokenRegex);
          if (sm && sm.length) {
            var sc = normalizeIndoNumber(sm[sm.length - 1].replace(/rp\.?\s*/i, ''), false);
            if (sc >= 100 && sc < 1000000000) { hargaJual = sc; break; }
          }
        }
      }
      if (hargaJual) {
        var voucherSum = 0;
        lines.forEach(function (l) {
          if (!voucherRegex.test(l)) return;
          var vm = l.match(/\((\d{1,3}(?:[.,]\d{3})+|\d{3,})\)/);
          if (vm && vm[1]) {
            var vv = normalizeIndoNumber(vm[1], false);
            if (vv > 0 && vv < hargaJual) voucherSum += vv;
          }
        });
        totalAmount = Math.max(0, hargaJual - voucherSum);
      }
    }
    if (!totalAmount) {
      var best = 0;
      lines.forEach(function (l) {
        if (skipLineRegex.test(l) || /^\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}/.test(l)) return;
        var m = l.match(moneyTokenRegex);
        if (!m) return;
        m.forEach(function (tok) {
          var val = normalizeIndoNumber(tok.replace(/rp\.?\s*/i, ''), false);
          if (val >= 500 && val < 100000000 && val > best) best = val;
        });
      });
      if (best > 0) totalAmount = best;
    }

    // 2. Store detection (Indomaret / Alfamart / Alfamidi)
    var storeLabel = '';
    if (/indomar[ea]t|indomaset|indomarco/i.test(fullLower)) storeLabel = 'Indomaret';
    else if (/alfamidi/i.test(fullLower)) storeLabel = 'Alfamidi';
    else if (/alfamart|sumber\s*alfaria/i.test(fullLower)) storeLabel = 'Alfamart';

    // 3. Payment slip Merchant/Biller & PMBYRN item extraction
    var biller = '';
    var billerMatch = fullText.match(/merchant\s*\/?\s*biller\s*[:\-]?\s*([^\r\n|]+)/i);
    if (billerMatch && billerMatch[1]) {
      biller = billerMatch[1].replace(/[|_]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var pmbyrn = '';
    if (!biller) {
      var pmMatch = fullText.match(/\b(?:pmbyrn|pembayaran)\s+([a-z0-9][a-z0-9\s.&\-]{2,40})/i);
      if (pmMatch && pmMatch[1]) {
        pmbyrn = pmMatch[1].replace(/\s+\d+[\d.,\s]*.*$/, '').replace(/\s+/g, ' ').trim();
      }
    }

    var primarySubject = biller || pmbyrn || '';
    var note = '';
    if (primarySubject) {
      note = storeLabel ? (primarySubject + ' (' + storeLabel + ')') : primarySubject;
      note = note.slice(0, 80);
    } else if (storeLabel) {
      note = storeLabel;
    } else {
      var headerSkipRegex = /^(~|\+|jl\.?|jalan|telp|npwp|pvp|kasir|tgl|tanggal|no\.?|struk|pt\.?|gedung|menara|boulevard|pantai\s*indah|ancol|barat|jakarta|bandung|surabaya|blitar|malang|sleman|sukoharjo|ngaglik|slip\s*pembayaran|kode\s*pembayaran|layanan|call|sms|non\s*ppn|http)/i;
      for (var j = 0; j < Math.min(8, lines.length); j++) {
        var c = lines[j];
        if (c.length < 3 || /^[\d\s\/\-:.,|]+$/.test(c) || headerSkipRegex.test(c)) continue;
        note = c.replace(/\s+/g, ' ').slice(0, 60);
        break;
      }
    }

    // 4. Category: prioritize biller/item before store name (so Google Play at Indomaret -> Langganan)
    var category = 'Lainnya';
    if (primarySubject) {
      category = detectCategoryFromText(primarySubject.toLowerCase(), 'expense');
    }
    if (category === 'Lainnya') {
      category = detectCategoryFromText((storeLabel + ' ' + fullLower).trim(), 'expense');
    }

    // 5. Account & Date
    var account = detectReceiptAccount(fullText, userAccounts);
    var date = parseReceiptDate(fullText);

    return {
      amount: totalAmount,
      note: note || 'Struk belanja',
      category: category,
      account: account,
      date: date
    };
  }

  // =========================================================
  // GEMINI VISION AI RECEIPT CORRECTION (BYOK / Optional)
  // =========================================================
  function compressImageForAI(dataUrl, maxDim, quality) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var w = img.width || 1, h = img.height || 1;
        var scale = Math.min(1, (maxDim || 1280) / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);
        var out = canvas.toDataURL('image/jpeg', quality || 0.82);
        var parts = out.split(',');
        resolve({ mimeType: 'image/jpeg', base64: parts[1] || '' });
      };
      img.onerror = function () { reject(new Error('Gagal memproses gambar struk.')); };
      img.src = dataUrl;
    });
  }

  function analyzeReceiptWithGeminiAI(dataUrl, userAccounts, expenseCategories, apiKey, modelName) {
    var model = (modelName || 'gemini-3.5-flash-lite').trim();
    var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
    return compressImageForAI(dataUrl, 1280, 0.82).then(function (imgData) {
      var accList = (Array.isArray(userAccounts) && userAccounts.length ? userAccounts : ['Tunai']).join(', ');
      var catList = (Array.isArray(expenseCategories) && expenseCategories.length ? expenseCategories : EXPENSE_CATEGORIES).join(', ');
      var prompt = 'Baca foto struk belanja/pembayaran Indonesia ini secara teliti.\n'
        + 'Balas HANYA dalam JSON valid (tanpa markdown) dengan format:\n'
        + '{"amount": number|null, "date": "YYYY-MM-DD"|null, "account": string, "category": string, "note": string, "warning": string}\n\n'
        + 'Aturan:\n'
        + '- amount: total akhir yang harus dibayar (angka bulat/desimal tanpa titik pemisah ribuan). Abaikaan item CANCEL, kurangi semua VOUCHER/DISKON. Jika bagian bawah terpotong sehingga baris TOTAL tidak terlihat, hitung HARGA JUAL dikurangi voucher yang terlihat dan jelaskan di warning.\n'
        + '- date: tanggal transaksi dari struk dalam format YYYY-MM-DD (atau null jika tidak terlihat).\n'
        + '- account: pilih paling cocok dari daftar akun pengguna: [' + accList + ']. Jika tertulis TUNAI/CASH pilih Tunai.\n'
        + '- category: pilih paling cocok dari daftar kategori: [' + catList + ']. Untuk slip pembayaran Google Play/App Store/Netflix/Spotify pilih Langganan (bukan Belanja Harian meski dibayar di Indomaret/Alfamart). Untuk belanja kebutuhan minimarket pilih Belanja Harian.\n'
        + '- note: nama merchant/biller singkat dan rapi (contoh: "Google Play Indonesia (Indomaret)" atau "Indomaret Besi Jangkang"). Jangan pakai alamat kantor pusat seperti Boulevard Pantai Indah Kapuk atau Ancol.\n'
        + '- warning: kosong "" jika struk jelas & lengkap, atau catatan singkat jika ada voucher/cancel/foto terpotong.';

      var body = {
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: imgData.mimeType, data: imgData.base64 } }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json'
        }
      };

      var controller = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = setTimeout(function () { if (controller) controller.abort(); }, 25000);
      return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller ? controller.signal : undefined
      }).then(function (resp) {
        clearTimeout(timer);
        if (!resp.ok) {
          return resp.text().then(function (txt) {
            var msg = 'HTTP ' + resp.status;
            try { var ej = JSON.parse(txt); if (ej && ej.error && ej.error.message) msg = ej.error.message; } catch (_) {}
            throw new Error(msg);
          });
        }
        return resp.json();
      }).then(function (json) {
        var raw = '';
        if (json && json.candidates && json.candidates[0] && json.candidates[0].content && json.candidates[0].content.parts) {
          raw = json.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
        }
        if (!raw) throw new Error('Respons AI kosong.');
        var cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        var parsed = JSON.parse(cleaned);
        return {
          amount: parsed.amount !== null && parsed.amount !== undefined && !isNaN(Number(parsed.amount)) ? Number(parsed.amount) : null,
          date: (typeof parsed.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) ? parsed.date : null,
          account: typeof parsed.account === 'string' ? parsed.account : '',
          category: typeof parsed.category === 'string' ? parsed.category : '',
          note: typeof parsed.note === 'string' ? parsed.note.trim() : '',
          warning: typeof parsed.warning === 'string' ? parsed.warning.trim() : ''
        };
      });
    });
  }

  window.DompetKuParser = {
    parseSmartLine: parseSmartLine,
    parseSmartTransactions: parseSmartTransactions,
    normalizeIndoNumber: normalizeIndoNumber,
    parseReceiptOCRText: parseReceiptOCRText
  };

  // =========================================================
  // STORAGE & STATE
  // =========================================================
  var state = {
    profile: null,
    transactions: [],
    goals: [],
    streak: { count: 0, lastLogDate: '', noSpendDates: [] },
    categoryBudgets: {},
    ui: {
      activeTab: 'beranda',
      activeMonth: getMonthKey(toLocalISODate(new Date())),
      heroScope: 'month',
      hideAmounts: false,
      sharedMode: false,
      theme: 'light',
      expBreakdown: 'category',
      filters: {
        search: '',
        periodMode: 'all', // 'all' | 'month' | 'range'
        periodMonth: getMonthKey(toLocalISODate(new Date())),
        periodStart: '',
        periodEnd: '',
        categories: [], // empty = all
        accounts: [],   // empty = all
        type: 'all'     // 'all' | 'expense' | 'income' | 'transfer'
      }
    },
    lastAddedIds: [],
    storageError: '',
    pinUnlocked: false
  };

  function ensureProfileDefaults() {
    if (!state.profile) return;
    if (!Array.isArray(state.profile.accounts) || !state.profile.accounts.length) {
      state.profile.accounts = ['m-BCA', 'Bank Jago', 'GoPay', 'Tunai'];
    }
    if (!state.profile.accountTypes || typeof state.profile.accountTypes !== 'object') {
      state.profile.accountTypes = {};
    }
    if (!Array.isArray(state.profile.customCategories)) state.profile.customCategories = [];
    if (!Array.isArray(state.profile.sharedMembers)) state.profile.sharedMembers = [];
    if (!state.profile.cycleStartDay) state.profile.cycleStartDay = 1;
    if (typeof state.profile.email !== 'string') state.profile.email = '';
    if (typeof state.profile.phone !== 'string') state.profile.phone = '';
    if (typeof state.profile.gender !== 'string') state.profile.gender = '';
    if (typeof state.profile.dob !== 'string') state.profile.dob = '';
  }

  // Diisi oleh init(), supaya lapisan data tidak memanggil lapisan render.
  var onStorageError = function () {};

  function isObject(v) { return Boolean(v) && typeof v === 'object' && !Array.isArray(v); }

  // Hanya data yang bentuknya cocok dengan DompetKu yang dipindahkan,
  // karena kunci lama bisa saja milik aplikasi lain di domain yang sama.
  var LEGACY_CHECKS = {
    profile: function (v) {
      return isObject(v) && Array.isArray(v.accounts)
        && (localStorage.getItem(STORAGE_KEYS.ui) !== null || ('monthlyBudget' in v && 'cycleStartDay' in v));
    },
    transactions: function (v) {
      return Array.isArray(v) && v.every(function (t) {
        return isObject(t) && 'amount' in t && ['expense', 'income', 'transfer'].indexOf(t.type) !== -1;
      });
    },
    goals: function (v) {
      return Array.isArray(v) && v.every(function (g) { return isObject(g) && 'title' in g; });
    },
    streak: function (v) { return isObject(v) && ('count' in v || 'noSpendDates' in v); },
    categoryBudgets: function (v) {
      return isObject(v) && Object.keys(v).every(function (k) { return typeof v[k] === 'number' || v[k] === null; });
    }
  };

  function migrateLegacyStorage() {
    var moved = [];
    function readLegacy(name) {
      try {
        var raw = localStorage.getItem(LEGACY_KEYS[name]);
        return raw !== null && LEGACY_CHECKS[name](JSON.parse(raw)) ? raw : null;
      } catch (e) { return null; }
    }
    try {
      if (localStorage.getItem(STORAGE_KEYS.profile) !== null || readLegacy('profile') === null) return;
      // Profil ditulis terakhir: kehadirannya menandai migrasi sudah lengkap.
      ['transactions', 'goals', 'streak', 'categoryBudgets', 'profile'].forEach(function (name) {
        var raw = readLegacy(name);
        if (raw === null) return;
        localStorage.setItem(STORAGE_KEYS[name], raw);
        moved.push(name);
      });
    } catch (e) {
      // Gagal (mis. penyimpanan penuh): batalkan dan tetap pakai kunci lama.
      moved.forEach(function (name) { localStorage.removeItem(STORAGE_KEYS[name]); });
      Object.keys(LEGACY_KEYS).forEach(function (name) { STORAGE_KEYS[name] = LEGACY_KEYS[name]; });
      return;
    }
    moved.forEach(function (name) { localStorage.removeItem(LEGACY_KEYS[name]); });
  }

  function readStorageJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      state.storageError = 'Gagal membaca data dari browser (' + e.message + ').';
      return fallback;
    }
  }

  function writeStorageJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      state.storageError = '';
      return true;
    } catch (e) {
      state.storageError = 'Penyimpanan browser penuh atau diblokir. Gunakan fitur Ekspor Data.';
      onStorageError();
      return false;
    }
  }

  function loadState() {
    migrateLegacyStorage();
    state.profile = readStorageJSON(STORAGE_KEYS.profile, null);
    ensureProfileDefaults();
    var txs = readStorageJSON(STORAGE_KEYS.transactions, []);
    state.transactions = Array.isArray(txs) ? txs : [];
    var goals = readStorageJSON(STORAGE_KEYS.goals, []);
    state.goals = Array.isArray(goals) ? goals : [];
    var streak = readStorageJSON(STORAGE_KEYS.streak, { count: 0, lastLogDate: '', noSpendDates: [] });
    state.streak = streak && typeof streak === 'object' ? {
      count: Number(streak.count) || 0,
      lastLogDate: streak.lastLogDate || '',
      noSpendDates: Array.isArray(streak.noSpendDates) ? streak.noSpendDates : []
    } : { count: 0, lastLogDate: '', noSpendDates: [] };
    var cb = readStorageJSON(STORAGE_KEYS.categoryBudgets, {});
    state.categoryBudgets = cb && typeof cb === 'object' ? cb : {};
    var savedUi = readStorageJSON(STORAGE_KEYS.ui, null);
    if (savedUi && typeof savedUi === 'object') {
      state.ui.hideAmounts = Boolean(savedUi.hideAmounts);
      state.ui.sharedMode = Boolean(savedUi.sharedMode);
      if (savedUi.theme === 'dark' || savedUi.theme === 'light') state.ui.theme = savedUi.theme;
      state.ui.geminiApiKey = typeof savedUi.geminiApiKey === 'string' ? savedUi.geminiApiKey.trim() : '';
      state.ui.aiReceiptEnabled = savedUi.aiReceiptEnabled !== false;
      state.ui.aiModel = typeof savedUi.aiModel === 'string' && savedUi.aiModel ? savedUi.aiModel : 'gemini-3.5-flash-lite';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      state.ui.theme = 'dark';
    }
    applyTheme();
    recomputeStreak();
  }

  function applyTheme() {
    var isDark = state.ui.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', '#111111');
    var btn = $('btn-toggle-theme');
    if (btn) {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
      $('theme-icon-moon').toggleAttribute('hidden', isDark);
      $('theme-icon-sun').toggleAttribute('hidden', !isDark);
    }
  }

  function saveAll() {
    writeStorageJSON(STORAGE_KEYS.profile, state.profile);
    writeStorageJSON(STORAGE_KEYS.transactions, state.transactions);
    writeStorageJSON(STORAGE_KEYS.goals, state.goals);
    writeStorageJSON(STORAGE_KEYS.streak, state.streak);
    writeStorageJSON(STORAGE_KEYS.categoryBudgets, state.categoryBudgets);
    writeStorageJSON(STORAGE_KEYS.ui, {
      hideAmounts: state.ui.hideAmounts,
      sharedMode: state.ui.sharedMode,
      theme: state.ui.theme,
      geminiApiKey: state.ui.geminiApiKey || '',
      aiReceiptEnabled: state.ui.aiReceiptEnabled !== false,
      aiModel: state.ui.aiModel || 'gemini-3.5-flash-lite'
    });
  }

  function recomputeStreak() {
    var activeDates = {};
    state.transactions.forEach(function (tx) { if (tx && tx.date) activeDates[tx.date] = true; });
    (state.streak.noSpendDates || []).forEach(function (d) { if (d) activeDates[d] = true; });
    var today = new Date();
    var cursor = activeDates[toLocalISODate(today)] ? today : (activeDates[toLocalISODate(shiftDays(today, -1))] ? shiftDays(today, -1) : null);
    var count = 0;
    while (cursor && activeDates[toLocalISODate(cursor)]) {
      count += 1;
      cursor = shiftDays(cursor, -1);
    }
    var allSorted = Object.keys(activeDates).sort();
    state.streak.count = count;
    state.streak.lastLogDate = allSorted.length ? allSorted[allSorted.length - 1] : '';
  }

  function getAllExpenseCategories() {
    var custom = (state.profile && Array.isArray(state.profile.customCategories)) ? state.profile.customCategories : [];
    return EXPENSE_CATEGORIES.concat(custom).filter(function (v, i, a) { return a.indexOf(v) === i; });
  }

  function getAccountList() {
    var list = (state.profile && Array.isArray(state.profile.accounts) && state.profile.accounts.length)
      ? state.profile.accounts.slice()
      : ['m-BCA', 'Bank Jago', 'GoPay', 'Tunai'];
    state.transactions.forEach(function (t) {
      if (t.account && list.indexOf(t.account) === -1) list.push(t.account);
      if (t.toAccount && list.indexOf(t.toAccount) === -1) list.push(t.toAccount);
    });
    return list;
  }

  // =========================================================
  // CATEGORY SVG ICONS
  // =========================================================
  function getCategoryIconSVG(category, type) {
    if (type === 'transfer') {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 10l-4 4 4 4M3 14h14M17 6l4 4-4 4M21 10H7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
    var c = String(category || '').toLowerCase();
    if (c.indexOf('restoran') !== -1 || c.indexOf('makan') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 11h16a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" stroke="currentColor" stroke-width="2"/><path d="M8 7V4M12 7V4M16 7V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (c.indexOf('kopi') !== -1 || c.indexOf('minum') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8z" stroke="currentColor" stroke-width="2"/><path d="M16 10h2a2 2 0 0 1 0 4h-2" stroke="currentColor" stroke-width="2"/></svg>';
    }
    if (c.indexOf('transport') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="6" width="16" height="11" rx="3" stroke="currentColor" stroke-width="2"/><circle cx="8" cy="17" r="2" fill="currentColor"/><circle cx="16" cy="17" r="2" fill="currentColor"/></svg>';
    }
    if (c.indexOf('langganan') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="2"/><path d="M10 9l5 3-5 3V9z" fill="currentColor"/></svg>';
    }
    if (c.indexOf('belanja') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 7a3 3 0 0 1 6 0" stroke="currentColor" stroke-width="2"/></svg>';
    }
    if (c.indexOf('tagihan') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (c.indexOf('gaji') !== -1 || c.indexOf('bonus') !== -1 || c.indexOf('investasi') !== -1 || c.indexOf('bisnis') !== -1) {
      return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" stroke-width="2"/></svg>';
    }
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }

  function $(id) { return document.getElementById(id); }

  function showToast(msg, isError) {
    var toast = $('global-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.toggle('is-error', Boolean(isError));
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.hidden = true; }, 3500);
  }

  function getScopedTransactions() {
    if (!state.ui.sharedMode) return state.transactions.slice();
    return state.transactions.filter(function (tx) { return Boolean(tx.shared); });
  }

  function sortTransactionsDesc(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function sumByType(list, type) {
    return list.reduce(function (acc, tx) {
      return tx.type === type ? acc + Number(tx.amount || 0) : acc;
    }, 0);
  }

  function isTodayLoggedOrNoSpend() {
    var todayISO = toLocalISODate(new Date());
    var hasTxToday = state.transactions.some(function (tx) { return tx.date === todayISO; });
    var hasNoSpendToday = (state.streak.noSpendDates || []).indexOf(todayISO) !== -1;
    return { logged: hasTxToday, noSpend: hasNoSpendToday, any: hasTxToday || hasNoSpendToday };
  }

  // =========================================================
  // CSV & JSON IMPORT / EXPORT
  // =========================================================
  function parseCSVText(csvText) {
    var lines = String(csvText || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return { error: 'File CSV kosong atau tidak memiliki baris data.' };
    function splitRow(line) {
      var cols = [], cur = '', inQ = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') inQ = !inQ;
        else if ((ch === ',' || ch === ';') && !inQ) { cols.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      cols.push(cur.trim());
      return cols;
    }
    var headers = splitRow(lines[0]).map(function (h) { return h.toLowerCase(); });
    var idxDate = headers.findIndex(function (h) { return /tanggal|date|tgl/.test(h); });
    var idxType = headers.findIndex(function (h) { return /tipe|type|jenis/.test(h); });
    var idxAmount = headers.findIndex(function (h) { return /nominal|amount|jumlah|total/.test(h); });
    var idxCat = headers.findIndex(function (h) { return /kategori|category/.test(h); });
    var idxAcc = headers.findIndex(function (h) { return /akun|account|bank|dompet/.test(h); });
    var idxNote = headers.findIndex(function (h) { return /catatan|note|deskripsi|keterangan/.test(h); });
    if (idxAmount === -1) return { error: 'Kolom nominal/amount tidak ditemukan pada header CSV.' };

    var imported = [], accounts = getAccountList(), todayISO = toLocalISODate(new Date());
    for (var r = 1; r < lines.length; r++) {
      var row = splitRow(lines[r]);
      var cleanedAmt = normalizeIndoNumber((row[idxAmount] || '').replace(/[^\d.,\-]/g, ''), false);
      if (!cleanedAmt || isNaN(cleanedAmt)) continue;
      var type = 'expense';
      if (idxType !== -1) {
        var tv = (row[idxType] || '').toLowerCase();
        if (/masuk|income|kredit|credit/.test(tv)) type = 'income';
        else if (/transfer|pindah/.test(tv)) type = 'transfer';
      }
      var rawDate = idxDate !== -1 ? row[idxDate] : '';
      var dateISO = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(rawDate) ? extractDateFromText(rawDate, new Date()).date : todayISO);
      var noteVal = idxNote !== -1 && row[idxNote] ? row[idxNote] : 'Impor CSV';
      imported.push({
        id: generateId('tx'),
        date: dateISO,
        type: type,
        amount: Math.abs(cleanedAmt),
        category: idxCat !== -1 && row[idxCat] ? row[idxCat] : (type === 'transfer' ? 'Transfer' : detectCategoryFromText(noteVal, type)),
        account: idxAcc !== -1 && row[idxAcc] ? row[idxAcc] : accounts[0],
        note: noteVal,
        shared: state.ui.sharedMode,
        createdAt: Date.now() + r
      });
    }
    return imported.length ? { transactions: imported } : { error: 'Tidak ada baris transaksi valid di CSV.' };
  }

  function normalizeImportedTx(item) {
    var t = item.type === 'income' ? 'income' : (item.type === 'transfer' ? 'transfer' : 'expense');
    return {
      id: item.id || generateId('tx'),
      date: item.date || toLocalISODate(new Date()),
      type: t,
      amount: Math.abs(Number(item.amount)),
      category: item.category || (t === 'transfer' ? 'Transfer' : 'Lainnya'),
      account: item.account || getAccountList()[0],
      toAccount: item.toAccount || '',
      note: item.note || item.category || 'Transaksi impor',
      shared: Boolean(item.shared),
      createdAt: Number(item.createdAt) || Date.now()
    };
  }

  function importDataFromFile(file, onDone) {
    if (!file) return;
    var reader = new FileReader();
    reader.onerror = function () { onDone({ error: 'Gagal membaca file dari perangkat.' }); };
    reader.onload = function () {
      var text = String(reader.result || '');
      if (/\.json$/i.test(file.name)) {
        try {
          var parsed = JSON.parse(text), count = 0;
          if (Array.isArray(parsed)) {
            parsed.forEach(function (it) { if (it && Number(it.amount) > 0) { state.transactions.push(normalizeImportedTx(it)); count++; } });
          } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.transactions)) parsed.transactions.forEach(function (it) { if (it && Number(it.amount) > 0) { state.transactions.push(normalizeImportedTx(it)); count++; } });
            if (Array.isArray(parsed.goals)) parsed.goals.forEach(function (g) { if (g && g.title) state.goals.push(g); });
            if (parsed.categoryBudgets && typeof parsed.categoryBudgets === 'object') Object.assign(state.categoryBudgets, parsed.categoryBudgets);
            if (parsed.profile && typeof parsed.profile === 'object' && !state.profile) { state.profile = parsed.profile; ensureProfileDefaults(); }
          }
          if (count === 0 && !(parsed && parsed.profile)) return onDone({ error: 'File JSON tidak memuat transaksi yang valid.' });
          recomputeStreak(); saveAll();
          return onDone({ count: count });
        } catch (err) {
          return onDone({ error: 'Format JSON tidak valid: ' + err.message });
        }
      }
      if (/\.csv$/i.test(file.name)) {
        var res = parseCSVText(text);
        if (res.error) return onDone({ error: res.error });
        state.transactions = state.transactions.concat(res.transactions);
        recomputeStreak(); saveAll();
        return onDone({ count: res.transactions.length });
      }
      return onDone({ error: 'Gunakan file .json atau .csv untuk impor otomatis.' });
    };
    reader.readAsText(file);
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportJSONBackup() {
    var payload = {
      app: 'DompetKu', version: '1.0.0', exportedAt: new Date().toISOString(),
      profile: state.profile, transactions: state.transactions, goals: state.goals,
      streak: state.streak, categoryBudgets: state.categoryBudgets
    };
    downloadFile('dompetku-backup-' + toLocalISODate(new Date()) + '.json', JSON.stringify(payload, null, 2), 'application/json');
    showToast('Cadangan JSON berhasil diunduh.');
  }

  function exportMonthExpensesCSV(monthKey) {
    var rows = getScopedTransactions().filter(function (tx) { return tx.type === 'expense' && getMonthKey(tx.date) === monthKey; });
    if (!rows.length) { showToast('Belum ada pengeluaran di bulan ini untuk diekspor.', true); return; }
    var csvLines = ['Tanggal,Tipe,Kategori,Akun,Nominal,Catatan'];
    rows.forEach(function (tx) {
      csvLines.push([tx.date, tx.type, tx.category, tx.account, tx.amount, '"' + String(tx.note || '').replace(/"/g, '""') + '"'].join(','));
    });
    downloadFile('dompetku-pengeluaran-' + monthKey + '.csv', csvLines.join('\n'), 'text/csv;charset=utf-8');
    showToast('Laporan CSV ' + formatMonthLabel(monthKey) + ' diunduh.');
  }

  function exportAllTransactionsCSV() {
    if (!state.transactions.length) { showToast('Belum ada transaksi untuk diekspor ke CSV.', true); return; }
    var csvLines = ['Tanggal,Tipe,Kategori,Akun,KeAkun,Nominal,Catatan'];
    sortTransactionsDesc(state.transactions).forEach(function (tx) {
      csvLines.push([tx.date, tx.type, tx.category, tx.account, tx.toAccount || '', tx.amount, '"' + String(tx.note || '').replace(/"/g, '""') + '"'].join(','));
    });
    downloadFile('dompetku-transaksi-' + toLocalISODate(new Date()) + '.csv', csvLines.join('\n'), 'text/csv;charset=utf-8');
    showToast('File CSV seluruh transaksi berhasil diunduh.');
  }

  // =========================================================
  // ONBOARDING
  // =========================================================
  var obSelectedAccounts = ['m-BCA', 'Bank Jago', 'GoPay'];
  var obCustomAccounts = [];
  var obSelectedBudget = 1000000;
  var obCustomBudgetMode = false;

  function renderOnboardingAccounts() {
    var grid = $('ob-accounts-grid');
    if (!grid) return;
    var pool = DEFAULT_ACCOUNTS.concat(obCustomAccounts.map(function (name) {
      return { name: name, badge: name.slice(0, 2).toUpperCase(), color: '#475569' };
    }));
    grid.innerHTML = pool.map(function (acc) {
      var selected = obSelectedAccounts.indexOf(acc.name) !== -1;
      return '<button type="button" class="account-chip ' + (selected ? 'is-selected' : '') + '" data-ob-acc="' + escapeHTML(acc.name) + '" aria-pressed="' + selected + '">'
        + '<span class="acct-badge" style="background:' + acc.color + '" aria-hidden="true">' + escapeHTML(acc.badge) + '</span>'
        + '<span>' + escapeHTML(acc.name) + '</span></button>';
    }).join('');
  }

  function initOnboardingEvents() {
    renderOnboardingAccounts();
    $('ob-accounts-grid').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-ob-acc]');
      if (!btn) return;
      var name = btn.getAttribute('data-ob-acc');
      var idx = obSelectedAccounts.indexOf(name);
      if (idx === -1) obSelectedAccounts.push(name);
      else if (obSelectedAccounts.length > 1) obSelectedAccounts.splice(idx, 1);
      renderOnboardingAccounts();
    });
    $('btn-toggle-custom-account').addEventListener('click', function () {
      $('custom-account-box').hidden = !$('custom-account-box').hidden;
      if (!$('custom-account-box').hidden) $('ob-custom-account-input').focus();
    });
    $('btn-add-custom-account').addEventListener('click', function () {
      var val = $('ob-custom-account-input').value.trim();
      if (!val) return;
      if (obSelectedAccounts.indexOf(val) === -1) { obCustomAccounts.push(val); obSelectedAccounts.push(val); }
      $('ob-custom-account-input').value = '';
      $('custom-account-box').hidden = true;
      renderOnboardingAccounts();
    });
    $('ob-budget-chips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-budget]');
      if (!btn) return;
      var val = btn.getAttribute('data-budget');
      Array.prototype.forEach.call($('ob-budget-chips').querySelectorAll('.choice-chip'), function (chip) {
        chip.classList.toggle('is-selected', chip === btn);
        chip.setAttribute('aria-pressed', chip === btn ? 'true' : 'false');
      });
      if (val === 'custom') { obCustomBudgetMode = true; $('ob-custom-budget-wrap').hidden = false; $('ob-custom-budget').focus(); }
      else { obCustomBudgetMode = false; obSelectedBudget = Number(val) || 0; $('ob-custom-budget-wrap').hidden = true; }
    });
    $('onboarding-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var errEl = $('ob-step1-error');
      errEl.hidden = true;
      var budgetVal = obCustomBudgetMode ? Number($('ob-custom-budget').value) : obSelectedBudget;
      if (obCustomBudgetMode && (isNaN(budgetVal) || budgetVal < 0)) {
        errEl.textContent = 'Masukkan nominal budget bulanan yang valid.'; errEl.hidden = false; return;
      }
      var incomeRaw = $('ob-income').value.trim();
      var monthlyIncome = incomeRaw ? Number(incomeRaw) : 0;
      if (incomeRaw && (isNaN(monthlyIncome) || monthlyIncome < 0)) {
        errEl.textContent = 'Masukkan nominal pemasukan yang valid.'; errEl.hidden = false; return;
      }
      state.profile = {
        name: $('ob-name').value.trim() || 'Kamu',
        currency: $('ob-currency').value || 'IDR',
        monthlyIncome: monthlyIncome,
        monthlyBudget: budgetVal || 0,
        accounts: obSelectedAccounts.slice(),
        accountTypes: {},
        customCategories: [],
        sharedMembers: [],
        cycleStartDay: 1,
        email: '', phone: '', gender: '', dob: '', pinHash: ''
      };
      saveAll();
      $('onboarding-step-1').hidden = true;
      $('onboarding-step-2').hidden = false;
    });
    $('btn-ob-import').addEventListener('click', function () { $('ob-import-file').click(); });
    $('ob-import-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var statusEl = $('ob-import-status');
      statusEl.classList.remove('is-error'); statusEl.textContent = 'Memproses file ' + file.name + '...'; statusEl.hidden = false;
      importDataFromFile(file, function (res) {
        if (res.error) { statusEl.classList.add('is-error'); statusEl.textContent = res.error; return; }
        statusEl.textContent = res.count + ' transaksi berhasil diimpor.';
        setTimeout(enterMainApp, 500);
      });
    });
    $('btn-ob-skip').addEventListener('click', enterMainApp);
  }

  function enterMainApp() {
    $('onboarding-view').hidden = true;
    $('main-shell').hidden = false;
    renderAll();
  }

  // =========================================================
  // RENDERING: HEADER & PRIMARY TABS
  // =========================================================
  function renderStorageError() {
    var b = $('storage-error-banner');
    if (!b) return;
    b.textContent = state.storageError || '';
    b.hidden = !state.storageError;
  }

  function isSubpage(tab) {
    return tab === 'shared' || tab === 'profil' || tab === 'edit-profil';
  }

  function renderAvatars() {
    var p = state.profile || {};
    var initials = (p.name || 'DK').trim().split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase() || 'DK';
    // Hanya data gambar lokal yang dipakai (file cadangan bisa diubah orang).
    var photo = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(p.photo || '') ? p.photo : '';
    ['header-avatar', 'profile-avatar-initials', 'ep-avatar'].forEach(function (id) {
      var el = $(id);
      el.textContent = photo ? '' : initials;
      el.style.backgroundImage = photo ? 'url("' + photo + '")' : '';
    });
    $('btn-remove-photo').hidden = !photo;
  }

  function savePhoto(dataUrl, message) {
    var old = state.profile.photo || '';
    state.profile.photo = dataUrl;
    if (!writeStorageJSON(STORAGE_KEYS.profile, state.profile)) {
      state.profile.photo = old;
      showToast('Foto tidak tersimpan: penyimpanan browser penuh.', true);
      return;
    }
    renderAvatars();
    showToast(message);
  }

  // Potong tengah jadi persegi 256px supaya hemat penyimpanan.
  function handlePhotoFile(file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var side = Math.min(img.width, img.height);
      var c = document.createElement('canvas');
      c.width = c.height = 256;
      var ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      savePhoto(c.toDataURL('image/jpeg', 0.85), 'Foto profil disimpan.');
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showToast('Gambar tidak bisa dibaca. Pilih file JPG atau PNG.', true);
    };
    img.src = url;
  }

  function renderHeader() {
    var tab = state.ui.activeTab;
    var showChrome = !isSubpage(tab);
    $('app-header').hidden = !showChrome || tab === 'transaksi';
    $('bottom-nav').hidden = isSubpage(tab);

    var name = (state.profile && state.profile.name) || 'Kamu';
    $('header-greeting').textContent = name;
    renderAvatars();
    $('app-header').classList.toggle('is-hero-mode', tab === 'beranda' || tab === 'budget');

    $('btn-shared-mode').setAttribute('aria-pressed', state.ui.sharedMode ? 'true' : 'false');
    $('shared-mode-banner').hidden = !state.ui.sharedMode || isSubpage(tab);
  }

  function renderSaveConfirmationBanner() {
    var banner = $('save-confirmation-banner');
    if (!state.lastAddedIds.length || isSubpage(state.ui.activeTab)) { banner.hidden = true; return; }
    var added = state.transactions.filter(function (tx) { return state.lastAddedIds.indexOf(tx.id) !== -1; });
    if (!added.length) { state.lastAddedIds = []; banner.hidden = true; return; }
    $('confirm-count-text').textContent = added.length + ' transaksi ditambahkan';
    var first = added[0];
    var sign = first.type === 'income' ? '+' : (first.type === 'transfer' ? '' : '-');
    var amtClass = first.type === 'income' ? 'is-income' : (first.type === 'transfer' ? 'is-transfer' : 'is-expense');
    $('confirm-body').innerHTML =
      '<div class="tx-date-header" style="margin-top:0"><span>' + escapeHTML(formatShortDate(first.date)) + '</span>'
      + '<span class="num-tabular">' + sign + formatMoney(first.amount) + '</span></div>'
      + '<div class="tx-row-btn" style="border:none;padding:6px 2px;min-height:auto">'
      + '<div class="tx-left"><span class="tx-cat-icon ' + (first.type === 'income' ? 'is-income' : (first.type === 'transfer' ? 'is-transfer' : '')) + '">' + getCategoryIconSVG(first.category, first.type) + '</span>'
      + '<div class="tx-meta"><div class="tx-title-line">' + escapeHTML(first.category) + '</div>'
      + '<p class="tx-sub">' + escapeHTML(first.account) + (first.toAccount ? ' → ' + escapeHTML(first.toAccount) : '') + ' · ' + escapeHTML(first.note) + '</p></div></div>'
      + '<span class="tx-amount num-tabular ' + amtClass + '">' + sign + formatMoney(first.amount) + '</span></div>'
      + (added.length > 1 ? '<p class="card-muted-label" style="margin-top:6px">+' + (added.length - 1) + ' transaksi lainnya tersimpan.</p>' : '');
    banner.hidden = false;
  }

  function renderTransactionRowHTML(tx) {
    var sign = tx.type === 'income' ? '+' : (tx.type === 'transfer' ? '' : '-');
    var amtClass = tx.type === 'income' ? 'is-income' : (tx.type === 'transfer' ? 'is-transfer' : 'is-expense');
    var iconCls = tx.type === 'income' ? 'is-income' : (tx.type === 'transfer' ? 'is-transfer' : '');
    var isRecent = (Date.now() - (tx.createdAt || 0)) < 24 * 60 * 60 * 1000;
    var accLabel = tx.type === 'transfer' && tx.toAccount ? (tx.account + ' → ' + tx.toAccount) : tx.account;
    return '<button type="button" class="tx-row-btn" data-edit-tx="' + escapeHTML(tx.id) + '">'
      + '<span class="tx-left"><span class="tx-cat-icon ' + iconCls + '">' + getCategoryIconSVG(tx.category, tx.type) + '</span>'
      + '<span class="tx-meta"><span class="tx-title-line">' + escapeHTML(tx.category)
      + (tx.shared ? '<span class="tx-badge-shared">Bersama</span>' : '') + '</span>'
      + '<span class="tx-sub">' + escapeHTML(accLabel) + (tx.note ? ' · ' + escapeHTML(tx.note) : '') + '</span></span></span>'
      + '<span class="tx-right">'
      + (isRecent ? '<span class="tx-badge-new">Baru</span>' : '')
      + '<span class="tx-amount num-tabular ' + amtClass + '">' + sign + formatMoney(tx.amount, null, state.ui.hideAmounts) + '</span></span></button>';
  }

  function renderBeranda() {
    var scoped = getScopedTransactions();
    var activeMonth = state.ui.activeMonth;
    var monthTxs = scoped.filter(function (tx) { return getMonthKey(tx.date) === activeMonth; });
    var sourceTxs = state.ui.heroScope === 'month' ? monthTxs : scoped;
    var income = sumByType(sourceTxs, 'income');
    var expense = sumByType(sourceTxs, 'expense');
    var net = income - expense;

    $('hero-month-label').textContent = formatMonthLabel(activeMonth);
    $('hero-tab-month').classList.toggle('is-active', state.ui.heroScope === 'month');
    $('hero-tab-month').setAttribute('aria-selected', state.ui.heroScope === 'month' ? 'true' : 'false');
    $('hero-tab-total').classList.toggle('is-active', state.ui.heroScope === 'total');
    $('hero-tab-total').setAttribute('aria-selected', state.ui.heroScope === 'total' ? 'true' : 'false');
    $('hero-net-amount').textContent = formatMoney(net, null, state.ui.hideAmounts);
    $('hero-income-amount').textContent = formatMoney(income, null, state.ui.hideAmounts);
    $('hero-expense-amount').textContent = formatMoney(expense, null, state.ui.hideAmounts);
    $('hero-date-caption').textContent = 'Diperbarui ' + formatShortDate(toLocalISODate(new Date()));

    var eyeBtn = $('btn-toggle-privacy');
    eyeBtn.setAttribute('aria-pressed', state.ui.hideAmounts ? 'true' : 'false');
    $('eye-icon-open').toggleAttribute('hidden', state.ui.hideAmounts);
    $('eye-icon-closed').toggleAttribute('hidden', !state.ui.hideAmounts);

    var recent = sortTransactionsDesc(scoped).slice(0, 3);
    var recentBox = $('recent-tx-body');
    if (!recent.length) {
      recentBox.innerHTML = '<div class="empty-state"><p class="empty-state-title">Belum ada transaksi</p>'
        + '<p class="empty-state-desc">Catat pemasukan atau pengeluaran pertamamu lewat tombol + di bawah.</p>'
        + '<button type="button" class="btn-blue-sm" data-open-quick="smart">+ Catat Sekarang</button></div>';
    } else {
      var groupedHTML = '', lastDate = '';
      recent.forEach(function (tx) {
        if (tx.date !== lastDate) {
          groupedHTML += '<div class="tx-date-header"><span>' + escapeHTML(formatLongDate(tx.date)) + '</span></div>';
          lastDate = tx.date;
        }
        groupedHTML += renderTransactionRowHTML(tx);
      });
      recentBox.innerHTML = '<div class="tx-list">' + groupedHTML + '</div>';
    }

    $('streak-days').textContent = String(state.streak.count);
    var todayState = isTodayLoggedOrNoSpend();
    $('streak-heading').textContent = todayState.any ? 'Sudah mencatat hari ini' : 'Belum mencatat hari ini';
    $('streak-action-area').innerHTML = todayState.any
      ? '<div class="streak-done-banner"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#15803D"/><path d="M8 12.5l2.5 2.5L16 9.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + (todayState.logged ? 'Hari ini sudah tercatat' : 'Hari ini ditandai tanpa pengeluaran') + '</span></div>'
      : '<div class="streak-btn-grid"><button type="button" class="btn-blue-sm" data-open-quick="smart">+ Catat</button><button type="button" id="btn-mark-nospend" class="btn-outline-sm">Tidak Ada Pengeluaran</button></div>';

    var goalsBox = $('goals-list-home');
    if (!state.goals.length) {
      $('goals-subtitle').textContent = 'Mulai nabung buat impianmu';
      goalsBox.innerHTML = '<div class="empty-state" style="padding:12px 0 4px"><p class="empty-state-desc">Belum ada target tabungan.</p><button type="button" id="btn-empty-create-goal" class="btn-primary-full">+ Buat Target</button></div>';
    } else {
      $('goals-subtitle').textContent = state.goals.length + ' target aktif';
      goalsBox.innerHTML = state.goals.map(function (g) {
        var target = Math.max(1, Number(g.targetAmount) || 1);
        var saved = Math.max(0, Number(g.savedAmount) || 0);
        var pct = Math.min(100, Math.round((saved / target) * 100));
        return '<div class="goal-item"><div class="goal-item-top"><span class="goal-title">' + escapeHTML(g.title) + '</span><span class="goal-pct num-tabular">' + pct + '%</span></div>'
          + '<div class="budget-bar-track"><div class="budget-bar-fill" style="width:' + pct + '%"></div></div>'
          + '<div class="goal-meta-row num-tabular"><span>' + formatMoney(saved, null, state.ui.hideAmounts) + ' / ' + formatMoney(target, null, state.ui.hideAmounts) + '</span>'
          + (g.deadline ? '<span>Target: ' + escapeHTML(formatShortDate(g.deadline)) + '</span>' : '') + '</div>'
          + '<div class="goal-actions-inline"><button type="button" class="btn-chip-action" data-add-saving="' + escapeHTML(g.id) + '">+ Nabung</button>'
          + '<button type="button" class="btn-chip-action" data-edit-goal="' + escapeHTML(g.id) + '">Edit</button></div></div>';
      }).join('');
    }
    renderHomeBudget(monthTxs);
  }

  function renderHomeBudget(monthTxs) {
    var box = $('home-budget-body');
    var budgetLimit = Number(state.profile && state.profile.monthlyBudget) || 0;
    var spent = sumByType(monthTxs, 'expense');
    if (budgetLimit <= 0) {
      box.innerHTML = '<div class="empty-state" style="padding:10px 0 4px"><p class="empty-state-title">Budget bulanan belum diatur</p>'
        + '<button type="button" class="btn-blue-sm" data-goto-tab="budget">Atur Budget Bulanan</button></div>';
      return;
    }
    var remaining = budgetLimit - spent;
    var pct = Math.min(100, Math.round((spent / budgetLimit) * 100));
    var fillClass = pct >= 100 ? 'is-over' : (pct >= 80 ? 'is-warn' : '');
    box.innerHTML = '<div class="budget-summary-top"><span class="card-muted-label">Budget ' + escapeHTML(formatMonthLabel(state.ui.activeMonth)) + '</span>'
      + '<span class="budget-left-amt num-tabular ' + (remaining < 0 ? 'is-over' : 'is-safe') + '">Sisa ' + formatMoney(remaining, null, state.ui.hideAmounts) + '</span></div>'
      + '<div class="budget-bar-track"><div class="budget-bar-fill ' + fillClass + '" style="width:' + pct + '%"></div></div>'
      + '<p class="budget-usage-line num-tabular">Terpakai <strong>' + formatMoney(spent, null, state.ui.hideAmounts) + '</strong> / ' + formatMoney(budgetLimit, null, state.ui.hideAmounts) + ' (' + pct + '%)</p>'
      + '<div class="insight-box"><strong style="font-size:0.8125rem">Ringkasan Cepat Bulan Ini</strong>'
      + '<div class="insight-chips"><button type="button" class="insight-chip-btn" data-insight="top">Pengeluaran terbesar bulan ini?</button>'
      + '<button type="button" class="insight-chip-btn" data-insight="daily">Batas aman belanja per hari?</button></div>'
      + '<div id="home-insight-output" class="insight-answer" hidden></div></div>';
  }

  function renderPengeluaran() {
    var activeMonth = state.ui.activeMonth;
    $('exp-month-title').textContent = formatMonthLabel(activeMonth);
    var scoped = getScopedTransactions();
    var monthExpenses = scoped.filter(function (tx) { return tx.type === 'expense' && getMonthKey(tx.date) === activeMonth; });
    var totalExp = sumByType(monthExpenses, 'expense');
    $('exp-total-amount').textContent = formatMoney(totalExp, null, state.ui.hideAmounts);

    var months = [];
    for (var i = -5; i <= 0; i++) {
      var mk = shiftMonthKey(activeMonth, i);
      var sum = sumByType(scoped.filter(function (tx) { return tx.type === 'expense' && getMonthKey(tx.date) === mk; }), 'expense');
      months.push({ key: mk, label: MONTHS_SHORT_ID[Number(mk.split('-')[1]) - 1] + " '" + mk.slice(2, 4), total: sum });
    }
    var avg6 = months.reduce(function (a, b) { return a + b.total; }, 0) / 6;
    $('exp-avg-pill').textContent = 'Rata-rata ' + formatCompactMoney(avg6);
    var maxVal = Math.max.apply(null, months.map(function (m) { return m.total; }).concat([1000]));
    var barsHTML = months.map(function (m, idx) {
      var barH = Math.max(m.total > 0 ? 6 : 2, Math.round((m.total / maxVal) * 112));
      var x = 22 + idx * 56, y = 16 + (112 - barH);
      var isCurrent = m.key === activeMonth;
      return '<g data-select-month="' + m.key + '" style="cursor:pointer">'
        + '<rect x="' + x + '" y="' + y + '" width="32" height="' + barH + '" rx="6" fill="' + (isCurrent ? 'var(--brand-primary)' : 'var(--border-input)') + '"></rect>'
        + '<text x="' + (x + 16) + '" y="148" text-anchor="middle" fill="' + (isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)') + '" font-size="11" font-weight="' + (isCurrent ? '800' : '600') + '">' + escapeHTML(m.label) + '</text></g>';
    }).join('');
    var avgY = 16 + (112 - Math.round((avg6 / maxVal) * 112));
    $('exp-trend-chart').innerHTML = '<svg viewBox="0 0 360 156" width="100%" height="156" role="img" aria-label="Grafik batang pengeluaran 6 bulan">'
      + '<line x1="12" y1="' + avgY + '" x2="348" y2="' + avgY + '" stroke="#D97706" stroke-width="1.5" stroke-dasharray="4 4"/>' + barsHTML + '</svg>';

    Array.prototype.forEach.call(document.querySelectorAll('[data-breakdown]'), function (btn) {
      var active = btn.getAttribute('data-breakdown') === state.ui.expBreakdown;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    var container = $('exp-breakdown-container');
    if (!monthExpenses.length) {
      container.innerHTML = '<div class="surface-card"><div class="empty-state"><p class="empty-state-title">Belum ada pengeluaran di ' + escapeHTML(formatMonthLabel(activeMonth)) + '</p>'
        + '<button type="button" class="btn-blue-sm" data-open-quick="smart">+ Catat Pengeluaran</button></div></div>';
      return;
    }
    var map = {}, field = state.ui.expBreakdown;
    monthExpenses.forEach(function (tx) {
      var key = field === 'account' ? tx.account : (field === 'note' ? (tx.note || tx.category) : tx.category);
      map[key] = (map[key] || 0) + Number(tx.amount || 0);
    });
    var items = Object.keys(map).map(function (k) { return { label: k, amount: map[k], pct: (map[k] / totalExp) * 100 }; }).sort(function (a, b) { return b.amount - a.amount; });
    var r = 42, circ = 2 * Math.PI * r, offset = 0;
    var circles = items.map(function (item, idx) {
      var segLen = (item.pct / 100) * circ;
      var c = '<circle cx="56" cy="56" r="' + r + '" fill="transparent" stroke="' + CHART_COLORS[idx % CHART_COLORS.length] + '" stroke-width="18" stroke-dasharray="' + segLen + ' ' + (circ - segLen) + '" stroke-dashoffset="' + (-offset) + '" transform="rotate(-90 56 56)"/>';
      offset += segLen; return c;
    }).join('');
    container.innerHTML = '<div class="donut-summary-card"><div><p class="card-muted-label">Pengeluaran ' + escapeHTML(formatMonthLabel(activeMonth)) + '</p>'
      + '<p class="card-title num-tabular" style="margin-top:4px">' + formatMoney(totalExp, null, state.ui.hideAmounts) + '</p>'
      + '<p class="card-muted-label" style="margin-top:4px">' + items.length + ' kelompok</p></div>'
      + '<svg width="112" height="112" viewBox="0 0 112 112">' + circles + '<text x="56" y="60" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="800">100%</text></svg></div>'
      + '<div class="breakdown-list">' + items.map(function (item, idx) {
        var attr = field === 'category' ? 'data-jump-category="' + escapeHTML(item.label) + '"' : (field === 'account' ? 'data-jump-account="' + escapeHTML(item.label) + '"' : '');
        return '<button type="button" class="breakdown-row" ' + attr + '><span class="tx-left"><span class="breakdown-swatch" style="background:' + CHART_COLORS[idx % CHART_COLORS.length] + '"></span>'
          + '<span class="tx-meta"><span class="tx-title-line">' + escapeHTML(item.label) + '</span><span class="tx-sub num-tabular">' + item.pct.toFixed(1) + '% dari total</span></span></span>'
          + '<span class="tx-amount is-expense num-tabular">-' + formatMoney(item.amount, null, state.ui.hideAmounts) + '</span></button>';
      }).join('') + '</div>';
  }

  function renderBudget() {
    var activeMonth = state.ui.activeMonth;
    $('bud-month-title').textContent = formatMonthLabel(activeMonth);
    var monthExpenses = getScopedTransactions().filter(function (tx) { return tx.type === 'expense' && getMonthKey(tx.date) === activeMonth; });
    var spent = sumByType(monthExpenses, 'expense');
    var totalLimit = Number(state.profile && state.profile.monthlyBudget) || 0;
    var remaining = totalLimit - spent;
    var pct = totalLimit > 0 ? Math.round((spent / totalLimit) * 100) : 0;

    $('bud-remaining-amount').textContent = formatMoney(totalLimit > 0 ? remaining : 0, null, state.ui.hideAmounts);
    $('bud-used-label').textContent = 'Terpakai ' + formatMoney(spent, null, state.ui.hideAmounts) + ' (' + pct + '%)';
    $('bud-limit-label').textContent = 'dari ' + formatMoney(totalLimit, null, state.ui.hideAmounts);
    var bar = $('bud-total-bar');
    bar.style.width = Math.min(100, pct) + '%';
    bar.className = 'budget-bar-fill ' + (pct >= 100 ? 'is-over' : (pct >= 80 ? 'is-warn' : ''));

    var statusEl = $('bud-status-card');
    if (totalLimit <= 0) statusEl.innerHTML = '<strong>Budget bulanan belum diatur.</strong> Ketuk <strong>Edit</strong> di atas untuk menetapkan batas.';
    else if (remaining < 0) statusEl.innerHTML = '<strong>Melewati batas budget</strong> sebesar <span class="num-tabular">' + formatMoney(Math.abs(remaining), null, state.ui.hideAmounts) + '</span>.';
    else {
      var now = new Date(), parts = activeMonth.split('-');
      var daysInMonth = new Date(Number(parts[0]), Number(parts[1]), 0).getDate();
      var daysLeft = activeMonth === getMonthKey(toLocalISODate(now)) ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;
      var dailySafe = state.profile.currency === 'IDR' ? Math.floor(remaining / daysLeft) : (remaining / daysLeft);
      statusEl.innerHTML = (pct >= 80 ? '<strong>Mendekati batas!</strong> ' : '<strong>Masih aman.</strong> ') + 'Rata-rata aman: <strong class="num-tabular">' + formatMoney(dailySafe, null, state.ui.hideAmounts) + '/hari</strong> (' + daysLeft + ' hari tersisa).';
    }

    var catBudgets = state.categoryBudgets || {};
    var catKeys = Object.keys(catBudgets).filter(function (k) { return Number(catBudgets[k]) > 0; });
    var html = '', allocatedSum = 0, catSpentSum = 0;
    catKeys.forEach(function (cat) {
      var limit = Number(catBudgets[cat]); allocatedSum += limit;
      var catSpent = sumByType(monthExpenses.filter(function (t) { return t.category === cat; }), 'expense'); catSpentSum += catSpent;
      var catPct = Math.round((catSpent / limit) * 100);
      var statusCls = catPct >= 100 ? 'is-over' : (catPct >= 80 ? 'is-warn' : 'is-safe');
      html += '<div class="cat-budget-card"><div class="cat-budget-top"><div class="tx-left"><span class="tx-cat-icon">' + getCategoryIconSVG(cat) + '</span>'
        + '<div><strong>' + escapeHTML(cat) + '</strong><p class="card-muted-label num-tabular">' + formatMoney(catSpent, null, state.ui.hideAmounts) + ' / ' + formatMoney(limit, null, state.ui.hideAmounts) + '</p></div></div>'
        + '<div style="display:flex;align-items:center;gap:6px"><span class="status-tag ' + statusCls + '">' + (catPct >= 100 ? 'Melewati' : (catPct >= 80 ? 'Mendekati' : 'Aman')) + '</span>'
        + '<button type="button" class="btn-chip-action" data-edit-cat-budget="' + escapeHTML(cat) + '">Edit</button></div></div>'
        + '<div class="budget-bar-track"><div class="budget-bar-fill ' + (catPct >= 100 ? 'is-over' : (catPct >= 80 ? 'is-warn' : '')) + '" style="width:' + Math.min(100, catPct) + '%"></div></div></div>';
    });
    if (totalLimit > 0) {
      var unalloc = Math.max(0, totalLimit - allocatedSum), uncatSpent = Math.max(0, spent - catSpentSum);
      var uncatPct = unalloc > 0 ? Math.min(100, Math.round((uncatSpent / unalloc) * 100)) : (uncatSpent > 0 ? 100 : 0);
      html += '<div class="cat-budget-card"><div class="cat-budget-top"><strong>Budget Belum Terkategori</strong><span class="status-tag ' + (uncatPct >= 100 ? 'is-over' : (uncatPct >= 80 ? 'is-warn' : 'is-safe')) + '">' + uncatPct + '%</span></div>'
        + '<div class="budget-bar-track"><div class="budget-bar-fill ' + (uncatPct >= 100 ? 'is-over' : (uncatPct >= 80 ? 'is-warn' : '')) + '" style="width:' + uncatPct + '%"></div></div>'
        + '<p class="budget-usage-line num-tabular">Terpakai ' + formatMoney(uncatSpent, null, state.ui.hideAmounts) + ' dari ' + formatMoney(unalloc, null, state.ui.hideAmounts) + '</p></div>';
    } else if (!catKeys.length) {
      html = '<div class="surface-card"><div class="empty-state"><p class="empty-state-title">Belum ada kategori budget</p></div></div>';
    }
    $('bud-categories-list').innerHTML = html;
  }

  // =========================================================
  // RENDERING: TAB 4 (SEMUA TRANSAKSI + PILL FILTER STRIP)
  // =========================================================
  function updateFilterPillLabels() {
    var f = state.ui.filters;
    var pActive = f.periodMode !== 'all';
    $('pill-filter-period').classList.toggle('is-active', pActive);
    $('label-filter-period').textContent = f.periodMode === 'month' ? formatMonthLabel(f.periodMonth).replace(/\s20/, ' ') : (f.periodMode === 'range' ? 'Rentang' : 'Periode');

    var cActive = f.categories.length > 0;
    $('pill-filter-category').classList.toggle('is-active', cActive);
    $('label-filter-category').textContent = cActive ? (f.categories.length === 1 ? f.categories[0] : f.categories.length + ' Kategori') : 'Kategori';

    var aActive = f.accounts.length > 0;
    $('pill-filter-account').classList.toggle('is-active', aActive);
    $('label-filter-account').textContent = aActive ? (f.accounts.length === 1 ? f.accounts[0] : f.accounts.length + ' Akun') : 'Akun';

    var tActive = f.type !== 'all';
    var tMap = { expense: 'Pengeluaran', income: 'Pemasukan', transfer: 'Transfer' };
    $('pill-filter-type').classList.toggle('is-active', tActive);
    $('label-filter-type').textContent = tActive ? tMap[f.type] : 'Tipe';

    var anyActive = pActive || cActive || aActive || tActive || Boolean(f.search);
    $('btn-filter-sliders').classList.toggle('is-active', anyActive);
  }

  function renderTransaksi() {
    updateFilterPillLabels();
    var f = state.ui.filters;
    var scoped = getScopedTransactions();

    var filtered = sortTransactionsDesc(scoped).filter(function (tx) {
      if (f.periodMode === 'month' && f.periodMonth && getMonthKey(tx.date) !== f.periodMonth) return false;
      if (f.periodMode === 'range') {
        if (f.periodStart && tx.date < f.periodStart) return false;
        if (f.periodEnd && tx.date > f.periodEnd) return false;
      }
      if (f.categories.length && f.categories.indexOf(tx.category) === -1) return false;
      if (f.accounts.length && f.accounts.indexOf(tx.account) === -1 && f.accounts.indexOf(tx.toAccount) === -1) return false;
      if (f.type !== 'all' && tx.type !== f.type) return false;
      if (f.search) {
        var q = f.search.toLowerCase();
        var hay = (tx.note + ' ' + tx.category + ' ' + tx.account + ' ' + (tx.toAccount || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    $('tx-total-count').textContent = filtered.length + ' catatan';
    var listEl = $('tx-grouped-list');
    if (!scoped.length) {
      listEl.innerHTML = '<div class="surface-card" style="margin:0"><div class="empty-state"><p class="empty-state-title">Belum ada riwayat transaksi</p>'
        + '<p class="empty-state-desc">Catat transaksimu lewat tombol + di bawah.</p><button type="button" class="btn-blue-sm" data-open-quick="smart">+ Catat Transaksi</button></div></div>';
      return;
    }
    if (!filtered.length) {
      listEl.innerHTML = '<div class="surface-card" style="margin:0"><div class="empty-state"><p class="empty-state-title">Tidak ada transaksi yang cocok</p>'
        + '<button type="button" class="btn-outline-sm" id="btn-empty-reset-filters">Atur ulang filter</button></div></div>';
      return;
    }

    var groups = [], byDate = {};
    filtered.forEach(function (tx) {
      if (!byDate[tx.date]) { byDate[tx.date] = { date: tx.date, items: [], net: 0 }; groups.push(byDate[tx.date]); }
      byDate[tx.date].items.push(tx);
      if (tx.type === 'income') byDate[tx.date].net += Number(tx.amount);
      else if (tx.type === 'expense') byDate[tx.date].net -= Number(tx.amount);
    });

    listEl.innerHTML = groups.map(function (grp) {
      var netSign = grp.net > 0 ? '+' : (grp.net < 0 ? '- ' : '');
      return '<div><div class="tx-date-header"><span>' + escapeHTML(formatLongDate(grp.date)) + '</span>'
        + '<span class="num-tabular">' + netSign + formatMoney(Math.abs(grp.net), null, state.ui.hideAmounts) + '</span></div>'
        + '<div class="tx-list">' + grp.items.map(renderTransactionRowHTML).join('') + '</div></div>';
    }).join('');
  }

  // =========================================================
  // FILTER BOTTOM SHEETS (Periode, Kategori, Akun, Tipe)
  // =========================================================
  var activeFilterSheet = null;
  var draftFilter = null;
  var draftPeriodYear = new Date().getFullYear();
  var draftAccountGroup = 'Semua';

  function openFilterSheet(kind) {
    activeFilterSheet = kind;
    draftFilter = JSON.parse(JSON.stringify(state.ui.filters));
    draftPeriodYear = Number((draftFilter.periodMonth || state.ui.activeMonth).slice(0, 4)) || new Date().getFullYear();
    draftAccountGroup = 'Semua';

    var titles = { period: 'Periode', category: 'Kategori', account: 'Akun finansial', type: 'Tipe transaksi' };
    $('filter-sheet-title').textContent = titles[kind] || 'Filter';
    renderFilterSheetBody();
    $('filter-sheet-backdrop').hidden = false;
  }

  function closeFilterSheet() {
    $('filter-sheet-backdrop').hidden = true;
    activeFilterSheet = null;
  }

  function renderFilterSheetBody() {
    var body = $('filter-sheet-body');
    if (activeFilterSheet === 'period') {
      var mode = draftFilter.periodMode === 'range' ? 'range' : 'month';
      var curMonth = draftFilter.periodMonth || state.ui.activeMonth;
      var monthsGrid = MONTHS_SHORT_ID.map(function (mLabel, i) {
        var mk = draftPeriodYear + '-' + String(i + 1).padStart(2, '0');
        var sel = draftFilter.periodMode === 'month' && curMonth === mk;
        return '<button type="button" class="month-cell-btn ' + (sel ? 'is-selected' : '') + '" data-pick-month="' + mk + '">' + mLabel + '</button>';
      }).join('');
      body.innerHTML =
        '<div class="period-mode-toggle">'
        + '<button type="button" class="period-mode-btn ' + (mode === 'month' ? 'is-active' : '') + '" data-period-tab="month">Bulan</button>'
        + '<button type="button" class="period-mode-btn ' + (mode === 'range' ? 'is-active' : '') + '" data-period-tab="range">Rentang tanggal</button></div>'
        + (mode === 'month'
          ? '<div class="quick-period-row"><button type="button" class="choice-chip" data-quick-period="this">Bulan ini</button>'
            + '<button type="button" class="choice-chip" data-quick-period="prev">Bulan lalu</button></div>'
            + '<div class="year-stepper-row"><button type="button" class="icon-btn-sm" data-year-delta="-1" aria-label="Tahun sebelumnya">‹</button>'
            + '<span class="year-label num-tabular">' + draftPeriodYear + '</span>'
            + '<button type="button" class="icon-btn-sm" data-year-delta="1" aria-label="Tahun berikutnya">›</button></div>'
            + '<div class="month-grid-4x3">' + monthsGrid + '</div>'
          : '<div class="form-grid-2"><div class="form-field"><label class="field-label" for="f-date-start">Dari tanggal</label>'
            + '<input id="f-date-start" type="date" class="form-input" value="' + escapeHTML(draftFilter.periodStart) + '"></div>'
            + '<div class="form-field"><label class="field-label" for="f-date-end">Sampai tanggal</label>'
            + '<input id="f-date-end" type="date" class="form-input" value="' + escapeHTML(draftFilter.periodEnd) + '"></div></div>');
    } else if (activeFilterSheet === 'category') {
      var custom = (state.profile && state.profile.customCategories) || [];
      var groups = CATEGORY_GROUPS.slice();
      if (custom.length) groups.push({ name: 'Kategori kustom', subs: custom });
      var allSelected = draftFilter.categories.length === 0;
      body.innerHTML =
        '<div class="search-wrap" style="margin:0"><svg class="search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        + '<input id="f-cat-search" type="search" class="search-input" placeholder="Cari kategori atau subkategori"></div>'
        + '<div class="filter-list-card"><label class="filter-check-row"><span class="filter-row-main"><span class="filter-row-icon">⊞</span>'
        + '<span><span class="filter-row-title">Semua kategori</span><span class="filter-row-sub">' + getAllExpenseCategories().concat(INCOME_CATEGORIES).filter(function (v, i, a) { return a.indexOf(v) === i; }).length + ' kategori</span></span></span>'
        + '<input type="checkbox" class="filter-checkbox" id="f-cat-all" ' + (allSelected ? 'checked' : '') + '></label></div>'
        + '<div id="f-cat-groups" style="display:flex;flex-direction:column;gap:8px">'
        + groups.map(function (grp, idx) {
          var checkedCount = grp.subs.filter(function (s) { return draftFilter.categories.indexOf(s) !== -1; }).length;
          return '<div class="filter-list-card" data-cat-group-card="' + idx + '">'
            + '<div class="filter-check-row"><button type="button" class="filter-row-main" style="border:none;background:transparent;padding:0;text-align:left;color:inherit" data-toggle-cat-acc="' + idx + '">'
            + '<span class="filter-row-icon">' + getCategoryIconSVG(grp.subs[0]) + '</span>'
            + '<span><span class="filter-row-title">' + escapeHTML(grp.name) + '</span>'
            + '<span class="filter-row-sub">' + grp.subs.length + ' subkategori</span></span></button>'
            + '<input type="checkbox" class="filter-checkbox" data-cat-group-check="' + idx + '" ' + (checkedCount === grp.subs.length && !allSelected ? 'checked' : '') + '></div>'
            + '<div class="filter-subcat-list" id="cat-sub-' + idx + '" hidden>'
            + grp.subs.map(function (s) {
              return '<label class="filter-subcat-item"><span>' + escapeHTML(s) + '</span>'
                + '<input type="checkbox" class="filter-checkbox" data-cat-sub="' + escapeHTML(s) + '" ' + (draftFilter.categories.indexOf(s) !== -1 ? 'checked' : '') + '></label>';
            }).join('') + '</div></div>';
        }).join('') + '</div>';
      var searchInput = $('f-cat-search');
      searchInput.addEventListener('input', function () {
        var q = searchInput.value.toLowerCase().trim();
        Array.prototype.forEach.call(body.querySelectorAll('[data-cat-group-card]'), function (card) {
          var match = card.textContent.toLowerCase().indexOf(q) !== -1;
          card.hidden = q ? !match : false;
        });
      });
    } else if (activeFilterSheet === 'account') {
      var accs = getAccountList();
      var groupNames = ['Semua', 'Bank', 'E-Wallet', 'Investasi', 'Lainnya'];
      var filteredAccs = accs.filter(function (a) { return draftAccountGroup === 'Semua' || inferAccountGroup(a) === draftAccountGroup; });
      var byGrp = {};
      filteredAccs.forEach(function (a) {
        var g = inferAccountGroup(a);
        if (!byGrp[g]) byGrp[g] = [];
        byGrp[g].push(a);
      });
      var allAccSel = draftFilter.accounts.length === 0;
      body.innerHTML =
        '<div class="search-wrap" style="margin:0"><svg class="search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/><path d="M20 20l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        + '<input id="f-acc-search" type="search" class="search-input" placeholder="Cari akun finansial"></div>'
        + '<div class="filter-pill-strip" style="padding:2px 0">'
        + groupNames.map(function (gn) {
          return '<button type="button" class="filter-pill-btn ' + (draftAccountGroup === gn ? 'is-active' : '') + '" data-acc-tab="' + gn + '">' + gn + '</button>';
        }).join('') + '</div>'
        + '<div class="filter-list-card"><label class="filter-check-row"><span class="filter-row-main"><span class="filter-row-icon">▤</span>'
        + '<span><span class="filter-row-title">Semua akun</span><span class="filter-row-sub">' + accs.length + ' Akun</span></span></span>'
        + '<input type="checkbox" class="filter-checkbox" id="f-acc-all" ' + (allAccSel ? 'checked' : '') + '></label></div>'
        + Object.keys(byGrp).map(function (gName) {
          return '<div><div class="acct-group-head"><span>' + gName + ' · ' + byGrp[gName].length + '</span>'
            + '<button type="button" class="text-link-btn" style="min-height:28px;padding:2px 6px;font-size:0.78rem" data-select-acc-group="' + gName + '">Pilih semua</button></div>'
            + '<div class="filter-list-card">' + byGrp[gName].map(function (acc) {
              return '<label class="filter-check-row" data-acc-row-name="' + escapeHTML(acc.toLowerCase()) + '"><span class="filter-row-main">'
                + '<span class="filter-row-icon">' + escapeHTML(acc.slice(0, 2).toUpperCase()) + '</span>'
                + '<span><span class="filter-row-title">' + escapeHTML(acc) + '</span>'
                + '<span class="filter-row-sub">' + escapeHTML((state.profile && state.profile.currency) || 'IDR') + '</span></span></span>'
                + '<input type="checkbox" class="filter-checkbox" data-acc-check="' + escapeHTML(acc) + '" ' + (draftFilter.accounts.indexOf(acc) !== -1 ? 'checked' : '') + '></label>';
            }).join('') + '</div></div>';
        }).join('');
      var aSearch = $('f-acc-search');
      aSearch.addEventListener('input', function () {
        var q = aSearch.value.toLowerCase().trim();
        Array.prototype.forEach.call(body.querySelectorAll('[data-acc-row-name]'), function (row) {
          row.hidden = q ? row.getAttribute('data-acc-row-name').indexOf(q) === -1 : false;
        });
      });
    } else if (activeFilterSheet === 'type') {
      var opts = [
        { val: 'all', title: 'Semua tipe', desc: 'Semua jenis transaksi', icon: '⇅' },
        { val: 'expense', title: 'Pengeluaran', desc: 'Uang yang keluar dari akunmu', icon: '↑' },
        { val: 'income', title: 'Pemasukan', desc: 'Uang yang masuk ke akunmu', icon: '↓' },
        { val: 'transfer', title: 'Transfer', desc: 'Pindah saldo antar akunmu', icon: '⇄' }
      ];
      body.innerHTML = '<div class="type-radio-card">' + opts.map(function (o) {
        var sel = draftFilter.type === o.val;
        return '<button type="button" class="type-radio-row ' + (sel ? 'is-selected' : '') + '" data-pick-type="' + o.val + '">'
          + '<span class="filter-row-main"><span class="filter-row-icon">' + o.icon + '</span>'
          + '<span><span class="filter-row-title">' + o.title + '</span><span class="filter-row-sub">' + o.desc + '</span></span></span>'
          + '<span class="type-radio-dot" aria-hidden="true"></span></button>';
      }).join('') + '</div>';
    }
  }

  // =========================================================
  // RENDERING: SUBPAGES (MODE BERSAMA, PROFIL, EDIT PROFIL)
  // =========================================================
  function renderSharedPage() {
    ensureProfileDefaults();
    $('shared-mode-switch').checked = Boolean(state.ui.sharedMode);
    var members = [{ name: (state.profile.name || 'Kamu'), isSelf: true }].concat(state.profile.sharedMembers || []);
    $('shared-members-list').innerHTML = members.map(function (m, idx) {
      var init = String(m.name || 'K').trim().charAt(0).toUpperCase();
      return '<div class="shared-member-row"><div style="display:flex;align-items:center;gap:10px">'
        + '<span class="shared-member-avatar">' + escapeHTML(init) + '</span>'
        + '<strong>' + escapeHTML(m.isSelf ? 'Kamu (' + m.name + ')' : m.name) + '</strong></div>'
        + (m.isSelf ? '' : '<button type="button" class="btn-chip-action" data-remove-member="' + (idx - 1) + '">Hapus</button>') + '</div>';
    }).join('');
  }

  function renderProfilePage() {
    ensureProfileDefaults();
    var p = state.profile;
    renderAvatars();
    $('profile-display-name').textContent = p.name || 'Kamu';
    $('profile-display-email').textContent = p.email || '';
    $('profile-display-email').hidden = !p.email;
    $('profile-display-phone').textContent = p.phone ? ('+62' + p.phone.replace(/^\+?62/, '')) : '';
    $('profile-display-phone').hidden = !p.phone;

    var curSym = CURRENCY_SYMBOLS[p.currency] || 'Rp';
    $('menu-currency-badge').textContent = p.currency + ' - ' + curSym;
    $('menu-theme-label').textContent = state.ui.theme === 'dark' ? 'Gelap' : 'Terang';
    $('menu-cycle-label').textContent = 'Tgl ' + (p.cycleStartDay || 1);
    $('menu-pin-status').textContent = p.pinHash ? 'Aktif' : 'Nonaktif';
    if ($('menu-ai-status')) {
      $('menu-ai-status').textContent = !state.ui.geminiApiKey ? 'Belum diatur' : (state.ui.aiReceiptEnabled !== false ? 'Aktif' : 'Nonaktif');
    }

    // Group accounts into BANK, INVESTASI, E-WALLET, TUNAI & LAINNYA (all clickable to edit)
    var accs = getAccountList();
    var sections = [
      { key: 'Bank', label: 'BANK', addText: '+ Tambah Bank' },
      { key: 'Investasi', label: 'INVESTASI', addText: '+ Tambah Investasi' },
      { key: 'E-Wallet', label: 'E-WALLET', addText: '+ Tambah E-Wallet' },
      { key: 'Lainnya', label: 'TUNAI & LAINNYA', addText: '+ Tambah Lainnya' }
    ];
    $('profile-accounts-groups').innerHTML = sections.map(function (sec) {
      var list = accs.filter(function (a) { return inferAccountGroup(a) === sec.key; });
      return '<div class="acct-type-section"><p class="acct-type-label">' + sec.label + '</p>'
        + '<div class="acct-mini-grid">'
        + list.map(function (a) {
          var isPrimary = a === accs[0];
          return '<button type="button" class="acct-mini-card" data-edit-account="' + escapeHTML(a) + '" aria-label="Edit akun ' + escapeHTML(a) + '"><span>' + escapeHTML(a) + '</span>'
            + (isPrimary ? '<span class="acct-primary-badge">Akun Utama</span>' : '') + '</button>';
        }).join('')
        + '<button type="button" class="acct-add-dashed" data-add-acc-group="' + sec.key + '">' + sec.addText + '</button>'
        + '</div></div>';
    }).join('');
  }

  function updateEditProfileProgress() {
    var filled = 0;
    if ($('ep-name').value.trim()) filled++;
    if ($('ep-email').value.trim()) filled++;
    if ($('ep-phone').value.trim()) filled++;
    if ($('ep-gender').value) filled++;
    if ($('ep-dob').value) filled++;
    $('profile-progress-text').textContent = filled + '/5';
    var circ = 2 * Math.PI * 22;
    $('profile-progress-arc').setAttribute('stroke-dashoffset', String(circ - (filled / 5) * circ));
    $('ep-name-counter').textContent = $('ep-name').value.length + '/16';
    $('btn-clear-phone').hidden = !$('ep-phone').value.length;
  }

  function renderEditProfilePage() {
    ensureProfileDefaults();
    var p = state.profile;
    $('ep-name').value = (p.name || '').slice(0, 16);
    $('ep-email').value = p.email || '';
    $('ep-phone').value = (p.phone || '').replace(/^\+?62/, '');
    $('ep-gender').value = p.gender || '';
    $('ep-dob').value = p.dob || '';
    updateEditProfileProgress();
  }

  function renderAll() {
    if (!state.profile) return;
    ensureProfileDefaults();
    renderStorageError();
    renderHeader();
    renderSaveConfirmationBanner();

    var tab = state.ui.activeTab;
    $('view-beranda').hidden = tab !== 'beranda';
    $('view-pengeluaran').hidden = tab !== 'pengeluaran';
    $('view-budget').hidden = tab !== 'budget';
    $('view-transaksi').hidden = tab !== 'transaksi';
    $('view-shared').hidden = tab !== 'shared';
    $('view-profil').hidden = tab !== 'profil';
    $('view-edit-profil').hidden = tab !== 'edit-profil';

    Array.prototype.forEach.call(document.querySelectorAll('.nav-tab'), function (btn) {
      var active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (tab === 'beranda') renderBeranda();
    else if (tab === 'pengeluaran') renderPengeluaran();
    else if (tab === 'budget') renderBudget();
    else if (tab === 'transaksi') renderTransaksi();
    else if (tab === 'shared') renderSharedPage();
    else if (tab === 'profil') renderProfilePage();
    else if (tab === 'edit-profil') renderEditProfilePage();
  }

  // =========================================================
  // QUICK-ADD BOTTOM SHEET (+ FAB)
  // =========================================================
  var manualTxType = 'expense';
  var lastFocusedBeforeSheet = null;

  function switchEntryMode(mode) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-entry-mode]'), function (btn) {
      var active = btn.getAttribute('data-entry-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $('entry-panel-smart').hidden = mode !== 'smart';
    $('entry-panel-manual').hidden = mode !== 'manual';
    $('entry-panel-file').hidden = mode !== 'file';
  }

  function updateManualTypeUI() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tx-type]'), function (btn) {
      var active = btn.getAttribute('data-tx-type') === manualTxType;
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    var isTransfer = manualTxType === 'transfer';
    $('manual-category-wrap').hidden = isTransfer;
    $('manual-to-account-wrap').hidden = !isTransfer;
    $('manual-account-label').textContent = isTransfer ? 'Dari Akun' : 'Akun / Dompet';
  }

  function populateManualSelects(selectedCategory, selectedAccount, selectedToAccount) {
    var cats = manualTxType === 'income' ? INCOME_CATEGORIES : getAllExpenseCategories();
    $('manual-category').innerHTML = cats.map(function (c) { return '<option value="' + escapeHTML(c) + '">' + escapeHTML(c) + '</option>'; }).join('');
    if (selectedCategory && cats.indexOf(selectedCategory) !== -1) $('manual-category').value = selectedCategory;

    var accs = getAccountList();
    var opts = accs.map(function (a) { return '<option value="' + escapeHTML(a) + '">' + escapeHTML(a) + '</option>'; }).join('');
    $('manual-account').innerHTML = opts;
    $('manual-to-account').innerHTML = opts;
    $('receipt-account').innerHTML = opts;
    if (selectedAccount) $('manual-account').value = selectedAccount;
    if (selectedToAccount) $('manual-to-account').value = selectedToAccount;
    else if (accs.length > 1) $('manual-to-account').value = accs[1];

    $('receipt-category').innerHTML = getAllExpenseCategories().map(function (c) {
      return '<option value="' + escapeHTML(c) + '">' + escapeHTML(c) + '</option>';
    }).join('');
  }

  function openQuickAddSheet(mode, editTx) {
    lastFocusedBeforeSheet = document.activeElement;
    $('quick-add-backdrop').hidden = false;
    $('smart-shared-check').checked = state.ui.sharedMode;
    $('manual-shared-check').checked = state.ui.sharedMode;

    if (editTx) {
      switchEntryMode('manual');
      $('quick-add-title').textContent = 'Edit Transaksi';
      $('manual-edit-id').value = editTx.id;
      manualTxType = editTx.type || 'expense';
      updateManualTypeUI();
      populateManualSelects(editTx.category, editTx.account, editTx.toAccount);
      $('manual-amount').value = editTx.amount;
      $('manual-date').value = editTx.date;
      $('manual-note').value = editTx.note || '';
      $('manual-shared-check').checked = Boolean(editTx.shared);
      $('btn-delete-tx').hidden = false;
      $('btn-save-manual').textContent = 'Simpan Perubahan';
    } else {
      $('quick-add-title').textContent = 'Catat Transaksi Cepat';
      $('manual-edit-id').value = '';
      manualTxType = 'expense';
      updateManualTypeUI();
      populateManualSelects('Restoran', getAccountList()[0]);
      $('manual-amount').value = '';
      $('manual-date').value = toLocalISODate(new Date());
      $('manual-note').value = '';
      $('btn-delete-tx').hidden = true;
      $('btn-save-manual').textContent = 'Simpan Transaksi';
      $('manual-form-error').hidden = true;
      $('file-upload-feedback').innerHTML = '';
      $('receipt-manual-form').hidden = true;
      $('ocr-status-box').hidden = true;
      $('ocr-raw-details').hidden = true;
      $('quick-file-input').value = '';
      switchEntryMode(mode || 'smart');
      if (mode === 'smart' || !mode) { $('smart-text-input').focus(); updateSmartPreview(); }
    }
  }

  function closeQuickAddSheet() {
    $('quick-add-backdrop').hidden = true;
    if (lastFocusedBeforeSheet && typeof lastFocusedBeforeSheet.focus === 'function') lastFocusedBeforeSheet.focus();
  }

  function updateSmartPreview() {
    var text = $('smart-text-input').value;
    var previewEl = $('smart-preview-list');
    var saveBtn = $('btn-save-smart');
    if (!text.trim()) { previewEl.innerHTML = ''; saveBtn.disabled = true; return; }
    var parsed = parseSmartTransactions(text, new Date(), getAccountList());
    saveBtn.disabled = !parsed.results.some(function (r) { return r.ok; });
    previewEl.innerHTML = (parsed.truncated ? '<div class="preview-item is-error">Maksimal 10 baris per pencatatan.</div>' : '')
      + parsed.results.map(function (r) {
        if (!r.ok) return '<div class="preview-item is-error"><strong>Gagal membaca:</strong> ' + escapeHTML(r.raw) + '<div class="preview-item-meta" style="color:inherit">' + escapeHTML(r.error) + '</div></div>';
        var sign = r.type === 'income' ? '+' : '-';
        return '<div class="preview-item"><div class="preview-item-top"><span>' + escapeHTML(r.category) + ' · ' + escapeHTML(r.account) + '</span>'
          + '<span class="num-tabular" style="color:' + (r.type === 'income' ? 'var(--text-positive)' : 'var(--text-negative)') + '">' + sign + formatMoney(r.amount) + '</span></div>'
          + '<div class="preview-item-meta">' + escapeHTML(formatShortDate(r.date)) + ' · ' + escapeHTML(r.note) + '</div></div>';
      }).join('');
  }

  function addTransactionsAndNotify(newTxs) {
    state.transactions = state.transactions.concat(newTxs);
    state.lastAddedIds = newTxs.map(function (t) { return t.id; });
    recomputeStreak(); saveAll(); closeQuickAddSheet(); renderAll();
  }

  // =========================================================
  // GENERIC MODALS
  // =========================================================
  var lastFocusedBeforeModal = null;

  function openModal(title, bodyHTML) {
    lastFocusedBeforeModal = document.activeElement;
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = bodyHTML;
    $('modal-backdrop').hidden = false;
    $('btn-close-modal').focus();
  }

  function closeModal() {
    $('modal-backdrop').hidden = true;
    $('modal-body').innerHTML = '';
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') lastFocusedBeforeModal.focus();
  }

  function openAddAccountModal(defaultGroup) {
    openModal('Tambah Akun ' + (defaultGroup || ''),
      '<form id="modal-add-acc-form">'
      + '<div class="form-field"><label class="field-label" for="m-acc-name">Nama akun</label>'
      + '<input id="m-acc-name" type="text" class="form-input" placeholder="Contoh: BCA, SeaBank, Bibit" maxlength="28" required></div>'
      + '<div class="form-field"><label class="field-label" for="m-acc-group">Jenis akun</label>'
      + '<select id="m-acc-group" class="form-select">'
      + ['Bank', 'E-Wallet', 'Investasi', 'Lainnya'].map(function (g) {
        return '<option value="' + g + '"' + (g === defaultGroup ? ' selected' : '') + '>' + g + '</option>';
      }).join('') + '</select></div>'
      + '<button type="submit" class="btn-primary-full">Simpan Akun</button></form>');
    $('m-acc-name').focus();
    $('modal-add-acc-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('m-acc-name').value.trim();
      var grp = $('m-acc-group').value;
      if (!name) return;
      ensureProfileDefaults();
      if (state.profile.accounts.indexOf(name) === -1) state.profile.accounts.push(name);
      state.profile.accountTypes[name] = grp;
      saveAll(); closeModal(); renderAll();
      showToast('Akun "' + name + '" ditambahkan ke ' + grp + '.');
    });
  }

  function countAccountUsage(accountName) {
    var count = 0;
    (state.transactions || []).forEach(function (tx) {
      if (!tx) return;
      if (tx.account === accountName || tx.toAccount === accountName) count++;
    });
    return count;
  }

  function openEditAccountModal(accountName) {
    ensureProfileDefaults();
    var accs = getAccountList();
    var idx = accs.indexOf(accountName);
    if (idx === -1) return;
    var isPrimary = idx === 0;
    var curGroup = inferAccountGroup(accountName);
    var usedCount = countAccountUsage(accountName);
    var canDelete = accs.length > 1;
    var otherAccs = accs.filter(function (a) { return a !== accountName; });

    var migrateHtml = '';
    if (canDelete && usedCount > 0) {
      migrateHtml = '<div class="form-field"><label class="field-label" for="m-del-migrate">Jika dihapus, pindahkan transaksi ke:</label>'
        + '<select id="m-del-migrate" class="form-select">'
        + otherAccs.map(function (a) { return '<option value="' + escapeHTML(a) + '">' + escapeHTML(a) + '</option>'; }).join('')
        + '<option value="">Biarkan nama akun lama di riwayat</option>'
        + '</select></div>';
    }

    openModal('Kelola Akun',
      '<div class="acct-usage-note">Digunakan pada <strong>' + usedCount + ' transaksi</strong>'
      + (isPrimary ? ' · Saat ini merupakan <strong>Akun Utama</strong>.' : '.') + '</div>'
      + '<form id="modal-edit-acc-form">'
      + '<div class="form-field"><label class="field-label" for="m-edit-acc-name">Nama akun</label>'
      + '<input id="m-edit-acc-name" type="text" class="form-input" maxlength="28" value="' + escapeHTML(accountName) + '" required></div>'
      + '<div class="form-field"><label class="field-label" for="m-edit-acc-group">Jenis akun</label>'
      + '<select id="m-edit-acc-group" class="form-select">'
      + ['Bank', 'E-Wallet', 'Investasi', 'Lainnya'].map(function (g) {
        var lbl = g === 'Lainnya' ? 'Tunai / Lainnya' : g;
        return '<option value="' + g + '"' + (g === curGroup ? ' selected' : '') + '>' + lbl + '</option>';
      }).join('') + '</select></div>'
      + '<div class="form-field"><label class="acct-primary-row">'
      + '<input id="m-edit-acc-primary" type="checkbox"' + (isPrimary ? ' checked disabled' : '') + '>'
      + '<span>' + (isPrimary ? 'Sudah menjadi Akun Utama' : 'Jadikan sebagai Akun Utama (default)') + '</span></label></div>'
      + migrateHtml
      + '<div style="display:flex;gap:8px;margin-top:6px">'
      + (canDelete ? '<button type="button" id="m-btn-del-acc" class="btn-danger-outline">Hapus</button>' : '')
      + '<button type="submit" class="btn-primary-full">Simpan Perubahan</button>'
      + '</div></form>');

    $('modal-edit-acc-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var newName = $('m-edit-acc-name').value.trim();
      var newGrp = $('m-edit-acc-group').value;
      var makePrimary = Boolean($('m-edit-acc-primary').checked);
      if (!newName) return;
      if (newName !== accountName && state.profile.accounts.indexOf(newName) !== -1) {
        return showToast('Nama akun "' + newName + '" sudah ada.', true);
      }
      var list = state.profile.accounts.slice();
      var pos = list.indexOf(accountName);
      if (pos !== -1) list[pos] = newName;
      if (newName !== accountName) {
        delete state.profile.accountTypes[accountName];
        state.transactions.forEach(function (tx) {
          if (!tx) return;
          if (tx.account === accountName) tx.account = newName;
          if (tx.toAccount === accountName) tx.toAccount = newName;
        });
      }
      state.profile.accountTypes[newName] = newGrp;
      if (makePrimary) {
        list = list.filter(function (a) { return a !== newName; });
        list.unshift(newName);
      }
      state.profile.accounts = list;
      saveAll(); closeModal(); renderAll();
      showToast('Akun "' + newName + '" diperbarui.');
    });

    if (canDelete && $('m-btn-del-acc')) {
      $('m-btn-del-acc').addEventListener('click', function () {
        var targetAcc = $('m-del-migrate') ? $('m-del-migrate').value : '';
        if (usedCount > 0 && targetAcc) {
          state.transactions.forEach(function (tx) {
            if (!tx) return;
            if (tx.account === accountName) tx.account = targetAcc;
            if (tx.toAccount === accountName) tx.toAccount = targetAcc;
          });
        }
        state.profile.accounts = state.profile.accounts.filter(function (a) { return a !== accountName; });
        delete state.profile.accountTypes[accountName];
        if (!state.profile.accounts.length) state.profile.accounts = ['Tunai'];
        saveAll(); closeModal(); renderAll();
        showToast('Akun "' + accountName + '" dihapus' + (usedCount > 0 && targetAcc ? ' (transaksi dipindah ke ' + targetAcc + ').' : '.'));
      });
    }
  }

  function openManageAccountsModal() {
    ensureProfileDefaults();
    var accs = getAccountList();
    var rows = accs.map(function (a, i) {
      var grp = inferAccountGroup(a);
      var grpLabel = grp === 'Lainnya' ? 'Tunai / Lainnya' : grp;
      var used = countAccountUsage(a);
      return '<div class="acct-manage-item">'
        + '<div class="acct-manage-info">'
        + '<div class="acct-manage-title"><span>' + escapeHTML(a) + '</span>'
        + (i === 0 ? '<span class="acct-primary-badge">Akun Utama</span>' : '') + '</div>'
        + '<div class="acct-manage-meta">' + grpLabel + ' · ' + used + ' transaksi</div>'
        + '</div>'
        + '<button type="button" class="acct-manage-btn" data-manage-edit="' + escapeHTML(a) + '">Edit</button>'
        + '</div>';
    }).join('');
    openModal('Semua Akun Finansial (' + accs.length + ')',
      '<div class="acct-manage-list">' + rows + '</div>'
      + '<button type="button" id="m-manage-add-acc" class="btn-primary-full">+ Tambah Akun Baru</button>');
    $('modal-body').querySelectorAll('[data-manage-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditAccountModal(btn.getAttribute('data-manage-edit'));
      });
    });
    $('m-manage-add-acc').addEventListener('click', function () { openAddAccountModal('Bank'); });
  }

  function openGoalModal(editGoal) {
    var g = editGoal || { id: '', title: '', targetAmount: '', savedAmount: '0', deadline: '' };
    openModal(editGoal ? 'Edit Target Finansial' : 'Buat Target Finansial',
      '<form id="modal-goal-form">'
      + '<div class="form-field"><label for="goal-title-input" class="field-label">Nama target</label>'
      + '<input id="goal-title-input" type="text" class="form-input" placeholder="Contoh: Dana Darurat" value="' + escapeHTML(g.title) + '" required></div>'
      + '<div class="form-grid-2"><div class="form-field"><label for="goal-target-input" class="field-label">Target (Rp)</label>'
      + '<input id="goal-target-input" type="number" min="1" step="any" class="form-input" value="' + escapeHTML(g.targetAmount) + '" required></div>'
      + '<div class="form-field"><label for="goal-saved-input" class="field-label">Terkumpul (Rp)</label>'
      + '<input id="goal-saved-input" type="number" min="0" step="any" class="form-input" value="' + escapeHTML(g.savedAmount) + '" required></div></div>'
      + '<div class="form-field"><label for="goal-deadline-input" class="field-label">Target tanggal (opsional)</label>'
      + '<input id="goal-deadline-input" type="date" class="form-input" value="' + escapeHTML(g.deadline || '') + '"></div>'
      + '<div style="display:flex;gap:8px">' + (editGoal ? '<button type="button" id="btn-delete-goal" class="btn-danger-outline">Hapus</button>' : '')
      + '<button type="submit" class="btn-primary-full">Simpan Target</button></div></form>');
    if (editGoal) {
      $('btn-delete-goal').addEventListener('click', function () {
        state.goals = state.goals.filter(function (x) { return x.id !== editGoal.id; });
        saveAll(); closeModal(); renderAll(); showToast('Target dihapus.');
      });
    }
    $('modal-goal-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var title = $('goal-title-input').value.trim(), target = Number($('goal-target-input').value), saved = Number($('goal-saved-input').value) || 0;
      if (!title || target <= 0) return;
      if (editGoal) { editGoal.title = title; editGoal.targetAmount = target; editGoal.savedAmount = saved; editGoal.deadline = $('goal-deadline-input').value; }
      else state.goals.push({ id: generateId('goal'), title: title, targetAmount: target, savedAmount: saved, deadline: $('goal-deadline-input').value });
      saveAll(); closeModal(); renderAll(); showToast('Target finansial disimpan.');
    });
  }

  function openAddSavingModal(goalId) {
    var goal = state.goals.find(function (g) { return g.id === goalId; });
    if (!goal) return;
    openModal('Tambah Tabungan: ' + goal.title,
      '<form id="modal-saving-form"><div class="form-field"><label for="saving-add-input" class="field-label">Nominal tambahan (Rp)</label>'
      + '<input id="saving-add-input" type="number" min="1" step="any" class="form-input" placeholder="100000" required></div>'
      + '<button type="submit" class="btn-primary-full">Tambahkan ke Target</button></form>');
    $('modal-saving-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var add = Number($('saving-add-input').value);
      if (!add || add <= 0) return;
      goal.savedAmount = Number(goal.savedAmount || 0) + add;
      saveAll(); closeModal(); renderAll(); showToast('Tabungan bertambah ' + formatMoney(add) + '.');
    });
  }

  function openWeeklyRecapModal() {
    var today = new Date(), scoped = getScopedTransactions(), days = [];
    for (var i = 6; i >= 0; i--) {
      var d = shiftDays(today, -i), iso = toLocalISODate(d);
      days.push({ label: DAYS_SHORT_ID[d.getDay()], total: sumByType(scoped.filter(function (tx) { return tx.type === 'expense' && tx.date === iso; }), 'expense') });
    }
    var weekTotal = days.reduce(function (a, b) { return a + b.total; }, 0);
    var prevTotal = sumByType(scoped.filter(function (tx) { return tx.type === 'expense' && tx.date >= toLocalISODate(shiftDays(today, -13)) && tx.date <= toLocalISODate(shiftDays(today, -7)); }), 'expense');
    var maxDay = Math.max.apply(null, days.map(function (d) { return d.total; }).concat([1000]));
    var bars = days.map(function (d, idx) {
      var h = Math.max(d.total > 0 ? 6 : 2, Math.round((d.total / maxDay) * 84));
      return '<rect x="' + (16 + idx * 44) + '" y="' + (96 - h) + '" width="26" height="' + h + '" rx="5" fill="#005CE6"/>'
        + '<text x="' + (29 + idx * 44) + '" y="114" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-weight="700">' + d.label + '</text>';
    }).join('');
    openModal('Rekap Mingguan (7 Hari Terakhir)',
      '<div class="modal-stat-grid"><div class="modal-stat-box"><span>7 hari terakhir</span><strong class="num-tabular">' + formatMoney(weekTotal, null, state.ui.hideAmounts) + '</strong></div>'
      + '<div class="modal-stat-box"><span>7 hari sebelumnya</span><strong class="num-tabular">' + formatMoney(prevTotal, null, state.ui.hideAmounts) + '</strong></div></div>'
      + '<svg viewBox="0 0 320 124" width="100%" height="124">' + bars + '</svg>');
  }

  function openMonthlyReportModal() {
    var m = state.ui.activeMonth;
    var monthTxs = getScopedTransactions().filter(function (tx) { return getMonthKey(tx.date) === m; });
    var inc = sumByType(monthTxs, 'income'), exp = sumByType(monthTxs, 'expense');
    openModal('Laporan ' + formatMonthLabel(m),
      '<div class="modal-stat-grid">'
      + '<div class="modal-stat-box"><span>Pemasukan</span><strong class="num-tabular" style="color:var(--text-positive)">' + formatMoney(inc, null, state.ui.hideAmounts) + '</strong></div>'
      + '<div class="modal-stat-box"><span>Pengeluaran</span><strong class="num-tabular" style="color:var(--text-negative)">' + formatMoney(exp, null, state.ui.hideAmounts) + '</strong></div>'
      + '<div class="modal-stat-box"><span>Arus Kas Bersih</span><strong class="num-tabular">' + formatMoney(inc - exp, null, state.ui.hideAmounts) + '</strong></div>'
      + '<div class="modal-stat-box"><span>Rasio Tabungan</span><strong>' + (inc > 0 ? (((inc - exp) / inc) * 100).toFixed(1) + '%' : '-') + '</strong></div></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
      + '<button type="button" id="btn-rep-csv" class="btn-outline-sm">Unduh CSV</button>'
      + '<button type="button" id="btn-rep-json" class="btn-blue-sm">Cadangkan JSON</button></div>');
    $('btn-rep-csv').addEventListener('click', function () { exportMonthExpensesCSV(m); });
    $('btn-rep-json').addEventListener('click', exportJSONBackup);
  }

  function openStreakDetailModal() {
    var today = new Date(), loggedSet = {}, noSpendSet = {};
    state.transactions.forEach(function (tx) { loggedSet[tx.date] = true; });
    (state.streak.noSpendDates || []).forEach(function (d) { noSpendSet[d] = true; });
    var cells = [];
    for (var i = 13; i >= 0; i--) {
      var d = shiftDays(today, -i), iso = toLocalISODate(d);
      cells.push('<div class="streak-day-cell ' + (loggedSet[iso] ? 'is-logged' : (noSpendSet[iso] ? 'is-nospend' : '')) + '">' + d.getDate() + '</div>');
    }
    openModal('Rincian Streak Pencatatan', '<p class="streak-count-line">Streak aktif: <strong>' + state.streak.count + '</strong> hari beruntun</p><div class="streak-day-grid">' + cells.join('') + '</div>');
  }

  // =========================================================
  // EVENT WIRING
  // =========================================================
  function initMainEvents() {
    $('btn-header-avatar').addEventListener('click', function () { state.ui.activeTab = 'edit-profil'; renderAll(); window.scrollTo({ top: 0 }); });
    $('btn-upload-photo').addEventListener('click', function () { $('photo-input').click(); });
    $('photo-input').addEventListener('change', function (e) { handlePhotoFile(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('btn-remove-photo').addEventListener('click', function () { savePhoto('', 'Foto profil dihapus.'); });
    $('btn-edit-name').addEventListener('click', function () { state.ui.activeTab = 'edit-profil'; renderAll(); });
    $('btn-toggle-theme').addEventListener('click', function () {
      state.ui.theme = state.ui.theme === 'dark' ? 'light' : 'dark';
      applyTheme(); saveAll();
    });
    $('btn-open-settings').addEventListener('click', function () { state.ui.activeTab = 'profil'; renderAll(); window.scrollTo({ top: 0 }); });
    $('btn-shared-mode').addEventListener('click', function () { state.ui.activeTab = 'shared'; renderAll(); window.scrollTo({ top: 0 }); });
    $('btn-exit-shared').addEventListener('click', function () { state.ui.sharedMode = false; saveAll(); renderAll(); });

    // Subpage back buttons
    $('app-main').addEventListener('click', function (e) {
      var backBtn = e.target.closest('[data-subpage-back]');
      if (backBtn) { state.ui.activeTab = backBtn.getAttribute('data-subpage-back'); renderAll(); window.scrollTo({ top: 0 }); return; }
      var txBtn = e.target.closest('[data-edit-tx]');
      if (txBtn) {
        var tx = state.transactions.find(function (t) { return t.id === txBtn.getAttribute('data-edit-tx'); });
        if (tx) openQuickAddSheet('manual', tx);
      }
    });

    // Save confirmation banner
    $('btn-confirm-close').addEventListener('click', function () { state.lastAddedIds = []; renderSaveConfirmationBanner(); });
    $('btn-confirm-edit').addEventListener('click', function () {
      var tx = state.transactions.find(function (t) { return t.id === state.lastAddedIds[0]; });
      if (tx) openQuickAddSheet('manual', tx);
    });

    // Hero controls
    $('hero-tab-month').addEventListener('click', function () { state.ui.heroScope = 'month'; renderBeranda(); });
    $('hero-tab-total').addEventListener('click', function () { state.ui.heroScope = 'total'; renderBeranda(); });
    $('btn-prev-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, -1); renderAll(); });
    $('btn-next-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, 1); renderAll(); });
    $('btn-toggle-privacy').addEventListener('click', function () { state.ui.hideAmounts = !state.ui.hideAmounts; saveAll(); renderAll(); });
    $('btn-hero-balance-detail').addEventListener('click', openMonthlyReportModal);
    $('btn-hero-income').addEventListener('click', function () {
      state.ui.filters.type = 'income';
      state.ui.filters.periodMode = 'month';
      state.ui.filters.periodMonth = state.ui.activeMonth;
      state.ui.activeTab = 'transaksi';
      renderAll();
    });
    $('btn-hero-expense').addEventListener('click', function () { state.ui.activeTab = 'pengeluaran'; renderAll(); });

    // Shortcuts
    document.querySelector('.shortcut-strip').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-shortcut]');
      if (!btn) return;
      var s = btn.getAttribute('data-shortcut');
      if (s === 'smart') openQuickAddSheet('smart');
      else if (s === 'weekly') openWeeklyRecapModal();
      else if (s === 'report') openMonthlyReportModal();
      else if (s === 'import') openQuickAddSheet('file');
      else if (s === 'goal') openGoalModal();
    });

    // Beranda actions
    $('view-beranda').addEventListener('click', function (e) {
      var qBtn = e.target.closest('[data-open-quick]');
      if (qBtn) return openQuickAddSheet(qBtn.getAttribute('data-open-quick'));
      var gBtn = e.target.closest('[data-goto-tab]');
      if (gBtn) { state.ui.activeTab = gBtn.getAttribute('data-goto-tab'); return renderAll(); }
      if (e.target.closest('#btn-mark-nospend')) {
        var todayISO = toLocalISODate(new Date());
        if (state.streak.noSpendDates.indexOf(todayISO) === -1) state.streak.noSpendDates.push(todayISO);
        recomputeStreak(); saveAll(); renderAll(); showToast('Hari ini ditandai tanpa pengeluaran.'); return;
      }
      if (e.target.closest('#btn-empty-create-goal') || e.target.closest('#btn-new-goal-top')) return openGoalModal();
      var addSav = e.target.closest('[data-add-saving]');
      if (addSav) return openAddSavingModal(addSav.getAttribute('data-add-saving'));
      var editGoal = e.target.closest('[data-edit-goal]');
      if (editGoal) { var g = state.goals.find(function (x) { return x.id === editGoal.getAttribute('data-edit-goal'); }); if (g) openGoalModal(g); return; }
      var insight = e.target.closest('[data-insight]');
      if (insight) {
        var out = $('home-insight-output');
        var exps = getScopedTransactions().filter(function (tx) { return tx.type === 'expense' && getMonthKey(tx.date) === state.ui.activeMonth; });
        if (insight.getAttribute('data-insight') === 'top') {
          if (!exps.length) out.textContent = 'Belum ada pengeluaran bulan ini.';
          else {
            var totals = {}; exps.forEach(function (t) { totals[t.category] = (totals[t.category] || 0) + Number(t.amount); });
            var topCat = Object.keys(totals).sort(function (a, b) { return totals[b] - totals[a]; })[0];
            out.textContent = 'Kategori terbesar: ' + topCat + ' (' + formatMoney(totals[topCat]) + ').';
          }
        } else {
          var rem = (Number(state.profile.monthlyBudget) || 0) - sumByType(exps, 'expense');
          var now = new Date(), daysLeft = Math.max(1, new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1);
          out.textContent = rem > 0 ? 'Batas aman harian: ' + formatMoney(Math.floor(rem / daysLeft)) + '/hari (' + daysLeft + ' hari tersisa).' : 'Budget bulan ini sudah terlampaui.';
        }
        out.hidden = false;
      }
    });

    $('btn-see-all-tx').addEventListener('click', function () { state.ui.activeTab = 'transaksi'; renderAll(); });
    $('btn-go-budget-tab').addEventListener('click', function () { state.ui.activeTab = 'budget'; renderAll(); });
    $('btn-streak-detail').addEventListener('click', openStreakDetailModal);

    // Pengeluaran & Budget controls
    $('btn-exp-prev-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, -1); renderAll(); });
    $('btn-exp-next-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, 1); renderAll(); });
    $('btn-export-exp-csv').addEventListener('click', function () { exportMonthExpensesCSV(state.ui.activeMonth); });
    $('view-pengeluaran').addEventListener('click', function (e) {
      var seg = e.target.closest('[data-breakdown]'); if (seg) { state.ui.expBreakdown = seg.getAttribute('data-breakdown'); return renderPengeluaran(); }
      var bar = e.target.closest('[data-select-month]'); if (bar) { state.ui.activeMonth = bar.getAttribute('data-select-month'); return renderAll(); }
      var jCat = e.target.closest('[data-jump-category]'); if (jCat) { state.ui.filters.categories = [jCat.getAttribute('data-jump-category')]; state.ui.filters.periodMode = 'month'; state.ui.filters.periodMonth = state.ui.activeMonth; state.ui.activeTab = 'transaksi'; return renderAll(); }
      var jAcc = e.target.closest('[data-jump-account]'); if (jAcc) { state.ui.filters.accounts = [jAcc.getAttribute('data-jump-account')]; state.ui.filters.periodMode = 'month'; state.ui.filters.periodMonth = state.ui.activeMonth; state.ui.activeTab = 'transaksi'; return renderAll(); }
    });
    $('btn-bud-prev-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, -1); renderAll(); });
    $('btn-bud-next-month').addEventListener('click', function () { state.ui.activeMonth = shiftMonthKey(state.ui.activeMonth, 1); renderAll(); });
    $('btn-budget-info').addEventListener('click', function () { openModal('Cara Kerja Budget', '<p class="card-muted-label">Hijau (&lt;80% Aman), Kuning (80-99% Mendekati), Merah (&ge;100% Melewati batas).</p>'); });
    $('btn-edit-total-budget').addEventListener('click', function () {
      openModal('Atur Budget Bulanan', '<form id="m-tot-bud"><div class="form-field"><label class="field-label" for="m-bud-in">Batas per bulan (Rp)</label><input id="m-bud-in" type="number" min="0" step="any" class="form-input" value="' + (Number(state.profile.monthlyBudget) || 0) + '" required></div><button type="submit" class="btn-primary-full">Simpan</button></form>');
      $('m-tot-bud').addEventListener('submit', function (e) { e.preventDefault(); state.profile.monthlyBudget = Number($('m-bud-in').value) || 0; saveAll(); closeModal(); renderAll(); });
    });
    $('btn-add-cat-budget').addEventListener('click', function () { openCategoryBudgetModal(); });
    $('bud-categories-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-edit-cat-budget]');
      if (btn) openCategoryBudgetModal(btn.getAttribute('data-edit-cat-budget'));
    });

    function openCategoryBudgetModal(editCat) {
      var cur = editCat ? (Number(state.categoryBudgets[editCat]) || 0) : '';
      openModal(editCat ? 'Edit Budget ' + editCat : 'Tambah Kategori Budget',
        '<form id="m-cat-bud"><div class="form-field"><label class="field-label" for="m-cb-name">Kategori</label>'
        + '<select id="m-cb-name" class="form-select" ' + (editCat ? 'disabled' : '') + '>' + getAllExpenseCategories().map(function (c) { return '<option value="' + escapeHTML(c) + '"' + (c === editCat ? ' selected' : '') + '>' + escapeHTML(c) + '</option>'; }).join('') + '</select></div>'
        + '<div class="form-field"><label class="field-label" for="m-cb-lim">Batas (Rp)</label><input id="m-cb-lim" type="number" min="1" step="any" class="form-input" value="' + escapeHTML(cur) + '" required></div>'
        + '<div style="display:flex;gap:8px">' + (editCat ? '<button type="button" id="m-cb-del" class="btn-danger-outline">Hapus</button>' : '') + '<button type="submit" class="btn-primary-full">Simpan</button></div></form>');
      if (editCat) $('m-cb-del').addEventListener('click', function () { delete state.categoryBudgets[editCat]; saveAll(); closeModal(); renderAll(); });
      $('m-cat-bud').addEventListener('submit', function (e) {
        e.preventDefault();
        var cat = editCat || $('m-cb-name').value;
        state.categoryBudgets[cat] = Number($('m-cb-lim').value);
        saveAll(); closeModal(); renderAll();
      });
    }

    // Transaksi pill filter strip
    $('view-transaksi').addEventListener('click', function (e) {
      var pill = e.target.closest('[data-open-filter]');
      if (pill) return openFilterSheet(pill.getAttribute('data-open-filter'));
      if (e.target.closest('#btn-filter-sliders') || e.target.closest('#btn-empty-reset-filters')) {
        state.ui.filters = { search: '', periodMode: 'all', periodMonth: state.ui.activeMonth, periodStart: '', periodEnd: '', categories: [], accounts: [], type: 'all' };
        $('tx-search-input').value = '';
        renderTransaksi();
      }
    });
    $('tx-search-input').addEventListener('input', function (e) { state.ui.filters.search = e.target.value.trim(); renderTransaksi(); });

    // Filter bottom sheet interactions
    $('btn-close-filter-sheet').addEventListener('click', closeFilterSheet);
    $('filter-sheet-backdrop').addEventListener('click', function (e) { if (e.target === $('filter-sheet-backdrop')) closeFilterSheet(); });
    $('filter-sheet-body').addEventListener('click', function (e) {
      var pTab = e.target.closest('[data-period-tab]');
      if (pTab) { draftFilter.periodMode = pTab.getAttribute('data-period-tab'); return renderFilterSheetBody(); }
      var qPer = e.target.closest('[data-quick-period]');
      if (qPer) {
        var nowKey = getMonthKey(toLocalISODate(new Date()));
        draftFilter.periodMode = 'month';
        draftFilter.periodMonth = qPer.getAttribute('data-quick-period') === 'this' ? nowKey : shiftMonthKey(nowKey, -1);
        draftPeriodYear = Number(draftFilter.periodMonth.slice(0, 4));
        return renderFilterSheetBody();
      }
      var yDelta = e.target.closest('[data-year-delta]');
      if (yDelta) { draftPeriodYear += Number(yDelta.getAttribute('data-year-delta')); return renderFilterSheetBody(); }
      var pickM = e.target.closest('[data-pick-month]');
      if (pickM) { draftFilter.periodMode = 'month'; draftFilter.periodMonth = pickM.getAttribute('data-pick-month'); return renderFilterSheetBody(); }
      var accIdx = e.target.closest('[data-toggle-cat-acc]');
      if (accIdx) {
        var subBox = $('cat-sub-' + accIdx.getAttribute('data-toggle-cat-acc'));
        if (subBox) subBox.hidden = !subBox.hidden;
        return;
      }
      var aTab = e.target.closest('[data-acc-tab]');
      if (aTab) { draftAccountGroup = aTab.getAttribute('data-acc-tab'); return renderFilterSheetBody(); }
      var selGrp = e.target.closest('[data-select-acc-group]');
      if (selGrp) {
        var gName = selGrp.getAttribute('data-select-acc-group');
        getAccountList().forEach(function (a) {
          if (inferAccountGroup(a) === gName && draftFilter.accounts.indexOf(a) === -1) draftFilter.accounts.push(a);
        });
        return renderFilterSheetBody();
      }
      var pType = e.target.closest('[data-pick-type]');
      if (pType) { draftFilter.type = pType.getAttribute('data-pick-type'); return renderFilterSheetBody(); }
    });
    $('filter-sheet-body').addEventListener('change', function (e) {
      if (e.target.id === 'f-date-start') draftFilter.periodStart = e.target.value;
      else if (e.target.id === 'f-date-end') draftFilter.periodEnd = e.target.value;
      else if (e.target.id === 'f-cat-all') { if (e.target.checked) draftFilter.categories = []; renderFilterSheetBody(); }
      else if (e.target.hasAttribute('data-cat-sub')) {
        var sub = e.target.getAttribute('data-cat-sub');
        var idx = draftFilter.categories.indexOf(sub);
        if (e.target.checked && idx === -1) draftFilter.categories.push(sub);
        else if (!e.target.checked && idx !== -1) draftFilter.categories.splice(idx, 1);
        renderFilterSheetBody();
      } else if (e.target.hasAttribute('data-cat-group-check')) {
        var gIdx = Number(e.target.getAttribute('data-cat-group-check'));
        var custom = (state.profile && state.profile.customCategories) || [];
        var groups = CATEGORY_GROUPS.slice(); if (custom.length) groups.push({ name: 'Kategori kustom', subs: custom });
        var subs = (groups[gIdx] && groups[gIdx].subs) || [];
        subs.forEach(function (s) {
          var i = draftFilter.categories.indexOf(s);
          if (e.target.checked && i === -1) draftFilter.categories.push(s);
          else if (!e.target.checked && i !== -1) draftFilter.categories.splice(i, 1);
        });
        renderFilterSheetBody();
      } else if (e.target.id === 'f-acc-all') { if (e.target.checked) draftFilter.accounts = []; renderFilterSheetBody(); }
      else if (e.target.hasAttribute('data-acc-check')) {
        var ac = e.target.getAttribute('data-acc-check');
        var ai = draftFilter.accounts.indexOf(ac);
        if (e.target.checked && ai === -1) draftFilter.accounts.push(ac);
        else if (!e.target.checked && ai !== -1) draftFilter.accounts.splice(ai, 1);
        renderFilterSheetBody();
      }
    });
    $('btn-filter-reset').addEventListener('click', function () {
      if (activeFilterSheet === 'period') { draftFilter.periodMode = 'all'; draftFilter.periodStart = ''; draftFilter.periodEnd = ''; }
      else if (activeFilterSheet === 'category') draftFilter.categories = [];
      else if (activeFilterSheet === 'account') draftFilter.accounts = [];
      else if (activeFilterSheet === 'type') draftFilter.type = 'all';
      renderFilterSheetBody();
    });
    $('btn-filter-apply').addEventListener('click', function () {
      if (activeFilterSheet === 'period' && draftFilter.periodMode === 'range') {
        var ds = $('f-date-start'), de = $('f-date-end');
        if (ds) draftFilter.periodStart = ds.value;
        if (de) draftFilter.periodEnd = de.value;
      }
      state.ui.filters = draftFilter;
      closeFilterSheet();
      renderTransaksi();
    });

    // Mode Bersama events
    $('shared-mode-switch').addEventListener('change', function (e) {
      state.ui.sharedMode = e.target.checked; saveAll();
      showToast(state.ui.sharedMode ? 'Filter Mode Bersama aktif.' : 'Filter Mode Bersama dimatikan.');
    });
    $('btn-add-shared-member').addEventListener('click', function () {
      openModal('Tambah Member Bersama',
        '<form id="m-add-member"><div class="form-field"><label class="field-label" for="m-mem-name">Nama member</label>'
        + '<input id="m-mem-name" type="text" class="form-input" placeholder="Contoh: Pasangan / Anggota keluarga" maxlength="24" required></div>'
        + '<button type="submit" class="btn-primary-full">Tambahkan</button></form>');
      $('m-mem-name').focus();
      $('m-add-member').addEventListener('submit', function (e) {
        e.preventDefault();
        var n = $('m-mem-name').value.trim(); if (!n) return;
        state.profile.sharedMembers.push({ name: n });
        saveAll(); closeModal(); renderSharedPage();
      });
    });
    $('shared-members-list').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-remove-member]');
      if (!btn) return;
      state.profile.sharedMembers.splice(Number(btn.getAttribute('data-remove-member')), 1);
      saveAll(); renderSharedPage();
    });

    // Profil & Bantuan events
    $('btn-go-edit-profile').addEventListener('click', function () { state.ui.activeTab = 'edit-profil'; renderAll(); window.scrollTo({ top: 0 }); });
    $('btn-profile-see-accounts').addEventListener('click', function () { openManageAccountsModal(); });
    $('profile-accounts-groups').addEventListener('click', function (e) {
      var addBtn = e.target.closest('[data-add-acc-group]');
      if (addBtn) { openAddAccountModal(addBtn.getAttribute('data-add-acc-group')); return; }
      var editBtn = e.target.closest('[data-edit-account]');
      if (editBtn) { openEditAccountModal(editBtn.getAttribute('data-edit-account')); }
    });
    $('menu-manage-categories').addEventListener('click', function () {
      var custom = state.profile.customCategories || [];
      openModal('Kelola Kategori Kustom',
        '<div class="chip-group" style="margin-bottom:12px">' + (custom.length ? custom.map(function (c, i) {
          return '<button type="button" class="choice-chip" data-del-cat="' + i + '">' + escapeHTML(c) + ' ×</button>';
        }).join('') : '<p class="card-muted-label">Belum ada kategori kustom.</p>') + '</div>'
        + '<form id="m-add-cat" class="inline-add-box"><input id="m-cat-in" type="text" class="form-input" placeholder="Nama kategori baru..." maxlength="24" required>'
        + '<button type="submit" class="btn-secondary-sm">Tambah</button></form>');
      $('modal-body').addEventListener('click', function (ev) {
        var del = ev.target.closest('[data-del-cat]');
        if (del) { state.profile.customCategories.splice(Number(del.getAttribute('data-del-cat')), 1); saveAll(); $('menu-manage-categories').click(); }
      });
      $('m-add-cat').addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = $('m-cat-in').value.trim(); if (!v) return;
        if (state.profile.customCategories.indexOf(v) === -1) state.profile.customCategories.push(v);
        saveAll(); $('menu-manage-categories').click();
      });
    });
    $('menu-currency').addEventListener('click', function () {
      openModal('Mata Uang Utama',
        '<form id="m-curr"><select id="m-curr-sel" class="form-select">'
        + '<option value="IDR">Indonesian Rupiah (IDR - Rp)</option><option value="USD">US Dollar (USD - $)</option><option value="SGD">Singapore Dollar (SGD - S$)</option>'
        + '</select><button type="submit" class="btn-primary-full" style="margin-top:12px">Simpan</button></form>');
      $('m-curr-sel').value = state.profile.currency || 'IDR';
      $('m-curr').addEventListener('submit', function (e) { e.preventDefault(); state.profile.currency = $('m-curr-sel').value; saveAll(); closeModal(); renderAll(); });
    });
    $('menu-theme-toggle').addEventListener('click', function () { state.ui.theme = state.ui.theme === 'dark' ? 'light' : 'dark'; applyTheme(); saveAll(); renderProfilePage(); });
    $('menu-open-shared').addEventListener('click', function () { state.ui.activeTab = 'shared'; renderAll(); window.scrollTo({ top: 0 }); });
    $('menu-language').addEventListener('click', function () { showToast('Bahasa aktif saat ini: Bahasa Indonesia.'); });
    $('menu-cycle-date').addEventListener('click', function () {
      openModal('Tanggal Awal Siklus Bulanan',
        '<form id="m-cycle"><div class="form-field"><label class="field-label" for="m-cyc-in">Mulai setiap tanggal (1–28)</label>'
        + '<input id="m-cyc-in" type="number" min="1" max="28" class="form-input" value="' + (state.profile.cycleStartDay || 1) + '" required></div>'
        + '<button type="submit" class="btn-primary-full">Simpan</button></form>');
      $('m-cycle').addEventListener('submit', function (e) { e.preventDefault(); state.profile.cycleStartDay = Math.min(28, Math.max(1, Number($('m-cyc-in').value) || 1)); saveAll(); closeModal(); renderProfilePage(); });
    });
    $('menu-security-pin').addEventListener('click', function () {
      var hasPin = Boolean(state.profile.pinHash);
      openModal('Pengaturan Keamanan PIN Lokal',
        '<p class="card-muted-label" style="margin-bottom:8px">Kunci layar DompetKu dengan PIN 4–6 digit saat aplikasi dibuka di browser ini.</p>'
        + '<form id="m-pin-form"><div class="form-field"><label class="field-label" for="m-pin-in">' + (hasPin ? 'PIN Baru (4–6 digit)' : 'Buat PIN (4–6 digit)') + '</label>'
        + '<input id="m-pin-in" type="password" inputmode="numeric" maxlength="6" class="form-input pin-input-center" placeholder="••••"></div>'
        + '<div style="display:flex;gap:8px">' + (hasPin ? '<button type="button" id="m-pin-off" class="btn-danger-outline">Matikan PIN</button>' : '')
        + '<button type="submit" class="btn-primary-full">Simpan PIN</button></div></form>');
      if (hasPin) $('m-pin-off').addEventListener('click', function () { state.profile.pinHash = ''; saveAll(); closeModal(); renderProfilePage(); showToast('PIN lokal dinonaktifkan.'); });
      $('m-pin-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = $('m-pin-in').value.trim();
        if (!/^\d{4,6}$/.test(v)) return showToast('PIN harus 4–6 angka.', true);
        state.profile.pinHash = simplePinHash(v); state.pinUnlocked = true; saveAll(); closeModal(); renderProfilePage(); showToast('PIN lokal aktif.');
      });
    });
    if ($('menu-ai-receipt')) {
      $('menu-ai-receipt').addEventListener('click', function () {
        var curKey = state.ui.geminiApiKey || '';
        var curOn = state.ui.aiReceiptEnabled !== false;
        var curModel = state.ui.aiModel || 'gemini-3.5-flash-lite';
        openModal('AI Koreksi Struk (Gemini)',
          '<p class="card-muted-label" style="margin-bottom:10px;line-height:1.45">Masukkan <strong>Gemini API Key</strong> Anda sendiri (gratis di <a class="ai-help-link" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a>). Kunci hanya disimpan di <strong>localStorage</strong> perangkat ini (tidak ikut ekspor JSON/GitHub). Saat aktif, foto struk beserta daftar nama akun dan kategori dikirim ke Google. Jika kosong atau offline, otomatis memakai OCR lokal <code>Tesseract.js</code>.</p>'
          + '<form id="m-ai-form">'
          + '<div class="form-field"><label class="field-label" style="display:flex;align-items:center;gap:8px;cursor:pointer"><input id="m-ai-enabled" type="checkbox"' + (curOn ? ' checked' : '') + '> Aktifkan AI saat Scan / Upload Struk</label></div>'
          + '<div class="form-field"><label class="field-label" for="m-ai-key">Gemini API Key</label>'
          + '<div class="ai-key-row"><input id="m-ai-key" type="password" class="form-input" placeholder="AIza..." value="' + escapeHTML(curKey) + '" autocomplete="off">'
          + '<button type="button" id="m-ai-toggle-vis" class="btn-outline-lg" style="min-height:42px;padding:0 12px;width:auto">Lihat</button></div></div>'
          + '<div class="form-field"><label class="field-label" for="m-ai-model">Model Gemini</label>'
          + '<select id="m-ai-model" class="form-select">'
          + '<option value="gemini-3.5-flash-lite"' + (curModel === 'gemini-3.5-flash-lite' ? ' selected' : '') + '>gemini-3.5-flash-lite (Cepat &amp; Hemat)</option>'
          + '<option value="gemini-3.8-flash"' + (curModel === 'gemini-3.8-flash' ? ' selected' : '') + '>gemini-3.8-flash (Akurasi Tinggi)</option>'
          + '<option value="gemini-2.5-flash-lite"' + (curModel === 'gemini-2.5-flash-lite' ? ' selected' : '') + '>gemini-2.5-flash-lite (Alternatif)</option>'
          + '</select></div>'
          + '<div style="display:flex;gap:8px">'
          + (curKey ? '<button type="button" id="m-ai-clear" class="btn-danger-outline">Hapus Key</button>' : '')
          + '<button type="submit" class="btn-primary-full">Simpan Pengaturan</button>'
          + '</div></form>');
        $('m-ai-toggle-vis').addEventListener('click', function () {
          var inp = $('m-ai-key');
          var isPwd = inp.type === 'password';
          inp.type = isPwd ? 'text' : 'password';
          this.textContent = isPwd ? 'Tutup' : 'Lihat';
        });
        if (curKey && $('m-ai-clear')) {
          $('m-ai-clear').addEventListener('click', function () {
            state.ui.geminiApiKey = ''; saveAll(); closeModal(); renderProfilePage();
            showToast('API Key Gemini dihapus dari perangkat ini.');
          });
        }
        $('m-ai-form').addEventListener('submit', function (e) {
          e.preventDefault();
          state.ui.geminiApiKey = $('m-ai-key').value.trim();
          state.ui.aiReceiptEnabled = $('m-ai-enabled').checked;
          state.ui.aiModel = $('m-ai-model').value || 'gemini-3.5-flash-lite';
          saveAll(); closeModal(); renderProfilePage();
          showToast(state.ui.geminiApiKey && state.ui.aiReceiptEnabled ? 'AI Koreksi Struk aktif.' : 'Pengaturan AI disimpan.');
        });
      });
    }
    $('menu-privacy-local').addEventListener('click', function () {
      openModal('Kebijakan Privasi Lokal',
        '<p class="card-muted-label" style="line-height:1.5;margin-bottom:10px">Profil, transaksi, budget, target, dan PIN (dalam bentuk hash) disimpan di <strong>localStorage</strong> browser ini. DompetKu tidak punya server sendiri. PIN hanya mengunci tampilan dan tidak mengenkripsi data.</p>'
        + '<p class="card-muted-label" style="line-height:1.5;margin-bottom:10px"><strong>Data yang dikirim ke luar:</strong> jika Gemini API Key diisi dan AI Koreksi Struk aktif, setiap foto struk yang kamu unggah dikirim ke Google beserta daftar nama akun dan kategorimu. Matikan lewat menu AI Koreksi Struk.</p>'
        + '<p class="card-muted-label" style="line-height:1.5;margin-bottom:10px">Aplikasi juga mengunduh font dari Google Fonts dan pembaca teks Tesseract.js dari jsDelivr. Penyedia tersebut dapat melihat alamat IP kamu.</p>'
        + '<p class="card-muted-label" style="line-height:1.5;margin-bottom:10px">File dari <strong>Ekspor Data</strong> tidak terenkripsi. Simpan di tempat yang aman.</p>');
    });
    $('btn-profile-export').addEventListener('click', function () {
      openModal('Ekspor Data', '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
        + '<button type="button" id="exp-j" class="btn-primary-full">Ekspor JSON</button>'
        + '<button type="button" id="exp-c" class="btn-outline-lg">Ekspor CSV</button></div>');
      $('exp-j').addEventListener('click', function () { exportJSONBackup(); closeModal(); });
      $('exp-c').addEventListener('click', function () { exportAllTransactionsCSV(); closeModal(); });
    });
    $('btn-profile-import').addEventListener('click', function () { $('profile-import-input').click(); });
    $('profile-import-input').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      importDataFromFile(f, function (res) { if (res.error) return showToast(res.error, true); showToast(res.count + ' transaksi diimpor.'); renderAll(); });
    });
    $('btn-profile-reset').addEventListener('click', function () {
      openModal('Reset Akun', '<p>Yakin ingin menghapus seluruh data dari browser ini?</p><div style="display:flex;gap:8px">'
        + '<button type="button" id="rst-no" class="btn-outline-sm" style="flex:1">Batal</button>'
        + '<button type="button" id="rst-yes" class="btn-danger-outline" style="flex:1">Ya, Hapus</button></div>');
      $('rst-no').addEventListener('click', closeModal);
      $('rst-yes').addEventListener('click', function () { Object.keys(STORAGE_KEYS).forEach(function (k) { localStorage.removeItem(STORAGE_KEYS[k]); }); location.reload(); });
    });

    // Edit Profil Kamu events
    ['ep-name', 'ep-email', 'ep-phone', 'ep-gender', 'ep-dob'].forEach(function (id) {
      $(id).addEventListener('input', updateEditProfileProgress);
      $(id).addEventListener('change', updateEditProfileProgress);
    });
    $('btn-clear-phone').addEventListener('click', function () { $('ep-phone').value = ''; updateEditProfileProgress(); $('ep-phone').focus(); });
    $('edit-profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('ep-name').value.trim();
      if (!n) return showToast('Nama panggilan tidak boleh kosong.', true);
      state.profile.name = n.slice(0, 16);
      state.profile.email = $('ep-email').value.trim();
      state.profile.phone = $('ep-phone').value.replace(/[^\d]/g, '');
      state.profile.gender = $('ep-gender').value;
      state.profile.dob = $('ep-dob').value;
      saveAll(); showToast('Profil berhasil disimpan.');
      state.ui.activeTab = 'profil'; renderAll();
    });

    // PIN Unlock
    $('pin-unlock-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('pin-unlock-input').value.trim();
      if (simplePinHash(v) === state.profile.pinHash) {
        state.pinUnlocked = true;
        $('pin-lock-overlay').hidden = true;
        $('pin-unlock-error').hidden = true;
        enterMainApp();
      } else {
        $('pin-unlock-error').textContent = 'PIN salah. Silakan coba lagi.';
        $('pin-unlock-error').hidden = false;
      }
    });

    // Bottom Navigation & FAB
    document.querySelector('.bottom-nav').addEventListener('click', function (e) {
      var tabBtn = e.target.closest('[data-tab]');
      if (!tabBtn) return;
      state.ui.activeTab = tabBtn.getAttribute('data-tab');
      renderAll(); window.scrollTo({ top: 0, behavior: 'auto' });
    });
    $('fab-quick-add').addEventListener('click', function () { openQuickAddSheet('smart'); });

    // Quick-Add Bottom Sheet
    $('btn-close-quick-add').addEventListener('click', closeQuickAddSheet);
    $('quick-add-backdrop').addEventListener('click', function (e) { if (e.target === $('quick-add-backdrop')) closeQuickAddSheet(); });
    document.querySelector('.sheet-mode-tabs').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-entry-mode]');
      if (btn) switchEntryMode(btn.getAttribute('data-entry-mode'));
    });
    document.querySelector('.example-chips').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-sample]');
      if (!chip) return;
      var input = $('smart-text-input'), s = chip.getAttribute('data-sample');
      input.value = input.value.trim() ? input.value.trim() + '\n' + s : s;
      updateSmartPreview(); input.focus();
    });
    $('smart-text-input').addEventListener('input', updateSmartPreview);
    $('smart-entry-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = parseSmartTransactions($('smart-text-input').value, new Date(), getAccountList()).results.filter(function (r) { return r.ok; });
      if (!valid.length) return;
      var shared = $('smart-shared-check').checked, now = Date.now();
      $('smart-text-input').value = '';
      addTransactionsAndNotify(valid.map(function (r, idx) {
        return { id: generateId('tx'), date: r.date, type: r.type, amount: r.amount, category: r.category, account: r.account, note: r.note, shared: shared, createdAt: now + idx };
      }));
    });
    document.querySelector('.type-switch-row-3').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tx-type]'); if (!btn) return;
      manualTxType = btn.getAttribute('data-tx-type');
      updateManualTypeUI(); populateManualSelects(null, $('manual-account').value, $('manual-to-account').value);
    });
    $('manual-entry-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var errEl = $('manual-form-error'); errEl.hidden = true;
      var amount = Number($('manual-amount').value);
      if (!amount || amount <= 0 || isNaN(amount)) { errEl.textContent = 'Masukkan nominal lebih besar dari 0.'; errEl.hidden = false; return; }
      var isTransfer = manualTxType === 'transfer';
      if (isTransfer && $('manual-account').value === $('manual-to-account').value) {
        errEl.textContent = 'Pilih akun tujuan yang berbeda untuk Transfer.'; errEl.hidden = false; return;
      }
      var editId = $('manual-edit-id').value;
      var txData = {
        id: editId || generateId('tx'),
        date: $('manual-date').value || toLocalISODate(new Date()),
        type: manualTxType,
        amount: amount,
        category: isTransfer ? 'Transfer' : ($('manual-category').value || 'Lainnya'),
        account: $('manual-account').value || getAccountList()[0],
        toAccount: isTransfer ? $('manual-to-account').value : '',
        note: $('manual-note').value.trim() || (isTransfer ? 'Pindah saldo' : $('manual-category').value),
        shared: $('manual-shared-check').checked,
        createdAt: Date.now()
      };
      if (editId) {
        var idx = state.transactions.findIndex(function (t) { return t.id === editId; });
        if (idx !== -1) { txData.createdAt = state.transactions[idx].createdAt || Date.now(); state.transactions[idx] = txData; }
        state.lastAddedIds = []; recomputeStreak(); saveAll(); closeQuickAddSheet(); renderAll(); showToast('Transaksi diperbarui.');
      } else addTransactionsAndNotify([txData]);
    });
    $('btn-delete-tx').addEventListener('click', function () {
      var editId = $('manual-edit-id').value; if (!editId) return;
      state.transactions = state.transactions.filter(function (t) { return t.id !== editId; });
      state.lastAddedIds = state.lastAddedIds.filter(function (id) { return id !== editId; });
      recomputeStreak(); saveAll(); closeQuickAddSheet(); renderAll(); showToast('Transaksi dihapus.');
    });

    // Receipt OCR Upload & Camera Scan (Hybrid: Gemini AI -> Tesseract.js fallback)
    var lastReceiptDataUrl = '';

    function applyParsedReceiptToForm(parsed, sourceLabel) {
      var userAccs = getAccountList();
      var expCats = getAllExpenseCategories();
      if (parsed.note) $('receipt-note').value = parsed.note;
      if (parsed.category && expCats.indexOf(parsed.category) !== -1) $('receipt-category').value = parsed.category;
      else if (parsed.category) {
        var catHit = expCats.find(function (c) { return c.toLowerCase() === parsed.category.toLowerCase(); });
        if (catHit) $('receipt-category').value = catHit;
      }
      if (parsed.account && userAccs.indexOf(parsed.account) !== -1) $('receipt-account').value = parsed.account;
      else if (parsed.account) {
        var accHit = userAccs.find(function (a) { return a.toLowerCase().indexOf(parsed.account.toLowerCase()) !== -1; });
        if (accHit) $('receipt-account').value = accHit;
      }
      if (parsed.date) $('receipt-date').value = parsed.date;
      var ocrBox = $('ocr-status-box');
      if (parsed.amount && parsed.amount > 0) {
        $('receipt-amount').value = parsed.amount;
        var parts = [(sourceLabel || 'Terbaca') + ': ' + formatMoney(parsed.amount)];
        if ($('receipt-account').value) parts.push($('receipt-account').value);
        if ($('receipt-category').value) parts.push($('receipt-category').value);
        if (parsed.date) parts.push(parsed.date);
        ocrBox.className = 'ocr-status-box is-success';
        ocrBox.textContent = parts.join(' · ') + (parsed.warning ? ' — Catatan: ' + parsed.warning : '. Periksa kembali sebelum menyimpan.');
      } else {
        ocrBox.className = 'ocr-status-box is-error';
        ocrBox.textContent = (sourceLabel ? sourceLabel + ': ' : '') + 'Total tidak ditemukan otomatis.' + (parsed.warning ? ' ' + parsed.warning : ' Silakan isi manual.');
      }
    }

    function runTesseractFallback(dataUrl, prefixMsg) {
      var ocrBox = $('ocr-status-box'), ocrDetails = $('ocr-raw-details');
      ocrBox.className = 'ocr-status-box';
      ocrBox.textContent = (prefixMsg ? prefixMsg + ' ' : '') + 'Memuat Tesseract.js dan membaca teks struk...';
      ocrBox.hidden = false;
      loadTesseract().then(function (Tesseract) {
        return Tesseract.recognize(dataUrl, 'eng', {
          logger: function (m) {
            if (m && m.status === 'recognizing text' && typeof m.progress === 'number') {
              ocrBox.textContent = (prefixMsg ? prefixMsg + ' ' : '') + 'Membaca teks struk: ' + Math.round(m.progress * 100) + '%';
            }
          }
        });
      }).then(function (result) {
        var text = (result && result.data && result.data.text) ? result.data.text.trim() : '';
        if (!text) {
          ocrBox.className = 'ocr-status-box is-error';
          ocrBox.textContent = 'Teks tidak terbaca. Isi nominal secara manual.';
          return;
        }
        $('ocr-raw-text').textContent = text; ocrDetails.hidden = false;
        var parsed = parseReceiptOCRText(text, getAccountList());
        applyParsedReceiptToForm(parsed, 'OCR lokal');
      }).catch(function (err) {
        ocrBox.className = 'ocr-status-box is-error';
        ocrBox.textContent = (err && err.message ? err.message : 'OCR gagal.') + ' Isi nominal manual di bawah.';
      });
    }

    function runGeminiReceiptScan(dataUrl, allowFallback) {
      var ocrBox = $('ocr-status-box');
      ocrBox.className = 'ocr-status-box';
      ocrBox.textContent = 'Menganalisis foto struk dengan Gemini AI...';
      ocrBox.hidden = false;
      analyzeReceiptWithGeminiAI(dataUrl, getAccountList(), getAllExpenseCategories(), state.ui.geminiApiKey, state.ui.aiModel)
        .then(function (parsed) {
          applyParsedReceiptToForm(parsed, 'Gemini AI');
        })
        .catch(function (err) {
          var reason = err && err.message ? err.message : 'Gagal menghubungi AI';
          if (allowFallback) {
            runTesseractFallback(dataUrl, 'AI gagal (' + reason + ').');
          } else {
            ocrBox.className = 'ocr-status-box is-error';
            ocrBox.textContent = 'Koreksi AI gagal: ' + reason;
          }
        });
    }

    function handleReceiptOrFile(file) {
      if (!file) return;
      var feedback = $('file-upload-feedback'), receiptForm = $('receipt-manual-form'), ocrBox = $('ocr-status-box'), ocrDetails = $('ocr-raw-details');
      receiptForm.hidden = true; ocrBox.hidden = true; ocrDetails.hidden = true;
      if (file.type && file.type.indexOf('image/') === 0) {
        var imgReader = new FileReader();
        imgReader.onload = function () {
          lastReceiptDataUrl = imgReader.result;
          $('receipt-preview-img').src = imgReader.result;
          $('receipt-note').value = file.name.replace(/\.[^.]+$/, '');
          $('receipt-amount').value = '';
          $('receipt-date').value = toLocalISODate(new Date());
          feedback.innerHTML = ''; receiptForm.hidden = false;
          var useAI = Boolean(state.ui.geminiApiKey && state.ui.aiReceiptEnabled !== false);
          if ($('btn-reanalyze-ai')) $('btn-reanalyze-ai').hidden = !useAI;
          if (useAI) runGeminiReceiptScan(imgReader.result, true);
          else runTesseractFallback(imgReader.result, '');
        };
        imgReader.readAsDataURL(file); return;
      }
      feedback.innerHTML = '<p class="import-feedback">Memproses file ' + escapeHTML(file.name) + '...</p>';
      importDataFromFile(file, function (res) {
        if (res.error) { feedback.innerHTML = '<p class="import-feedback is-error">' + escapeHTML(res.error) + '</p>'; return; }
        closeQuickAddSheet(); renderAll(); showToast(res.count + ' transaksi berhasil diimpor.');
      });
    }
    if ($('btn-reanalyze-ai')) {
      $('btn-reanalyze-ai').addEventListener('click', function () {
        if (!lastReceiptDataUrl || !state.ui.geminiApiKey) return;
        runGeminiReceiptScan(lastReceiptDataUrl, false);
      });
    }
    $('quick-file-input').addEventListener('change', function (e) {
      handleReceiptOrFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    if ($('receipt-camera-input')) {
      $('receipt-camera-input').addEventListener('change', function (e) {
        handleReceiptOrFile(e.target.files && e.target.files[0]);
        e.target.value = '';
      });
    }
    $('receipt-manual-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var amt = Number($('receipt-amount').value); if (!amt || amt <= 0) return;
      var note = $('receipt-note').value.trim() || 'Struk belanja';
      var txDate = $('receipt-date').value || toLocalISODate(new Date());
      addTransactionsAndNotify([{
        id: generateId('tx'), date: txDate, type: 'expense', amount: amt,
        category: $('receipt-category').value || detectCategoryFromText(note, 'expense'),
        account: $('receipt-account').value || getAccountList()[0], note: note, shared: state.ui.sharedMode, createdAt: Date.now()
      }]);
    });

    // Generic Modal & Escape
    $('btn-close-modal').addEventListener('click', closeModal);
    $('modal-backdrop').addEventListener('click', function (e) { if (e.target === $('modal-backdrop')) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('modal-backdrop').hidden) closeModal();
        else if (!$('filter-sheet-backdrop').hidden) closeFilterSheet();
        else if (!$('quick-add-backdrop').hidden) closeQuickAddSheet();
      }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    navigator.serviceWorker.register('./sw.js').catch(function (e) {
      console.warn('Service worker gagal didaftarkan:', e);
    });
  }

  function init() {
    onStorageError = renderStorageError;
    registerServiceWorker();
    loadState();
    initOnboardingEvents();
    initMainEvents();
    if (state.profile && state.profile.currency) {
      if (state.profile.pinHash && !state.pinUnlocked) {
        $('onboarding-view').hidden = true;
        $('main-shell').hidden = true;
        $('pin-lock-overlay').hidden = false;
        $('pin-unlock-input').focus();
      } else {
        enterMainApp();
      }
    } else {
      $('onboarding-view').hidden = false;
      $('main-shell').hidden = true;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();