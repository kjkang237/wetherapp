# 온도계

Open-Meteo API를 사용해 현재 날씨와 예보를 확인할 수 있는 반응형 웹앱입니다. 컴퓨터와 휴대폰에서 모두 사용할 수 있으며, 별도의 API 키가 필요하지 않습니다.

## 제공하는 정보

- 현재 기온과 날씨 상태
- 체감온도, 습도, 바람, 강수량
- 현재 시점부터 24시간까지의 시간별 예보
- 7일간의 최고·최저기온과 날씨 상태
- 시간별·일별 강수 확률
- PM2.5, PM10, 유럽 기준 대기질 지수(AQI)
- 섭씨(°C)와 화씨(°F) 단위 전환

## 사용 방법

1. 화면 오른쪽 위의 검색창에 도시 이름을 입력합니다.
2. `Enter` 키를 누르면 해당 지역의 날씨를 불러옵니다.
3. `°C` 또는 `°F` 버튼을 눌러 온도 단위를 변경합니다.

한국어 도시 이름을 검색할 수 있으며, 서울·부산·대구·인천·광주·대전·울산·제주 등의 주요 지역을 지원합니다.

## 실행 방법

Node.js가 설치되어 있어야 합니다.

```bash
# 프로젝트 폴더로 이동
cd weatherapp

# 필요한 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

실행이 완료되면 터미널에 표시되는 주소를 브라우저에서 엽니다. 기본 주소는 다음과 같습니다.

```text
http://localhost:5173/
```

## 빌드

배포용 파일을 만들거나 코드에 문제가 없는지 확인하려면 다음 명령을 실행합니다.

```bash
npm run build
```

빌드 결과물은 `dist` 폴더에 생성됩니다.

## 기술 스택

- React
- TypeScript
- Vite
- Lucide React 아이콘
- ShadCN 스타일을 참고한 카드 및 디자인 토큰

## 사용한 API

이 앱은 [Open-Meteo](https://open-meteo.com/)의 공개 API를 사용합니다.

- [날씨 예보 API](https://open-meteo.com/en/docs)
- [대기질 API](https://open-meteo.com/en/docs/air-quality-api)
- [지오코딩 API](https://open-meteo.com/en/docs/geocoding-api)

Open-Meteo의 API 응답 상태나 네트워크 환경에 따라 데이터 표시가 잠시 늦어질 수 있습니다.
