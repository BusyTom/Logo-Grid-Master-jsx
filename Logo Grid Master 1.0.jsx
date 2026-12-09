/////////////////////////////////////////////////////////////////

//

// Logo Grid Master

// Author: BusyTom

// GitHub: https://github.com/BusyTom

// Bilibili: https://space.bilibili.com/519177403

//

/////////////////////////////////////////////////////////////////



/////////////////////////////////////////////////////////////////

//

// =================================================================

// SECTION 0: USER SETTINGS (color picker dialog)

// =================================================================



var CONFIG_DEFAULT = {

  sqFill: [0, 0, 0],

  sqStroke: [0, 0, 0],

  lineColor: [0, 0, 0],

  fillOpacity: 100,

  strokeOpacity: 100,

  lineOpacity: 100,

  sqSize: 2,

  sqStrokeW: 0.1,

  showSquares: true,

  sqShape: 'circle',

  showArcs: true,

  curveCircle: false,

  isoGrid: false,

  showGrid: true,

  showDim: false

};



var CONFIG = {

  sqFill: [0, 0, 0],

  sqStroke: [0, 0, 0],

  lineColor: [0, 0, 0],

  fillOpacity: 100,

  strokeOpacity: 100,

  lineOpacity: 100,

  sqSize: 2,

  sqStrokeW: 0.1,

  showSquares: true,

  sqShape: 'circle',

  showArcs: true,

  curveCircle: false,

  isoGrid: false,

  showGrid: true,

  showDim: false

};



// 底部版权文字点击打开主页



function colorFromRGBArray(c) {

  if (!c || c.length === undefined) c = [0, 0, 0];

  var col = new RGBColor();

  col.red = c[0];

  col.green = c[1];

  col.blue = c[2];

  return col;

}



function lgmCopySettings(source) {

  var result = {};

  for (var key in source) {

    if (!source.hasOwnProperty(key)) continue;

    var value = source[key];

    result[key] = value instanceof Array ? value.slice() : value;

  }

  return result;

}





// SETTINGS STORAGE

function clamp255(v) {

  var n = parseInt(String(v), 10);

  if (isNaN(n)) n = 0;

  if (n < 0) n = 0;

  if (n > 255) n = 255;

  return n;

}



var PRESET_FILE_NAME = 'logo grid master.presets.txt';

// 内置出厂默认预设（单文件版专用）：外部预设文件缺失或为空时使用，

// 保证 1.1 版仅一个 .jsx 文件即可开箱即用；外部预设文件存在且非空时仍以外部为准，

// 保存预设时仍写入外部文件（用户目录优先，首次保存自动创建）。

var BUILTIN_PRESET_TEXT = '__last__|0,0,0|0,0,0|0,0,0|2|0.1|1|c|0|0|0|100|100|100';



function presetFileCandidates() {

  var list = [];

  // 用户目录优先：Program Files 可能只读，不能再用其中的旧文件覆盖新设置。

  try {

    list.push(new File(Folder.userData.fsName + '/' + PRESET_FILE_NAME));

  } catch (e) {}

  try {

    var f = File($.fileName);

    if (f && f.parent) list.push(new File(f.parent.fsName + '/' + PRESET_FILE_NAME));

  } catch (e2) {}

  return list;

}

function preferredPresetFile() {

  var files = presetFileCandidates();

  for (var i = 0; i < files.length; i++) {

    if (files[i].exists && files[i].length > 0) return files[i];

  }

  return files.length ? files[0] : null;

}



function clampByte(s) {

  var v = parseInt(String(s), 10);

  if (isNaN(v)) return 0;

  return clamp255(v);

}



function parseColField(s) {

  if (s === undefined || s === null) return { ok: false, col: null };

  var t = String(s).replace(/^\s+|\s+$/g, '');

  if (t === '-' || t === 'none') return { ok: true, col: null };

  var a = t.split(',');

  if (a.length !== 3) return { ok: false, col: null };

  return { ok: true, col: [clampByte(a[0]), clampByte(a[1]), clampByte(a[2])] };

}



function colToField(c) {

  if (!c || c.length === undefined) return '-';

  return c[0] + ',' + c[1] + ',' + c[2];

}



// 解析预设文本：外部文件与内置出厂默认共用同一套字段解析规则。

function parsePresetText(txt) {

  var out = [];

  if (txt == null) return out;

  var lines = txt.split(/\r\n|\r|\n/);

  for (var k = 0; k < lines.length; k++) {

    var line = lines[k];

    if (!line || line.length < 5) continue;

    var p = line.split('|');

    if (p.length < 6 || p.length > 17) continue;

    var f1 = parseColField(p[1]);

    var f2 = parseColField(p[2]);

    var f3 = parseColField(p[3]);

    if (!f1.ok || !f2.ok || !f3.ok) continue;

    out.push({

      name: p[0],

      fill: f1.col,

      stroke: f2.col,

      line: f3.col,

      size: p[4],

      strokeW: p[5],

      showSquares: p.length >= 7 ? p[6] !== '0' : true,

      shape: p.length >= 8 && p[7] === 'c' ? 'circle' : p.length >= 8 && p[7] === 'd' ? 'diamond' : 'square',

      showArcs: p.length >= 9 ? p[8] === '1' : true,

      unit: p.length >= 10 ? parseInt(p[9], 10) : 0,

      curveCircle: p.length >= 11 && p[10] === '1',

      showGrid: p.length >= 12 ? p[11] === '1' : true,

      showDim: p.length >= 13 ? p[12] === '1' : false,

      isoGrid: p.length >= 14 ? p[13] === '1' : false,

      fillOpacity: p.length >= 15 && !isNaN(parseFloat(p[14])) ? Math.max(0, Math.min(100, parseFloat(p[14]))) : 100,

      strokeOpacity: p.length >= 16 && !isNaN(parseFloat(p[15])) ? Math.max(0, Math.min(100, parseFloat(p[15]))) : 100,

      lineOpacity: p.length >= 17 && !isNaN(parseFloat(p[16])) ? Math.max(0, Math.min(100, parseFloat(p[16]))) : 100,

    });

  }

  return out;

}



// 读取外部预设文件：文件不存在、不可读或解析结果为空时返回 null。

function readExternalPresets() {

  var f = preferredPresetFile();

  if (!f || !f.exists) return null;

  var txt = null;

  try {

    f.encoding = 'UTF-8';

    if (f.open('r')) {

      txt = f.read();

      f.close();

    }

  } catch (e) {

    try {

      f.close();

    } catch (e2) {}

  }

  if (txt == null) return null;

  var list = parsePresetText(txt);

  return list.length ? list : null;

}



function readPresets() {

  var ext = readExternalPresets();

  if (ext) return ext;

  // 外部预设缺失、为空或无法解析：回落到内置出厂默认值

  return parsePresetText(BUILTIN_PRESET_TEXT);

}



function writePresets(list) {

  var lines = [];

  for (var i = 0; i < list.length; i++) {

    var it = list[i];

    lines.push(

      it.name +

        '|' + colToField(it.fill) +

        '|' + colToField(it.stroke) +

        '|' + colToField(it.line) +

        '|' + it.size +

        '|' + it.strokeW +

        '|' + (it.showSquares === false ? '0' : '1') +

        '|' + (it.shape === 'circle' ? 'c' : it.shape === 'diamond' ? 'd' : 's') +

        '|' + (it.showArcs === true ? '1' : '0') +

        '|' + (isNaN(parseInt(it.unit, 10)) ? 0 : parseInt(it.unit, 10)) +

        '|' + (it.curveCircle === true ? '1' : '0') +

        '|' + (it.showGrid === false ? '0' : '1') +

        '|' + (it.showDim === true ? '1' : '0') +

        '|' + (it.isoGrid === true ? '1' : '0') +

        '|' + (isNaN(parseFloat(it.fillOpacity)) ? 100 : Math.max(0, Math.min(100, parseFloat(it.fillOpacity)))) +

        '|' + (isNaN(parseFloat(it.strokeOpacity)) ? 100 : Math.max(0, Math.min(100, parseFloat(it.strokeOpacity)))) +

        '|' + (isNaN(parseFloat(it.lineOpacity)) ? 100 : Math.max(0, Math.min(100, parseFloat(it.lineOpacity))))

    );

  }

  var files = presetFileCandidates();

  for (var j = 0; j < files.length; j++) {

    var f = files[j];

    try {

      f.encoding = 'UTF-8';

      if (f.open('w')) {

        f.write(lines.join('\n'));

        f.close();

        return f.fsName;

      }

    } catch (e) {

      try {

        f.close();

      } catch (e2) {}

    }

  }

  return null;

}



// 无选区提示：中文在上、英文在下，确定按钮水平居中

// 字体工具：Illustrator 的 ScriptUI 在部分版本/主题下会忽略控件字体设置，

// 这里做多级回退并记录诊断日志，便于定位“改了字号却看不到变化”的原因



// UI MODULE: theme, widgets, and dialogs. No drawing-engine access.

var LGM_UI = (function () {

var LGM_LINK_URL = 'https://space.bilibili.com/519177403';

var lgmLinkLastOpen = 0;



function openCopyrightLink() {

  var nowTs = (new Date()).getTime();

  if (nowTs - lgmLinkLastOpen < 900) return;

  lgmLinkLastOpen = nowTs;

  var url = LGM_LINK_URL;

  var opened = false;

  try {

    app.system('cmd /c start "" "' + url + '"');

    opened = true;

  } catch (eSys) {

    opened = false;

  }

  if (opened) return;

  try {

    var f = new File(Folder.temp.fsName + '/lgm_home.url');

    f.encoding = 'UTF-8';

    if (f.open('w')) {

      f.write('[InternetShortcut]' + String.fromCharCode(13) + String.fromCharCode(10) + 'URL=' + url);

      f.close();

      f.execute();

    }

  } catch (eUrl) {}

}



function bindCopyrightLink(ctrl, hostWin) {

  if (!ctrl) return;

  try { ctrl.onClick = openCopyrightLink; } catch (eB1) {}

  try { ctrl.addEventListener('click', openCopyrightLink); } catch (eB2) {}

  if (hostWin) {

    try {

      hostWin.addEventListener('click', function (ev) {

        if (ev && ev.target === ctrl) openCopyrightLink();

      });

    } catch (eB3) {}

  }

}



function colorToRGB(c) {

  if (!c) return null;

  var t = c.typename;

  if (t === 'RGBColor') {

    return [Math.round(c.red), Math.round(c.green), Math.round(c.blue)];

  }

  if (t === 'CMYKColor') {

    var k = c.black / 100;

    return [

      Math.round(255 * (1 - c.cyan / 100) * (1 - k)),

      Math.round(255 * (1 - c.magenta / 100) * (1 - k)),

      Math.round(255 * (1 - c.yellow / 100) * (1 - k)),

    ];

  }

  if (t === 'GrayColor') {

    var g = Math.round(255 * (1 - c.gray / 100));

    return [g, g, g];

  }

  if (t === 'SpotColor') {

    return colorToRGB(c.spot.color);

  }

  if (t === 'GradientColor') {

    try {

      var stops = c.gradient.gradientStops;

      if (stops.length > 0) return colorToRGB(stops[0].color);

    } catch (e) {}

    return null;

  }

  return null;

}



function readAppColor(which) {

  var res = { rgb: null, type: 'none', source: '', none: false };

  var c = null;

  var err = '';

  for (var t = 0; t < 3; t++) {

    try {

      c = which === 'bg' ? app.backgroundColor : app.foregroundColor;

    } catch (e) {

      err = e.message;

    }

    if (c) break;

  }

  if (c) {

    res.type = c.typename;

    if (c.typename === 'NoColor') {

      res.none = true;

      res.source = 'app';

      return res;

    }

    res.rgb = colorToRGB(c);

    if (res.rgb) {

      res.source = 'app';

      return res;

    }

  } else {

    res.type = err ? 'error: ' + err : 'none';

  }

  // 回退 1：文档默认填充 / 描边色

  try {

    var doc = app.activeDocument;

    if (doc) {

      var fb = which === 'bg' ? doc.defaultStrokeColor : doc.defaultFillColor;

      if (fb && fb.typename === 'NoColor') {

        res.none = true;

        res.type = 'NoColor';

        res.source = 'docDefault';

        return res;

      }

      var r2 = colorToRGB(fb);

      if (r2) {

        res.rgb = r2;

        res.type = fb.typename;

        res.source = 'docDefault';

        return res;

      }

    }

  } catch (e2) {}

  // 回退 2：选中对象上的颜色

  try {

    var r3 = readSelectionColor('fill');

    if (r3) {

      res.rgb = r3;

      res.source = 'selection';

      return res;

    }

  } catch (e3) {}

  return res;

}



var APP_COLOR_CACHE = { fg: null, bg: null };



function readSelectionColor(mode) {

  var sel = app.activeDocument ? app.activeDocument.selection : null;

  if (!sel) return null;

  var found = null;



  function walk(item) {

    if (found) return;

    if (item.typename === 'PathItem') {

      var first = mode === 'stroke' ? item.strokeColor : item.fillColor;

      var rgb = colorToRGB(first);

      if (!rgb) {

        rgb = colorToRGB(mode === 'stroke' ? item.fillColor : item.strokeColor);

      }

      if (rgb) found = rgb;

    } else if (item.typename === 'CompoundPathItem') {

      var cps = item.pathItems;

      for (var i = 0; i < cps.length; i++) {

        walk(cps[i]);

        if (found) return;

      }

    } else if (item.typename === 'GroupItem') {

      var kids = item.pageItems;

      for (var j = 0; j < kids.length; j++) {

        walk(kids[j]);

        if (found) return;

      }

    }

  }



  for (var i = 0; i < sel.length; i++) {

    walk(sel[i]);

    if (found) return found;

  }

  return null;

}



function hex2(n) {

  var s = Number(n).toString(16).toUpperCase();

  return s.length < 2 ? '0' + s : s;

}



var LGM_SW_SEQ = 0;

var LGM_SW_FILES = [];

var LGM_CRC_TABLE = null;

function lgmCrc32(bytes) {

  if (!LGM_CRC_TABLE) {

    LGM_CRC_TABLE = [];

    for (var n = 0; n < 256; n++) {

      var c = n;

      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);

      LGM_CRC_TABLE[n] = c >>> 0;

    }

  }

  var crc = 0xFFFFFFFF;

  for (var i = 0; i < bytes.length; i++) crc = LGM_CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);

  return (crc ^ 0xFFFFFFFF) >>> 0;

}

function lgmU32(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]; }

function lgmChunk(type, data) {

  var body = [];

  for (var i = 0; i < 4; i++) body.push(type.charCodeAt(i));

  body = body.concat(data);

  return lgmU32(data.length).concat(body).concat(lgmU32(lgmCrc32(body)));

}

function lgmBytesToString(bytes) {

  var parts = [];

  for (var i = 0; i < bytes.length; i += 4096) parts.push(String.fromCharCode.apply(null, bytes.slice(i, i + 4096)));

  return parts.join('');

}

function makeSwatchImage(st, swW, swH) {

  var w = swW || 52, h = swH || 24;

  var raw = [];

  for (var y = 0; y < h; y++) {

    raw.push(0);

    for (var x = 0; x < w; x++) {

      var r = st.r, g = st.g, b = st.b;

      if (st.none) {

        r = 255; g = 255; b = 255;

        if (Math.abs(y * (w - 1) - x * (h - 1)) < w) { r = 217; g = 26; b = 26; }

      }

      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { r = 0; g = 0; b = 0; }

      raw.push(r & 255, g & 255, b & 255);

    }

  }

  var zlib = [0x78, 0x01];

  var pos = 0;

  while (pos < raw.length) {

    var len = Math.min(65535, raw.length - pos);

    var last = (pos + len >= raw.length) ? 1 : 0;

    zlib.push(last, len & 255, (len >> 8) & 255, (~len) & 255, ((~len) >> 8) & 255);

    for (var i = 0; i < len; i++) zlib.push(raw[pos + i]);

    pos += len;

  }

  var a = 1, b2 = 0;

  for (var i2 = 0; i2 < raw.length; i2++) { a = (a + raw[i2]) % 65521; b2 = (b2 + a) % 65521; }

  zlib = zlib.concat(lgmU32(((b2 << 16) | a) >>> 0));

  var ihdr = lgmU32(w).concat(lgmU32(h)).concat([8, 2, 0, 0, 0]);

  var png = [137, 80, 78, 71, 13, 10, 26, 10];

  png = png.concat(lgmChunk('IHDR', ihdr));

  png = png.concat(lgmChunk('IDAT', zlib));

  png = png.concat(lgmChunk('IEND', []));

  var f = new File(Folder.temp.fsName + '/lgm_sw_' + (LGM_SW_SEQ++) + '.png');

  f.encoding = 'BINARY';

  f.open('w');

  f.write(lgmBytesToString(png));

  f.close();

  var img = ScriptUI.newImage(f);

  LGM_SW_FILES.push(f);

  while (LGM_SW_FILES.length > 3) {

    var old = LGM_SW_FILES.shift();

    try { old.remove(); } catch (e) {}

  }

  return img;

}



// 竖直分隔线：生成与外框同色（RGB 75,75,75）、同粗细（1px）的纯色竖线

var LGM_DIV_SEQ = 0;

var LGM_DIV_FILES = [];

function lgmEncodeSolidPng(pw, ph, r, g, b) {

  var raw = [];

  for (var y = 0; y < ph; y++) {

    raw.push(0);

    for (var x = 0; x < pw; x++) raw.push(r & 255, g & 255, b & 255);

  }

  var zlib = [0x78, 0x01];

  var pos = 0;

  while (pos < raw.length) {

    var len = Math.min(65535, raw.length - pos);

    var last = (pos + len >= raw.length) ? 1 : 0;

    zlib.push(last, len & 255, (len >> 8) & 255, (~len) & 255, ((~len) >> 8) & 255);

    for (var i = 0; i < len; i++) zlib.push(raw[pos + i]);

    pos += len;

  }

  var a = 1, b2 = 0;

  for (var i2 = 0; i2 < raw.length; i2++) { a = (a + raw[i2]) % 65521; b2 = (b2 + a) % 65521; }

  zlib = zlib.concat(lgmU32(((b2 << 16) | a) >>> 0));

  var ihdr = lgmU32(pw).concat(lgmU32(ph)).concat([8, 2, 0, 0, 0]);

  var png = [137, 80, 78, 71, 13, 10, 26, 10];

  png = png.concat(lgmChunk('IHDR', ihdr));

  png = png.concat(lgmChunk('IDAT', zlib));

  png = png.concat(lgmChunk('IEND', []));

  var f = new File(Folder.temp.fsName + '/lgm_div_' + (LGM_DIV_SEQ++) + '.png');

  f.encoding = 'BINARY';

  f.open('w');

  f.write(lgmBytesToString(png));

  f.close();

  var img = ScriptUI.newImage(f);

  LGM_DIV_FILES.push(f);

  return img;

}

function addColorDivider(parent, divH) {

  var h = divH || 88;

  var d = parent.add('image', undefined, lgmEncodeSolidPng(1, h, 75, 75, 75));

  d.preferredSize = [1, h];

  d.alignment = ['center', 'top'];

  return d;

}

// =================================================================

// UI 主题：界面所有字体 / 字号 / 粗细 / 颜色都在这里统一修改

// Illustrator 的 statictext 只认字体族，字号和粗细会被忽略，

// 所以标题类文字由 lgmTitle 自绘，正文类控件只套用字体族和颜色

// 颜色为 [R, G, B]，取值 0~1

// =================================================================

var LGM_THEME = {

  fonts: ['Microsoft YaHei', '微软雅黑', 'SimHei', '黑体', 'dialog'],

  boldPx: 1,

  title: {

    zh: { size: 16, bold: true, color: [0.95, 0.95, 0.95] },

    en: { size: 13, bold: false, color: [0.62, 0.62, 0.62] },

    gap: 8

  },

  subtitle: {

    zh: { size: 14, bold: false, color: [0.92, 0.92, 0.92] },

    en: { size: 12, bold: false, color: [0.62, 0.62, 0.62] },

    gap: 6

  },

  body: { size: 12, color: [0.88, 0.88, 0.88] },

  input: { background: [0.2, 0.2, 0.2] },

  quickPreset: { background: [0.32, 0.32, 0.32], border: [1, 1, 1], text: [1, 1, 1], selectedFill: [1, 1, 1], selectedText: [0, 0, 0] },

  cancelButton: { background: [0.32, 0.32, 0.32], border: [0.65, 0.65, 0.65], text: [0.65, 0.65, 0.65] },

  copyright: { size: 11, color: [0.62, 0.62, 0.62] },

  alert: {

    zh: { size: 22, color: [0.93, 0.93, 0.93] },

    en: { size: 20, color: [0.93, 0.93, 0.93] }

  },

  panelMargins: [11, 10, 15, 14],

  sectionFrame: { color: [0.294, 0.294, 0.294], titleGap: 5 }

};



var LGM_FONT_CACHE = {};

function lgmThemeFont(size) {

  var key = 'r' + size;

  if (LGM_FONT_CACHE.hasOwnProperty(key)) return LGM_FONT_CACHE[key];

  var ft = null;

  for (var i = 0; i < LGM_THEME.fonts.length && !ft; i++) {

    try { ft = ScriptUI.newFont(LGM_THEME.fonts[i], 'Regular', size); } catch (e1) { ft = null; }

    if (!ft) { try { ft = ScriptUI.newFont(LGM_THEME.fonts[i], ScriptUI.FontStyle.REGULAR, size); } catch (e2) { ft = null; } }

  }

  LGM_FONT_CACHE[key] = ft;

  return ft;

}

function lgmApplyFontFamily(ctrl) {

  if (!ctrl) return;

  var type = String(ctrl.type || '');

  if (type === 'statictext' || type === 'edittext' || type === 'button' || type === 'checkbox' || type === 'radiobutton' || type === 'dropdownlist' || type === 'listbox') {

    try {

      var old = ctrl.graphics.font;

      if (old) ctrl.graphics.font = ScriptUI.newFont(LGM_THEME.fonts[0], old.style, old.size);

    } catch (e) {}

  }

  if (type === 'edittext' || type === 'dropdownlist') {

    try {

      var g = ctrl.graphics;

      g.backgroundColor = g.newBrush(g.BrushType.SOLID_COLOR, LGM_THEME.input.background);

    } catch (eBackground) {}

  }

  var kids = ctrl.children;

  if (kids) for (var i = 0; i < kids.length; i++) lgmApplyFontFamily(kids[i]);

}

function lgmBottomButtonPaint() {

  var g = this.graphics;

  var style = this.lgmConfirm ? LGM_THEME.quickPreset : LGM_THEME.cancelButton;

  var w = this.size[0], h = this.size[1], r = (h - 1) / 2;

  var cy = h / 2, lx = r + 0.5, rx = w - r - 0.5;

  var background = g.newBrush(g.BrushType.SOLID_COLOR, style.background);

  g.newPath();

  g.rectPath(0, 0, w, h);

  g.fillPath(background);

  g.newPath();

  for (var side = 0; side < 2; side++) {

    for (var i = 0; i <= 16; i++) {

      var angle = (-Math.PI / 2 + side * Math.PI) + i * Math.PI / 16;

      var x = (side === 0 ? rx : lx) + Math.cos(angle) * r;

      var y = cy + Math.sin(angle) * r;

      if (side === 0 && i === 0) g.moveTo(x, y); else g.lineTo(x, y);

    }

  }

  g.closePath();

  g.strokePath(lgmPen(g, style.border));

  var caption = String(this.text);

  var size = LGM_THEME.body.size;

  var metrics = lgmMeasure(g, caption, lgmThemeFont(size), size);

  lgmDrawText(g, caption, { size: size, bold: false, color: style.text },

    Math.round((w - metrics[0]) / 2), Math.max(0, Math.round((h - metrics[1]) / 2) - 2));

}

function lgmPen(g, color) {

  try { return g.newPen(g.PenType.SOLID_COLOR, color, 1); } catch (e) { return null; }

}

function lgmSetTextColor(ctrl, color) {

  if (!color) return;

  try { ctrl.graphics.foregroundColor = lgmPen(ctrl.graphics, color); } catch (e) {}

}

function lgmEstW(str, size) {

  var w = 0;

  for (var i = 0; i < str.length; i++) w += str.charCodeAt(i) > 255 ? size : size * 0.56;

  return Math.ceil(w);

}

// measureText 在部分版本会返回离谱的大值，超出估算太多时退回估算

function lgmMeasure(g, str, ft, size) {

  var est = lgmEstW(str, size);

  var r = [est, Math.ceil(size * 1.35)];

  try {

    var m = g.measureText(str, ft);

    if (m && m[0] > 0 && m[0] < est * 1.5) {

      r[0] = m[0];

      if (m[1] > 0 && m[1] < size * 2) r[1] = m[1];

    }

  } catch (e) {}

  return r;

}

function lgmDrawText(g, str, spec, x, y) {

  var ft = lgmThemeFont(spec.size);

  var pen = lgmPen(g, spec.color);

  if (!pen) return;

  try { if (ft) g.font = ft; } catch (e1) {}

  var passes = spec.bold ? 1 + LGM_THEME.boldPx : 1;

  for (var b = 0; b < passes; b++) {

    try { g.drawString(str, pen, x + b, y, ft); } catch (e2) {

      try { g.drawString(str, pen, x + b, y); } catch (e3) {}

    }

  }

}

// 双语标题组：中文（大、粗）+ 英文（小、灰），底部对齐；role 取 LGM_THEME 里的 title / subtitle

function lgmTitle(parent, title, role, centered, captureMetrics) {

  var spec = LGM_THEME[role];

  var sp = title.indexOf(' ');

  var zh = sp < 0 ? title : title.substring(0, sp);

  var en = sp < 0 ? '' : title.substring(sp + 1).replace('&&', '&');

  var zb = spec.zh.bold ? LGM_THEME.boldPx : 0;

  var w = lgmEstW(zh, spec.zh.size) + zb + (en ? spec.gap + lgmEstW(en, spec.en.size) : 0);

  var h = Math.ceil(spec.zh.size * 1.45);

  var p = parent.add('panel');

  try { p.margins = [0, 0, 0, 0]; } catch (eM) {}

  p.preferredSize = [w, h];

  p.minimumSize = [w, h];

  p.alignment = centered ? ['center', 'top'] : ['fill', 'top'];

  function measureTitle(g) {

    var mz = lgmMeasure(g, zh, lgmThemeFont(spec.zh.size), spec.zh.size);

    var me = en ? lgmMeasure(g, en, lgmThemeFont(spec.en.size), spec.en.size) : [0, 0];

    return { zh: mz, en: me, width: mz[0] + zb + (en ? spec.gap + me[0] : 0) };

  }

  if (captureMetrics) captureMetrics(measureTitle);

  p.onDraw = function () {

    var g = this.graphics;

    var W = w;

    try { W = this.size[0]; } catch (eS) {}

    var metrics = measureTitle(g);

    var mz = metrics.zh, me = metrics.en;

    var x = centered ? Math.max(0, Math.round((W - metrics.width) / 2)) : 0;

    lgmDrawText(g, zh, spec.zh, x, 0);

    if (en) lgmDrawText(g, en, spec.en, x + mz[0] + zb + spec.gap, Math.max(0, mz[1] - me[1]));

  };

  return p;

}

function lgmSectionHeader(panel, title) {

  panel.text = '';

  try { panel.margins = LGM_THEME.panelMargins; } catch (e) {}

  return lgmTitle(panel, title, 'title', false);

}

function lgmNotchedSection(parent, title) {

  var stack = parent.add('group');

  stack.orientation = 'stack';

  stack.margins = 0;

  stack.alignment = ['fill', 'top'];

  stack.alignChildren = ['fill', 'fill'];

  var frame = stack.add('panel');

  frame.margins = 0;

  frame.preferredSize = [1, 1];

  frame.alignment = ['fill', 'fill'];

  var content = stack.add('group');

  content.alignment = ['fill', 'fill'];

  content.orientation = 'column';

  content.margins = LGM_THEME.panelMargins;

  content.alignChildren = ['fill', 'top'];

  content.spacing = 8;

  var measureTitle;

  var header = lgmTitle(content, title, 'title', false, function (measure) { measureTitle = measure; });

  var headerExtra = title.indexOf('My Presets') >= 0 ? 6 : title.indexOf('Anchor Settings') >= 0 ? 5 : title.indexOf('Auxiliary Elements') >= 0 ? 4 : 0;

  header.preferredSize.height += headerExtra;

  header.minimumSize.height += headerExtra;

  // A container onDraw can suppress its child controls in Illustrator.

  frame.onDraw = function () {

    var g = this.graphics;

    var style = LGM_THEME.sectionFrame;

    var pen = lgmPen(g, style.color);

    if (!pen) return;

    var metrics = measureTitle(header.graphics);

    var x = content.location[0] + header.location[0] - this.location[0];

    var y = content.location[1] + header.location[1] - this.location[1];

    var left = 0.5, right = this.size[0] - 0.5, bottom = this.size[1] - 0.5;

    var top = Math.floor(y + metrics.zh[1] / 2) + 0.5;

    if (right <= left || bottom <= top) return;

    g.newPath();

    g.moveTo(Math.max(left, x - style.titleGap), top);

    g.lineTo(left, top);

    g.lineTo(left, bottom);

    g.lineTo(right, bottom);

    g.lineTo(right, top);

    g.lineTo(Math.min(right, x + metrics.width + style.titleGap), top);

    g.strokePath(pen);

  };

  return content;

}

