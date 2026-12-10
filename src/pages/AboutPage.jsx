import React from 'react'

const AboutPage = () => {
  return (
   <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-xl font-bold">About</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        ER Spot은 내 주변 응급실의 위치와 실시간 가용병상을 지도에서 확인할 수 있는 서비스입니다. 위급할 때는 바로 119에 전화하세요.
      </p>
      <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-rose-600">검색</b>병원 이름·주소로 찾기</li>
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-rose-600">지도</b>응급실 마커와 병상 현황</li>
        <li className="rounded-xl bg-slate-50 p-4"><b className="block text-rose-600">즐겨찾기</b>가까운 병원 저장</li>
      </ul>
    </div>
  )
}

export default AboutPage