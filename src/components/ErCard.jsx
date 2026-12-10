import React from 'react'
import { bedStatus } from '../api/emergency'
import { getDirectionUrl } from './MapView'

const TONE = {
  emerald: { bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  amber: { bar: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  rose: { bar: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
  slate: { bar: 'bg-slate-300', badge: 'bg-slate-100 text-slate-500 ring-slate-400/20' },
}

const ErCard = ({ er, selected, onSelect, fav, onToggleFav }) => {
  const st = bedStatus(er.beds)
  const tone = TONE[st.tone]
  return (
    <li
      onClick={onSelect}
      className={`relative cursor-pointer overflow-hidden rounded-xl border p-3 pl-4 transition ${selected
        ? 'border-rose-400 bg-rose-50/40 ring-2 ring-rose-500/20'
        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${tone.bar}`} />
      <div className='flex items-start gap-2'>
        <div className='min-w-0 flex-1'>
          <div className='flex items-center gap-1.5'>
            <span className='truncate text-sm font-semibold'>{er.name}</span>
            {er.distance != null && (
              <span className='shrink-0 text-[11px] text-slate-400'>{er.distance.toFixed(1)}km</span>
            )}
          </div>
          <div className='mt-0.5 truncate text-xs text-slate-500'>{er.level}</div>
        </div>
        <div className={`shrink-0 rounded-lg px-2 py-1 text-center ring-1 ring-inset ${tone.badge}`}>
          <div className='text-base font-bold leading-none'>{er.beds ?? '-'}</div>
          <div className='mt-0.5 text-[10px] font-medium'>{st.label}</div>
        </div>
      </div>

      <div className='mt-2 flex flex-wrap items-center gap-1.5 text-[11px]'>
        {er.ct && <span className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'>CT</span>}
        {er.mri && <span className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'>MRI</span>}
        {er.updatedAt && <span className='text-slate-400'>{er.updatedAt} 기준</span>}
      </div>

      <div className='mt-2 flex gap-1.5' onClick={(e) => e.stopPropagation()}>
        {/* {er.phone && (
          <a href={`tel:${er.phone}`} className='flex-1 rounded-lg bg-rose-600 py-1.5 text-center text-xs font-semibold text-white hover:bg-rose-700'>
            📞 응급실 전화
          </a>
        )} */}
        <a
          href={getDirectionUrl(er)}
          target='_blank' rel='noreferrer'
          className='flex-1 rounded-lg border border-slate-200 py-1.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50'
        >
          길찾기
        </a>
        <button
          onClick={onToggleFav}
          aria-label={fav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
          className={`w-9 rounded-lg border border-slate-200 text-base ${fav ? 'text-rose-500' : 'text-slate-300 hover:text-rose-400'}`}
        >
          {fav ? '❤' : '♡'}
        </button>
      </div>
    </li>
  )
}

export default ErCard