function addColorRow(parent, title, defCol, mode, allowNone) {

  if (!mode) mode = 'fill';

  // 三块颜色区并排一行，每块内部纵向排列：标题 / 色块+HEX+透明 / 前景+背景

  // 三块不再各自成框：统一由下方「颜色设置 Color Settings」面板提供外框

  var col = parent.add('group');

  col.orientation = 'column';

  col.alignChildren = ['center', 'top'];

  // 三块等宽均分整行，块内内容水平居中

  col.alignment = ['fill', 'top'];

  col.margins = [4, 2, 4, 2];

  var colorTitle = lgmTitle(col, title, 'subtitle', true);



  var st = { r: defCol ? defCol[0] : 255, g: defCol ? defCol[1] : 255, b: defCol ? defCol[2] : 255, none: !defCol };

  var noBox = null;

  // RGB 三个数值输入框已按需求移除，颜色数值统一由 HEX 输入框与前景/背景取色按钮维护



  var line1 = col.add('group');

  line1.orientation = 'row';

  line1.alignChildren = ['left', 'center'];

  line1.spacing = 6;



  var sw = line1.add('image', undefined, makeSwatchImage(st, 24, 24));

  sw.preferredSize = [24, 24];

  sw.alignment = ['left', 'center'];



  var hexText = line1.add('edittext', undefined, '');

  hexText.preferredSize = [62, 22];

  hexText.alignment = ['left', 'center'];



  var opacityRow = col.add('group');

  opacityRow.orientation = 'row';

  opacityRow.alignChildren = ['left', 'center'];

  opacityRow.spacing = 6;

  var opacityLabel = opacityRow.add('statictext', undefined, '不透明度');

  opacityLabel.preferredSize = [48, 22];

  opacityLabel.alignment = ['left', 'center'];

  var opacitySlider = opacityRow.add('slider', undefined, 100, 0, 100);

  opacitySlider.preferredSize = [44, 18];

  var opacityValue = opacityRow.add('edittext', undefined, '100%');

  opacityValue.preferredSize = [38, 22];

  opacityValue.alignment = ['center', 'center'];

  opacitySlider.onChanging = function () {

    opacityValue.text = String(Math.round(opacitySlider.value)) + '%';

  };

  opacityValue.onChange = function () {

    var value = parseFloat(String(opacityValue.text).replace('%', ''));

    if (isNaN(value)) value = 100;

    value = Math.max(0, Math.min(100, value));

    opacitySlider.value = value;

    opacityValue.text = String(Math.round(value)) + '%';

  };



  var line2 = col.add('group');

  line2.orientation = 'row';

  line2.alignChildren = ['left', 'center'];

  line2.spacing = 8;



  var swKey = st.none ? 'none' : st.r + ',' + st.g + ',' + st.b;



  function hexString() {

    return '#' + hex2(st.r) + hex2(st.g) + hex2(st.b);

  }



  // 透明时输入框留空；有颜色时回填规范化的 HEX，避免打断正在输入的内容

  function syncHexText() {

    if (st.none) {

      if (String(hexText.text) !== '') hexText.text = '';

      return;

    }

    var want = hexString();

    var cur = String(hexText.text).replace(/^\s+|\s+$/g, '');

    if (cur.toUpperCase() !== want.toUpperCase()) hexText.text = want;

  }



  function paint() {

    syncHexText();

    var key = st.none ? 'none' : st.r + ',' + st.g + ',' + st.b;

    if (key !== swKey) {

      swKey = key;

      try { sw.image = makeSwatchImage(st, 24, 24); } catch (e) {}

    }

    try { if (col.window.visible) col.window.update(); } catch (e) {}

  }



  var silentFill = false;



  var sync = function () {

    if (silentFill) return;

    paint();

  };



  // 解析 HEX 输入：#RRGGBB / RRGGBB / #RGB；空返回 null，非法返回 false

  function parseHexInput(t) {

    t = String(t).replace(/^\s+|\s+$/g, '');

    if (!t) return null;

    if (t.charAt(0) === '#') t = t.substring(1);

    if (/^[0-9a-fA-F]{3}$/.test(t)) {

      t = t.charAt(0) + t.charAt(0) + t.charAt(1) + t.charAt(1) + t.charAt(2) + t.charAt(2);

    }

    if (!/^[0-9a-fA-F]{6}$/.test(t)) return false;

    return [

      parseInt(t.substring(0, 2), 16),

      parseInt(t.substring(2, 4), 16),

      parseInt(t.substring(4, 6), 16)

    ];

  }



  var hexSync = function () {

    if (silentFill) return;

    var c = parseHexInput(hexText.text);

    if (c === null || c === false) return;

    silentFill = true;

    st.none = false;

    if (noBox) noBox.value = false;

    st.r = c[0];

    st.g = c[1];

    st.b = c[2];

    silentFill = false;

    paint();

  };

  hexText.onChanging = hexSync;

  hexText.onChange = hexSync;



  function applyColor(c, isNone) {

    silentFill = true;

    if (isNone) {

      st.none = true;

      if (noBox) noBox.value = true;

    } else {

      st.none = false;

      if (noBox) noBox.value = false;

      st.r = c[0];

      st.g = c[1];

      st.b = c[2];

    }

    silentFill = false;

    paint();

  }



  sw.addEventListener('click', function () {

    var selectedColor = app.showColorPicker(colorFromRGBArray([st.r, st.g, st.b]));

    if (!selectedColor) return;

    var rgb = colorToRGB(selectedColor);

    if (rgb) applyColor(rgb, false);

  });



  function pickFromApp(which, label) {

    var r = readAppColor(which);

    if (!r.none && !r.rgb) {

      var cache = which === 'bg' ? APP_COLOR_CACHE.bg : APP_COLOR_CACHE.fg;

      if (cache && (cache.none || cache.rgb)) r = cache;

    }

    if (r.none) {

      if (allowNone) {

        applyColor(null, true);

        return;

      }

      alert(label + '为「无」，当前颜色行不支持透明。');

      return;

    }

    if (!r.rgb) {

      alert('无法读取' + label + '。\n颜色类型：' + r.type + '\n\n请在工具栏把' + label + '设为纯色（RGB / CMYK / 灰度）或「无」，然后再点一次。');

      return;

    }

    APP_COLOR_CACHE[which] = r;

    applyColor(r.rgb, false);

  }



  var btnFG = line2.add('button', undefined, '前景色');

  btnFG.preferredSize = [67, 22];

  btnFG.onClick = function () {

    pickFromApp('fg', '前景色');

  };



  var btnBG = line2.add('button', undefined, '背景色');

  btnBG.preferredSize = [67, 22];

  btnBG.onClick = function () {

    pickFromApp('bg', '背景色');

  };



  paint();



  return {

    controlsRow: line1,

    colorTitle: colorTitle,

    colorColumn: col,

    buttonsRow: line2,

    opacitySlider: opacitySlider,

    opacityValue: opacityValue,

    getOpacity: function () { return Math.max(0, Math.min(100, Number(opacitySlider.value))); },

    get: function () {

      if (st.none) return allowNone ? null : [0, 0, 0];

      sync();

      if (st.none) return null;

      return [st.r, st.g, st.b];

    },

    set: function (c) {

      if ((c === null || c === undefined) && !allowNone) c = [0, 0, 0];

      if (c === null || c === undefined) {

        st.none = true;

        if (noBox) noBox.value = true;

        paint();

        return;

      }

      st.none = false;

      if (noBox) noBox.value = false;

      st.r = c[0];

      st.g = c[1];

      st.b = c[2];

      paint();

    },

  };

}



// ---------------- 预设存取 ----------------

function lgmDiagLog(msg) {

  try {

    var lf = new File(Folder.temp.fsName + '/lgm_font_diag.txt');

    lf.encoding = 'UTF-8';

    lf.open('a');

    lf.writeln((new Date()).toString() + ' ' + msg);

    lf.close();

  } catch (eLG) {}

}



function lgmMakeFont(pt) {

  var cands = [['SimHei', 'Regular'], ['SimHei', 'REGULAR'], ['Microsoft YaHei', 'Regular'], ['dialog', 'Regular']];

  for (var i = 0; i < cands.length; i++) {

    var ft = null;

    try { ft = ScriptUI.newFont(cands[i][0], cands[i][1], pt); } catch (eF1) { ft = null; }

    if (ft) {

      try { ft.size = pt; } catch (eF2) {}

      var nm = '?';

      try { nm = String(ft.name); } catch (eF3) {}

      var sz = '?';

      try { sz = ft.size; } catch (eF4) {}

      lgmDiagLog('FONT_OK ' + cands[i][0] + '/' + cands[i][1] + ' want=' + pt + ' name=' + nm + ' size=' + sz);

      return ft;

    }

    lgmDiagLog('FONT_FAIL ' + cands[i][0] + '/' + cands[i][1] + ' want=' + pt);

  }

  return null;

}



function showNoSelectionAlert() {

  var dlg = new Window('dialog', 'Logo Grid Master 1.0');

  dlg.orientation = 'column';

  dlg.alignChildren = ['fill', 'top'];

  dlg.margins = [22, 18, 22, 20];

  dlg.spacing = 8;



  // 中英文两行改为自绘文字：Illustrator 的 statictext 会忽略 graphics.font，字号设了也不生效

  var textBox = dlg.add('panel');

  textBox.alignment = ['fill', 'top'];

  textBox.alignChildren = ['fill', 'top'];

  try { textBox.margins = [0, 0, 0, 0]; } catch (eTBmg) {}

  try { textBox.preferredSize = [340, 92]; } catch (eTBsz) {}

  try { textBox.minimumSize = [340, 92]; } catch (eTBmn) {}

  try {

    var tbSpacer = textBox.add('spacer');

    tbSpacer.preferredSize = [1, 92];

  } catch (eTBsp) {}

  textBox.onDraw = function () {

    var g = this.graphics;

    var wpx = this.size[0];

    var cx = 0;

    try { cx = this.size[0]; } catch (eSz) {}

    var pen = null;

    pen = lgmPen(g, LGM_THEME.alert.zh.color);

    var penEN = lgmPen(g, LGM_THEME.alert.en.color) || pen;

    var f22 = null;

  f22 = lgmThemeFont(LGM_THEME.alert.zh.size);

  var tCN = '请先选择物体！';

  var tEN = 'Please select artwork!';

  var fEN = null;

  fEN = lgmThemeFont(LGM_THEME.alert.en.size);

  var fsz = LGM_THEME.alert.zh.size;

  var fszEN = LGM_THEME.alert.en.size;

  function lgmTextW(s, fnt, size) {

    var est = 0, i, c;

    for (i = 0; i < s.length; i++) {

      c = s.charCodeAt(i);

      est += (c > 255) ? size * 0.9 : size * 0.52;

    }

    var w = est;

    try {

      if (fnt) { g.font = fnt; }

      var m = g.measureText(s, fnt);

      if (m && m[0] > 0 && m[0] < est) { w = m[0]; }

    } catch (eM) {}

    return w;

  }

  var xCN = Math.max(0, (cx - lgmTextW(tCN, f22, fsz)) / 2);

  var xEN = Math.max(0, (cx - lgmTextW(tEN, fEN, fszEN)) / 2);

  if (pen) {

    try { if (f22) { g.font = f22; } } catch (eF1) {}

    try { g.drawString(tCN, pen, xCN, 23); } catch (eD1) {}

    try { if (fEN) { g.font = fEN; } } catch (eF2) {}

    try { g.drawString(tEN, penEN, xEN, 55); } catch (eD2) {}

  }

  };

  try { lgmDiagLog('DRAWTEXT mode=onDraw size=22'); } catch (eDL) {}



  var btnRow = dlg.add('group');

  btnRow.alignment = ['fill', 'top'];

  btnRow.alignChildren = ['center', 'center'];

  btnRow.margins = [0, 8, 0, 15];

  var ok = btnRow.add('button', undefined, '确定');

  ok.preferredSize = [96, 26];

  ok.onClick = function () { dlg.close(1); };



  var copyRow = dlg.add('group');

  copyRow.alignment = ['fill', 'top'];

  copyRow.alignChildren = ['center', 'center'];

  copyRow.margins = [0, 4, 0, 0];

  try { copyRow.preferredSize = [0, 16]; } catch (eCPsz) {}

  var copyTxt = copyRow.add('statictext', undefined, '\u00A9 2026 \u5FD9\u788C\u7684\u6C64\u59C6_BusyTom Design');

  copyTxt.justify = 'center';

  copyTxt.alignment = ['center', 'center'];

  try { copyTxt.preferredSize = [340, 18]; } catch (eCPsz2) {}

  try {

    copyTxt.graphics.font = lgmThemeFont(LGM_THEME.copyright.size);

  } catch (eCP) {}

  lgmSetTextColor(copyTxt, LGM_THEME.copyright.color);



  bindCopyrightLink(copyTxt, dlg);

  bindCopyrightLink(copyRow, null);



  try { dlg.center(); } catch (eC) {}

  lgmApplyFontFamily(dlg);

  dlg.show();

}



function promptPresetName(defName) {

  var dlg = new Window('dialog', '保存预设');

  dlg.orientation = 'column';

  dlg.alignChildren = ['fill', 'top'];

  dlg.margins = 16;

  dlg.spacing = 10;

  dlg.add('statictext', undefined, '给这套设置起个名字（同名会覆盖）：');

  var et = dlg.add('edittext', undefined, defName);

  et.characters = 24;

  var g = dlg.add('group');

  g.alignment = ['right', 'top'];

  g.spacing = 8;

  var cb = g.add('button', undefined, '取消');

  var ob = g.add('button', undefined, '确定');

  ob.onClick = function () {

    dlg.close(1);

  };

  cb.onClick = function () {

    dlg.close(0);

  };

  lgmApplyFontFamily(dlg);

  if (dlg.show() !== 1) return null;

  var nm = String(et.text).replace(/^\s+|\s+$/g, '');

  if (!nm || nm === '__last__') return null;

  return nm;

}



function showSettingsDialog(current, defaults) {

  var CONFIG = lgmCopySettings(current);

  var CONFIG_DEFAULT = defaults;

  // 模态对话框期间偶尔读不到 app 颜色，先缓存一份

  APP_COLOR_CACHE.fg = readAppColor('fg');

  APP_COLOR_CACHE.bg = readAppColor('bg');

  var stored = readPresets();

  var last = null;

  for (var i = 0; i < stored.length; i++) {

    if (stored[i].name === '__last__') last = stored[i];

  }

  var init = {

    fill: last ? last.fill : CONFIG.sqFill,

    stroke: last ? last.stroke : CONFIG.sqStroke,

    line: last ? last.line : CONFIG.lineColor,

    fillOpacity: last && last.fillOpacity !== undefined ? last.fillOpacity : CONFIG.fillOpacity,

    strokeOpacity: last && last.strokeOpacity !== undefined ? last.strokeOpacity : CONFIG.strokeOpacity,

    lineOpacity: last && last.lineOpacity !== undefined ? last.lineOpacity : CONFIG.lineOpacity,

    size: last ? last.size : CONFIG.sqSize,

    strokeW: last ? last.strokeW : CONFIG.sqStrokeW,

    showSquares: last ? last.showSquares !== false : true,

    shape: last && last.shape ? last.shape : 'circle',

    showArcs: last && last.showArcs !== undefined ? last.showArcs === true : CONFIG.showArcs,

    curveCircle: last && last.curveCircle !== undefined ? last.curveCircle === true : CONFIG_DEFAULT.curveCircle,

    showGrid: last && last.showGrid !== undefined ? last.showGrid === true : CONFIG_DEFAULT.showGrid,

    showDim: last && last.showDim !== undefined ? last.showDim === true : CONFIG_DEFAULT.showDim,

  isoGrid: last && last.isoGrid !== undefined ? last.isoGrid === true : CONFIG_DEFAULT.isoGrid,

    unit: last && !isNaN(parseInt(last.unit, 10)) ? parseInt(last.unit, 10) : 0,

  };



  var win = new Window('dialog', 'Logo Grid Master 1.0');

  win.orientation = 'column';

  win.alignChildren = ['fill', 'top'];

  win.margins = [14, 16, 14, 14];

  win.spacing = 12;



  var dd = null;

  var userPresets = [];

  var fillRow = null;

  var strokeRow = null;

  var lineRow = null;

  var sizeField = null;

  var wField = null;

  var showSqBox = null;

  var showArcBox = null;

  var showCurveCircleBox = null;

  var showGridBox = null;

  var showDimBox = null;

  var showIsoBox = null;



  // 单位表：界面按所选单位显示，内部（CONFIG / 预设）一律以 pt 存储

  var UNIT_LIST = [

    { label: '像素 Pixels', factor: 1 },

    { label: '毫米 mm', factor: 2.834645669291339 },

    { label: '厘米 cm', factor: 28.34645669291339 },

    { label: '英寸 inch', factor: 72 },

    { label: '点 pt', factor: 1 },

    { label: '派卡 pc', factor: 12 },

  ];

  var unitIndex = init.unit >= 0 && init.unit < UNIT_LIST.length ? init.unit : 0; // 默认单位：像素



  var curFactor = function () {

    var f = UNIT_LIST[unitIndex].factor;

    return f > 0 ? f : 1;

  };

  var pt2ui = function (v) {

    return Math.round((v / curFactor()) * 1000) / 1000;

  };

  var ui2pt = function (v) {

    return v * curFactor();

  };

  var readSizePt = function () {

    var v = parseFloat(sizeField.text);

    if (isNaN(v) || v <= 0) return CONFIG.sqSize;

    return ui2pt(v);

  };

  var readStrokePt = function () {

    var v = parseFloat(wField.text);

    if (isNaN(v) || v < 0) return CONFIG.sqStrokeW;

    return ui2pt(v);

  };



  // 界面统一使用系统黑体（SimHei 优先，缺失时依次回退）

  var applyUiFont = function (ctrl) {

    if (!ctrl) return;

    if (!ctrl.parent || ctrl.type === 'window' || ctrl.type === 'dialog' || ctrl.type === 'palette') lgmApplyFontFamily(ctrl);

    var tp = '';

    try {

      tp = String(ctrl.type || '');

    } catch (eT) {

      tp = '';

    }

    var kids = null;

    try {

      kids = ctrl.children;

    } catch (e2) {

      kids = null;

    }

    if (tp === 'window') {

      // 窗口本体不换字体：一旦整个窗口换成 SimHei，下拉弹层首次展开时

      // 行高按尚未初始化的字体度量算，会整片空白，关掉再点一次才正常

      if (kids) {

        for (var wk = 0; wk < kids.length; wk++) applyUiFont(kids[wk]);

      }

      return;

    }

    if (tp === 'statictext' || tp === 'checkbox') lgmSetTextColor(ctrl, LGM_THEME.body.color);

    if (kids) {

      for (var k = 0; k < kids.length; k++) applyUiFont(kids[k]);

    }

  };



  // 形状索引与形状值互转（0 方块 / 1 圆 / 2 菱形）

  var shapeFromIndex = function (si) {

    return si === 1 ? 'circle' : si === 2 ? 'diamond' : 'square';

  };

  var indexFromShape = function (sh) {

    return sh === 'circle' ? 1 : sh === 'diamond' ? 2 : 0;

  };



  // 单位与形状保留下拉菜单形态

  var SHAPE_LABELS = ['方块 Square', '圆形 Circle', '菱形 Diamond'];

  var shapeIndexCur = 0;

  var ddShape = null;

  var ddUnit = null;

  var saveCurrentSettings = null;  var confirmedShapeValue = null;

  var shortName = function (s) {

    var t = String(s || '');

    var sp = t.indexOf(' ');

    return sp > 0 ? t.substring(0, sp) : t;

  };

  var setShapeIndex = function (ni) {

    shapeIndexCur = ni;

    try {

      if (ddShape && !(ddShape.selection && ddShape.selection.index === ni)) ddShape.selection = ddShape.items[ni]; ddShape.refresh();

    } catch (eMS) {}

    try { syncShowLabel(); } catch (eSS) {}

  };



  // 复选框文案固定为"显示锚点 Points"，不再随锚点样式联动

  var syncShowLabel = function () {

    if (!showSqBox) return;

    var nextLabel = '显示锚点 Show Anchor Points';

    if (showSqBox.text === nextLabel) return;

    showSqBox.text = nextLabel;

    try { if (sizePanel) sizePanel.layout.layout(true); } catch (eSY) {}

    try { if (auxPanel) auxPanel.layout.layout(true); } catch (eAY) {}

  };



  // 窗口级不绑定自定义字体：整个窗口换成 SimHei 后，下拉弹层首次展开

  // 会按未初始化的字体度量算行高，整块空白。字体统一在控件自身上设置



  var mPanel = lgmNotchedSection(win, '我的预设 My Presets');



  // 预设行：左侧「预设 + 另存为 + 删除 + 恢复默认设置」，整体左对齐

  var preRow = mPanel.add('group');

  preRow.orientation = 'row';

  preRow.alignChildren = ['left', 'center'];

  preRow.alignment = ['fill', 'top'];

  preRow.spacing = 6;



  var preLbl = preRow.add('statictext', undefined, '预设 Preset');

  preLbl.preferredSize = [76, 24];

  // 预设控件：有预设时是展开的列表（不用下拉弹层，弹层会整块空白），无预设时切换为可输入预设名字的输入框

  var preBox = preRow.add('group');

  preBox.orientation = 'stack';

  preBox.alignChildren = ['left', 'center'];

  // 预设框宽度：右缘与下方「描边粗细 Stroke Width」输入框右缘对齐

  // 描边粗细行：标签 140 + 间距 6 + 输入框 80 = 226；预设行左侧标签 76 + 间距 6 = 82，故框宽 144

  var PRESET_BOX_W = 130.6666666667;

  preBox.preferredSize = [PRESET_BOX_W, 24];

  dd = preBox.add('dropdownlist');

  dd.preferredSize = [PRESET_BOX_W, 24];

  var presetNameEdit = preBox.add('edittext');

  presetNameEdit.preferredSize = [PRESET_BOX_W, 24];

  presetNameEdit.helpTip = '输入预设名字后点“另存为”保存';

  var preSaveGap = preRow.add('statictext', undefined, '');

  preSaveGap.preferredSize = [14, 24];

  var saveBtn = preRow.add('button', undefined, '保存 Save');

  saveBtn.preferredSize.height = 24;

  var delBtn = preRow.add('button', undefined, '删除 Delete');

  var presetButtonFont = lgmThemeFont(LGM_THEME.body.size);

  var presetButtonPadding = 20 / 1.5;

  saveBtn.preferredSize = [Math.ceil(lgmMeasure(saveBtn.graphics, saveBtn.text, presetButtonFont, LGM_THEME.body.size)[0] + presetButtonPadding), 24];

  delBtn.preferredSize = [Math.ceil(lgmMeasure(delBtn.graphics, delBtn.text, presetButtonFont, LGM_THEME.body.size)[0] + presetButtonPadding), 24];

  var restoreBtn = preRow.add('button', undefined, '恢复默认设置');

  restoreBtn.preferredSize = [100, 24];



  // 依据是否有预设，切换“下拉 / 输入框”两种形态

  var defaultPresetName = function () {

    return '预设' + (userPresets.length + 1);

  };

  var syncPresetMode = function () {

    var has = userPresets.length > 0;

    try { preBox.preferredSize = [PRESET_BOX_W, 24]; } catch (ePB) {}

    try {

      dd.visible = has;

    } catch (e1) {

      if (has) dd.show(); else dd.hide();

    }

    try {

      presetNameEdit.visible = !has;

    } catch (e2) {

      if (has) presetNameEdit.hide(); else presetNameEdit.show();

    }

    if (!has) presetNameEdit.text = defaultPresetName();

    delBtn.enabled = has;

    try {

      preBox.layout.layout(true);

    } catch (e3) {}

    try {

      win.layout.layout(true);

    } catch (e4) {}

  };



  var applyPreset = function (p) {

    if (p.unit !== undefined && p.unit >= 0 && p.unit < UNIT_LIST.length) {

      unitIndex = p.unit;

      ddUnit.selection = ddUnit.items[unitIndex]; ddUnit.refresh();

    }

    fillRow.set(p.fill);

    strokeRow.set(p.stroke);

    lineRow.set(p.line);

    sizeField.text = String(pt2ui(p.size));

    wField.text = String(pt2ui(p.strokeW));

    if (showSqBox && p.showSquares !== undefined) showSqBox.value = p.showSquares !== false;

    if (p.shape) setShapeIndex(indexFromShape(p.shape));

    if (showArcBox && p.showArcs !== undefined) showArcBox.value = p.showArcs === true;

  if (showCurveCircleBox) showCurveCircleBox.value = p.curveCircle === true;

  if (showGridBox) showGridBox.value = p.showGrid !== false;

  if (showDimBox) showDimBox.value = p.showDim === true;

  if (showIsoBox) showIsoBox.value = p.isoGrid === true;

  };



  var refreshList = function (selectName) {

    userPresets = [];

    var all = readPresets();

    for (var a = 0; a < all.length; a++) {

      if (all[a].name !== '__last__') userPresets.push(all[a]);

    }

    try {

      dd.removeAll();

    } catch (e) {}

    dd.add('item', '(选择预设)');

    for (var b = 0; b < userPresets.length; b++) dd.add('item', userPresets[b].name);

    dd.selection = 0;

    if (selectName) {

      for (var c = 0; c < userPresets.length; c++) {

        if (userPresets[c].name === selectName) {

          dd.selection = c + 1;

          break;

        }

      }

    }

    syncPresetMode();

  };



  dd.onChange = function () {

    var sel = dd.selection;

    if (!sel) return;

    var idx = sel.index;

    if (idx >= 1 && idx - 1 < userPresets.length) applyPreset(userPresets[idx - 1]);

  };



  var currentAsPreset = function (name) {

    return {

      name: name,

      fill: fillRow.get(),

      stroke: strokeRow.get(),

      line: lineRow.get(),

      size: readSizePt(),

      strokeW: readStrokePt(),

      showSquares: showSqBox ? !!showSqBox.value : true,

      shape: shapeFromIndex(shapeIndexCur),

      showArcs: showArcBox ? !!showArcBox.value : false,

    curveCircle: showCurveCircleBox ? !!showCurveCircleBox.value : false,

    showGrid: showGridBox ? showGridBox.value !== false : true,

    showDim: showDimBox ? !!showDimBox.value : false,

    isoGrid: showIsoBox ? !!showIsoBox.value : false,

      unit: unitIndex,

    };

  };



  saveBtn.onClick = function () {

    var nm;

    if (userPresets.length === 0) {

      nm = String(presetNameEdit.text === undefined ? '' : presetNameEdit.text).replace(/^\s+|\s+$/g, '');

      if (!nm) nm = defaultPresetName();

    } else {

      nm = promptPresetName('预设' + (userPresets.length + 1));

      if (!nm) return;

    }

    var picked = currentAsPreset(nm);

    var all = readPresets();

    var out = [];

    var replaced = false;

    for (var a = 0; a < all.length; a++) {

      if (all[a].name === nm) {

        out.push(picked);

        replaced = true;

      } else {

        out.push(all[a]);

      }

    }

    if (!replaced) out.push(picked);

    if (!writePresets(out)) {

      alert('预设保存失败：脚本目录与用户目录均不可写。');

      return;

    }

    refreshList(nm);

  };



  delBtn.onClick = function () {

    var sel = dd.selection;

    var idx = sel ? sel.index : 0;

    if (!idx || idx < 1) {

      alert('请先在下拉列表中选择要删除的预设。');

      return;

    }

    var nm = userPresets[idx - 1].name;

    var all = readPresets();

    var out = [];

    for (var a = 0; a < all.length; a++) {

      if (all[a].name !== nm) out.push(all[a]);

    }

    writePresets(out);

    refreshList(null);

  };



  var sizePanel = lgmNotchedSection(win, '锚点设置 Anchor Settings');



  var rowUnit = sizePanel.add('group');

  rowUnit.orientation = 'row';

  rowUnit.alignChildren = ['left', 'center'];

  rowUnit.alignment = ['fill', 'center'];

  rowUnit.spacing = 6;

  var unitLbl = rowUnit.add('statictext', undefined, '单位 Unit');

  unitLbl.preferredSize = [70, 24];

  var unitLabels = [];

  for (var ul = 0; ul < UNIT_LIST.length; ul++) unitLabels.push(UNIT_LIST[ul].label);

  // 通用自定义下拉：外观保持一致，选中状态由脚本直接管理。

  var createReliableDropdown = function (parent, labels, width) {

    var btn = parent.add('button', undefined, '');

    btn.preferredSize = [width, 24];

    try { btn.justify = 'left'; } catch (eJustify) {}

    var api = { items: [], selection: null, onChange: null, preferredSize: btn.preferredSize, btn: btn };

    for (var i = 0; i < labels.length; i++) api.items.push({ index: i, text: labels[i] });

    api.refresh = function () {

      if (api.selection) btn.text = api.selection.text + '  ▼';

    };

    btn.onClick = function () {

      if (!api.selection) return;

      var popup = new Window('dialog', '', undefined, { borderless: true });

      popup.margins = 0;

      popup.spacing = 0;

      popup.preferredSize = [width, labels.length * 24];

      popup.minimumSize = [width, labels.length * 24];

      popup.maximumSize = [width, labels.length * 24];

      var commitIndex = function (index) {

        api.selection = api.items[index];

        api.refresh();

        if (api === ddShape) {

          confirmedShapeValue = api.selection.text.indexOf('Circle') >= 0 ? 'circle' : api.selection.text.indexOf('Diamond') >= 0 ? 'diamond' : 'square';

          CONFIG.sqShape = confirmedShapeValue;

        }

        popup.close(1);

        if (typeof api.onChange === 'function') api.onChange();

      };

      for (var i = 0; i < labels.length; i++) {

        (function (index) {

          var option = popup.add('button', [0, index * 24, width, (index + 1) * 24], labels[index]);

          option.onClick = function () { commitIndex(index); };

        })(i);

      }

      var menuH = labels.length * 24;

      var isShapeMenu = (labels.length === 3 && labels[1].indexOf('Circle') >= 0);

      var anchor = null;

      try { anchor = btn.windowBounds; } catch (eWB) { anchor = null; }

      var wl = win.location;

      var px, py, upTop = null;

      if (anchor) {

        px = anchor.left + wl[0];

        py = anchor.bottom + wl[1];

        upTop = anchor.top + wl[1] - menuH;

      } else {

        px = wl[0] + (isShapeMenu ? 550 : 155);

        py = wl[1] + (isShapeMenu ? 250 : 200);

      }

      try {

        var scr = $.screens[0];

        if (px + width > scr.right) { px = scr.right - width; }

        if (px < scr.left) { px = scr.left; }

        if (py + menuH > scr.bottom) {

          py = (upTop !== null) ? upTop : (py - menuH);

          if (py < scr.top) { py = scr.top; }

        }

      } catch (eSC) {}

      popup.location = [px, py];

      lgmApplyFontFamily(popup);

      popup.show();

    };    return api;

  };

  ddUnit = createReliableDropdown(rowUnit, unitLabels, 136.6666666667);

  // 仅指定宽度，高度由原生控件计算，避免首次展开时弹窗重复缩放。

  ddUnit.preferredSize = [136.6666666667, 24];

  // 立即设置初始选中项，避免首次打开时显示多余选项

  try {

    ddUnit.selection = ddUnit.items[unitIndex]; ddUnit.refresh();

  } catch (eUS) {}

  var unitGap = rowUnit.add('statictext', undefined, '');

  unitGap.alignment = ['fill', 'center'];

  unitGap.preferredSize = [0, 1];

  var sizeLbl = rowUnit.add('statictext', undefined, '锚点直径 Anchor Diameter');

  sizeLbl.preferredSize = [154, 24];

  var sizeField = rowUnit.add('edittext', undefined, String(pt2ui(init.size)));

  sizeField.preferredSize = [88, 24];

  // 锁定宽度不自适应伸展，行内剩余空间交给弹性占位，保证下一列“锚点形状”能与之严格对齐

  sizeField.alignment = ['left', 'center'];

  var applyUnitIndex = function (ni) {

    if (ni === unitIndex) return;

    var oldF = UNIT_LIST[unitIndex].factor;

    var sv = parseFloat(sizeField.text);

    var wv = parseFloat(wField.text);

    var sPt = isNaN(sv) || sv <= 0 ? null : sv * oldF;

    var wPt = isNaN(wv) || wv < 0 ? null : wv * oldF;

    unitIndex = ni;

    if (sPt !== null) sizeField.text = String(pt2ui(sPt));

    if (wPt !== null) wField.text = String(pt2ui(wPt));

    try {

      if (!(ddUnit.selection && ddUnit.selection.index === ni)) ddUnit.selection = ddUnit.items[ni]; ddUnit.refresh();

    } catch (eDS) {}

  };

  ddUnit.onChange = function () {

    try {

      applyUnitIndex(ddUnit.selection ? ddUnit.selection.index : 0);

    } catch (eUC) {}

  };



  var rowDia = sizePanel.add('group');

  rowDia.orientation = 'row';

  rowDia.alignChildren = ['left', 'center'];

  rowDia.alignment = ['fill', 'center'];

  rowDia.spacing = 6;

  var swLbl2 = rowDia.add('statictext', undefined, '描边粗细 Stroke Width');

  swLbl2.preferredSize = [140, 24];

  wField = rowDia.add('edittext', undefined, String(pt2ui(init.strokeW)));

  wField.preferredSize = [66.6666666667, 24];

  wField.alignment = ['left', 'center'];

  var diaGap = rowDia.add('statictext', undefined, '');

  diaGap.alignment = ['fill', 'center'];

  diaGap.preferredSize = [0, 1];

  var shapeLbl = rowDia.add('statictext', undefined, '锚点形状 Anchor Shape');

  shapeLbl.preferredSize = [134, 24];

  ddShape = createReliableDropdown(rowDia, SHAPE_LABELS, 108);

  ddShape.preferredSize = [108, 24];

  try { ddShape.btn.preferredSize = [108, 24]; } catch (eDSP) {}

  // 锁定为固定宽度，避免被行内剩余空间拉伸后又超出输入框左缘

  try { ddShape.btn.alignment = ['left', 'center']; } catch (eDSA) {}

  // 立即设置初始选中项，避免首次打开时显示多余选项

  try {

    ddShape.selection = ddShape.items[1]; ddShape.refresh();

  } catch (eSI) {}

  ddShape.onChange = function () {

    try {

      var chosenText = ddShape.selection ? String(ddShape.selection.text) : SHAPE_LABELS[0];

      shapeIndexCur = chosenText.indexOf('Circle') >= 0 ? 1 : chosenText.indexOf('Diamond') >= 0 ? 2 : 0;

      confirmedShapeValue = chosenText.indexOf('Circle') >= 0 ? 'circle' : chosenText.indexOf('Diamond') >= 0 ? 'diamond' : 'square';

      // 只改文字，不重排面板，避免原生 DropDownList 被布局销毁。

      syncShowLabel();

      if (saveCurrentSettings) saveCurrentSettings(); // 选择后立即写入最后设置

    } catch (eSC) {}

  };

  setShapeIndex(1);

  // 第二块独立线框面板：曲率圆 / 网格 / 尺寸标注 / 显示锚点 / 等轴测斜线网格 属于辅助元素，与上方锚点设置各成一框

  var auxPanel = lgmNotchedSection(win, '辅助元素 Auxiliary Elements');

  var optionGap = lgmMeasure(auxPanel.graphics, '汉汉汉汉', lgmThemeFont(LGM_THEME.body.size), LGM_THEME.body.size)[0];

  var rowShow = auxPanel.add('group');

  rowShow.margins = [0, 0, 0, 0];

  rowShow.orientation = 'row';

  rowShow.alignChildren = ['left', 'center'];

  rowShow.spacing = optionGap;

  showCurveCircleBox = rowShow.add('checkbox', undefined, '曲率圆 Curvature Circles');

  showCurveCircleBox.preferredSize.height = 22;

  showCurveCircleBox.value = init.curveCircle === true;

  showGridBox = rowShow.add('checkbox', undefined, '网格 Grid');

  showGridBox.preferredSize.height = 22;

  showGridBox.value = init.showGrid !== false;

  showDimBox = rowShow.add('checkbox', undefined, '尺寸标注 Dimensions');

  showDimBox.preferredSize.height = 22;

  showDimBox.value = init.showDim === true;

  var rowShowIso = auxPanel.add('group');

  rowShowIso.margins = [0, 2, 0, 0];

  rowShowIso.orientation = 'row';

  rowShowIso.alignChildren = ['left', 'center'];

  rowShowIso.spacing = optionGap;

  showSqBox = rowShowIso.add('checkbox', undefined, '显示锚点 Show Anchor Points');

  showSqBox.preferredSize.height = 22;

  showSqBox.value = init.showSquares;

  showIsoBox = rowShowIso.add('checkbox', undefined, '等轴测网格 Isometric Grid');

  showIsoBox.preferredSize.height = 22;

  showIsoBox.value = init.isoGrid === true;

  showIsoBox.helpTip = '勾选后在曲率圆状态下额外生成竖线 + 30° + 150° 三向斜线网格';

  showArcBox = rowShowIso.add('checkbox', undefined, '方块辅助线 Arcs');

  showArcBox.preferredSize = [0, 22];

  showArcBox.value = false;

  showArcBox.visible = false;

  syncShowLabel();



  // 底部三块颜色归为一组：原生标题面板，标题骑线，与上方各框保持一致

  var colorPanel = lgmNotchedSection(win, '颜色设置 Color Settings');



  var colorDividers = [];

  var colorCols = colorPanel.add('group');

  colorCols.orientation = 'row';

  colorCols.alignChildren = ['fill', 'top'];

  colorCols.alignment = ['fill', 'top'];

  colorCols.spacing = 8;



  fillRow = addColorRow(colorCols, '填充色 Fill Color', init.fill, 'fill', true);

  // 三块颜色内容之间的竖直分隔线（与外框同色同粗细）

  colorDividers.push(addColorDivider(colorCols, 88));

  strokeRow = addColorRow(colorCols, '描边色 Stroke Color', init.stroke, 'stroke', true);

  colorDividers.push(addColorDivider(colorCols, 88));

  lineRow = addColorRow(colorCols, '辅助线 Guide Lines', init.line, 'fill', true);

  fillRow.opacitySlider.value = init.fillOpacity; fillRow.opacityValue.text = String(init.fillOpacity) + '%';

  strokeRow.opacitySlider.value = init.strokeOpacity; strokeRow.opacityValue.text = String(init.strokeOpacity) + '%';

  lineRow.opacitySlider.value = init.lineOpacity; lineRow.opacityValue.text = String(init.lineOpacity) + '%';



  refreshList(null);



  saveCurrentSettings = function () {

    try {

      var displayedShape = showSqBox ? String(showSqBox.text) : '';

      var all = readPresets();

      var out = [];

      for (var i = 0; i < all.length; i++) if (all[i].name !== '__last__') out.push(all[i]);

      out.push({

        name: '__last__',

        fill: fillRow.get(),

        stroke: strokeRow.get(),

        line: lineRow.get(),

        fillOpacity: fillRow.getOpacity(),

        strokeOpacity: strokeRow.getOpacity(),

        lineOpacity: lineRow.getOpacity(),

        size: readSizePt(),

        strokeW: readStrokePt(),

        showSquares: showSqBox ? !!showSqBox.value : true,

        shape: confirmedShapeValue || shapeFromIndex(shapeIndexCur),

        showArcs: showArcBox ? !!showArcBox.value : false,

      curveCircle: showCurveCircleBox ? !!showCurveCircleBox.value : false,

      showGrid: showGridBox ? showGridBox.value !== false : true,

      showDim: showDimBox ? !!showDimBox.value : false,

    isoGrid: showIsoBox ? !!showIsoBox.value : false,

        unit: unitIndex

      });

      writePresets(out);

    } catch (eSaveLast) {}

  };

  win.onClose = function () {

    if (saveCurrentSettings) saveCurrentSettings();

  };

  // 底部留白 1：与顶部「我的预设」上方留白同高

  var gapAboveBtn = win.add('group');

  gapAboveBtn.alignment = ['fill', 'top'];

  gapAboveBtn.preferredSize = [0, 1];

  gapAboveBtn.minimumSize = [0, 1];

  gapAboveBtn.maximumSize = [10000, 1];

  var btnRow = win.add('group');

  btnRow.alignment = ['fill', 'top'];

  btnRow.alignChildren = ['center', 'center'];

  btnRow.spacing = 25;

  var cancelBtn = btnRow.add('button', undefined, '取消 Cancel');

  cancelBtn.preferredSize = [159, 30.6666666667];

  cancelBtn.onDraw = lgmBottomButtonPaint;

  var okBtn = btnRow.add('button', undefined, '确定 Confirm');

  okBtn.preferredSize = [159, 30.6666666667];

  okBtn.lgmConfirm = true;

  okBtn.onDraw = lgmBottomButtonPaint;



  // 底部留白 2：与顶部「我的预设」上方留白同高

  var gapAboveCopy = win.add('group');

  gapAboveCopy.alignment = ['fill', 'top'];

  gapAboveCopy.preferredSize = [0, 3];

  gapAboveCopy.minimumSize = [0, 3];

  gapAboveCopy.maximumSize = [10000, 3];

  // 底部版权信息

  var copyRow = win.add('group');

  copyRow.alignment = ['fill', 'top'];

  copyRow.alignChildren = ['center', 'center'];

  copyRow.preferredSize = [0, 16];

  var COPYRIGHT_TEXT = '\u00A9 2026 \u5FD9\u788C\u7684\u6C64\u59C6_BusyTom Design';

  var copyTxt = copyRow.add('statictext', undefined, COPYRIGHT_TEXT);

  copyTxt.justify = 'center';

  copyTxt.alignment = ['center', 'center'];

  copyTxt.preferredSize = [360, 18];



  bindCopyrightLink(copyTxt, win);

  bindCopyrightLink(copyRow, null);



  var restoreDefaults = function () {

    fillRow.set(CONFIG_DEFAULT.sqFill);

    strokeRow.set(CONFIG_DEFAULT.sqStroke);

    lineRow.set(CONFIG_DEFAULT.lineColor);

    unitIndex = 0;

    try {

      ddUnit.selection = ddUnit.items[0]; ddUnit.refresh();

    } catch (eRU) {}

    sizeField.text = String(pt2ui(CONFIG_DEFAULT.sqSize));

    wField.text = String(pt2ui(CONFIG_DEFAULT.sqStrokeW));

    fillRow.opacitySlider.value = CONFIG_DEFAULT.fillOpacity; fillRow.opacityValue.text = String(CONFIG_DEFAULT.fillOpacity) + "%";

    strokeRow.opacitySlider.value = CONFIG_DEFAULT.strokeOpacity; strokeRow.opacityValue.text = String(CONFIG_DEFAULT.strokeOpacity) + "%";

    lineRow.opacitySlider.value = CONFIG_DEFAULT.lineOpacity; lineRow.opacityValue.text = String(CONFIG_DEFAULT.lineOpacity) + "%";

    if (showSqBox) showSqBox.value = CONFIG_DEFAULT.showSquares;

    setShapeIndex(1);

    if (showArcBox) showArcBox.value = CONFIG_DEFAULT.showArcs;

    if (showCurveCircleBox) showCurveCircleBox.value = CONFIG_DEFAULT.curveCircle === true;

  if (showIsoBox) showIsoBox.value = CONFIG_DEFAULT.isoGrid === true;

  if (showGridBox) showGridBox.value = CONFIG_DEFAULT.showGrid !== false;

  if (showDimBox) showDimBox.value = CONFIG_DEFAULT.showDim === true;

  };

  // 恢复默认设置：把面板全部参数重置为 CONFIG_DEFAULT

  restoreBtn.onClick = function () {

    restoreDefaults();

    try { win.update(); } catch (eRD) {}

  };

  cancelBtn.onClick = function () {

    win.close(0);

  };

  okBtn.onClick = function () {

    // 必须在窗口关闭前读取，关闭后 ScriptUI 会恢复旧的 selection。

    try {

      var beforeCloseText = ddShape.selection ? String(ddShape.selection.text) : '';

      if (!confirmedShapeValue) confirmedShapeValue = beforeCloseText.indexOf('Circle') >= 0 ? 'circle' : beforeCloseText.indexOf('Diamond') >= 0 ? 'diamond' : 'square';

      shapeIndexCur = confirmedShapeValue === 'circle' ? 1 : confirmedShapeValue === 'diamond' ? 2 : 0;

      if (saveCurrentSettings) saveCurrentSettings();

    } catch (eOKSave) {}

    win.close(1);

  };



  // 统一界面字体（系统黑体 SimHei 优先）

  try {

    applyUiFont(win);

  } catch (eFU) {}

  try {

    copyTxt.graphics.font = lgmThemeFont(LGM_THEME.copyright.size);

  } catch (eFC) {}

  lgmSetTextColor(copyTxt, LGM_THEME.copyright.color);

  try {

    win.layout.layout(true);

    var optionColumnWidth = Math.max(showCurveCircleBox.size.width, showSqBox.size.width);

    showCurveCircleBox.preferredSize.width = optionColumnWidth;

    showCurveCircleBox.minimumSize.width = optionColumnWidth;

    showSqBox.preferredSize.width = optionColumnWidth;

    showSqBox.minimumSize.width = optionColumnWidth;

    win.layout.layout(true);

    win.layout.resize();

    var fitW = win.size.width > 660 ? win.size.width : 660;

    win.preferredSize = [fitW, win.size.height];

    win.layout.resize();

  } catch (eL) {}

  // 使「保存 Save」按钮左缘与「锚点直径 Anchor Diameter」标签左缘对齐

  var lgmAlignLog = function (msg) {

    try {

      var lf = new File(Folder.temp.fsName + '/lgm_align_debug.txt');

      lf.encoding = 'UTF-8';

      if (lf.open('a')) { lf.writeln(new Date().toString() + ' ' + msg); lf.close(); }

    } catch (eLg) {}

  };

  var lgmAlignPresetBox = function (tag) {

    var targetLeft = 0, boxLeft = 0, how = 'none';

    try {

      var lb = sizeLbl.windowBounds;

      var pb = preBox.windowBounds;

      if (lb && pb && lb.left > 0 && pb.left > 0) { targetLeft = lb.left; boxLeft = pb.left; how = 'wb'; }

    } catch (eWB) {}

    if (how === 'none') {

      var lgmAbsLeft = function (ctrl) {

        var x = 0, c = ctrl, guard = 0;

        while (c && guard++ < 24) {

          var tp = '';

          try { tp = c.type; } catch (eTy) {}

          if (tp === 'window' || tp === 'dialog' || tp === 'palette') break;

          try { x += c.location[0]; } catch (eAx) {}

          c = c.parent;

        }

        return x;

      };

      targetLeft = lgmAbsLeft(sizeLbl);

      boxLeft = lgmAbsLeft(preBox);

      how = 'loc';

    }

    var wantW = Math.round(targetLeft - boxLeft - 6);

    lgmAlignLog(tag + ' how=' + how + ' targetLeft=' + targetLeft + ' boxLeft=' + boxLeft + ' wantW=' + wantW + ' winW=' + win.size.width);

    if (!(wantW >= 66)) return;

    PRESET_BOX_W = wantW;

    try { preBox.preferredSize = [wantW, 24]; } catch (eW1) {}

    try { dd.preferredSize = [wantW, 24]; } catch (eW2) {}

    try { presetNameEdit.preferredSize = [wantW, 24]; } catch (eW3) {}

    try { win.layout.layout(true); } catch (eW4) {}

    try { win.layout.resize(); } catch (eW5) {}

    var msp = '', mpr = '', mpb = '';

    try { msp = preRow.size.width; } catch (eM1) {}

    try { mpr = preBox.size.width; } catch (eM2) {}

    try { mpb = mPanel.size.width; } catch (eM3) {}

    lgmAlignLog('  after tag=' + tag + ' preRowW=' + msp + ' preBoxW=' + mpr + ' panelW=' + mpb);

  };

  try { lgmAlignPresetBox('pre-show'); } catch (eAP0) {}

  win.onShow = function () {

    try { lgmAlignPresetBox('on-show'); } catch (eAP1) {}

    try { win.update(); } catch (eSU) {}

    // 竖线高度跟随颜色三列的实际高度

    try {

      var buttonRow = fillRow.buttonsRow;

      var divH = fillRow.colorColumn.location[1] + buttonRow.location[1] + buttonRow.size.height;

      if (divH > 10) {

        for (var iD = 0; iD < colorDividers.length; iD++) {

          colorDividers[iD].preferredSize = [1, divH];

        }

        win.layout.layout(true);

        win.update();

        for (var iD = 0; iD < colorDividers.length; iD++) {

          colorDividers[iD].location = [colorDividers[iD].location[0], colorDividers[iD].location[1] + 32];

        }

      }

    } catch (eDV) {}

    var colorRows = [fillRow.controlsRow, strokeRow.controlsRow, lineRow.controlsRow];

    var colorTitles = [fillRow.colorTitle, strokeRow.colorTitle, lineRow.colorTitle];

    for (var iR = 0; iR < colorRows.length; iR++) {

      colorRows[iR].location = [colorRows[iR].location[0] + 5 / 1.5, colorRows[iR].location[1]];

      colorTitles[iR].location = [colorTitles[iR].location[0] + 16 / 1.5, colorTitles[iR].location[1]];

    }

  };



  var res = win.show();

  if (res !== 1) return null;



  CONFIG.sqFill = fillRow.get();

  CONFIG.sqStroke = strokeRow.get();

  CONFIG.lineColor = lineRow.get();

  CONFIG.fillOpacity = fillRow.getOpacity();

  CONFIG.strokeOpacity = strokeRow.getOpacity();

  CONFIG.lineOpacity = lineRow.getOpacity();



  CONFIG.showSquares = showSqBox ? !!showSqBox.value : true;

  CONFIG.sqShape = confirmedShapeValue || shapeFromIndex(shapeIndexCur);

  CONFIG.showArcs = showArcBox ? !!showArcBox.value : false;

  CONFIG.curveCircle = showCurveCircleBox ? !!showCurveCircleBox.value : false;

  CONFIG.showGrid = showGridBox ? showGridBox.value !== false : true;

  CONFIG.showDim = showDimBox ? !!showDimBox.value : false;

  CONFIG.isoGrid = showIsoBox ? !!showIsoBox.value : false;



  var s = parseFloat(sizeField.text);

  if (!isNaN(s) && s > 0) CONFIG.sqSize = ui2pt(s);

  var wv = parseFloat(wField.text);

  if (!isNaN(wv) && wv >= 0) CONFIG.sqStrokeW = ui2pt(wv);



  var allKeep = readPresets();

  var outKeep = [];

  for (var q = 0; q < allKeep.length; q++) {

    if (allKeep[q].name !== '__last__') outKeep.push(allKeep[q]);

  }

  outKeep.push({

    name: '__last__',

    fill: CONFIG.sqFill,

    stroke: CONFIG.sqStroke,

    line: CONFIG.lineColor,

    fillOpacity: CONFIG.fillOpacity,

    strokeOpacity: CONFIG.strokeOpacity,

    lineOpacity: CONFIG.lineOpacity,

    size: CONFIG.sqSize,

    strokeW: CONFIG.sqStrokeW,

    showSquares: CONFIG.showSquares,

    shape: CONFIG.sqShape,

    showArcs: CONFIG.showArcs,

    curveCircle: CONFIG.curveCircle,

    showGrid: CONFIG.showGrid,

    showDim: CONFIG.showDim,

    isoGrid: CONFIG.isoGrid,

    unit: unitIndex

  });

  writePresets(outKeep);



  return CONFIG;

}





  return { showSettings: showSettingsDialog, showNoSelection: showNoSelectionAlert };

})();



