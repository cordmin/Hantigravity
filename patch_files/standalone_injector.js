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
    'Thinking…': '생각하는 중...',
    'Working': '작업 중',
    'Working...': '작업 중...',
    'See all': '모두 보기',
    'See less': '접기',
    'Maximize Pane': '패널 최대화',
    'Restore Pane': '패널 복원',
    'Minimize Pane': '패널 최소화',
    'Close Pane': '패널 닫기',
    'Split': '분할',
    'Split Right': '오른쪽으로 분할',
    'Split Down': '아래로 분할',
    'Split Left': '왼쪽으로 분할',
    'Split Up': '위로 분할',
    'Replace with New': '새 항목으로 교체',
    'Customize Sections': '섹션 사용자 지정',
    'Pull Requests': '풀 리퀘스트',
    'Copy Project Name': '프로젝트 이름 복사',
    'Project Settings': '프로젝트 설정',
    'Show in File Explorer': '파일 탐색기에서 보기',
    "How loud Antigravity's voice is.": 'Antigravity 음성의 크기입니다.',
    'Code Preview': '코드 미리보기',
    'Enter always submits. This adds a second shortcut.': 'Enter 키는 항상 전송됩니다. 추가 단축키를 설정합니다.',
    'Search shortcuts...': '단축키 검색...',
    'Search shortcuts…': '단축키 검색...',
    'Search or enter a URL': '검색 또는 URL 입력',
    'Search or enter a URL...': '검색 또는 URL 입력...',
    'Permissions': '권한',
    'Configure what the agent can do in local and remote conversations.': '로컬 및 원격 대화에서 에이전트가 수행할 수 있는 작업을 설정합니다.',
    'Controls permissions for remote conversations.': '원격 대화의 권한을 제어합니다.',
    'Create New Project': '새 프로젝트 생성',
    'Create a project on this computer or remotely.': '이 컴퓨터 또는 원격에서 프로젝트를 생성합니다.',
    "Create a project on a machine you reach over SSH. It opens in that host's own window.": 'SSH로 연결하는 머신에 프로젝트를 생성합니다. 해당 호스트의 별도 창에서 열립니다.',
    'Customize Sidebar': '사이드바 사용자 지정',
    'Updated': '업데이트됨',
    'Seasonal touches': '시즌 효과',
    'Hide Seasonal Touches': '시즌 효과 숨기기',
    'Show Seasonal Touches': '시즌 효과 표시',
    'Hide snow': '눈 숨기기',
    'Show snow': '눈 표시',
    'Small holiday details through Jan 1': '1월 1일까지 소소한 연말연시 디테일을 표시합니다',
    'API Keys': 'API 키',
    'API Key': 'API 키',
    'Gemini API Key': 'Gemini API 키',
    'Change...': '변경...',
    'Change…': '변경...',
    'Select a folder.': '폴더를 선택합니다.',
    'Select a folder': '폴더 선택',
    'Status': '상태',
    'Last Updated': '최근 업데이트',
    'Last Prompt': '최근 프롬프트',
    'Manual Order': '수동 정렬',
    'Archived Only': '보관된 항목만',
    'None': '없음',
    'Auto Pin': '자동 고정',
    'Any time': '전체 기간',
    'Show Automations': '자동화 표시',
    'Show Plugins': '플러그인 표시',
    'Mark All as Read': '모두 읽음으로 표시',
    'Project + Worktree': '프로젝트 + 워크트리',
    'Worktree': '워크트리',
    'Upload to Agent': '에이전트에 업로드',
    'Mark Unread': '읽지 않음으로 표시',
    'Mark Read': '읽음으로 표시',
    'Mark as Unread': '읽지 않음으로 표시',
    'Mark as Read': '읽음으로 표시',
    'Fork in Current Folder': '현재 폴더에서 분기',
    'Fork in New Worktree': '새 워크트리에서 분기',
    'Fork in New Git Worktree': '새 Git 워크트리에서 분기',
    'Settings for conversations outside of projects.': '프로젝트 외 대화에 대한 설정입니다.',
    'Settings for conversations outside of projects': '프로젝트 외 대화에 대한 설정',
    'Are you sure you want to delete this conversation? This action cannot be undone.': '이 대화를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
    'Project already exists': '프로젝트가 이미 존재합니다',
    'Create New': '새로 만들기',
    'Use Existing': '기존 항목 사용',
    'already exists for this folder. Would you like to continue using it or make a new one?': '프로젝트가 이 폴더에 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?',
    'Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.': '메시지를 보내면 대화를 자동으로 고정합니다. 고정 목록을 깔끔하게 유지하려면 필요에 따라 고정을 해제하세요.',
    'Repo': '저장소',
    'Configure global network secrets and environment variables for your remote environments.': '원격 환경에서 사용할 전역 네트워크 보안 키와 환경 변수를 설정합니다.',
    'Network secrets': '네트워크 보안 키',
    '+ Add secret': '+ 보안 키 추가',
    'Add secret': '보안 키 추가',
    'Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.': '환경 내부에는 노출되지 않으며, 허용된 호스트로의 요청에만 프록시를 통해 주입됩니다.',
    'No global network secrets saved yet.': '저장된 전역 네트워크 보안 키가 아직 없습니다.',
    'No project network secrets saved yet.': '저장된 프로젝트 네트워크 보안 키가 아직 없습니다.',
    'No network secrets saved yet.': '저장된 네트워크 보안 키가 아직 없습니다.',
    'Environment variables': '환경 변수',
    '+ Add variable': '+ 변수 추가',
    'Add variable': '변수 추가',
    'Available directly inside your environment. Code running in the environment can read these values.': '환경 내부에서 직접 사용할 수 있으며, 환경에서 실행되는 코드가 이 값을 읽을 수 있습니다.',
    'No global environment variables saved yet.': '저장된 전역 환경 변수가 아직 없습니다.',
    'No project environment variables saved yet.': '저장된 프로젝트 환경 변수가 아직 없습니다.',
    'No environment variables saved yet.': '저장된 환경 변수가 아직 없습니다.',
    'Welcome to Antigravity!': 'Antigravity에 오신 것을 환영합니다!',
    'Welcome to Antigravity': 'Antigravity에 오신 것을 환영합니다',
    'Copy sign-in link': '로그인 링크 복사',
    'Trouble signing in? Enter authorization code': '로그인에 문제가 있나요? 인증 코드 입력',
    'Use Business Account': '비즈니스 계정 사용',
    'Having trouble signing in?': '로그인에 문제가 있나요?',
    'There was an unexpected issue setting up your account.': '계정을 설정하는 중 예기치 않은 문제가 발생했습니다.',
    'Continue with different account': '다른 계정으로 계속',
    'Invalid Media': '잘못된 미디어',
    'Maximum number of attachments reached': '최대 첨부 파일 개수에 도달했습니다',
    'Maximum number of attachments reached.': '최대 첨부 파일 개수에 도달했습니다.',
    'Start Voice mode': '음성 모드 시작',
    'Stop Voice mode': '음성 모드 중지',
    'End Voice mode': '음성 모드 종료',
    'Record Audio': '음성 녹음',
    'Record Audio Ctrl+M': '음성 녹음 Ctrl+M',
    'Permissions cannot be changed while the agent is running': '에이전트가 실행 중일 때는 권한을 변경할 수 없습니다',
    'Permissions cannot be changed while the agent is running.': '에이전트가 실행 중일 때는 권한을 변경할 수 없습니다.',
    'Applies to /btw and messages sent after this turn': '/btw 및 이번 턴 이후에 보내는 메시지에 적용됩니다',
    'Applies to /btw and messages sent after this turn.': '/btw 및 이번 턴 이후에 보내는 메시지에 적용됩니다.',
    'Higher limits on AI Ultra': 'AI Ultra에서 더 높은 한도 제공',
    'Upgrade to AI Ultra': 'AI Ultra로 업그레이드',
    'Offloads routine steps to a faster executor. Same quality, fewer tokens used.': '반복적인 단계를 더 빠른 실행기에 위임합니다. 동일한 품질로 토큰 사용량을 줄입니다.',
    'For most deep reasoning and complex problems': '대부분의 심층 추론 및 복잡한 문제에 적합',
    'For most deep reasoning and complex problems.': '대부분의 심층 추론 및 복잡한 문제에 적합합니다.',
    'For your hardest, long-horizon tasks': '가장 어려운 장기 작업에 적합',
    'For your hardest, long-horizon tasks.': '가장 어려운 장기 작업에 적합합니다.',
    'Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.': '모델이 응답하기 전에 추론에 사용하는 시간과 할당량을 제어합니다. 수준이 높을수록 어려운 문제의 정확도가 향상되지만 응답 속도가 느려지고 할당량 사용이 늘어납니다.',
    'Select Project': '프로젝트 선택',
    'Work in a New Worktree': '새 워크트리에서 작업',
    'Keeps your checkout untouched': '현재 체크아웃을 그대로 유지합니다',
    'Keeps your checkout untouched.': '현재 체크아웃을 그대로 유지합니다.',
    'Leave a comment': '댓글 남기기',
    'Leave a comment...': '댓글 남기기...',
    'Commented on:': '댓글 남김:',
    'Commented on': '댓글 남김',
    'Comment': '댓글',
    'Comments': '댓글',
    'Good response': '좋은 응답',
    'Bad response': '아쉬운 응답',
    "Auto needs the terminal sandbox, which isn't available on this host.": '자동 모드를 사용하려면 터미널 샌드박스가 필요하지만, 이 호스트에서는 사용할 수 없습니다.',
    "Auto needs the terminal sandbox, which isn't available on this host": '자동 모드를 사용하려면 터미널 샌드박스가 필요하지만, 이 호스트에서는 사용할 수 없습니다',
  };

  const BUILTIN_PLACEHOLDERS = {
    'Ask a question, describe a task, or use / for commands': '질문하거나 작업을 설명하세요 (명령어: /)',
    'Ask anything, @ to mention, / for actions': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Ask anything, @ to mention, / for commands': '무엇이든 물어보세요 (@ 멘션, / 명령어)',
    'Search...': '검색...',
    'Search shortcuts...': '단축키 검색...',
    'Search shortcuts…': '단축키 검색...',
    'Search or enter a URL': '검색 또는 URL 입력',
    'Search or enter a URL...': '검색 또는 URL 입력...',
    'Enter API key': 'API 키 입력',
    'Enter API key...': 'API 키 입력...',
    'Filter...': '필터...',
    'Type a message...': '메시지를 입력하세요...',
    'Leave a comment': '댓글 남기기',
    'Leave a comment...': '댓글 남기기...',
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
      .replace(/(\d+)\s*months?/gi, '$1개월')
      .replace(/(\d+)\s*mo\b/gi, '$1개월')
      .replace(/(\d+)\s*weeks?/gi, '$1주')
      .replace(/(\d+)\s*days?/gi, '$1일')
      .replace(/(\d+)\s*hours?/gi, '$1시간')
      .replace(/(\d+)\s*hrs?/gi, '$1시간')
      .replace(/(\d+)\s*minutes?/gi, '$1분')
      .replace(/(\d+)\s*mins?/gi, '$1분')
      .replace(/(\d+)\s*seconds?/gi, '$1초')
      .replace(/(\d+)\s*secs?/gi, '$1초')
      .replace(/(\d+)\s*w\b/gi, '$1주')
      .replace(/(\d+)\s*d\b/gi, '$1일')
      .replace(/(\d+)\s*h\b/gi, '$1시간')
      .replace(/(\d+)\s*m\b/gi, '$1분')
      .replace(/(\d+)\s*s\b/gi, '$1초')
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
      regex: /^Worked for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 작업함`,
    },
    {
      regex: /^Working for (.*?)$/i,
      replacer: (_, time) => `${formatTimeKo(time)} 동안 작업 중`,
    },
    {
      regex: /^See all\s*\((\d+)\)$/i,
      replacer: (_, n) => `모두 보기 (${n})`,
    },
    {
      regex: /^Maximize Pane\s+(.+)$/i,
      replacer: (_, shortcut) => `패널 최대화 ${shortcut}`,
    },
    {
      regex: /^Restore Pane\s+(.+)$/i,
      replacer: (_, shortcut) => `패널 복원 ${shortcut}`,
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
      regex: /^(\d+)\s+tasks?\s+running$/i,
      replacer: (_, n) => `작업 ${n}개 실행 중`,
    },
    {
      regex: /^No tasks running$/i,
      replacer: () => '실행 중인 작업 없음',
    },
    {
      regex: /^(\d+)\s*([smhdw]|mo|secs?|mins?|hrs?|seconds?|minutes?|hours?|days?|weeks?|months?)\s+ago$/i,
      replacer: (_, n, unit) => `${formatTimeKo(n + unit)} 전`,
    },
    {
      // Agent activity summary chips (e.g. "Explored files, ran command", "Edited 2 files, ran 3 commands")
      regex: /^(?:Explored|Read|Edited|Updated|Created|Deleted|Searched|Ran|Used|Browsed|Opened|Generated|Checked|Listed|Found|Viewed|Wrote|Inspected)\b.+$/i,
      replacer: (full) => {
        const parts = full.split(/\s*,\s*/);
        const mapPart = (p) => {
          const s = p.trim();
          let m;
          if ((m = /^explored\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 탐색` : '파일 탐색';
          if ((m = /^explored\s+(?:the\s+)?codebase$/i.exec(s))) return '코드베이스 탐색';
          if ((m = /^read\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 읽기` : '파일 읽기';
          if ((m = /^viewed\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 확인` : '파일 확인';
          if ((m = /^edited\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 편집` : '파일 편집';
          if ((m = /^updated\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 수정` : '파일 수정';
          if ((m = /^created\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 생성` : '파일 생성';
          if ((m = /^wrote\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 작성` : '파일 작성';
          if ((m = /^deleted\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 삭제` : '파일 삭제';
          if ((m = /^listed\s+(?:(\d+)\s+)?(?:files?|directories|folders?)$/i.exec(s))) return m[1] ? `목록 ${m[1]}개 조회` : '목록 조회';
          if ((m = /^searched\s+(?:the\s+)?web$/i.exec(s))) return '웹 검색';
          if ((m = /^searched\s+(?:(\d+)\s+)?(?:files?|code|codebase)$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 검색` : '파일 검색';
          if ((m = /^ran\s+(?:(\d+)\s+)?commands?$/i.exec(s))) return m[1] ? `명령어 ${m[1]}개 실행` : '명령어 실행';
          if ((m = /^ran\s+(?:(\d+)\s+)?tests?$/i.exec(s))) return m[1] ? `테스트 ${m[1]}개 실행` : '테스트 실행';
          if ((m = /^ran\s+(?:(\d+)\s+)?(?:sub)?agents?$/i.exec(s))) return m[1] ? `에이전트 ${m[1]}개 실행` : '에이전트 실행';
          if ((m = /^ran\s+(?:(\d+)\s+)?workflows?$/i.exec(s))) return m[1] ? `워크플로우 ${m[1]}개 실행` : '워크플로우 실행';
          if ((m = /^used\s+(?:(\d+)\s+)?(?:mcp\s+)?tools?$/i.exec(s))) return m[1] ? `도구 ${m[1]}개 사용` : '도구 사용';
          if ((m = /^browsed\s+(?:the\s+)?web$/i.exec(s))) return '웹 탐색';
          if ((m = /^opened\s+browser$/i.exec(s))) return '브라우저 열기';
          if ((m = /^generated\s+(?:(\d+)\s+)?images?$/i.exec(s))) return m[1] ? `이미지 ${m[1]}개 생성` : '이미지 생성';
          if ((m = /^checked\s+status$/i.exec(s))) return '상태 확인';
          if ((m = /^inspected\s+(?:(\d+)\s+)?files?$/i.exec(s))) return m[1] ? `파일 ${m[1]}개 검사` : '파일 검사';
          return null;
        };
        const mapped = parts.map(mapPart);
        if (mapped.every(Boolean)) return mapped.join(', ');
        return full;
      },
    },
    {
      regex: /^Updated\s+(just now|today|yesterday|어제|오늘|방금\s*전|\d+\s*(?:초|분|시간|일|주|개월)\s*전|(?:오전|오후)\s*\d{1,2}:\d{2}(?::\d{2})?|\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?|\d{4}[./-]\s*\d{1,2}[./-]\s*\d{1,2}\.?|\d{1,2}월\s*\d{1,2}일|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:,\s*\d{4})?|\d+\s*(?:[smhdw]|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?)\s*ago)$/i,
      replacer: (_, rawTime) => {
        const t = rawTime.trim();
        if (/^just now$/i.test(t)) return '방금 업데이트됨';
        if (/^today$/i.test(t)) return '오늘 업데이트됨';
        if (/^yesterday$/i.test(t)) return '어제 업데이트됨';
        if (/^(?:어제|오늘|방금\s*전|\d+\s*(?:초|분|시간|일|주|개월)\s*전)$/.test(t)) return `${t} 업데이트됨`;
        const agoMatch = /^(\d+)\s*([smhdw]|seconds?|minutes?|mins?|hours?|hrs?|days?|weeks?|months?)\s*ago$/i.exec(t);
        if (agoMatch) return `${formatTimeKo(agoMatch[1] + ' ' + agoMatch[2])} 전 업데이트됨`;
        return `업데이트: ${t}`;
      },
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
      regex: /^(\d+)\s+comments?$/i,
      replacer: (_, n) => `댓글 ${n}개`,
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
    // Welcome / empty chat greeting patterns (all 3 rotating home-greeting variants)
    {
      regex: /^Hey\s+there,\s*what should we build today\??$/i,
      replacer: () => '안녕하세요. 오늘은 무엇을 만들어 볼까요?',
    },
    {
      regex: /^Hey\s+(.+?),\s*what should we build today\??$/i,
      replacer: (_, name) => `안녕하세요, ${name.trim()}님. 오늘은 무엇을 만들어 볼까요?`,
    },
    {
      regex: /^Welcome back,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `다시 오셨군요, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Welcome back\.?\s*Where should we pick up\??$/i,
      replacer: () => '다시 오셨군요. 어디서부터 이어갈까요?',
    },
    {
      regex: /^Good to see you,\s*(.+?)\.\s*What(?:'s| is) next\??$/i,
      replacer: (_, name) => `반갑습니다, ${name.trim()}님. 다음은 무엇을 할까요?`,
    },
    {
      regex: /^Good to see you\.?\s*What(?:'s| is) next\??$/i,
      replacer: () => '반갑습니다. 다음은 무엇을 할까요?',
    },
    {
      regex: /^Welcome back,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `다시 오셨군요, ${name.trim()}님.`,
    },
    {
      regex: /^Welcome back[.!]?$/i,
      replacer: () => '다시 오셨군요.',
    },
    {
      regex: /^Where should we pick up\??$/i,
      replacer: () => '어디서부터 이어갈까요?',
    },
    {
      regex: /^Good morning,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 아침입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good afternoon,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 오후입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good evening,\s*(.+?)\.\s*Where should we pick up\??$/i,
      replacer: (_, name) => `좋은 저녁입니다, ${name.trim()}님. 어디서부터 이어갈까요?`,
    },
    {
      regex: /^Good morning,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 아침입니다, ${name.trim()}님.`,
    },
    {
      regex: /^Good afternoon,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 오후입니다, ${name.trim()}님.`,
    },
    {
      regex: /^Good evening,\s*(.+?)[.!]?$/i,
      replacer: (_, name) => `좋은 저녁입니다, ${name.trim()}님.`,
    },
    // Feedback page dynamic patterns
    {
      regex: /^Send feedback as\s+(.+)$/i,
      replacer: (_, email) => `${email.trim()} 계정으로 피드백 보내기`,
    },
    {
      regex: /^Visit\s+(?:Legal Help|법적 도움말)\s+to ask for content changes for legal reasons\.?$/i,
      replacer: () => '법적 도움말에서 법적 사유에 따른 콘텐츠 변경을 요청할 수 있습니다.',
    },
    {
      regex: /^(?:Add|추가)\s+(?:your Google AI Studio key|Google AI Studio 키)\s+to use Gemini models at API pricing for chats on this computer\.?$/i,
      replacer: () => 'Google AI Studio 키를 추가하여 이 컴퓨터의 채팅에서 API 요금으로 Gemini 모델을 사용할 수 있습니다.',
    },
    {
      regex: /^(?:Project|프로젝트)\s+(.+?)\s+already exists for this folder\.\s*Would you like to continue using it or make a new one\??$/i,
      replacer: (_, name) => `이 폴더에 ${name.trim()} 프로젝트가 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?`,
    },
    // Single-node form; the split form (date in its own node) is covered by exact entries in korean_dict.json.
    {
      regex: /^Your plan['’]s baseline quota will refresh on\s+(.+?)\.\s*To continue using this model now, enable AI Credit overages\.?$/i,
      replacer: (_, date) => `플랜의 기본 할당량은 ${date.trim()}에 다시 채워집니다. 지금 이 모델을 계속 사용하려면 AI 크레딧 초과 사용을 허용하세요.`,
    },
    // Network / DNS error dynamic patterns
    {
      regex: /^(?:failed to get load code assist response:\s*)?(?:Get|Post|Put|Delete|Patch|Head)\s+"([^"]+)":\s*dial tcp:\s*lookup\s+([^:\s]+):\s*(?:getaddrinfow:\s*The requested name is valid, but no data of the requested type was found\.?|no such host\.?)$/i,
      replacer: (_, _url, host) => `서버(${host})에 연결할 수 없습니다. 인터넷 연결 또는 DNS 설정을 확인해 주세요.`,
    },
    {
      regex: /^failed to get load code assist response:\s*(.+)$/i,
      replacer: (_, detail) => `코드 어시스트 응답을 불러오지 못했습니다: ${detail}`,
    },
    // Marketplace & list dynamic patterns
    {
      regex: /^\+?\s*(?:See|Show)\s+(\d+)\s+more$/i,
      replacer: (_, n) => `${n}개 더 보기`,
    },
    {
      regex: /^See more in\s+(.+)$/i,
      replacer: (_, cat) => {
        const clean = cat.trim();
        return `${lookupExact(clean) || clean} 더 보기`;
      },
    },
    {
      regex: /^See less in\s+(.+)$/i,
      replacer: (_, cat) => {
        const clean = cat.trim();
        return `${lookupExact(clean) || clean} 접기`;
      },
    },
    {
      regex: /^Plugins in\s+(.+)$/i,
      replacer: (_, cat) => {
        const clean = cat.trim();
        return `${lookupExact(clean) || clean} 플러그인`;
      },
    },
    {
      regex: /^Details for\s+(.+)$/i,
      replacer: (_, name) => `${name.trim()} 상세 정보`,
    },
    {
      regex: /^Screenshot for\s+(.+)$/i,
      replacer: (_, name) => `${name.trim()} 스크린샷`,
    },
    {
      regex: /^Blocked:\s*(.+)$/i,
      replacer: (_, reason) => {
        const clean = reason.trim();
        return `차단됨: ${lookupExact(clean) || clean}`;
      },
    },
    {
      regex: /^Build applications and shell workflows with the Gemini Interactions API,[\s\S]*$/i,
      replacer: () => '텍스트·이미지·동영상·음성·음악 생성과 에이전트 앱을 개발하는 Gemini API(Interactions, Decisions, Live API, Genie 4, CLI)를 제공합니다.',
    },
    {
      regex: /^Robotics skills for any robot: 3D perception,[\s\S]*$/i,
      replacer: () => '3D 인식, 충돌 없는 모션 플래닝, 비주얼 서보잉, sim2real, MuJoCo 시뮬레이션 등 로봇 개발을 위한 스킬을 제공합니다.',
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
        const out = trimmed.replace(pat.regex, pat.replacer);
        if (out && out !== trimmed) return out;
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
  //    Supports per-model / per-group automatic switching when active model changes.
  //    Zero window.fetch interception, Zero opening Settings, Zero body scraping!
  // ---------------------------------------------------------------------------
  const QUOTA_SOURCE_PRIORITY = {
    'redux-models': 1,
    'dom-panel': 2,
    'redux-summary': 3,
  };

  const MODEL_NAME_REGEX = /(?:gemini|claude|gpt|opus|sonnet|haiku|deepseek|grok|llama|qwen|mistral|\bo[134](?:-mini|-pro)?\b)/i;

  let quotaState = loadCachedQuota();
  let reduxStoreRef = null;
  let cloudCodeServiceRef = null;
  let reduxUnsub = null;
  let lastActiveModelSig = '';
  let lastCloudQuotaFetchAt = 0;
  let quotaFetchInFlight = false;
  const quotaListeners = new Set();

  function detectModelFamilies(text) {
    const families = new Set();
    if (!text) return families;
    const s = String(text).toLowerCase();
    if (/claude|sonnet|opus|haiku/.test(s)) families.add('claude');
    if (/\bgpt\b|gpt-|openai|chatgpt|\bo1\b|\bo3\b|\bo4\b|codex/.test(s)) families.add('gpt');
    if (/gemini|neon/.test(s)) families.add('gemini');
    if (/deepseek/.test(s)) families.add('deepseek');
    if (/grok/.test(s)) families.add('grok');
    if (/llama/.test(s)) families.add('llama');
    if (/qwen/.test(s)) families.add('qwen');
    if (/mistral/.test(s)) families.add('mistral');
    return families;
  }

  function detectModelFamily(text) {
    const fams = detectModelFamilies(text);
    const first = fams.values().next();
    return first.done ? null : first.value;
  }

  // Only Gemini quota is shown; Claude/GPT groups are dropped everywhere.
  function isGeminiGroup(g) {
    if (!g) return false;
    return /gemini/i.test(g.label || [g.key].concat(g.modelIds || []).join(' '));
  }

  function extractModelTokens(text) {
    if (!text) return [];
    const cleaned = String(text)
      .toLowerCase()
      .replace(/[()[\]{},/|]+/g, ' ')
      .replace(/[^a-z0-9.\-+_\s]/g, ' ');
    const stop = new Set(['model', 'models', 'limit', 'quota', 'usage', 'low', 'medium', 'high', 'default', 'preview', 'new', 'beta', 'thinking']);
    return cleaned
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !stop.has(t));
  }

  function formatShortModelBadge(rawLabel) {
    if (!rawLabel) return '';
    let s = String(rawLabel)
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return '';
    // Keep concise readable name for sidebar header badge
    if (s.length > 18) {
      const parts = s.split(/\s+/);
      if (parts.length >= 2) {
        const two = parts.slice(0, 2).join(' ');
        if (two.length <= 18) return two;
      }
      return s.slice(0, 17).trim() + '…';
    }
    return s;
  }

  function sanitizeQuotaEntry(entry, now) {
    if (!entry || typeof entry.pct !== 'number' || !Number.isFinite(entry.pct)) return null;
    let pct = Math.max(0, Math.min(100, Math.round(entry.pct)));
    let resetAt = typeof entry.resetAt === 'number' && Number.isFinite(entry.resetAt) ? entry.resetAt : null;
    if (resetAt !== null && resetAt <= now) {
      pct = 100;
      resetAt = null;
    }
    return { pct, resetAt };
  }

  function sanitizeQuotaGroup(g, now, age) {
    if (!g || typeof g !== 'object' || !isGeminiGroup(g)) return null;
    const dailyRaw = age < 6 * 3600000 ? sanitizeQuotaEntry(g.daily, now) : null;
    let weeklyRaw = sanitizeQuotaEntry(g.weekly, now);
    if (weeklyRaw && !weeklyRaw.resetAt && age > 24 * 3600000) {
      weeklyRaw = null;
    }
    if (!dailyRaw && !weeklyRaw) return null;
    const label = typeof g.label === 'string' ? g.label.trim() : '';
    const key = typeof g.key === 'string' && g.key ? g.key : (label ? label.toLowerCase() : 'default');
    const modelIds = Array.isArray(g.modelIds)
      ? g.modelIds.filter((x) => typeof x === 'string' && x.trim()).slice(0, 40)
      : [];
    return {
      key,
      label,
      modelIds,
      daily: dailyRaw,
      weekly: weeklyRaw,
    };
  }

  function parseCachedQuotaObj(parsed, now) {
    if (!parsed || typeof parsed !== 'object' || !parsed.updatedAt) return null;
    const age = now - parsed.updatedAt;
    if (!Number.isFinite(age) || age < -300000 || age > 7 * 86400000) return null;
    // Top-level daily/weekly of old caches may come from Claude/GPT, so rebuild them from Gemini groups only.
    const groups = Array.isArray(parsed.groups)
      ? parsed.groups.map((g) => sanitizeQuotaGroup(g, now, age)).filter(Boolean)
      : [];
    if (groups.length === 0) return null;
    const agg = aggregateTightestAcrossGroups(groups);
    return {
      daily: agg.daily,
      weekly: agg.weekly,
      groups,
      activeGroupKey: typeof parsed.activeGroupKey === 'string' ? parsed.activeGroupKey : null,
      activeModelLabel: typeof parsed.activeModelLabel === 'string' ? parsed.activeModelLabel : null,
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
    return best || {
      daily: null,
      weekly: null,
      groups: [],
      activeGroupKey: null,
      activeModelLabel: null,
      updatedAt: 0,
      source: null,
    };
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
            const needGroups = (!quotaState.groups || quotaState.groups.length === 0) && parsed.groups && parsed.groups.length > 0;
            if (needDaily || needWeekly || needGroups) {
              const nextGroups = (quotaState.groups && quotaState.groups.length > 0) ? quotaState.groups : parsed.groups;
              quotaState = {
                daily: quotaState.daily || parsed.daily,
                weekly: quotaState.weekly || parsed.weekly,
                groups: nextGroups || [],
                activeGroupKey: quotaState.activeGroupKey || parsed.activeGroupKey || null,
                activeModelLabel: quotaState.activeModelLabel || parsed.activeModelLabel || null,
                updatedAt: Math.max(quotaState.updatedAt || 0, parsed.updatedAt || 0),
                source: quotaState.source || parsed.source,
              };
              if (quotaState.groups.length > 0) {
                recomputeActiveQuotaForCurrentModel(reduxStoreRef, true);
              } else {
                quotaListeners.forEach((fn) => {
                  try { fn(quotaState); } catch (_e) {}
                });
              }
            }
          })
          .catch(() => {});
      }
    } catch (_e) {}
  }

  function mergeQuotaEntry(incoming, existing, allowClearReset, now) {
    if (!incoming) return existing || null;
    let pct = Math.max(0, Math.min(100, Math.round(incoming.pct)));
    let resetAt = typeof incoming.resetAt === 'number' && Number.isFinite(incoming.resetAt) ? incoming.resetAt : null;
    if (resetAt !== null && resetAt <= now) {
      pct = 100;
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

  function mergeQuotaGroups(incomingGroups, existingGroups, allowClearReset, now) {
    if (!Array.isArray(incomingGroups) || incomingGroups.length === 0) {
      return Array.isArray(existingGroups) ? existingGroups : [];
    }
    const existingByKey = new Map();
    if (Array.isArray(existingGroups)) {
      for (let i = 0; i < existingGroups.length; i++) {
        const eg = existingGroups[i];
        if (eg && eg.key) existingByKey.set(eg.key, eg);
      }
    }
    const merged = [];
    for (let i = 0; i < incomingGroups.length; i++) {
      const g = incomingGroups[i];
      if (!g) continue;
      const prev = existingByKey.get(g.key) || null;
      const daily = mergeQuotaEntry(g.daily, prev ? prev.daily : null, allowClearReset, now);
      const weekly = mergeQuotaEntry(g.weekly, prev ? prev.weekly : null, allowClearReset, now);
      if (!daily && !weekly) continue;
      const idSet = new Set();
      if (prev && Array.isArray(prev.modelIds)) prev.modelIds.forEach((id) => idSet.add(id));
      if (Array.isArray(g.modelIds)) g.modelIds.forEach((id) => idSet.add(id));
      merged.push({
        key: g.key || (g.label ? g.label.toLowerCase() : 'group-' + i),
        label: g.label || (prev && prev.label) || '',
        modelIds: Array.from(idSet).slice(0, 40),
        daily,
        weekly,
      });
    }
    return merged;
  }

  function aggregateTightestAcrossGroups(groups) {
    let daily = null;
    let weekly = null;
    if (!Array.isArray(groups)) return { daily: null, weekly: null };
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g) continue;
      if (g.daily) daily = pickTighter(daily, g.daily);
      if (g.weekly) weekly = pickTighter(weekly, g.weekly);
    }
    return { daily, weekly };
  }

  function collectModelLabelMapFromState(st) {
    const map = new Map();
    if (!st || typeof st !== 'object') return map;
    const sliceValues = Object.values(st);
    for (let i = 0; i < sliceValues.length; i++) {
      const sl = sliceValues[i];
      const configs =
        (sl && sl.cascadeModelConfigData && sl.cascadeModelConfigData.clientModelConfigs) ||
        (sl && sl.userStatus && sl.userStatus.cascadeModelConfigData && sl.userStatus.cascadeModelConfigData.clientModelConfigs);
      if (!Array.isArray(configs)) continue;
      for (let j = 0; j < configs.length; j++) {
        const c = configs[j];
        if (!c || typeof c !== 'object') continue;
        const label = c.label || c.displayName || c.display_name || c.name || '';
        const ids = [
          c.modelOrAlias && c.modelOrAlias.model,
          c.modelOrAlias && c.modelOrAlias.alias,
          c.model,
          c.modelId,
          c.model_id,
          c.id,
        ].filter((v) => v !== undefined && v !== null && String(v).trim() !== '');
        if (label) {
          for (let k = 0; k < ids.length; k++) {
            map.set(String(ids[k]), String(label));
          }
        }
      }
    }
    return map;
  }

  function extractModelStringFromValue(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'string') {
      const t = val.trim();
      return t && t.length <= 120 ? t : null;
    }
    if (typeof val === 'number' && Number.isFinite(val)) {
      return String(val);
    }
    if (typeof val === 'object') {
      const cand =
        val.model ||
        val.alias ||
        val.modelId ||
        val.model_id ||
        val.id ||
        val.label ||
        val.displayName ||
        val.display_name ||
        val.name ||
        val.value;
      if (typeof cand === 'string' && cand.trim()) return cand.trim();
      if (typeof cand === 'number' && Number.isFinite(cand)) return String(cand);
    }
    return null;
  }

  function detectActiveModelFromRedux(store) {
    if (!store || typeof store.getState !== 'function') return null;
    try {
      const st = store.getState();
      if (!st || typeof st !== 'object') return null;
      const labelMap = collectModelLabelMapFromState(st);
      const TARGET_KEYS = [
        'selectedModel',
        'activeModel',
        'currentModel',
        'requestedModel',
        'modelSelection',
        'selectedModelId',
        'activeModelId',
        'cascadeModel',
        'modelOrAlias',
        'defaultModel',
      ];
      const visited = new Set();
      let bestRawId = null;
      let bestLabel = null;

      function scan(obj, depth) {
        if (!obj || typeof obj !== 'object' || depth > 3 || visited.has(obj)) return;
        visited.add(obj);
        if (Array.isArray(obj)) return;
        for (let k = 0; k < TARGET_KEYS.length; k++) {
          const key = TARGET_KEYS[k];
          if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key]) {
            const v = obj[key];
            const raw = extractModelStringFromValue(v);
            if (!raw) continue;
            const mapped = labelMap.get(raw) || null;
            const objLabel =
              v && typeof v === 'object'
                ? v.label || v.displayName || v.display_name || v.name || null
                : null;
            const resolvedLabel = mapped || objLabel || (MODEL_NAME_REGEX.test(raw) ? raw : null);
            if (resolvedLabel) {
              bestRawId = raw;
              bestLabel = String(resolvedLabel);
              return;
            }
            if (!bestRawId) bestRawId = raw;
          }
        }
        const keys = Object.keys(obj);
        for (let i = 0; i < keys.length && i < 50; i++) {
          const k = keys[i];
          if (k === 'queries' || k === 'mutations' || k === 'subscriptions' || k === 'clientModelConfigs') continue;
          const child = obj[k];
          if (child && typeof child === 'object' && !Array.isArray(child)) {
            scan(child, depth + 1);
            if (bestLabel) return;
          }
        }
      }

      scan(st, 0);
      if (!bestRawId && !bestLabel) return null;
      const displayName = bestLabel || bestRawId || '';
      return {
        rawId: bestRawId || displayName,
        displayName,
        family: detectModelFamily(displayName) || detectModelFamily(bestRawId),
        source: 'redux',
      };
    } catch (_e) {
      return null;
    }
  }

  function readOrigTextContent(el) {
    if (!el) return '';
    try {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let out = '';
      let n;
      while ((n = walker.nextNode())) {
        const val =
          typeof originalTextMap !== 'undefined' &&
          typeof lastTranslatedMap !== 'undefined' &&
          lastTranslatedMap.get(n) === n.nodeValue &&
          originalTextMap.has(n)
            ? originalTextMap.get(n)
            : n.nodeValue;
        if (val) out += val;
      }
      return out.replace(/\s+/g, ' ').trim();
    } catch (_e) {
      return (el.textContent || '').replace(/\s+/g, ' ').trim();
    }
  }

  function detectActiveModelFromDom() {
    if (!document.body) return null;
    try {
      const vh = window.innerHeight || 800;
      const activeEl = document.activeElement;
      const activePane = activeEl && activeEl.closest ? activeEl.closest('[data-panel-id], [data-pane-id], form') : null;

      // 1. Primary: Official Antigravity model selector trigger (`data-testid="model-selector-trigger"`)
      const officialTriggers = document.querySelectorAll('[data-testid="model-selector-trigger"]');
      let bestOfficialText = null;
      let bestOfficialScore = -1;
      for (let i = 0; i < officialTriggers.length; i++) {
        const el = officialTriggers[i];
        if (!el || el.offsetParent === null) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;

        const attrLabel = (el.getAttribute('data-model-label') || '').replace(/\s+/g, ' ').trim();
        const labelSpan = el.querySelector('[data-testid="model-selector-trigger-label"]');
        const spanText = labelSpan ? readOrigTextContent(labelSpan) : '';
        const txt = attrLabel || spanText || readOrigTextContent(el);
        if (!txt) continue;

        let sc = 200;
        if (rect.top > vh * 0.45) sc += 40;
        if (activePane && activePane.contains(el)) sc += 80;
        if (attrLabel) sc += 20;

        if (sc > bestOfficialScore) {
          bestOfficialScore = sc;
          bestOfficialText = txt;
        }
      }
      if (bestOfficialText) {
        return {
          rawId: bestOfficialText,
          displayName: bestOfficialText,
          family: detectModelFamily(bestOfficialText),
          families: Array.from(detectModelFamilies(bestOfficialText)),
          source: 'dom-trigger',
          score: bestOfficialScore,
        };
      }

      // 2. Fallback heuristic scan across composer buttons
      const candidates = document.querySelectorAll(
        'button, [role="button"], [role="combobox"], [aria-haspopup="listbox"], [aria-haspopup="menu"]'
      );
      let bestText = null;
      let bestScore = 0;

      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (!el || el.offsetParent === null) continue;
        if (
          el.closest(
            '#ag-sidebar-native-widget, [data-testid="model-quota-panel"], [data-testid="model-selector-orchestrator"], [role="menu"], [role="listbox"], [role="option"], [role="menuitem"], nav, aside'
          )
        ) {
          continue;
        }
        const tid = (el.getAttribute('data-testid') || '').toLowerCase();
        if (tid === 'model-selector-orchestrator' || tid === 'model-selector-orchestrator-model') continue;

        const txt = readOrigTextContent(el);
        if (!txt || txt.length < 3 || txt.length > 52) continue;
        if (!MODEL_NAME_REGEX.test(txt)) continue;

        let score = 10;
        const meta = [
          tid,
          el.getAttribute('aria-label') || '',
          el.getAttribute('title') || '',
        ]
          .join(' ')
          .toLowerCase();
        if (/model|모델/.test(meta)) score += 50;
        if (el.hasAttribute('aria-haspopup') || el.getAttribute('role') === 'combobox') score += 25;

        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (rect.top > vh * 0.45) score += 35;
        if (activePane && activePane.contains(el)) score += 30;

        // Strong signal: button lives inside or next to the chat composer (textarea / contenteditable)
        let p = el.parentElement;
        for (let step = 0; step < 5 && p && p !== document.body; step++) {
          if (p.querySelector('textarea, [contenteditable="true"]')) {
            score += 45;
            break;
          }
          p = p.parentElement;
        }

        if (txt.length <= 36) score += 10;

        if (score > bestScore) {
          bestScore = score;
          bestText = txt;
        }
      }

      if (bestText && bestScore >= 40) {
        return {
          rawId: bestText,
          displayName: bestText,
          family: detectModelFamily(bestText),
          families: Array.from(detectModelFamilies(bestText)),
          source: 'dom',
          score: bestScore,
        };
      }
    } catch (_e) {}
    return null;
  }

  function detectActiveModel(store) {
    const domModel = detectActiveModelFromDom();
    const reduxModel = detectActiveModelFromRedux(store || reduxStoreRef);

    if (domModel && reduxModel) {
      // Prefer the visible composer DOM selector (always tracks current active conversation),
      // while attaching Redux rawId if both belong to the same model family.
      const sameFamily = !domModel.family || !reduxModel.family || domModel.family === reduxModel.family;
      return {
        rawId: sameFamily ? reduxModel.rawId : domModel.rawId,
        displayName: domModel.displayName,
        family: domModel.family || reduxModel.family,
      };
    }
    return domModel || reduxModel || null;
  }

  function scoreGroupMatch(group, activeModel) {
    if (!group || !activeModel) return 0;
    const rawIdLower = (activeModel.rawId || '').toLowerCase();
    const displayLower = (activeModel.displayName || '').toLowerCase();
    const activeFamilies = detectModelFamilies(displayLower + ' ' + rawIdLower);
    if (activeModel.family) activeFamilies.add(activeModel.family);
    const primaryFamily = activeModel.family || detectModelFamily(displayLower) || detectModelFamily(rawIdLower);

    const groupLabelLower = (group.label || '').toLowerCase();
    const groupIdsLower = Array.isArray(group.modelIds) ? group.modelIds.map((x) => String(x).toLowerCase()) : [];
    const groupSearch = [group.key || '', groupLabelLower, ...groupIdsLower].join(' ');
    const groupFamilies = detectModelFamilies(groupSearch);

    let score = 0;

    // 1. Exact ID / model name match inside group.modelIds
    for (let i = 0; i < groupIdsLower.length; i++) {
      const gid = groupIdsLower[i];
      if (!gid) continue;
      if (rawIdLower && gid === rawIdLower) {
        score += 120;
        break;
      }
      if (displayLower && (gid === displayLower || gid.includes(displayLower) || displayLower.includes(gid))) {
        score += 90;
        break;
      }
    }

    // 2. Direct label containment
    if (groupLabelLower && displayLower) {
      if (groupLabelLower === displayLower) score += 100;
      else if (displayLower.includes(groupLabelLower) || groupLabelLower.includes(displayLower)) score += 70;
    }

    // 3. Multi-family intersection (handles combined groups like "Claude and GPT models")
    if (activeFamilies.size > 0 && groupFamilies.size > 0) {
      let hasIntersection = false;
      activeFamilies.forEach((fam) => {
        if (groupFamilies.has(fam)) hasIntersection = true;
      });
      if (hasIntersection) {
        score += 50;
      } else {
        return -100;
      }
    } else if (primaryFamily && groupSearch.includes(primaryFamily)) {
      score += 50;
    }

    // 4. Token overlap (pro vs flash vs neon vs opus vs sonnet vs oss, version numbers)
    const activeTokens = extractModelTokens(displayLower);
    const groupTokens = new Set(extractModelTokens(groupSearch));
    for (let i = 0; i < activeTokens.length; i++) {
      if (groupTokens.has(activeTokens[i])) {
        score += 20;
      }
    }

    // 5. Penalize conflicting sub-tier within the same family (e.g. Flash active vs Pro-only group)
    if (primaryFamily === 'gemini') {
      const activeIsFlash = /\bflash\b/.test(displayLower);
      const activeIsPro = /\bpro\b/.test(displayLower);
      const groupHasFlash = /\bflash\b/.test(groupSearch);
      const groupHasPro = /\bpro\b/.test(groupSearch);
      if (activeIsFlash && groupHasPro && !groupHasFlash) score -= 35;
      if (activeIsPro && groupHasFlash && !groupHasPro) score -= 35;
    } else if (primaryFamily === 'claude') {
      const activeIsOpus = /\bopus\b/.test(displayLower);
      const activeIsSonnet = /\bsonnet\b/.test(displayLower);
      const groupHasOpus = /\bopus\b/.test(groupSearch);
      const groupHasSonnet = /\bsonnet\b/.test(groupSearch);
      if (activeIsOpus && groupHasSonnet && !groupHasOpus) score -= 25;
      if (activeIsSonnet && groupHasOpus && !groupHasSonnet) score -= 25;
    }

    return score;
  }

  function resolveActiveQuotaFromGroups(groups, activeModel) {
    if (!Array.isArray(groups) || groups.length === 0) return null;

    if (activeModel && groups.length > 0) {
      let bestGroup = null;
      let bestScore = 0;
      for (let i = 0; i < groups.length; i++) {
        const sc = scoreGroupMatch(groups[i], activeModel);
        if (sc > bestScore) {
          bestScore = sc;
          bestGroup = groups[i];
        }
      }
      if (bestGroup && bestScore > 0) {
        const badgeSource = activeModel.displayName || bestGroup.label || '';
        return {
          daily: bestGroup.daily || null,
          weekly: bestGroup.weekly || null,
          activeGroupKey: bestGroup.key || null,
          activeModelLabel: groups.length > 1 || badgeSource ? formatShortModelBadge(badgeSource) : null,
        };
      }
    }

    // Fallback when no active model is detected or no group matches
    const agg = aggregateTightestAcrossGroups(groups);
    return {
      daily: agg.daily,
      weekly: agg.weekly,
      activeGroupKey: groups[0] && groups[0].key ? groups[0].key : null,
      activeModelLabel: activeModel && activeModel.displayName ? formatShortModelBadge(activeModel.displayName) : null,
    };
  }

  function persistQuotaState(stateObj) {
    try {
      localStorage.setItem(STORAGE_USAGE_KEY, JSON.stringify(stateObj));
    } catch (_e) {}
    try {
      if (window.__agI18nBridge && typeof window.__agI18nBridge.saveQuotaCache === 'function') {
        window.__agI18nBridge.saveQuotaCache(stateObj).catch(() => {});
      }
    } catch (_e) {}
  }

  function recomputeActiveQuotaForCurrentModel(store, forceNotify) {
    if (!SHOW_USAGE_WIDGET) return false;
    const activeModel = detectActiveModel(store || reduxStoreRef);
    const sig = activeModel ? `${activeModel.rawId || ''}|${activeModel.displayName || ''}` : '';
    if (!forceNotify && sig === lastActiveModelSig) return false;
    lastActiveModelSig = sig;

    if (!quotaState.groups || quotaState.groups.length === 0) {
      const nextLabel = activeModel && activeModel.displayName ? formatShortModelBadge(activeModel.displayName) : quotaState.activeModelLabel;
      if (nextLabel !== quotaState.activeModelLabel) {
        quotaState = { ...quotaState, activeModelLabel: nextLabel || null };
        quotaListeners.forEach((fn) => {
          try { fn(quotaState); } catch (_e) {}
        });
        return true;
      }
      return false;
    }

    const resolved = resolveActiveQuotaFromGroups(quotaState.groups, activeModel);
    if (!resolved) return false;

    const sameDaily = isQuotaEntryEquivalent(resolved.daily, quotaState.daily);
    const sameWeekly = isQuotaEntryEquivalent(resolved.weekly, quotaState.weekly);
    const sameLabel = (resolved.activeModelLabel || null) === (quotaState.activeModelLabel || null);
    const sameKey = (resolved.activeGroupKey || null) === (quotaState.activeGroupKey || null);

    if (sameDaily && sameWeekly && sameLabel && sameKey && !forceNotify) {
      return false;
    }

    quotaState = {
      ...quotaState,
      daily: resolved.daily,
      weekly: resolved.weekly,
      activeGroupKey: resolved.activeGroupKey,
      activeModelLabel: resolved.activeModelLabel,
    };
    persistQuotaState(quotaState);
    quotaListeners.forEach((fn) => {
      try { fn(quotaState); } catch (_e) {}
    });
    return true;
  }

  function saveQuotaState(source, groups) {
    // Every quota source routes through here: keep Gemini groups only.
    const geminiGroups = Array.isArray(groups) ? groups.filter(isGeminiGroup) : [];
    if (geminiGroups.length === 0) return;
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
    const nextGroups = mergeQuotaGroups(geminiGroups, quotaState.groups, allowClearReset, now);

    const activeModel = detectActiveModel(reduxStoreRef);
    if (activeModel) {
      lastActiveModelSig = `${activeModel.rawId || ''}|${activeModel.displayName || ''}`;
    }

    const resolved = resolveActiveQuotaFromGroups(nextGroups, activeModel);
    if (!resolved) return;
    const nextDaily = resolved.daily;
    const nextWeekly = resolved.weekly;
    const nextGroupKey = resolved.activeGroupKey;
    const nextModelLabel = resolved.activeModelLabel;

    const sameDaily = isQuotaEntryEquivalent(nextDaily, quotaState.daily);
    const sameWeekly = isQuotaEntryEquivalent(nextWeekly, quotaState.weekly);
    const sameLabel = (nextModelLabel || null) === (quotaState.activeModelLabel || null);
    const sameKey = (nextGroupKey || null) === (quotaState.activeGroupKey || null);
    const prevGroupsLen = Array.isArray(quotaState.groups) ? quotaState.groups.length : 0;

    quotaState = {
      daily: nextDaily,
      weekly: nextWeekly,
      groups: nextGroups,
      activeGroupKey: nextGroupKey,
      activeModelLabel: nextModelLabel,
      updatedAt: now,
      source: source || quotaState.source,
    };

    persistQuotaState(quotaState);

    if (!sameDaily || !sameWeekly || !sameLabel || !sameKey || nextGroups.length !== prevGroupsLen) {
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

  function collectStringsFromModelList(arr, outSet) {
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < arr.length; i++) {
      const item = arr[i];
      if (!item) continue;
      if (typeof item === 'string') {
        const t = item.trim();
        if (t) outSet.add(t);
      } else if (typeof item === 'number' && Number.isFinite(item)) {
        outSet.add(String(item));
      } else if (typeof item === 'object') {
        const fields = [
          item.label,
          item.displayName,
          item.display_name,
          item.name,
          item.model,
          item.alias,
          item.modelId,
          item.model_id,
          item.id,
          item.modelOrAlias && item.modelOrAlias.model,
          item.modelOrAlias && item.modelOrAlias.alias,
        ];
        for (let f = 0; f < fields.length; f++) {
          if (fields[f] !== undefined && fields[f] !== null && String(fields[f]).trim()) {
            outSet.add(String(fields[f]).trim());
          }
        }
      }
    }
  }

  function extractDailyWeeklyFromBuckets(buckets, now) {
    let daily = null;
    let weekly = null;
    if (!Array.isArray(buckets)) return { daily, weekly };

    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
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

      let pct = Math.max(0, Math.min(100, Math.round(frac * 100)));
      let resetAt = parseTimestampMs(b.resetTime || b.reset_time);
      if (resetAt !== null && resetAt <= now) {
        pct = 100;
        resetAt = null;
      }
      const winRaw = typeof b.window === 'string' ? b.window.trim().toLowerCase() : '';
      const kindStr = [
        winRaw,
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

      const isWeeklyWin = winRaw === 'weekly' || winRaw === '7d' || winRaw === '1w' || winRaw === '168h';
      const isDailyWin = winRaw === 'daily' || /^(?:1|2|3|4|5|6|8|12|24)h$/.test(winRaw) || winRaw === '1d';

      if (isWeeklyWin || (!isDailyWin && /week|주간|7\s*d|7\s*day|1\s*w|168\s*h/.test(kindStr))) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else if (isDailyWin || /daily|일일|5\s*h|five\s*hour|5시간|24\s*h|1\s*d|\b\d+\s*h\b|hour/.test(kindStr)) {
        daily = pickTighter(daily, { pct, resetAt });
      } else if (resetAt && resetAt - now > 36 * 3600000) {
        weekly = pickTighter(weekly, { pct, resetAt });
      } else {
        daily = pickTighter(daily, { pct, resetAt });
      }
    }

    return { daily, weekly };
  }

  function extractDailyWeeklyFromQuotaData(data, modelLabelMap) {
    if (!data || typeof data !== 'object') return null;
    const now = Date.now();
    const groups = [];

    if (Array.isArray(data.groups) && data.groups.length > 0) {
      for (let i = 0; i < data.groups.length; i++) {
        const g = data.groups[i];
        if (!g || !Array.isArray(g.buckets) || g.buckets.length === 0) continue;
        const { daily, weekly } = extractDailyWeeklyFromBuckets(g.buckets, now);
        if (!daily && !weekly) continue;

        const idSet = new Set();
        collectStringsFromModelList(g.modelIds || g.model_ids, idSet);
        collectStringsFromModelList(g.models, idSet);
        collectStringsFromModelList(g.modelConfigs || g.model_configs || g.clientModelConfigs, idSet);
        for (let b = 0; b < g.buckets.length; b++) {
          const bk = g.buckets[b];
          if (!bk) continue;
          collectStringsFromModelList(bk.modelIds || bk.model_ids || bk.models, idSet);
          if (bk.modelId || bk.model_id) idSet.add(String(bk.modelId || bk.model_id));
          if (bk.bucketId || bk.bucket_id) idSet.add(String(bk.bucketId || bk.bucket_id));
          if (bk.displayName || bk.display_name) idSet.add(String(bk.displayName || bk.display_name));
        }

        // Enrich opaque model IDs with human-readable labels from clientModelConfigs
        if (modelLabelMap && modelLabelMap.size > 0) {
          Array.from(idSet).forEach((id) => {
            const mapped = modelLabelMap.get(id);
            if (mapped) idSet.add(mapped);
          });
        }

        const rawLabel =
          g.displayName ||
          g.display_name ||
          g.title ||
          g.name ||
          g.label ||
          g.groupName ||
          g.group_name ||
          '';
        let label = String(rawLabel || '').trim();
        if (!label && idSet.size > 0) {
          const readable = Array.from(idSet).find((x) => MODEL_NAME_REGEX.test(x));
          if (readable) label = readable;
        }
        const rawKey = g.groupId || g.group_id || g.id || label || ('group-' + i);
        groups.push({
          key: String(rawKey).toLowerCase(),
          label,
          modelIds: Array.from(idSet).slice(0, 40),
          daily,
          weekly,
        });
      }
    }

    if (groups.length === 0 && Array.isArray(data.buckets) && data.buckets.length > 0) {
      // Group flat buckets by model/group metadata when present, otherwise single default group
      const byBucketGroup = new Map();
      for (let j = 0; j < data.buckets.length; j++) {
        const bk = data.buckets[j];
        if (!bk || bk.disabled) continue;
        const gLabel =
          bk.groupDisplayName ||
          bk.group_display_name ||
          bk.groupName ||
          bk.group_name ||
          bk.modelDisplayName ||
          bk.model_display_name ||
          bk.modelName ||
          bk.model_name ||
          '';
        const gKey = String(bk.groupId || bk.group_id || bk.modelId || bk.model_id || gLabel || 'default').toLowerCase();
        if (!byBucketGroup.has(gKey)) {
          byBucketGroup.set(gKey, { key: gKey, label: String(gLabel || '').trim(), buckets: [], ids: new Set() });
        }
        const rec = byBucketGroup.get(gKey);
        rec.buckets.push(bk);
        collectStringsFromModelList(bk.modelIds || bk.model_ids || bk.models, rec.ids);
        if (bk.modelId || bk.model_id) rec.ids.add(String(bk.modelId || bk.model_id));
      }
      byBucketGroup.forEach((rec) => {
        const { daily, weekly } = extractDailyWeeklyFromBuckets(rec.buckets, now);
        if (!daily && !weekly) return;
        if (modelLabelMap && modelLabelMap.size > 0) {
          Array.from(rec.ids).forEach((id) => {
            const mapped = modelLabelMap.get(id);
            if (mapped) rec.ids.add(mapped);
          });
        }
        groups.push({
          key: rec.key,
          label: rec.label,
          modelIds: Array.from(rec.ids).slice(0, 40),
          daily,
          weekly,
        });
      });
    }

    return groups.length === 0 ? null : { groups };
  }

  function findReduxStoreFromReactFiber() {
    if (reduxStoreRef && cloudCodeServiceRef) return reduxStoreRef;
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
        while (stack.length > 0 && visited < 800) {
          const f = stack.pop();
          if (!f) continue;
          visited++;
          const val = f.memoizedProps && f.memoizedProps.value;
          if (!reduxStoreRef && val && val.store && typeof val.store.getState === 'function' && typeof val.store.subscribe === 'function') {
            reduxStoreRef = val.store;
          }
          if (!reduxStoreRef && f.memoizedProps && f.memoizedProps.store && typeof f.memoizedProps.store.getState === 'function') {
            reduxStoreRef = f.memoizedProps.store;
          }
          if (
            !cloudCodeServiceRef &&
            val &&
            val.core &&
            val.core.cloudCodeService &&
            typeof val.core.cloudCodeService.retrieveUserQuotaSummary === 'function'
          ) {
            cloudCodeServiceRef = val.core.cloudCodeService;
          }
          if (reduxStoreRef && cloudCodeServiceRef) {
            return reduxStoreRef;
          }
          if (f.child) stack.push(f.child);
          if (f.sibling) stack.push(f.sibling);
        }
      }
    } catch (_e) {}
    return reduxStoreRef;
  }

  function fetchQuotaFromCloudCodeService(force) {
    if (!SHOW_USAGE_WIDGET) return false;
    try {
      if (!cloudCodeServiceRef) {
        findReduxStoreFromReactFiber();
      }
      if (!cloudCodeServiceRef || typeof cloudCodeServiceRef.retrieveUserQuotaSummary !== 'function') {
        return false;
      }
      const now = Date.now();
      if (quotaFetchInFlight) return false;
      if (!force && now - lastCloudQuotaFetchAt < 45000) return false;
      if (
        !force &&
        quotaState &&
        quotaState.source === 'redux-summary' &&
        quotaState.updatedAt &&
        now - quotaState.updatedAt < 90000 &&
        Array.isArray(quotaState.groups) &&
        quotaState.groups.length > 0
      ) {
        return false;
      }
      quotaFetchInFlight = true;
      lastCloudQuotaFetchAt = now;
      Promise.resolve(cloudCodeServiceRef.retrieveUserQuotaSummary(Boolean(force)))
        .then((res) => {
          const payload = res && res.response ? res.response : res;
          if (!payload || typeof payload !== 'object') return;
          const st = reduxStoreRef && typeof reduxStoreRef.getState === 'function' ? reduxStoreRef.getState() : null;
          const labelMap = collectModelLabelMapFromState(st);
          const parsed = extractDailyWeeklyFromQuotaData(payload, labelMap);
          if (parsed) {
            saveQuotaState('redux-summary', parsed.groups);
          }
        })
        .catch(() => {})
        .finally(() => {
          quotaFetchInFlight = false;
        });
      return true;
    } catch (_e) {
      quotaFetchInFlight = false;
      return false;
    }
  }

  function syncQuotaFromReduxStore() {
    if (!SHOW_USAGE_WIDGET) return false;
    try {
      const store = findReduxStoreFromReactFiber();
      if (!store) {
        recomputeActiveQuotaForCurrentModel(null, false);
        return false;
      }

      if (!reduxUnsub && typeof store.subscribe === 'function') {
        let subTimer = null;
        reduxUnsub = store.subscribe(() => {
          if (subTimer) return;
          subTimer = setTimeout(() => {
            subTimer = null;
            if (!readReduxQuotaSlice(store)) {
              recomputeActiveQuotaForCurrentModel(store, false);
            }
          }, 220);
        });
      }

      const ok = readReduxQuotaSlice(store);
      if (!ok) {
        recomputeActiveQuotaForCurrentModel(store, false);
      }
      return ok;
    } catch (_e) {
      return false;
    }
  }

  function readReduxQuotaSlice(store) {
    try {
      const st = store.getState();
      if (!st || typeof st !== 'object') return false;
      const modelLabelMap = collectModelLabelMapFromState(st);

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
          const parsed = extractDailyWeeklyFromQuotaData(queryEntries[i].data, modelLabelMap);
          if (parsed) {
            saveQuotaState('redux-summary', parsed.groups);
            return true;
          }
        }
      }

      // 2. Fallback (only when no summary quota exists): scan clientModelConfigs[].quotaInfo per model
      const now = Date.now();
      for (let i = 0; i < sliceValues.length; i++) {
        const sl = sliceValues[i];
        const configs =
          (sl && sl.cascadeModelConfigData && sl.cascadeModelConfigData.clientModelConfigs) ||
          (sl && sl.userStatus && sl.userStatus.cascadeModelConfigData && sl.userStatus.cascadeModelConfigData.clientModelConfigs);
        if (Array.isArray(configs) && configs.length > 0) {
          const modelGroups = [];
          for (let j = 0; j < configs.length; j++) {
            const cfg = configs[j];
            const qi = cfg && cfg.quotaInfo;
            if (!qi) continue;
            const frac = qi.remainingFraction ?? qi.remaining_fraction;
            if (typeof frac === 'number' && Number.isFinite(frac)) {
              const entry = {
                pct: Math.max(0, Math.min(100, Math.round(frac * 100))),
                resetAt: parseTimestampMs(qi.resetTime || qi.reset_time),
              };
              const isWeekly = Boolean(entry.resetAt && entry.resetAt - now > 36 * 3600000);
              const label = String(cfg.label || cfg.displayName || cfg.display_name || cfg.name || '').trim();
              const ids = [
                label,
                cfg.modelOrAlias && cfg.modelOrAlias.model,
                cfg.modelOrAlias && cfg.modelOrAlias.alias,
                cfg.model,
                cfg.modelId,
                cfg.id,
              ]
                .filter((x) => x !== undefined && x !== null && String(x).trim() !== '')
                .map((x) => String(x).trim());
              const key = (ids[1] || ids[0] || ('model-' + j)).toLowerCase();
              modelGroups.push({
                key,
                label: label || ids[0] || '',
                modelIds: Array.from(new Set(ids)),
                daily: isWeekly ? null : entry,
                weekly: isWeekly ? entry : null,
              });
            }
          }
          if (modelGroups.length > 0) {
            saveQuotaState('redux-models', modelGroups);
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
      // STRICTLY scrape only official quota containers — NEVER document.body!
      const panels = document.querySelectorAll('[data-testid="model-quota-panel"], [data-testid="models-quota-section"]');
      if (!panels || panels.length === 0) return false;

      const isDailyHeader = (s) =>
        /(?:Daily limit|Five Hour Limit|5-Hour Limit|\b\d+\s*[hm]\s*limit\b|\d+시간\s*한도|일일 한도|5시간 남은 한도|5시간 한도)/i.test(s);
      const isWeeklyHeader = (s) => /(?:Weekly limit|주간 남은 한도|주간 한도)/i.test(s);

      const groupsByKey = new Map();
      let currentGroupLabel = '';

      const ensureGroup = (label) => {
        const clean = (label || '').trim();
        const key = clean ? clean.toLowerCase() : 'default';
        if (!groupsByKey.has(key)) {
          groupsByKey.set(key, {
            key,
            label: clean,
            modelIds: clean ? [clean] : [],
            daily: null,
            weekly: null,
          });
        }
        return groupsByKey.get(key);
      };

      for (let pIdx = 0; pIdx < panels.length; pIdx++) {
        const panel = panels[pIdx];
        const lines = (panel.innerText || '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        currentGroupLabel = '';
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const isDaily = isDailyHeader(line);
          const isWeekly = !isDaily && isWeeklyHeader(line);

          if (!isDaily && !isWeekly) {
            // Detect model / group section header lines inside the quota panel
            if (
              line.length >= 3 &&
              line.length <= 64 &&
              MODEL_NAME_REGEX.test(line) &&
              !/%/.test(line) &&
              !/(?:resets|refresh|초기화|충전|remaining|남음)/i.test(line)
            ) {
              currentGroupLabel = line;
            }
            continue;
          }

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
            const grp = ensureGroup(currentGroupLabel);
            if (isDaily) grp.daily = pickTighter(grp.daily, { pct, resetAt });
            if (isWeekly) grp.weekly = pickTighter(grp.weekly, { pct, resetAt });
          }
        }
      }

      const groups = Array.from(groupsByKey.values()).filter((g) => g.daily || g.weekly);
      if (groups.length > 0) {
        saveQuotaState('dom-panel', groups);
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
      tag === 'CANVAS'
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
    // Match whole class tokens only: Tailwind variants like "[&:has(>.material-symbols-outlined)]:pl-1.5" are not icons
    if (cls && /(?:^|\s)material-(?:icons|symbols)/.test(cls) && el.children.length === 0) {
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

  function isStreamedProseToken(node, parent) {
    if (!parent || !parent.parentElement) return false;
    if (
      parent.closest &&
      parent.closest(
        'button, a, nav, aside, header, [role="button"], [role="menuitem"], [role="menu"], [role="tab"], [role="tablist"], [role="listbox"], [role="option"], [role="toolbar"]'
      )
    ) {
      return false;
    }
    const inlineTagRe = /^(?:SPAN|EM|STRONG|B|I)$/;
    const container = inlineTagRe.test(parent.tagName) ? parent.parentElement : parent;
    if (!container || !container.childNodes || container.childNodes.length < 5) return false;

    let inlineTokenCount = 0;
    for (let i = 0; i < container.childNodes.length; i++) {
      const c = container.childNodes[i];
      if (c.nodeType === 3) {
        if (c.nodeValue && c.nodeValue.trim()) inlineTokenCount++;
      } else if (c.nodeType === 1 && inlineTagRe.test(c.tagName) && !c.hasAttribute('role')) {
        if (c.textContent && c.textContent.trim()) inlineTokenCount++;
      }
    }
    if (inlineTokenCount < 5) return false;

    const full = (container.textContent || '').replace(/\s+/g, ' ').trim();
    if (full.length < 40) return false;
    if (full.split(' ').length < 7) return false;

    const nodeText = (node.nodeValue || '').trim();
    return nodeText.length > 0 && nodeText.length < full.length * 0.5;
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

  function hasDirectGreetingPrefix(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (c.nodeType === 3 && /^\s*(?:Welcome back|Good (?:morning|afternoon|evening))\b/i.test(c.nodeValue || '')) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundGreetingElement(el) {
    if (currentMode !== MODES.KOREAN || !hasDirectGreetingPrefix(el)) return false;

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

    const origTexts = nodes.map((n) =>
      lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue
    );
    const fullText = origTexts.join('').replace(/\s+/g, ' ').trim();
    if (
      !/^(?:Welcome back|Good (?:morning|afternoon|evening))(?:,\s*.+?)?(?:[.!]?\s*Where should we pick up\??|[.!]?)$/i.test(
        fullText
      )
    ) {
      return false;
    }

    const hasNameComma = /^(?:Welcome back|Good (?:morning|afternoon|evening)),\s*\S+/i.test(fullText);
    const replaceGreetingPrefix = (str) =>
      str
        .replace(/Welcome back/i, '다시 오셨군요')
        .replace(/Good morning/i, '좋은 아침입니다')
        .replace(/Good afternoon/i, '좋은 오후입니다')
        .replace(/Good evening/i, '좋은 저녁입니다');

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const orig = origTexts[i];
      const isLast = i === nodes.length - 1;
      let next = orig;

      if (i === 0) {
        next = replaceGreetingPrefix(next);
      }

      if (/^\s*\.?\s*Where should we pick up\??\s*$/i.test(orig)) {
        next = hasNameComma ? '님. 어디서부터 이어갈까요?' : '. 어디서부터 이어갈까요?';
      } else if (/^(.+?)\.\s*Where should we pick up\??\s*$/i.test(next)) {
        const m = /^(.+?)\.\s*Where should we pick up\??\s*$/i.exec(next);
        next = hasNameComma ? `${m[1].trimEnd()}님. 어디서부터 이어갈까요?` : `${m[1].trimEnd()}. 어디서부터 이어갈까요?`;
      } else if (isLast && hasNameComma && /^\s*[.!]\s*$/.test(orig)) {
        next = '님.';
      }

      if (next !== n.nodeValue) {
        setTextNodeTranslated(n, next);
      }
    }
    return true;
  }

  function hasDirectFeedbackCompoundText(el) {
    if (!el || el.nodeType !== 1 || !el.childNodes || el.childNodes.length < 2) return false;
    for (let i = 0; i < el.childNodes.length; i++) {
      const c = el.childNodes[i];
      if (
        c.nodeType === 3 &&
        /^\s*(?:Visit\s*$|to ask for content changes for legal reasons\.?|Send feedback as\b|to use Gemini models at API pricing for chats on this computer\.?|already exists for this folder\.\s*Would you like to continue using it or make a new one\??)/i.test(c.nodeValue || '')
      ) {
        return true;
      }
    }
    return false;
  }

  function translateCompoundFeedbackElement(el) {
    if (currentMode !== MODES.KOREAN || !hasDirectFeedbackCompoundText(el)) return false;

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

    const origTexts = nodes.map((n) =>
      lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue
    );
    const fullText = origTexts.join('').replace(/\s+/g, ' ').trim();

    if (/^Visit\s+(?:Legal Help|법적 도움말)\s+to ask for content changes for legal reasons\.?$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*Visit\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (/^\s*Legal Help\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '법적 도움말');
        } else if (/^\s*to ask for content changes for legal reasons\.?\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '에서 법적 사유에 따른 콘텐츠 변경을 요청할 수 있습니다.');
        }
      }
      return true;
    }

    if (/^Send feedback as\s+\S+/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*Send feedback as\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (i === nodes.length - 1 && !/계정으로 피드백 보내기/.test(orig)) {
          setTextNodeTranslated(n, `${orig.trim()} 계정으로 피드백 보내기`);
        }
      }
      return true;
    }

    if (/^(?:Add|추가)\s+(?:your Google AI Studio key|Google AI Studio 키)\s+to use Gemini models at API pricing for chats on this computer\.?$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*(?:Add|추가)\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '');
        } else if (/^\s*your Google AI Studio key\s*$/i.test(orig)) {
          setTextNodeTranslated(n, 'Google AI Studio 키');
        } else if (/^\s*to use Gemini models at API pricing for chats on this computer\.?\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '를 추가하여 이 컴퓨터의 채팅에서 API 요금으로 Gemini 모델을 사용할 수 있습니다.');
        }
      }
      return true;
    }

    if (/^(?:Project|프로젝트)\s+.+?\s+already exists for this folder\.\s*Would you like to continue using it or make a new one\??$/i.test(fullText)) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const orig = origTexts[i];
        if (/^\s*(?:Project|프로젝트)\s*$/i.test(orig)) {
          setTextNodeTranslated(n, '이 폴더에 ');
        } else if (/^\s*already exists for this folder\.\s*Would you like to continue using it or make a new one\??\s*$/i.test(orig)) {
          setTextNodeTranslated(n, ' 프로젝트가 이미 존재합니다. 기존 프로젝트를 계속 사용하시겠습니까, 아니면 새 프로젝트를 만드시겠습니까?');
        }
      }
      return true;
    }

    return false;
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
        trimmed.length >= 15 ||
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

    // "/" and "@" menu: keep item names as typed (e.g. /goal), translate the description as one sentence
    // even when fuzzy-match highlights split it into several text nodes.
    if (parent.closest) {
      if (
        parent.closest('[data-testid="menu-option-label"], [data-testid="hover-card-title"]') &&
        !parent.closest('[data-testid="menu-category-row"]')
      ) {
        return;
      }
      const menuDesc = parent.closest('[data-testid="menu-option-description"]');
      if (menuDesc) {
        translateMenuOptionDescription(menuDesc);
        return;
      }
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

    if (hasDirectGreetingPrefix(parent)) {
      if (translateCompoundGreetingElement(parent)) return;
    } else if (parent.parentElement && hasDirectGreetingPrefix(parent.parentElement)) {
      if (translateCompoundGreetingElement(parent.parentElement)) return;
    }

    if (hasDirectFeedbackCompoundText(parent)) {
      if (translateCompoundFeedbackElement(parent)) return;
    } else if (parent.parentElement && hasDirectFeedbackCompoundText(parent.parentElement)) {
      if (translateCompoundFeedbackElement(parent.parentElement)) return;
    }

    // Handle split text nodes like ["1", " ", "Comment"] or ["1", " ", "task running"]
    if (/^(?:\d+|comments?|tasks?\s+running|running)$/i.test(trimmed)) {
      const textNodes = [];
      for (let i = 0; i < parent.childNodes.length; i++) {
        if (parent.childNodes[i].nodeType === 3) textNodes.push(parent.childNodes[i]);
      }
      if (textNodes.length >= 2) {
        const joined = textNodes
          .map((n) => (originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue || ''))
          .join('')
          .replace(/\s+/g, ' ')
          .trim();
        let replacement = null;
        let m;
        if ((m = /^(\d+)\s+comments?$/i.exec(joined))) {
          replacement = `댓글 ${m[1]}개`;
        } else if ((m = /^(\d+)\s+tasks?\s+running$/i.exec(joined))) {
          replacement = `작업 ${m[1]}개 실행 중`;
        }
        if (replacement) {
          setTextNodeTranslated(textNodes[0], replacement);
          for (let i = 1; i < textNodes.length; i++) {
            setTextNodeTranslated(textNodes[i], '');
          }
          return;
        }
      }
    }

    if (isStreamedProseToken(node, parent)) return;

    // Avoid translating conversation list titles with open-ended verb rules; allow in main workspace/activity UI
    const allowVerbs = !(parent.closest && parent.closest('aside, nav'));
    let translated = null;
    if (trimmed === 'New' && parent.closest && parent.closest('[role="menu"], [role="listbox"], [role="option"], [role="menuitem"], [data-radix-popper-content-wrapper], [data-testid="customization-new-badge"]')) {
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

  function translateMenuOptionDescription(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    if (nodes.length === 0) return;
    const full = nodes
      .map((n) => (lastTranslatedMap.get(n) === n.nodeValue && originalTextMap.has(n) ? originalTextMap.get(n) : n.nodeValue))
      .join('')
      .trim();
    const translated = translateString(full, false);
    if (!translated) return;
    setTextNodeTranslated(nodes[0], translated);
    for (let i = 1; i < nodes.length; i++) setTextNodeTranslated(nodes[i], '');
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
        gap: 11px;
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
        height: 4px;
        flex-shrink: 0;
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
        const p = node.parentElement;
        if (p && p.closest) {
          const pCls = typeof p.className === 'string' ? p.className : '';
          if (
            p.getAttribute('aria-hidden') === 'true' ||
            p.closest('[aria-hidden="true"]') ||
            /(?:^|\s)(?:material-icons|material-symbols|google-symbols)/.test(pCls)
          ) {
            continue;
          }
        }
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
    const vw = window.innerWidth || 1200;
    let best = null;

    // 1. Primary: Exact official sidebar Settings button (`data-testid="settings-button"`)
    const directCandidates = document.querySelectorAll('[data-testid="settings-button"]');
    for (let i = 0; i < directCandidates.length; i++) {
      const el = directCandidates[i];
      if (!el || el.closest('#ag-sidebar-native-widget') || el.closest('[role="dialog"]')) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        best = el;
        break;
      }
    }

    // 2. Fallback heuristic scan (relaxed bounds for wide sidebars like 388px+)
    if (!best) {
      const maxLeft = Math.max(300, vw * 0.35);
      const maxWidth = Math.max(600, vw * 0.55);
      const candidates = document.querySelectorAll('button, a, [role="button"]');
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
        if (rect.left > maxLeft || rect.width > maxWidth) continue;

        let score = 0;
        if (rect.top > vh * 0.45) score += 50;
        if (rect.top > vh * 0.7) score += 30;
        if (rect.left < 60) score += 20;
        if (el.closest('aside, nav, [role="navigation"]')) score += 20;
        if (/^(?:Settings|설정)$/i.test(txt)) score += 15;

        if (score > bestScore) {
          bestScore = score;
          best = el;
        }
      }
    }

    if (!best) return null;

    // Climb out of single-child wrappers or horizontal flex rows (e.g. Windows WSL label row)
    // so the widget always mounts directly inside the vertical sidebar footer column.
    let anchor = best;
    for (let step = 0; step < 2; step++) {
      const p = anchor.parentElement;
      if (!p || !p.parentElement || p.parentElement.tagName === 'BODY') break;
      const pStyle = window.getComputedStyle(p);
      const gpStyle = window.getComputedStyle(p.parentElement);
      const isRowWrapper = pStyle.display.includes('flex') && pStyle.flexDirection === 'row';
      const isSingleWrapper = p.children.length === 1;
      const gpIsColumn = gpStyle.display.includes('flex') && gpStyle.flexDirection === 'column';
      if (gpIsColumn && (isSingleWrapper || isRowWrapper)) {
        anchor = p;
      } else {
        break;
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
      const miniBarTitle = isKo
        ? `[Gemini] 5시간 한도 ${primaryPct}% 남음`
        : `[Gemini] 5-hour limit ${primaryPct}%`;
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

      const usageSec = target.closest('.ag-w-usage, .ag-w-mini-bar');
      if (usageSec) {
        e.preventDefault();
        e.stopPropagation();
        fetchQuotaFromCloudCodeService(true);
        const MODELS_TAB_RE = /^(?:Models?|Models?\s*&\s*Usage|Usage|모델|모델 및 사용량|사용량)$/i;
        const SIBLING_SETTINGS_TAB_RE = /^(?:General|Application|Appearance|Account|Shortcuts|Permissions|Feedback|Chat Settings|일반|앱 설정|화면 및 테마|계정|단축키|권한|피드백|채팅 설정)$/i;

        const findSettingsModelsTab = () => {
          // 1) Explicit settings nav items by data-testid
          const byTestId = Array.from(document.querySelectorAll('[data-testid^="settings-nav-item-"]')).find((btn) => {
            const tid = (btn.getAttribute('data-testid') || '').toLowerCase();
            const t = (btn.textContent || '').trim();
            return /model|usage|quota/.test(tid) || MODELS_TAB_RE.test(t);
          });
          if (byTestId) return byTestId;

          // 2) Settings dialog tabs/buttons
          const inDialog = Array.from(
            document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, [role="dialog"] [role="tab"], [role="dialog"] [role="button"]')
          ).find((btn) => MODELS_TAB_RE.test((btn.textContent || '').trim()));
          if (inDialog) return inDialog;

          // 3) Full-page settings view: find a "Models" / "모델" tab sharing a nav container with other settings tabs
          const candidates = Array.from(document.querySelectorAll('button, a, [role="tab"], [role="button"]')).filter((btn) => {
            if (btn.closest('#ag-sidebar-native-widget')) return false;
            return MODELS_TAB_RE.test((btn.textContent || '').trim());
          });
          for (const btn of candidates) {
            const container =
              btn.closest('nav, [role="tablist"], aside') ||
              (btn.parentElement && btn.parentElement.parentElement) ||
              btn.parentElement;
            if (!container) continue;
            const hasSettingsSibling = Array.from(container.querySelectorAll('button, a, [role="tab"], [role="button"]')).some(
              (other) => other !== btn && SIBLING_SETTINGS_TAB_RE.test((other.textContent || '').trim())
            );
            if (hasSettingsSibling) return btn;
          }
          return null;
        };

        // If Settings is already open, jump straight to the Models tab
        const openModelsTab = findSettingsModelsTab();
        if (openModelsTab) {
          openModelsTab.click();
          return;
        }

        // Open Settings and then select the Models tab
        const settingsBtn =
          (cachedSettingsBtn && cachedSettingsBtn.isConnected ? cachedSettingsBtn : null) ||
          (findSidebarSettingsElement() && findSidebarSettingsElement().button);
        if (settingsBtn && settingsBtn.isConnected) {
          settingsBtn.click();
          let tries = 0;
          const tryClickModelsTab = () => {
            tries++;
            const nav = findSettingsModelsTab();
            if (nav) {
              nav.click();
            } else if (tries < 15) {
              setTimeout(tryClickModelsTab, 80);
            }
          };
          setTimeout(tryClickModelsTab, 80);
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
        recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
        syncQuotaFromReduxStore();
        scrapeQuotaFromDom();
      }, 350);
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
      let modelCheckTimer1 = null;
      let modelCheckTimer2 = null;
      const scheduleInteractiveRescan = () => {
        if (SHOW_USAGE_WIDGET) {
          if (modelCheckTimer1) clearTimeout(modelCheckTimer1);
          if (modelCheckTimer2) clearTimeout(modelCheckTimer2);
          modelCheckTimer1 = setTimeout(() => {
            recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
          }, 120);
          modelCheckTimer2 = setTimeout(() => {
            recomputeActiveQuotaForCurrentModel(reduxStoreRef, false);
            syncQuotaFromReduxStore();
          }, 450);
        }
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
      fetchQuotaFromCloudCodeService(false);
    }, 250);
    setTimeout(() => {
      mountSidebarWidget();
      syncQuotaFromReduxStore();
      fetchQuotaFromCloudCodeService(false);
      scrapeQuotaFromDom();
    }, 1500);
    setTimeout(() => {
      fetchQuotaFromCloudCodeService(false);
    }, 3000);

    if (window.__ag_i18n_tick) clearInterval(window.__ag_i18n_tick);
    window.__ag_i18n_tick = setInterval(() => {
      if (!document.body) return;
      syncQuotaFromReduxStore();
      fetchQuotaFromCloudCodeService(false);
      if (!sidebarWidgetEl || !sidebarWidgetEl.isConnected) {
        mountSidebarWidget();
      } else {
        renderSidebarWidgetContents(false);
      }
    }, 30000);
  }

  // The app ships its own Korean catalog (/i18n/ko.json) but keeps it switched off.
  // Pair it with /i18n/en.json by message id to fill whatever korean_dict.json lacks.
  // ponytail: messages with $PLACEHOLDER$ are skipped; turn them into DYNAMIC_PATTERNS if they matter.
  function loadOfficialCatalog() {
    if (!/^https?:$/.test(location.protocol) || typeof fetch !== 'function') return;
    const get = (l) =>
      fetch('/i18n/' + l + '.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null));
    Promise.all([get('en'), get('ko')])
      .then(([en, ko]) => {
        if (!en || !ko) return;
        let added = 0;
        for (const id in en) {
          const e = en[id] && en[id].message;
          const k = ko[id] && ko[id].message;
          // length < 3 skips weekday letters like "S" / "T" that mean different days in different places
          if (typeof e !== 'string' || typeof k !== 'string' || e === k || e.length < 3) continue;
          if (/\$[A-Z0-9_]+\$|[\r\n]/.test(e)) continue;
          const lk = e.toLowerCase();
          if (lk in EXACT_LOWER) continue; // korean_dict.json wins
          EXACT[e] = k;
          EXACT_LOWER[lk] = k;
          TRANSLATED_VALUES.add(k);
          added++;
        }
        if (!added || currentMode !== MODES.KOREAN || !document.documentElement) return;
        isProcessing = true;
        try {
          walkTranslateSubtree(document.documentElement);
        } finally {
          if (activeObserver) activeObserver.takeRecords();
          isProcessing = false;
        }
      })
      .catch(() => {});
  }

  startObserver();
  loadOfficialCatalog();
})();
