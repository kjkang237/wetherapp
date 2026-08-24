import { useEffect, useState } from 'react'
import { Cloud, CloudRain, Droplets, MapPin, Navigation, Search, Sun, Wind } from 'lucide-react'
import './App.css'

type Location = { name: string; country: string; latitude: number; longitude: number }
type WeatherData = { current: { temperature_2m: number; relative_humidity_2m: number; apparent_temperature: number; precipitation: number; weather_code: number; wind_speed_10m: number }; hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; weather_code: number[] }; daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[]; weather_code: number[] } }
type AirData = { hourly: { pm10: number[]; pm2_5: number[]; european_aqi: number[] } }

const weatherLabel = (code: number) => code === 0 ? '맑음' : code < 3 ? '구름 조금' : code < 50 ? '안개' : code < 70 ? '비' : code < 80 ? '눈' : '소나기'
const weatherIcon = (code: number, size = 24) => code === 0 ? <Sun size={size} /> : code >= 51 ? <CloudRain size={size} /> : <Cloud size={size} />
const formatDay = (date: string, index: number) => index === 0 ? '오늘' : new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(new Date(`${date}T12:00:00`))
const formatHour = (date: string) => new Intl.DateTimeFormat('ko-KR', { hour: 'numeric' }).format(new Date(date))
const cityAliases: Record<string, string> = { 제주: 'Jeju City', 제주도: 'Jeju City', 서울: 'Seoul', 부산: 'Busan', 대구: 'Daegu', 인천: 'Incheon', 광주: 'Gwangju', 대전: 'Daejeon', 울산: 'Ulsan' }

