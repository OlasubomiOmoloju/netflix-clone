import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './Search.css'
import back_arrow_icon from '../../assets/back_arrow_icon.png'

import { tmdbFetch } from '../../tmdb'

const useQuery = () => {
  return new URLSearchParams(useLocation().search)
}

const Search = () => {
  const query = useQuery().get('q') || ''
  const navigate = useNavigate()
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const skeletonCards = Array.from({ length: 8 })

  useEffect(() => {
    if (!query) {
      setResults([])
      return
    }

    const controller = new AbortController()
    const url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}&language=en-US&page=1&include_adult=false`

    const fetchResults = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await tmdbFetch(url, { signal: controller.signal })
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.status_message || 'Search failed')
        }
        setResults(Array.isArray(data.results) ? data.results : [])
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchResults()

    return () => controller.abort()
  }, [query])

  return (
    <div className='search-page'>
      <div className='search-header'>
        <button className='search-back' type='button' onClick={() => navigate('/') }>
          <img src={back_arrow_icon} alt='Go back' />
          Home
        </button>
        <div>
          <h1>Search results for</h1>
          <span>"{query}"</span>
        </div>
      </div>

      {loading && <p className='search-state'>Searching movies...</p>}
      {error && <p className='search-error'>{error}</p>}
      {!loading && !error && !query && <p className='search-state'>Type a search query in the navbar to find movies.</p>}
      {!loading && !error && query && results.length === 0 && (
        <p className='search-state'>No results found for "{query}".</p>
      )}

      <div className='search-results'>
        {loading && query && skeletonCards.map((_, index) => (
          <div className='search-card search-skeleton' key={index} aria-hidden='true'>
            <div className='skeleton-image' />
            <div className='search-card-info'>
              <div className='skeleton-line short' />
              <div className='skeleton-line' />
            </div>
          </div>
        ))}
        {!loading && query && results.map(movie => {
          const imagePath = movie.poster_path || movie.backdrop_path
          return (
            <Link to={`/player/${movie.id}`} className='search-card' key={movie.id}>
              <img src={imagePath ? `https://image.tmdb.org/t/p/w500${imagePath}` : 'https://via.placeholder.com/400x600?text=No+Image'} alt={movie.title || movie.name} />
              <div className='search-card-info'>
                <h3>{movie.title || movie.name}</h3>
                <p>{movie.release_date ? movie.release_date.slice(0, 4) : 'Unknown'}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default Search
