# SVG 스프라이트 시스템 - 가이드

## 🎯 핵심 요약

이 프로젝트는 SVG 아이콘을 **Sprite 방식**으로 관리합니다.

- **로컬 개발**: HTML 파일에 SVG 코드를 직접 넣어야 아이콘이 보입니다
- **서버 배포**: `assets/icons/sprite.svg` 파일만 올리면 자동으로 작동합니다

---

## 📌 로컬에서 SVG가 안 보이는 이유

브라우저 보안 정책 때문에 로컬 파일(`file://`)에서는 외부 파일을 불러올 수 없습니다.

**해결책**: HTML 파일(index.html, sports.html)의 `<body>` 시작 부분(30-96줄)에 SVG 코드를 인라인으로 포함시켜야 합니다.

```html
<!-- index.html 30-96줄 -->
<svg
  xmlns="http://www.w3.org/2000/svg"
  style="display: none;"
  id="svg-sprite-container"
>
  <symbol id="icon_Notice" viewBox="0 0 19 19">...</symbol>
  <!-- ... 모든 아이콘들 ... -->
</svg>
```

---

## 🚀 서버 배포 시 작업 방법

### 옵션 1: 인라인 SVG 제거 (권장)

- HTML 파일에서 30-96줄 인라인 SVG 코드 삭제
- `assets/icons/sprite.svg` 파일만 서버에 업로드
- `sprite-loader.js`가 자동으로 `sprite.svg`를 로드함

### 옵션 2: 인라인 SVG 유지 (간단)

- 아무 작업 없이 그대로 배포
- HTML 파일이 조금 커지지만 동작은 정상

---

## 🔧 유지보수

### 아이콘 추가/수정/삭제

1. `assets/icons/sprite.svg` 파일에서 작업
2. 로컬 확인이 필요하면 HTML 인라인 SVG도 함께 업데이트

### 아이콘 사용법

```html
<svg class="icon">
  <use href="#icon_아이콘명"></use>
</svg>
```

---

## ⚠️ 문제 해결

| 문제                      | 원인                   | 해결                                  |
| ------------------------- | ---------------------- | ------------------------------------- |
| 로컬에서 아이콘 안 보임   | 인라인 SVG 없음        | HTML에 SVG 코드 추가                  |
| 서버에서 아이콘 안 보임   | `sprite.svg` 파일 없음 | `assets/icons/sprite.svg` 업로드 확인 |
| 아이콘 추가했는데 안 보임 | ID 불일치              | `href="#icon_아이콘명"` 확인          |

---

## 📝 체크리스트

### 로컬 개발 시

- [ ] HTML 파일에 인라인 SVG 코드 포함 (30-96줄)
- [ ] `sprite-loader.js` 파일 경로 확인

### 서버 배포 시

- [ ] `assets/icons/sprite.svg` 파일 업로드
- [ ] (선택) HTML 인라인 SVG 제거

---

**💡 Tip**: 서버 배포 시에는 인라인 SVG를 제거해도 되고, 그대로 둬도 됩니다. 둘 다 정상 작동합니다!
