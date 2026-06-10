import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './MovieDetailModal.css'
import { tmdbFetch } from '../../tmdb'

const MovieDetailModal = ({ movieId, isSaved, onToggleSave, onClose }) => {
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!movieId) return

    const controller = new AbortController()
    const url = `https://api.themoviedb.org/3/movie/${movieId}?language=en-US&append_to_response=videos,credits`

    async function loadDetail() {
      setLoading(true)
      setError(null)
      try {
        const res = await tmdbFetch(url, { signal: controller.signal })
        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.status_message || 'Unable to load movie details')
        }
        setMovie(data)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        setLoading(false)
      }
    }

    loadDetail()

    return () => controller.abort()
  }, [movieId])

  if (!movieId) return null

  const trailer = movie?.videos?.results?.find(
    item => item.site === 'YouTube' && item.type === 'Trailer'
  )

  const runtime = movie?.runtime ? `${movie.runtime}m` : 'Unknown runtime'
  const release = movie?.release_date ? movie.release_date.slice(0, 4) : 'Unknown'
  const genres = movie?.genres?.map(genre => genre.name).join(' • ')
  const cast = movie?.credits?.cast?.slice(0, 5).map(actor => actor.name).join(', ')

  return (
    <div className='modal-backdrop' role='dialog' aria-modal='true' aria-labelledby='detail-title'>
      <div className='modal-panel'>
        <button className='modal-close' onClick={onClose} aria-label='Close details'>×</button>
        {loading ? (
          <div className='modal-loading'>Loading details...</div>
        ) : error ? (
          <div className='modal-error'>{error}</div>
        ) : (
          <>
            <div className='modal-header'>
              <div className='modal-poster'>
                <img
                  src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/340x510?text=No+Image'}
                  alt={movie.title}
                />
              </div>
              <div className='modal-summary'>
                <h2 id='detail-title'>{movie.title || movie.name}</h2>
                <div className='modal-meta'>
                  <span>{release}</span>
                  <span>{runtime}</span>
                  <span>{movie.vote_average ? `${movie.vote_average.toFixed(1)} / 10` : 'No rating'}</span>
                </div>
                <p className='modal-genres'>{genres}</p>
                <p className='modal-overview'>{movie.overview}</p>
                <p className='modal-cast'><strong>Cast:</strong> {cast || 'Cast information unavailable'}</p>
                <div className='modal-actions'>
                  <button type='button' className='btn primary' onClick={() => navigate(`/player/${movieId}`)}>
                    Play Trailer
                  </button>
                  <button
                    type='button'
                    className={`btn secondary ${isSaved ? 'saved' : ''}`}
                    onClick={() => onToggleSave(movieId)}
                  >
                    {isSaved ? 'Saved to My List' : 'Save to My List'}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default MovieDetailModal
