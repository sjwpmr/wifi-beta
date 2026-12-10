import React from 'react'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { Link } from 'react-router-dom'
import { getDirectionUrl } from '../components/MapView'

const FavoritesPage = () => {
  const { favorites, remove } = useFavoritesContext()

  return (
    <div className='mx-auto max-w-3xl'>
      <div className='flex items-end justify-between'>
        <div>
          <h1 className='text-xl font-bold'>Favorites</h1>
          <p className='mt-1 text-sm text-slate-500'>즐겨찾기한 응급실</p>
        </div>
        <span className='rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600'>
          {favorites.length}곳
        </span>
      </div>

      {favorites.length === 0 ? (
        <div className='mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center'>
          <div className='text-3xl'>🤍</div>
          <p className='mt-2 text-sm font-semibold text-slate-700'>아직 즐겨찾기가 없어요</p>
          <p className='mt-1 text-xs text-slate-500'>지도에서 ♡를 눌러 자주 가는 응급실을 저장해 보세요</p>
          <Link to='/map' className='mt-4 inline-block rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700'>
            지도로 가기
          </Link>
        </div>
      ) : (
        <ul className='mt-5 grid gap-3 sm:grid-cols-2'>
          {favorites.map((f, i) => (
            <li key={i} className='flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md'>
              <div className='flex items-start justify-between gap-2'>
                <div className='min-w-0'>
                  <div className='truncate text-sm font-bold'>{f.name}</div>
                  {f.level && (
                    <span className='mt-1 inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600'>
                      {f.level}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => remove(f)}
                  aria-label='즐겨찾기 제거'
                  className='shrink-0 text-lg text-rose-500 transition hover:scale-110'
                >
                  ❤
                </button>
              </div>

              <p className='mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500'>{f.detail}</p>
              {f.phone && <p className='mt-1 text-xs text-slate-500'>📞 {f.phone}</p>}

              <div className='mt-4 flex gap-1.5'>
                <Link
                  to='/map'
                  state={{ selectedSpot: f }}
                  className='flex-1 rounded-lg bg-rose-600 py-1.5 text-center text-xs font-semibold text-white hover:bg-rose-700'
                >
                  지도에서 보기
                </Link>
                <a
                  href={getDirectionUrl(f)}
                  target='_blank'
                  rel='noreferrer'
                  className='flex-1 rounded-lg border border-slate-200 py-1.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50'
                >
                  길찾기
                </a>
                {/* {f.phone && (
                  <a
                    href={`tel:${f.phone}`}
                    className='rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:bg-slate-50'
                    aria-label='전화'
                  >
                    📞
                  </a>
                )} */}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default FavoritesPage
