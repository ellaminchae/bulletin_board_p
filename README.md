# 게시판

## 필요한 것
- Node.js
- Docker

## 1. 백엔드 실행
```bash
cd backend
npm install
cp .env.example .env
```

`.env`를 채웁니다. 아래는 예시입니다.

| 이름 | 예시 | 설명 |
|---|---|---|
| PORT | 3000 | 서버 포트 |
| HOST | http://localhost:3000 | Swagger에서 쓰는 서버 주소 |
| POSTGRES_PORT | 5431 | DB 포트 |
| POSTGRES_USER | board_user | 소문자와 _만 사용 |
| POSTGRES_PASSWORD | 직접 정하기 | 영문과 숫자만 사용 |
| POSTGRES_DB | board_db | 소문자와 _만 사용 |
| DATABASE_URL | postgresql://사용자:비밀번호@localhost:5431/DB이름 | 위의 DB 값과 같게 |
| FRONT_URL | http://localhost:5173 | 프론트 주소. 끝에 /를 붙이지 않음 |
| JWT_ACCESS_SECRET | 32자 이상 | 액세스 토큰 서명용 |
| JWT_REFRESH_SECRET | 32자 이상 | 위와 다른 값 사용 |
| JWT_ACCESS_TTL | 900 | 15분 (초 단위) |
| JWT_REFRESH_TTL | 604800 | 7일 (초 단위) |

```bash
docker compose up -d
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

API 문서: http://localhost:3000/api

## 2. 프론트 실행
새 터미널을 열고 최상위 폴더에서 실행합니다.

```bash
cd frontend
npm install
cp .env.example .env
```

`.env`의 `VITE_API_URL`에 백엔드 주소(http://localhost:3000)를 적습니다.

```bash
npm run dev
```

화면: http://localhost:5173