// DRAWING ENGINE

// Adobe Illustrator : Logo Grid Lines

// v1.7  (swatch repaint fix + hex readout, My Presets save/load/delete, remember last settings)

// v1.6  (pick fg/bg/selection colors, wider color type support)

// v1.5  (v1.4 + size presets, smaller default 8px)

// v1.3

//

// This script generates a series of Grid Lines of selected artwork on a separate layer.

//

// UPDATES

//

// v1.3 [ 2025-09-22 ]

// - Added arc consolidation to prevent overlapping circles from multi-segment curves

// - Improved parallel line detection with 5px position and 2掳 angle tolerance

// - Enhanced circle validation and filtering

// - Circle consolidation tolerance set to 3% for more precise detection

// - Added phantom circle validation to prevent false positive large circles

// - Enhanced geometric relevance checking for detected circles

// - Added artwork bounds validation to filter unrealistic circles

// - Improved detection of small construction circles (min 8px radius, down from 20px)

// - Lowered minimum arc length threshold to 15px for tighter curves

// - Enhanced validation with size-based tolerances for small vs large circles

// - Refined consolidation logic (3% tolerance) to preserve distinct circles

// - Better sampling accuracy with 4 curve points instead of 3

//

// v1.2 [ 2025-07-01 ]

// - Added arc detection to find curved segments that could be part of full circles.

// - Creates complete circle guidelines on a new "Arcs" layer.

// - Detects circles from curved path segments using three-point circle calculation.

// - Guidelines now use RGB (0,0,0) for all strokes.

//

// v1.1 [ 2024-11-14 ]

// - Added a new function to add squares on every anchor point of the selected artwork.

// - Squares are 15px by 15px, White Fill, 1px Black Stroke.

// - Squares generate on a new layer called Points.

//

// v1.0 [ 2024-11-09 ]

// - Creates horizontal, vertical, and angular Grid Lines based on the selected artwork.

// - Grid Lines are generated as Solid, Black, 1px lines, on a separate layer named Guidelines.

// - Grid lines do not extend beyond the edges of the artboard.

//



// =================================================================

// SECTION 1: UTILITY FUNCTIONS

// =================================================================



// Function to create a new layer and return it

function createNewLayer(layerName) {

  var doc = app.activeDocument;

  var newLayer = doc.layers.add();

  newLayer.name = layerName;

  return newLayer;

}



// Function to check if two points are equal

function arePointsEqual(p1, p2, tolerance) {

  tolerance = tolerance || 0.001; // Set default tolerance if not provided

  return (

    Math.abs(p1[0] - p2[0]) < tolerance && Math.abs(p1[1] - p2[1]) < tolerance

  );

}



// Function to calculate distance between two points

function getDistance(p1, p2) {

  return Math.sqrt(Math.pow(p2[0] - p1[0], 2) + Math.pow(p2[1] - p1[1], 2));

}



// =================================================================

// SECTION 2: LINE DETECTION AND COMPARISON FUNCTIONS

// =================================================================



// Function to check if two lines are parallel within a tolerance

function areLinesParallel(line1, line2, angleTolerance) {

  angleTolerance = angleTolerance || 2; // Default 2 degrees tolerance



  // Calculate angles of both lines

  var angle1 =

    (Math.atan2(line1[1][1] - line1[0][1], line1[1][0] - line1[0][0]) * 180) /

    Math.PI;

  var angle2 =

    (Math.atan2(line2[1][1] - line2[0][1], line2[1][0] - line2[0][0]) * 180) /

    Math.PI;



  // Normalize angles to 0-180 range (since lines can go both directions)

  angle1 = Math.abs(angle1) % 180;

  angle2 = Math.abs(angle2) % 180;



  // Check if angles are within tolerance

  var angleDiff = Math.abs(angle1 - angle2);

  return angleDiff <= angleTolerance || angleDiff >= 180 - angleTolerance;

}



// Function to check if two lines are identical or very similar

function areLinesEqual(line1, line2) {

  var positionTolerance = 0.05; // only merge lines whose endpoints truly coincide

  var angleTolerance = 2; // 2 degree tolerance for angle



  // Check exact match first

  if (

    (arePointsEqual(line1[0], line2[0], positionTolerance) &&

      arePointsEqual(line1[1], line2[1], positionTolerance)) ||

    (arePointsEqual(line1[0], line2[1], positionTolerance) &&

      arePointsEqual(line1[1], line2[0], positionTolerance))

  ) {

    return true;

  }



  // Check if lines are parallel and very close

  if (areLinesParallel(line1, line2, angleTolerance)) {

    // Calculate distance between parallel lines

    // Use point-to-line distance formula

    var x0 = line1[0][0],

      y0 = line1[0][1];

    var x1 = line2[0][0],

      y1 = line2[0][1];

    var x2 = line2[1][0],

      y2 = line2[1][1];



    var distance =

      Math.abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) /

      Math.sqrt(Math.pow(y2 - y1, 2) + Math.pow(x2 - x1, 2));



    return distance < 0.05; // Only treat truly coincident parallel lines as duplicates

  }



  return false;

}



// =================================================================

// SECTION 3: CIRCLE DETECTION AND COMPARISON FUNCTIONS

// =================================================================



// Function to check if two circles are identical

function areCirclesEqual(circle1, circle2, tolerance) {

  tolerance = tolerance || 0.001;

  return (

    arePointsEqual(circle1.center, circle2.center, tolerance) &&

    Math.abs(circle1.radius - circle2.radius) < tolerance

  );

}



// Function to check if two circles are overlapping/close enough to be consolidated

function areCirclesOverlapping(circle1, circle2, tolerance) {

  tolerance = tolerance || 0.05; // 5% tolerance - optimal balance



  var centerDistance = getDistance(circle1.center, circle2.center);

  var radiusDiff = Math.abs(circle1.radius - circle2.radius);

  var avgRadius = (circle1.radius + circle2.radius) / 2;





  // More restrictive consolidation - only merge circles that are very similar

  // Check if circles are concentric or nearly concentric

  var isConcentricish = centerDistance < avgRadius * tolerance;



  // Check if circles are very similar in size

  var isSimilarSize = radiusDiff < avgRadius * tolerance;



  // More restrictive containment check - only merge if one is clearly inside the other

  var isContained =

    centerDistance + Math.min(circle1.radius, circle2.radius) <

    Math.max(circle1.radius, circle2.radius) * (1 + tolerance);



  // Only consolidate if circles are both concentric AND similar size, or clearly contained

  return (isConcentricish && isSimilarSize) || isContained;

}



// Function to find the best representative circle from a group of overlapping circles

function findBestCircleFromGroup(circleGroup) {

  if (circleGroup.length === 1) {

    return circleGroup[0];

  }



  // Keep the fit with the smallest radial error (closest to the true outline)

  var sortedByErr = circleGroup.slice().sort(function (a, b) {

    var ea = a.err || 0, eb = b.err || 0;

    if (ea !== eb) return ea - eb;

    return a.radius - b.radius;

  });

  return sortedByErr[0];

}



// Enhanced function to consolidate overlapping circles while preserving cross-item circles

function consolidateOverlappingCircles(circles) {

  var consolidatedCircles = [];

  var processed = [];



  for (var i = 0; i < circles.length; i++) {

    if (processed[i]) continue;



    var currentGroup = [circles[i]];

    processed[i] = true;



    // Find all circles that overlap with the current one

    for (var j = i + 1; j < circles.length; j++) {

      if (processed[j]) continue;



      if (areCirclesOverlapping(circles[i], circles[j])) {

        currentGroup.push(circles[j]);

        processed[j] = true;

      }

    }



    // Find the best representative circle from this group

    var bestCircle = findBestCircleFromGroup(currentGroup);

    consolidatedCircles.push(bestCircle);

  }



  return consolidatedCircles;

}



// Function to calculate circle from three points using circumcircle formula

function lgmDet3(m) {

  return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])

       - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])

       + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

}

function lgmFitCircleLS(pts) {

  var n = pts.length;

  if (n < 3) return null;

  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0;

  for (var i = 0; i < n; i++) {

    var x = pts[i][0], y = pts[i][1], z = x * x + y * y;

    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;

    sxz += x * z; syz += y * z; sz += z;

  }

  var m = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]];

  var b = [sxz, syz, sz];

  var d = lgmDet3(m);

  if (Math.abs(d) < 1e-9) return null;

  function col(k) {

    var r = [];

    for (var i = 0; i < 3; i++) { r.push(m[i].slice()); r[i][k] = b[i]; }

    return r;

  }

  var A = lgmDet3(col(0)) / d, B = lgmDet3(col(1)) / d, C = lgmDet3(col(2)) / d;

  var cx = A / 2, cy = B / 2;

  var r2 = C + cx * cx + cy * cy;

  if (!(r2 > 0)) return null;

  return { center: [cx, cy], radius: Math.sqrt(r2) };

}

function lgmFitCircleRobust(pts) {

  var n = pts.length;

  if (n < 3) return null;

  var mid = Math.floor(n / 2);

  var sets = [

    [0, mid, n - 1], [0, mid, n - 3], [2, mid, n - 1], [2, mid, n - 3],

    [0, Math.floor(n / 3), Math.floor((2 * n) / 3)], [1, mid, n - 2]

  ];

  var bestC = null, bestIn = null, bestCount = -1;

  for (var k = 0; k < sets.length; k++) {

    var a = sets[k][0], b = sets[k][1], cidx = sets[k][2];

    if (a < 0 || b < 0 || cidx < 0 || a === b || b === cidx || a === cidx) continue;

    var c = calculateCircleFromThreePoints(pts[a], pts[b], pts[cidx]);

    if (!c || !(c.radius > 0)) continue;

    var tol = Math.max(0.5, c.radius * 0.005);

    var inliers = [];

    for (var i = 0; i < n; i++) {

      var dx = pts[i][0] - c.center[0], dy = pts[i][1] - c.center[1];

      if (Math.abs(Math.sqrt(dx * dx + dy * dy) - c.radius) <= tol) inliers.push(pts[i]);

    }

    if (inliers.length > bestCount) { bestCount = inliers.length; bestC = c; bestIn = inliers; }

  }

  if (!bestC) return lgmFitCircleLS(pts);

  var refined = bestIn.length >= 3 ? lgmFitCircleLS(bestIn) : null;

  return refined || bestC;

}

function calculateCircleFromThreePoints(p1, p2, p3) {

  var x1 = p1[0],

    y1 = p1[1];

  var x2 = p2[0],

    y2 = p2[1];

  var x3 = p3[0],

    y3 = p3[1];



  // Calculate the determinant

  var d = 2 * (x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));



  // Check if points are collinear (determinant is zero)

  if (Math.abs(d) < 0.001) {

    return null; // Points are collinear, can't form a circle

  }



  // Calculate center coordinates

  var ux =

    ((x1 * x1 + y1 * y1) * (y2 - y3) +

      (x2 * x2 + y2 * y2) * (y3 - y1) +

      (x3 * x3 + y3 * y3) * (y1 - y2)) /

    d;

  var uy =

    ((x1 * x1 + y1 * y1) * (x3 - x2) +

      (x2 * x2 + y2 * y2) * (x1 - x3) +

      (x3 * x3 + y3 * y3) * (x2 - x1)) /

    d;



  // Calculate radius

  var radius = getDistance([ux, uy], p1);



  return {

    center: [ux, uy],

    radius: radius,

  };

}



// =================================================================

// SECTION 4: PHANTOM CIRCLE VALIDATION FUNCTIONS

// =================================================================



// Function to validate if a circle is geometrically relevant to the curved segment

function isCircleGeometricallyRelevant(circle, curvePoints, chordLength) {

  // Rule 1: Circle radius should be proportional to chord length

  // More lenient for smaller circles - allow wider range for small construction circles

  var minReasonableRadius = Math.min(chordLength * 0.2, 8); // Allow very small circles (min 8px)

  var maxReasonableRadius = chordLength * 12; // Slightly more lenient for larger circles



  if (

    circle.radius < minReasonableRadius ||

    circle.radius > maxReasonableRadius

  ) {

    return false;

  }



  // Rule 2: Circle center should be reasonably close to the curve

  // More lenient for smaller circles which tend to have centers further away

  var midPoint = curvePoints[Math.floor(curvePoints.length / 2)];

  var centerToMidDistance = getDistance(circle.center, midPoint);



  // Dynamic tolerance based on circle size - smaller circles get more leeway

  var centerDistanceTolerance = circle.radius < 50 ? 5 : 3;

  if (centerToMidDistance > circle.radius * centerDistanceTolerance) {

    return false;

  }



  // Rule 3: Validate arc angle - should represent a reasonable portion of circle

  var p1 = curvePoints[0];

  var p3 = curvePoints[curvePoints.length - 1];

  var angle1 = Math.atan2(p1[1] - circle.center[1], p1[0] - circle.center[0]);

  var angle3 = Math.atan2(p3[1] - circle.center[1], p3[0] - circle.center[0]);

  var arcAngle = Math.abs(angle3 - angle1);

  if (arcAngle > Math.PI) arcAngle = 2 * Math.PI - arcAngle; // Take smaller angle



  // More lenient arc angle requirements - especially for small circles

  var minAngle =

    circle.radius < 30 ? (8 * Math.PI) / 180 : (12 * Math.PI) / 180; // 8-12 degrees

  var maxAngle = (300 * Math.PI) / 180; // 300 degrees (more lenient)



  if (arcAngle < minAngle || arcAngle > maxAngle) {

    return false;

  }



  return true;

}



// Function to check if circle is reasonable relative to individual item's artwork bounds

function isCircleWithinReasonableBounds(circle, artworkBounds, chordLength) {

  // Calculate artwork dimensions for THIS SPECIFIC ITEM ONLY

  var artworkWidth = artworkBounds.right - artworkBounds.left;

  var artworkHeight = artworkBounds.top - artworkBounds.bottom;

  var artworkMaxDimension = Math.max(artworkWidth, artworkHeight);



  // More lenient size limits - allow circles up to 2.5x this item's artwork size

  if (circle.radius > artworkMaxDimension * 2.5) {

    return false;

  }



  // More lenient center distance - especially for smaller circles

  var artworkCenterX = (artworkBounds.left + artworkBounds.right) / 2;

  var artworkCenterY = (artworkBounds.top + artworkBounds.bottom) / 2;

  var distanceToArtworkCenter = getDistance(circle.center, [

    artworkCenterX,

    artworkCenterY,

  ]);



  // Dynamic tolerance - smaller circles can be further from center

  var centerDistanceLimit =

    circle.radius < 50

      ? artworkMaxDimension * 3 // Small circles get 3x leeway

      : artworkMaxDimension * 2.5; // Larger circles get 2.5x leeway



  if (distanceToArtworkCenter > centerDistanceLimit) {

    return false;

  }



  return true;

}



// Function to get artwork bounds from all path points of a single item

function getArtworkBounds(item) {

  var bounds = {

    left: Infinity,

    right: -Infinity,

    top: -Infinity,

    bottom: Infinity,

  };



  var points = item.pathPoints;

  if (points) {

    for (var i = 0; i < points.length; i++) {

      var x = points[i].anchor[0];

      var y = points[i].anchor[1];



      if (x < bounds.left) bounds.left = x;

      if (x > bounds.right) bounds.right = x;

      if (y > bounds.top) bounds.top = y;

      if (y < bounds.bottom) bounds.bottom = y;

    }

  }



  return bounds;

}



// =================================================================

// SECTION 5: CREATION FUNCTIONS (VISUAL OUTPUT)

// =================================================================



// Function to create circle guidelines with consolidation

function createConsolidatedCircleGuidelines(detectedCircles, layer) {

  if (detectedCircles.length === 0) return;



  // Consolidate overlapping circles first

  var consolidatedCircles = consolidateOverlappingCircles(detectedCircles);

  var existingCircles = [];



  // Create guidelines for the consolidated circles

  for (var i = 0; i < consolidatedCircles.length; i++) {

    var circle = consolidatedCircles[i];

    createCircleGuideline(

      circle.center[0],

      circle.center[1],

      circle.radius,

      layer,

      existingCircles,

    );

  }

}



// New function to create circle guidelines from independently processed circles

function createCircleGuidelinesFromIndependentItems(circles, layer) {

  if (circles.length === 0) return;



  var existingCircles = [];



  // Create guidelines for all circles (no further consolidation needed)

  for (var i = 0; i < circles.length; i++) {

    var circle = circles[i];

    createCircleGuideline(

      circle.center[0],

      circle.center[1],

      circle.radius,

      layer,

      existingCircles,

    );

  }

}



// Temporary diagnostic logger (ASCII only). Writes to %TEMP%\lgm_run.txt



// Function to create a guideline as one continuous line with no fill

function createGuideline(startX, startY, endX, endY, layer, existingLines) {

  var newLine = [

    [startX, startY],

    [endX, endY],

  ];



  // Check if this line already exists in existingLines

  for (var i = 0; i < existingLines.length; i++) {

    if (areLinesEqual(newLine, existingLines[i])) {

      return; // Skip creating the line if a duplicate is found

    }

  }



  // Transparent line color -> skip drawing

  if (!CONFIG.lineColor) {

    return;

  }



  // Add the new line to the existingLines array to keep track

  existingLines.push(newLine);



  // Create the actual guideline on the layer

  var doc = app.activeDocument;

  var line = layer.pathItems.add();

  line.setEntirePath(newLine);

  line.stroked = true;

  line.strokeWidth = CONFIG.sqStrokeW;

  // User-configured line color

  line.strokeColor = colorFromRGBArray(CONFIG.lineColor);

  line.opacity = CONFIG.lineOpacity;

  line.filled = false; // Ensure there is no fill

}



// Function to create a circle guideline

