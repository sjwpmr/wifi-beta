// 국립중앙의료원 전국 응급의료기관 정보 조회 서비스 (공공데이터포털)
// 개발 중에는 vite.config.js 의 프록시(/api/er)를 거쳐 CORS 문제를 피합니다.
const BASE = '/api/er'
const KEY = import.meta.env.VITE_ER_API_KEY // 공공데이터포털 "디코딩(Decoding)" 키

const parseItems = (xmlText) => {
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml')
  const authMsg = doc.querySelector('returnAuthMsg')?.textContent
  if (authMsg) throw new Error(`API 인증 오류: ${authMsg}`)
  const code = doc.querySelector('resultCode')?.textContent
  if (code && code !== '00') {
    throw new Error(doc.querySelector('resultMsg')?.textContent || `API 오류 (${code})`)
  }
  return [...doc.querySelectorAll('item')].map((item) =>
    Object.fromEntries([...item.children].map((c) => [c.tagName, c.textContent.trim()]))
  )
}

const request = async (path, params) => {
  if (!KEY) throw new Error('VITE_ER_API_KEY 없음 (.env 확인)')
  const qs = new URLSearchParams({ serviceKey: KEY, pageNo: 1, ...params })
  const res = await fetch(`${BASE}/${path}?${qs}`)
  if (!res.ok) throw new Error(`응급실 API 요청 실패 (HTTP ${res.status})`)
  return parseItems(await res.text())
}

const toNum = (v) => (v === undefined || v === '' ? null : Number(v))

// "20261209143000" -> "12/09 14:30"
const formatTime = (s) =>
  s && s.length >= 12 ? `${s.slice(4, 6)}/${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}` : null

/**
 * 좌표 주변 응급실 + 실시간 가용병상을 합쳐서 반환
 * 1) getEgytLcinfoInqire: 위치 기준 가까운 응급의료기관 (거리 포함)
 * 2) getEmrrmRltmUsefulSckbdInfoInqire: 시도별 실시간 가용병상 → hpid로 병합
 */
export const fetchNearbyER = async ({ lat, lng }, size = 20) => {
  const base = await request('getEgytLcinfoInqire', {
    WGS84_LAT: lat,
    WGS84_LON: lng,
    numOfRows: size,
  })
  if (!base.length) return []

  // 주소 첫 단어(시도)로 실시간 정보를 조회. 경계 지역이면 시도가 2개일 수 있음
  const sidos = [...new Set(base.map((b) => (b.dutyAddr || '').split(' ')[0]).filter(Boolean))]
  const realtimeLists = await Promise.all(
    sidos.map((sido) =>
      request('getEmrrmRltmUsefulSckbdInfoInqire', { STAGE1: sido, numOfRows: 500 }).catch((e) => {
        console.warn('실시간 병상 조회 실패', sido, e)
        return []
      })
    )
  )
  const realtime = new Map(realtimeLists.flat().map((r) => [r.hpid, r]))

  return base
    .map((b) => {
      const rt = realtime.get(b.hpid)
      return {
        type: 'er',
        id: b.hpid,
        name: b.dutyName,
        detail: b.dutyAddr,
        phone: rt?.dutyTel3 || b.dutyTel1, // dutyTel3 = 응급실 직통
        lat: Number(b.latitude),
        lng: Number(b.longitude),
        distance: toNum(b.distance), // km
        level: b.dutyEmclsName || b.dutyDivName, // 권역/지역응급의료센터 등
        beds: rt ? toNum(rt.hvec) : null, // 응급실 일반 가용병상
        ct: rt?.hvctayn === 'Y',
        mri: rt?.hvmriayn === 'Y',
        updatedAt: formatTime(rt?.hvidate),
      }
    })
    .filter((x) => x.lat && x.lng)
    .sort((a, b) => (a.distance ?? 99) - (b.distance ?? 99))
}

// 가용병상 수 → 상태 (색은 지도 마커와 카드에서 같이 씀)
export const bedStatus = (beds) => {
  if (beds == null) return { label: '정보없음', tone: 'slate', color: '#94a3b8' }
  if (beds <= 0) return { label: '포화', tone: 'rose', color: '#e11d48' }
  if (beds <= 3) return { label: '혼잡', tone: 'amber', color: '#f59e0b' }
  return { label: '여유', tone: 'emerald', color: '#10b981' }
}
