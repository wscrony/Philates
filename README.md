# Rose Pilates Academy

[로즈 필라테스 아카데미](https://rose-philatex.streamlit.app/)는
로즈 코치의 일대일·듀엣 레슨과 지도자 과정을 소개하는 한국어 웹사이트입니다.
[모바일 첫 화면](docs/mobile.webp) · [첫 수업 안내](docs/first-lesson.webp) · [지도자 과정](docs/training.webp)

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
| App URL | [rose-philatex.streamlit.app](https://rose-philatex.streamlit.app/) |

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

## 사이트 구성

- **홈과 코치 소개**에서 사진을 넘기고 일상 동작을 수업에 어떻게 활용하는지 읽어 볼 수 있습니다.
- **시니어 첫 수업**에서 한국어 음성에 맞춰 의자 운동 세 가지를 따라 하고, 3D 기구 영상을 살펴봅니다.
- **프로그램**에서 프라이빗 레슨, 듀엣 레슨, 지도자 과정의 추천 대상과 세 단계 수업 예시를 비교합니다.
- **첫 수업**에서 방문 전 준비물, 수업 진행 예시와 수업 후 세 줄 기록을 확인합니다.
- **스튜디오**에서 체어, 리포머, 래더 배럴을 선택하면 기구 사진, 작동 원리와 동작 예시가 바뀝니다.
- **지도자 과정**에는 네 가지 실습 주제별 과제와 리포머 풋워크를 가르치는 예시가 있습니다.
- **자주 묻는 질문**은 첫 방문, 수업 선택, 지도자 과정, 등록과 일정별로 세 문항씩 구성했습니다.
- **상담 문의**에서 선택한 과정에 맞춰 희망 시간대와 추가 질문을 담은 문구를 복사합니다.

코치 소개, 수업 사례, 지도자 실습과 준비물 안내는 검토용 초안입니다.
수강료, 시간표, 주소, 수료 기준과 자격증 발급 여부는 운영자가 확인한 뒤 반영해야 합니다.
상담 문구는 브라우저 안에서 작성되며 서버에 저장하거나 전송하지 않습니다. 예약과 결제 기능도 포함하지 않았습니다.

## 시니어 첫 수업

[시니어 안내 바로가기](https://rose-philatex.streamlit.app/?guide=senior) ·
[첫 방문 준비표](site/senior-guide.pdf) · [기구 영상](site/images/reformer.mp4) · [모바일 화면](docs/senior-mobile.webp)

![시니어 첫 수업 안내 화면](docs/senior.webp)

- **큰 글씨**를 누르면 두 페이지 모두 글자가 커집니다. 브라우저가 저장을 허용하면 다음 방문에도 설정을 유지합니다.
- **의자 동작**에서는 의자와 몸 상태를 확인한 뒤 운동을 골라 ‘영상 재생’을 누르세요. 세 동작 모두 전신 시범 뒤에
  발과 무릎을 확대합니다. ‘느리게 보기’는 0.75배속이며, ‘처음부터’로 첫 설명부터 다시 들을 수 있습니다.
  ‘큰 글씨’를 켜면 재생 막대가 가리지 않도록 영상 아래에도 한글 자막이 표시됩니다.
- **기구 영상**은 리포머의 받침판과 스프링이 움직이는 모습을 보여 주는 14초짜리 무음 3D 영상입니다.
  직접 재생하거나 절반 속도로 볼 수 있습니다. 기구는 설명용 모형입니다.
- **방문 준비**에서는 본인 또는 가족이 의자 사용, 진행 속도, 휴식, 건물 접근, 동행에 관한 질문을 고를 수 있습니다.
  이 항목은 상담 전 확인 사항입니다. 준비표의 QR 코드는 시니어 안내 바로가기와 연결되므로 배포 주소를 바꾸면 준비표도 수정하세요.
- 수업과 상담에 등장하는 시니어는 연출을 위해 만든 가상의 인물입니다. 실제 회원의 사진이나 후기로 사용하지 않습니다.

### 집에서 따라 하는 의자 운동

| 운동별 바로가기 | 영상 길이 | 영상 속 반복 횟수 | 내려받기 |
| --- | --- | --- | --- |
| [뒤꿈치 들기](https://rose-philatex.streamlit.app/?guide=heels) | 1분 05초 | 두 발 함께 3회 | [MP4](site/videos/heels.mp4) |
| [한쪽 무릎 펴기](https://rose-philatex.streamlit.app/?guide=knee) | 1분 06초 | 양쪽 각 2회 | [MP4](site/videos/knee.mp4) |
| [발 번갈아 들기](https://rose-philatex.streamlit.app/?guide=march) | 1분 05초 | 양쪽 각 2회 | [MP4](site/videos/march.mp4) |

세 영상은 같은 실사풍 시니어 인물과 스튜디오를 사용합니다. 실사풍 이미지를 3차원 인체 모형에 입혀
무릎, 발목, 발 앞쪽의 움직임을 구현했습니다. ‘사진으로 두 자세 비교하기’를 열면 시작 자세와 움직인 자세를 나란히 볼 수 있습니다.

로즈 코치의 수업을 떠올리며 쓴 대본을 [Supertonic 3](https://huggingface.co/Supertone/supertonic-3)의 한국어 합성 음성으로 읽습니다.
코치의 목소리를 녹음하거나 복제하지 않았습니다. 영상 자체에 음성과 자막이 들어 있어 내려받은 파일만으로도 따라 할 수 있습니다.
‘주의사항과 동작 설명 듣기’는 별도로 기기의 한국어 읽기 기능을 사용합니다.

## 콘텐츠 수정

| 수정할 내용 | 파일 |
| --- | --- |
| 코치 소개, 프로그램 이름, 첫 수업, 기구 설명, 지도자 실습, 자주 묻는 질문 | [site/index.html](site/index.html) |
| 과정별 상세 안내, 상담 문구, 화면 동작 | [site/app.js](site/app.js) |
| 공통 메뉴, 큰 글씨, 문구 복사 | [site/common.js](site/common.js) |
| 시니어 안내, 동작, 문의 항목 | [site/senior.html](site/senior.html) |
| 시니어 화면과 음성, 영상, 문의 문구 | [site/senior.css](site/senior.css), [site/senior.js](site/senior.js) |
| 의자 운동별 영상, 미리보기 이미지, 큰 글씨용 한글 자막 | [site/videos](site/videos) 안의 같은 이름을 가진 MP4, WebP, VTT 파일 |
| 두 자세 비교 이미지 | [site/images](site/images) 안의 `seated-*.webp` 파일 |
| 색상, 타이포그래피, 모바일 사진 배치 | [site/style.css](site/style.css) |
| 웹용 사진과 로고 | [site/images](site/images), [site/rose.svg](site/rose.svg) |

프로그램을 추가할 때 HTML 버튼의 `data-program` 값과 자바스크립트의 `programs` 키를 일치시키면 상담 목록에도 표시됩니다.

## 화면 구성에 참고한 사이트

- [New York Pilates](https://www.newyorkpilates.com/)의 첫 방문 안내를 참고해 프로그램 탐색과 상담 문의를 첫 화면에서 분리했습니다.
- [Polestar Pilates](https://polestarpilates.com/about-polestar-pilates/)처럼 코치 소개에서 수업 철학을 설명했습니다.
- [BASI Pilates](https://www.basipilates.com/education/mat-reformer/)의 교육 과정 안내를 참고해 동작 관찰과 지도 실습을 구분했습니다.
- Balanced Body의 [리포머](https://www.pilates.com/ultimate-guide-to-the-pilates-reformer/)와
  [래더 배럴](https://www.pilates.com/products/pilates-ladder-barrel/) 안내를 참고해 기구의 구조를 설명했습니다.
- [Pilates Anytime](https://www.pilatesanytime.com/class-view/1499/video/Pilates-Chair-Exercises-for-Seniors-by-Sherri-Betz)과
  [Merrithew](https://www.merrithew.com/instructor-training/courses-workshops/1710_stott-pilates-stability-chair-for-the-older-adult)를 참고해
  바닥에 앉는 동작이 부담스러운 분들을 위한 쉬운 방법과 수업 예시를 구성했습니다.
- 일반 의자 준비, 움직임과 주의사항은 영국 NHS의 [앉아서 하는 운동](https://www.nhs.uk/live-well/exercise/sitting-exercises/),
  [의자 운동 예시](https://www.nth.nhs.uk/resources/chair-exercises/),
  [의자 필라테스 안전 안내](https://www.nhs.uk/live-well/exercise/pilates-and-yoga/chair-based-pilates-exercise-video/)를 참고했습니다.
- [W3C 고령 사용자를 위한 접근성 안내](https://www.w3.org/WAI/older-users/developing/)를 참고해 글씨와 조작 영역을 키웠습니다.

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