function createCircleGuideline(

  centerX,

  centerY,

  radius,

  layer,

  existingCircles,

) {

  var newCircle = {

    center: [centerX, centerY],

    radius: radius,

  };



  // Check if this circle already exists

  for (var i = 0; i < existingCircles.length; i++) {

    if (areCirclesEqual(newCircle, existingCircles[i])) {

      return; // Skip creating the circle if a duplicate is found

    }

  }



  // Transparent line color -> skip drawing

  if (!CONFIG.lineColor) return;



  // Add the new circle to the existingCircles array

  existingCircles.push(newCircle);



  // Create the actual circle guideline on the layer

  var doc = app.activeDocument;

  var circle = layer.pathItems.ellipse(

    centerY + radius, // top

    centerX - radius, // left

    radius * 2, // width

    radius * 2, // height

  );

  circle.stroked = true;

  circle.strokeWidth = CONFIG.sqStrokeW;

  // User-configured line color

  circle.strokeColor = colorFromRGBArray(CONFIG.lineColor);

  circle.opacity = CONFIG.lineOpacity;

  circle.filled = false; // Ensure there is no fill

  return circle;

}



// =================================================================

// SECTION 6: CURVED SEGMENT ANALYSIS

// =================================================================



// Function to check if a path segment is curved (has control points)

function isSegmentCurved(pathPoint, nextPathPoint) {

  // Check if either point has control handles that are not coincident with the anchor

  var hasRightHandle = !arePointsEqual(

    pathPoint.anchor,

    pathPoint.rightDirection,

  );

  var hasLeftHandle = !arePointsEqual(

    nextPathPoint.anchor,

    nextPathPoint.leftDirection,

  );



  return hasRightHandle || hasLeftHandle;

}



// Function to get points along a curved segment for circle calculation

function getPointsOnCurvedSegment(pathPoint, nextPathPoint, numSamples) {

  numSamples = numSamples || 5; // Default to 5 sample points

  var points = [];



  var p0 = pathPoint.anchor;

  var p1 = pathPoint.rightDirection;

  var p2 = nextPathPoint.leftDirection;

  var p3 = nextPathPoint.anchor;



  // Sample points along the bezier curve

  for (var i = 0; i <= numSamples; i++) {

    var t = i / numSamples;



    // Cubic bezier curve calculation

    var x =

      Math.pow(1 - t, 3) * p0[0] +

      3 * Math.pow(1 - t, 2) * t * p1[0] +

      3 * (1 - t) * Math.pow(t, 2) * p2[0] +

      Math.pow(t, 3) * p3[0];



    var y =

      Math.pow(1 - t, 3) * p0[1] +

      3 * Math.pow(1 - t, 2) * t * p1[1] +

      3 * (1 - t) * Math.pow(t, 2) * p2[1] +

      Math.pow(t, 3) * p3[1];



    points.push([x, y]);

  }



  return points;

}



// Modified function to collect circles with independent item bounds validation

function detectCirclesFromCurvedSegments(item, detectedCircles, sourceItemId) {

  var points = item.pathPoints;

  var minRadius = 8; // Lowered from 20px to catch small construction circles

  var maxRadius = 1500; // Maximum radius for circle detection

  var minArcLength = 15; // Lowered from 30px to catch tighter curves



  // Get artwork bounds for THIS SPECIFIC ITEM ONLY - not combined with other selected items

  var artworkBounds = getArtworkBounds(item);

  var area2 = 0;

  for (var q = 0; q < points.length; q++) {

    var qa = points[q].anchor, qb = points[(q + 1) % points.length].anchor;

    area2 += qa[0] * qb[1] - qb[0] * qa[1];

  }



  if (points && points.length > 1) {

    for (var j = 0; j < points.length; j++) {

      var currentPoint = points[j];

      var nextPoint = points[(j + 1) % points.length];



      // Check if this segment is curved and significant

      if (isSegmentCurved(currentPoint, nextPoint)) {

        // Calculate approximate arc length

        var startX = currentPoint.anchor[0];

        var startY = currentPoint.anchor[1];

        var endX = nextPoint.anchor[0];

        var endY = nextPoint.anchor[1];

        var chordLength = Math.sqrt(

          Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2),

        );



        // Only process curves with significant chord length

        if (chordLength >= minArcLength) {

          // Get sample points along the curve - more samples for better accuracy

          var curvePoints = getPointsOnCurvedSegment(

            currentPoint,

            nextPoint,

            16,

          );



          var turn = (curvePoints[1][0] - curvePoints[0][0]) * (curvePoints[2][1] - curvePoints[1][1])

                   - (curvePoints[1][1] - curvePoints[0][1]) * (curvePoints[2][0] - curvePoints[1][0]);

          if (area2 !== 0 && turn !== 0 && (turn > 0) !== (area2 > 0)) continue;

          // Try to find circles using three points

          if (curvePoints.length >= 3) {

            var circle = lgmFitCircleRobust(curvePoints);

            if (!circle) {

              circle = calculateCircleFromThreePoints(

                curvePoints[0],

                curvePoints[Math.floor(curvePoints.length / 2)],

                curvePoints[curvePoints.length - 1],

              );

            }



            if (

              circle &&

              circle.radius >= minRadius &&

              circle.radius <= maxRadius

            ) {

              // Phantom circle validation using ONLY this item's bounds

              if (

                !isCircleGeometricallyRelevant(circle, curvePoints, chordLength)

              ) {

                continue; // Skip this phantom circle

              }



              if (

                !isCircleWithinReasonableBounds(

                  circle,

                  artworkBounds,

                  chordLength,

                )

              ) {

                continue; // Skip this phantom circle

              }



              // More lenient validation for smaller circles

              var validCircle = true;

              var tolerance =

                circle.radius < 25

                  ? Math.max(circle.radius * 0.05, 3) // 5% tolerance for small circles, min 3px

                  : Math.max(circle.radius * 0.02, 2); // 2% tolerance for larger circles, min 2px



              for (var m = 0; m < curvePoints.length; m++) {

                var distanceFromCenter = getDistance(

                  circle.center,

                  curvePoints[m],

                );

                if (Math.abs(distanceFromCenter - circle.radius) > tolerance) {

                  validCircle = false;

                  break;

                }

              }



              if (validCircle) {

                var maxErr = 0;

                for (var e = 0; e < curvePoints.length; e++) {

                  var dev = Math.abs(getDistance(circle.center, curvePoints[e]) - circle.radius);

                  if (dev > maxErr) maxErr = dev;

                }

                circle.err = maxErr;

                // Add source item tracking for better consolidation

                circle.sourceItem = sourceItemId;

                detectedCircles.push(circle);

              }

            }

          }

        }

      }

    }

  }

}



// =================================================================

// SECTION 7: ARTBOARD AND LINE EXTENSION FUNCTIONS

// =================================================================



// Function to calculate the exact intersections of a line with the artboard edges

function getArtboardIntersections(startX, startY, dx, dy) {

  var doc = app.activeDocument;

  var artboard = doc.artboards[doc.artboards.getActiveArtboardIndex()];

  var artboardRect = artboard.artboardRect; // [left, top, right, bottom]



  var x1 = artboardRect[0]; // Left

  var y1 = artboardRect[1]; // Top

  var x2 = artboardRect[2]; // Right

  var y2 = artboardRect[3]; // Bottom



  var intersections = [];



  // 贴边容差：锚点正好压在画板边界上（或浮点误差极小的越界）时仍视为有效交点

  var EPS = 0.5;



  if (dx !== 0) {

    var t1 = (x1 - startX) / dx;

    var t2 = (x2 - startX) / dx;

    var yAtX1 = startY + t1 * dy;

    var yAtX2 = startY + t2 * dy;

    if (yAtX1 >= y2 - EPS && yAtX1 <= y1 + EPS)

      intersections.push([x1, yAtX1]);

    if (yAtX2 >= y2 - EPS && yAtX2 <= y1 + EPS)

      intersections.push([x2, yAtX2]);

  }

  if (dy !== 0) {

    var t3 = (y1 - startY) / dy;

    var t4 = (y2 - startY) / dy;

    var xAtY1 = startX + t3 * dx;

    var xAtY2 = startX + t4 * dx;

    if (xAtY1 >= x1 - EPS && xAtY1 <= x2 + EPS)

      intersections.push([xAtY1, y1]);

    if (xAtY2 >= x1 - EPS && xAtY2 <= x2 + EPS)

      intersections.push([xAtY2, y2]);

  }



  return intersections;

}



// Function to extend a line across the artboard while preserving the exact angle

function extendAcrossArtboard(

  startX,

  startY,

  endX,

  endY,

  layer,

  existingLines,

) {

  // Calculate direction vector

  var dx = endX - startX;

  var dy = endY - startY;



  // Get intersections in both directions

  var intersections = getArtboardIntersections(startX, startY, dx, dy);



  if (intersections.length >= 2) {

    // Sort intersections by distance to determine the farthest points

    intersections.sort(function (a, b) {

      var distA = Math.sqrt(

        Math.pow(a[0] - startX, 2) + Math.pow(a[1] - startY, 2),

      );

      var distB = Math.sqrt(

        Math.pow(b[0] - startX, 2) + Math.pow(b[1] - startY, 2),

      );

      return distA - distB;

    });



    // Use the farthest two points to create one continuous line

    var farthestPoint1 = intersections[0];

    var farthestPoint2 = intersections[intersections.length - 1];

    createGuideline(

      farthestPoint1[0],

      farthestPoint1[1],

      farthestPoint2[0],

      farthestPoint2[1],

      layer,

      existingLines,

    );

  } else if (dx === 0 || dy === 0) {

    // 兜底：锚点落在画板范围之外时，按锚点原始坐标画一条贯穿画板的横线/竖线，

    // 避免"最右侧有点却整条竖线都不画"的情况被静默丢弃

    var fbDoc = app.activeDocument;

    var fbRect =

      fbDoc.artboards[fbDoc.artboards.getActiveArtboardIndex()].artboardRect;

    if (dx === 0) {

      createGuideline(

        startX,

        fbRect[1],

        startX,

        fbRect[3],

        layer,

        existingLines,

      );

    } else {

      createGuideline(

        fbRect[0],

        startY,

        fbRect[2],

        startY,

        layer,

        existingLines,

      );

    }

  }

}



// =================================================================

// SECTION 8.5: ISOMETRIC GRID

// 等轴测三向网格：竖线 90 度 + 30 度斜线 + 150 度斜线。

// 格距与相位由选中对象的锚点反推，保证 logo 边线（锚点连线）落在网格线上。

// =================================================================



// 用 Liang-Barsky 把一条无限长直线裁剪到矩形内，返回两个端点或 null

function lgmClipLineToRect(px, py, dx, dy, rect) {

  var left = rect[0], top = rect[1], right = rect[2], bottom = rect[3];

  var t0 = -1e12, t1 = 1e12, tmp;

  if (Math.abs(dx) < 1e-9) {

    if (px < left || px > right) return null;

  } else {

    var ta = (left - px) / dx, tb = (right - px) / dx;

    if (ta > tb) { tmp = ta; ta = tb; tb = tmp; }

    if (ta > t0) t0 = ta;

    if (tb < t1) t1 = tb;

  }

  if (Math.abs(dy) < 1e-9) {

    if (py < bottom || py > top) return null;

  } else {

    var tc = (bottom - py) / dy, td = (top - py) / dy;

    if (tc > td) { tmp = tc; tc = td; td = tmp; }

    if (tc > t0) t0 = tc;

    if (td < t1) t1 = td;

  }

  if (t1 - t0 < 1e-6) return null;

  return [

    [px + t0 * dx, py + t0 * dy],

    [px + t1 * dx, py + t1 * dy],

  ];

}



// 递归收集选中对象的所有锚点

function lgmCollectAnchors(item, out) {

  if (!item) return;

  if (item.typename === 'GroupItem') {

    for (var i = 0; i < item.pageItems.length; i++) lgmCollectAnchors(item.pageItems[i], out);

  } else if (item.typename === 'CompoundPathItem') {

    for (var j = 0; j < item.pathItems.length; j++) lgmCollectAnchors(item.pathItems[j], out);

  } else if (item.typename === 'PathItem') {

    var pts = item.pathPoints;

    if (!pts) return;

    for (var k = 0; k < pts.length; k++) out.push([pts[k].anchor[0], pts[k].anchor[1]]);

  }

}



// 一维投影点是否全部落在等距格线上

function lgmAllOnGrid(uq, origin, step, tol) {

  if (!(step > 0.2)) return false;

  for (var i = 0; i < uq.length; i++) {

    var r = (uq[i] - origin) % step;

    if (r < 0) r += step;

    if (Math.min(r, step - r) > tol) return false;

  }

  return true;

}



// 投影点在给定格距下的贴合命中率

function lgmGridHitRate(uq, origin, step, tol) {

  if (!(step > 0.2) || !uq.length) return 0;

  var hit = 0;

  for (var i = 0; i < uq.length; i++) {

    var r = (uq[i] - origin) % step;

    if (r < 0) r += step;

    if (Math.min(r, step - r) <= tol) hit++;

  }

  return hit / uq.length;

}



// 在给定格距下挑选最佳相位：以某个真实锚点为基准，取贴合点最多者，

// 避免离群点（曲线控制点）把整族网格带偏。

function lgmBestPhase(uq, step, tol) {

  var res = { rate: 0, origin: 0 };

  if (!(step > 0.2) || !uq || !uq.length) return res;

  var n = uq.length;

  var stride = Math.ceil(n / 24);

  if (stride < 1) stride = 1;

  var bestHit = -1;

  for (var i = 0; i < n; i += stride) {

    var o = uq[i];

    var hit = 0;

    for (var j = 0; j < n; j++) {

      var r = (uq[j] - o) % step;

      if (r < 0) r += step;

      if (Math.min(r, step - r) <= tol) hit++;

    }

    if (hit > bestHit) { bestHit = hit; res.origin = o; }

  }

  res.rate = n ? bestHit / n : 0;

  return res;

}



// 由锚点法向投影反推格距：优先取能整除全部投影点的最大格距，

// 曲线等不规则锚点导致无法整除时，退化为贴合率不低于 70% 的最大格距。

function lgmFitSpacing(uq, shortSide) {

  if (!uq || uq.length < 2) return 0;

  var lo = shortSide / 80, hi = shortSide / 4;

  var cands = [];

  for (var i = 1; i < uq.length; i++) {

    var d = uq[i] - uq[i - 1];

    if (d <= 0.6) continue;

    for (var k = 1; k <= 6; k++) {

      var s = d / k;

      if (s >= lo && s <= hi) cands.push(s);

    }

  }

  if (!cands.length) return 0;

  cands.sort(function (x, y) { return y - x; });

  var uniq = [];

  for (var c = 0; c < cands.length; c++) {

    if (!uniq.length) { uniq.push(cands[c]); continue; }

    var last = uniq[uniq.length - 1];

    if (last - cands[c] > cands[c] * 0.02) uniq.push(cands[c]);

  }

  // 候选过多时只保留较大的前 300 个，避免脚本在矢量复杂时卡顿

  if (uniq.length > 300) uniq = uniq.slice(0, 300);

  // 抽样：贴合率检验不需要遍历全部投影点

  var samp = uq;

  if (uq.length > 200) {

    var stride = Math.ceil(uq.length / 200);

    samp = [];

    for (var t = 0; t < uq.length; t += stride) samp.push(uq[t]);

  }

  var u;

  for (u = 0; u < uniq.length; u++) {

    var step = uniq[u];

    if (lgmAllOnGrid(samp, samp[0], step, Math.max(0.6, step * 0.02))) return step;

  }

  // 相位回退：对全部候选逐一做相位投票，取贴合率达标的最大格距

  var samp2 = samp;

  if (samp.length > 100) {

    var st2 = Math.ceil(samp.length / 100);

    samp2 = [];

    for (var t2 = 0; t2 < samp.length; t2 += st2) samp2.push(samp[t2]);

  }

  for (u = 0; u < uniq.length; u++) {

    var step2 = uniq[u];

    if (lgmBestPhase(samp2, step2, Math.max(0.6, step2 * 0.04)).rate >= 0.7) return step2;

  }

  return 0;

}



// 在选中对象范围内绘制等轴测三向网格

// 水平/垂直基准线：沿每个锚点与轴向手柄生成贯穿画板的横线与竖线（旧版网格行为）。

// 所有显示开关都不勾选时，脚本输出就是这一层横竖线。

// 直接按锚点 x / y 的唯一值贯穿画板绘制，不再走 extendAcrossArtboard 的

// 交点裁剪与逐条去重，避免横线在中间环节被静默丢弃；

// 同一坐标容差 0.3pt 合并近重合锚点，避免两条并排线被看成"有的线更粗"。

// 横竖线外扩比例：手动微调用，0 = 不额外加长（默认交由尺寸链刻度线位置决定）

var LGM_ORTHO_EXT_RATIO = 0;

// 尺寸链（刻度线）距图形包围盒的距离系数：尺寸链线离图形包围盒 = 短边 * 该系数

var LGM_DIM_OFF_K = 0.10;

// 刻度短线长度系数：刻度短线 = 短边 * 该系数（朝图形内侧）

var LGM_DIM_TICK_K = 0.022;

// 是否在尺寸链上按辅助线（锚点）位置补刻度：true = 刻度与每条辅助线一一对齐

var LGM_DIM_TICKS_FROM_GUIDES = true;



function lgmLogOrtho(txt) {

  try {

    var f = new File(Folder.temp.fsName + '/lgm_ortho.txt');

    f.encoding = 'UTF-8';

    f.open('a');

    f.writeln(txt);

    f.close();

  } catch (e) {}

}



// 画一条基准线：线宽统一取 CONFIG.sqStrokeW，颜色统一取 CONFIG.lineColor

function lgmOrthoDrawLine(layer, x1, y1, x2, y2) {

  try {

    var line = layer.pathItems.add();

    line.setEntirePath([

      [x1, y1],

      [x2, y2],

    ]);

    line.stroked = true;

    line.strokeWidth = CONFIG.sqStrokeW;

    line.strokeColor = colorFromRGBArray(CONFIG.lineColor);

  line.opacity = CONFIG.lineOpacity;

    line.filled = false;

    return line;

  } catch (e) {

    lgmLogOrtho('draw fail ' + x1.toFixed(2) + ',' + y1.toFixed(2) + ' -> ' + x2.toFixed(2) + ',' + y2.toFixed(2) + ' : ' + e);

    return null;

  }

}



// ---- 结构锚点：只认"方向本身接近水平/垂直"的锚点 ----

// 弧线极值点（曲率圆最右/最下点）、斜线中段锚点在图形上找不到任何水平边或拐角，

// 若按它们的高度画横线，横线只会横穿图形、对不齐也量不出任何尺寸段。

// LGM_STRUCT_TAN = 方向判定阈值（tan 值，0.05 约 2.9°）

var LGM_STRUCT_TAN = 0.05;



function lgmCollectStructAnchors(item, outH, outV) {

  if (!item) return;

  var tn = item.typename;

  if (tn === 'GroupItem') {

    for (var gi = 0; gi < item.pageItems.length; gi++) lgmCollectStructAnchors(item.pageItems[gi], outH, outV);

    return;

  }

  if (tn === 'CompoundPathItem') {

    for (var ci = 0; ci < item.pathItems.length; ci++) lgmCollectStructAnchors(item.pathItems[ci], outH, outV);

    return;

  }

  if (tn !== 'PathItem') return;

  var pts = item.pathPoints;

  if (!pts || pts.length < 2) return;

  var isClosed = false;

  try { isClosed = item.closed; } catch (eCl) {}

  var nPts = pts.length;

  for (var pk = 0; pk < nPts; pk++) {

    var P = pts[pk].anchor;

    var LD = pts[pk].leftDirection || P;

    var RD = pts[pk].rightDirection || P;

    var cand = [];

    cand.push([RD[0] - P[0], RD[1] - P[1]]);

    cand.push([P[0] - LD[0], P[1] - LD[1]]);

    if (pk + 1 < nPts) cand.push([pts[pk + 1].anchor[0] - P[0], pts[pk + 1].anchor[1] - P[1]]);

    else if (isClosed) cand.push([pts[0].anchor[0] - P[0], pts[0].anchor[1] - P[1]]);

    if (pk > 0) cand.push([P[0] - pts[pk - 1].anchor[0], P[1] - pts[pk - 1].anchor[1]]);

    var hOk = false, vOk = false;

    for (var ck = 0; ck < cand.length; ck++) {

      var dx = cand[ck][0], dy = cand[ck][1];

      if (Math.abs(dx) + Math.abs(dy) < 1e-6) continue; // 重合点没有方向，跳过

      if (Math.abs(dy) <= Math.abs(dx) * LGM_STRUCT_TAN) hOk = true;

      if (Math.abs(dx) <= Math.abs(dy) * LGM_STRUCT_TAN) vOk = true;

    }

    if (hOk) outH.push([P[0], P[1]]);

    if (vOk) outV.push([P[0], P[1]]);

  }

}



// 收集 y 方向极值锚点（斜线图形的顶点/谷点），用于尺寸标注补横向贯穿线与左右刻度

function lgmCollectPeakAnchors(item, out) {

  if (!item) return;

  var tn = item.typename;

  if (tn === 'GroupItem') {

    for (var gi = 0; gi < item.pageItems.length; gi++) lgmCollectPeakAnchors(item.pageItems[gi], out);

    return;

  }

  if (tn === 'CompoundPathItem') {

    for (var ci = 0; ci < item.pathItems.length; ci++) lgmCollectPeakAnchors(item.pathItems[ci], out);

    return;

  }

  if (tn !== 'PathItem') return;

  var pts = item.pathPoints;

  if (!pts || pts.length < 3) return;

  var isClosed = false;

  try { isClosed = item.closed; } catch (eCl) {}

  var n = pts.length;

  var eps = 1e-6;

  for (var pi = 0; pi < n; pi++) {

    if (!isClosed && (pi === 0 || pi === n - 1)) continue;

    var prevA = pts[(pi - 1 + n) % n].anchor;

    var curA = pts[pi].anchor;

    var nextA = pts[(pi + 1) % n].anchor;

    var d1 = curA[1] - prevA[1], d2 = curA[1] - nextA[1];

    if (Math.abs(d1) < eps || Math.abs(d2) < eps) continue;

    if ((d1 > 0 && d2 > 0) || (d1 < 0 && d2 < 0)) {

      if (Math.abs(prevA[1] - nextA[1]) > eps || Math.abs(prevA[0] - nextA[0]) > eps) {

        out.push([curA[0], curA[1]]);

      }

    }

  }

}

function lgmCoordMatches(list, v, tol) {

  for (var mi = 0; mi < list.length; mi++) {

    if (Math.abs(list[mi] - v) <= tol) return true;

  }

  return false;

}



function lgmLogGrid(txt) {

  try {

    var f = new File(Folder.temp.fsName + '/lgm_grid.txt');

    f.encoding = 'UTF-8';

    f.open('a');

    f.writeln(String(txt));

    f.close();

  } catch (eLG) {}

}

function drawOrthoGuideLines(layer, existingLines) {

  if (!layer) return;

  var doc = app.activeDocument;

  var sel = doc.selection;

  if (!sel || sel.length === 0) return;



  var anchors = [];

  for (var i = 0; i < sel.length; i++) lgmCollectAnchors(sel[i], anchors);



  var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;

  var abLeft = ab[0], abTop = ab[1], abRight = ab[2], abBottom = ab[3];

  var left, top, right, bottom;



  var xs = [], ys = [], a;

  for (a = 0; a < anchors.length; a++) {

    xs.push(anchors[a][0]);

    ys.push(anchors[a][1]);

  }

  xs = lgmUniqCoord(xs, 0.3);

  ys = lgmUniqCoord(ys, 0.3);



  // 横线过滤：只保留"该高度上存在近水平结构（水平边/平顶/拐角）"的 y

  var lgStructH = [], lgStructV = [];

  for (var lgsi = 0; lgsi < sel.length; lgsi++) lgmCollectStructAnchors(sel[lgsi], lgStructH, lgStructV);

  var lgStructYs = [];

  for (var lgsh = 0; lgsh < lgStructH.length; lgsh++) lgStructYs.push(lgStructH[lgsh][1]);

  var lgYsKept = [];

  for (var lgY = 0; lgY < ys.length; lgY++) {

    if (lgmCoordMatches(lgStructYs, ys[lgY], 0.35)) lgYsKept.push(ys[lgY]);

    else lgmLogOrtho('dropH y=' + ys[lgY].toFixed(2) + ' (该高度无水平结构)');

  }

  if (lgYsKept.length >= 2) ys = lgYsKept;

  else lgmLogOrtho('warn: 结构过滤后横线不足 2 条，回退为全部锚点高度');



  // 覆盖区域 = 选中对象的 geometricBounds（与尺寸标注外框同源，保证两者严丝合缝）

  var bL = 1e12, bT = -1e12, bR = -1e12, bB = 1e12;

  for (var gbi = 0; gbi < sel.length; gbi++) {

    var gbItem = null;

    try { gbItem = sel[gbi].geometricBounds; } catch (eGb) {}

    if (!gbItem) continue;

    if (gbItem[0] < bL) bL = gbItem[0];

    if (gbItem[1] > bT) bT = gbItem[1];

    if (gbItem[2] > bR) bR = gbItem[2];

    if (gbItem[3] < bB) bB = gbItem[3];

  }

  if (!(bR - bL > 0.01) || !(bT - bB > 0.01)) {

    bL = xs.length ? xs[0] : abLeft;

    bR = xs.length ? xs[xs.length - 1] : abRight;

    bB = ys.length ? ys[0] : abBottom;

    bT = ys.length ? ys[ys.length - 1] : abTop;

  }



  var lgW = bR - bL;

  var lgH = bT - bB;

  if (lgW < 0) lgW = -lgW;

  if (lgH < 0) lgH = -lgH;



  var shortSide = lgW < lgH ? lgW : lgH;

  // 横竖线只贴合图形包围盒，不随尺寸标注外扩（外扩会把网格四周拉长）

  // 需要手动加长时改 LGM_ORTHO_EXT_RATIO > 0

  var lgExt = 0;

  lgmLogOrtho('lgExt=0 (不随尺寸链外扩)');

  if (LGM_ORTHO_EXT_RATIO > 0) {

    var lgManual = shortSide * LGM_ORTHO_EXT_RATIO;

    if (lgManual > lgExt) lgExt = lgManual;

  }



  left = bL - lgExt;

  right = bR + lgExt;

  top = bT + lgExt;

  bottom = bB - lgExt;



  lgmLogOrtho('=== ' + new Date().toString());

  lgmLogOrtho('artboard=' + abLeft.toFixed(2) + ',' + abTop.toFixed(2) + ',' + abRight.toFixed(2) + ',' + abBottom.toFixed(2));

  lgmLogOrtho('bbox=' + bL.toFixed(2) + ',' + bT.toFixed(2) + ',' + bR.toFixed(2) + ',' + bB.toFixed(2) + ' w=' + lgW.toFixed(2) + ' h=' + lgH.toFixed(2) + ' ext=' + lgExt.toFixed(2));

  lgmLogOrtho('cover=' + left.toFixed(2) + ',' + top.toFixed(2) + ',' + right.toFixed(2) + ',' + bottom.toFixed(2));

  lgmLogOrtho('anchors=' + anchors.length + ' xs=' + xs.length + ' ys=' + ys.length + ' strokeW=' + CONFIG.sqStrokeW);

  lgmLogOrtho('doc=' + doc.name + ' abIndex=' + doc.artboards.getActiveArtboardIndex());

  var lgmSx = [], lgmSy = [], lgmQ;

  for (lgmQ = 0; lgmQ < xs.length; lgmQ++) lgmSx.push(xs[lgmQ].toFixed(2));

  for (lgmQ = 0; lgmQ < ys.length; lgmQ++) lgmSy.push(ys[lgmQ].toFixed(2));

  lgmLogOrtho('xs=' + lgmSx.join('|'));

  lgmLogOrtho('ys=' + lgmSy.join('|'));



  if (!xs.length && !ys.length) return;



  var hLine = 0, vLine = 0;

  // 横线：每个唯一 y 一条，沿外扩包围盒从左到右

  for (var h = 0; h < ys.length; h++) {

    var hItem = lgmOrthoDrawLine(layer, left, ys[h], right, ys[h]);

    if (hItem) {

      hLine++;

      try {

        var hb = hItem.geometricBounds;

        lgmLogOrtho('H#' + h + ' y=' + ys[h].toFixed(2) + ' bounds=' + hb[0].toFixed(2) + ',' + hb[1].toFixed(2) + ',' + hb[2].toFixed(2) + ',' + hb[3].toFixed(2) + ' inAB=' + (ys[h] <= abTop && ys[h] >= abBottom));

      } catch (eH) {

        lgmLogOrtho('H#' + h + ' bounds err ' + eH);

      }

    }

  }

  // 竖线：每个唯一 x 一条，沿外扩包围盒从上到下

  for (var v = 0; v < xs.length; v++) {

    var vItem = lgmOrthoDrawLine(layer, xs[v], top, xs[v], bottom);

    if (vItem) {

      vLine++;

      try {

        var vb = vItem.geometricBounds;

        lgmLogOrtho('V#' + v + ' x=' + xs[v].toFixed(2) + ' bounds=' + vb[0].toFixed(2) + ',' + vb[1].toFixed(2) + ',' + vb[2].toFixed(2) + ',' + vb[3].toFixed(2));

      } catch (eV) {

        lgmLogOrtho('V#' + v + ' bounds err ' + eV);

      }

    }

  }



  // 统一线宽：同层若存在其他来源的线，也强制回到同一个线宽

  for (var p = 0; p < layer.pathItems.length; p++) {

    try { layer.pathItems[p].strokeWidth = CONFIG.sqStrokeW; } catch (e) {}

  }



  lgmLogOrtho('drawn H=' + hLine + ' V=' + vLine + ' layerItems=' + layer.pathItems.length);

}



// -----------------------------------------------------------------

// 等轴测网格：三族线（竖线 90° + 关于竖线严格对称的两族斜线 ±θ）

// 三族法向间距统一为 step，交点构成正等边三角网；

// 角度在 26°~34° 内按 0.5° 搜索（以斜线族锚点贴合数为准），

// 相位由真实锚点联合投票：三族必须严格共点，取穿过锚点总数最多的基准点。

// -----------------------------------------------------------------

var ISO_ANGLE_BASE = 30; // 标准等轴测斜线角（相对水平线）

var ISO_ANGLE_MIN = 26;

var ISO_ANGLE_MAX = 34;

var ISO_ANGLE_STEP = 0.5;

var ISO_DIV = 8; // 目标格距 = 短边 / ISO_DIV，实际格距按 2 的整数倍缩放



// 三族方向与法向：θ 与 180°-θ，保证两族斜线关于竖线严格对称

function lgmIsoFamilies(thetaDeg) {

  var th = (thetaDeg * Math.PI) / 180;

  var c = Math.cos(th), s = Math.sin(th);

  return [

    { dx: 0, dy: 1, nx: 1, ny: 0 },

    { dx: c, dy: s, nx: -s, ny: c },

    { dx: -c, dy: s, nx: -s, ny: -c },

  ];

}



// 单族锚点法向投影去重（容差 0.5）

function lgmIsoFamU(fam, anchors) {

  var us = [];

  for (var i = 0; i < anchors.length; i++) us.push(fam.nx * anchors[i][0] + fam.ny * anchors[i][1]);

  us.sort(function (x, y) { return x - y; });

  var uq = [];

  for (var q = 0; q < us.length; q++) {

    if (!uq.length || us[q] - uq[uq.length - 1] > 0.5) uq.push(us[q]);

  }

  return uq;

}



// 单族在给定格距下的最大贴合锚点数（相位独立投票）

function lgmIsoFamHits(uq, step, tol) {

  if (!uq || uq.length < 2 || !(step > 0.2)) return 0;

  return lgmBestPhase(uq, step, tol).rate * uq.length;

}



// 角度搜索：逐角度估计格距，比较两族斜线的锚点贴合数，取最优角（无有效结果回退 30°）

function lgmIsoPickAngle(anchors, shortSide) {

  var best = { theta: ISO_ANGLE_BASE, step: 0, hits: -1 };

  var valid = false;

  var t;

  for (t = ISO_ANGLE_MIN; t <= ISO_ANGLE_MAX + 1e-9; t += ISO_ANGLE_STEP) {

    var fams = lgmIsoFamilies(t);

    var fitted = [];

    var fus = [];

    for (var f = 0; f < fams.length; f++) {

      var uq = lgmIsoFamU(fams[f], anchors);

      fus.push(uq);

      var fs = lgmFitSpacing(uq, shortSide);

      if (fs > 0) fitted.push(fs);

    }

    if (!fitted.length) continue;

    fitted.sort(function (x, y) { return x - y; });

    var step = fitted[Math.floor(fitted.length / 2)];

    if (!(step > 0.2)) continue;

    var tol = Math.max(0.6, step * 0.03);

    var hits = lgmIsoFamHits(fus[1], step, tol) + lgmIsoFamHits(fus[2], step, tol);

    if (!(hits > 0)) continue;

    valid = true;

    if (hits > best.hits + 1e-9 ||

      (Math.abs(hits - best.hits) <= 1e-9 &&

        Math.abs(t - ISO_ANGLE_BASE) < Math.abs(best.theta - ISO_ANGLE_BASE))) {

      best.theta = t;

      best.step = step;

      best.hits = hits;

    }

  }

  if (!valid) return { theta: ISO_ANGLE_BASE, step: 0, hits: 0 };

  return best;

}



