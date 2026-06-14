# 오늘 같이 게임할래?

여자친구에게 "오늘 퇴근하고 나랑 **Mad Game Tycoon 2** 할래?"라고 물어보는 아주 간단한 한 페이지 사이트.

- **응** 버튼 → confetti 폭발 + 게임 카드 + 시작 카운트다운 축하 화면
- **아니** 버튼 → 마우스/손가락이 가까워지면 그 반대 방향으로 부드럽게 미끄러져 도망 (절대 못 누름). 단, "응" 버튼과는 절대 안 겹침.

외부 라이브러리·빌드 도구 없이 순수 HTML/CSS/JS로만 만들어서 GitHub Pages에 그대로 올리면 됩니다.

## 파일
- `index.html` — 화면 구조
- `style.css` — 스타일·애니메이션
- `script.js` — 도망 버튼 + 축하 연출 (설정값은 파일 맨 위에)

## 커스터마이즈
`script.js` 맨 위 상수만 바꾸면 됩니다.

```js
const TARGET_HOUR = 19;   // 게임 시작 시각 (시)
const TARGET_MIN  = 0;    // 게임 시작 시각 (분)
const FLEE_DISTANCE = 90; // "아니" 버튼이 도망가기 시작하는 거리(px)
```

게임 표지 이미지를 넣고 싶으면 `index.html`의 `.game-card` 안에 `<img src="...">`를 추가하면 됩니다.

## 로컬에서 확인
```bash
# 그냥 index.html을 더블클릭해서 브라우저로 열어도 됩니다.
# 또는 간단한 로컬 서버:
python3 -m http.server 8000
# 그다음 http://localhost:8000 접속
```

## GitHub Pages로 배포하기
1. GitHub에 새 repo를 만든다 (예: `ask-to-play`).
2. 이 폴더를 push 한다.
   ```bash
   git init
   git add .
   git commit -m "첫 커밋"
   git branch -M main
   git remote add origin https://github.com/<내아이디>/<repo이름>.git
   git push -u origin main
   ```
3. repo의 **Settings → Pages** 로 간다.
4. **Source** 를 `Deploy from a branch`, **Branch** 를 `main` / `/ (root)` 로 설정하고 저장.
5. 잠시 후 `https://<내아이디>.github.io/<repo이름>/` 에서 사이트가 열린다.

그 링크를 여자친구에게 보내면 끝!
