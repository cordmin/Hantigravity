# Hantigravity — Google Antigravity 한글 패치 (v1.3.0)

> **Google Antigravity 데스크톱 앱**을 깜빡임 없이 자연스러운 한국어 UI로 변환하고, **Pretendard Variable** 폰트와 **좌측 하단 모델 사용량·언어 전환 위젯**을 제공하는 비침습적 오픈소스 한글 패치입니다.

본 프로젝트는 [hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean)을 기반으로 UI/UX 개편, 자동 업데이트, 모델 사용량 위젯 커스터마이징, 추가 UI 번역을 확장한 프로젝트입니다.

---

## 주요 특징

1. **깜빡임 없는 자연스러운 순수 한국어 UI**
   - `app.asar` 원본을 보존하면서 동적 훅만 삽입하며, `MutationObserver`와 Shadow DOM 지원으로 메뉴·설정·드롭다운·브라우저 툴팁까지 자연스럽게 한국어로 치환합니다.
   - 단축키 **`Ctrl + Shift + L`** 또는 좌측 하단 위젯에서 새로고침 없이 한국어 / English를 즉시 전환할 수 있습니다.

2. **Pretendard Variable 폰트 내장**
   - 무료 오픈소스 **Pretendard Variable (SIL OFL 1.1)** 폰트를 내장해 별도 폰트 설치 없이 오프라인에서도 선명한 한글 타이포그래피를 제공합니다.
   - 코드 에디터(Monaco), 터미널(xterm), 코드 블록의 고정폭 폰트는 그대로 유지됩니다.

3. **좌측 하단 네이티브 스타일 위젯 (선택 가능)**
   - **모델 사용량 위젯 (`사용` / `미사용` 선택)**: 5시간 한도·주간 한도 잔여율(`% 남음`)과 초기화 남은 시간을 표시합니다.
   - **언어 선택 (`한글 | EN`)**: 좌측 하단 설정 바로 위에서 즉시 한영을 전환합니다.

4. **GitHub 릴리즈 기반 완전 자동 업데이트**
   - `한글패치실행.bat`을 실행하면 [cordmin/Hantigravity](https://github.com/cordmin/Hantigravity/releases) 최신 릴리즈를 자동 확인해 상태 배지에 `업데이트 중`을 표시하며 최신 패치 파일로 갱신합니다.
   - 업데이트 완료 후 배지가 `한글 패치 미적용`으로 표시되면 **[한글 패치 실행]** 버튼만 누르면 됩니다.

5. **안전한 원본 백업 및 원클릭 복구**
   - 최초 패치 시 원본 `app.asar`를 `app.asar.original.bak`으로 자동 백업하며, **[원본 상태 복구]** 버튼으로 언제든 영문 원본으로 복구할 수 있습니다.

---

## 사용 방법

1. [Releases](https://github.com/cordmin/Hantigravity/releases/latest)에서 최신 ZIP 파일을 내려받아 압축을 풉니다.
2. **`한글패치실행.bat`**을 실행합니다.
3. **기본 시작 언어**와 **모델 사용량 위젯** 사용 여부를 선택한 뒤 **[한글 패치 실행]**을 누르면 패치 적용 후 Antigravity가 자동으로 실행됩니다.
4. 패치를 제거하려면 **[원본 상태 복구]** 버튼을 누르세요.

---

## 라이선스 및 출처 (LICENSES)

- **원 저작자 (Base Project)**: [hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean) — MIT License (`Copyright (c) 2026 hermits-diner`)
- **본 프로젝트 (Hantigravity)**: [cordmin/Hantigravity](https://github.com/cordmin/Hantigravity) — MIT License (`Copyright (c) 2026 cordmin`)
- **내장 폰트**: [Pretendard Variable](https://github.com/orioncactus/pretendard) — SIL Open Font License 1.1 ([OFL.txt](patch_files/fonts/OFL.txt))
- 자세한 내용은 [LICENSE](LICENSE) 파일 또는 프로그램 제목표시줄의 **`LICENSES`** 배지를 참고하세요.
