'use strict';

if (typeof process !== 'undefined') {
  process.noAsar = true;
}

/**
 * Antigravity Dynamic Korean Localization ASAR Patcher (v3.1)
 *
 * Dynamically patches compatible Antigravity app.asar (including v2.36.0+)
 * with lightweight dom-ready injection, async binary Pretendard Variable font
 * loading, pure Korean/English menu & tray localization, and native sidebar widget.
 * Zero external npm dependencies - runs on Node.js or Electron (ELECTRON_RUN_AS_NODE=1).
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PATCH_MARKER = '__antigravity_korean_patch_v3__';

// ---------------------------------------------------------------------------
// Minimal Pure-JS ASAR Reader & Writer (preserves unpacked entries & structure)
// ---------------------------------------------------------------------------

function readAsar(asarPath) {
  const buf = fs.readFileSync(asarPath);
  if (buf.length < 16) {
    throw new Error('Invalid ASAR archive (too small): ' + asarPath);
  }
  const size1 = buf.readUInt32LE(0);
  const size2 = buf.readUInt32LE(4);
  const strLen = buf.readUInt32LE(12);
  if (size1 !== 4) {
    throw new Error('Unexpected ASAR pickle header size: ' + size1);
  }
  const headerJson = buf.slice(16, 16 + strLen).toString('utf8');
  const header = JSON.parse(headerJson);
  const baseOffset = 8 + size2;
  return { buf, header, baseOffset };
}

function getFileNode(header, relPath) {
  const parts = relPath.split('/').filter(Boolean);
  let node = header;
  for (const part of parts) {
    if (!node || !node.files || !node.files[part]) {
      return null;
    }
    node = node.files[part];
  }
  return node;
}

function readAsarFile(asar, relPath) {
  const node = getFileNode(asar.header, relPath);
  if (!node || node.files || node.unpacked) {
    return null;
  }
  const offset = parseInt(node.offset, 10);
  const size = parseInt(node.size, 10);
  return asar.buf.slice(asar.baseOffset + offset, asar.baseOffset + offset + size);
}

function setFileNode(header, relPath, fileEntry) {
  const parts = relPath.split('/').filter(Boolean);
  let node = header;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!node.files) node.files = {};
    if (!node.files[part]) node.files[part] = { files: {} };
    node = node.files[part];
  }
  if (!node.files) node.files = {};
  node.files[parts[parts.length - 1]] = fileEntry;
}

function writeAsar(asar, overrides, outputPath) {
  const newHeader = JSON.parse(JSON.stringify(asar.header));

  for (const relPath of Object.keys(overrides)) {
    const existing = getFileNode(newHeader, relPath);
    if (!existing) {
      setFileNode(newHeader, relPath, { size: 0, offset: '0' });
    }
  }

  const dataChunks = [];
  let currentOffset = 0;

  function traverse(node, prefix) {
    if (!node.files) return;
    const keys = Object.keys(node.files);
    for (const k of keys) {
      const child = node.files[k];
      const relPath = prefix ? `${prefix}/${k}` : k;
      if (child.files) {
        traverse(child, relPath);
      } else if (child.unpacked) {
        // Keep unpacked entry metadata intact
      } else if (child.link !== undefined) {
        // Keep symlink entry intact
      } else if (Object.prototype.hasOwnProperty.call(overrides, relPath)) {
        const contentBuf = Buffer.isBuffer(overrides[relPath])
          ? overrides[relPath]
          : Buffer.from(overrides[relPath], 'utf8');
        child.size = contentBuf.length;
        child.offset = String(currentOffset);
        delete child.integrity;
        dataChunks.push(contentBuf);
        currentOffset += contentBuf.length;
      } else {
        const origOffset = parseInt(child.offset, 10);
        const origSize = parseInt(child.size, 10);
        const contentBuf = asar.buf.slice(asar.baseOffset + origOffset, asar.baseOffset + origOffset + origSize);
        child.size = contentBuf.length;
        child.offset = String(currentOffset);
        dataChunks.push(contentBuf);
        currentOffset += contentBuf.length;
      }
    }
  }

  traverse(newHeader, '');

  const headerStr = JSON.stringify(newHeader);
  const headerStrBuf = Buffer.from(headerStr, 'utf8');
  const padLen = (4 - (headerStrBuf.length % 4)) % 4;
  const alignedStrLen = headerStrBuf.length + padLen;

  const size3 = 4 + alignedStrLen;
  const size2 = 4 + size3;
  const headerPrefix = Buffer.alloc(16);
  headerPrefix.writeUInt32LE(4, 0);
  headerPrefix.writeUInt32LE(size2, 4);
  headerPrefix.writeUInt32LE(size3, 8);
  headerPrefix.writeUInt32LE(headerStrBuf.length, 12);

  const padBuf = Buffer.alloc(padLen, 0);
  const tmpPath = outputPath + '.tmp';
  const fd = fs.openSync(tmpPath, 'w');
  try {
    fs.writeSync(fd, headerPrefix);
    fs.writeSync(fd, headerStrBuf);
    if (padLen > 0) fs.writeSync(fd, padBuf);
    for (const chunk of dataChunks) {
      if (chunk.length > 0) fs.writeSync(fd, chunk);
    }
  } finally {
    fs.closeSync(fd);
  }

  fs.renameSync(tmpPath, outputPath);
}

// ---------------------------------------------------------------------------
// Patch Transformations
// ---------------------------------------------------------------------------

function buildMenuLocalizationHelper() {
  return `
// ${PATCH_MARKER}
const __agI18nFs = require('fs');
const __agI18nPath = require('path');

function __agReadLangMode() {
    if (global.__agLangModeOverride === 'off' || global.__agLangModeOverride === 'korean') {
        return global.__agLangModeOverride;
    }
    const candidates = [
        __agI18nPath.join(process.resourcesPath || '', 'korean_dict.json'),
        __agI18nPath.join(__dirname, 'korean_dict.json'),
    ];
    for (const p of candidates) {
        try {
            if (__agI18nFs.existsSync(p)) {
                const parsed = JSON.parse(__agI18nFs.readFileSync(p, 'utf8'));
                if (parsed && parsed.mode) {
                    return parsed.mode === 'off' ? 'off' : 'korean';
                }
            }
        } catch (_e) {}
    }
    return 'korean';
}

const __agMenuMapKorean = {
    'File': '파일',
    'Edit': '편집',
    'View': '보기',
    'Window': '창',
    'Help': '도움말',
    'New Window': '새 창',
    'Connect to WSL': 'WSL에 연결',
    'Reopen Locally': '로컬에서 다시 열기',
    'Zoom In': '확대',
    'Zoom Out': '축소',
    'Reset Zoom': '원래 크기로',
    'Actual Size': '실제 크기',
    'Toggle Full Screen': '전체 화면 전환',
    'Toggle Developer Tools': '개발자 도구 전환',
    'Reload': '새로고침',
    'Force Reload': '강제 새로고침',
    'Minimize': '최소화',
    'Maximize': '최대화',
    'Zoom': '확대/축소',
    'Close': '닫기',
    'Close Window': '창 닫기',
    'Quit': '종료',
    'Exit': '종료',
    'Docs': '문서',
    'Undo': '실행 취소',
    'Redo': '다시 실행',
    'Cut': '잘라내기',
    'Copy': '복사',
    'Paste': '붙여넣기',
    'Paste and Match Style': '스타일 일치시켜 붙여넣기',
    'Delete': '삭제',
    'Select All': '모두 선택',
    'Learn More': '자세히 알아보기',
    'Check for Updates...': '업데이트 확인...',
    'Open Debug Console': '디버그 콘솔 열기',
    'Debug Console': '디버그 콘솔',
    'Language': '언어',
};

function __agNormalizeMenuLabel(label) {
    return typeof label === 'string' ? label.replace(/&/g, '').trim() : '';
}

function __agTranslateMenuRecursive(m, mode) {
    if (!m || !m.items) return;
    const isKo = mode !== 'off';
    m.items.forEach((item) => {
        if (item.label) {
            if (!item.__agOrigLabel) {
                item.__agOrigLabel = item.label;
            }
            const cleanOrig = __agNormalizeMenuLabel(item.__agOrigLabel);
            if (isKo && __agMenuMapKorean[cleanOrig]) {
                item.label = __agMenuMapKorean[cleanOrig];
            } else {
                item.label = item.__agOrigLabel;
            }
        }
        if (item.submenu) {
            __agTranslateMenuRecursive(item.submenu, mode);
        }
    });
}

function __agSwitchAllWindowsLangMode(mode) {
    const normalized = mode === 'off' ? 'off' : 'korean';
    global.__agLangModeOverride = normalized;
    if (typeof global.__agPersistLangMode === 'function') {
        try { global.__agPersistLangMode(normalized); } catch (_e) {}
    }
    if (typeof global.__agRefreshAppMenu === 'function') {
        try { global.__agRefreshAppMenu(normalized); } catch (_e) {}
    }
    const js = "window.__antigravity_set_lang_mode && window.__antigravity_set_lang_mode('" + normalized + "')";
    const seen = new Set();
    const runOnWc = (wc) => {
        if (!wc || wc.isDestroyed?.() || seen.has(wc)) return;
        seen.add(wc);
        try {
            wc.executeJavaScript(js).catch(() => undefined);
        } catch (_e) {}
    };
    try {
        if (typeof utils_1.getHubWindows === 'function' && typeof utils_1.getHubWebContents === 'function') {
            for (const w of utils_1.getHubWindows()) {
                runOnWc(utils_1.getHubWebContents(w));
            }
        }
    } catch (_e) {}
    try {
        for (const w of electron_1.BrowserWindow.getAllWindows()) {
            runOnWc(w.webContents);
        }
    } catch (_e) {}
}

function __agApplyKoreanMenu(menu) {
    if (!menu || !menu.items) return;
    const mode = __agReadLangMode();
    const langMenuId = 'antigravity-korean-lang-menu';
    if (!menu.items.some((i) => i.id === langMenuId)) {
        const langMenuItem = new electron_1.MenuItem({
            id: langMenuId,
            label: 'Language',
            submenu: [
                new electron_1.MenuItem({
                    label: '한국어',
                    click: () => __agSwitchAllWindowsLangMode('korean'),
                }),
                new electron_1.MenuItem({
                    label: 'English',
                    click: () => __agSwitchAllWindowsLangMode('off'),
                }),
            ],
        });
        langMenuItem.__agOrigLabel = 'Language';
        const helpIndex = menu.items.findIndex((i) => {
            const c = __agNormalizeMenuLabel(i.__agOrigLabel || i.label);
            return c === 'Help' || c === '도움말';
        });
        if (helpIndex >= 0) {
            menu.insert(helpIndex, langMenuItem);
        } else {
            menu.append(langMenuItem);
        }
    }
    __agTranslateMenuRecursive(menu, mode);
}

global.__agRefreshAppMenu = function (mode) {
    try {
        const menu = electron_1.Menu.getApplicationMenu();
        if (!menu) return;
        __agTranslateMenuRecursive(menu, mode === 'off' ? 'off' : 'korean');
        electron_1.Menu.setApplicationMenu(menu);
    } catch (_e) {}
};

// Patch Menu.buildFromTemplate so native context menus (e.g. Mark All as Read, Fork, Pin, etc.) are also localized
(function __agInstallContextMenuHook() {
    if (!electron_1.Menu || typeof electron_1.Menu.buildFromTemplate !== 'function') return;
    if (electron_1.Menu.buildFromTemplate.__agHooked) return;

    let __agDictCache = null;
    let __agDictLowerCache = null;
    let __agDictMtime = 0;

    function __agLoadDictExact() {
        const candidates = [
            __agI18nPath.join(process.resourcesPath || '', 'korean_dict.json'),
            __agI18nPath.join(__dirname, 'korean_dict.json'),
        ];
        for (const p of candidates) {
            try {
                if (__agI18nFs.existsSync(p)) {
                    const st = __agI18nFs.statSync(p);
                    if (__agDictCache && __agDictMtime === st.mtimeMs) {
                        return { exact: __agDictCache, lower: __agDictLowerCache };
                    }
                    const parsed = JSON.parse(__agI18nFs.readFileSync(p, 'utf8'));
                    const exact = (parsed && parsed.exact) || {};
                    const lower = Object.create(null);
                    for (const k in exact) {
                        if (Object.prototype.hasOwnProperty.call(exact, k) && typeof exact[k] === 'string') {
                            lower[k.toLowerCase()] = exact[k];
                        }
                    }
                    __agDictCache = exact;
                    __agDictLowerCache = lower;
                    __agDictMtime = st.mtimeMs;
                    return { exact, lower };
                }
            } catch (_e) {}
        }
        return { exact: {}, lower: {} };
    }

    function __agTranslateTemplateText(raw) {
        if (typeof raw !== 'string' || !raw) return raw;
        const clean = raw.replace(/&&/g, '&').replace(/&([^&])/g, '$1').trim();
        if (!clean) return raw;
        if (__agMenuMapKorean[clean]) return __agMenuMapKorean[clean];
        const dict = __agLoadDictExact();
        if (Object.prototype.hasOwnProperty.call(dict.exact, clean)) return dict.exact[clean];
        const lk = clean.toLowerCase();
        if (Object.prototype.hasOwnProperty.call(dict.lower, lk)) return dict.lower[lk];
        return raw;
    }

    function __agTranslateTemplateItems(items) {
        if (!Array.isArray(items)) return items;
        return items.map((item) => {
            if (!item || typeof item !== 'object') return item;
            const copy = Object.assign({}, item);
            if (typeof copy.label === 'string') {
                copy.label = __agTranslateTemplateText(copy.label);
            }
            if (typeof copy.sublabel === 'string') {
                copy.sublabel = __agTranslateTemplateText(copy.sublabel);
            }
            if (typeof copy.toolTip === 'string') {
                copy.toolTip = __agTranslateTemplateText(copy.toolTip);
            }
            if (Array.isArray(copy.submenu)) {
                copy.submenu = __agTranslateTemplateItems(copy.submenu);
            }
            return copy;
        });
    }

    const __origBuildFromTemplate = electron_1.Menu.buildFromTemplate.bind(electron_1.Menu);
    const __wrappedBuildFromTemplate = function (template) {
        try {
            if (__agReadLangMode() !== 'off' && Array.isArray(template)) {
                return __origBuildFromTemplate(__agTranslateTemplateItems(template));
            }
        } catch (_e) {}
        return __origBuildFromTemplate(template);
    };
    __wrappedBuildFromTemplate.__agHooked = true;
    electron_1.Menu.buildFromTemplate = __wrappedBuildFromTemplate;
})();
`;
}

function patchMenuJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  let patched = code;

  const addItemPattern = /function addItemToSubmenu\(appMenu, submenuLabel, position, item\)\s*\{[\s\S]*?const submenuItem = appMenu\.items\.find\(\(item\) => item\.label === submenuLabel\);/;
  if (addItemPattern.test(patched)) {
    patched = patched.replace(
      addItemPattern,
      `function addItemToSubmenu(appMenu, submenuLabel, position, item) {
    const submenuItem = appMenu.items.find((it) => {
        const clean = __agNormalizeMenuLabel(it.__agOrigLabel || it.label);
        return clean === submenuLabel || clean === __agMenuMapKorean[submenuLabel];
    });`
    );
  }

  const setMenuRegex = /electron_1\.Menu\.setApplicationMenu\(menu\);/g;
  if (!setMenuRegex.test(patched)) {
    throw new Error('Could not find Menu.setApplicationMenu(menu) in dist/menu.js');
  }
  patched = patched.replace(
    setMenuRegex,
    '__agApplyKoreanMenu(menu);\n    electron_1.Menu.setApplicationMenu(menu);'
  );

  patched = patched + '\n' + buildMenuLocalizationHelper();
  return patched;
}

function buildNotificationHelper() {
  return `
    if (!global.__agTranslateNotificationOptions) {
        const __agNotifExact = {
            'An agent needs your confirmation': '에이전트가 확인을 요청하고 있습니다',
            'An agent needs your permission': '에이전트가 권한 승인을 요청하고 있습니다',
            'Agent finished': '에이전트 작업 완료',
            'Agent needs your input': '에이전트가 입력을 기다리고 있습니다',
            'Agent needs your attention': '에이전트가 확인을 요청하고 있습니다',
            'Agent needs your approval': '에이전트가 승인을 요청하고 있습니다',
            'Agent needs confirmation': '에이전트가 확인을 요청하고 있습니다',
            'Agent needs permission': '에이전트가 권한 승인을 요청하고 있습니다',
            'Agent needs input': '에이전트가 입력을 기다리고 있습니다',
            'Agent needs attention': '에이전트가 확인을 요청하고 있습니다',
            'Agent needs approval': '에이전트가 승인을 요청하고 있습니다',
            'Action needed': '사용자 확인 필요',
            'Action required': '사용자 확인 필요',
            'Input needed': '입력 필요',
            'Input required': '입력 필요',
            'Approval needed': '승인 필요',
            'Approval required': '승인 필요',
            'Permission required': '권한 승인 필요',
            'Waiting for your input': '사용자 입력 대기 중',
            'Waiting for your approval': '사용자 승인 대기 중',
            'Waiting for input': '입력 대기 중',
            'Waiting for approval': '승인 대기 중',
            'Agent stopped': '에이전트 중지됨',
            'Agent failed': '에이전트 오류 발생',
            'Agent encountered an error': '에이전트 오류 발생',
            'Agent terminated due to error': '오류로 인해 에이전트가 종료되었습니다',
            'Task completed': '작업 완료',
            'Task finished': '작업 완료',
            'Update Ready': '업데이트 준비 완료',
            'Update Available': '업데이트 가능',
        };
        const __agNotifPrefixes = [
            ['Agent finished: ', '에이전트 작업 완료: '],
            ['Agent needs your input: ', '에이전트 입력 대기: '],
            ['Agent needs your attention: ', '에이전트 확인 필요: '],
            ['Agent needs your approval: ', '에이전트 승인 필요: '],
            ['Agent needs your confirmation: ', '에이전트 확인 필요: '],
            ['Agent needs your permission: ', '에이전트 권한 필요: '],
            ['Agent needs input: ', '에이전트 입력 대기: '],
            ['Agent needs attention: ', '에이전트 확인 필요: '],
            ['Agent needs approval: ', '에이전트 승인 필요: '],
            ['Agent needs confirmation: ', '에이전트 확인 필요: '],
            ['Agent needs permission: ', '에이전트 권한 필요: '],
            ['Action needed: ', '확인 필요: '],
            ['Action required: ', '확인 필요: '],
            ['Approval needed: ', '승인 필요: '],
            ['Approval required: ', '승인 필요: '],
            ['Input needed: ', '입력 필요: '],
            ['Input required: ', '입력 필요: '],
            ['Permission required: ', '권한 필요: '],
            ['Waiting for your input: ', '입력 대기 중: '],
            ['Waiting for your approval: ', '승인 대기 중: '],
            ['Waiting for input: ', '입력 대기 중: '],
            ['Waiting for approval: ', '승인 대기 중: '],
            ['Agent stopped: ', '에이전트 중지됨: '],
            ['Agent failed: ', '에이전트 오류: '],
            ['Agent error: ', '에이전트 오류: '],
            ['Task completed: ', '작업 완료: '],
            ['Task finished: ', '작업 완료: '],
        ];
        const __agTranslateNotificationText = (text, exactMap) => {
            if (typeof text !== 'string' || !text) return text;
            const trimmed = text.trim();
            if (Object.prototype.hasOwnProperty.call(__agNotifExact, trimmed)) {
                return __agNotifExact[trimmed];
            }
            if (exactMap && Object.prototype.hasOwnProperty.call(exactMap, trimmed)) {
                return exactMap[trimmed];
            }
            for (const [enPrefix, koPrefix] of __agNotifPrefixes) {
                if (text.startsWith(enPrefix)) {
                    const rest = text.slice(enPrefix.length);
                    const translatedRest = (exactMap && Object.prototype.hasOwnProperty.call(exactMap, rest))
                        ? exactMap[rest]
                        : rest;
                    return koPrefix + translatedRest;
                }
            }
            return text;
        };
        global.__agTranslateNotificationOptions = function (opts) {
            if (!opts || typeof opts !== 'object') return opts;
            try {
                const payload = __agLoadScriptAndDict();
                const mode = global.__agLangModeOverride || (payload && payload.mode) || 'korean';
                if (mode === 'off') return opts;
                const exactMap = payload && payload.dict && payload.dict.exact ? payload.dict.exact : null;
                const copy = Object.assign({}, opts);
                if (typeof copy.title === 'string') {
                    copy.title = __agTranslateNotificationText(copy.title, exactMap);
                }
                if (typeof copy.body === 'string') {
                    copy.body = __agTranslateNotificationText(copy.body, exactMap);
                }
                return copy;
            } catch (_e) {
                return opts;
            }
        };
    }`;
}

function patchUtilsJs(code) {
  if (code.includes(PATCH_MARKER)) {
    if (!code.includes('__agTranslateNotificationOptions')) {
      const injectAnchor = 'const __agInjectKoreanUi = (targetContents) => {';
      if (code.includes(injectAnchor)) {
        return code.replace(injectAnchor, buildNotificationHelper().trimStart() + '\n\n    ' + injectAnchor);
      }
    }
    return code;
  }

  const injectionSnippet = `
    // ${PATCH_MARKER}
    let __agCachedScript = null;
    let __agCachedFontBuf = null;

    function __agLoadScriptAndDict() {
        let mode = (global.__agLangModeOverride === 'off' || global.__agLangModeOverride === 'korean')
            ? global.__agLangModeOverride
            : null;
        let dict = null;
        const dictCandidates = [
            path_1.default.join(process.resourcesPath || '', 'korean_dict.json'),
            path_1.default.join(__dirname, 'korean_dict.json'),
        ];
        for (const dp of dictCandidates) {
            try {
                if (fs.existsSync(dp)) {
                    const parsed = JSON.parse(fs.readFileSync(dp, 'utf-8'));
                    if (parsed) {
                        dict = parsed;
                        if (!mode && parsed.mode) {
                            mode = parsed.mode === 'off' ? 'off' : 'korean';
                        }
                        break;
                    }
                }
            } catch (_e) {}
        }
        if (!mode) mode = 'korean';

        if (__agCachedScript === null) {
            __agCachedScript = '';
            const scriptCandidates = [
                path_1.default.join(process.resourcesPath || '', 'standalone_injector.js'),
                path_1.default.join(__dirname, 'standalone_injector.js'),
            ];
            for (const sp of scriptCandidates) {
                try {
                    if (fs.existsSync(sp)) {
                        __agCachedScript = fs.readFileSync(sp, 'utf-8');
                        break;
                    }
                } catch (_e) {}
            }
        }

        return { mode, dict, script: __agCachedScript };
    }

    function __agLoadFontBuffer() {
        if (__agCachedFontBuf !== null) return __agCachedFontBuf;
        const fontCandidates = [
            path_1.default.join(process.resourcesPath || '', 'fonts', 'PretendardVariable.woff2'),
            path_1.default.join(__dirname, 'fonts', 'PretendardVariable.woff2'),
        ];
        for (const fp of fontCandidates) {
            try {
                if (fs.existsSync(fp)) {
                    __agCachedFontBuf = fs.readFileSync(fp);
                    return __agCachedFontBuf;
                }
            } catch (_e) {}
        }
        __agCachedFontBuf = Buffer.alloc(0);
        return __agCachedFontBuf;
    }

    global.__agPersistLangMode = function (nextMode) {
        const normalized = nextMode === 'off' ? 'off' : 'korean';
        global.__agLangModeOverride = normalized;
        try {
            const extDict = path_1.default.join(process.resourcesPath || '', 'korean_dict.json');
            if (fs.existsSync(extDict)) {
                const parsed = JSON.parse(fs.readFileSync(extDict, 'utf-8'));
                parsed.mode = normalized;
                fs.writeFileSync(extDict, JSON.stringify(parsed, null, 2), 'utf-8');
            }
        } catch (_e) {}
    };

    function __agGetQuotaCachePath() {
        try {
            if (electron_1.app && typeof electron_1.app.getPath === 'function') {
                return path_1.default.join(electron_1.app.getPath('userData'), 'ag_i18n_quota_cache.json');
            }
        } catch (_e) {}
        return path_1.default.join(process.resourcesPath || __dirname, 'ag_i18n_quota_cache.json');
    }

    function __agReadQuotaCache() {
        try {
            const p = __agGetQuotaCachePath();
            if (fs.existsSync(p)) {
                return JSON.parse(fs.readFileSync(p, 'utf-8'));
            }
        } catch (_e) {}
        return null;
    }

    function __agWriteQuotaCache(data) {
        try {
            if (!data || typeof data !== 'object') return false;
            const p = __agGetQuotaCachePath();
            fs.writeFileSync(p, JSON.stringify(data), 'utf-8');
            return true;
        } catch (_e) {
            return false;
        }
    }

    if (!global.__agI18nIpcRegistered && electron_1.ipcMain) {
        global.__agI18nIpcRegistered = true;
        electron_1.ipcMain.handle('__ag_i18n:get-font', () => {
            try {
                const buf = __agLoadFontBuffer();
                return buf && buf.length > 0 ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : null;
            } catch (_e) {
                return null;
            }
        });
        electron_1.ipcMain.handle('__ag_i18n:set-lang-mode', (_event, nextMode) => {
            const normalized = nextMode === 'off' ? 'off' : 'korean';
            global.__agPersistLangMode(normalized);
            if (typeof global.__agRefreshAppMenu === 'function') {
                global.__agRefreshAppMenu(normalized);
            }
            return normalized;
        });
        electron_1.ipcMain.handle('__ag_i18n:get-quota-cache', () => __agReadQuotaCache());
        electron_1.ipcMain.handle('__ag_i18n:save-quota-cache', (_event, data) => __agWriteQuotaCache(data));
    }

    if (!global.__agI18nDialogPatched && electron_1.dialog) {
        global.__agI18nDialogPatched = true;
        const __agDialogExact = {
            'Check for Updates': '업데이트 확인',
            'No updates available': '사용 가능한 업데이트가 없습니다.',
            'Update Available': '업데이트 가능',
            'Update Ready': '업데이트 준비 완료',
            'OK': '확인',
            'Cancel': '취소',
            'Close': '닫기',
            'Cannot open folder': '폴더를 열 수 없습니다',
            'Folder is on the Windows filesystem': '폴더가 Windows 파일 시스템에 있습니다',
            'Connect a device': '기기 연결',
            'Stop SSH server': 'SSH 서버 중지',
            'Stop Server': '서버 중지',
            'Choose another SSH config file': '다른 SSH 설정 파일 선택',
            'Choose Another File…': '다른 파일 선택…',
            'Choose Another File...': '다른 파일 선택...',
        };
        const __agTranslateDialogText = (text, exactMap) => {
            if (typeof text !== 'string' || !text) return text;
            if (Object.prototype.hasOwnProperty.call(__agDialogExact, text)) return __agDialogExact[text];
            if (exactMap && Object.prototype.hasOwnProperty.call(exactMap, text)) return exactMap[text];
            return text;
        };
        const __agTranslateDialogOptions = (opts) => {
            if (!opts || typeof opts !== 'object') return opts;
            try {
                const payload = __agLoadScriptAndDict();
                const mode = global.__agLangModeOverride || (payload && payload.mode) || 'korean';
                if (mode === 'off') return opts;
                const exactMap = payload && payload.dict && payload.dict.exact ? payload.dict.exact : null;
                const copy = Object.assign({}, opts);
                if (typeof copy.title === 'string') copy.title = __agTranslateDialogText(copy.title, exactMap);
                if (typeof copy.message === 'string') copy.message = __agTranslateDialogText(copy.message, exactMap);
                if (typeof copy.detail === 'string') copy.detail = __agTranslateDialogText(copy.detail, exactMap);
                if (Array.isArray(copy.buttons)) {
                    copy.buttons = copy.buttons.map((b) => __agTranslateDialogText(b, exactMap));
                }
                return copy;
            } catch (_e) {
                return opts;
            }
        };
        try {
            if (typeof electron_1.dialog.showMessageBox === 'function') {
                const __origShowMessageBox = electron_1.dialog.showMessageBox.bind(electron_1.dialog);
                electron_1.dialog.showMessageBox = function (...args) {
                    if (args.length >= 2 && args[1] && typeof args[1] === 'object') {
                        args[1] = __agTranslateDialogOptions(args[1]);
                    } else if (args.length >= 1 && args[0] && typeof args[0] === 'object' && !args[0].webContents) {
                        args[0] = __agTranslateDialogOptions(args[0]);
                    }
                    return __origShowMessageBox(...args);
                };
            }
            if (typeof electron_1.dialog.showMessageBoxSync === 'function') {
                const __origShowMessageBoxSync = electron_1.dialog.showMessageBoxSync.bind(electron_1.dialog);
                electron_1.dialog.showMessageBoxSync = function (...args) {
                    if (args.length >= 2 && args[1] && typeof args[1] === 'object') {
                        args[1] = __agTranslateDialogOptions(args[1]);
                    } else if (args.length >= 1 && args[0] && typeof args[0] === 'object' && !args[0].webContents) {
                        args[0] = __agTranslateDialogOptions(args[0]);
                    }
                    return __origShowMessageBoxSync(...args);
                };
            }
            if (typeof electron_1.dialog.showErrorBox === 'function') {
                const __origShowErrorBox = electron_1.dialog.showErrorBox.bind(electron_1.dialog);
                electron_1.dialog.showErrorBox = function (title, content) {
                    try {
                        const payload = __agLoadScriptAndDict();
                        const mode = global.__agLangModeOverride || (payload && payload.mode) || 'korean';
                        if (mode !== 'off') {
                            const exactMap = payload && payload.dict && payload.dict.exact ? payload.dict.exact : null;
                            title = __agTranslateDialogText(title, exactMap);
                            content = __agTranslateDialogText(content, exactMap);
                        }
                    } catch (_e) {}
                    return __origShowErrorBox(title, content);
                };
            }
        } catch (_e) {}
    }
${buildNotificationHelper()}

    const __agInjectKoreanUi = (targetContents) => {
        if (!targetContents || targetContents.isDestroyed?.()) return;
        try {
            const url = typeof targetContents.getURL === 'function' ? targetContents.getURL() : '';
            if (url && !url.startsWith('http://') && !url.startsWith('https://')) return;
            const payload = __agLoadScriptAndDict();
            if (!payload || !payload.script) return;
            const cfg = {
                mode: payload.mode,
                dict: payload.dict,
                quotaCache: __agReadQuotaCache(),
            };
            const fullCode = 'window.__ag_i18n_config = ' + JSON.stringify(cfg) + ';\\n' + payload.script;
            targetContents.executeJavaScript(fullCode).catch((err) => {
                console.error('[Antigravity-i18n] Error executing translation script:', err);
            });
        } catch (err) {
            console.error('[Antigravity-i18n] Hook error:', err);
        }
    };
`;

  let patched = code;

  // Prefer the exact createWindow Hub WebContents initialization anchor (v44.9+ has an earlier hubContents in bootstrap)
  const createWinAnchorRegex = /const hubContents = getHubWebContents\(win\);\s*\r?\n\s*if \(!hubContents\) \{\s*\r?\n\s*throw new Error\('Failed to initialize Hub WebContents'\);\s*\r?\n\s*\}/;
  if (createWinAnchorRegex.test(patched)) {
    patched = patched.replace(createWinAnchorRegex, (matched) => `${matched}
    if (!hubContents.__agI18nHooked) {
        hubContents.__agI18nHooked = true;
        const __agOnReady = () => __agInjectKoreanUi(hubContents);
        hubContents.on('dom-ready', __agOnReady);
        hubContents.on('did-finish-load', __agOnReady);
        win.on('closed', () => {
            hubContents.off?.('dom-ready', __agOnReady);
            hubContents.off?.('did-finish-load', __agOnReady);
        });
    }`);
    patched = patched + '\n' + injectionSnippet;
    return patched;
  }

  // Fallback for v2.36.0+ style (`const hubContents = getHubWebContents(win);`)
  const hubContentsAnchor = 'const hubContents = getHubWebContents(win);';
  if (patched.includes(hubContentsAnchor)) {
    const hookBlock = `${hubContentsAnchor}
    if (hubContents && !hubContents.__agI18nHooked) {
        hubContents.__agI18nHooked = true;
        const __agOnReady = () => __agInjectKoreanUi(hubContents);
        hubContents.on('dom-ready', __agOnReady);
        hubContents.on('did-finish-load', __agOnReady);
        win.on('closed', () => {
            hubContents.off?.('dom-ready', __agOnReady);
            hubContents.off?.('did-finish-load', __agOnReady);
        });
    }`;
    patched = patched.replace(hubContentsAnchor, hookBlock);
    patched = patched + '\n' + injectionSnippet;
    return patched;
  }

  // Fallback for older v2.13.x style (`void win.loadURL(url);`)
  const loadUrlAnchor = 'void win.loadURL(url);';
  if (patched.includes(loadUrlAnchor)) {
    const hookBlock = `win.webContents.on('dom-ready', () => __agInjectKoreanUi(win.webContents));\n    win.webContents.on('did-finish-load', () => __agInjectKoreanUi(win.webContents));\n    ${loadUrlAnchor}`;
    patched = patched.replace(loadUrlAnchor, hookBlock);
    patched = patched + '\n' + injectionSnippet;
    return patched;
  }

  throw new Error('Could not find window creation anchor in dist/utils.js');
}

function patchPreloadJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  // Pure async bridge ONLY (no sendSync, no webFrame.executeJavaScript blocking)
  const preloadSnippet = `
// ${PATCH_MARKER}
try {
    if (electron_1.contextBridge) {
        electron_1.contextBridge.exposeInMainWorld('__agI18nBridge', {
            setLangMode: (mode) => electron_1.ipcRenderer.invoke('__ag_i18n:set-lang-mode', mode),
            getFontBytes: () => electron_1.ipcRenderer.invoke('__ag_i18n:get-font'),
            getQuotaCache: () => electron_1.ipcRenderer.invoke('__ag_i18n:get-quota-cache'),
            saveQuotaCache: (data) => electron_1.ipcRenderer.invoke('__ag_i18n:save-quota-cache', data),
        });
    }
} catch (_e) {}
`;

  return code + '\n' + preloadSnippet;
}

function patchTrayJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  const trayHelper = `
// ${PATCH_MARKER}
const __agTrayFs = require('fs');
function __agReadTrayLangMode() {
    if (global.__agLangModeOverride === 'off' || global.__agLangModeOverride === 'korean') {
        return global.__agLangModeOverride;
    }
    const candidates = [
        path.join(process.resourcesPath || '', 'korean_dict.json'),
        path.join(__dirname, 'korean_dict.json'),
    ];
    for (const p of candidates) {
        try {
            if (__agTrayFs.existsSync(p)) {
                const parsed = JSON.parse(__agTrayFs.readFileSync(p, 'utf8'));
                if (parsed && parsed.mode) return parsed.mode === 'off' ? 'off' : 'korean';
            }
        } catch (_e) {}
    }
    return 'korean';
}
function __agTranslateTrayLabel(label) {
    if (typeof label !== 'string') return label;
    if (__agReadTrayLangMode() === 'off') return label;
    if (label === 'No agents running') return '실행 중인 에이전트 없음';
    const runningMatch = label.match(/^(\\d+) agents? running$/);
    if (runningMatch) {
        return '에이전트 ' + runningMatch[1] + '개 실행 중';
    }
    if (label.startsWith('Open ')) {
        return label.slice(5) + ' 열기';
    }
    if (label === 'Quit') return '종료';
    if (label === 'Connect to WSL') return 'WSL에 연결';
    if (label === 'Reopen Locally') return '로컬에서 다시 열기';
    return label;
}
function __agTranslateTrayTemplate(items) {
    if (!Array.isArray(items)) return items;
    return items.map((item) => {
        if (!item || typeof item !== 'object') return item;
        const copy = Object.assign({}, item);
        if (copy.label) copy.label = __agTranslateTrayLabel(copy.label);
        if (Array.isArray(copy.submenu)) copy.submenu = __agTranslateTrayTemplate(copy.submenu);
        return copy;
    });
}
`;

  let patched = code;
  patched = patched.replace(
    'contextMenu = electron_1.Menu.buildFromTemplate(actions);',
    'contextMenu = electron_1.Menu.buildFromTemplate(__agTranslateTrayTemplate(actions));'
  );
  patched = patched.replace(
    'new electron_1.MenuItem(options)',
    'new electron_1.MenuItem(options && options.label ? Object.assign({}, options, { label: __agTranslateTrayLabel(options.label) }) : options)'
  );
  patched = patched.replace(
    /countItem\.label\s*=\s*\(count > 0 \? `\$\{count\}` : 'No'\) \+\s*' agent' \+\s*\(count === 1 \? '' : 's'\) \+\s*' running';/,
    "countItem.label = __agTranslateTrayLabel((count > 0 ? `${count}` : 'No') + ' agent' + (count === 1 ? '' : 's') + ' running');"
  );

  if (patched === code) {
    return code;
  }

  return patched + '\n' + trayHelper;
}

function patchUpdaterJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  const updaterHelper = `
// ${PATCH_MARKER}
const __agUpdaterFs = require('fs');
const __agUpdaterPath = require('path');
function __agIsUpdaterKorean() {
    if (global.__agLangModeOverride === 'off') return false;
    if (global.__agLangModeOverride === 'korean') return true;
    const candidates = [
        __agUpdaterPath.join(process.resourcesPath || '', 'korean_dict.json'),
        __agUpdaterPath.join(__dirname, 'korean_dict.json'),
    ];
    for (const p of candidates) {
        try {
            if (__agUpdaterFs.existsSync(p)) {
                const parsed = JSON.parse(__agUpdaterFs.readFileSync(p, 'utf8'));
                if (parsed && parsed.mode) return parsed.mode !== 'off';
            }
        } catch (_e) {}
    }
    return true;
}
`;

  let patched = code;
  patched = patched.replace(
    /title:\s*'Check for Updates',\s*\r?\n\s*message:\s*'No updates available',\s*\r?\n\s*buttons:\s*\['OK'\],/,
    "title: __agIsUpdaterKorean() ? '업데이트 확인' : 'Check for Updates',\n                message: __agIsUpdaterKorean() ? '사용 가능한 업데이트가 없습니다.' : 'No updates available',\n                buttons: [__agIsUpdaterKorean() ? '확인' : 'OK'],"
  );

  if (patched === code) {
    return code;
  }

  return patched + '\n' + updaterHelper;
}

function patchIpcHandlersJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  const notifRegex = /new electron_1\.Notification\(\{([\s\S]*?)\}\);/;
  if (!notifRegex.test(code)) {
    return code;
  }

  const patched = code.replace(
    notifRegex,
    `/* ${PATCH_MARKER} */ new electron_1.Notification(typeof global.__agTranslateNotificationOptions === 'function' ? global.__agTranslateNotificationOptions({$1}) : {$1});`
  );
  return patched;
}

function patchComputerTrayJs(code) {
  if (code.includes(PATCH_MARKER)) {
    return code;
  }

  const notifRegex = /new electron_1\.Notification\(\{([\s\S]*?)\}\);/;
  if (!notifRegex.test(code)) {
    return code;
  }

  const patched = code.replace(
    notifRegex,
    `/* ${PATCH_MARKER} */ new electron_1.Notification(typeof global.__agTranslateNotificationOptions === 'function' ? global.__agTranslateNotificationOptions({$1}) : {$1});`
  );
  return patched;
}

function validateJsSyntax(filename, code) {
  try {
    new vm.Script(code, { filename });
  } catch (err) {
    throw new Error(`Syntax validation failed for ${filename}: ${err.message}`);
  }
}

// ---------------------------------------------------------------------------
// CLI Entry Point
// ---------------------------------------------------------------------------

function main() {
  const args = process.argv.slice(2);
  let inputAsar = null;
  let outputAsar = null;
  let injectorPath = null;
  let dictPath = null;
  let fontPath = null;
  let checkOnly = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--input' && args[i + 1]) inputAsar = args[++i];
    else if (args[i] === '--output' && args[i + 1]) outputAsar = args[++i];
    else if (args[i] === '--injector' && args[i + 1]) injectorPath = args[++i];
    else if (args[i] === '--dict' && args[i + 1]) dictPath = args[++i];
    else if (args[i] === '--font' && args[i + 1]) fontPath = args[++i];
    else if (args[i] === '--check-patched') checkOnly = true;
  }

  if (!inputAsar) {
    console.error('Usage: node patch_asar.js --input <app.asar> [--output <out.asar>] [--injector <standalone_injector.js>] [--dict <korean_dict.json>] [--font <PretendardVariable.woff2>] [--check-patched]');
    process.exit(1);
  }

  const asar = readAsar(inputAsar);

  if (checkOnly) {
    const menuBuf = readAsarFile(asar, 'dist/menu.js');
    const menuStr = menuBuf ? menuBuf.toString('utf8') : '';
    const isPatched = menuStr.includes(PATCH_MARKER) || menuStr.includes('__antigravity_korean_patch_v2__');
    const patchVersion = menuStr.includes(PATCH_MARKER) ? 'v3' : (isPatched ? 'v2' : 'none');
    const pkgBuf = readAsarFile(asar, 'package.json');
    let version = 'unknown';
    if (pkgBuf) {
      try { version = JSON.parse(pkgBuf.toString('utf8')).version || 'unknown'; } catch (_e) {}
    }
    console.log(JSON.stringify({ version, patched: isPatched, patchVersion }));
    process.exit(0);
  }

  if (!outputAsar) outputAsar = inputAsar;

  const pkgBuf = readAsarFile(asar, 'package.json');
  const pkgVersion = pkgBuf ? (JSON.parse(pkgBuf.toString('utf8')).version || 'unknown') : 'unknown';
  console.log(`[patch_asar] Detected Antigravity app.asar version: ${pkgVersion}`);

  const menuBuf = readAsarFile(asar, 'dist/menu.js');
  const utilsBuf = readAsarFile(asar, 'dist/utils.js');
  const preloadBuf = readAsarFile(asar, 'dist/preload.js');
  const trayBuf = readAsarFile(asar, 'dist/tray.js');
  const updaterBuf = readAsarFile(asar, 'dist/updater.js');
  const ipcHandlersBuf = readAsarFile(asar, 'dist/ipcHandlers.js');
  const computerTrayBuf = readAsarFile(asar, 'dist/computer/computerTray.js');

  if (!menuBuf || !utilsBuf) {
    throw new Error('Required files (dist/menu.js or dist/utils.js) not found inside app.asar');
  }

  const patchedMenu = patchMenuJs(menuBuf.toString('utf8'));
  const patchedUtils = patchUtilsJs(utilsBuf.toString('utf8'));
  const patchedPreload = preloadBuf ? patchPreloadJs(preloadBuf.toString('utf8')) : null;
  const patchedTray = trayBuf ? patchTrayJs(trayBuf.toString('utf8')) : null;
  const patchedUpdater = updaterBuf ? patchUpdaterJs(updaterBuf.toString('utf8')) : null;
  const patchedIpcHandlers = ipcHandlersBuf ? patchIpcHandlersJs(ipcHandlersBuf.toString('utf8')) : null;
  const patchedComputerTray = computerTrayBuf ? patchComputerTrayJs(computerTrayBuf.toString('utf8')) : null;

  validateJsSyntax('dist/menu.js', patchedMenu);
  validateJsSyntax('dist/utils.js', patchedUtils);
  if (patchedPreload) validateJsSyntax('dist/preload.js', patchedPreload);
  if (patchedTray) validateJsSyntax('dist/tray.js', patchedTray);
  if (patchedUpdater) validateJsSyntax('dist/updater.js', patchedUpdater);
  if (patchedIpcHandlers) validateJsSyntax('dist/ipcHandlers.js', patchedIpcHandlers);
  if (patchedComputerTray) validateJsSyntax('dist/computer/computerTray.js', patchedComputerTray);

  const overrides = {
    'dist/menu.js': Buffer.from(patchedMenu, 'utf8'),
    'dist/utils.js': Buffer.from(patchedUtils, 'utf8'),
  };
  if (patchedPreload) {
    overrides['dist/preload.js'] = Buffer.from(patchedPreload, 'utf8');
  }
  if (patchedTray) {
    overrides['dist/tray.js'] = Buffer.from(patchedTray, 'utf8');
  }
  if (patchedUpdater) {
    overrides['dist/updater.js'] = Buffer.from(patchedUpdater, 'utf8');
  }
  if (patchedIpcHandlers) {
    overrides['dist/ipcHandlers.js'] = Buffer.from(patchedIpcHandlers, 'utf8');
  }
  if (patchedComputerTray) {
    overrides['dist/computer/computerTray.js'] = Buffer.from(patchedComputerTray, 'utf8');
  }
  if (injectorPath && fs.existsSync(injectorPath)) {
    overrides['dist/standalone_injector.js'] = fs.readFileSync(injectorPath);
  }
  if (dictPath && fs.existsSync(dictPath)) {
    overrides['dist/korean_dict.json'] = fs.readFileSync(dictPath);
  }
  if (fontPath && fs.existsSync(fontPath)) {
    overrides['dist/fonts/PretendardVariable.woff2'] = fs.readFileSync(fontPath);
  }

  writeAsar(asar, overrides, outputAsar);
  console.log(`[patch_asar] Successfully patched app.asar (v${pkgVersion}) -> ${outputAsar}`);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error('[patch_asar] ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

module.exports = { readAsar, readAsarFile, writeAsar, patchMenuJs, patchUtilsJs, patchPreloadJs, patchTrayJs, patchUpdaterJs, patchIpcHandlersJs, patchComputerTrayJs };
