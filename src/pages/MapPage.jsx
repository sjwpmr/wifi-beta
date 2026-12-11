import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import MapView from '../components/MapView'
import ErCard from '../components/ErCard'
import { useLocation } from 'react-router-dom'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { isSameSpot } from '../hooks/useFavorites'
import { fetchNearbyER } from '../api/emergency'

const DEFAULT_CENTER = { lat: 37.2636, lng: 127.0286 }

const MapPage = () => {
  const [input, setInput] = useState('')
  const [q, setQ] = useState('')
  const [selectedSpot, setSelectedSpot] = useState(null)

  const [erData, setErData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [mapCenter, setMapCenter] = useState(null) // 지도를 이동시킬 때만 설정
  const centerRef = useRef(DEFAULT_CENTER) // 현재 지도 중심 (idle 이벤트로 갱신)

  const { state } = useLocation()
  const { toggle, isFavorite } = useFavoritesContext()

  useEffect(() => {
    if (state?.selectedSpot) {
      setSelectedSpot(state.selectedSpot)
    }
  }, [state?.selectedSpot])

  // 좌표 주변 응급실 + 실시간 병상 조회
  const load = useCallback(async (pos) => {
    setLoading(true)
    setError(null)
    try {
      setErData(await fetchNearbyER(pos))
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  // 내 위치 → 실패하면 현재 지도 중심 기준
  const findNearMe = useCallback(() => {
    if (!navigator.geolocation) return load(centerRef.current)
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const p = { lat: coords.latitude, lng: coords.longitude }
        setMapCenter(p)
        load(p)
      },
      () => load(centerRef.current),
      { timeout: 5000 }
    )
  }, [load])

  useEffect(() => {
    // 즐겨찾기에서 넘어온 경우엔 그 장소를 보여주고, 목록은 기본 위치로 조회
    if (state?.selectedSpot) load(DEFAULT_CENTER)
    else findNearMe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const keyword = q.trim().toLowerCase()
    if (!keyword) return erData
    return erData.filter((x) => (x.name + ' ' + x.detail).toLowerCase().includes(keyword))
  }, [q, erData])

  const spotsToShow = useMemo(() => {
    if (!selectedSpot) return filtered
    if (filtered.some((f) => isSameSpot(f, selectedSpot))) return filtered
    return [selectedSpot, ...filtered]
  }, [filtered, selectedSpot])

  const onClickSearch = () => {
    setQ(input)
    setInput('')
  }

  return (
    <div className='grid gap-4 lg:h-[calc(100vh-2rem)] lg:grid-cols-[360px_minmax(0,1fr)]'>
      <section className='flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
        <div className='border-b border-slate-100 px-5 py-3'>
          <h1 className='text-base font-bold'>Map</h1>
          <p className='text-xs text-slate-500'>마커나 목록을 누르면 위치를 보여줘요</p>
        </div>
        <div className='relative grid h-[45vh] lg:h-auto lg:flex-1'>
          <MapView
            selectedSpot={selectedSpot}
            spots={spotsToShow}
            center={mapCenter}
            onIdle={(c) => { centerRef.current = c }}
          />
          <button
            onClick={() => load(centerRef.current)}
            className='absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-md ring-1 ring-slate-200 hover:bg-slate-50'
          >
            ↻ 이 지역에서 응급실 찾기
          </button>
        </div>
      </section>

      <aside className='flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:order-first'>
        <div className='px-5 pt-4'>
          <div className='flex items-center justify-between'>
            <h2 className='text-base font-bold'>ER Spot</h2>
            <button onClick={findNearMe}
              className='rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50'>
              📍 내 위치
            </button>
          </div>
          <p className='mt-1 text-xs text-slate-500'>
            가까운 순 <b className='text-rose-600'>{filtered.length}</b>곳 표시
          </p>
          {/* <div className='mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700'>
            생명이 위급하면 바로 <a href='tel:119' className='font-bold underline'>119</a>에 전화하세요.
            병상 정보는 병원이 입력한 값이라 실제와 다를 수 있어요.
          </div> */}
        </div>
        <div className='flex gap-2 border-b border-slate-100 px-5 py-3'>
          <input type='text'
            value={input}
            onKeyDown={(e) => e.key === 'Enter' && onClickSearch()}
            onChange={(e) => {
              setInput(e.target.value)
              setQ(e.target.value) // 칠 때마다 바로 검색
            }}
            placeholder='병원 이름이나 주소를 검색하세요'
            className='min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-rose-500 focus:bg-white focus:ring-4 focus:ring-rose-500/10' />
          <button className='shrink-0 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700' onClick={onClickSearch}>검색</button>
        </div>
        <ul className='max-h-[60vh] flex-1 space-y-2 overflow-auto p-3 lg:max-h-none'>
          {loading && <li className='p-6 text-center text-sm text-slate-400'>응급실 정보를 불러오는 중…</li>}
          {!loading && error && (
            <li className='rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500'>
              <b className='block text-sm text-slate-700'>불러오지 못했어요</b>
              {error.message}
            </li>
          )}
          {!loading && !error && filtered.length === 0 && (
            <li className='p-6 text-center text-sm text-slate-400'>표시할 응급실이 없어요</li>
          )}
          {!loading && filtered.map((item) => (
            <ErCard
              key={item.id}
              er={item}
              selected={isSameSpot(selectedSpot, item)}
              onSelect={() => setSelectedSpot(item)}
              fav={isFavorite(item)}
              onToggleFav={() => toggle(item)}
            />
          ))}
        </ul>
      </aside>
    </div>
  )
}

export default MapPage
