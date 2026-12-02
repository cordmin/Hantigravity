# Hantigravity — Google Antigravity 한글 패치

Google Antigravity 데스크톱 앱용 오픈소스 한글 패치입니다.  
[hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean)을 기반으로 UI/UX 개편, 자동 업데이트, 모델 사용량 위젯, 추가 번역을 확장했습니다.

## 주요 기능

- **한국어 UI & 즉시 언어 전환**: 앱 전반의 UI를 한국어로 제공하며, 좌측 하단 버튼으로 한국어 / English를 즉시 전환할 수 있습니다.
- **Pretendard 폰트 내장**: 별도 폰트 설치 없이 깔끔한 한글 폰트를 적용합니다. (코드 에디터·터미널 고정폭 폰트 유지)
- **모델 사용량 위젯 (선택)**: 좌측 하단에 5시간·주간 한도 잔여율과 초기화 남은 시간을 표시합니다.
- **업데이트 자동 한글 패치**: Antigravity가 새 버전으로 업데이트되어 패치가 풀리면 백그라운드에서 자동으로 감지해 한글 패치를 다시 적용합니다.
- **자동 업데이트**: 실행 시 GitHub 최신 릴리즈를 자동으로 확인하고 업데이트합니다.
- **원본 백업 및 복원**: 최초 패치 시 원본을 자동 백업하며, 언제든 버튼 한 번으로 영문 원본으로 복원할 수 있습니다.

## 사용 방법

1. [Releases](https://github.com/cordmin/Hantigravity/releases/latest)에서 최신 ZIP 파일을 내려받아 압축을 풉니다.
2. **`한글패치실행.bat`**을 실행합니다.
3. 기본 시작 언어와 모델 사용량 위젯 사용 여부를 선택한 뒤 **[한글 패치 실행]**을 누릅니다.
4. 패치를 해제하려면 **[원본 상태 복원]**을 누르세요.

## 라이선스 및 출처

- **원 저작자**: [hermits-diner/antigravity-korean](https://github.com/hermits-diner/antigravity-korean) — MIT License
- **본 프로젝트**: [cordmin/Hantigravity](https://github.com/cordmin/Hantigravity) — MIT License
- **내장 폰트**: [Pretendard Variable](https://github.com/orioncactus/pretendard) — SIL OFL 1.1 ([OFL.txt](patch_files/fonts/OFL.txt))
- 자세한 내용은 [LICENSE](LICENSE)를 참고하세요.
