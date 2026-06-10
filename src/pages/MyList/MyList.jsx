
import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './MyList.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'
import { tmdbFetch } from '../../tmdb'

const STORAGE_KEY = 'savedMovies'

const MyList = () => {
  const navigate = useNavigate()
  const [movieIds, setMovieIds] = useState([])
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [fetchDebug, setFetchDebug] = useState([])

  const loadSavedMovies = () => {
    const savedRaw = localStorage.getItem(STORAGE_KEY)
    let parsed = []
    try {
      parsed = savedRaw ? JSON.parse(savedRaw) : []
    } catch (e) {
      parsed = []
    }

    const normalizedSaved = Array.isArray(parsed)
      ? parsed.map(String).filter(id => id.trim() !== '')
      : []

    if (normalizedSaved.length === 0) {
      setMovieIds([])
      setMovies([])
      setLoading(false)
      return
    }

    setMovieIds(normalizedSaved)
    setLoading(true)
    setError(null)
    setFetchDebug([])

    Promise.allSettled(
      normalizedSaved.map(id =>
        tmdbFetch(`https://api.themoviedb.org/3/movie/${id}?language=en-US`)
          .then(response => {
            if (!response.ok) {
              return {
                __fetchError: true,
                id,
                status: response.status,
                statusText: response.statusText
              }
            }
            return response.json()
          })
          .catch(err => ({ __fetchError: true, id, message: err.message }))
      )
    )
      .then(results => {
        const successes = []
        const failures = []
        results.forEach((res, idx) => {
          if (res.status === 'fulfilled') {
            const val = res.value
            if (val && !val.__fetchError && val.id) successes.push(val)
            else failures.push({ id: normalizedSaved[idx], info: val })
          } else {
            failures.push({ id: normalizedSaved[idx], reason: res.reason })
          }
        })
        setMovies(successes)
        setFetchDebug(failures)
        if (successes.length === 0 && failures.length > 0) {
          setError('Unable to load saved movie details from the API.')
        }
      })
      .catch(err => {
        console.error(err)
        setError('Unable to load saved movies. Please refresh.')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadSavedMovies()

    const handleSavedMoviesChanged = () => {
      loadSavedMovies()
    }

    window.addEventListener('savedMoviesChanged', handleSavedMoviesChanged)
    return () => window.removeEventListener('savedMoviesChanged', handleSavedMoviesChanged)
  }, [])

  const removeFromList = id => {
    const idStr = String(id)
    const updatedIds = movieIds.filter(movieId => String(movieId) !== idStr)
    const updatedMovies = movies.filter(movie => String(movie.id) !== idStr)
    setMovieIds(updatedIds)
    setMovies(updatedMovies)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIds))
    window.dispatchEvent(new Event('savedMoviesChanged'))
  }

  const successIds = movies.map(m => String(m.id))
  const failedIds = movieIds.filter(id => !successIds.includes(String(id)))

  return (
    <div className='my-list-page'>
      <div className='my-list-header'>
        <div className='my-list-header-top'>
          <div>
            <h1>My List</h1>
            <p className='my-list-count'>{movieIds.length} saved movie{movieIds.length === 1 ? '' : 's'}</p>
          </div>
          <button type='button' className='home-back' onClick={() => navigate('/') }>
            <img src={back_arrow_icon} alt='Go home' />
            Home
          </button>
        </div>
        <p>All movies you've saved will appear here.</p>
      </div>

      

      {fetchDebug && fetchDebug.length > 0 && (
        <div className='my-list-fetch-debug'>
          <strong>Fetch issues:</strong>
          <ul>
            {fetchDebug.map((f, i) => (
              <li key={i}>{f.id} — {f.info ? JSON.stringify(f.info) : JSON.stringify(f.reason)}</li>
            ))}
          </ul>
        </div>
      )}

      {loading ? (
        <div className='my-list-loading'>Loading saved movies…</div>
      ) : error ? (
        <div className='my-list-error'>{error}</div>
      ) : movieIds.length === 0 ? (
        <div className='my-list-empty'>
          <p>You haven't saved any movies yet.</p>
          <Link to='/' className='btn-link'>Browse titles</Link>
        </div>
      ) : (
        <div className='my-list-grid'>
          {movies.map(movie => (
            <div className='my-list-card' key={movie.id}>
              <Link to={`/player/${movie.id}`} className='my-list-card-link'>
                <img
                  src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/400x600?text=No+Image'}
                  alt={movie.title || movie.name}
                />
              </Link>
              <div className='my-list-card-body'>
                <div>
                  <h2>{movie.title || movie.name}</h2>
                  <p>{movie.release_date ? movie.release_date.slice(0, 4) : 'Unknown'}</p>
                </div>
                <button className='remove-button' type='button' onClick={() => removeFromList(movie.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}

          {failedIds.map(id => (
            <div className='my-list-card placeholder' key={`ph-${id}`}>
              <Link to={`/player/${id}`} className='my-list-card-link'>
                <img src={'https://via.placeholder.com/400x600?text=Details+Unavailable'} alt={`Movie ${id}`} />
              </Link>
              <div className='my-list-card-body'>
                <div>
                  <h2>Unknown Title</h2>
                  <p>Unknown</p>
                  <p style={{ color: 'var(--muted)', marginTop: 6 }}>Details unavailable</p>
                </div>
                <button className='remove-button' type='button' onClick={() => removeFromList(id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyList
