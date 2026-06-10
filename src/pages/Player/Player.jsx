import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './Player.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { tmdbFetch } from '../../tmdb'

const Player = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [apiData, setApiData] = useState({ name: '', key: '', published_at: '', type: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [errorDetails, setErrorDetails] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!id) return

    setLoading(true)
    setError(null)
    setErrorDetails(null)

    tmdbFetch(`https://api.themoviedb.org/3/movie/${id}/videos?language=en-US`)
      .then(res => {
        if (!res.ok) {
          setError(`TMDB videos fetch failed: ${res.status} ${res.statusText}`)
          setErrorDetails({ status: res.status, statusText: res.statusText })
          throw new Error(`TMDB videos fetch failed: ${res.status} ${res.statusText}`)
        }
        return res.json()
      })
      .then(res => {
        const results = Array.isArray(res.results) ? res.results : []
        const youtubeTrailer = results.find(v => v.site === 'YouTube' && v.type === 'Trailer')
        const youtubeTeaser = results.find(v => v.site === 'YouTube' && v.type === 'Teaser')
        const anyYoutube = results.find(v => v.site === 'YouTube')
        const firstVideo = youtubeTrailer || youtubeTeaser || anyYoutube || results[0] || null
        if (!firstVideo || !firstVideo.key) {
          setError('Trailer unavailable for this title.')
          setApiData({})
        } else {
          setApiData(firstVideo)
        }
      })
      .catch(err => {
        console.error(err)
        if (!error) setError('Unable to load trailer. Please try again later.')
      })
      .finally(() => setLoading(false))
  }, [id, reloadKey])

  return (
    <div className='player'>
      <button className='player-back' type='button' onClick={() => navigate(-2)} aria-label='Go back'>
        <img src={back_arrow_icon} alt='Back' />
      </button>
      <div className='player-content'>
        {loading ? (
          <div className='player-state'>Loading trailer…</div>
        ) : error ? (
          <div className='player-fallback'>
              <p>{error}</p>
              {errorDetails && (
                <p style={{ color: 'var(--muted)' }}>Error: {errorDetails.status} {errorDetails.statusText}</p>
              )}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type='button' onClick={() => setReloadKey(k => k + 1)} className='btn-primary'>Retry Trailer</button>
                <button type='button' onClick={() => navigate('/')} className='btn-secondary'>Return to Home</button>
              </div>
          </div>
        ) : (
          <iframe
            width='100%'
            height='100%'
            src={`https://www.youtube.com/embed/${apiData.key}`}
            title='trailer'
            frameBorder='0'
            allowFullScreen
          />
        )}
      </div>
      {!loading && !error && apiData && (
        <div className='player-info'>
          <p>{apiData.published_at ? apiData.published_at.slice(0, 10) : 'Unknown date'}</p>
          <p>{apiData.name}</p>
          <p>{apiData.type}</p>
        </div>
      )}
    </div>
  )
}

export default Player
