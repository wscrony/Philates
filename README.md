# Rose Pilates Academy

로즈 코치의 수업 방식과 프로그램을 한 페이지에서 살펴보는 한국어 웹사이트입니다.
[모바일 첫 화면](docs/mobile.webp)도 확인할 수 있습니다.

![로즈 필라테스 아카데미 첫 화면](docs/home.webp)

## 웹사이트 보기

[site/index.html](site/index.html)을 내려받은 프로젝트에서 브라우저로 열면 됩니다.
로컬 서버로 보려면 프로젝트 루트에서 아래 명령을 실행하고 [미리보기](http://127.0.0.1:4173/)에 접속하세요.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory site
```

사진, 글꼴, 아이콘이 모두 `site/`에 있어 별도의 빌드나 외부 서비스가 필요하지 않습니다.

## Streamlit Community Cloud에서 실행

[배포 화면](https://share.streamlit.io/)에서 아래 값을 입력합니다.

| 항목 | 입력값 |
| --- | --- |
| Repository | `wscrony/Philates` |
| Branch | `main` |
| Main file path | `streamlit_app.py` |

[Streamlit 배포 안내](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy)에 따라
App URL은 기본값을 유지하거나 사용 가능한 이름을 지정할 수 있습니다.

로컬에서 같은 앱을 확인하려면 프로젝트 루트에서 Python 3.12 가상 환경을 활성화한 뒤 실행합니다.

```sh
python -m pip install -r requirements.txt
python -m streamlit run streamlit_app.py
```

`static`은 `site/`를 가리키는 심볼릭 링크입니다.
[정적 파일 제공 설정](https://docs.streamlit.io/develop/concepts/configuration/serving-static-files)을 통해
기존 사이트의 HTML, 사진, 글꼴과 스크립트를 그대로 사용합니다.
개발 도구 설치 후 `STREAMLIT_TEST=1 make unit`으로 Streamlit 화면도 테스트할 수 있습니다.

## 첫 버전의 범위

- **홈과 코치 소개**에서 사진을 넘기고 로즈 코치의 수업 방식을 읽을 수 있습니다.
- **프로그램**에서 프라이빗 레슨, 듀엣 레슨, 지도자 과정의 추천 대상과 진행 방식을 비교합니다.
- **스튜디오**에서 체어, 리포머, 래더 배럴을 선택하면 사진과 설명이 바뀝니다.
- **자주 묻는 질문과 상담**에서 첫 수업 준비물을 확인하고 선택한 수업, 희망 시간대, 추가 질문을 담은 문구를 복사합니다.

코치 소개와 프로그램 구성, 준비물 안내는 검토용 초안입니다. 실제 운영 정보와 상담 채널은 아직 연결하지 않았습니다.
상담 문구는 브라우저 안에서 작성되며 서버에 저장하거나 전송하지 않습니다. 예약과 결제 기능도 포함하지 않았습니다.

## 콘텐츠 수정

| 수정할 내용 | 파일 |
| --- | --- |
| 코치 소개, 프로그램 이름, 기구 설명, 자주 묻는 질문 | [site/index.html](site/index.html) |
| 과정별 상세 안내, 상담 문구, 화면 동작 | [site/app.js](site/app.js) |
| 색상, 타이포그래피, 모바일 사진 배치 | [site/style.css](site/style.css) |
| 웹용 사진과 로고 | [site/images](site/images), [site/rose.svg](site/rose.svg) |

프로그램을 추가할 때 HTML 버튼의 `data-program` 값과 자바스크립트의 `programs` 키를 일치시키면 상담 목록에도 표시됩니다.

## 화면 구성에 참고한 사이트

- [New York Pilates](https://www.newyorkpilates.com/)의 첫 방문 안내를 참고해 프로그램 탐색과 상담 문의를 첫 화면에서 분리했습니다.
- [Polestar Pilates](https://polestarpilates.com/about-polestar-pilates/)처럼 코치 소개에서 수업 철학을 설명했습니다.
- [BASI Pilates](https://www.basipilates.com/education/mat-reformer/)의 과정별 안내를 참고해 프로그램 상세 항목을 통일했습니다.

## 개발과 테스트

Node.js 20 이상, npm, Python 3와 Google Chrome을 사용합니다. 테스트는 Playwright가 로컬 서버를 자동으로 시작합니다.

```sh
npm ci
make format-fix
make unit
```

브라우저에 Playwright의 Chromium을 사용할 경우 `npx playwright install chromium` 후
`BROWSER_CHANNEL=chromium make unit`으로 실행합니다.

## 글꼴

[Cormorant Garamond](site/fonts/cormorant-license.txt), [Pinyon Script](site/fonts/pinyon-license.txt),
[Pretendard](site/fonts/pretendard-license.txt)의 라이선스를 각 글꼴 파일과 함께 배포합니다.
