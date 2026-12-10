import React, { useEffect, useRef } from 'react'
import useKakaoLoader from '../hooks/useKakaoLoader'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { bedStatus } from '../api/emergency'

// 응급실 마커: 가용병상 상태 색의 핀 + 흰 십자
const pinSvg = (color) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40"><path d="M16 39s13-12.6 13-23A13 13 0 0 0 3 16c0 10.4 13 23 13 23z" fill="${color}" stroke="white" stroke-width="2"/><path d="M14 9h4v5h5v4h-5v5h-4v-5H9v-4h5z" fill="white"/></svg>`
const markerImageCache = {}
const getErMarkerImage = (color) => {
  const { kakao } = window
  if (!markerImageCache[color]) {
    markerImageCache[color] = new kakao.maps.MarkerImage(
      'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(pinSvg(color)),
      new kakao.maps.Size(32, 40),
      { offset: new kakao.maps.Point(16, 40) }
    )
  }
  return markerImageCache[color]
}

export const getDirectionUrl=(spot)=>
  `https://map.kakao.com/link/to/${encodeURIComponent(spot.name)},${spot.lat},${spot.lng}`


const makeInfoHtml = (spot, fav) => {
  const st = bedStatus(spot.beds)
  return `
        <div class="p-2 min-w-[180px]">
          <div class="font-semibold text-sm">
            ${fav ? '❤' : '♡'}
            ${spot.name}</div>
          <div class="text-xs mt-1" style="color:${st.color}"><b>${st.label}</b> · 가용병상 ${spot.beds ?? '-'}</div>
          <div class="text-xs text-slate-500 mt-1">${spot.detail || '-'}</div>
          <div class="text-xs text-slate-500">${spot.phone || '-'}</div>
          <a href="${getDirectionUrl(spot)}" target="_blank" rel="noreferrer" class="mt-2 inline-block rounded bg-yellow-300 px-2 py-0.5 text-xs font-semibold text-slate-900">
            길찾기
          </a>
        </div>
`
}

const MapView = ({ selectedSpot, spots = [], center, onIdle }) => {
  const { isFavorite } = useFavoritesContext()
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const infoRef = useRef(null)
  const { ready, error } = useKakaoLoader()
  const openSpotRef=useRef(null)
  const onIdleRef = useRef(onIdle)
  onIdleRef.current = onIdle

  useEffect(() => {
    if (!ready || !mapRef.current || mapInstanceRef.current) return

    const { kakao } = window

    mapInstanceRef.current = new window.kakao.maps.Map(mapRef.current, {
      center: new kakao.maps.LatLng(37.2636, 127.0286),
      level: 7
    })

    infoRef.current = new window.kakao.maps.InfoWindow({
      zIndex: 10,
      removable: true
    })

    // 지도 이동이 끝나면 중심 좌표를 부모에게 알려줌 (이 지역에서 다시 찾기용)
    const map = mapInstanceRef.current
    kakao.maps.event.addListener(map, 'idle', () => {
      const c = map.getCenter()
      onIdleRef.current?.({ lat: c.getLat(), lng: c.getLng() })
    })

  }, [ready])

  // 부모가 지도 이동을 요청할 때 (내 위치 등)
  useEffect(() => {
    if (!ready || !center || !mapInstanceRef.current) return
    mapInstanceRef.current.setCenter(new window.kakao.maps.LatLng(center.lat, center.lng))
    mapInstanceRef.current.setLevel(6)
  }, [ready, center])

  useEffect(() => {

    if (!ready || !selectedSpot || !window.kakao?.maps || !mapInstanceRef.current) return

    const map = mapInstanceRef.current
    const { lat, lng } = selectedSpot

    if (!lat || !lng) return

    const position = new window.kakao.maps.LatLng(Number(lat), Number(lng))
    map.setCenter(position)
    map.setLevel(3)

    const marker = markersRef.current.find(
      (m) => m.spot?.name == selectedSpot.name
    )

    if (marker && infoRef.current) {
      infoRef.current.setContent(makeInfoHtml(selectedSpot,isFavorite(selectedSpot))
      )
      infoRef.current.open(map, marker)
      openSpotRef.current=selectedSpot
    }

  }, [ready, selectedSpot])


  useEffect(() => {
    if (!ready || !mapInstanceRef.current) return

    const map = mapInstanceRef.current

    markersRef.current.forEach((m) => m.setMap(null))
    markersRef.current = []

    spots.forEach((spot) => {
      if (!spot.lat || !spot.lng) return
      const position = new window.kakao.maps.LatLng(Number(spot.lat), Number(spot.lng))
      const marker = new window.kakao.maps.Marker({
        position,
        map,
        image: getErMarkerImage(bedStatus(spot.beds).color),
      })

      marker.spot = spot
      markersRef.current.push(marker)
      window.kakao.maps.event.addListener(marker, 'click', () => {
        if (infoRef.current) {
          infoRef.current.setContent(makeInfoHtml(spot,isFavorite(spot))
          )
          infoRef.current.open(map, marker)
          openSpotRef.current=spot
        }
      })
    })
  }, [ready, spots])

useEffect(() => {
  if (!infoRef.current || !openSpotRef.current) return
  const spot = openSpotRef.current
  infoRef.current.setContent(makeInfoHtml(spot, isFavorite(spot)))
}, [isFavorite])
  return (
    <div className='relative h-full w-full'>
      <div ref={mapRef} className='h-full w-full' />
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 p-6 text-center">
          <div className="text-sm font-semibold text-slate-700">
            {error ? '지도를 불러오지 못했어요' : '지도를 불러오는 중....'}
          </div>
          {error && (
            <p className="max-w-xs text-xs leading-relaxed text-slate-500">
              {error.message} <br />
              .env 키 이름과 카카오 개발자 콘솔 도메인 localhost:5173
              카카오 맵 사용설정을 확인해 보세요
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default MapView