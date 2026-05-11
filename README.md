# clouds — Study Hub

마크다운 노트(`clouds.md`) 스타일의 학습 진행 관리 도구. iPhone PWA로 설치 가능.

## 주요 기능

- **일정 테이블** — 시험·평가 일정과 D-day 자동 계산
- **작업 목록** — 제목 / 상태(To do · In progress · Done) / 과목 컬럼
- **단원별 진도율** — 작업을 펼쳐서 단원별 진도 % 와 복습 체크 입력
- **상태 토글** — 상태 칩 탭하면 To do → In progress → Done 순환
- **드래그 정렬** — 작업 행 왼쪽 ⋮⋮ 핸들로 끌어서 순서 변경
- **필터** — 상태별·과목별 빠른 필터 칩
- **과목 관리** — 색상 지정, 이름 변경, 추가/삭제
- **자동 저장** — localStorage에 즉시 저장. JSON 내보내기/불러오기로 백업
- **인쇄/PDF** — 브라우저 인쇄로 A4 출력 (펼친 단원은 모두 표시됨)

---

## iPhone Safari 설치 (PWA)

PWA 설치엔 HTTPS 웹서버가 필요해. 가장 빠른 방법은 Netlify Drop.

1. PC에서 https://app.netlify.com/drop 접속
2. `clouds` 폴더(또는 압축 푼 폴더) 통째로 페이지에 드래그
3. 받은 `https://랜덤이름.netlify.app` 주소를 iPhone Safari에서 열기
4. 하단 공유 버튼 → **홈 화면에 추가** → 추가

대안:
- **GitHub Pages**: 저장소 만들고 파일 업로드 → Settings → Pages → main 브랜치 publish
- **같은 Wi-Fi 임시 사용**: PC에서 `python3 -m http.server 8000` → 모바일에서 `http://[PC IP]:8000`

---

## 데이터 구조 (참고)

`localStorage`의 `studyHubV2_data` 키에 JSON으로 저장:

```json
{
  "subjects":  [ { "id", "name", "color" } ],
  "schedules": [ { "id", "name", "date" } ],
  "tasks":     [
    { "id", "title", "status", "subjectId",
      "details": [ { "id", "unit", "progress", "review" } ] }
  ]
}
```

- `status`: `"todo"` | `"doing"` | `"done"`
- `color`: `"navy"` | `"olive"` | `"violet"` | `"rose"`
- `details`: `null`(단원 없음) 또는 배열

---

## 사용 팁

- **빠른 추가**: 작업 입력칸에서 Enter, 단원 입력칸에서도 Enter
- **상태 진행**: 상태 칩 한 번 더 탭하면 다음 단계로
- **백업 권장**: 주 1회 "내보내기"로 JSON 파일을 클라우드에 저장
- **인쇄 시 단원 표시**: 인쇄 전에 모든 작업의 단원을 펼쳐두면 한 번에 출력됨
- **iOS 주의**: 홈 화면 앱과 Safari 브라우저는 데이터가 분리됨. 설치 후엔 한쪽만 사용

---

## 트러블슈팅

| 증상 | 원인 / 해결 |
|---|---|
| 흰 화면만 나옴 | `app.js`, `app.css`가 `index.html`과 같은 폴더에 있는지 확인 |
| 홈 화면 추가가 일반 북마크처럼 됨 | Chrome 말고 **Safari**에서 추가해야 함 |
| 글꼴이 어색 | Google Fonts 첫 로딩 중. 인터넷 연결 상태에서 새로고침 1회 |
| 데이터가 사라짐 | Safari "방문 기록 및 데이터 지우기" 시 localStorage도 삭제됨. JSON 백업 활용 |