// 三族共点联合投票：以候选锚点作为三族共点基准，取三族穿过的锚点总数最多者。

// 三族的 origin 全部由同一个基准点推出，保证严格共点（不得各自独立平移）。

function lgmIsoJointPhase(fams, anchors, step, tol) {

  var res = { hits: -1, point: anchors[0], perFam: [0, 0, 0] };

  var n = anchors.length;

  var stride = Math.ceil(n / 48);

  if (stride < 1) stride = 1;

  for (var i = 0; i < n; i += stride) {

    var p = anchors[i];

    var total = 0;

    var per = [];

    for (var f = 0; f < fams.length; f++) {

      var o = fams[f].nx * p[0] + fams[f].ny * p[1];

      var hit = 0;

      for (var j = 0; j < n; j++) {

        var u = fams[f].nx * anchors[j][0] + fams[f].ny * anchors[j][1];

        var r = (u - o) % step;

        if (r < 0) r += step;

        if (Math.min(r, step - r) <= tol) hit++;

      }

      per.push(hit);

      total += hit;

    }

    if (total > res.hits) {

      res.hits = total;

      res.point = p;

      res.perFam = per;

    }

  }

  return res;

}



// 在选中对象范围内绘制等轴测三向网格


// ===== 实测贴合（12-08 v3）：按"族方向直边"拟合角度 / 格距 / 相位 =====
// 原则：每个族的网格线必须与同方向的图形边共线；等轴测交点一般只属于两族，不能用三族共点做基准。
function lgmPtNear(a, b, eps) {
  if (!a || !b) return false;
  return Math.abs(a[0] - b[0]) <= eps && Math.abs(a[1] - b[1]) <= eps;
}

// 递归收集直线段：{x1,y1,x2,y2,len,ang,ux,uy}，ang 归一化到 [0,180)
function lgmIsoSegs(item, out) {
  if (!item) return;
  var t = item.typename, i, k;
  if (t === 'GroupItem') {
    var kids = item.pageItems;
    for (i = 0; i < kids.length; i++) lgmIsoSegs(kids[i], out);
    return;
  }
  var paths = [];
  if (t === 'PathItem') paths.push(item);
  else if (t === 'CompoundPathItem') {
    for (k = 0; k < item.pathItems.length; k++) paths.push(item.pathItems[k]);
  }
  for (k = 0; k < paths.length; k++) {
    var path = paths[k];
    var pp = path.pathPoints;
    if (!pp || pp.length < 2) continue;
    var n = pp.length, closed = false;
    try { closed = path.closed; } catch (eClose) { closed = false; }
    var last = closed ? n : n - 1;
    for (i = 0; i < last; i++) {
      var p1 = pp[i], p2 = pp[(i + 1) % n];
      if (!lgmPtNear(p1.rightDirection, p1.anchor, 0.02)) continue;
      if (!lgmPtNear(p2.leftDirection, p2.anchor, 0.02)) continue;
      var x1 = p1.anchor[0], y1 = p1.anchor[1];
      var x2 = p2.anchor[0], y2 = p2.anchor[1];
      var len = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
      if (len < 0.5) continue;
      var ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      while (ang < 0) ang += 180;
      while (ang >= 180) ang -= 180;
      out.push({
        x1: x1, y1: y1, x2: x2, y2: y2, len: len, ang: ang,
        ux: (x1 + x2) / 2, uy: (y1 + y2) / 2
      });
    }
  }
}

// 方向差（两方向均以 [0,180) 表示）
function lgmDirDiff(a, b) {
  var d = Math.abs(a - b);
  if (d > 90) d = 180 - d;
  return d;
}

// 由直段方向统计斜线两族角度（长度加权）
function lgmIsoSlantFromSegs(segs) {
  var wUp = 0, sUp = 0, wDn = 0, sDn = 0, i, a, L;
  for (i = 0; i < segs.length; i++) {
    a = segs[i].ang; L = segs[i].len;
    if (a >= 18 && a <= 42) { sUp += a * L; wUp += L; }
    else if (a >= 138 && a <= 162) { sDn += a * L; wDn += L; }
  }
  return { up: wUp > 0 ? sUp / wUp : -1, dn: wDn > 0 ? sDn / wDn : -1, wUp: wUp, wDn: wDn };
}

// 合成关于竖轴对称的斜线角
function lgmIsoMergeAngle(st) {
  var up = st.up, dn = st.dn, theta = ISO_ANGLE_BASE;
  if (up > 0 && dn > 0) theta = (up + (180 - dn)) / 2;
  else if (up > 0) theta = up;
  else if (dn > 0) theta = 180 - dn;
  if (theta < 18) theta = 18;
  if (theta > 42) theta = 42;
  return theta;
}

// 按族收集"与该族平行的边"的法向位置 u 与权重（边长）
function lgmIsoFamEdges(segs, fams, famAng) {
  var us = [[], [], []], ws = [[], []], f, i, u, w;
  var outU = [[], [], []], outW = [[], [], []];
  for (i = 0; i < segs.length; i++) {
    for (f = 0; f < fams.length; f++) {
      if (lgmDirDiff(segs[i].ang, famAng[f]) > 6) continue;
      u = fams[f].nx * segs[i].ux + fams[f].ny * segs[i].uy;
      w = segs[i].len;
      var arr = outU[f], war = outW[f], found = false;
      for (var q = 0; q < arr.length; q++) {
        if (Math.abs(arr[q] - u) <= 0.35) {
          if (w > war[q]) war[q] = w;
          found = true;
          break;
        }
      }
      if (!found) { arr.push(u); war.push(w); }
    }
  }
  return { u: outU, w: outW };
}

// 给定 origin 时某族的加权命中
function lgmIsoHitsAt(uArr, wArr, origin, step, tol) {
  var hit = 0, wsum = 0;
  for (var i = 0; i < uArr.length; i++) {
    var r = (uArr[i] - origin) % step;
    if (r < 0) r += step;
    if (Math.min(r, step - r) <= tol) { hit++; wsum += wArr[i]; }
  }
  return { hit: hit, w: wsum };
}

// 取权重最大的前 k 个族常数候选（用于共点枚举，防止组合爆炸）
function lgmIsoTopU(uArr, wArr, k) {
  var idx = [], i;
  for (i = 0; i < uArr.length; i++) idx.push(i);
  idx.sort(function (x, y) { return (wArr[y] || 0) - (wArr[x] || 0); });
  var out = [];
  for (i = 0; i < idx.length && i < k; i++) out.push(uArr[idx[i]]);
  return out;
}

// 某族的独立最佳相位（按加权命中）
function lgmIsoBestFamily(uArr, wArr, step, tol) {
  var best = { hit: 0, w: 0, origin: 0, have: 0 };
  for (var i = 0; i < uArr.length; i++) {
    var h = lgmIsoHitsAt(uArr, wArr, uArr[i], step, tol);
    if (h.w > best.w) { best.hit = h.hit; best.w = h.w; best.origin = uArr[i]; best.have = 1; }
  }
  return best;
}

// 全族评估：返回加权命中率与三族 origin
function lgmIsoEval(edges, step, totalW, shortSide) {
  var tol = Math.max(0.75, step * 0.03), f, per = [], origins = [], wsum = 0, tot = 0;
  for (f = 0; f < 3; f++) {
    if (!edges.u[f].length) { per.push(0); origins.push(0); continue; }
    var bf = lgmIsoBestFamily(edges.u[f], edges.w[f], step, tol);
    per.push(bf.hit); origins.push(bf.origin); wsum += bf.w; tot += bf.hit;
  }
  return {
    step: step, tol: tol, perFam: per, origins: origins, w: wsum,
    rate: totalW > 0 ? wsum / totalW : 0, hits: tot
  };
}

// 候选格距：同族相邻边位置差值的 1~4 等分
function lgmIsoStepCands(famU, shortSide) {
  var lo = shortSide / 14, hi = shortSide / 3, vals = [], f, a, b;
  for (f = 0; f < famU.length; f++) {
    var u = famU[f];
    if (u.length < 2) continue;
    var s = u.slice(0);
    s.sort(function (x, y) { return x - y; });
    for (a = 0; a < s.length; a++) {
      for (b = a + 1; b < s.length; b++) {
        var d = s[b] - s[a];
        for (var k = 1; k <= 4; k++) {
          var c = d / k;
          if (c >= lo - 1e-6 && c <= hi + 1e-6) vals.push(c);
        }
      }
    }
  }
  vals.sort(function (x, y) { return x - y; });
  var res = [];
  for (var m = 0; m < vals.length; m++) {
    if (!res.length || vals[m] - res[res.length - 1] > res[res.length - 1] * 0.015) res.push(vals[m]);
  }
  if (res.length > 48) {
    var thin = [], stp = Math.ceil(res.length / 48);
    for (var z = 0; z < res.length; z += stp) thin.push(res[z]);
    res = thin;
  }
  return res;
}

// 求解：角度由斜边方向，格距由同族边位置差，相位逐族过边
function lgmIsoSolve(segs, anchors, shortSide) {
  var slant = lgmIsoSlantFromSegs(segs);
  var thetaFit = lgmIsoMergeAngle(slant);
  // 三族等距 + 三族共点 同时成立，数学上只允许 2*sin(theta) 为整数，
  // 唯一合法解是 theta=30（标准等轴测）。故族角固定 30，实测角只作参考。
  var theta = ISO_ANGLE_BASE;
  var fams = lgmIsoFamilies(theta);
  var famAng = [90, theta, 180 - theta];
  var edges = lgmIsoFamEdges(segs, fams, famAng);

  var totalW = 0, f, i;
  for (f = 0; f < 3; f++) for (i = 0; i < edges.w[f].length; i++) totalW += edges.w[f][i];

  lgmLogGrid('ISO fit slant up=' + (slant.up > 0 ? Math.round(slant.up * 100) / 100 : -1)
    + ' dn=' + (slant.dn > 0 ? Math.round(slant.dn * 100) / 100 : -1)
    + ' theta=' + Math.round(theta * 100) / 100
    + ' thetaFit=' + Math.round(thetaFit * 100) / 100
    + ' wUp=' + Math.round(slant.wUp * 10) / 10 + ' wDn=' + Math.round(slant.wDn * 10) / 10
    + ' edges=' + edges.u[0].length + ',' + edges.u[1].length + ',' + edges.u[2].length
    + ' segs=' + segs.length);

  var res = {
    theta: theta, step: 0, origins: [0, 0, 0], base: null, hits: 0, total: 0, rate: 0,
    perFam: [0, 0, 0], mode: 'none', famU: null, npts: segs.length, nsegs: segs.length, fromSegs: true
  };
  if (!(totalW > 0)) return res;

  var cands = lgmIsoStepCands(edges.u, shortSide);
  if (!cands.length) return res;

  // 三族共点硬约束：三族线必须落在同一套等轴测格点上。
  // 设格点 (x0,y0)，取 c0 = x0、c1 = -sin(th)*x0 + cos(th)*y0，则第三族的族常数必然满足
  //   c2 = -c1 - 2*sin(th)*c0
  // 三族以同一 step 等距铺开，任意三条线就必交于同一格点，节点不再错位。
  var k2 = 2 * Math.sin(theta * Math.PI / 180);
  var u0 = edges.u[0], w0 = edges.w[0];
  var u1 = edges.u[1], w1 = edges.w[1];
  var u2 = edges.u[2], w2 = edges.w[2];
  var c0s = lgmIsoTopU(u0, w0, 14);
  var c1s = lgmIsoTopU(u1, w1, 14);
  var totalEdges = u0.length + u1.length + u2.length;
  var target = shortSide / ISO_DIV;
  var picks = [], c, a, b;
  for (c = 0; c < cands.length; c++) {
    var cstep = cands[c];
    var ctol = Math.max(0.75, cstep * 0.03);
    var bst = null;
    for (a = 0; a < c0s.length; a++) {
      var hh0 = lgmIsoHitsAt(u0, w0, c0s[a], cstep, ctol);
      for (b = 0; b < c1s.length; b++) {
        var cc2 = -(c1s[b] + k2 * c0s[a]);
        var hh1 = lgmIsoHitsAt(u1, w1, c1s[b], cstep, ctol);
        var hh2 = lgmIsoHitsAt(u2, w2, cc2, cstep, ctol);
        var wsum = hh0.w + hh1.w + hh2.w;
        if (!bst || wsum > bst.w + 1e-9) {
          bst = { w: wsum, c: [c0s[a], c1s[b], cc2], per: [hh0.hit, hh1.hit, hh2.hit], step: cstep };
        }
      }
    }
    if (!bst) continue;
    var devP = Math.abs(Math.log(cstep / target) / Math.LN2);
    var pMin = Math.min(bst.per[0], bst.per[1], bst.per[2]);
    var pMax = Math.max(bst.per[0], bst.per[1], bst.per[2]);
    var bal = pMax > 0 ? pMin / pMax : 0;
    bst.rate = totalW > 0 ? bst.w / totalW : 0;
    bst.score = bst.rate - 0.10 * devP + 0.10 * bal;
    picks.push(bst);
  }
  if (!picks.length) return res;
  var bestPk = null;
  for (c = 0; c < picks.length; c++) {
    if (!bestPk || picks[c].score > bestPk.score + 1e-9) bestPk = picks[c];
  }
  if (!(bestPk.w > 0)) return res;

  res.step = bestPk.step;
  res.origins = [bestPk.c[0], bestPk.c[1], bestPk.c[2]];
  res.perFam = [bestPk.per[0], bestPk.per[1], bestPk.per[2]];
  res.hits = bestPk.per[0] + bestPk.per[1] + bestPk.per[2];
  res.total = totalEdges;
  res.rate = bestPk.rate;
  res.mode = 'joint';
  res.base = [bestPk.c[0], bestPk.c[1]];
  res.famU = [edges.u[0].slice(0), edges.u[1].slice(0), edges.u[2].slice(0)];
  return res;
}

function drawIsometricGrid(layer, existingLines) {

  if (!layer) { lgmLogGrid('ISO abort: no layer'); return; }

  var doc = app.activeDocument;

  // 重跑前自动删除旧网格组，避免新旧网格叠印造成线位错乱
  try {
    var ogList = doc.groupItems;
    for (var ogI = ogList.length - 1; ogI >= 0; ogI--) {
      var ogName = '';
      try { ogName = ogList[ogI].name; } catch (eOGn) {}
      if (ogName === 'Isometric Grid') {
        try { ogList[ogI].remove(); } catch (eOGr) {}
      }
    }
  } catch (eOG) {}

  var sel = doc.selection;

  if (!sel || sel.length === 0) { lgmLogGrid('ISO abort: empty selection'); return; }



  var left = 1e12, top = -1e12, right = -1e12, bottom = 1e12;

  for (var i = 0; i < sel.length; i++) {

    var b = sel[i].geometricBounds;

    if (!b) continue;

    if (b[0] < left) left = b[0];

    if (b[1] > top) top = b[1];

    if (b[2] > right) right = b[2];

    if (b[3] < bottom) bottom = b[3];

  }

  var w = right - left, h = top - bottom;

  if (!(w > 0.01) || !(h > 0.01)) { lgmLogGrid('ISO abort: bad bounds w=' + w + ' h=' + h); return; }

  var shortSide = Math.min(w, h);



  var anchors = [];

  for (var a0 = 0; a0 < sel.length; a0++) lgmCollectAnchors(sel[a0], anchors);

  if (anchors.length < 2) { lgmLogGrid('ISO abort: anchors=' + anchors.length); return; }

  lgmLogGrid('ISO start w=' + Math.round(w * 100) / 100 + ' h=' + Math.round(h * 100) / 100 + ' anchors=' + anchors.length);



  // 角度、格距、相位：由选中图形同方向的直边实测反推
  // 角度 = 斜边两族方向长度加权；格距 = 同族边位置差的整数分之一；相位 = 逐族过真实边线

  var segs = [];

  for (var si = 0; si < sel.length; si++) lgmIsoSegs(sel[si], segs);

  var solve = lgmIsoSolve(segs, anchors, shortSide);

  var theta = solve.theta;

  var step = solve.step;

  if (!(step > 0.2)) { lgmLogGrid('ISO abort: bad step=' + step); return; }

  var fams = lgmIsoFamilies(theta);

  var tol = Math.max(0.6, step * 0.02);

  var origins = solve.origins;

  var base = solve.base;



  lgmLogGrid('ISO angle=' + Math.round(theta * 100) / 100

    + ' step=' + Math.round(step * 1000) / 1000

    + ' mode=' + solve.mode

    + ' base=' + (base ? ('(' + Math.round(base[0] * 100) / 100 + ',' + Math.round(base[1] * 100) / 100 + ')') : 'edge')

    + ' hits=' + solve.hits + '/' + solve.total

    + ' rate=' + Math.round(solve.rate * 1000) / 10 + '%'

    + ' perFam=' + solve.perFam.join(',')

    + ' segs=' + segs.length

    + ' div=' + Math.round(shortSide / step * 100) / 100);



  // 覆盖区域：以图形中心为正方形，每边整格外扩 2 格（只影响裁剪范围，不影响相位）

  var gcx = (left + right) / 2, gcy = (top + bottom) / 2;

  var gside = Math.max(w, h) / 2 + step * 2;

  var rect = [gcx - gside, gcy + gside, gcx + gside, gcy - gside];

  var corners = [

    [rect[0], rect[1]], [rect[2], rect[1]],

    [rect[0], rect[3]], [rect[2], rect[3]],

  ];



  var gridGroup = null;

  for (var f2 = 0; f2 < fams.length; f2++) {

    var fam = fams[f2];

    // 三族法向间距完全相等，均为 step，才能构成正等边三角网

    var famStep = step;

    if (!(famStep > 0.2)) { lgmLogGrid('ISO fam' + f2 + ' skip famStep=' + famStep); continue; }



    var origin = origins[f2];

    var uMin = 1e12, uMax = -1e12;

    for (var c = 0; c < corners.length; c++) {

      var uu = fam.nx * corners[c][0] + fam.ny * corners[c][1];

      if (uu < uMin) uMin = uu;

      if (uu > uMax) uMax = uu;

    }

    if ((uMax - uMin) / famStep > 300) { lgmLogGrid('ISO fam' + f2 + ' skip too many'); continue; }

    // 线位：三族共用同一等距步长，三角网格节点严格共点，并覆盖整幅画面
    var posList = [];
    var posMode = 'uniform';
    {
      var kStart = Math.ceil((uMin - origin) / famStep);
      var kEnd = Math.floor((uMax - origin) / famStep);
      for (var kk = kStart; kk <= kEnd; kk++) posList.push(origin + kk * famStep);
    }
    var beforeN = existingLines.length;
    for (var pi = 0; pi < posList.length; pi++) {

      var uk = posList[pi];

      var px = uk * fam.nx, py = uk * fam.ny;

      var seg = lgmClipLineToRect(px, py, fam.dx, fam.dy, rect);

      if (!seg) continue;

      var ddx = seg[1][0] - seg[0][0], ddy = seg[1][1] - seg[0][1];

      if (Math.sqrt(ddx * ddx + ddy * ddy) < 1) continue;

      if (!CONFIG.lineColor) continue;

      if (!gridGroup) {

        gridGroup = layer.groupItems.add();

        gridGroup.name = 'Isometric Grid';

      }

      createGuideline(seg[0][0], seg[0][1], seg[1][0], seg[1][1], gridGroup, existingLines);

    }

    lgmLogGrid('ISO fam' + f2 + ' famStep=' + Math.round(famStep * 1000) / 1000 + ' pos=' + posMode + ' lines=' + posList.length + ' drawn=' + (existingLines.length - beforeN));

  }

  lgmLogGrid('ISO done total=' + existingLines.length);

}



// =================================================================

// SECTION 7.5: DIMENSION ANNOTATION (尺寸标注)

// 外框线 + 顶部水平尺寸链 + 左侧垂直尺寸链，刻度取自图形锚点投影

// =================================================================



// 标注数值格式化：整数保留一位小数（12.0），带小数保留两位（0.50/3.60），0 写作 0；不写单位

function lgmFmtDim(v) {

  var n = Math.round(v * 100) / 100;

  if (Math.abs(n) < 0.005) return '0';

  var s = n.toFixed(2);

  if (s.charAt(s.length - 1) === '0' && s.charAt(s.length - 2) === '0' && s.charAt(s.length - 3) === '.') {

    s = n.toFixed(1);

  }

  return s;

}



// 倍率格式化：整数写成 1x，小数保留两位，如 1.05x

function lgmFmtX(m) {

  var n = Math.round(m * 100) / 100;

  if (Math.abs(n - Math.round(n)) < 0.005) return String(Math.round(n)) + 'x';

  return n.toFixed(2) + 'x';

}



// 一维坐标去重排序：容差内视为同一点，保留首个

function lgmUniqCoord(vals, tol) {

  vals.sort(function (a, b) {

    return a - b;

  });

  var out = [];

  for (var i = 0; i < vals.length; i++) {

    if (out.length === 0 || vals[i] - out[out.length - 1] > tol) out.push(vals[i]);

  }

  return out;

}



// 过近刻度合并：间距小于 minGap 视为同一刻度端点，中间点丢弃、首尾保留

function lgmMergeNear(list, minGap) {

  if (!list || list.length < 3 || !(minGap > 0)) return list;

  var out = [list[0]];

  for (var i = 1; i < list.length - 1; i++) {

    if (list[i] - out[out.length - 1] < minGap) continue;

    if (list[list.length - 1] - list[i] < minGap) continue;

    out.push(list[i]);

  }

  out.push(list[list.length - 1]);

  return out;

}



// 标注点过密时抽稀，最多保留 maxN 个（含首尾）

function lgmThinCoord(list, maxN) {

  if (list.length <= maxN || maxN < 2) return list;

  var out = [];

  for (var i = 0; i < maxN; i++) {

    var idx = Math.round((i * (list.length - 1)) / (maxN - 1));

    out.push(list[idx]);

  }

  return lgmUniqCoord(out, 0.0001);

}



// 刻度点过近时合并：成对出现的接手点会画出并排双刻度线，且窄槽放不下数字

function lgmMergeNear(list, minGap) {

  if (!list || list.length <= 2 || !(minGap > 0)) return list;

  var out = [list[0]];

  for (var i = 1; i < list.length - 1; i++) {

    if (list[i] - out[out.length - 1] >= minGap) out.push(list[i]);

  }

  var last = list[list.length - 1];

  while (out.length > 1 && last - out[out.length - 1] < minGap) out.pop();

  out.push(last);

  return out;

}



// 文档标尺单位字符串（文字字号只接受 pt，需按文档单位换算）

function lgmRulerUnitStr() {

  var u = null;

  try {

    u = app.activeDocument.rulerUnits;

  } catch (e) {

    return 'pt';

  }

  try {

    if (u === RulerUnits.Millimeters) return 'mm';

    if (u === RulerUnits.Centimeters) return 'cm';

    if (u === RulerUnits.Inches) return 'in';

    if (u === RulerUnits.Picas) return 'pc';

    if (u === RulerUnits.Pixels) return 'px';

    if (u === RulerUnits.Points) return 'pt';

  } catch (e2) {}

  return 'pt';

}



function lgmToPt(v) {

  try {

    return new UnitValue(v, lgmRulerUnitStr()).as('pt');

  } catch (e) {

    return v;

  }

}



// 标注日志（%TEMP%\lgm_dim.txt），排查尺寸标注问题用

var LGM_DIM_LOG_ON = true;

function lgmDimLog(msg) {

  if (!LGM_DIM_LOG_ON) return;

  try {

    var f = new File(Folder.temp.fsName + '/lgm_dim.txt');

    f.encoding = 'UTF-8';

    f.open('a');

    f.writeln(msg);

    f.close();

  } catch (e) {}

}



// 标注字体：优先黑体系字体，取不到则保持默认

var LGM_DIM_FONT = null, LGM_DIM_FONT_TRIED = false;

function lgmDimFont() {

  if (LGM_DIM_FONT_TRIED) return LGM_DIM_FONT;

  LGM_DIM_FONT_TRIED = true;

  var names = ['MicrosoftYaHei', 'MicrosoftYaHei-Bold', 'SimHei', 'HeitiSC-Regular', 'STHeitiSC-Light', 'SourceHanSansSC-Regular', 'NotoSansSC-Regular', 'PingFangSC-Regular'];

  for (var i = 0; i < names.length; i++) {

    try {

      var f = app.textFonts.getByName(names[i]);

      if (f) {

        LGM_DIM_FONT = f;

        lgmDimLog('dim font = ' + f.name);

        return f;

      }

    } catch (e) {}

  }

  // 兜底：在已安装字体里找黑体/雅黑

  try {

    for (var k = 0; k < app.textFonts.length; k++) {

      var tf2 = app.textFonts[k];

      var nm = '' + tf2.name + ' ' + tf2.family;

      if (/hei|yahei|SansSC|SourceHanSans/i.test(nm) && !/Song|Ming|Serif/i.test(nm)) {

        LGM_DIM_FONT = tf2;

        lgmDimLog('dim font fallback = ' + tf2.name);

        return tf2;

      }

    }

  } catch (eL) {}

  lgmDimLog('dim font = null (default)');

  return null;

}



// 创建一条标注文字，rotate=true 时字符旋转 90 度（用于左侧纵轴）

function lgmAddDimText(layer, str, sizePt, rotate) {

  var tf = null;

  try {

    tf = layer.textFrames.add();

    tf.contents = str;

    var ca = tf.textRange.characterAttributes;

    ca.size = sizePt;

    try {

      ca.fillColor = colorFromRGBArray(CONFIG.lineColor);

    } catch (eF) {}

    try {

      ca.strokeColor = new NoColor();

    } catch (eS) {}

    try {

      var fnt = lgmDimFont();

      if (fnt) ca.textFont = fnt;

    } catch (eFont) {}

    if (rotate) {

      try {

        ca.rotation = 90;

      } catch (eR) {}

    }

  } catch (e) {

    return null;

  }

  return tf;

}



// 尺寸标注：外框 + 内部斜线 + 顶部/底部/左侧三向尺寸链

// 创建一条标注并按中心点定位，rotate90=true 时整体旋转 90 度（用于左侧纵轴）

// 第 idx 个刻度点两侧到最近相邻点（或边界）的最小距离，用于限制文字长度

function lgmDimSlot(arr, idx, lo, hi) {

  var v = arr[idx];

  var l = idx > 0 ? Math.abs(v - arr[idx - 1]) : Math.abs(v - lo);

  var r = idx < arr.length - 1 ? Math.abs(arr[idx + 1] - v) : Math.abs(hi - v);

  var slot = Math.min(l, r);

  if (!(slot > 0)) slot = 0;

  return slot;

}



function lgmPlaceDimText(layer, str, sizePt, cx, cy, mode, slot) {

  var tf = lgmAddDimText(layer, str, sizePt, false);

  if (!tf) {

    lgmDimLog('text FAILED: "' + str + '" mode=' + mode);

    return null;

  }

  var tw = 0, th = 0;

  try {

    tw = tf.width;

    th = tf.height;

  } catch (eW) {}

  // 字号统一：不做逐字缩放；实在放不下就不画，避免与相邻数字压在一起

  // 每个刻度都要有数字：不再因放不下而丢弃，只记录实测宽度供后续调字号

  lgmDimLog('text: "' + str + '" mode=' + mode + ' tw=' + tw.toFixed(2) + ' th=' + th.toFixed(2) + ' slot=' + (slot ? slot.toFixed(2) : '0'));

  if (mode === 0) {

    try {

      tf.position = [cx - tw / 2, cy + th];

    } catch (eP0) {}

  } else if (mode === 1) {

    try {

      tf.position = [cx - tw / 2, cy - th];

    } catch (eP1) {}

  } else {

    // 左侧链：数字水平摆放，不旋转，贴在横线左侧外侧，垂直居中

    try {

      tf.position = [cx - tw, cy + th / 2];

    } catch (eP2) {}

  }

  return tf;

}



// 测量一组标注文字在指定字号下的宽度（用临时文本框测后删除）

function lgmMeasureDimItems(layer, items, sizePt) {

  var tf = lgmAddDimText(layer, '0', sizePt, false);

  if (!tf) return null;

  var hh = 0;

  try { hh = tf.height; } catch (eH) {}

  var ws = [];

  for (var i = 0; i < items.length; i++) {

    var ww = 0;

    try {

      tf.contents = items[i].str;

      ww = tf.width;

    } catch (eW) { ww = 0; }

    ws.push(ww);

  }

  var dw = 0;

  try {

    tf.contents = '0';

    dw = tf.width;

  } catch (eD) {}

  try { tf.remove(); } catch (eR) {}

  return { w: ws, h: hh, dw: dw };

}



// 标注文字包围盒：mode 0=顶部（线上方） 1=底部（线下方） 2=左侧（线左侧）

function lgmDimTextBox(it, tw, th) {

  if (it.mode === 0) return [it.x - tw / 2, it.y, it.x + tw / 2, it.y + th];

  if (it.mode === 1) return [it.x - tw / 2, it.y - th, it.x + tw / 2, it.y];

  if (it.mode === 3) return [it.x, it.y - th / 2, it.x + tw, it.y + th / 2];

  return [it.x - tw, it.y - th / 2, it.x, it.y + th / 2];

}



// 所有数字统一字号；一旦任意两个重叠，全部小 2 号再试，直到不重叠或到最小字号

function lgmDrawDimTextsAuto(layer, items, baseSize) {

  if (!items || items.length === 0 || !(baseSize > 0)) return;

  var minSize = Math.max(2, baseSize * 0.35);

  var size = baseSize, best = null;

  while (true) {

    var m = lgmMeasureDimItems(layer, items, size);

    if (!m) { lgmDimLog('text fit: measure failed'); return; }

    // 相邻数字至少要隔一个数字的宽度，且不允许相交

    var need = m.dw > 0 ? m.dw : m.h * 0.5;

    var bx = [], bad = false;

    for (var i = 0; i < items.length; i++) bx.push(lgmDimTextBox(items[i], m.w[i], m.h));

    for (var i2 = 0; i2 < bx.length && !bad; i2++) {

      for (var j = i2 + 1; j < bx.length; j++) {

        var A = bx[i2], B = bx[j];

        var ox = Math.min(A[2], B[2]) - Math.max(A[0], B[0]);

        var oy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]);

        if (oy > 0) {

          var gx = Math.max(A[0], B[0]) - Math.min(A[2], B[2]);

          if (gx < need) { bad = true; break; }

        }

        if (ox > 0) {

          var gy = Math.max(A[1], B[1]) - Math.min(A[3], B[3]);

          if (gy < need) { bad = true; break; }

        }

      }

    }

    best = { size: size, w: m.w, h: m.h, dw: need };

    if (!bad) break;

    if (size - 1 < minSize) break;

    size = size - 1;

  }

  lgmDimLog('text gap: k=' + LGM_DIM_GAP_K + ' dw=' + best.dw.toFixed(2) + ' gap=' + (best.dw * LGM_DIM_GAP_K).toFixed(2));

  lgmDimLog('text fit: base=' + baseSize.toFixed(2) + ' final=' + best.size.toFixed(2) + ' digitW=' + best.dw.toFixed(2) + ' n=' + items.length);

  for (var k = 0; k < items.length; k++) {

    var it = items[k], tw = best.w[k], th = best.h;

    var tf = lgmAddDimText(layer, it.str, best.size, false);

    if (!tf) { lgmDimLog('text FAILED: ' + it.str); continue; }

    try {

      // 数字与尺寸线的间距：数字宽 × 1.5（随字号缩放，够呼吸又不远）

      var gapS = (best.dw > 0 ? best.dw : th * 0.5) * LGM_DIM_GAP_K;

      if (it.mode === 0) tf.position = [it.x - tw / 2, it.y + gapS + th];

      else if (it.mode === 1) tf.position = [it.x - tw / 2, it.y - gapS];

      else if (it.mode === 3) tf.position = [it.x + gapS, it.y + th / 2];

      else tf.position = [it.x - gapS - tw, it.y + th / 2];

    } catch (eP) {}

  }

}



// 数字与尺寸线的间距系数（相对数字宽度；调大更远，调小更近）

var LGM_DIM_TEXT_K = 0.0135; // 刻度数字字号系数（相对图形短边，随 logo 尺寸缩放）

var LGM_DIM_GAP_K = 2.0;



// 尺寸标注专用画线：不走 createGuideline 的去重逻辑（否则同 x 的上/下刻度短线会被判重丢掉）

function lgmDimPath(layer, x1, y1, x2, y2) {

  if (!CONFIG.lineColor) return null;

  try {

    var line = layer.pathItems.add();

    line.setEntirePath([[x1, y1], [x2, y2]]);

    line.stroked = true;

    line.strokeWidth = CONFIG.sqStrokeW;

    line.strokeColor = colorFromRGBArray(CONFIG.lineColor);

  line.opacity = CONFIG.lineOpacity;

    line.filled = false;

    return line;

  } catch (e) {

    return null;

  }

}



