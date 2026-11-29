(function () {
  'use strict';

  if (window.__ag_i18n_v3_installed) return;
  window.__ag_i18n_v3_installed = true;

  // ---------------------------------------------------------------------------
  // 1. Language Mode State (ONLY 'korean' | 'off' — No bilingual mode)
  // ---------------------------------------------------------------------------
  const MODES = {
    KOREAN: 'korean',
    OFF: 'off',
  };
  const STORAGE_MODE_KEY = 'antigravity_i18n_mode';
  const STORAGE_USAGE_KEY = 'ag_model_usage_cache_v3';

  function normalizeMode(raw) {
    if (raw === MODES.OFF || raw === 'english' || raw === 'en') return MODES.OFF;
    return MODES.KOREAN;
  }

  function readStoredMode() {
    try {
      const saved = localStorage.getItem(STORAGE_MODE_KEY);
      if (saved) return normalizeMode(saved);
    } catch (_e) {}
    const cfg = window.__ag_i18n_config;
    if (cfg && cfg.mode) return normalizeMode(cfg.mode);
    if (window.__default_lang_mode) return normalizeMode(window.__default_lang_mode);
    return MODES.KOREAN;
  }

  let currentMode = readStoredMode();
  const SHOW_USAGE_WIDGET = !(
    window.__ag_i18n_config &&
    window.__ag_i18n_config.dict &&
    window.__ag_i18n_config.dict.showUsageWidget === false
  );

  // ---------------------------------------------------------------------------
  // 2. Dictionary (korean_dict.json merged over built-in core defaults)
  // ---------------------------------------------------------------------------
  const BUILTIN_EXACT = {
    'File': '파일',
    'Edit': '편집',
    'View': '보기',
    'Window': '창',
    'Help': '도움말',
    'Workspace': '워크스페이스',
    'New Window': '새 창',
    'Toggle Sidebar': '사이드바 전환',
    'Collapse sidebar': '사이드바 접기',
    'Expand sidebar': '사이드바 펼치기',
    'Command Palette': '명령 팔레트',
    'View Usage': '사용량 보기',
    'Usage': '사용량',
    'New Conversation': '새 대화',
    'Projects': '프로젝트',
    'Not in Project': '프로젝트 외',
    'Scheduled Tasks': '예약된 작업',
    'Automations': '자동화',
    'Skills & Customizations': '스킬 및 커스터마이징',
    'Customizations': '커스터마이징',
    'Plugins': '플러그인',
    'Marketplace': '마켓플레이스',
    'Settings': '설정',
    'Conversations': '대화',
    'General': '일반',
    'Application': '앱 설정',
    'Appearance': '화면 및 테마',
    'Chat Settings': '채팅 설정',
    'Shortcuts': '단축키',
    'Feedback': '피드백',
    'Account': '계정',
    'Model & Usage': '모델 및 사용량',
    'Models & Usage': '모델 및 사용량',
    'Daily limit': '5시간 한도',
    'Weekly limit': '주간 한도',
    'Save': '저장',
    'Cancel': '취소',
    'Close': '닫기',
    'Delete': '삭제',
    'Confirm': '확인',
    'Approve': '승인',
    'Reject': '거절',
    'Proceed': '진행',
    'Send': '전송',
    'Copy': '복사',
    'Copied': '복사됨',
    'Search': '검색',
    'Thinking': '생각하는 중',
    'Thinking...': '생각하는 중...',
    'Working': '작업 중',
    'Working...': '작업 중...',
  };

  const BUILTIN_PLACEHOLDERS = {
    'Ask a question, describe a task, or use / for commands': '질문하거나 작업을 설명하세요 (명령어: /)',
    'Ask anything, @ to mention, / for actions': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Ask anything, @ to mention, / for commands': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Search...': '검색...',
    'Filter...': '필터...',
    'Type a message...': '메시지를 입력하세요...',
  };

  const PLACEHOLDERS = Object.assign(
    Object.create(null),
    BUILTIN_PLACEHOLDERS,
    (window.__ag_i18n_config && window.__ag_i18n_config.dict && window.__ag_i18n_config.dict.placeholders) || {}
  );
  const EXACT = Object.assign(
    Object.create(null),
    BUILTIN_EXACT,
    PLACEHOLDERS,
    (window.__ag_i18n_config && window.__ag_i18n_config.dict && window.__ag_i18n_config.dict.exact) || {}
  );

  const PLACEHOLDERS_LOWER = Object.create(null);
  for (const pk in PLACEHOLDERS) {
    if (!Object.prototype.hasOwnProperty.call(PLACEHOLDERS, pk)) continue;
    const pv = PLACEHOLDERS[pk];
    if (typeof pv === 'string') {
      PLACEHOLDERS_LOWER[pk.toLowerCase()] = pv;
    }
  }

  const EXACT_LOWER = Object.create(null);
  const TRANSLATED_VALUES = new Set();
  for (const k in EXACT) {
    if (!Object.prototype.hasOwnProperty.call(EXACT, k)) continue;
    const val = EXACT[k];
    if (typeof val !== 'string') continue;
    TRANSLATED_VALUES.add(val);
    const lk = k.toLowerCase();
    if (!(lk in EXACT_LOWER)) EXACT_LOWER[lk] = val;
  }

  function lookupExact(text) {
    if (!text) return null;
    if (Object.prototype.hasOwnProperty.call(EXACT, text)) return EXACT[text];
    const lk = text.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(EXACT_LOWER, lk)) return EXACT_LOWER[lk];
    const cleaned = text.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/[\u00A0\s]+/g, ' ').trim();
    if (cleaned && cleaned !== text) {
      if (Object.prototype.hasOwnProperty.call(EXACT, cleaned)) return EXACT[cleaned];
      const clk = cleaned.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(EXACT_LOWER, clk)) return EXACT_LOWER[clk];
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // 3. Dynamic Pattern Translators (UI + Quota + Live Agent Activity)
  // ---------------------------------------------------------------------------
  function formatTimeKo(str) {
    if (!str) return '';
    return str
      .replace(/<\s*1\s*m\b/gi, '1분 이내')
      .replace(/(\d+)\s*weeks?/gi, '$1주')
      .replace(/(\d+)\s*days?/gi, '$1일')
      .replace(/(\d+)\s*hours?/gi, '$1시간')
      .replace(/(\d+)\s*hrs?/gi, '$1시간')
      .replace(/(\d+)\s*minutes?/gi, '$1분')
      .replace(/(\d+)\s*mins?/gi, '$1분')
      .replace(/(\d+)\s*seconds?/gi, '$1초')
      .replace(/(\d+)\s*secs?/gi, '$1초')
      .replace(/(\d+)d\b/gi, '$1일')
      .replace(/(\d+)h\b/gi, '$1시간')
      .replace(/(\d+)m\b/gi, '$1분')
      .replace(/(\d+)s\b/gi, '$1초')
      .replace(/,\s*/g, ' ')
      .replace(/\band\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  const SHORTCUT_SUFFIX_RE = /^(.+?)\s*\(((?:Ctrl|Cmd|Command|Alt|Opt|Option|Shift|Meta|⌘|⌃|⌥|⇧|Esc|Tab|Enter|Space|F\d+)(?:[\s+][^+)]+)*)\)$/i;

  const DYNAMIC_PATTERNS = [
    {
      regex: /^You have used some of your weekly limit, it will fully refresh in (.*?)\.?$/i,
      replacer: (_, time) => `주간 한도를 일부 사용했습니다. ${formatTimeKo(time)} 후 완전히 초기화됩니다.`,
    },
    {
      regex: /^You have used some of your (?:5-hour|daily) limit, it will fully refresh in (.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도를 일부 사용했습니다. ${formatTimeKo(time)} 후 완전히 초기화됩니다.`,
    },
    {
      regex: /^You have used all of your weekly limit, it will refresh in (.*?)\.?$/i,
      replacer: (_, time) => `주간 한도를 모두 사용했습니다. ${formatTimeKo(time)} 후 초기화됩니다.`,
    },
    {
      regex: /^You have used all of your (?:5-hour|daily) limit, it will refresh in (.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도를 모두 사용했습니다. ${formatTimeKo(time)} 후 초기화됩니다.`,
    },
    {
      regex: /^Daily limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, time) => `5시간 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^Weekly limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, time) => `주간 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(\d+)([smhd])\s+limit,\s*resets in\s*(.*?)\.?$/i,
      replacer: (_, n, u, time) => `${formatTimeKo(n + u)} 한도 · ${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(\d+)([smhd])\s+limit$/i,
      replacer: (_, n, u) => `${formatTimeKo(n + u)} 한도`,
    },
    {
      regex: /^(?:Fully\s+)?(?:refreshes|resets)\s+in\s+<\s*1m\.?$/i,
      replacer: () => '1분 이내 초기화',
    },
    {
      regex: /^(?:Fully\s+)?(?:refreshes|resets)\s+in\s+(.*?)\.?$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 후 초기화`,
    },
    {
      regex: /^(?:Refreshes|Resets)\s+at\s+(.*?)\.?$/i,
      replacer: (_, time) => `${time}에 초기화`,
    },
    {
      regex: /^([\d.]+)%\s*of the customization budget is available\.?$/i,
      replacer: (_, pct) => `커스터마이징 용량의 ${pct}%를 사용할 수 있습니다.`,
    },
    {
      regex: /^([\d.]+)%\s*(?:left|remaining)$/i,
      replacer: (_, pct) => `${pct}% 남음`,
    },
    {
      regex: /^([\d.]+)%\s*used$/i,
      replacer: (_, pct) => `${pct}% 사용됨`,
    },
    {
      regex: /^([\d.]+)%\s*available$/i,
      replacer: (_, pct) => `${pct}% 사용 가능`,
    },
    {
      regex: /^Your plan:\s*(.*)$/i,
      replacer: (_, plan) => `현재 플랜: ${plan}`,
    },
    {
      regex: /^Version\s+([\d.]+.*)$/i,
      replacer: (_, ver) => `버전 ${ver}`,
    },
    {
      regex: /^Plugin:\s*(.*)$/i,
      replacer: (_, plugin) => `플러그인: ${plugin}`,
    },
    {
      regex: /^Show (\d+) breakdowns?$/i,
      replacer: (_, num) => `세부 내역 ${num}개 보기`,
    },
    {
      regex: /^([\d,]+)\s*\/\s*([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, used, total, pct) => `${used} / ${total} 토큰 (${pct}%)`,
    },
    {
      regex: /^([\d,]+)\s*\/\s*([\d,]+)\s+tokens?$/i,
      replacer: (_, used, total) => `${used} / ${total} 토큰`,
    },
    {
      regex: /^\/\s*([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, total, pct) => `/ ${total} 토큰 (${pct}%)`,
    },
    {
      regex: /^\/\s*([\d,]+)\s+tokens?$/i,
      replacer: (_, total) => `/ ${total} 토큰`,
    },
    {
      regex: /^([\d,]+)\s+tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, num, pct) => `${num} 토큰 (${pct}%)`,
    },
    {
      regex: /^([\d,]+)\s+tokens?$/i,
      replacer: (_, num) => `${num} 토큰`,
    },
    {
      regex: /^tokens?\s*\(([\d.]+)%\)$/i,
      replacer: (_, pct) => `토큰 (${pct}%)`,
    },
    {
      regex: /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i,
      replacer: (_, proj, count) => `${proj} (활성 대화 ${count}개 포함)을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+conversations?\.?$/i,
      replacer: (_, proj, count) => `${proj} (대화 ${count}개 포함)을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Permanently delete (.*?)\.?$/i,
      replacer: (_, proj) => `${proj}을(를) 영구적으로 삭제합니다.`,
    },
    {
      regex: /^Thought for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 생각함`,
    },
    {
      regex: /^Thinking for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 생각하는 중`,
    },
    {
      regex: /^Ran command:\s*(.+)$/i,
      replacer: (_, cmd) => `명령어 실행 완료: ${cmd}`,
    },
    {
      regex: /^Running command:\s*(.+)$/i,
      replacer: (_, cmd) => `명령어 실행 중: ${cmd}`,
    },
    {
      regex: /^Used MCP tool:\s*(.+)$/i,
      replacer: (_, tool) => `MCP 도구 사용: ${tool}`,
    },
    {
      regex: /^Read resource:\s*(.+)$/i,
      replacer: (_, res) => `리소스 읽기: ${res}`,
    },
    {
      regex: /^Pressing\s+(.+)$/i,
      replacer: (_, key) => `${key} 키 입력 중`,
    },
    {
      regex: /^Found references to\s+(.+)$/i,
      replacer: (_, sym) => `${sym} 참조 검색 완료`,
    },
    {
      regex: /^Captured DOM tree for\s+(.+)$/i,
      replacer: (_, tgt) => `${tgt} DOM 트리 캡처 완료`,
    },
    {
      regex: /^(\d+)\s+files?\s+changed$/i,
      replacer: (_, n) => `변경된 파일 ${n}개`,
    },
    {
      regex: /^(\d+)\s+agents?\s+running$/i,
      replacer: (_, n) => `에이전트 ${n}개 실행 중`,
    },
    {
      regex: /^No agents running$/i,
      replacer: () => '실행 중인 에이전트 없음',
    },
    {
      regex: /^(\d+)\s+(seconds?|minutes?|hours?|days?|weeks?|months?)\s+ago$/i,
      replacer: (_, n, unit) => `${formatTimeKo(n + ' ' + unit)} 전`,
    },
    {
      regex: /^(\d+)\s+tools?$/i,
      replacer: (_, n) => `도구 ${n}개`,
    },
    {
      regex: /^(\d+)\s+skills?$/i,
      replacer: (_, n) => `스킬 ${n}개`,
    },
    {
      regex: /^(\d+)\s+rules?$/i,
      replacer: (_, n) => `규칙 ${n}개`,
    },
    {
      regex: /^(\d+)\s+plugins?$/i,
      replacer: (_, n) => `플러그인 ${n}개`,
    },
    {
      regex: /^(\d+)\s+servers?$/i,
      replacer: (_, n) => `서버 ${n}개`,
    },
    {
      regex: /^(\d+)\s+results?$/i,
      replacer: (_, n) => `결과 ${n}개`,
    },
    {
      regex: /^(\d+)\s+selected$/i,
      replacer: (_, n) => `${n}개 선택됨`,
    },
    {
      regex: /^(\d+d\s+\d+h(?:\s+\d+m)?|\d+h\s+\d+m(?:\s+\d+s)?|\d+m\s+\d+s|\d+s)$/i,
      replacer: (m) => formatTimeKo(m),
    },
    {
      regex: /^<\s*1s$/i,
      replacer: () => '1초 미만',
    },
  ];

  // Live agent activity / focus status patterns (applied only to concise single-line UI status labels)
  const ACTIVITY_VERB_PATTERNS = [
    { regex: /^Waiting for\s+(.+)$/, replacer: (_, t) => `${t} 대기 중` },
    { regex: /^Reading\s+(.+)$/, replacer: (_, t) => `${t} 읽는 중` },
    { regex: /^Editing\s+(.+)$/, replacer: (_, t) => `${t} 편집 중` },
    { regex: /^Edited\s+(.+)$/, replacer: (_, t) => `${t} 편집 완료` },
    { regex: /^Writing\s+(.+)$/, replacer: (_, t) => `${t} 작성 중` },
    { regex: /^Wrote\s+(.+)$/, replacer: (_, t) => `${t} 작성 완료` },
    { regex: /^Creating\s+(.+)$/, replacer: (_, t) => `${t} 생성 중` },
    { regex: /^Created\s+(.+)$/, replacer: (_, t) => `${t} 생성 완료` },
    { regex: /^Deleting\s+(.+)$/, replacer: (_, t) => `${t} 삭제 중` },
    { regex: /^Deleted\s+(.+)$/, replacer: (_, t) => `${t} 삭제 완료` },
    { regex: /^Running\s+(.+)$/, replacer: (_, t) => `${t} 실행 중` },
    { regex: /^Executing\s+(.+)$/, replacer: (_, t) => `${t} 실행 중` },
    { regex: /^Executed\s+(.+)$/, replacer: (_, t) => `${t} 실행 완료` },
    { regex: /^Searching\s+(.+)$/, replacer: (_, t) => `${t} 검색 중` },
    { regex: /^Searched\s+(.+)$/, replacer: (_, t) => `${t} 검색 완료` },
    { regex: /^Analyzing\s+(.+)$/, replacer: (_, t) => `${t} 분석 중` },
    { regex: /^Analyzed\s+(.+)$/, replacer: (_, t) => `${t} 분석 완료` },
    { regex: /^Inspecting\s+(.+)$/, replacer: (_, t) => `${t} 확인 중` },
    { regex: /^Checking\s+(.+)$/, replacer: (_, t) => `${t} 점검 중` },
    { regex: /^Verifying\s+(.+)$/, replacer: (_, t) => `${t} 검증 중` },
    { regex: /^Updating\s+(.+)$/, replacer: (_, t) => `${t} 업데이트 중` },
    { regex: /^Modifying\s+(.+)$/, replacer: (_, t) => `${t} 수정 중` },
    { regex: /^Fixing\s+(.+)$/, replacer: (_, t) => `${t} 수정 중` },
    { regex: /^Refactoring\s+(.+)$/, replacer: (_, t) => `${t} 리팩토링 중` },
    { regex: /^Rewriting\s+(.+)$/, replacer: (_, t) => `${t} 재작성 중` },
    { regex: /^Listing\s+(.+)$/, replacer: (_, t) => `${t} 목록 조회 중` },
    { regex: /^Loading\s+(.+)$/, replacer: (_, t) => `${t} 불러오는 중` },
    { regex: /^Installing\s+(.+)$/, replacer: (_, t) => `${t} 설치 중` },
    { regex: /^Downloading\s+(.+)$/, replacer: (_, t) => `${t} 다운로드 중` },
    { regex: /^Fetching\s+(.+)$/, replacer: (_, t) => `${t} 가져오는 중` },
    { regex: /^Extracting\s+(.+)$/, replacer: (_, t) => `${t} 추출 중` },
    { regex: /^Building\s+(.+)$/, replacer: (_, t) => `${t} 빌드 중` },
    { regex: /^Compiling\s+(.+)$/, replacer: (_, t) => `${t} 컴파일 중` },
    { regex: /^Testing\s+(.+)$/, replacer: (_, t) => `${t} 테스트 중` },
    { regex: /^Planning\s+(.+)$/, replacer: (_, t) => `${t} 계획 수립 중` },
    { regex: /^Exploring\s+(.+)$/, replacer: (_, t) => `${t} 탐색 중` },
    { regex: /^Diagnosing\s+(.+)$/, replacer: (_, t) => `${t} 진단 중` },
    { regex: /^Reviewing\s+(.+)$/, replacer: (_, t) => `${t} 검토 중` },
    { regex: /^Summarizing\s+(.+)$/, replacer: (_, t) => `${t} 요약 중` },
    { regex: /^Generating\s+(.+)$/, replacer: (_, t) => `${t} 생성 중` },
    { regex: /^Opening\s+(.+)$/, replacer: (_, t) => `${t} 여는 중` },
    { regex: /^Finding\s+(.+)$/, replacer: (_, t) => `${t} 찾는 중` },
    { regex: /^Locating\s+(.+)$/, replacer: (_, t) => `${t} 위치 확인 중` },
    { regex: /^Adding\s+(.+)$/, replacer: (_, t) => `${t} 추가 중` },
    { regex: /^Removing\s+(.+)$/, replacer: (_, t) => `${t} 제거 중` },
    { regex: /^Cleaning\s+(.+)$/, replacer: (_, t) => `${t} 정리 중` },
    { regex: /^Applying\s+(.+)$/, replacer: (_, t) => `${t} 적용 중` },
    { regex: /^Expanding\s+(.+)$/, replacer: (_, t) => `${t} 확장 중` },
    { regex: /^Bundling\s+(.+)$/, replacer: (_, t) => `${t} 번들링 중` },
    { regex: /^Rebuilding\s+(.+)$/, replacer: (_, t) => `${t} 재구성 중` },
  ];

  function translateString(trimmed, allowActivityVerbs) {
    if (!trimmed) return null;
    if (TRANSLATED_VALUES.has(trimmed)) return null;

    const exact = lookupExact(trimmed);
    if (exact) return exact;

    const shortcutMatch = SHORTCUT_SUFFIX_RE.exec(trimmed);
    if (shortcutMatch) {
      const baseTranslated = lookupExact(shortcutMatch[1].trim());
      if (baseTranslated) {
        return `${baseTranslated} (${shortcutMatch[2]})`;
      }
    }

    const prefixCmdMatch = /^(Terminal|Browser|Editor|Chat|Conversation|Sidebar|Panel):\s*(.+)$/.exec(trimmed);
    if (prefixCmdMatch) {
      const prefixKo = lookupExact(prefixCmdMatch[1]);
      const restKo = lookupExact(prefixCmdMatch[2].trim());
      if (prefixKo && restKo) {
        return `${prefixKo}: ${restKo}`;
      }
    }

    for (let i = 0; i < DYNAMIC_PATTERNS.length; i++) {
      const pat = DYNAMIC_PATTERNS[i];
      if (pat.regex.test(trimmed)) {
        return trimmed.replace(pat.regex, pat.replacer);
      }
    }

    // Concise live agent activity / focus text (never touch multi-line prose or long strings)
    if (allowActivityVerbs && trimmed.length >= 6 && trimmed.length <= 96 && !/[\r\n]/.test(trimmed)) {
      for (let i = 0; i < ACTIVITY_VERB_PATTERNS.length; i++) {
        const ap = ACTIVITY_VERB_PATTERNS[i];
        if (ap.regex.test(trimmed)) {
          return trimmed.replace(ap.regex, ap.replacer);
        }
      }
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // 4. Async Pretendard Variable Font Loader & Crisp Typography Styling
  // ---------------------------------------------------------------------------
  let fontLoadStarted = false;

  function loadBundledFontAsync() {
    if (fontLoadStarted) return;
    fontLoadStarted = true;
    try {
      if (
        window.__agI18nBridge &&
        typeof window.__agI18nBridge.getFontBytes === 'function' &&
        typeof FontFace !== 'undefined' &&
        document.fonts
      ) {
        window.__agI18nBridge
          .getFontBytes()
          .then((bytes) => {
            if (!bytes || !bytes.byteLength) return;
            const face = new FontFace('AGPretendard', bytes, {
              weight: '45 920',
              style: 'normal',
              display: 'swap',
            });
            return face.load().then((loaded) => {
              document.fonts.add(loaded);
              if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
                syncStyleFromSettingsButton(cachedSettingsBtn);
              }
            });
          })
          .catch(() => {});
      }
    } catch (_e) {}
  }

  function ensureFontStylesheet() {
    const head = document.head || document.documentElement;
    if (!head) return;
    if (!document.getElementById('ag-i18n-font-style')) {
      const style = document.createElement('style');
      style.id = 'ag-i18n-font-style';
      style.textContent = `
        html.ag-ko-font {
          --font-sans: "AGPretendard", "Pretendard Variable", "Pretendard", "SUIT Variable", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif;
          --font-ui: "AGPretendard", "Pretendard Variable", "Pretendard", "SUIT Variable", "Apple SD Gothic Neo", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif;
          font-family: var(--font-sans);
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
          font-synthesis: none;
        }
        html.ag-ko-font body,
        html.ag-ko-font button,
        html.ag-ko-font input,
        html.ag-ko-font select,
        html.ag-ko-font textarea,
        html.ag-ko-font nav,
        html.ag-ko-font aside {
          font-family: var(--font-sans);
          letter-spacing: -0.012em;
          font-synthesis: none;
        }
        html.ag-ko-font body {
          font-weight: 430;
        }
        html.ag-ko-font h1,
        html.ag-ko-font h2,
        html.ag-ko-font h3,
        html.ag-ko-font h4,
        html.ag-ko-font strong,
        html.ag-ko-font b {
          font-weight: 600;
          letter-spacing: -0.018em;
        }
        html.ag-ko-font button,
        html.ag-ko-font a,
        html.ag-ko-font nav,
        html.ag-ko-font aside,
        html.ag-ko-font label,
        html.ag-ko-font [role="menuitem"],
        html.ag-ko-font [role="tab"] {
          word-break: keep-all;
        }
        html.ag-ko-font code,
        html.ag-ko-font pre,
        html.ag-ko-font kbd,
        html.ag-ko-font samp,
        html.ag-ko-font .font-mono,
        html.ag-ko-font [class*="font-mono"],
        html.ag-ko-font .monaco-editor,
        html.ag-ko-font .monaco-editor *,
        html.ag-ko-font .xterm,
        html.ag-ko-font .xterm * {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          letter-spacing: normal;
          word-break: normal;
        }
      `;
      head.appendChild(style);
    }
    syncFontClass();
  }

  function syncFontClass() {
    const root = document.documentElement;
    if (!root) return;
    if (currentMode === MODES.KOREAN) {
      root.classList.add('ag-ko-font');
    } else {
      root.classList.remove('ag-ko-font');
    }
  }

  ensureFontStylesheet();
  loadBundledFontAsync();

  // ---------------------------------------------------------------------------
  // 5. Daily & Weekly Quota Reader (Redux Store Read-Only + Official Panel Only)
  //    Zero window.fetch interception, Zero opening Settings, Zero body scraping!
  // ---------------------------------------------------------------------------
  const QUOTA_SOURCE_PRIORITY = {
    'redux-models': 1,
    'dom-panel': 2,
    'redux-summary': 3,
  };

  let quotaState = loadCachedQuota();
  let reduxStoreRef = null;
  let reduxUnsub = null;
  const quotaListeners = new Set();

  function sanitizeQuotaEntry(entry, now) {
    if (!entry || typeof entry.pct !== 'number' || !Number.isFinite(entry.pct)) return null;
    const pct = Math.max(0, Math.min(100, Math.round(entry.pct)));
    let resetAt = typeof entry.resetAt === 'number' && Number.isFinite(entry.resetAt) ? entry.resetAt : null;
    if (resetAt !== null && resetAt < now - 60000) {
      resetAt = null;
    }
    return { pct, resetAt };
  }

  function parseCachedQuotaObj(parsed, now) {
    if (!parsed || typeof parsed !== 'object' || !parsed.updatedAt) return null;
    const age = now - parsed.updatedAt;
    if (!Number.isFinite(age) || age < -300000 || age > 7 * 86400000) return null;
    const dailyRaw = age < 6 * 3600000 ? sanitizeQuotaEntry(parsed.daily, now) : null;
    let weeklyRaw = sanitizeQuotaEntry(parsed.weekly, now);
    // Keep weekly cache while its reset window hasn't expired (or within 24h if no resetAt)
    if (weeklyRaw && !weeklyRaw.resetAt && age > 24 * 3600000) {
      weeklyRaw = null;
    }
    if (!dailyRaw && !weeklyRaw) return null;
    return {
      daily: dailyRaw,
      weekly: weeklyRaw,
      updatedAt: parsed.updatedAt,
      source: parsed.source || null,
    };
  }

  function loadCachedQuota() {
    const now = Date.now();
    let best = null;
    try {
      const injected = window.__ag_i18n_config && window.__ag_i18n_config.quotaCache;
      const fromInjected = parseCachedQuotaObj(injected, now);
      if (fromInjected) best = fromInjected;
    } catch (_e) {}
    try {
      const raw = localStorage.getItem(STORAGE_USAGE_KEY);
      if (raw) {
        const fromLs = parseCachedQuotaObj(JSON.parse(raw), now);
        if (fromLs && (!best || fromLs.updatedAt > best.updatedAt)) {
          best = fromLs;
        }
      }
    } catch (_e) {}
    return best || { daily: null, weekly: null, updatedAt: 0, source: null };
  }

  function hydrateQuotaFromBridgeAsync() {
    if (!SHOW_USAGE_WIDGET) return;
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.getQuotaCache === 'function') {
        window.__agI18nBridge
          .getQuotaCache()
          .then((cached) => {
            const parsed = parseCachedQuotaObj(cached, Date.now());
            if (!parsed) return;
            const needDaily = !quotaState.daily && parsed.daily;
            const needWeekly = !quotaState.weekly && parsed.weekly;
            if (needDaily || needWeekly) {
              quotaState = {
                daily: quotaState.daily || parsed.daily,
                weekly: quotaState.weekly || parsed.weekly,
                updatedAt: Math.max(quotaState.updatedAt || 0, parsed.updatedAt || 0),
                source: quotaState.source || parsed.source,
              };
              quotaListeners.forEach((fn) => {
                try { fn(quotaState); } catch (_e) {}
              });
            }
          })
          .catch(() => {});
      }
    } catch (_e) {}
  }

  function mergeQuotaEntry(incoming, existing, allowClearReset, now) {
    if (!incoming) return existing || null;
    const pct = Math.max(0, Math.min(100, Math.round(incoming.pct)));
    let resetAt = typeof incoming.resetAt === 'number' && Number.isFinite(incoming.resetAt) ? incoming.resetAt : null;
    if (resetAt !== null && resetAt < now - 60000) {
      resetAt = null;
    }
    if (resetAt === null && existing && existing.resetAt && existing.resetAt > now && !allowClearReset && pct < 100) {
      resetAt = existing.resetAt;
    } else if (resetAt !== null && existing && existing.resetAt && Math.abs(resetAt - existing.resetAt) < 90000) {
      // Stabilize minor clock / relative-duration parsing jitter (< 90s)
      resetAt = existing.resetAt;
    }
    return { pct, resetAt };
  }

  function isQuotaEntryEquivalent(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    if (a.pct !== b.pct) return false;
    if (!a.resetAt && !b.resetAt) return true;
    if (!a.resetAt || !b.resetAt) return false;
    return Math.abs(a.resetAt - b.resetAt) < 60000;
  }

  function saveQuotaState(daily, weekly, source) {
    if (!daily && !weekly) return;
    const now = Date.now();
    const incomingPriority = QUOTA_SOURCE_PRIORITY[source] || 0;
    const currentPriority = QUOTA_SOURCE_PRIORITY[quotaState.source] || 0;

    // Never allow a lower-priority fallback source (e.g. per-model configs) to overwrite
    // authoritative summary quota data that was recently synced.
    if (
      currentPriority > incomingPriority &&
      quotaState.updatedAt &&
      now - quotaState.updatedAt < 30 * 60000
    ) {
      return;
    }

    const allowClearReset = source === 'redux-summary';
    const nextDaily = mergeQuotaEntry(daily, quotaState.daily, allowClearReset, now);
    const nextWeekly = mergeQuotaEntry(weekly, quotaState.weekly, allowClearReset, now);

    const sameDaily = isQuotaEntryEquivalent(nextDaily, quotaState.daily);
    const sameWeekly = isQuotaEntryEquivalent(nextWeekly, quotaState.weekly);

    quotaState = {
      daily: nextDaily,
      weekly: nextWeekly,
      updatedAt: now,
      source: source || quotaState.source,
    };

    try {
      localStorage.setItem(STORAGE_USAGE_KEY, JSON.stringify(quotaState));
    } catch (_e) {}
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.saveQuotaCache === 'function') {
        window.__agI18nBridge.saveQuotaCache(quotaState).catch(() => {});
      }
    } catch (_e) {}

    if (!sameDaily || !sameWeekly) {
      quotaListeners.forEach((fn) => {
        try { fn(quotaState); } catch (_e) {}
      });
    }
  }

  function parseTimestampMs(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'bigint') {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) return null;
      return n > 1e12 ? n : n * 1000;
    }
    if (typeof val === 'number') {
      if (!Number.isFinite(val) || val <= 0) return null;
      return val > 1e12 ? val : val * 1000;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return null;
      if (/^\d+$/.test(trimmed)) {
        const n = Number(trimmed);
        return n > 1e12 ? n : n * 1000;
      }
      const t = Date.parse(trimmed);
      return Number.isFinite(t) ? t : null;
    }
    if (val instanceof Date) {
      const t = val.getTime();
      return Number.isFinite(t) ? t : null;
    }
    if (typeof val === 'object' && (val.seconds !== undefined || val.Seconds !== undefined)) {
      const sec = Number(val.seconds ?? val.Seconds);
      if (Number.isFinite(sec) && sec > 0) return sec * 1000;
    }
    return null;
  }

  function parseRelativeDurationMs(text) {
    if (!text) return null;
    if (/<\s*1\s*m|1분 이내|곧 초기화/i.test(text)) return Date.now() + 45000;
    let totalMs = 0;
    let matched = false;
    const add = (re, mult) => {
      const m = re.exec(text);
      if (m) {
        totalMs += parseInt(m[1], 10) * mult;
        matched = true;
      }
    };
    add(/(\d+)\s*(?:weeks?|주)/i, 7 * 86400000);
    add(/(\d+)\s*(?:days?|d\b|일)/i, 86400000);
    add(/(\d+)\s*(?:hours?|hrs?|h\b|시간)/i, 3600000);
    add(/(\d+)\s*(?:minutes?|mins?|m\b|분)/i, 60000);
    add(/(\d+)\s*(?:seconds?|secs?|s\b|초)/i, 1000);
    return matched && totalMs > 0 ? Date.now() + totalMs : null;
  }

  function pickTighter(cur, candidate) {
    if (!candidate) return cur;
    if (!cur) return candidate;
    if (candidate.pct !== cur.pct) {
      return candidate.pct < cur.pct ? candidate : cur;
    }
    // Deterministic tie-breaker when percentages match
    if (candidate.resetAt && !cur.resetAt) return candidate;
    if (!candidate.resetAt && cur.resetAt) return cur;
    if (candidate.resetAt && cur.resetAt && candidate.resetAt < cur.resetAt) return candidate;
    return cur;
  }

  function extractDailyWeeklyFromQuotaData(data) {
    if (!data || typeof data !== 'object') return null;
    const allBuckets = [];
    if (Array.isArray(data.groups)) {
      for (let i = 0; i < data.groups.length; i++) {
        const g = data.groups[i];
        if (g && Array.isArray(g.buckets)) {
          for (let j = 0; j < g.buckets.length; j++) {
            allBuckets.push(g.buckets[j]);
          }
        }
      }
    }
    if (allBuckets.length === 0 && Array.isArray(data.buckets)) {
      for (let j = 0; j < data.buckets.length; j++) {
        allBuckets.push(data.buckets[j]);
      }
    }
    if (allBuckets.length === 0) return null;

    let daily = null;
    let weekly = null;
    const now = Date.now();

    for (let i = 0; i < allBuckets.length; i++) {
      const b = allBuckets[i];
      if (!b || b.disabled) continue;

      let frac = null;
      if (b.remaining && b.remaining.case === 'remainingFraction' && typeof b.remaining.value === 'number') {
        frac = b.remaining.value;
      } else if (typeof b.remainingFraction === 'number') {
        frac = b.remainingFraction;
      } else if (typeof b.remaining_fraction === 'number') {
        frac = b.remaining_fraction;
      }
      if (frac === null || !Number.isFinite(frac)) continue;

      const pct = Math.max(0, Math.min(100, Math.round(frac * 100)));
      const resetAt = parseTimestampMs(b.resetTime || b.reset_time);
      const kindStr = [
        b.window,
        b.displayName,
        b.display_name,
        b.refreshWindowLabel,
        b.refresh_window_label,
        b.bucketId,
        b.bucket_id,
        b.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (/week|주간|7\s*d|7\s*day|1\s*w|168\s*h/.test(kindStr)) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else if (/daily|일일|5\s*h|five\s*hour|5시간|24\s*h|1\s*d|hour/.test(kindStr)) {
        daily = pickTighter(daily, { pct, resetAt });
      } else if (resetAt && resetAt - now > 36 * 3600000) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else {
        daily = pickTighter(daily, { pct, resetAt });
      }
    }

    return daily || weekly ? { daily, weekly } : null;
  }

  function findReduxStoreFromReactFiber() {
    if (reduxStoreRef) return reduxStoreRef;
    try {
      const roots = [document.getElementById('root'), document.getElementById('react-app'), document.body];
      for (const el of roots) {
        if (!el) continue;
        const key = Object.keys(el).find(
          (k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$')
        );
        if (!key) continue;
        const startFiber = el[key];
        const stack = [startFiber];
        let visited = 0;
        while (stack.length > 0 && visited < 400) {
          const f = stack.pop();
          if (!f) continue;
          visited++;
          const val = f.memoizedProps && f.memoizedProps.value;
          if (val && val.store && typeof val.store.getState === 'function' && typeof val.store.subscribe === 'function') {
            reduxStoreRef = val.store;
            return reduxStoreRef;
          }
          if (f.memoizedProps && f.memoizedProps.store && typeof f.memoizedProps.store.getState === 'function') {
            reduxStoreRef = f.memoizedProps.store;
            return reduxStoreRef;
          }
          if (f.child) stack.push(f.child);
          if (f.sibling) stack.push(f.sibling);
        }
      }
    } catch (_e) {}
    return null;
  }

  function syncQuotaFromReduxStore() {
    if (!SHOW_USAGE_WIDGET) return false;
    try {
      const store = findReduxStoreFromReactFiber();
      if (!store) return false;

      if (!reduxUnsub && typeof store.subscribe === 'function') {
        let subTimer = null;
        reduxUnsub = store.subscribe(() => {
          if (subTimer) return;
          subTimer = setTimeout(() => {
            subTimer = null;
            readReduxQuotaSlice(store);
          }, 500);
        });
      }

      return readReduxQuotaSlice(store);
    } catch (_e) {
      return false;
    }
  }

  function readReduxQuotaSlice(store) {
    try {
      const st = store.getState();
      if (!st || typeof st !== 'object') return false;

      // 1. Primary source: latest fulfilled RTK Query entry across modelQuotaApi or any query slice with groups/buckets
      const queryEntries = [];
      const sliceValues = Object.values(st);
      for (let s = 0; s < sliceValues.length; s++) {
        const sl = sliceValues[s];
        if (!sl || typeof sl !== 'object') continue;
        if (sl.queries && typeof sl.queries === 'object') {
          const qs = Object.values(sl.queries);
          for (let q = 0; q < qs.length; q++) {
            const entry = qs[q];
            if (entry && entry.data && (Array.isArray(entry.data.groups) || Array.isArray(entry.data.buckets))) {
              queryEntries.push(entry);
            }
          }
        } else if (Array.isArray(sl.groups) || Array.isArray(sl.buckets)) {
          queryEntries.push({ data: sl, fulfilledTimeStamp: 1 });
        }
      }

      if (queryEntries.length > 0) {
        queryEntries.sort((a, b) => (b.fulfilledTimeStamp || 0) - (a.fulfilledTimeStamp || 0));
        for (let i = 0; i < queryEntries.length; i++) {
          const parsed = extractDailyWeeklyFromQuotaData(queryEntries[i].data);
          if (parsed) {
            saveQuotaState(parsed.daily, parsed.weekly, 'redux-summary');
            return true;
          }
        }
      }

      // 2. Fallback (only when no summary quota exists): scan clientModelConfigs[].quotaInfo
      const now = Date.now();
      for (let i = 0; i < sliceValues.length; i++) {
        const sl = sliceValues[i];
        const configs =
          (sl && sl.cascadeModelConfigData && sl.cascadeModelConfigData.clientModelConfigs) ||
          (sl && sl.userStatus && sl.userStatus.cascadeModelConfigData && sl.userStatus.cascadeModelConfigData.clientModelConfigs);
        if (Array.isArray(configs) && configs.length > 0) {
          let daily = null;
          let weekly = null;
          for (let j = 0; j < configs.length; j++) {
            const qi = configs[j] && configs[j].quotaInfo;
            if (!qi) continue;
            const frac = qi.remainingFraction ?? qi.remaining_fraction;
            if (typeof frac === 'number' && Number.isFinite(frac)) {
              const entry = {
                pct: Math.max(0, Math.min(100, Math.round(frac * 100))),
                resetAt: parseTimestampMs(qi.resetTime || qi.reset_time),
              };
              if (entry.resetAt && entry.resetAt - now > 36 * 3600000) {
                weekly = pickTighter(weekly, entry);
              } else {
                daily = pickTighter(daily, entry);
              }
            }
          }
          if (daily || weekly) {
            saveQuotaState(daily, weekly, 'redux-models');
            return true;
          }
        }
      }
    } catch (_e) {}
    return false;
  }

  function scrapeQuotaFromDom() {
    if (!SHOW_USAGE_WIDGET || !document.body) return false;
    try {
      // STRICTLY scrape only the official Model & Usage panel — NEVER document.body!
      const panel = document.querySelector('[data-testid="model-quota-panel"]');
      if (!panel) return false;

      const lines = (panel.innerText || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      const isDailyHeader = (s) => /(?:Daily limit|Five Hour Limit|5-Hour Limit|일일 한도|5시간 남은 한도|5시간 한도)/i.test(s);
      const isWeeklyHeader = (s) => /(?:Weekly limit|주간 남은 한도|주간 한도)/i.test(s);

      let daily = null;
      let weekly = null;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const isDaily = isDailyHeader(line);
        const isWeekly = !isDaily && isWeeklyHeader(line);
        if (!isDaily && !isWeekly) continue;

        let pct = null;
        let resetAt = null;
        // Scan strictly forward within this item's lines (never look backwards across prior rows)
        const maxIdx = Math.min(lines.length, i + 4);
        for (let k = i; k < maxIdx; k++) {
          const s = lines[k];
          if (k > i && (isDailyHeader(s) || isWeeklyHeader(s))) break;
          if (pct === null) {
            const pm = /(\d{1,3})\s*%/.exec(s);
            if (pm) pct = Math.max(0, Math.min(100, parseInt(pm[1], 10)));
          }
          if (resetAt === null && /(?:resets|refresh|초기화|충전)/i.test(s)) {
            resetAt = parseRelativeDurationMs(s);
          }
        }
        if (pct !== null) {
          if (isDaily) daily = pickTighter(daily, { pct, resetAt });
          if (isWeekly) weekly = pickTighter(weekly, { pct, resetAt });
        }
      }

      if (daily || weekly) {
        saveQuotaState(daily, weekly, 'dom-panel');
        return true;
      }
    } catch (_e) {}
    return false;
  }

  // ---------------------------------------------------------------------------
  // 6. Fast Zero-Flicker Synchronous DOM Translation Engine
  // ---------------------------------------------------------------------------
  const originalTextMap = new WeakMap();
  const lastTranslatedMap = new WeakMap();
  const originalAttrMap = new WeakMap();
  const ATTRS = ['placeholder', 'data-placeholder', 'title', 'aria-label', 'data-tooltip'];

  function isIgnoredSelf(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (
      tag === 'HEAD' ||
      tag === 'CODE' ||
      tag === 'PRE' ||
      tag === 'SCRIPT' ||
      tag === 'STYLE' ||
      tag === 'NOSCRIPT' ||
      tag === 'SVG' ||
      tag === 'CANVAS' ||
      tag === 'TEXTAREA'
    ) {
      return true;
    }
    if (el.id === 'ag-sidebar-native-widget' || el.id === 'ag-i18n-toast') return true;
    const cl = el.classList;
    if (
      cl &&
      (cl.contains('monaco-editor') ||
        cl.contains('code-block') ||
        cl.contains('xterm') ||
        cl.contains('terminal') ||
        cl.contains('markdown') ||
        cl.contains('prose'))
    ) {
      return true;
    }
    const cls = typeof el.className === 'string' ? el.className : '';
    if (cls && /\bmaterial-(?:icons|symbols)\b/.test(cls) && el.children.length === 0) {
      return true;
    }
    return false;
  }

  function shouldIgnoreElement(el) {
    if (!el || el.nodeType !== 1) return false;
    if (isIgnoredSelf(el)) return true;
    if (
      el.closest &&
      el.closest(
        '#ag-sidebar-native-widget, #ag-i18n-toast, head, pre, code, svg, .monaco-editor, .code-block, .xterm, .terminal, .markdown, .prose'
      )
    ) {
      return true;
    }
    return false;
  }

  function isUserContentContext(parent) {
    if (!parent || !parent.closest) return false;
    if (parent.isContentEditable) return true;
    return Boolean(parent.closest('[contenteditable="true"], input, textarea'));
  }

  function setTextNodeTranslated(node, next) {
    const raw = node.nodeValue;
    if (raw === next) return;
    if (lastTranslatedMap.get(node) !== raw) {
      originalTextMap.set(node, raw);
    }
    lastTranslatedMap.set(node, next);
    node.nodeValue = next;
  }

  function translateDeleteProjectButton(btn) {
    if (currentMode !== MODES.KOREAN || !btn) return;
    const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length === 0) return;

    const combined = nodes
      .map((n) => (lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    let target = '프로젝트 삭제';
    if (/^deleting/i.test(combined)) {
      target = '삭제 중...';
    } else if (/^confirm/i.test(combined)) {
      target = '삭제 확인';
    }

    for (let i = 0; i < nodes.length; i++) {
      setTextNodeTranslated(nodes[i], i === 0 ? target : '');
    }
  }

  function hasDirectPermanentlyDeleteText(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (c.nodeType === 3 && /^\s*Permanently delete\b/i.test(c.nodeValue || '')) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundElement(el) {
    if (currentMode !== MODES.KOREAN || !hasDirectPermanentlyDeleteText(el)) return false;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        const p = n.parentElement;
        if (!p || shouldIgnoreElement(p)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.length > 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      nodes.push(cur);
    }
    if (nodes.length < 2) return false;

    const fullText = nodes.map((n) => n.nodeValue).join('').replace(/\s+/g, ' ').trim();
    if (!/^Permanently delete\b/i.test(fullText)) return false;

    const hasIncluding = /\bincluding\b/i.test(fullText);
    let closedSentence = false;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const raw = n.nodeValue;
      const trimmed = raw.trim();
      const isLast = i === nodes.length - 1;

      if (/^Permanently delete$/i.test(trimmed)) {
        setTextNodeTranslated(n, '');
      } else if (/^Permanently delete\s+(.+?)\s+including$/i.test(trimmed)) {
        const m = /^Permanently delete\s+(.+?)\s+including$/i.exec(trimmed);
        setTextNodeTranslated(n, `${m[1]} (`);
      } else if (/^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^Permanently delete\s+(.+?)\s+including\s+(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, `${m[1]} (활성 대화 ${m[2]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^including$/i.test(trimmed)) {
        setTextNodeTranslated(n, ' (');
      } else if (/^including\s+(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^including\s+(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, ` (활성 대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^including\s+(\d+)\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^including\s+(\d+)\s+conversations?\.?$/i.exec(trimmed);
        setTextNodeTranslated(n, ` (대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
        closedSentence = true;
      } else if (/^active\s+conversations?\.?$/i.test(trimmed)) {
        setTextNodeTranslated(n, '개의 활성 대화 포함)을(를) 영구적으로 삭제합니다.');
        closedSentence = true;
      } else if (/^conversations?\.?$/i.test(trimmed)) {
        setTextNodeTranslated(n, '개의 대화 포함)을(를) 영구적으로 삭제합니다.');
        closedSentence = true;
      } else if (/^(\d+)\s+active\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^(\d+)\s+active\s+conversations?\.?$/i.exec(trimmed);
        if (isLast) {
          setTextNodeTranslated(n, `활성 대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
          closedSentence = true;
        } else {
          setTextNodeTranslated(n, `활성 대화 ${m[1]}개`);
        }
      } else if (/^(\d+)\s+conversations?\.?$/i.test(trimmed)) {
        const m = /^(\d+)\s+conversations?\.?$/i.exec(trimmed);
        if (isLast) {
          setTextNodeTranslated(n, `대화 ${m[1]}개 포함)을(를) 영구적으로 삭제합니다.`);
          closedSentence = true;
        } else {
          setTextNodeTranslated(n, `대화 ${m[1]}개`);
        }
      } else if (isLast && trimmed === '.') {
        setTextNodeTranslated(n, closedSentence ? '' : (hasIncluding ? ' 포함)을(를) 영구적으로 삭제합니다.' : '을(를) 영구적으로 삭제합니다.'));
        closedSentence = true;
      }
    }

    if (!closedSentence) {
      const firstOrig = originalTextMap.get(nodes[0]) || nodes[0].nodeValue;
      if (/^\s*Permanently delete\s*$/i.test(firstOrig)) {
        setTextNodeTranslated(nodes[0], '영구 삭제: ');
      }
    }
    return true;
  }

  function translateTextNode(node, skipAncestorCheck) {
    if (currentMode !== MODES.KOREAN) return;
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent) return;
    if (!skipAncestorCheck && shouldIgnoreElement(parent)) return;

    const raw = node.nodeValue;
    if (!raw) return;
    if (lastTranslatedMap.get(node) === raw) return;

    const trimmed = raw.trim();
    if (!trimmed) return;

    if (isUserContentContext(parent)) {
      // Allow known rich-editor placeholder overlays (long prompt strings or explicit placeholder elements)
      const phKo = PLACEHOLDERS[trimmed] || PLACEHOLDERS_LOWER[trimmed.toLowerCase()];
      const isPlaceholderEl =
        trimmed.length >= 16 ||
        parent.getAttribute('aria-hidden') === 'true' ||
        (typeof parent.className === 'string' && /placeholder/i.test(parent.className));
      if (phKo && phKo !== trimmed && isPlaceholderEl) {
        if (!originalTextMap.has(node)) originalTextMap.set(node, raw);
        const next = raw.replace(trimmed, phKo);
        lastTranslatedMap.set(node, next);
        node.nodeValue = next;
      }
      return;
    }

    const deleteProjBtn = parent.closest && parent.closest('[data-testid="delete-project-button"]');
    if (deleteProjBtn) {
      translateDeleteProjectButton(deleteProjBtn);
      return;
    }

    if (hasDirectPermanentlyDeleteText(parent)) {
      if (translateCompoundElement(parent)) return;
    } else if (parent.parentElement && hasDirectPermanentlyDeleteText(parent.parentElement)) {
      if (translateCompoundElement(parent.parentElement)) return;
    }

    // Avoid translating conversation list titles with open-ended verb rules; allow in main workspace/activity UI
    const allowVerbs = !(parent.closest && parent.closest('aside, nav'));
    let translated = null;
    if (trimmed === 'New' && parent.closest && parent.closest('[role="menu"], [role="listbox"], [role="option"], [role="menuitem"], [data-radix-popper-content-wrapper]')) {
      translated = '신규';
    } else {
      translated = translateString(trimmed, allowVerbs);
    }
    if (translated && translated !== trimmed) {
      if (!originalTextMap.has(node)) originalTextMap.set(node, raw);
      const next = raw.replace(trimmed, translated);
      lastTranslatedMap.set(node, next);
      node.nodeValue = next;
    }
  }

  function translateElementAttributes(el, skipAncestorCheck) {
    if (currentMode !== MODES.KOREAN) return;
    if (!el || el.nodeType !== 1) return;
    if (!skipAncestorCheck && shouldIgnoreElement(el)) return;

    for (let i = 0; i < ATTRS.length; i++) {
      const attr = ATTRS[i];
      const val = attr === 'placeholder' && 'placeholder' in el ? el.placeholder : el.getAttribute(attr);
      if (!val) continue;
      const trimmed = val.trim();
      if (!trimmed || TRANSLATED_VALUES.has(trimmed)) continue;

      const translated =
        attr === 'placeholder' || attr === 'data-placeholder'
          ? PLACEHOLDERS[trimmed] || PLACEHOLDERS_LOWER[trimmed.toLowerCase()] || translateString(trimmed, false)
          : translateString(trimmed, false);
      if (translated && translated !== trimmed) {
        let saved = originalAttrMap.get(el);
        if (!saved) {
          saved = Object.create(null);
          originalAttrMap.set(el, saved);
        }
        if (!(attr in saved)) saved[attr] = val;

        if (attr === 'placeholder' && 'placeholder' in el) {
          el.placeholder = translated;
        } else {
          el.setAttribute(attr, translated);
        }
      }
    }
  }

  const observedShadowRoots = new WeakSet();
  const observedSubDocs = new WeakSet();
  const OBSERVER_CONFIG = {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-label', 'title', 'placeholder', 'data-placeholder', 'data-tooltip'],
  };

  function observeShadowRootIfNeeded(sr) {
    if (!sr || !activeObserver || observedShadowRoots.has(sr)) return;
    try {
      observedShadowRoots.add(sr);
      activeObserver.observe(sr, OBSERVER_CONFIG);
    } catch (_e) {}
  }

  function observeSubDocIfNeeded(doc) {
    if (!doc || !doc.documentElement || !activeObserver || observedSubDocs.has(doc)) return;
    try {
      observedSubDocs.add(doc);
      activeObserver.observe(doc.documentElement, OBSERVER_CONFIG);
    } catch (_e) {}
  }

  function walkTranslateSubtree(root) {
    if (currentMode !== MODES.KOREAN || !root) return;
    if (root.nodeType === 3) {
      translateTextNode(root, false);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && shouldIgnoreElement(root)) return;

    if (root.nodeType === 1) {
      translateElementAttributes(root, true);
      if (root.shadowRoot) {
        observeShadowRootIfNeeded(root.shadowRoot);
        walkTranslateSubtree(root.shadowRoot);
      }
      if (root.tagName === 'IFRAME') {
        try {
          const subDoc = root.contentDocument;
          if (subDoc && subDoc.body) {
            observeSubDocIfNeeded(subDoc);
            walkTranslateSubtree(subDoc.body);
          }
        } catch (_e) {}
      }
    }

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (node.nodeType === 1) {
            if (isIgnoredSelf(node)) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          }
          const v = node.nodeValue;
          if (!v || !v.trim()) return NodeFilter.FILTER_SKIP;
          if (lastTranslatedMap.get(node) === v) return NodeFilter.FILTER_SKIP;
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    const textNodes = [];
    const shadowRoots = [];
    const subDocs = [];
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 1) {
        translateElementAttributes(cur, true);
        if (cur.shadowRoot) shadowRoots.push(cur.shadowRoot);
        if (cur.tagName === 'IFRAME') {
          try {
            if (cur.contentDocument && cur.contentDocument.body) {
              subDocs.push(cur.contentDocument);
            }
          } catch (_e) {}
        }
      } else {
        textNodes.push(cur);
      }
    }
    for (let i = 0; i < textNodes.length; i++) {
      translateTextNode(textNodes[i], true);
    }
    for (let i = 0; i < shadowRoots.length; i++) {
      observeShadowRootIfNeeded(shadowRoots[i]);
      walkTranslateSubtree(shadowRoots[i]);
    }
    for (let i = 0; i < subDocs.length; i++) {
      observeSubDocIfNeeded(subDocs[i]);
      walkTranslateSubtree(subDocs[i].body);
    }
  }

  function restoreOriginalDom(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.shadowRoot) {
      restoreOriginalDom(root.shadowRoot);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur.nodeType === 3) {
        if (originalTextMap.has(cur)) {
          const orig = originalTextMap.get(cur);
          lastTranslatedMap.delete(cur);
          cur.nodeValue = orig;
        }
      } else {
        if (cur.shadowRoot) restoreOriginalDom(cur.shadowRoot);
        const saved = originalAttrMap.get(cur);
        if (!saved) continue;
        for (const attr in saved) {
          if (attr === 'placeholder' && 'placeholder' in cur) {
            cur.placeholder = saved[attr];
          } else {
            cur.setAttribute(attr, saved[attr]);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Native Bottom-Left Sidebar Widget (Pixel-Matched to Settings Button!)
  //    - Optical icon size, exact left X, and text X measured via getBoundingClientRect
  //    - In-place DOM updates ONLY (Zero innerHTML rebuilds, Zero flicker!)
  //    - Daily limit & Weekly limit + Language [ 한글 | EN ] toggle
  // ---------------------------------------------------------------------------
  let sidebarWidgetEl = null;
  let widgetRefs = null;
  let sidebarResizeObserver = null;
  let cachedSettingsBtn = null;
  let lastAppliedNavStyle = Object.create(null);
  let lastThemeDark = null;

  // Optical fill ratio for our 24x24 SVGs (r=8.25, stroke-width=1.75 -> ink spans 2.875..21.125)
  const OUR_SVG_FILL_RATIO = 18.25 / 24;
  const OUR_SVG_INSET_RATIO = 2.875 / 24;

  function ensureWidgetStyles() {
    const head = document.head || document.documentElement;
    if (!head || document.getElementById('ag-sidebar-widget-style')) return;
    const style = document.createElement('style');
    style.id = 'ag-sidebar-widget-style';
    style.textContent = `
      #ag-sidebar-native-widget {
        /* Dynamically overridden from official Settings button at mount */
        --ag-nav-ff: var(--font-sans, "AGPretendard", "Pretendard Variable", "Pretendard", "Malgun Gothic", -apple-system, BlinkMacSystemFont, sans-serif);
        --ag-nav-fs: 13px;
        --ag-nav-fw: 450;
        --ag-nav-lh: 1.4;
        --ag-nav-ls: normal;
        --ag-nav-fg: inherit;
        --ag-nav-icon: 16px;
        --ag-nav-pl: 8px;
        --ag-nav-pr: 8px;
        --ag-nav-py: 6px;
        --ag-nav-gap: 8px;
        --ag-nav-radius: 8px;
        --ag-nav-ml: 0px;
        --ag-nav-mr: 0px;

        --ag-w-muted: rgba(127, 127, 127, 0.8);
        --ag-w-hover: rgba(127, 127, 127, 0.1);
        --ag-w-divider: rgba(127, 127, 127, 0.14);
        --ag-w-track: rgba(127, 127, 127, 0.2);
        --ag-w-bar: #737373;
        --ag-w-bar-warn: #f59e0b;
        --ag-w-bar-low: #ef4444;
        --ag-w-seg-bg: rgba(127, 127, 127, 0.12);
        --ag-w-seg-active-bg: rgba(127, 127, 127, 0.24);
        --ag-w-seg-active-fg: inherit;

        box-sizing: border-box;
        width: auto;
        margin: 0 var(--ag-nav-mr) 2px var(--ag-nav-ml);
        padding: 0;
        color: var(--ag-nav-fg);
        font-family: var(--ag-nav-ff);
        user-select: none;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      #ag-sidebar-native-widget * { box-sizing: border-box; }
      #ag-sidebar-native-widget.ag-theme-dark {
        --ag-w-muted: rgba(255, 255, 255, 0.54);
        --ag-w-hover: rgba(255, 255, 255, 0.065);
        --ag-w-divider: rgba(255, 255, 255, 0.08);
        --ag-w-track: rgba(255, 255, 255, 0.11);
        --ag-w-bar: #a3a3a3;
        --ag-w-seg-bg: rgba(255, 255, 255, 0.07);
        --ag-w-seg-active-bg: rgba(255, 255, 255, 0.18);
        --ag-w-seg-active-fg: #ffffff;
      }
      #ag-sidebar-native-widget.ag-theme-light {
        --ag-w-muted: rgba(15, 23, 42, 0.55);
        --ag-w-hover: rgba(0, 0, 0, 0.055);
        --ag-w-divider: rgba(0, 0, 0, 0.08);
        --ag-w-track: rgba(0, 0, 0, 0.09);
        --ag-w-bar: #737373;
        --ag-w-seg-bg: rgba(0, 0, 0, 0.06);
        --ag-w-seg-active-bg: #ffffff;
        --ag-w-seg-active-fg: #0f172a;
      }

      /* Usage Section — Pixel-aligned to official Settings nav item */
      .ag-w-usage {
        padding: var(--ag-nav-py) var(--ag-nav-pr) var(--ag-nav-py) var(--ag-nav-pl);
        border-radius: var(--ag-nav-radius);
        display: flex;
        flex-direction: column;
        gap: 7px;
        cursor: pointer;
        transition: background 0.14s ease;
      }
      .ag-w-usage:hover {
        background: var(--ag-w-hover);
      }
      .ag-w-nav-row {
        display: flex;
        align-items: center;
        gap: var(--ag-nav-gap);
        font-family: var(--ag-nav-ff);
        font-size: var(--ag-nav-fs);
        font-weight: var(--ag-nav-fw);
        line-height: var(--ag-nav-lh);
        letter-spacing: var(--ag-nav-ls);
        color: var(--ag-nav-fg);
      }
      .ag-w-nav-icon {
        width: var(--ag-nav-icon);
        height: var(--ag-nav-icon);
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: currentColor;
        opacity: 0.85;
      }
      .ag-w-nav-icon svg {
        width: 100%;
        height: 100%;
        display: block;
      }
      .ag-w-nav-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Daily & Weekly Compact Codex Bars */
      .ag-w-bars {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-left: calc(var(--ag-nav-icon) + var(--ag-nav-gap));
      }
      .ag-w-bar-item {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .ag-w-bar-meta {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 6px;
        font-size: 11px;
        line-height: 1.25;
      }
      .ag-w-bar-label {
        color: var(--ag-w-muted);
        font-weight: 460;
        white-space: nowrap;
      }
      .ag-w-bar-right {
        display: flex;
        align-items: baseline;
        gap: 5px;
        font-variant-numeric: tabular-nums;
      }
      .ag-w-bar-reset {
        font-size: 10px;
        color: var(--ag-w-muted);
        opacity: 0.85;
      }
      .ag-w-bar-pct {
        font-size: 11px;
        font-weight: 560;
        color: var(--ag-nav-fg);
      }
      .ag-w-track {
        width: 100%;
        height: 3.5px;
        border-radius: 999px;
        background: var(--ag-w-track);
        overflow: hidden;
      }
      .ag-w-fill {
        height: 100%;
        border-radius: 999px;
        background: var(--ag-w-bar);
        transition: width 0.25s ease;
      }
      .ag-w-fill.warn { background: var(--ag-w-bar-warn); }
      .ag-w-fill.low  { background: var(--ag-w-bar-low); }

      /* Language Row — Pixel-aligned to official Settings nav item */
      .ag-w-lang {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: var(--ag-nav-py) var(--ag-nav-pr) var(--ag-nav-py) var(--ag-nav-pl);
        border-radius: var(--ag-nav-radius);
        transition: background 0.14s ease;
      }
      .ag-w-lang:hover {
        background: var(--ag-w-hover);
      }
      .ag-w-seg {
        display: inline-flex;
        align-items: center;
        padding: 2px;
        border-radius: 6px;
        background: var(--ag-w-seg-bg);
        gap: 2px;
        flex-shrink: 0;
      }
      .ag-w-seg-btn {
        border: none;
        background: transparent;
        color: var(--ag-w-muted);
        font-family: inherit;
        font-size: 11px;
        font-weight: 500;
        line-height: 1;
        padding: 3.5px 7px;
        border-radius: 4.5px;
        cursor: pointer;
        transition: all 0.14s ease;
        outline: none;
      }
      .ag-w-seg-btn:hover { color: var(--ag-nav-fg); }
      .ag-w-seg-btn.active {
        background: var(--ag-w-seg-active-bg);
        color: var(--ag-w-seg-active-fg);
        font-weight: 600;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
      }

      /* Collapsed Sidebar Compact Mode */
      #ag-sidebar-native-widget.ag-collapsed {
        align-items: center;
        margin: 0 0 2px 0;
        gap: 4px;
      }
      #ag-sidebar-native-widget.ag-collapsed .ag-w-usage,
      #ag-sidebar-native-widget.ag-collapsed .ag-w-lang { display: none; }
      .ag-w-mini {
        display: none;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        width: 100%;
      }
      #ag-sidebar-native-widget.ag-collapsed .ag-w-mini { display: flex; }
      .ag-w-mini-btn {
        border: none;
        background: transparent;
        color: var(--ag-nav-fg);
        font-family: inherit;
        font-size: 11px;
        font-weight: 600;
        width: 30px;
        height: 26px;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ag-w-mini-btn:hover { background: var(--ag-w-hover); }
      .ag-w-mini-bar {
        width: 22px;
        height: 3px;
        border-radius: 999px;
        background: var(--ag-w-track);
        overflow: hidden;
      }
    `;
    head.appendChild(style);
  }

  function detectThemeIsDark(el) {
    try {
      let cur = el || document.body;
      while (cur && cur !== document.documentElement) {
        const bg = window.getComputedStyle(cur).backgroundColor;
        const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(bg || '');
        if (m) {
          const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
          if (alpha > 0.25) {
            const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
            return lum < 128;
          }
        }
        cur = cur.parentElement;
      }
      const cls = (document.documentElement.className + ' ' + (document.body ? document.body.className : '')).toLowerCase();
      if (cls.includes('light')) return false;
      if (cls.includes('dark')) return true;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (_e) {
      return true;
    }
  }

  function setCssVarIfChanged(el, prop, value) {
    if (lastAppliedNavStyle[prop] === value) return;
    lastAppliedNavStyle[prop] = value;
    el.style.setProperty(prop, value);
  }

  function findSettingsLabelTextNode(settingsBtn) {
    if (!settingsBtn) return null;
    try {
      const walker = document.createTreeWalker(settingsBtn, NodeFilter.SHOW_TEXT);
      let node;
      let firstNonEmpty = null;
      while ((node = walker.nextNode())) {
        const t = (node.nodeValue || '').trim();
        if (!t) continue;
        if (!firstNonEmpty) firstNonEmpty = node;
        if (/^(?:Settings|Open Settings|설정|설정 열기)$/i.test(t)) {
          return node;
        }
      }
      return firstNonEmpty;
    } catch (_e) {}
    return null;
  }

  function measureLabelTextLeft(labelEl, labelTextNode) {
    try {
      if (labelTextNode) {
        const range = document.createRange();
        range.selectNodeContents(labelTextNode);
        const r = range.getBoundingClientRect();
        if (r && r.width > 0) return r.left;
      }
    } catch (_e) {}
    const r = labelEl.getBoundingClientRect();
    return r && r.width > 0 ? r.left : null;
  }

  // Pixel-exact alignment & optical icon sizing cloned directly from official Settings button geometry
  function syncStyleFromSettingsButton(settingsBtn) {
    if (!sidebarWidgetEl || !settingsBtn || !sidebarWidgetEl.parentElement) return;
    if (sidebarWidgetEl.classList.contains('ag-collapsed')) return;
    try {
      const btnRect = settingsBtn.getBoundingClientRect();
      if (!btnRect || btnRect.width <= 0 || btnRect.height <= 0) return;

      const parent = sidebarWidgetEl.parentElement;
      const parentRect = parent.getBoundingClientRect();
      const parentStyle = window.getComputedStyle(parent);
      const parentContentLeft =
        parentRect.left + (parseFloat(parentStyle.paddingLeft) || 0) + (parseFloat(parentStyle.borderLeftWidth) || 0);
      const parentContentRight =
        parentRect.right - (parseFloat(parentStyle.paddingRight) || 0) - (parseFloat(parentStyle.borderRightWidth) || 0);
      const parentContentWidth = Math.max(1, parentContentRight - parentContentLeft);

      const btnStyle = window.getComputedStyle(settingsBtn);
      // Always resolve the innermost element directly wrapping the actual "Settings"/"설정" text node
      const labelTextNode = findSettingsLabelTextNode(settingsBtn);
      const labelEl = (labelTextNode && labelTextNode.parentElement) || settingsBtn;
      const lblStyle = window.getComputedStyle(labelEl);

      // Prefer exact <svg> element over outer wrapper spans
      const iconEl =
        settingsBtn.querySelector('svg') ||
        settingsBtn.querySelector('[class*="material"], i, img');

      let iconSize = 16;
      let ourIconBoxLeft = null;

      if (iconEl) {
        const ir = iconEl.getBoundingClientRect();
        if (ir && ir.width > 0 && ir.height > 0) {
          let measuredOptical = false;
          if (iconEl.tagName && iconEl.tagName.toLowerCase() === 'svg' && typeof iconEl.getBBox === 'function') {
            try {
              const vb = iconEl.viewBox && iconEl.viewBox.baseVal;
              const bb = iconEl.getBBox();
              if (vb && vb.width > 0 && vb.height > 0 && bb && bb.width > 0 && bb.height > 0) {
                const scaleX = ir.width / vb.width;
                const scaleY = ir.height / vb.height;
                const drawnW = bb.width * scaleX;
                const drawnH = bb.height * scaleY;
                const drawnSize = Math.max(drawnW, drawnH);
                if (drawnSize >= 10 && drawnSize <= 22) {
                  iconSize = Math.max(13, Math.min(22, Math.round(drawnSize / OUR_SVG_FILL_RATIO)));
                  const visualIconLeft = ir.left + (bb.x - vb.x) * scaleX;
                  ourIconBoxLeft = visualIconLeft - iconSize * OUR_SVG_INSET_RATIO;
                  measuredOptical = true;
                }
              }
            } catch (_e) {}
          }
          if (!measuredOptical) {
            const boxMeasured = Math.round(Math.max(ir.width, ir.height));
            if (boxMeasured >= 12 && boxMeasured <= 22) {
              iconSize = boxMeasured;
            } else {
              const ifs = parseFloat(window.getComputedStyle(iconEl).fontSize);
              if (Number.isFinite(ifs) && ifs >= 12 && ifs <= 22) iconSize = Math.round(ifs);
            }
            ourIconBoxLeft = ir.left;
          }
        }
      }

      // Align widget outer margins to exact Settings button left/right edges inside the shared container
      const ml = Math.max(0, Math.round(btnRect.left - parentContentLeft));
      const mr =
        btnRect.width >= parentContentWidth * 0.75
          ? Math.max(0, Math.round(parentContentRight - btnRect.right))
          : ml;

      const widgetLeftEdge = parentContentLeft + ml;
      const pl =
        ourIconBoxLeft !== null
          ? Math.max(0, Math.round(ourIconBoxLeft - widgetLeftEdge))
          : Math.max(0, Math.round(parseFloat(btnStyle.paddingLeft) || 8));
      const pr = Math.max(4, Math.round(parseFloat(btnStyle.paddingRight) || pl));
      const py = btnStyle.paddingTop || '6px';
      const radius = btnStyle.borderRadius || '8px';

      // Align label text left edge with Settings label text left edge
      let gapPx = null;
      const textLeft = measureLabelTextLeft(labelEl, labelTextNode);
      if (textLeft !== null) {
        const ourIconRightEdge = widgetLeftEdge + pl + iconSize;
        const diff = Math.round(textLeft - ourIconRightEdge);
        if (diff >= 3 && diff <= 24) {
          gapPx = diff + 'px';
        }
      }
      if (!gapPx) {
        gapPx =
          btnStyle.columnGap && btnStyle.columnGap !== 'normal'
            ? btnStyle.columnGap
            : btnStyle.gap && btnStyle.gap !== 'normal'
            ? btnStyle.gap
            : '8px';
      }

      if (lblStyle.fontFamily) {
        setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ff', lblStyle.fontFamily);
      }
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fs', lblStyle.fontSize || '13px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fw', lblStyle.fontWeight || '450');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-lh', lblStyle.lineHeight || '1.4');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ls', lblStyle.letterSpacing || 'normal');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-fg', lblStyle.color || btnStyle.color || 'inherit');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-icon', iconSize + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-pl', pl + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-pr', pr + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-py', py);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-gap', gapPx);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-radius', radius);
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-ml', ml + 'px');
      setCssVarIfChanged(sidebarWidgetEl, '--ag-nav-mr', mr + 'px');
    } catch (_e) {}
  }

  function formatResetRemaining(resetAt, isKo) {
    if (!resetAt) return '';
    const diffMs = resetAt - Date.now();
    if (diffMs <= 60000) return isKo ? '곧 초기화' : '<1m';
    const totalMin = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMin / 1440);
    const hours = Math.floor((totalMin % 1440) / 60);
    const mins = totalMin % 60;
    if (days > 0) {
      return isKo ? (hours > 0 ? `${days}일 ${hours}시간` : `${days}일`) : (hours > 0 ? `${days}d ${hours}h` : `${days}d`);
    }
    if (hours > 0) {
      return isKo ? (mins > 0 ? `${hours}시간 ${mins}분` : `${hours}시간`) : (mins > 0 ? `${hours}h ${mins}m` : `${hours}h`);
    }
    return isKo ? `${mins}분` : `${mins}m`;
  }

  function findSidebarSettingsElement() {
    if (!document.body) return null;
    const vh = window.innerHeight || 800;
    const candidates = document.querySelectorAll('button, a, [role="button"]');
    let best = null;
    let bestScore = -1;

    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.closest('#ag-sidebar-native-widget')) continue;
      if (el.closest('[role="dialog"]')) continue;

      const testId = (el.getAttribute('data-testid') || '').toLowerCase();
      if (testId.startsWith('settings-nav-item-')) continue;

      const txt = (el.textContent || '').trim();
      const aria = (el.getAttribute('aria-label') || '').trim();
      const title = (el.getAttribute('title') || '').trim();

      const isSettingsLabel =
        /^(?:Settings|Open Settings|설정|설정 열기)$/i.test(txt) ||
        /^(?:Settings|Open Settings|설정|설정 열기)(?:\s*\([^)]+\))?$/i.test(aria) ||
        /^(?:Settings|Open Settings|설정|설정 열기)(?:\s*\([^)]+\))?$/i.test(title) ||
        (testId.includes('settings') && !testId.includes('editor') && !testId.includes('notification'));

      if (!isSettingsLabel) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.left > 240 || rect.width > 340) continue;

      let score = 0;
      if (rect.top > vh * 0.45) score += 50;
      if (rect.top > vh * 0.7) score += 30;
      if (rect.left < 60) score += 20;
      if (el.closest('aside, nav')) score += 15;
      if (/^(?:Settings|설정)$/i.test(txt)) score += 15;

      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }

    if (!best) return null;

    let anchor = best;
    const p = best.parentElement;
    if (p && p.children.length === 1 && p.parentElement && p.parentElement.tagName !== 'BODY') {
      const pStyle = window.getComputedStyle(p.parentElement);
      if (pStyle.display === 'flex' && pStyle.flexDirection === 'column') {
        anchor = p;
      }
    }

    return { button: best, anchor, container: anchor.parentElement };
  }

  function syncWidgetThemeOnly() {
    if (!sidebarWidgetEl) return;
    const isDark = detectThemeIsDark(sidebarWidgetEl.parentElement);
    if (lastThemeDark !== isDark) {
      lastThemeDark = isDark;
      sidebarWidgetEl.classList.toggle('ag-theme-dark', isDark);
      sidebarWidgetEl.classList.toggle('ag-theme-light', !isDark);
      if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
        syncStyleFromSettingsButton(cachedSettingsBtn);
      }
    }
  }

  function updateBarRowInPlace(refs, label, item, isKo) {
    if (!refs) return;
    const pct = item && typeof item.pct === 'number' ? item.pct : null;
    const resetTxt = item && item.resetAt ? formatResetRemaining(item.resetAt, isKo) : '';
    const pctTxt = pct !== null ? (isKo ? pct + '% 남음' : pct + '%') : '--';
    const widthVal = (pct !== null ? pct : 0) + '%';
    const warn = pct !== null && pct >= 15 && pct < 40;
    const low = pct !== null && pct < 15;

    if (refs.label.textContent !== label) refs.label.textContent = label;
    if (refs.reset.textContent !== resetTxt) refs.reset.textContent = resetTxt;
    const wantResetDisplay = resetTxt ? '' : 'none';
    if (refs.reset.style.display !== wantResetDisplay) refs.reset.style.display = wantResetDisplay;
    if (refs.pct.textContent !== pctTxt) refs.pct.textContent = pctTxt;
    if (refs.fill.style.width !== widthVal) refs.fill.style.width = widthVal;
    if (refs.fill.classList.contains('warn') !== warn) refs.fill.classList.toggle('warn', warn);
    if (refs.fill.classList.contains('low') !== low) refs.fill.classList.toggle('low', low);
  }

  function renderSidebarWidgetContents(forceSyncStyle) {
    if (!sidebarWidgetEl || !widgetRefs) return;
    const isKo = currentMode === MODES.KOREAN;
    syncWidgetThemeOnly();

    if (forceSyncStyle && cachedSettingsBtn && cachedSettingsBtn.isConnected) {
      syncStyleFromSettingsButton(cachedSettingsBtn);
    }

    const wantUsageDisplay = SHOW_USAGE_WIDGET ? '' : 'none';
    if (widgetRefs.usageSection && widgetRefs.usageSection.style.display !== wantUsageDisplay) {
      widgetRefs.usageSection.style.display = wantUsageDisplay;
    }

    const daily = SHOW_USAGE_WIDGET && quotaState && quotaState.daily ? quotaState.daily : null;
    const weekly = SHOW_USAGE_WIDGET && quotaState && quotaState.weekly ? quotaState.weekly : null;

    if (SHOW_USAGE_WIDGET) {
      const usageTitle = isKo ? '모델 사용량' : 'Model Usage';
      if (widgetRefs.usageTitle.textContent !== usageTitle) {
        widgetRefs.usageTitle.textContent = usageTitle;
      }

      updateBarRowInPlace(widgetRefs.daily, isKo ? '5시간 한도' : '5-hour limit', daily, isKo);
      updateBarRowInPlace(widgetRefs.weekly, isKo ? '주간 한도' : 'Weekly limit', weekly, isKo);
    }

    const langTitle = isKo ? '언어' : 'Language';
    if (widgetRefs.langTitle.textContent !== langTitle) {
      widgetRefs.langTitle.textContent = langTitle;
    }
    if (widgetRefs.koBtn.classList.contains('active') !== isKo) {
      widgetRefs.koBtn.classList.toggle('active', isKo);
    }
    if (widgetRefs.enBtn.classList.contains('active') !== !isKo) {
      widgetRefs.enBtn.classList.toggle('active', !isKo);
    }

    const miniTxt = isKo ? '한' : 'EN';
    const miniTitle = isKo ? '언어 전환 (Ctrl+Shift+L)' : 'Switch Language (Ctrl+Shift+L)';
    if (widgetRefs.miniBtn.textContent !== miniTxt) widgetRefs.miniBtn.textContent = miniTxt;
    if (widgetRefs.miniBtn.title !== miniTitle) widgetRefs.miniBtn.title = miniTitle;

    const primaryPct = SHOW_USAGE_WIDGET ? (daily ? daily.pct : weekly ? weekly.pct : null) : null;
    const showMiniBar = SHOW_USAGE_WIDGET && primaryPct !== null ? '' : 'none';
    if (widgetRefs.miniBar.style.display !== showMiniBar) {
      widgetRefs.miniBar.style.display = showMiniBar;
    }
    if (SHOW_USAGE_WIDGET && primaryPct !== null) {
      const miniBarTitle = isKo ? `5시간 한도 ${primaryPct}% 남음` : `5-hour limit ${primaryPct}%`;
      const miniWidth = primaryPct + '%';
      const warn = primaryPct >= 15 && primaryPct < 40;
      const low = primaryPct < 15;
      if (widgetRefs.miniBar.title !== miniBarTitle) widgetRefs.miniBar.title = miniBarTitle;
      if (widgetRefs.miniFill.style.width !== miniWidth) widgetRefs.miniFill.style.width = miniWidth;
      if (widgetRefs.miniFill.classList.contains('warn') !== warn) widgetRefs.miniFill.classList.toggle('warn', warn);
      if (widgetRefs.miniFill.classList.contains('low') !== low) widgetRefs.miniFill.classList.toggle('low', low);
    }
  }

  function createSidebarWidgetElement() {
    const el = document.createElement('div');
    el.id = 'ag-sidebar-native-widget';
    el.setAttribute('data-ag-ignore', 'true');

    // Optically padded 24x24 SVGs (r=8.25, stroke-width=1.75 -> 76% fill, matching Settings gear icon)
    const gaugeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l3.5-3.5"/><path d="M5.24 17.93a8.25 8.25 0 1 1 13.52 0"/></svg>`;
    const globeSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.25"/><ellipse cx="12" cy="12" rx="3.8" ry="8.25"/><path d="M3.75 12h16.5"/></svg>`;

    // Build static DOM skeleton ONCE; all future updates happen strictly in-place (zero flicker!)
    el.innerHTML = `
      <div class="ag-w-usage">
        <div class="ag-w-nav-row">
          <span class="ag-w-nav-icon">${gaugeSvg}</span>
          <span class="ag-w-nav-text" data-ag-ref="usage-title"></span>
        </div>
        <div class="ag-w-bars">
          <div class="ag-w-bar-item">
            <div class="ag-w-bar-meta">
              <span class="ag-w-bar-label" data-ag-ref="daily-label"></span>
              <span class="ag-w-bar-right">
                <span class="ag-w-bar-reset" data-ag-ref="daily-reset" style="display:none;"></span>
                <span class="ag-w-bar-pct" data-ag-ref="daily-pct">--</span>
              </span>
            </div>
            <div class="ag-w-track">
              <div class="ag-w-fill" data-ag-ref="daily-fill" style="width: 0%;"></div>
            </div>
          </div>
          <div class="ag-w-bar-item">
            <div class="ag-w-bar-meta">
              <span class="ag-w-bar-label" data-ag-ref="weekly-label"></span>
              <span class="ag-w-bar-right">
                <span class="ag-w-bar-reset" data-ag-ref="weekly-reset" style="display:none;"></span>
                <span class="ag-w-bar-pct" data-ag-ref="weekly-pct">--</span>
              </span>
            </div>
            <div class="ag-w-track">
              <div class="ag-w-fill" data-ag-ref="weekly-fill" style="width: 0%;"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="ag-w-lang">
        <div class="ag-w-nav-row">
          <span class="ag-w-nav-icon">${globeSvg}</span>
          <span class="ag-w-nav-text" data-ag-ref="lang-title"></span>
        </div>
        <div class="ag-w-seg" role="group" aria-label="Language">
          <button type="button" class="ag-w-seg-btn" data-ag-lang="korean">한글</button>
          <button type="button" class="ag-w-seg-btn" data-ag-lang="off">EN</button>
        </div>
      </div>
      <div class="ag-w-mini">
        <button type="button" class="ag-w-mini-btn" data-ag-action="toggle-lang"></button>
        <div class="ag-w-mini-bar" data-ag-ref="mini-bar" style="display:none;">
          <div class="ag-w-fill" data-ag-ref="mini-fill" style="width: 0%;"></div>
        </div>
      </div>
    `;

    widgetRefs = {
      usageSection: el.querySelector('.ag-w-usage'),
      usageTitle: el.querySelector('[data-ag-ref="usage-title"]'),
      daily: {
        label: el.querySelector('[data-ag-ref="daily-label"]'),
        reset: el.querySelector('[data-ag-ref="daily-reset"]'),
        pct: el.querySelector('[data-ag-ref="daily-pct"]'),
        fill: el.querySelector('[data-ag-ref="daily-fill"]'),
      },
      weekly: {
        label: el.querySelector('[data-ag-ref="weekly-label"]'),
        reset: el.querySelector('[data-ag-ref="weekly-reset"]'),
        pct: el.querySelector('[data-ag-ref="weekly-pct"]'),
        fill: el.querySelector('[data-ag-ref="weekly-fill"]'),
      },
      langTitle: el.querySelector('[data-ag-ref="lang-title"]'),
      koBtn: el.querySelector('[data-ag-lang="korean"]'),
      enBtn: el.querySelector('[data-ag-lang="off"]'),
      miniBtn: el.querySelector('[data-ag-action="toggle-lang"]'),
      miniBar: el.querySelector('[data-ag-ref="mini-bar"]'),
      miniFill: el.querySelector('[data-ag-ref="mini-fill"]'),
    };

    el.addEventListener('click', (e) => {
      const target = e.target && e.target.closest ? e.target : null;
      if (!target) return;

      const langBtn = target.closest('[data-ag-lang]');
      if (langBtn) {
        e.preventDefault();
        e.stopPropagation();
        const next = langBtn.getAttribute('data-ag-lang');
        if (next && next !== currentMode) {
          window.__antigravity_set_lang_mode(next);
        }
        return;
      }

      const toggleBtn = target.closest('[data-ag-action="toggle-lang"]');
      if (toggleBtn) {
        e.preventDefault();
        e.stopPropagation();
        window.__antigravity_set_lang_mode(currentMode === MODES.KOREAN ? MODES.OFF : MODES.KOREAN);
        return;
      }

      const usageSec = target.closest('.ag-w-usage');
      if (usageSec) {
        e.preventDefault();
        e.stopPropagation();
        // Open Settings -> Model & Usage tab to refresh live daily + weekly quota on demand
        const existingQuotaNav = Array.from(document.querySelectorAll('button, a, [role="button"], [role="tab"]')).find((btn) => {
          if (btn.closest('#ag-sidebar-native-widget')) return false;
          const t = (btn.textContent || '').trim();
          return /^(?:Models?\s*&\s*Usage|View Usage|모델 및 사용량|사용량 보기)$/i.test(t);
        });
        if (existingQuotaNav) {
          existingQuotaNav.click();
          return;
        }
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          cachedSettingsBtn.click();
          let tries = 0;
          const tryClickUsageTab = () => {
            tries++;
            const nav = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, [data-testid^="settings-nav-item-"]')).find((btn) => {
              const t = (btn.textContent || '').trim();
              return /^(?:Models?\s*&\s*Usage|Usage|모델 및 사용량|사용량)$/i.test(t);
            });
            if (nav) {
              nav.click();
            } else if (tries < 10) {
              setTimeout(tryClickUsageTab, 80);
            }
          };
          setTimeout(tryClickUsageTab, 80);
        }
      }
    });

    return el;
  }

  function mountSidebarWidget() {
    if (!document.body) return;
    ensureWidgetStyles();

    const legacy = document.getElementById('antigravity-lang-switcher');
    if (legacy) legacy.remove();

    if (sidebarWidgetEl && sidebarWidgetEl.isConnected) return;

    const target = findSidebarSettingsElement();
    if (!target || !target.container) return;

    cachedSettingsBtn = target.button;
    lastAppliedNavStyle = Object.create(null);
    lastThemeDark = null;

    if (!sidebarWidgetEl) {
      sidebarWidgetEl = createSidebarWidgetElement();
    }

    target.container.insertBefore(sidebarWidgetEl, target.anchor);
    renderSidebarWidgetContents(true);

    // Re-sync exact geometry once layout & fonts settle
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          syncStyleFromSettingsButton(cachedSettingsBtn);
        }
      });
    }
    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(() => {
        if (cachedSettingsBtn && cachedSettingsBtn.isConnected) {
          syncStyleFromSettingsButton(cachedSettingsBtn);
        }
      }).catch(() => {});
    }

    if (typeof ResizeObserver !== 'undefined') {
      if (sidebarResizeObserver) sidebarResizeObserver.disconnect();
      sidebarResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          if (sidebarWidgetEl) {
            const collapsed = w > 0 && w < 145;
            sidebarWidgetEl.classList.toggle('ag-collapsed', collapsed);
            if (!collapsed && cachedSettingsBtn && cachedSettingsBtn.isConnected) {
              syncStyleFromSettingsButton(cachedSettingsBtn);
            }
          }
        }
      });
      sidebarResizeObserver.observe(target.container);
      const curW = target.container.getBoundingClientRect().width;
      sidebarWidgetEl.classList.toggle('ag-collapsed', curW > 0 && curW < 145);
    }
  }

  quotaListeners.add(() => {
    renderSidebarWidgetContents(false);
  });

  // ---------------------------------------------------------------------------
  // 8. Toast Notification & Global Mode Switcher API
  // ---------------------------------------------------------------------------
  function showToast(msg) {
    if (!document.body) return;
    const prev = document.getElementById('ag-i18n-toast');
    if (prev) prev.remove();

    const isDark = detectThemeIsDark(document.body);
    const toast = document.createElement('div');
    toast.id = 'ag-i18n-toast';
    toast.setAttribute(
      'style',
      `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${isDark ? 'rgba(24, 24, 27, 0.94)' : 'rgba(255, 255, 255, 0.96)'};
      color: ${isDark ? '#f4f4f5' : '#0f172a'};
      border: 1px solid ${isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)'};
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 550;
      z-index: 2147483647;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
      backdrop-filter: blur(10px);
      transition: opacity 0.22s ease;
      pointer-events: none;
      font-family: "AGPretendard", "Pretendard Variable", "Pretendard", -apple-system, sans-serif;
    `
    );
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 240);
    }, 1400);
  }

  window.__antigravity_get_lang_mode = function () {
    return currentMode;
  };

  window.__antigravity_set_lang_mode = function (mode) {
    const next = normalizeMode(mode);
    currentMode = next;
    try {
      localStorage.setItem(STORAGE_MODE_KEY, next);
    } catch (_e) {}

    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.setLangMode === 'function') {
        window.__agI18nBridge.setLangMode(next);
      }
    } catch (_e) {}

    syncFontClass();

    isProcessing = true;
    try {
      if (document.body) {
        if (next === MODES.KOREAN) {
          walkTranslateSubtree(document.body);
        } else {
          restoreOriginalDom(document.body);
        }
      }
    } finally {
      if (activeObserver) activeObserver.takeRecords();
      isProcessing = false;
    }

    renderSidebarWidgetContents(true);
    showToast(next === MODES.KOREAN ? '언어: 한국어' : 'Language: English');
  };

  if (!window.__ag_shortcut_v3) {
    window.__ag_shortcut_v3 = true;
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l' || e.code === 'KeyL')) {
        e.preventDefault();
        window.__antigravity_set_lang_mode(currentMode === MODES.KOREAN ? MODES.OFF : MODES.KOREAN);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 9. Lightweight Zero-Flicker MutationObserver Lifecycle
  // ---------------------------------------------------------------------------
  let activeObserver = null;
  let themeObserver = null;
  let isProcessing = false;
  let mountTimer = null;
  let scrapeTimer = null;

  function isOwnOverlayNode(node) {
    if (!node) return false;
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return false;
    if (el.id === 'ag-sidebar-native-widget' || el.id === 'ag-i18n-toast') return true;
    return Boolean(el.closest && el.closest('#ag-sidebar-native-widget, #ag-i18n-toast'));
  }

  function scheduleMaintenance() {
    if (!mountTimer && (!sidebarWidgetEl || !sidebarWidgetEl.isConnected)) {
      mountTimer = setTimeout(() => {
        mountTimer = null;
        ensureFontStylesheet();
        mountSidebarWidget();
      }, 180);
    }
    if (!scrapeTimer) {
      scrapeTimer = setTimeout(() => {
        scrapeTimer = null;
        syncQuotaFromReduxStore();
        scrapeQuotaFromDom();
      }, 600);
    }
  }

  function startObserver() {
    const target = document.documentElement || document.body;
    if (!target) {
      setTimeout(startObserver, 30);
      return;
    }

    ensureFontStylesheet();
    isProcessing = true;
    try {
      if (currentMode === MODES.KOREAN) {
        walkTranslateSubtree(target);
      }
    } finally {
      isProcessing = false;
    }

    if (activeObserver) activeObserver.disconnect();
    activeObserver = new MutationObserver((records) => {
      if (isProcessing) return;
      isProcessing = true;
      let sawExternalMutation = false;

      try {
        for (let i = 0; i < records.length; i++) {
          const m = records[i];
          if (isOwnOverlayNode(m.target)) continue;
          if (m.type === 'characterData') {
            if (currentMode === MODES.KOREAN) translateTextNode(m.target, false);
          } else if (m.type === 'attributes') {
            if (currentMode === MODES.KOREAN) translateElementAttributes(m.target, false);
          } else if (m.type === 'childList') {
            if (m.addedNodes && m.addedNodes.length > 0) {
              for (let j = 0; j < m.addedNodes.length; j++) {
                const added = m.addedNodes[j];
                if (isOwnOverlayNode(added)) continue;
                sawExternalMutation = true;
                if (currentMode === MODES.KOREAN) {
                  walkTranslateSubtree(added);
                }
              }
            } else if (m.removedNodes && m.removedNodes.length > 0) {
              for (let j = 0; j < m.removedNodes.length; j++) {
                if (!isOwnOverlayNode(m.removedNodes[j])) {
                  sawExternalMutation = true;
                  break;
                }
              }
            }
          }
        }
      } finally {
        activeObserver.takeRecords();
        isProcessing = false;
      }

      if (sawExternalMutation) {
        scheduleMaintenance();
      }
    });

    activeObserver.observe(target, OBSERVER_CONFIG);

    // Re-scan dynamically hydrated popovers / portals / menus after pointer/click/key interactions
    if (!window.__ag_popover_rescan_v3) {
      window.__ag_popover_rescan_v3 = true;
      let popTimer1 = null;
      let popTimer2 = null;
      let popTimer3 = null;
      const rescanDocumentUi = () => {
        if (currentMode !== MODES.KOREAN || isProcessing) return;
        const root = document.documentElement || document.body;
        if (!root) return;
        isProcessing = true;
        try {
          walkTranslateSubtree(root);
        } finally {
          if (activeObserver) activeObserver.takeRecords();
          isProcessing = false;
        }
      };
      const scheduleInteractiveRescan = () => {
        if (currentMode !== MODES.KOREAN) return;
        if (popTimer1) clearTimeout(popTimer1);
        if (popTimer2) clearTimeout(popTimer2);
        if (popTimer3) clearTimeout(popTimer3);
        popTimer1 = setTimeout(rescanDocumentUi, 40);
        popTimer2 = setTimeout(rescanDocumentUi, 160);
        popTimer3 = setTimeout(rescanDocumentUi, 420);
      };
      document.addEventListener('pointerdown', scheduleInteractiveRescan, true);
      document.addEventListener('click', scheduleInteractiveRescan, true);
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape' || ev.key === 'ArrowDown' || ev.key === '/') {
          scheduleInteractiveRescan();
        }
      }, true);
    }

    if (themeObserver) themeObserver.disconnect();
    themeObserver = new MutationObserver(() => {
      syncWidgetThemeOnly();
    });
    if (document.documentElement) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
    }
    if (document.body) {
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
    }

    setTimeout(() => {
      hydrateQuotaFromBridgeAsync();
      mountSidebarWidget();
      syncQuotaFromReduxStore();
    }, 250);
    setTimeout(() => {
      syncQuotaFromReduxStore();
      scrapeQuotaFromDom();
    }, 1500);

    if (window.__ag_i18n_tick) clearInterval(window.__ag_i18n_tick);
    window.__ag_i18n_tick = setInterval(() => {
      if (!document.body) return;
      syncQuotaFromReduxStore();
      if (!sidebarWidgetEl || !sidebarWidgetEl.isConnected) {
        mountSidebarWidget();
      } else {
        renderSidebarWidgetContents(false);
      }
    }, 30000);
  }

  startObserver();
})();