function App() {
  const [location, setLocation] = useState<Location>({ name: '서울', country: '대한민국', latitude: 37.5667, longitude: 126.9784 })
  const [query, setQuery] = useState('')
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [air, setAir] = useState<AirData | null>(null)
  const [unit, setUnit] = useState<'celsius' | 'fahrenheit'>('celsius')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const degree = (value: number) => Math.round(unit === 'celsius' ? value : value * 9 / 5 + 32)
  const unitMark = '°'

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('')
      try {
        const params = 'latitude=' + location.latitude + '&longitude=' + location.longitude
        const [weatherResponse, airResponse] = await Promise.all([
          fetch('https://api.open-meteo.com/v1/forecast?' + params + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&forecast_days=7&timezone=auto'),
          fetch('https://air-quality-api.open-meteo.com/v1/air-quality?' + params + '&hourly=pm10,pm2_5,european_aqi&forecast_days=1&timezone=auto'),
        ])
        if (!weatherResponse.ok || !airResponse.ok) throw new Error('날씨를 불러오지 못했습니다.')
        setWeather(await weatherResponse.json()); setAir(await airResponse.json())
      } catch { setError('데이터를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.') } finally { setLoading(false) }
    }
    load()
  }, [location])

  const searchCity = async (event: React.FormEvent) => {
    event.preventDefault(); if (!query.trim()) return
    setError('')
    try {
      const searchTerms = [query.trim(), cityAliases[query.trim()]].filter(Boolean)
      let city
      for (const term of searchTerms) {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=10&language=ko&format=json`)
        const result = await response.json()
        city = result.results?.find((item: { country_code?: string }) => item.country_code === 'KR') ?? result.results?.[0]
        if (city) break
      }
      if (!city) throw new Error('검색 결과 없음')
      setLocation({ name: city.name, country: city.country, latitude: city.latitude, longitude: city.longitude }); setQuery('')
    } catch { setError('검색 결과가 없습니다. 도시 이름을 다시 확인해주세요.') }
  }

  return (
    <main className="shell">
      <header className="topbar"><div className="brand"><span className="brand-mark"><Cloud size={20} /></span><span>온도계</span></div><div className="header-actions"><form onSubmit={searchCity} className="search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="도시 검색" aria-label="도시 검색" /></form><button className="unit-toggle" onClick={() => setUnit(unit === 'celsius' ? 'fahrenheit' : 'celsius')}><span className={unit === 'celsius' ? 'active' : ''}>°C</span><span className={unit === 'fahrenheit' ? 'active' : ''}>°F</span></button></div></header>
      <section className="location-row"><div><p className="eyebrow">실시간 날씨</p><h1><MapPin size={25} /> {location.name}</h1><p className="muted">{location.country} · Open-Meteo 데이터</p></div><button className="locate" title="현재 위치"><Navigation size={17} /> 내 위치</button></section>
      {loading && <div className="status">날씨 데이터를 불러오는 중...</div>}
      {error && <div className="status error">{error}</div>}
      {weather && !loading && <>
        <section className="overview-grid"><article className="hero-card"><div><p className="eyebrow light">현재 날씨</p><div className="temperature">{degree(weather.current.temperature_2m)}<sup>{unitMark}{unit === 'celsius' ? 'C' : 'F'}</sup></div><h2>{weatherLabel(weather.current.weather_code)}</h2><p className="light-muted">체감 {degree(weather.current.apparent_temperature)}{unitMark} · 강수량 {weather.current.precipitation}mm</p></div><div className="hero-icon">{weatherIcon(weather.current.weather_code, 68)}</div></article><article className="detail-card"><div className="card-heading"><span>오늘의 상세</span><span className="live-dot">● LIVE</span></div><div className="metric-grid"><div><Droplets size={18} /><span>습도</span><strong>{weather.current.relative_humidity_2m}%</strong></div><div><Wind size={18} /><span>바람</span><strong>{Math.round(weather.current.wind_speed_10m)} km/h</strong></div><div><CloudRain size={18} /><span>강수</span><strong>{weather.current.precipitation} mm</strong></div><div><Sun size={18} /><span>자외선</span><strong>보통</strong></div></div></article></section>
        <section className="section-block"><div className="section-title"><div><p className="eyebrow">지금부터 24시간</p><h2>시간별 예보</h2></div><span className="caption">강수 확률 · 기온</span></div><div className="hourly-row">{weather.hourly.time.slice(0, 24).map((time, index) => <div className="hour" key={time}><span className="time">{index === 0 ? '지금' : formatHour(time)}</span>{weatherIcon(weather.hourly.weather_code[index], 22)}<strong>{degree(weather.hourly.temperature_2m[index])}{unitMark}</strong><span className="rain">{weather.hourly.precipitation_probability[index]}%</span></div>)}</div></section>
        <section className="lower-grid"><article className="section-block week"><div className="section-title"><div><p className="eyebrow">한눈에 보기</p><h2>7일 예보</h2></div></div><div className="week-list">{weather.daily.time.map((date, index) => <div className="day" key={date}><span className="day-name">{formatDay(date, index)}</span><span className="day-weather">{weatherIcon(weather.daily.weather_code[index], 23)}<b>{weatherLabel(weather.daily.weather_code[index])}</b></span><span className="day-rain"><CloudRain size={14} /> {weather.daily.precipitation_probability_max[index]}%</span><span className="temps"><b>{degree(weather.daily.temperature_2m_max[index])}{unitMark}</b> <span>{degree(weather.daily.temperature_2m_min[index])}{unitMark}</span></span></div>)}</div></article><article className="air-card"><div className="section-title"><div><p className="eyebrow">대기 상태</p><h2>미세먼지</h2></div><Wind size={20} /></div>{air && <><div className="aqi-score"><strong>{Math.round(air.hourly.european_aqi[0])}</strong><span>좋음</span></div><div className="aqi-bar"><i /></div><div className="air-values"><span>PM2.5 <b>{Math.round(air.hourly.pm2_5[0])} µg/m³</b></span><span>PM10 <b>{Math.round(air.hourly.pm10[0])} µg/m³</b></span></div></>}</article></section>
      </>}
      <footer>날씨 데이터 제공 <a href="https://open-meteo.com/" target="_blank">Open-Meteo</a> · 매시간 자동 업데이트</footer>
    </main>
  )
}

export default App