var lgmSegGidSeq = 0;

// 图形轮廓采样点（含曲线细分点），用于无斜线时求外框真实切点

var lgmContourPts = [];

// 收集路径中的直线段（曲线段跳过），输出 [[p0, p1, len, isCurve, gid], ...]

function lgmCollectSegs(item, out) {

  if (!item) return;

  var tn = '';

  try {

    tn = item.typename;

  } catch (eT) {

    return;

  }

  if (tn === 'GroupItem') {

    for (var i = 0; i < item.pageItems.length; i++) lgmCollectSegs(item.pageItems[i], out);

  } else if (tn === 'CompoundPathItem') {

    for (var j = 0; j < item.pathItems.length; j++) lgmCollectSegs(item.pathItems[j], out);

  } else if (tn === 'PathItem') {

    var pts = null;

    try {

      pts = item.pathPoints;

    } catch (eP) {}

    if (!pts || pts.length < 2) return;

    var gid = lgmSegGidSeq++;

    var n = pts.length;

    var cnt = item.closed ? n : n - 1;

    for (var k = 0; k < cnt; k++) {

      var pa = pts[k], pb = pts[(k + 1) % n];

      var p0 = pa.anchor, p1 = pb.anchor;

      if (!p0 || !p1) continue;

      var dx = p1[0] - p0[0], dy = p1[1] - p0[1];

      var segLen = Math.sqrt(dx * dx + dy * dy);

      if (!(segLen > 1e-6)) continue;

      var r0 = pa.rightDirection, l1 = pb.leftDirection;

      var hA = 0, hB = 0;

      if (r0) hA = Math.sqrt(Math.pow(r0[0] - p0[0], 2) + Math.pow(r0[1] - p0[1], 2));

      if (l1) hB = Math.sqrt(Math.pow(l1[0] - p1[0], 2) + Math.pow(l1[1] - p1[1], 2));

      var isCurve = (hA > segLen * 0.02 || hB > segLen * 0.02) ? 1 : 0;

      // 控制柄到弦的垂直偏离占比：接近 0 说明几何上是直边（Illustrator 常把直线存成共线手柄的曲线）

      var devMax = 0, uxS = dx / segLen, uyS = dy / segLen;

      if (r0) { var d0 = Math.abs((r0[0] - p0[0]) * uyS - (r0[1] - p0[1]) * uxS); if (d0 > devMax) devMax = d0; }

      if (l1) { var d1 = Math.abs((l1[0] - p1[0]) * uyS - (l1[1] - p1[1]) * uxS); if (d1 > devMax) devMax = d1; }

      out.push([[p0[0], p0[1]], [p1[0], p1[1]], segLen, isCurve, gid, devMax / segLen]);

      // 记录轮廓采样点：线段两端 + 曲线细分点

      lgmContourPts.push([p0[0], p0[1]]);

      lgmContourPts.push([p1[0], p1[1]]);

      if (isCurve) {

        var c0x = r0 ? r0[0] : p0[0], c0y = r0 ? r0[1] : p0[1];

        var c1x = l1 ? l1[0] : p1[0], c1y = l1 ? l1[1] : p1[1];

        for (var tb = 1; tb < 96; tb++) {

          var tt = tb / 96, mt = 1 - tt;

          var bx = mt * mt * mt * p0[0] + 3 * mt * mt * tt * c0x + 3 * mt * tt * tt * c1x + tt * tt * tt * p1[0];

          var by = mt * mt * mt * p0[1] + 3 * mt * mt * tt * c0y + 3 * mt * tt * tt * c1y + tt * tt * tt * p1[1];

          lgmContourPts.push([bx, by]);

        }

      }

    }

  }

}



// 判断图形自带斜线并延长到外框内绘制；无斜线则不画

// 判断交点是否真正落在原始线段本体上（延长线上产生的假交点返回 false）

function lgmOnSeg(px, py, p0, p1, tol) {

  var dx = p1[0] - p0[0], dy = p1[1] - p0[1];

  var L2 = dx * dx + dy * dy;

  if (!(L2 > 0)) return false;

  var t = ((px - p0[0]) * dx + (py - p0[1]) * dy) / L2;

  var cx = px, cy = py;

  if (t < 0) { cx = p0[0]; cy = p0[1]; }

  else if (t > 1) { cx = p1[0]; cy = p1[1]; }

  var ex = px - cx, ey = py - cy;

  return Math.sqrt(ex * ex + ey * ey) <= tol;

}



// 判断交点是否落在整条路径的任一原始线段上（多段折线/曲线只取到子段时，避免误判为假交点）

function lgmOnAnySeg(px, py, segs, tol, gid) {

  for (var i = 0; i < segs.length; i++) {

    if (segs[i][4] !== gid) continue;

    if (lgmOnSeg(px, py, segs[i][0], segs[i][1], tol)) return true;

  }

  return false;

}



// 四条外框边是否与图形本体线重合（重合边上的延长线交点一律无效）

var lgmEdgeCoincide = [false, false, false, false];

function lgmDetectEdgeCoincide(segs, left, top, right, bottom, tolSide) {

  var acc = [0, 0, 0, 0];

  for (var i = 0; i < segs.length; i++) {

    var a = segs[i][0], b = segs[i][1], ln = segs[i][2];

    if (Math.abs(a[0] - left) <= tolSide && Math.abs(b[0] - left) <= tolSide) acc[0] += ln;

    if (Math.abs(a[1] - top) <= tolSide && Math.abs(b[1] - top) <= tolSide) acc[1] += ln;

    if (Math.abs(a[0] - right) <= tolSide && Math.abs(b[0] - right) <= tolSide) acc[2] += ln;

    if (Math.abs(a[1] - bottom) <= tolSide && Math.abs(b[1] - bottom) <= tolSide) acc[3] += ln;

  }

  var hSide = top - bottom, wSide = right - left;

  var res = [

    acc[0] >= hSide * 0.30,

    acc[1] >= wSide * 0.30,

    acc[2] >= hSide * 0.30,

    acc[3] >= wSide * 0.30,

  ];

  lgmDimLog('edge coincide: L=' + (res[0] ? 1 : 0) + '(' + acc[0].toFixed(1) + ') T=' + (res[1] ? 1 : 0) + '(' + acc[1].toFixed(1) + ')' +

    ' R=' + (res[2] ? 1 : 0) + '(' + acc[2].toFixed(1) + ') B=' + (res[3] ? 1 : 0) + '(' + acc[3].toFixed(1) + ')');

  return res;

}



// 无斜线图形：取轮廓与外框四边的真实交接点（严格极值点），每边最多生成一个刻度

function lgmContourTouchEnds(rect, minSide) {

  var ends = [];

  var left = rect[0], top = rect[1], right = rect[2], bottom = rect[3];

  var n = lgmContourPts.length;

  if (!(n > 0)) return ends;

  var tolTouch = Math.max(0.05, minSide * 0.004);

  var tolSame = Math.max(0.002, minSide * 0.00015);

  var exL = 1e12, exR = -1e12, exT = -1e12, exB = 1e12;

  for (var i = 0; i < n; i++) {

    var px = lgmContourPts[i][0], py = lgmContourPts[i][1];

    if (px < exL) exL = px;

    if (px > exR) exR = px;

    if (py > exT) exT = py;

    if (py < exB) exB = py;

  }

  // 沿边方向做局部峰检测：一条边上允许多处真实接触（如 swoosh 顶部左弧顶与右尾尖同时贴近外框顶边）

  // tolBand = 认定接触的最大偏离；prom = 峰的最小突出度（两侧必须明显下降才算独立峰）

  var tolBand = Math.max(0.5, minSide * 0.05);

  var tolProm = Math.max(0.25, minSide * 0.008);

  var tolWin = Math.max(3, minSide * 0.30);

  var tolPeakGap = Math.max(0.5, minSide * 0.03);

  // dir = +1 表示坐标值越大越贴近该边（上、右边），-1 表示越小越贴近（下、左边）

  var peakState = { L: false, R: false, T: false, B: false };

  function pickAlong(axis, ext, dir, key) {

    var arr = [];

    var j;

    for (j = 0; j < n; j++) {

      var c = (axis === 0) ? lgmContourPts[j][0] : lgmContourPts[j][1];

      var a = (axis === 0) ? lgmContourPts[j][1] : lgmContourPts[j][0];

      arr.push([a, c * dir]);

    }

    if (!arr.length) return [];

    arr.sort(function (u, v) { return u[0] - v[0]; });

    var e2 = ext * dir;

    var peaks = [];

    var i, q, d;

    for (i = 0; i < arr.length; i++) {

      var ai = arr[i][0], ci = arr[i][1];

      if (e2 - ci > tolSame) continue;

      var lMin = ci, rMin = ci;

      for (q = i - 1; q >= 0 && ai - arr[q][0] <= tolWin; q--) { if (arr[q][1] < lMin) lMin = arr[q][1]; }

      for (q = i + 1; q < arr.length && arr[q][0] - ai <= tolWin; q++) { if (arr[q][1] < rMin) rMin = arr[q][1]; }

      if (ci - lMin >= tolProm && ci - rMin >= tolProm) peaks.push(ai);

    }

    if (!peaks.length) {

      peakState[key] = false;

      // 整边平直或极值处无局部峰：退化为带内接触点跨度中点（跨度超短边30%视为与边重合，不出刻度）

      var s0 = 1e12, s1 = -1e12;

      for (i = 0; i < arr.length; i++) {

        if (e2 - arr[i][1] <= tolSame) {

          if (arr[i][0] < s0) s0 = arr[i][0];

          if (arr[i][0] > s1) s1 = arr[i][0];

        }

      }

      if (s0 <= s1 && s1 - s0 <= minSide * 0.30) return [(s0 + s1) / 2];

      return [];

    }

    peakState[key] = true;

    peaks.sort(function (u, v) { return u - v; });

    var clu = [], cur = [peaks[0]];

    for (i = 1; i < peaks.length; i++) {

      if (peaks[i] - peaks[i - 1] <= tolPeakGap) cur.push(peaks[i]);

      else { clu.push(cur); cur = [peaks[i]]; }

    }

    clu.push(cur);

    var res = [];

    for (i = 0; i < clu.length; i++) res.push((clu[i][0] + clu[i][clu[i].length - 1]) / 2);

    return res;

  }

  var aL = pickAlong(0, exL, -1, 'L'), aR = pickAlong(0, exR, 1, 'R'), aT = pickAlong(1, exT, 1, 'T'), aB = pickAlong(1, exB, -1, 'B');

  var iL, iR, iT, iB;

  // 边与图形本体重合时只压制"退化中点"，轮廓上的真实局部峰必须保留刻度，否则上下/左右焦点会全部丢刻度

  if (Math.abs(exL - left) <= tolTouch && (!lgmEdgeCoincide[0] || peakState.L)) {

    for (iL = 0; iL < aL.length; iL++) ends.push([left, aL[iL], true, true]);

  }

  if (Math.abs(exR - right) <= tolTouch && (!lgmEdgeCoincide[2] || peakState.R)) {

    for (iR = 0; iR < aR.length; iR++) ends.push([right, aR[iR], true, true]);

  }

  if (Math.abs(exT - top) <= tolTouch && (!lgmEdgeCoincide[1] || peakState.T)) {

    for (iT = 0; iT < aT.length; iT++) ends.push([aT[iT], top, true, true]);

  }

  if (Math.abs(exB - bottom) <= tolTouch && (!lgmEdgeCoincide[3] || peakState.B)) {

    for (iB = 0; iB < aB.length; iB++) ends.push([aB[iB], bottom, true, true]);

  }

  lgmDimLog('contour touch: pts=' + n + ' band=' + tolBand.toFixed(2) + ' prom=' + tolProm.toFixed(2) +

    ' L=' + aL.join(',') + ' R=' + aR.join(',') +

    ' T=' + aT.join(',') + ' B=' + aB.join(',') +

    ' ex=' + exL.toFixed(2) + '/' + exT.toFixed(2) + '/' + exR.toFixed(2) + '/' + exB.toFixed(2) +

    ' coincide=' + (lgmEdgeCoincide[0] ? 'L' : '') + (lgmEdgeCoincide[1] ? 'T' : '') + (lgmEdgeCoincide[2] ? 'R' : '') + (lgmEdgeCoincide[3] ? 'B' : ''));

  return ends;

}



function lgmDrawDimDiagonals(layer, lines, rect, sel) {

  var left = rect[0], top = rect[1], right = rect[2], bottom = rect[3];

  var minSide = Math.min(right - left, top - bottom);

  var ends = [];

  if (!(minSide > 0)) return ends;

  var segs = [];

  lgmContourPts = [];

  for (var i = 0; i < sel.length; i++) lgmCollectSegs(sel[i], segs);

  var tns = [];

  for (var t0 = 0; t0 < sel.length; t0++) {

    try {

      tns.push(sel[t0].typename);

    } catch (eTn) {}

  }

  lgmDimLog('diag: sel=' + tns.join(',') + ' segs=' + segs.length);

  var tol = Math.max(0.02, minSide * 0.006);

  var tolSide = Math.max(1.5, minSide * 0.03);

  lgmEdgeCoincide = lgmDetectEdgeCoincide(segs, left, top, right, bottom, tolSide);

  // 整体预判：图形若没有任何真正的直线斜段（例如纯曲线的 Nike 图形），不画任何斜线，只保留外框/刻度/曲率圆

  var straightSlant = 0, slantAny = 0;

  var segDump = [];

  for (var q = 0; q < segs.length; q++) {

    var qL = segs[q][2];

    var qax = Math.abs((segs[q][1][0] - segs[q][0][0]) / qL);

    var qay = Math.abs((segs[q][1][1] - segs[q][0][1]) / qL);

    segDump.push('(' + qL.toFixed(1) + '|c' + segs[q][3] + '|d' + segs[q][5].toFixed(3) + '|' + qax.toFixed(2) + '/' + qay.toFixed(2) + ')');

    // 真斜段：直线边（或手柄共线的直线型曲线），与水平、垂直夹角都超过约25度

    if (!(segs[q][3] === 1 && !(segs[q][5] <= 0.03))) {

      if (qL >= minSide * 0.02 && qax >= 0.42 && qay >= 0.42) straightSlant++;

    }

    // 容错斜段：带弧度的斜向结构也计入，避免把曲率大的真实斜边判成"无斜线"而整图跳过绘制

    if (qL >= minSide * 0.08 && qax >= 0.28 && qay >= 0.28) slantAny++;

  }

  var noDiagDraw = (straightSlant === 0 && slantAny === 0);

  lgmDimLog('segs dump: ' + segDump.join(' '));

  lgmDimLog('diag gate: thr=0.42 straightSlant=' + straightSlant + ' slantAny=' + slantAny + (noDiagDraw ? ' -> skip drawing, ticks = contour touches only' : ''));

  // 无真斜线：不画斜线，刻度只取图形轮廓与外框的真实相切点，延长线假交点一律丢弃

  if (noDiagDraw) {

    ends = lgmContourTouchEnds(rect, minSide);

    return ends;

  }

  var drawn = [];

  for (var s = 0; s < segs.length; s++) {

    var p0 = segs[s][0], p1 = segs[s][1], L = segs[s][2];

    var curve = !(segs[s][3] === 0 || segs[s][5] <= 0.03); // 直线型曲线按直线处理

    if (curve && L < minSide * 0.18) continue; // 曲线只取较长弦，避免圆角碎线

    if (!curve && L < minSide * 0.02) continue;

    var dx = p1[0] - p0[0], dy = p1[1] - p0[1];

    var ux = dx / L, uy = dy / L;

    if (Math.abs(ux) < 0.15 || Math.abs(uy) < 0.15) continue; // 水平/垂直不算斜线

    var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;

    var nx = -uy, ny = ux;

    var dup = false;

    for (var d = 0; d < drawn.length; d++) {

      var dn = drawn[d].n;

      if (Math.abs(dn[0] * nx + dn[1] * ny) < 0.999) continue;

      var dist = (mx - drawn[d].p[0]) * nx + (my - drawn[d].p[1]) * ny;

      if (Math.abs(dist) < tol) {

        dup = true;

        break;

      }

    }

    if (dup) continue;

    var seg = lgmClipLineToRect(mx, my, ux, uy, rect);

    if (!seg) continue;

    if (!noDiagDraw) lgmDimPath(layer, seg[0][0], seg[0][1], seg[1][0], seg[1][1]);

    drawn.push({ p: [mx, my], n: [nx, ny] });

    // 斜线与外框的交接点：只有真正落在原始线段上的点才进尺寸链，延长线假交点标记为无效

    var tolSeg = Math.max(1.0, minSide * 0.02);

    // 交点必须贴近原始线段本体；纯延长线造出来的假交点在外框与本体重合的边上剔除

    var v0 = lgmOnAnySeg(seg[0][0], seg[0][1], segs, tolSeg, segs[s][4]);

    var v1 = lgmOnAnySeg(seg[1][0], seg[1][1], segs, tolSeg, segs[s][4]);

    // 用本段自身的原始两点判定：只有斜线本体真的延伸到该端点才算真实交点

    var s0 = lgmOnSeg(seg[0][0], seg[0][1], p0, p1, tolSide);

    var s1 = lgmOnSeg(seg[1][0], seg[1][1], p0, p1, tolSide);

    ends.push([seg[0][0], seg[0][1], v0, s0]);

    ends.push([seg[1][0], seg[1][1], v1, s1]);

    lgmDimLog('diag line: (' + seg[0][0].toFixed(2) + ',' + seg[0][1].toFixed(2) + ')-(' + seg[1][0].toFixed(2) + ',' + seg[1][1].toFixed(2) + ') curve=' + (curve ? 1 : 0) +

      ' raw=(' + p0[0].toFixed(2) + ',' + p0[1].toFixed(2) + ')-(' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2) + ') rawLen=' + L.toFixed(2) + ' valid=' + (v0 ? 1 : 0) + '/' + (v1 ? 1 : 0) + ' side=' + (s0 ? 1 : 0) + '/' + (s1 ? 1 : 0));

  }

  return ends;

}



function drawDimensions(layer, existingLines) {

  if (!layer) return;

  var doc = app.activeDocument;

  var sel = doc.selection;

  if (!sel || sel.length === 0) return;



  var left = 1e12, top = -1e12, right = -1e12, bottom = 1e12;

  for (var i = 0; i < sel.length; i++) {

    var b = null;

    try {

      b = sel[i].geometricBounds;

    } catch (eB) {}

    if (!b) continue;

    if (b[0] < left) left = b[0];

    if (b[1] > top) top = b[1];

    if (b[2] > right) right = b[2];

    if (b[3] < bottom) bottom = b[3];

  }

  var w = right - left, h = top - bottom;

  if (!(w > 0.01) || !(h > 0.01)) return;



  var shortSide = Math.min(w, h);

  var lines = existingLines || [];

  var rect = [left, top, right, bottom];



  // 1) 外框线：贴合图形包围盒

  try {

    var frame = layer.pathItems.add();

    frame.setEntirePath([

      [left, top],

      [right, top],

      [right, bottom],

      [left, bottom],

    ]);

    frame.closed = true;

    frame.stroked = true;

    frame.filled = false;

    frame.strokeWidth = CONFIG.sqStrokeW;

    frame.strokeColor = colorFromRGBArray(CONFIG.lineColor);

  } catch (eFrame) {}



  // 2) 图形自带斜线：延长到外框内画出（无斜线则不画），并取回与外框的交接点

  var diagEnds = lgmDrawDimDiagonals(layer, lines, rect, sel);

  try {

    var lgDgTxt = [];

    for (var lgd = 0; lgd < diagEnds.length; lgd++) {

      lgDgTxt.push('(' + diagEnds[lgd][0].toFixed(2) + ',' + diagEnds[lgd][1].toFixed(2) + ',' + (diagEnds[lgd][3] === false ? 'fake' : 'real') + ')');

    }

    lgmDimLog('diagEnds: n=' + diagEnds.length + ' ' + lgDgTxt.join(' '));

  } catch (eDg) {}



  // 3) 刻度点：尺寸链两端端点 + 该边上斜线交点 + 辅助线（锚点）投影，保证刻度与辅助线一一对齐

  var tol = Math.max(0.05, shortSide * 0.01);

  var topXs = [left, right], botXs = [left, right], leftYs = [bottom, top], rightYs = [bottom, top];

  var contourTouches = lgmContourTouchEnds(rect, shortSide);

  for (var ct = 0; ct < contourTouches.length; ct++) {

    var touch = contourTouches[ct];

    if (Math.abs(touch[1] - top) <= tol || Math.abs(touch[1] - bottom) <= tol) {

      if (Math.abs(touch[1] - top) <= tol) topXs.push(touch[0]);

      if (Math.abs(touch[1] - bottom) <= tol) botXs.push(touch[0]);

    }

    if (Math.abs(touch[0] - left) <= tol) leftYs.push(touch[1]);

    if (Math.abs(touch[0] - right) <= tol) rightYs.push(touch[1]);

  }

  for (var dg = 0; dg < diagEnds.length; dg++) {

    var dgx = diagEnds[dg][0], dgy = diagEnds[dg][1];

    var real = diagEnds[dg][3] !== false;

    // 假交点只在"该边与图形本体重合"时剔除；非重合边（图形没有实体水平/垂直边，刻度全靠斜线延长到外框）保留落点

    if (Math.abs(dgx - left) <= tol && (!lgmEdgeCoincide[0] || real)) leftYs.push(dgy);

    if (Math.abs(dgx - right) <= tol && (!lgmEdgeCoincide[2] || real)) rightYs.push(dgy);

  }

  // 3b) 按辅助线位置补刻度：竖向辅助线的 x 补到上下尺寸链，横向辅助线的 y 补到左右尺寸链

  if (LGM_DIM_TICKS_FROM_GUIDES) {

    var gAnchorsH = [], gAnchorsV = [];

    for (var gah = 0; gah < sel.length; gah++) lgmCollectStructAnchors(sel[gah], gAnchorsH, gAnchorsV);

    var gys = [];

    // 竖线仍按全部锚点画，所以横向刻度不动；纵向刻度只取有水平结构的高度，与过滤后的横线一一对齐

    for (var gbh = 0; gbh < gAnchorsH.length; gbh++) gys.push(gAnchorsH[gbh][1]);

    gys = lgmUniqCoord(gys, tol);

    for (var gd = 0; gd < gys.length; gd++) {

      if (gys[gd] > bottom + tol && gys[gd] < top - tol) {

        leftYs.push(gys[gd]);

        rightYs.push(gys[gd]);

      }

    }

  }

  // 3c) 结构高度：水平结构锚点 + 斜线图形尖角，补横向贯穿线 + 左右尺寸链刻度（不依赖网格开关）

  var dimHLineYs = [];

  try {

    var structPts = [], peakPts = [];

    for (var pk0 = 0; pk0 < sel.length; pk0++) {

      lgmCollectStructAnchors(sel[pk0], structPts, []);

      lgmCollectPeakAnchors(sel[pk0], peakPts);

    }

    var pkY = [];

    for (var pk1 = 0; pk1 < structPts.length; pk1++) pkY.push(structPts[pk1][1]);

    for (var pk3 = 0; pk3 < peakPts.length; pk3++) pkY.push(peakPts[pk3][1]);

    pkY = lgmUniqCoord(pkY, tol);

    for (var pk2 = 0; pk2 < pkY.length; pk2++) {

      var pyv = pkY[pk2];

      if (pyv > bottom + tol && pyv < top - tol) {

        dimHLineYs.push(pyv);

        leftYs.push(pyv);

        rightYs.push(pyv);

      }

    }

    dimHLineYs = lgmMergeNear(lgmUniqCoord(dimHLineYs, tol), Math.max(tol * 1.5, shortSide * 0.02));

  } catch (ePk) {}

  lgmDimLog('struct hlines: n=' + dimHLineYs.length + ' [' + dimHLineYs.join(',') + ']');

  var horizontalTickTolerance = Math.max(0.001, shortSide * 0.000001);

  for (var dt = 0; dt < diagEnds.length; dt++) {

    var endpoint = diagEnds[dt];

    if (endpoint[0] < left - horizontalTickTolerance || endpoint[0] > right + horizontalTickTolerance) continue;

    if (Math.abs(endpoint[1] - top) <= horizontalTickTolerance) topXs.push(endpoint[0]);

    if (Math.abs(endpoint[1] - bottom) <= horizontalTickTolerance) botXs.push(endpoint[0]);

  }

  lgmDimLog('DIM_ENDPOINT_TICKS_V2 top=' + topXs.join(',') + ' bottom=' + botXs.join(','));

  var off = shortSide * LGM_DIM_OFF_K; // 尺寸线离图形的距离（与辅助线外扩共用同一系数）

  var tick = shortSide * LGM_DIM_TICK_K; // 刻度短线长度（与辅助线外扩共用同一系数）

  var gapT = shortSide * 0.016; // 数字与尺寸线的间距

  var sizePt = lgmToPt(shortSide * 0.030);

  // 同点去重 + 过近刻度合并（间距小于短边 2% 视为同一刻度端点，只留一根）

  var minGap = Math.max(tol * 1.5, shortSide * 0.02);

  var uxTop = lgmMergeNear(lgmUniqCoord(topXs, horizontalTickTolerance), minGap);

  var uxBot = lgmMergeNear(lgmUniqCoord(botXs, horizontalTickTolerance), minGap);

  var uyLeft = lgmMergeNear(lgmUniqCoord(leftYs, tol), minGap);

  var uyRight = lgmMergeNear(lgmUniqCoord(rightYs, tol), minGap);

  lgmDimLog('ticks: L=' + left.toFixed(2) + ' R=' + right.toFixed(2) + ' T=' + top.toFixed(2) + ' B=' + bottom.toFixed(2));

  lgmDimLog('ticks: minGap=' + minGap.toFixed(2) + ' rawTop=' + topXs.length + '->' + uxTop.length + ' rawBot=' + botXs.length + '->' + uxBot.length + ' rawLeft=' + leftYs.length + '->' + uyLeft.length + ' rawRight=' + rightYs.length + '->' + uyRight.length +

    ' coincide=' + (lgmEdgeCoincide[0] ? 'L' : '') + (lgmEdgeCoincide[1] ? 'T' : '') + (lgmEdgeCoincide[2] ? 'R' : '') + (lgmEdgeCoincide[3] ? 'B' : ''));

  lgmDimLog('ticks: top=[' + uxTop.join(',') + ']');

  lgmDimLog('ticks: bot=[' + uxBot.join(',') + ']');

  lgmDimLog('ticks: left=[' + uyLeft.join(',') + ']');

  lgmDimLog('ticks: right=[' + uyRight.join(',') + ']');

  // 当前阶段只验证交点竖线，数字先不标

  var showDimText = true;

  lgmDimLog('dim: bbox=' + w.toFixed(2) + 'x' + h.toFixed(2) + ' topTicks=' + uxTop.length + ' botTicks=' + uxBot.length + ' leftTicks=' + uyLeft.length + ' rightTicks=' + uyRight.length + ' diagEnds=' + diagEnds.length + ' topX=' + uxTop.join(','));

  if (!(sizePt > 0.5)) sizePt = 0.5; // 字号下限，避免小图形触发 Illustrator 最小字号报错



  // 3d) 按尖角高度画横向贯穿线（图形左边界到右边界）

  for (var hl = 0; hl < dimHLineYs.length; hl++) {

    lgmDimPath(layer, left, dimHLineYs[hl], right, dimHLineYs[hl]);

  }



  // 4) 顶部水平尺寸链

  var yTop = top + off;

  lgmDimPath(layer, left, yTop, right, yTop);

  for (var p = 0; p < uxTop.length; p++) {

    var px = uxTop[p];

    lgmDimPath(layer, px, yTop, px, yTop - tick);

  }



  // 5) 底部水平尺寸链

  var yBot = bottom - off;

  lgmDimPath(layer, left, yBot, right, yBot);

  for (var p2 = 0; p2 < uxBot.length; p2++) {

    var px2 = uxBot[p2];

    lgmDimPath(layer, px2, yBot, px2, yBot + tick);

  }



  // 6) 左侧垂直尺寸链

  var xLeft = left - off;

  lgmDimPath(layer, xLeft, bottom, xLeft, top);

  for (var q = 0; q < uyLeft.length; q++) {

    var py = uyLeft[q];

    lgmDimPath(layer, xLeft, py, xLeft + tick, py);

  }



  // 6b) 右侧垂直尺寸链：仅当斜线与右边框存在内部交点时才生成；无交点时不画线、不标数

  var xRight = right + off;

  var hasRightChain = uyRight.length > 2;

  var rightDimensionNeeded = hasRightChain;

  if (hasRightChain && uyRight.length === uyLeft.length) {

    for (var rdc = 1; rdc < uyRight.length; rdc++) {

      if (Math.abs((uyRight[rdc] - uyRight[rdc - 1]) - (uyLeft[rdc] - uyLeft[rdc - 1])) > tol) {

        rightDimensionNeeded = true;

        break;

      }

    }

    if (rightDimensionNeeded === hasRightChain) rightDimensionNeeded = false;

  }

  if (hasRightChain && rightDimensionNeeded) {

    lgmDimPath(layer, xRight, bottom, xRight, top);

    for (var q2 = 0; q2 < uyRight.length; q2++) {

      var py2 = uyRight[q2];

      lgmDimPath(layer, xRight, py2, xRight - tick, py2);

    }

  }



  // 7) 分段倍率：每两个相邻刻度之间标「本段长度 / 全图最小段长」，写在段中点

  if (showDimText) {

    var segsArr = [];

    var si, sd;

    for (si = 0; si + 1 < uxTop.length; si++) {

      sd = uxTop[si + 1] - uxTop[si];

      if (sd > tol) segsArr.push(sd);

    }

    for (si = 0; si + 1 < uxBot.length; si++) {

      sd = uxBot[si + 1] - uxBot[si];

      if (sd > tol) segsArr.push(sd);

    }

    for (si = 0; si + 1 < uyLeft.length; si++) {

      sd = uyLeft[si + 1] - uyLeft[si];

      if (sd > tol) segsArr.push(sd);

    }

    if (hasRightChain) {

      for (si = 0; si + 1 < uyRight.length; si++) {

        sd = uyRight[si + 1] - uyRight[si];

        if (sd > tol) segsArr.push(sd);

      }

    }

    var baseSeg = 0;

    for (si = 0; si < segsArr.length; si++) {

      if (baseSeg === 0 || segsArr[si] < baseSeg) baseSeg = segsArr[si];

    }

    var dimItems = [];

    var logSegs = [];

    var rightTextNeeded = true;

    if (hasRightChain && uyRight.length === uyLeft.length) {

      rightTextNeeded = false;

      for (var rc = 1; rc < uyRight.length; rc++) {

        if (Math.abs((uyRight[rc] - uyRight[rc - 1]) - (uyLeft[rc] - uyLeft[rc - 1])) > tol) {

          rightTextNeeded = true;

          break;

        }

      }

    }

    if (baseSeg > tol) {

      for (si = 0; si + 1 < uxTop.length; si++) {

        sd = uxTop[si + 1] - uxTop[si];

        if (sd <= tol) continue;

        dimItems.push({ str: lgmFmtX(sd / baseSeg), x: (uxTop[si] + uxTop[si + 1]) / 2, y: yTop, mode: 0 });

        logSegs.push('T' + lgmFmtX(sd / baseSeg));

      }

      for (si = 0; si + 1 < uxBot.length; si++) {

        sd = uxBot[si + 1] - uxBot[si];

        if (sd <= tol) continue;

        dimItems.push({ str: lgmFmtX(sd / baseSeg), x: (uxBot[si] + uxBot[si + 1]) / 2, y: yBot, mode: 1 });

        logSegs.push('B' + lgmFmtX(sd / baseSeg));

      }

      for (si = 0; si + 1 < uyLeft.length; si++) {

        sd = uyLeft[si + 1] - uyLeft[si];

        if (sd <= tol) continue;

        dimItems.push({ str: lgmFmtX(sd / baseSeg), x: xLeft, y: (uyLeft[si] + uyLeft[si + 1]) / 2, mode: 2 });

        logSegs.push('L' + lgmFmtX(sd / baseSeg));

      }

      for (si = 0; rightDimensionNeeded && si + 1 < uyRight.length; si++) {

        sd = uyRight[si + 1] - uyRight[si];

        if (sd <= tol) continue;

        dimItems.push({ str: lgmFmtX(sd / baseSeg), x: xRight, y: (uyRight[si] + uyRight[si + 1]) / 2, mode: 3 });

        logSegs.push('R' + lgmFmtX(sd / baseSeg));

      }

      // 字号基准：取段长的 20 分位（剔除个别极窄段），保证字号不被单条窄段压小；

      // 倍率基准 baseSeg 仍是最小段，倍率规则不变

      var segsSorted = segsArr.slice(0);

      segsSorted.sort(function (a, b) {

        return a - b;

      });

      var iP = Math.floor(segsSorted.length * 0.2);

      if (iP > segsSorted.length - 1) iP = segsSorted.length - 1;

      if (iP < 0) iP = 0;

      var baseForSize = segsSorted.length > 0 ? segsSorted[iP] : baseSeg;

      var sizeByUnit = lgmToPt(shortSide * LGM_DIM_TEXT_K);

      // 字号下限：不低于短边基准字号的一半，避免极窄图形数字细小到看不清

      var sizeFloor = sizePt * 0.40;

      if (!(sizeFloor > 0.5)) sizeFloor = 0.5;

      var useSize = sizeByUnit;

      if (!(useSize > sizeFloor)) useSize = sizeFloor;

      if (useSize > sizePt) useSize = sizePt;

      lgmDimLog('dim size: base=' + baseSeg.toFixed(2) + ' p20=' + baseForSize.toFixed(2) + ' unit060=' + sizeByUnit.toFixed(2) + ' use=' + useSize.toFixed(2) + ' sizePt=' + sizePt.toFixed(2) + ' rightChain=' + (hasRightChain ? 'on' : 'off'));

      lgmDimLog('dim unit: base=' + baseSeg.toFixed(3) + ' n=' + dimItems.length + ' segs=' + logSegs.join(','));

      lgmDrawDimTextsAuto(layer, dimItems, useSize);

    }

  }

}



// =================================================================

// SECTION 8: PATH PROCESSING FUNCTIONS

// =================================================================



// 圆/椭圆只取四个极限主锚点：最上、最右、最下、最左。

function lgmEllipseCardinalIndices(item) {

  if (!item.closed || !item.pathPoints || item.pathPoints.length < 4) return null;

  var pts = item.pathPoints;

  var top = 0, right = 0, bottom = 0, left = 0;

  for (var i = 0; i < pts.length; i++) {

    if (!isSegmentCurved(pts[i], pts[(i + 1) % pts.length])) return null;

    var a = pts[i].anchor;

    if (a[1] > pts[top].anchor[1]) top = i;

    if (a[1] < pts[bottom].anchor[1]) bottom = i;

    if (a[0] < pts[left].anchor[0]) left = i;

    if (a[0] > pts[right].anchor[0]) right = i;

  }

  var ids = [top, right, bottom, left];

  for (var a = 0; a < ids.length; a++) {

    for (var b = a + 1; b < ids.length; b++) if (ids[a] === ids[b]) return null;

  }

  function hasHorizontal(p) {

    return (Math.abs(p.leftDirection[1] - p.anchor[1]) < 0.01 && Math.abs(p.leftDirection[0] - p.anchor[0]) > 0.01) ||

      (Math.abs(p.rightDirection[1] - p.anchor[1]) < 0.01 && Math.abs(p.rightDirection[0] - p.anchor[0]) > 0.01);

  }

  function hasVertical(p) {

    return (Math.abs(p.leftDirection[0] - p.anchor[0]) < 0.01 && Math.abs(p.leftDirection[1] - p.anchor[1]) > 0.01) ||

      (Math.abs(p.rightDirection[0] - p.anchor[0]) < 0.01 && Math.abs(p.rightDirection[1] - p.anchor[1]) > 0.01);

  }

  if (!hasHorizontal(pts[top]) || !hasHorizontal(pts[bottom]) || !hasVertical(pts[left]) || !hasVertical(pts[right])) return null;

  return ids;

}

// 判定手柄方向：1=水平，2=垂直，0=斜向（斜向既不画线也不画点）。

// 相对容差 5%：曲线拟合后手柄常带 0.3~1.5 单位偏差，用绝对容差 0.01 会被误判为斜向，

// 导致小圆点存在却没有对应的水平/垂直辅助线，看起来悬空偏离。

function lgmHandleAxis(pt, a) {

  var dx = Math.abs(pt[0] - a[0]);

  var dy = Math.abs(pt[1] - a[1]);

  var major = Math.max(dx, dy);

  var minor = Math.min(dx, dy);

  if (major <= 0.01) return 0;

  // 容差同时给相对上限 15% 和绝对下限 1pt：

  // 拟合误差偏大的近轴手柄不再被当成斜向手柄，

  // 避免圆弧处出现“一边有小圆点、另一边没有”以及手柄辅助线缺失。

  if (minor > Math.max(major * 0.15, 1)) return 0;

  return dx >= dy ? 1 : 2;

}



// Function to process a single path item for grid lines

function processPathItem(item, layer, existingLines) {

  var points = item.pathPoints;

  if (!points) return;



  function addHorizontal(p) {

    extendAcrossArtboard(p[0], p[1], p[0] + 1, p[1], layer, existingLines);

  }

  function addVertical(p) {

    extendAcrossArtboard(p[0], p[1], p[0], p[1] + 1, layer, existingLines);

  }

  function addHandleGuide(anchor, handle) {

    // 手柄只沿自身方向生成一条线；斜向手柄不生成网格线。

    // 线坐标吸附到锚点轴线，保证线与锚点、手柄小圆点严格共线。

    var dir = lgmHandleAxis(handle, anchor);

    if (dir === 1) {

      addHorizontal([handle[0], anchor[1]]);

    } else if (dir === 2) {

      addVertical([anchor[0], handle[1]]);

    }

  }



  var ellipseIds = lgmEllipseCardinalIndices(item);

  if (ellipseIds) {

    var eb = item.geometricBounds;

    var left = eb[0], top = eb[1], right = eb[2], bottom = eb[3];

    var centerX = (left + right) / 2;

    var centerY = (top + bottom) / 2;

    addHorizontal([left, top]);



    addHorizontal([left, bottom]);

    addVertical([left, top]);



    addVertical([right, top]);

    return;

  }  for (var j = 0; j < points.length; j++) {

    var point = points[j];

    var anchor = point.anchor;

    // 锚点生成十字线。

    addHorizontal(anchor);

    addVertical(anchor);

    addHandleGuide(anchor, point.leftDirection);

    addHandleGuide(anchor, point.rightDirection);

  }

}

// Recursive function to process all items in a group or compound path for grid lines

function processGroupItem(item, layer, existingLines) {

  if (item.typename === "GroupItem") {

    for (var i = 0; i < item.pageItems.length; i++) {

      processGroupItem(item.pageItems[i], layer, existingLines);

    }

  } else if (item.typename === "CompoundPathItem") {

    for (var j = 0; j < item.pathItems.length; j++) {

      processPathItem(item.pathItems[j], layer, existingLines);

    }

  } else if (item.typename === "PathItem") {

    processPathItem(item, layer, existingLines);

  }

}



// Enhanced recursive function to process items for arc detection with source tracking

function processGroupItemForArcs(item, detectedCircles, sourceItemId) {

  if (item.typename === "GroupItem") {

    for (var i = 0; i < item.pageItems.length; i++) {

      processGroupItemForArcs(

        item.pageItems[i],

        detectedCircles,

        sourceItemId + "_group_" + i,

      );

    }

  } else if (item.typename === "CompoundPathItem") {

    for (var j = 0; j < item.pathItems.length; j++) {

      detectCirclesFromCurvedSegments(

        item.pathItems[j],

        detectedCircles,

        sourceItemId + "_compound_" + j,

      );

    }

  } else if (item.typename === "PathItem") {

    detectCirclesFromCurvedSegments(item, detectedCircles, sourceItemId);

  }

}



// =================================================================

// SECTION 9: ANCHOR POINT SQUARES FUNCTION

// =================================================================



// Function to add squares at anchor points

function lgmPointOnLines(p, lines) {

  var eps = 0.5;

  for (var i = 0; i < lines.length; i++) {

    var a = lines[i][0], b = lines[i][1];

    var dx = b[0] - a[0], dy = b[1] - a[1];

    var len2 = dx * dx + dy * dy;

    if (len2 <= 0) continue;

    var t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2;

    if (t < 0) t = 0; else if (t > 1) t = 1;

    var cx = a[0] + t * dx, cy = a[1] + t * dy;

    var ddx = p[0] - cx, ddy = p[1] - cy;

    if (ddx * ddx + ddy * ddy <= eps * eps) return true;

  }

  return false;

}

function addSquaresAtAnchorPoints(layer, guideLines, guidelinesLayer) {

  var doc = app.activeDocument;

  var selection = doc.selection;

  var uniquePoints = {};



  function drawMark(point, sizeFactor, kind) {



    var key = point[0].toFixed(2) + ',' + point[1].toFixed(2);

    if (uniquePoints[key] === 'anchor') return;

    if (uniquePoints[key] === 'handle' && kind === 'handle') return;



    var sz = CONFIG.sqSize * sizeFactor;

    var half = sz / 2;

    var mark;

    var shapeToDraw = 'circle'; // 当前固定为圆形，确保标记绘制正确。

    if (shapeToDraw === 'circle') {

      mark = layer.pathItems.ellipse(point[1] + half, point[0] - half, sz, sz);

    } else if (shapeToDraw === 'diamond') {

      mark = layer.pathItems.add();

      mark.setEntirePath([

        [point[0], point[1] + half],

        [point[0] + half, point[1]],

        [point[0], point[1] - half],

        [point[0] - half, point[1]]

      ]);

      mark.closed = true;

    } else {

      mark = layer.pathItems.rectangle(point[1] + half, point[0] - half, sz, sz);

    }

    var strokeMark = null;

    if (CONFIG.sqStroke) {

      strokeMark = mark.duplicate();

      strokeMark.filled = false;

      strokeMark.stroked = true;

      strokeMark.strokeColor = colorFromRGBArray(CONFIG.sqStroke);

      strokeMark.strokeWidth = CONFIG.sqStrokeW;

      strokeMark.opacity = CONFIG.strokeOpacity;

    }

    if (CONFIG.sqFill) {

      mark.fillColor = colorFromRGBArray(CONFIG.sqFill);

      mark.filled = true;

      mark.stroked = false;

      mark.opacity = CONFIG.fillOpacity;

    } else {

      mark.filled = false;

      mark.stroked = false;

      mark.visible = false;

    }

    uniquePoints[key] = kind;

  }



  // 把手柄点吸附到锚点轴线上：水平手柄取锚点 Y，垂直手柄取锚点 X，

  // 使小圆点与锚点大圆点严格落在同一条水平/垂直线（也是同一条辅助线）上。

  // 变体C：保持共线，但把手柄小圆点长度缩短到实际手柄的 35%。

  // 同一锚点左右两个小圆点必须离大圆点等距：先取两侧手柄中较短的一侧长度作为基准，

  // 再统一按 35% 作为落点距离，避免左右长度不同导致小圆点一近一远。

  function lgmHandleMarks(p, a) {

    var dl = p.leftDirection, dr = p.rightDirection;

    var lenL = Math.sqrt(Math.pow(dl[0] - a[0], 2) + Math.pow(dl[1] - a[1], 2));

    var lenR = Math.sqrt(Math.pow(dr[0] - a[0], 2) + Math.pow(dr[1] - a[1], 2));

    var base = 0;

    if (lenL > 0.01) base = lenL;

    if (lenR > 0.01) base = (base > 0 ? Math.min(base, lenR) : lenR);

    if (base <= 0.01) return;

    var dist = base * 0.35;

    lgmDrawHandleMark(dl, a, dist);

    lgmDrawHandleMark(dr, a, dist);

  }



  function lgmDrawHandleMark(pt, a, dist) {

    var dx = pt[0] - a[0], dy = pt[1] - a[1];

    var len = Math.sqrt(dx * dx + dy * dy);

    if (len <= 0.01) return;

    var dir = lgmHandleAxis(pt, a);

    var dot;

    if (dir === 1) {

      dot = [a[0] + (dx >= 0 ? dist : -dist), a[1]];

    } else if (dir === 2) {

      dot = [a[0], a[1] + (dy >= 0 ? dist : -dist)];

    } else {

      // 斜向手柄：沿真实手柄方向等距落点，并用斜线把大圆点和小圆点连起来。

      dot = [a[0] + dx / len * dist, a[1] + dy / len * dist];

    }

    drawMark(dot, 0.5, 'handle');

    if (dir === 0 && guidelinesLayer) {

      createGuideline(a[0], a[1], dot[0], dot[1], guidelinesLayer, []);

    }

  }



  function processPath(path) {

    var pts = path.pathPoints;

    var j, p, a;

    var ellipseIds = lgmEllipseCardinalIndices(path);

    var markIds = ellipseIds || [];

    if (!ellipseIds) for (j = 0; j < pts.length; j++) markIds.push(j);

    if (ellipseIds) {

      // 使用几何外接框补齐四个真实切点，避免多锚点圆缺少左右主锚点。

      var eb = path.geometricBounds;

      var left = eb[0], top = eb[1], right = eb[2], bottom = eb[3];

      var cx = (left + right) / 2, cy = (top + bottom) / 2;

      var rx = (right - left) / 2, ry = (top - bottom) / 2;

      var hx = rx * 0.5522847498, hy = ry * 0.5522847498;

      if (guidelinesLayer) {

        var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;

        createGuideline(left, ab[1], left, ab[3], guidelinesLayer, []);

        createGuideline(right, ab[1], right, ab[3], guidelinesLayer, []);

      }

      var anchors = [[cx, top], [right, cy], [cx, bottom], [left, cy]];

      var handles = [

        [cx - hx, top], [cx + hx, top],

        [right, cy - hy], [right, cy + hy],

        [cx - hx, bottom], [cx + hx, bottom],

        [left, cy - hy], [left, cy + hy]

      ];

      for (j = 0; j < anchors.length; j++) drawMark(anchors[j], 1, 'anchor');

      for (j = 0; j < handles.length; j++) drawMark(handles[j], 0.5, 'handle');

      // 圆形只保留四个主锚点，不显示手柄小标记。

      return;

    }    // 圆形只标记四个主锚点及其手柄，其他锚点全部忽略。

    for (j = 0; j < markIds.length; j++) drawMark(pts[markIds[j]].anchor, 1, 'anchor');

    for (j = 0; j < markIds.length; j++) {

      p = pts[markIds[j]];

      a = p.anchor;

      // 水平/垂直手柄吸附轴线落点并生成辅助线；斜向手柄按真实方向 35% 落点（对应“一边直一边曲”的折角曲线侧），不生成辅助线。

      // 判定用相对容差：手柄理论上应水平或垂直，但曲线拟合后常带少量数值偏差

      // （实测同一锚点一侧偏差 0，另一侧偏差 0.37~1.45，占手柄长度 1.5%~3.4%），

      // 用绝对容差 0.01 会把对称的一对手柄判成一有一无，导致圆弧处小圆点只出现一个。

      lgmHandleMarks(p, a);

    }

  }



  function processItem(item) {

    if (item.typename === 'PathItem') {

      processPath(item);

    } else if (item.typename === 'CompoundPathItem') {

      for (var c = 0; c < item.pathItems.length; c++) processPath(item.pathItems[c]);

    } else if (item.typename === 'GroupItem') {

      for (var i = 0; i < item.pageItems.length; i++) processItem(item.pageItems[i]);

    }

  }



  for (var i = 0; i < selection.length; i++) processItem(selection[i]);

}

// =================================================================

// SECTION 10: MAIN EXECUTION FUNCTIONS

// =================================================================



// =================================================================

// SECTION 9-2: CURVATURE CIRCLES (OSCULATING CIRCLES)

// 对选中对象下所有 pathItem 的每一段贝塞尔曲线，在 t = 0.5 处求密切圆

// =================================================================

function lgmSegmentDistance(a, b) {

  var dx = a[0] - b[0];

  var dy = a[1] - b[1];

  return Math.sqrt(dx * dx + dy * dy);

}



// 当前活动画板对角线长度，用于过滤半径过大的密切圆

function lgmArtboardDiagonal() {

  try {

    var doc = app.activeDocument;

    var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;

    var w = Math.abs(ab[2] - ab[0]);

    var h = Math.abs(ab[3] - ab[1]);

    return Math.sqrt(w * w + h * h);

  } catch (eD) {}

  return 0;

}



// 曲率稳定性容差：段内曲率半径最大/最小比超过该值即判定为非真实圆（过渡段）

var LGM_CURV_STABLE_K = 1.8;

// 最小半径比例：小于该比例的圆属于轮廓上的细节圆角，不是构成图形的设计圆，不生成

var LGM_CURV_MIN_K = 0.12;

// 最大半径比例：大于该比例的圆曲率过低、会脱离轮廓，不生成

var LGM_CURV_MAX_K = 0.60;

// Arc span lower bound (deg): a too-shallow arc is nearly a straight line,

// its fitted circle carries no design meaning and shows up as an extra big circle.

var LGM_CURV_SPAN_DEG = 10;

var LGM_SAME_CIRCLE_K = 0.45;    // 同尺寸近邻去重：圆心距 < 较大半径*该系数

var LGM_SAME_CIRCLE_MIN = 8;     // 同尺寸近邻去重的绝对最小圆心距(pt)

var LGM_SAME_CIRCLE_DR = 0.30;   // 同尺寸近邻去重：半径差 < 较小半径*该系数

var LGM_SAME_CIRCLE_SPAN = 1.30; // 新候选跨度 > 旧圆跨度*该倍数时替换旧圆（跨度越长拟合越可信）

var LGM_CONCENTRIC_K = 0.06;   // 同心套圆判定：圆心距 < r*该系数 视为同心

var LGM_CONCENTRIC_MIN = 6;    // 同心套圆判定的绝对最小圆心距(pt)

// 近同心近半径合并：圆心距 < 较大半径*LGM_NEST_K 且半径差 < 较大半径*LGM_NEST_DR 时，

// 视为同一个设计圆被重复表达（圆套圆、内切、局部重叠的近似圆），只保留弧跨度更大的那个。

var LGM_NEST_K = 0.46;

var LGM_NEST_DR = 0.48;

// 同一设计圆被估小：大圆半径 <= 小圆半径 * LGM_NEST_RR 且半径差 > 小圆半径 * LGM_BIGGER_DR 时，

// 视为同一个设计圆的两种估计（合并弧拟合出的偏小圆 vs 单段弧给出的贴合圆），保留半径更大、与轮廓更吻合的那个。

var LGM_NEST_RR = 1.25;

var LGM_BIGGER_DR = 0.18;

// 被包裹的多余小圆：半径不到另一候选圆的 1/LGM_WRAP_RR，且圆心位于该大圆半径*LGM_WRAP_K 内时丢弃。

var LGM_WRAP_RR = 1.8;

var LGM_WRAP_K = 0.45;

// 叶瓣转角圆角：半径不到大圆 LGM_WRAP_SMALL_RR 的小圆，圆心距判定放宽到 LGM_WRAP_K_SMALL

var LGM_WRAP_SMALL_RR = 0.60;

var LGM_WRAP_K_SMALL = 0.65;

// 同一路径内短弧半径与最长弧半径相差超过该比例时，按最长弧半径归一化

// （短弧拟合半径不可靠，但切点位置可信；保持切点、只换半径）

var LGM_PATH_RR = 0.12;

// 同一路径半径归一化的半径比范围：超出说明是结构上不同曲率的圆，不做归一化

// 上限收紧到 1.25：半径比差异超过 1/4 说明是设计上独立的圆，

// 若强行归一化成同一半径，随后会被「同尺寸近邻去重」当成重复圆删掉，造成漏圆。

var LGM_PATH_RATIO_LO = 0.55;

var LGM_PATH_RATIO_HI = 1.25;

// 去重/归一化的路径段邻近守卫：只有段序号相近的候选才可能是同一个设计圆的重复表达

var LGM_WRAP_SEG = 8;

var LGM_NEST_SEG = 8;

var LGM_PATH_SEG = 8;

var LGM_PATH_SPAN_K = 1.6;



// 曲率圆诊断日志（默认关闭，排查时改为 true）

var LGMLOG_ON = true;

// 段内子弧兜底的最小弧跨度（度）：跨度太小的子弧只是把一小段曲线硬套成圆，不是设计圆

var LGM_SUBARC_SPAN_MIN = 12;    // 段内子弧兜底：中段弧最小跨度

var LGM_SUBARC_SPAN_EDGE = 25;  // 路径首段/末段的曲率外推不可靠，需要更长的子弧才采纳

var LGMLOG_REASON = '';

var LGMLOG_OLDLAYERS = 0;

function lgmCurveLog(s) {

  if (!LGMLOG_ON) return;

  try {

    var f = new File(Folder.temp.fsName + '/lgm_curve.txt');

    f.encoding = 'UTF-8';

    f.open('a');

    f.writeln(s);

    f.close();

  } catch (eLG) {}

}



// 近似直线判定：控制点几乎落在两端锚点连线上时，视为直线段

// （这类段若按曲率画圆，半径会极大，视觉上就是"多出来的大圆"）

function lgmSegmentIsStraight(p0, p1, p2, p3) {

  var dx = p3[0] - p0[0];

  var dy = p3[1] - p0[1];

  var chord = Math.sqrt(dx * dx + dy * dy);

  if (!(chord > 1e-9)) return false;

  var tol = Math.max(0.05, chord * 0.005);

  var nx = -dy / chord;

  var ny = dx / chord;

  var d1 = Math.abs((p1[0] - p0[0]) * nx + (p1[1] - p0[1]) * ny);

  var d2 = Math.abs((p2[0] - p0[0]) * nx + (p2[1] - p0[1]) * ny);

  return d1 < tol && d2 < tol;

}



// 三次贝塞尔在任意参数 t 处的曲率半径；退化（近直线/零速度）时返回 Infinity

function lgmRadiusAtT(p0, p1, p2, p3, t) {

  var mt = 1 - t;

  var dbx = 3 * (mt * mt * (p1[0] - p0[0]) + 2 * mt * t * (p2[0] - p1[0]) + t * t * (p3[0] - p2[0]));

  var dby = 3 * (mt * mt * (p1[1] - p0[1]) + 2 * mt * t * (p2[1] - p1[1]) + t * t * (p3[1] - p2[1]));

  var d2bx = 6 * (mt * (p2[0] - 2 * p1[0] + p0[0]) + t * (p3[0] - 2 * p2[0] + p1[0]));

  var d2by = 6 * (mt * (p2[1] - 2 * p1[1] + p0[1]) + t * (p3[1] - 2 * p2[1] + p1[1]));

  var speed = Math.sqrt(dbx * dbx + dby * dby);

  if (!(speed > 1e-9)) return Infinity;

  var kappa = (dbx * d2by - dby * d2bx) / (speed * speed * speed);

  if (!(Math.abs(kappa) > 1e-9)) return Infinity;

  return Math.abs(1 / kappa);

}



// 三次贝塞尔在任意参数 t 处的带符号曲率 kappa

function lgmKappaAt(p0, p1, p2, p3, t) {

  var mt = 1 - t;

  var dbx = 3 * (mt * mt * (p1[0] - p0[0]) + 2 * mt * t * (p2[0] - p1[0]) + t * t * (p3[0] - p2[0]));

  var dby = 3 * (mt * mt * (p1[1] - p0[1]) + 2 * mt * t * (p2[1] - p1[1]) + t * t * (p3[1] - p2[1]));

  var d2bx = 6 * (mt * (p2[0] - 2 * p1[0] + p0[0]) + t * (p3[0] - 2 * p2[0] + p1[0]));

  var d2by = 6 * (mt * (p2[1] - 2 * p1[1] + p0[1]) + t * (p3[1] - 2 * p2[1] + p1[1]));

  var speed = Math.sqrt(dbx * dbx + dby * dby);

  if (!(speed > 1e-9)) return 0;

  return (dbx * d2by - dby * d2bx) / (speed * speed * speed);

}



// 三次贝塞尔上 t 处的点

function lgmBezAt(p0, p1, p2, p3, t) {

  var mt = 1 - t;

  return [

    mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],

    mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1]

  ];

}



// 段端点单位切向量：atStart=true 取出端切线，false 取入端切线

function lgmSegTangent(p, atStart) {

  var dx, dy;

  if (atStart) { dx = p[1][0] - p[0][0]; dy = p[1][1] - p[0][1]; }

  else { dx = p[3][0] - p[2][0]; dy = p[3][1] - p[2][1]; }

  var L = Math.sqrt(dx * dx + dy * dy);

  if (!(L > 1e-9)) return null;

  return [dx / L, dy / L];

}



// 沿一条弧（若干连续段）均匀采样，用于整体圆拟合

function lgmSampleRun(run, per) {

  var pts = [];

  for (var i = 0; i < run.length; i++) {

    var p = run[i].p;

    for (var q = 0; q < per; q++) {

      if (i > 0 && q === 0) continue;

      pts.push(lgmBezAt(p[0], p[1], p[2], p[3], q / per));

    }

  }

  var lp = run[run.length - 1].p;

  pts.push(lgmBezAt(lp[0], lp[1], lp[2], lp[3], 1));

  return pts;

}



// 代数最小二乘圆拟合（Kasa），返回 [cx, cy, r, maxDev]；退化时返回 null

function lgmFitCircle(pts) {

  var n = pts.length;

  if (n < 4) return null;

  var source = pts, ox = 0, oy = 0, scale = 0;

  for (var ni = 0; ni < n; ni++) { ox += pts[ni][0] / n; oy += pts[ni][1] / n; }

  for (var ns = 0; ns < n; ns++) scale = Math.max(scale, Math.abs(pts[ns][0] - ox), Math.abs(pts[ns][1] - oy));

  if (!(scale > 0)) return null;

  pts = [];

  for (var np = 0; np < n; np++) pts.push([(source[np][0] - ox) / scale, (source[np][1] - oy) / scale]);

  var sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0;

  for (var i = 0; i < n; i++) {

    var x = pts[i][0], y = pts[i][1];

    var z = x * x + y * y;

    sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;

    sxz += x * z; syz += y * z; sz += z;

  }

  var A = [[n, sx, sy, -sz], [sx, sxx, sxy, -sxz], [sy, sxy, syy, -syz]];

  for (var c = 0; c < 3; c++) {

    var piv = c;

    for (var rr = c + 1; rr < 3; rr++) {

      if (Math.abs(A[rr][c]) > Math.abs(A[piv][c])) piv = rr;

    }

    if (Math.abs(A[piv][c]) < 1e-12) return null;

    var tmp = A[c]; A[c] = A[piv]; A[piv] = tmp;

    for (var r2 = 0; r2 < 3; r2++) {

      if (r2 === c) continue;

      var f = A[r2][c] / A[c][c];

      for (var c2 = c; c2 < 4; c2++) A[r2][c2] -= f * A[c][c2];

    }

  }

  var F = A[0][3] / A[0][0], D = A[1][3] / A[1][1], E = A[2][3] / A[2][2];

  var cx = -D / 2, cy = -E / 2;

  var rr3 = cx * cx + cy * cy - F;

  if (!(rr3 > 0)) return null;

  var r = Math.sqrt(rr3);

  var maxDev = 0;

  for (var j = 0; j < n; j++) {

    var dd = Math.abs(lgmSegmentDistance(pts[j], [cx, cy]) - r);

    if (dd > maxDev) maxDev = dd;

  }

  return [cx * scale + ox, cy * scale + oy, r * scale, maxDev * scale];

}



// Total angle (deg) covered by the sample points around the given center.

// Sums |delta angle| between consecutive points, so a shallow arc returns a

// small value and a real arc returns its true opening angle.

function lgmArcSpanDeg(center, pts) {

  if (!center || !pts || pts.length < 2) return 180;

  var prev = null;

  var total = 0;

  for (var i = 0; i < pts.length; i++) {

    var dx = pts[i][0] - center[0];

    var dy = pts[i][1] - center[1];

    if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) continue;

    var a = Math.atan2(dy, dx) * 180 / Math.PI;

    if (prev !== null) {

      var d = a - prev;

      while (d > 180) d -= 360;

      while (d < -180) d += 360;

      total += Math.abs(d);

    }

    prev = a;

  }

  return total;

}



// 求三次贝塞尔段在 t = 0.5 处的密切圆，返回 [centerX, centerY, radius]；不可用时返回 null

function lgmOsculatingCircleAtMid(p0, p1, p2, p3, maxRadius) {

  // 直线段：两端的控制柄都与锚点重合

  if (lgmSegmentDistance(p0, p1) < 1e-7 && lgmSegmentDistance(p3, p2) < 1e-7) { LGMLOG_REASON = 'straight-handles'; return null; }

  // 近似直线段：控制点几乎共线，画圆只会得到半径极大的圆

  if (lgmSegmentIsStraight(p0, p1, p2, p3)) { LGMLOG_REASON = 'near-straight'; return null; }



  var t = 0.5;

  var mt = 1 - t;



  // B(t)

  var bx =

    mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];

  var by =

    mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];



  // B'(t)

  var dbx = 3 * (mt * mt * (p1[0] - p0[0]) + 2 * mt * t * (p2[0] - p1[0]) + t * t * (p3[0] - p2[0]));

  var dby = 3 * (mt * mt * (p1[1] - p0[1]) + 2 * mt * t * (p2[1] - p1[1]) + t * t * (p3[1] - p2[1]));



  // B''(t)

  var d2bx = 6 * (mt * (p2[0] - 2 * p1[0] + p0[0]) + t * (p3[0] - 2 * p2[0] + p1[0]));

  var d2by = 6 * (mt * (p2[1] - 2 * p1[1] + p0[1]) + t * (p3[1] - 2 * p2[1] + p1[1]));



  var speed = Math.sqrt(dbx * dbx + dby * dby);

  if (!(speed > 1e-9)) { LGMLOG_REASON = 'zero-speed'; return null; }



  // 带符号曲率 kappa = (B'x*B''y - B'y*B''x) / |B'|^3

  var kappa = (dbx * d2by - dby * d2bx) / (speed * speed * speed);

  if (!(Math.abs(kappa) > 1e-9)) { LGMLOG_REASON = 'kappa-zero'; return null; } // 近似直线，半径趋于无穷



  var radius = Math.abs(1 / kappa);

  if (!isFinite(radius) || !(radius > 0)) { LGMLOG_REASON = 'bad-radius'; return null; }

  if (maxRadius > 0 && radius > maxRadius) { LGMLOG_REASON = 'radius-limit R=' + radius.toFixed(2) + ' > ' + maxRadius.toFixed(2); return null; }



  // 曲率稳定性校验：真正的设计圆弧段，其贝塞尔近似在整段上的曲率半径近似恒定；

  // 若段首/段尾与中段的曲率半径相差过大，说明这只是一段「过渡段」（两段圆角之间的搭接），

  // 其中点的密切圆并非真实设计圆，画出来就是多出来的圆。

  var rA = lgmRadiusAtT(p0, p1, p2, p3, 0.2);

  var rB = lgmRadiusAtT(p0, p1, p2, p3, 0.8);

  if (isFinite(rA) && isFinite(rB)) {

    var rLo = Math.min(radius, rA, rB);

    var rHi = Math.max(radius, rA, rB);

    if (rLo > 1e-9 && rHi > rLo * LGM_CURV_STABLE_K) {

      LGMLOG_REASON = 'unstable-curvature ' + rLo.toFixed(2) + '~' + rHi.toFixed(2);

      return null;

    }

  }



  // 单位切向量

  var ux = dbx / speed;

  var uy = dby / speed;



  // 圆心 C = B + (1/kappa) * (-uy, ux)，u 为单位切向量

  var cx = bx + (1 / kappa) * -uy;

  var cy = by + (1 / kappa) * ux;



  return [cx, cy, radius];

}



// 构造候选圆记录：[路径, 段号, 圆心x, 圆心y, 半径, 弧跨度, 弧中点x, 弧中点y, 法线x, 法线y]

// 法线 = 单位向量「圆心 -> 弧中点」，用于在保持切点的前提下改半径后重算圆心。

function lgmCand(pi, si, cx, cy, r, span, sampPts) {

  var mx = cx, my = cy, nx = 0, ny = 0;

  if (sampPts && sampPts.length > 1 && isFinite(r) && r > 1e-9) {

    var mi = Math.floor((sampPts.length - 1) / 2);

    mx = sampPts[mi][0];

    my = sampPts[mi][1];

    var dx = mx - cx, dy = my - cy;

    var dl = Math.sqrt(dx * dx + dy * dy);

    if (dl > 1e-9) { nx = dx / dl; ny = dy / dl; }

  }

  return [pi, si, cx, cy, r, span, mx, my, nx, ny];

}



// 递归收集 pathItem（含复合路径、编组）

function lgmCollectPathItems(item, out) {

  if (!item) return;

  try {

    var tn = item.typename;

    if (tn === 'PathItem') {

      out.push(item);

    } else if (tn === 'CompoundPathItem') {

      var sub = item.pathItems;

      for (var i = 0; i < sub.length; i++) lgmCollectPathItems(sub[i], out);

    } else if (tn === 'GroupItem') {

      var kids = item.pageItems;

      for (var i = 0; i < kids.length; i++) lgmCollectPathItems(kids[i], out);

    }

  } catch (eCI) {}

}



// 每次运行新建一个曲率圆图层（Curvature Circles / Curvature Circles 2 / ...），

// 不删除历史图层：不同 logo、多次生成的曲率圆可以同时显示，也能按图层单独删除。

// 不给旧图层做跨运行去重，避免新对象的圆被旧对象的圆挤掉。

function lgmCreateCurvatureLayer() {

  var doc = app.activeDocument;

  var cnt = 0;

  for (var i = 0; i < doc.layers.length; i++) {

    try {

      var ly = doc.layers[i];

      if (ly.name && ly.name.indexOf('Curvature Circles') === 0) cnt++;

    } catch (eL) {}

  }

  return createNewLayer(cnt === 0 ? 'Curvature Circles' : 'Curvature Circles ' + (cnt + 1));

}



// 采集文档里已有的曲率圆（正圆）几何，作为去重基准：

// 保证多次生成可共存，同时同一位置的圆不会被重复叠加。

function lgmCollectCurvatureCirclesGeo() {

  var out = [];

  var doc = app.activeDocument;

  for (var i = 0; i < doc.layers.length; i++) {

    var ly = doc.layers[i];

    try {

      if (!ly.name || ly.name.indexOf('Curvature Circles') !== 0) continue;

      var items = [];

      lgmCollectPathItems(ly, items);

      for (var j = 0; j < items.length; j++) {

        try {

          var gb = items[j].geometricBounds; // [left, top, right, bottom]

          var w = gb[2] - gb[0], h = gb[1] - gb[3];

          if (!(w > 0) || !(h > 0)) continue;

          if (Math.abs(w - h) > Math.max(w, h) * 0.03) continue; // 只认正圆

          out.push([(gb[0] + gb[2]) / 2, (gb[1] + gb[3]) / 2, (w + h) / 4, 999, null]);

        } catch (eI) {}

      }

    } catch (eL) {}

  }

  return out;

}



// 删除上一次运行生成的曲率圆图层（保留函数，默认不再调用）

function lgmRemoveOldCurvatureLayers() {

  var doc = app.activeDocument;

  var removed = 0;

  for (var i = doc.layers.length - 1; i >= 0; i--) {

    var ly = doc.layers[i];

    try {

      if (ly.name && ly.name.indexOf('Curvature Circles') === 0) {

        try { ly.locked = false; } catch (eLk) {}

        try { ly.visible = true; } catch (eLv) {}

        ly.remove();

        removed++;

      }

    } catch (eLrm) {}

  }

  return removed;

}



// 按当前选中对象绘制曲率圆：仅描边、不填充，颜色与线宽取辅助线设置

// 思路：先把「曲率连续」的相邻贝塞尔段合成一条弧，再对整条弧做最小二乘圆拟合。

// 这样一条真实设计圆即使被拆成多段贝塞尔，也只会得到一个完整、相切的圆；

// 逐段求 t=0.5 密切圆的做法会把同一个圆拆成几个半径略有差异的碎片，视觉上就是圆环不相切。

function drawCurvatureCircles(layer) {

  if (!layer) return;

  var doc = app.activeDocument;

  var selection = doc.selection;

  if (!selection || selection.length === 0) return;



  // 选中对象的联合外框对角线：曲率圆半径不应超过图形自身尺度

  var bbMinX = Infinity, bbMinY = Infinity, bbMaxX = -Infinity, bbMaxY = -Infinity;

  for (var vb = 0; vb < selection.length; vb++) {

    try {

      var vbArr = selection[vb].visibleBounds;

      if (!vbArr) continue;

      bbMinX = Math.min(bbMinX, vbArr[0]);

      bbMaxX = Math.max(bbMaxX, vbArr[2]);

      bbMinY = Math.min(bbMinY, vbArr[3]);

      bbMaxY = Math.max(bbMaxY, vbArr[1]);

    } catch (eVB) {}

  }

  var diagD = 0;

  if (isFinite(bbMinX) && isFinite(bbMaxX) && isFinite(bbMinY) && isFinite(bbMaxY)) {

    var bw = bbMaxX - bbMinX;

    var bh = bbMaxY - bbMinY;

    diagD = Math.sqrt(bw * bw + bh * bh);

  }



  var maxRadius = lgmArtboardDiagonal() * 2;

  if (diagD > 0) {

    var shapeLimit = diagD * 0.8;

    if (shapeLimit < maxRadius) maxRadius = shapeLimit;

  }



  var softLimit = 0;

  var minRadius = 0;

  if (diagD > 0) {

    softLimit = diagD * LGM_CURV_MAX_K;

    minRadius = diagD * LGM_CURV_MIN_K;

  }



  lgmCurveLog('==== run ' + (new Date()).toString() + ' ====');

  lgmCurveLog('diagD=' + diagD.toFixed(3) + ' maxRadius=' + maxRadius.toFixed(3) + ' softLimit=' + softLimit.toFixed(3) + ' minRadius=' + minRadius.toFixed(3) + ' oldLayers=' + LGMLOG_OLDLAYERS + ' sel=' + selection.length);



  var paths = [];

  for (var sp = 0; sp < selection.length; sp++) lgmCollectPathItems(selection[sp], paths);

  lgmCurveLog('paths=' + paths.length);



  // ---- 第 1 步：收集所有曲线段（记录切线、曲率，供弧合并使用）----

  var segs = [];

  for (var pi = 0; pi < paths.length; pi++) {

    var path = paths[pi];

    var pts = null;

    try { pts = path.pathPoints; } catch (ePP) {}

    if (!pts || pts.length < 2) continue;

    var n = pts.length;

    var closedFlag = path.closed ? 1 : 0;

    var segCount = closedFlag ? n : n - 1;

    for (var si = 0; si < segCount; si++) {

      var aP = pts[si];

      var bP = pts[(si + 1) % n];

      var p0 = [aP.anchor[0], aP.anchor[1]];

      var p1 = [aP.rightDirection[0], aP.rightDirection[1]];

      var p2 = [bP.leftDirection[0], bP.leftDirection[1]];

      var p3 = [bP.anchor[0], bP.anchor[1]];

      var rec = { pi: pi, si: si, n: n, closed: closedFlag, p: [p0, p1, p2, p3] };

      rec.straight = lgmSegmentIsStraight(p0, p1, p2, p3) ||

        (lgmSegmentDistance(p0, p1) < 1e-7 && lgmSegmentDistance(p3, p2) < 1e-7);

      if (rec.straight) {

        segs.push(rec);

        lgmCurveLog('straight-skip p' + pi + ' s' + si);

        continue;

      }

      var kMid = lgmKappaAt(p0, p1, p2, p3, 0.5);

      rec.kSign = kMid > 0 ? 1 : (kMid < 0 ? -1 : 0);

      rec.rRaw = Math.abs(kMid) > 1e-9 ? Math.abs(1 / kMid) : Infinity;

      LGMLOG_REASON = '';

      rec.circle = lgmOsculatingCircleAtMid(p0, p1, p2, p3, maxRadius);

      segs.push(rec);

    }

  }

  lgmCurveLog('segs=' + segs.length);



  // 两段是否属于同一条弧：锚点相接、切线基本共线、曲率半径接近、弯曲方向一致

  function lgmJoinable(pv, sg) {

    if (pv.pi !== sg.pi) return false;

    if (sg.si !== (pv.si + 1) % pv.n) return false;

    var tp = lgmSegTangent(pv.p, false);

    var tc = lgmSegTangent(sg.p, true);

    if (!tp || !tc) return false;

    var dot = tp[0] * tc[0] + tp[1] * tc[1];

    if (dot < -1) dot = -1;

    if (dot > 1) dot = 1;

    var angDeg = Math.acos(dot) * 180 / Math.PI;

    var rRatio = Math.max(pv.rRaw, sg.rRaw) / Math.min(pv.rRaw, sg.rRaw);

    return (angDeg <= 10) && (rRatio <= 1.8) && (pv.kSign === sg.kSign) && pv.kSign !== 0;

  }



  // ---- 第 2 步：把曲率连续的相邻段合成一条弧 ----

  var runs = [];

  var cur = [];

  for (var k = 0; k < segs.length; k++) {

    var sg = segs[k];

    if (sg.straight || !isFinite(sg.rRaw) || sg.rRaw <= 0) {

      if (cur.length) { runs.push(cur); cur = []; }

      continue;

    }

    if (cur.length === 0) { cur.push(sg); continue; }

    var pv = cur[cur.length - 1];

    if (lgmJoinable(pv, sg)) cur.push(sg);

    else { runs.push(cur); cur = [sg]; }

  }

  if (cur.length) runs.push(cur);



  // 闭合路径：弧跨过路径起点时会被切成首尾两段，这里并回一条弧

  for (var rj = runs.length - 1; rj >= 1; rj--) {

    var lastR = runs[rj];

    var lastSeg = lastR[lastR.length - 1];

    if (!lastSeg.closed || lastSeg.si !== lastSeg.n - 1) continue;

    var headR = runs[0];

    var headSeg = headR[0];

    if (headSeg.pi !== lastSeg.pi || headSeg.si !== 0) continue;

    if (!lgmJoinable(lastSeg, headSeg)) continue;

    runs[0] = lastR.concat(headR);

    runs.splice(rj, 1);

    lgmCurveLog('wrap-join p' + lastSeg.pi);

  }



  // 段内多采样兜底：整段密切圆不可用时，取段内曲率最稳定的子弧拟合一个圆

  function lgmSubArcCircle(rec, maxR) {

    if (!rec || !rec.p) return null;

    // 路径首段/末段是开放端，曲率外推不可靠：子弧拟合出的圆常常脱离轮廓，

    // 因此端点段要求更长的稳定弧；中段只需排除过短的子弧。

    var isEdge = (rec.si === 0) || (rec.n && rec.si >= rec.n - 1);

    var minSpan = isEdge ? LGM_SUBARC_SPAN_EDGE : LGM_SUBARC_SPAN_MIN;

    var N = 12;

    var subBestSpan = 0;

    var pts = [];

    var rs = [];

    var sg = [];

    for (var i0 = 0; i0 <= N; i0++) {

      var t0 = i0 / N;

      pts.push(lgmBezAt(rec.p[0], rec.p[1], rec.p[2], rec.p[3], t0));

      var k0 = lgmKappaAt(rec.p[0], rec.p[1], rec.p[2], rec.p[3], t0);

      rs.push(Math.abs(k0) > 1e-9 ? Math.abs(1 / k0) : Infinity);

      sg.push(k0 > 0 ? 1 : (k0 < 0 ? -1 : 0));

    }

    for (var wlen = 8; wlen >= 4; wlen--) {

      for (var s0 = 0; s0 + wlen <= N; s0++) {

        var ok = true;

        var mn = Infinity;

        var mx = 0;

        var sg0 = sg[s0];

        for (var j0 = s0; j0 <= s0 + wlen; j0++) {

          if (sg0 === 0 || sg[j0] !== sg0) { ok = false; break; }

          var rr0 = rs[j0];

          if (!isFinite(rr0) || rr0 <= 0) { ok = false; break; }

          if (rr0 < mn) mn = rr0;

          if (rr0 > mx) mx = rr0;

        }

        if (!ok || mx <= 0) continue;

        if (mx / mn > 1.55) continue;

        var wpts = [];

        for (var j1 = s0; j1 <= s0 + wlen; j1++) wpts.push(pts[j1]);

        var f0 = lgmFitCircle(wpts);

        if (!f0) continue;

        if (maxR > 0 && f0[2] > maxR) continue;

        if (f0[3] > Math.max(0.8, f0[2] * 0.06)) continue;

        var sp0 = lgmArcSpanDeg([f0[0], f0[1]], wpts);

        if (!(sp0 >= minSpan)) {

          if (sp0 > subBestSpan) subBestSpan = sp0;

          continue;

        }

        return [f0[0], f0[1], f0[2], f0[3]];

      }

    }

    if (subBestSpan > 0) LGMLOG_REASON = "subarc-span " + subBestSpan.toFixed(1) + "<" + minSpan + (isEdge ? "(edge)" : "");

    return null;

  }



  // ---- 第 3 步：一条弧给一个圆（整弧拟合），拟合不过关才回退逐段密切圆 ----

  var cands = [];

  for (var qi = 0; qi < runs.length; qi++) {

    var run = runs[qi];

    var tag = 'run p' + run[0].pi + ' s' + run[0].si + (run.length > 1 ? '+' + (run.length - 1) : '');

    if (run.length === 1) {

      var sS = lgmSampleRun(run, 8);

      var spS = run[0].circle ? lgmArcSpanDeg([run[0].circle[0], run[0].circle[1]], sS) : 0;

      lgmCurveLog('single ' + tag + ' R=' + (run[0].circle ? run[0].circle[2].toFixed(3) : 'none') +

        ' span=' + spS.toFixed(1) +

        (run[0].circle ? (' c=(' + run[0].circle[0].toFixed(2) + ',' + run[0].circle[1].toFixed(2) + ')') : ''));

      if (run[0].circle) {

        cands.push(lgmCand(run[0].pi, run[0].si, run[0].circle[0], run[0].circle[1], run[0].circle[2], spS, sS));

      } else {

        var sub1 = lgmSubArcCircle(run[0], maxRadius);

        if (sub1) {

          var spS1 = lgmArcSpanDeg([sub1[0], sub1[1]], sS);

          lgmCurveLog('subarc ' + tag + ' R=' + sub1[2].toFixed(3) + ' dev=' + sub1[3].toFixed(2) + ' span=' + spS1.toFixed(1));

          cands.push(lgmCand(run[0].pi, run[0].si, sub1[0], sub1[1], sub1[2], spS1, sS));

        } else {

          lgmCurveLog('subarc-none ' + tag + ' reason=' + LGMLOG_REASON);

        }

      }

      continue;

    }

    var samp = lgmSampleRun(run, 8);

    var fit = lgmFitCircle(samp);

    var devTol = 0;

    if (fit) devTol = Math.max(0.8, fit[2] * 0.05);

    lgmCurveLog('fit ' + tag + ' segs=' + run.length +

      (fit ? (' R=' + fit[2].toFixed(3) + ' dev=' + fit[3].toFixed(2) + '/tol' + devTol.toFixed(2) +

        ' span=' + lgmArcSpanDeg([fit[0], fit[1]], samp).toFixed(1)) : ' failed'));

    if (fit && fit[3] <= devTol) {

      cands.push(lgmCand(run[0].pi, run[0].si, fit[0], fit[1], fit[2], lgmArcSpanDeg([fit[0], fit[1]], samp), samp));

    } else {

      lgmCurveLog('fallback ' + tag + ' -> per-seg');

      for (var fi = 0; fi < run.length; fi++) {

        var sF = lgmSampleRun([run[fi]], 8);

        if (!run[fi].circle) {

          var sub2 = lgmSubArcCircle(run[fi], maxRadius);

          if (sub2) {

            var spF2 = lgmArcSpanDeg([sub2[0], sub2[1]], sF);

            lgmCurveLog('subarc p' + run[fi].pi + ' s' + run[fi].si + ' R=' + sub2[2].toFixed(3) + ' dev=' + sub2[3].toFixed(2) + ' span=' + spF2.toFixed(1));

            cands.push(lgmCand(run[fi].pi, run[fi].si, sub2[0], sub2[1], sub2[2], spF2, sF));

          }

          continue;

        }

        var spF = lgmArcSpanDeg([run[fi].circle[0], run[fi].circle[1]], sF);

        cands.push(lgmCand(run[fi].pi, run[fi].si, run[fi].circle[0], run[fi].circle[1], run[fi].circle[2], spF, sF));

      }

    }

  }

  lgmCurveLog('candidates=' + cands.length);



  // ---- 第 3.4 步：被更大候选圆包裹的小圆视为多余（叶瓣转角圆角，不是设计圆） ----

  var wrapKept = [];

  for (var wi = 0; wi < cands.length; wi++) {

    var wc = cands[wi];

    var wrapped = false;

    for (var wj = 0; wj < cands.length; wj++) {

      if (wi === wj) continue;

      var wo = cands[wj];

      if (wo[4] < wc[4] * LGM_WRAP_RR) continue;

      if (Math.abs(wc[1] - wo[1]) > LGM_WRAP_SEG) continue;

      var wd = lgmSegmentDistance([wc[2], wc[3]], [wo[2], wo[3]]);

      var wK = (wc[4] <= wo[4] * LGM_WRAP_SMALL_RR) ? LGM_WRAP_K_SMALL : LGM_WRAP_K;

      if (wd <= wc[4] * wK) {

        lgmCurveLog('skip p' + wc[0] + ' s' + wc[1] + ' wrapped R=' + wc[4].toFixed(3) +

          ' by p' + wo[0] + ' s' + wo[1] + ' R=' + wo[4].toFixed(3) + ' d=' + wd.toFixed(2));

        wrapped = true;

        break;

      }

    }

    if (!wrapped) wrapKept.push(wc);

  }

  cands = wrapKept;



  // ---- 第 3.5 步：近同心近半径合并（同一个设计圆的重复表达只保留一个） ----

  // 排序：弧跨度大的优先保留（跨度大说明它覆盖了更完整的真实圆弧），跨度相同再取半径小的。

  var dedupSrc = cands.slice();

  dedupSrc.sort(function (x, y) { return (y[5] - x[5]) || (x[4] - y[4]); });

  var keptC = [];

  for (var di2 = 0; di2 < dedupSrc.length; di2++) {

    var dc2 = dedupSrc[di2];

    var nest = false;

    for (var ki2 = 0; ki2 < keptC.length; ki2++) {

      var kc2 = keptC[ki2];

      if (Math.abs(dc2[1] - kc2[1]) > LGM_NEST_SEG) continue;

      var nd = lgmSegmentDistance([dc2[2], dc2[3]], [kc2[2], kc2[3]]);

      var nrBig = Math.max(dc2[4], kc2[4]);

      var nrSmall = Math.min(dc2[4], kc2[4]);

      var ndr = Math.abs(dc2[4] - kc2[4]);

      var nearSame = nd <= Math.max(LGM_CONCENTRIC_MIN, nrBig * LGM_NEST_K);

      var sameScale = ndr <= nrSmall * LGM_NEST_DR;

      var bigVariant = nearSame && ndr > nrSmall * LGM_BIGGER_DR && nrBig <= nrSmall * LGM_NEST_RR;

      if (bigVariant && dc2[4] > kc2[4]) {

        // 同一设计圆被估小：用半径更大的候选替换已保留的小圆（更贴合轮廓）

        lgmCurveLog('replace drop p' + kc2[0] + ' s' + kc2[1] + ' R=' + kc2[4].toFixed(3) +

          ' -> p' + dc2[0] + ' s' + dc2[1] + ' R=' + dc2[4].toFixed(3) +

          ' d=' + nd.toFixed(2) + ' dR=' + ndr.toFixed(2));

        keptC.splice(ki2, 1);

        ki2--;

        continue;

      }

      if (nearSame && (sameScale || bigVariant)) {

        lgmCurveLog('skip p' + dc2[0] + ' s' + dc2[1] + ' nest-dup R=' + dc2[4].toFixed(3) +

          ' span=' + dc2[5].toFixed(1) + ' keep=p' + kc2[0] + ' s' + kc2[1] + ' R=' + kc2[4].toFixed(3) +

          ' d=' + nd.toFixed(2) + ' dR=' + ndr.toFixed(2));

        nest = true;

        break;

      }

    }

    if (!nest) keptC.push(dc2);

  }

  for (var kl = 0; kl < keptC.length; kl++) {

    lgmCurveLog('keep p' + keptC[kl][0] + ' s' + keptC[kl][1] + ' R=' + keptC[kl][4].toFixed(3) +

      ' span=' + keptC[kl][5].toFixed(1) + ' c=(' + keptC[kl][2].toFixed(2) + ',' + keptC[kl][3].toFixed(2) + ')');

  }

  lgmCurveLog('dedup ' + cands.length + ' -> ' + keptC.length);

  cands = keptC;



  // ---- 第 3.6 步：同一路径内半径归一化 ----

  // 短弧拟合出的半径不可靠（偏大或偏小），但切点位置可信。

  // 若同一路径上存在覆盖弧跨更长的候选，以该候选半径为准，沿"圆心->弧中点"方向平移圆心，

  // 使圆仍与原切点处相切，这样同一图形各叶瓣的曲率圆大小保持一致。

  var pathBest = {};

  for (var pb = 0; pb < cands.length; pb++) {

    var pbp = cands[pb][0];

    if (!pathBest[pbp] || cands[pb][5] > pathBest[pbp][5]) pathBest[pbp] = cands[pb];

  }

  for (var ub = 0; ub < cands.length; ub++) {

    var uc = cands[ub];

    var uref = pathBest[uc[0]];

    if (!uref || uref === uc) continue;

    if (uc[5] * LGM_PATH_SPAN_K > uref[5]) continue;          // 自身弧段足够长，拟合可信，不动

    if (Math.abs(uc[4] - uref[4]) <= uref[4] * LGM_PATH_RR) continue;

    if (uc[4] < uref[4] * LGM_PATH_RATIO_LO || uc[4] > uref[4] * LGM_PATH_RATIO_HI) {

      lgmCurveLog('unify-skip p' + uc[0] + ' s' + uc[1] + ' R=' + uc[4].toFixed(3) +

        ' ratio=' + (uc[4] / uref[4]).toFixed(2) + ' ref=p' + uref[0] + ' s' + uref[1]);

      continue;

    }

    if (Math.abs(uc[1] - uref[1]) > LGM_PATH_SEG) continue; // 半径本来就一致

    if (uc[8] === 0 && uc[9] === 0) continue;                 // 无切点方向，放弃归一化（避免脱切）

    var uOldR = uc[4];

    var uShift = uc[4] - uref[4];

    uc[2] = uc[2] + uc[8] * uShift;

    uc[3] = uc[3] + uc[9] * uShift;

    uc[4] = uref[4];

    lgmCurveLog('unify p' + uc[0] + ' s' + uc[1] + ' R=' + uOldR.toFixed(3) + ' -> ' + uc[4].toFixed(3) +

      ' (ref p' + uref[0] + ' s' + uref[1] + ' span=' + uref[5].toFixed(1) + ')' +

      ' c=(' + uc[2].toFixed(2) + ',' + uc[3].toFixed(2) + ')');

  }



  // ---- 第 4 步：半径区间过滤 + 同心去重 + 绘制 ----

  var existingCircles = [];

  cands.sort(function (x, y) { return x[4] - y[4]; });

  var drawnC = [];

  var drawnNew = 0;

  for (var ci = 0; ci < cands.length; ci++) {

    var cd = cands[ci];

    var ctag = 'p' + cd[0] + ' s' + cd[1];



    // 浅弧 = 接近直线的弧段，拟合圆会脱离轮廓，这才是"多余大圆"的真正判据；

    // 不再按半径下限直接剔圆，小半径圆交给后面的同心去重处理。

    if (cd[5] < LGM_CURV_SPAN_DEG) {

      lgmCurveLog('skip ' + ctag + ' shallow-arc span=' + cd[5].toFixed(1) + ' < ' + LGM_CURV_SPAN_DEG);

      continue;

    }

    if (softLimit > 0 && cd[4] > softLimit) {

      lgmCurveLog('skip ' + ctag + ' large-radius R=' + cd[4].toFixed(3) + ' > soft=' + softLimit.toFixed(3));

      continue;

    }

    if (maxRadius > 0 && cd[4] > maxRadius) {

      lgmCurveLog('skip ' + ctag + ' over-max R=' + cd[4].toFixed(3));

      continue;

    }



    var dup = false;

    for (var dq = 0; dq < drawnC.length; dq++) {

      var dcd = lgmSegmentDistance([cd[2], cd[3]], [drawnC[dq][0], drawnC[dq][1]]);

      var rBig = Math.max(cd[4], drawnC[dq][2]);

      var rSmall = Math.min(cd[4], drawnC[dq][2]);

      // 同心套圆：圆心几乎重合，只保留内圈

      if (dcd <= Math.max(LGM_CONCENTRIC_MIN, rBig * LGM_CONCENTRIC_K) && drawnC[dq][2] <= cd[4] * 1.02) {

        lgmCurveLog('skip ' + ctag + ' concentric keep R=' + drawnC[dq][2].toFixed(3) + ' drop R=' + cd[4].toFixed(3));

        dup = true;

        break;

      }

      // 同尺寸近邻：相邻弧段各自拟合出的"同一个设计圆"，视觉上就是一个多余的圆

      if (dcd <= Math.max(LGM_SAME_CIRCLE_MIN, rBig * LGM_SAME_CIRCLE_K) &&

        Math.abs(cd[4] - drawnC[dq][2]) <= rSmall * LGM_SAME_CIRCLE_DR) {

        var oldItem = drawnC[dq][4];

        if (oldItem && cd[5] > drawnC[dq][3] * LGM_SAME_CIRCLE_SPAN) {

          // 新候选跨度明显更长，拟合更可信：撤掉旧圆换成新圆

          try { oldItem.remove(); } catch (eRm) {}

          lgmCurveLog('replace same-circle ' + ctag + ' span=' + cd[5].toFixed(1) +

            ' > old-span=' + drawnC[dq][3].toFixed(1) + ' d=' + dcd.toFixed(2));

          drawnC.splice(dq, 1);

          drawnNew--;

          dq--;

          continue;

        }

        lgmCurveLog('skip ' + ctag + ' same-circle keep R=' + drawnC[dq][2].toFixed(3) +

          ' span=' + drawnC[dq][3].toFixed(1) + ' drop R=' + cd[4].toFixed(3) +

          ' span=' + cd[5].toFixed(1) + ' d=' + dcd.toFixed(2));

        dup = true;

        break;

      }

    }

    if (dup) continue;



    var drawCircle = cd;

    var supportPoints = [];

    var supportSegments = 0;

    for (var sr = 0; sr < segs.length; sr++) {

      if (segs[sr].straight) continue;

      var arcPoints = lgmSampleRun([segs[sr]], 64);

      var supported = true;

      for (var sp = 0; sp < arcPoints.length; sp++) {

        if (Math.abs(lgmSegmentDistance(arcPoints[sp], [cd[2], cd[3]]) - cd[4]) > cd[4] * 0.025) {

          supported = false;

          break;

        }

      }

      if (supported) {

        supportPoints = supportPoints.concat(arcPoints);

        supportSegments++;

      }

    }

    if (supportSegments >= 2) {

      var supportFit = lgmFitCircle(supportPoints);

      var supportError = 0;

      for (var se = 0; se < supportPoints.length; se++) {

        supportError = Math.max(supportError, Math.abs(lgmSegmentDistance(supportPoints[se], [cd[2], cd[3]]) - cd[4]));

      }

      if (supportFit && supportFit[3] < supportError * 0.8 && supportFit[3] <= supportFit[2] * 0.015 &&

          Math.abs(supportFit[2] - cd[4]) < cd[4] * 0.06 &&

          lgmSegmentDistance([supportFit[0], supportFit[1]], [cd[2], cd[3]]) < cd[4] * 0.06) {

        drawCircle = cd.slice(0);

        drawCircle[2] = supportFit[0];

        drawCircle[3] = supportFit[1];

        drawCircle[4] = supportFit[2];

        lgmCurveLog('refine-outline ' + ctag + ' segments=' + supportSegments + ' error=' + supportError.toFixed(5) + '->' + supportFit[3].toFixed(5));

      }

    }

    for (var tg = 0; tg < drawnC.length; tg++) {

      var other = drawnC[tg];

      var tx = drawCircle[2] - other[0], ty = drawCircle[3] - other[1];

      var distance = Math.sqrt(tx * tx + ty * ty);

      var total = drawCircle[4] + other[2];

      var gap = distance - total;

      if (distance > 0 && Math.abs(gap) > 0.00001 && Math.abs(gap) < Math.min(drawCircle[4], other[2]) * 0.008) {

        drawCircle = drawCircle.slice(0);

        drawCircle[2] -= gap * tx / distance;

        drawCircle[3] -= gap * ty / distance;

        lgmCurveLog('near-tangent ' + ctag + ' correction=' + gap.toFixed(5));

      }

    }

    lgmCurveLog('draw ' + ctag + ' R=' + drawCircle[4].toFixed(5) + ' c=(' + drawCircle[2].toFixed(5) + ',' + drawCircle[3].toFixed(5) + ')');

    var drawnItem = createCircleGuideline(drawCircle[2], drawCircle[3], drawCircle[4], layer, existingCircles);

    drawnC.push([drawCircle[2], drawCircle[3], drawCircle[4], cd[5], drawnItem || null]);

    drawnNew++;

  }

  lgmCurveLog('drawn=' + drawnNew);

}



// Enhanced function to process each selected item completely independently

function lgmGroupGeneratedLayer(layer, name) {

  var items = [];

  for (var i = 0; i < layer.pageItems.length; i++) {

    if (layer.pageItems[i].parent === layer) items.push(layer.pageItems[i]);

  }

  if (!items.length) return;

  if (items.length === 1 && items[0].typename === 'GroupItem') return;

  var group = layer.groupItems.add();

  group.name = name;

  for (var j = items.length - 1; j >= 0; j--) {

    items[j].move(group, ElementPlacement.PLACEATBEGINNING);

  }

}



function processSelectedItems() {

  var doc = app.activeDocument;

  var selection = doc.selection;

  if (selection.length === 0) {

    LGM_UI.showNoSelection();

    return;

  }

  var settings = LGM_UI.showSettings(CONFIG, CONFIG_DEFAULT);

  if (!settings) return;

  CONFIG = settings;

  lgmLogGrid('=== RUN isoGrid=' + CONFIG.isoGrid + ' showGrid=' + CONFIG.showGrid + ' showDim=' + CONFIG.showDim + ' curveCircle=' + CONFIG.curveCircle + ' showSquares=' + CONFIG.showSquares + ' sel=' + doc.selection.length);



  // Guidelines 图层始终存在：未勾选网格时输出水平/垂直基准线（贯穿画板），

  // 勾选网格时输出等轴测三向网格（竖线 + 30 度 + 150 度）。

  var guidelinesLayer = createNewLayer('Guidelines');

  var existingLines = [];

  if (guidelinesLayer) {

    if (CONFIG.isoGrid) {

      // 勾选“等轴测斜线网格”：输出竖线 + 30 度 + 150 度三向网格；

      // 与“网格 Grid”互斥，避免两组竖线错位重叠

      lgmLogGrid('branch=ISO (isoGrid ON -> isometric lines)');

      try {

        drawIsometricGrid(guidelinesLayer, existingLines);

      } catch (eISO) {

        lgmLogGrid('ISO EXCEPTION: ' + eISO);

      }

    } else if (CONFIG.showGrid) {

      // 勾选“网格”：输出横平竖直的基准线（原“四项全不勾”效果）

      lgmLogGrid('branch=ORTHO (showGrid ON -> ortho lines)');

      try {

        drawOrthoGuideLines(guidelinesLayer, existingLines);

      } catch (eORTHO) {

        lgmLogGrid('ORTHO EXCEPTION: ' + eORTHO);

      }

    } else {

      lgmLogGrid('branch=NONE (showGrid OFF -> no grid)');

    }

  }

  // 尺寸标注：勾选后生成外框线与尺寸链（独立图层，置于网格之上）

  if (CONFIG.showDim) {

    var dimensionsLayer = createNewLayer('Dimensions');

    drawDimensions(dimensionsLayer, []);

    lgmGroupGeneratedLayer(dimensionsLayer, 'Dimensions');

  }



  // 勾选曲率圆时绘制曲率圆；「显示锚点」为独立开关，不再被曲率圆分支提前拦截

  if (CONFIG.curveCircle) {

    // 不再删除历史曲率圆图层：不同 logo / 多次生成的曲率圆需要能同时显示

    LGMLOG_OLDLAYERS = 0;

    var curvatureLayer = lgmCreateCurvatureLayer();

    drawCurvatureCircles(curvatureLayer);

    lgmGroupGeneratedLayer(curvatureLayer, 'Curvature Circles');

    // 曲率圆模式下若勾选「显示锚点」，同样生成独立的 Points 图层

    if (CONFIG.showSquares) {

      var curvePointsLayer = createNewLayer('Points');

      if (curvePointsLayer) {

        addSquaresAtAnchorPoints(curvePointsLayer, existingLines, guidelinesLayer);

        lgmGroupGeneratedLayer(curvePointsLayer, 'Anchor Points');

      }

    }

    if (guidelinesLayer) lgmGroupGeneratedLayer(guidelinesLayer, 'Grid');

    return;

  }

  var pointsLayer = CONFIG.showSquares ? createNewLayer('Points') : null;

  if (CONFIG.showSquares && pointsLayer) {

    addSquaresAtAnchorPoints(pointsLayer, existingLines, guidelinesLayer);

    lgmGroupGeneratedLayer(pointsLayer, 'Anchor Points');

  }

  if (guidelinesLayer) lgmGroupGeneratedLayer(guidelinesLayer, 'Grid');

}

// Run the main function to generate guidelines, arcs, and squares

function runScript() {

  processSelectedItems();

}



runScript();



/////////////////////////////////////////////////////////////////

//

// Logo Grid Master

// Author: BusyTom

// GitHub: https://github.com/BusyTom

// Bilibili: https://space.bilibili.com/519177403

//

/////////////////////////////////////////////////////////////////

