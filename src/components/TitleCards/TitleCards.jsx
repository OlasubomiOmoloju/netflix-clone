import React, { useEffect, useRef, useState } from 'react'
import './TitleCards.css'
import { Link } from 'react-router-dom'
import MovieDetailModal from '../MovieDetailModal/MovieDetailModal'
import { tmdbFetch } from '../../tmdb'

const TitleCards = ({ title, category }) => {
  const [apiData, setApiData] = useState([])
  const [error, setError] = useState(null)
  const [savedItems, setSavedItems] = useState(() => {
    if (typeof window === 'undefined') return []
    const stored = JSON.parse(localStorage.getItem('savedMovies') || '[]')
    return Array.isArray(stored) ? stored.map(String) : []
  })
  const [selectedMovieId, setSelectedMovieId] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const cardsRef = useRef(null)

  const options = {
    method: 'GET'
  }

  const handleWheel = event => {
    if (!cardsRef.current) return
    event.preventDefault()
    cardsRef.current.scrollLeft += event.deltaY
  }

  useEffect(() => {
    const updateSavedItems = () => {
      const stored = typeof window === 'undefined' ? [] : JSON.parse(localStorage.getItem('savedMovies') || '[]')
      setSavedItems(Array.isArray(stored) ? stored.map(String) : [])
    }

    window.addEventListener('savedMoviesChanged', updateSavedItems)

    const controller = new AbortController()
    const movieCategory = category || 'now_playing'
    const url = `https://api.themoviedb.org/3/movie/${movieCategory}?language=en-US&page=1`

    async function loadMovies() {
      try {
        setError(null)
        const response = await tmdbFetch(url, { ...options, signal: controller.signal })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.status_message || `Failed to fetch ${movieCategory}`)
        }

        setApiData(Array.isArray(data.results) ? data.results : [])
      } catch (err) {
        if (err.name === 'AbortError') return
        console.error(`Error fetching ${movieCategory}:`, err)
        setError(err.message)
        setApiData([])
      }
    }

    loadMovies()

    const cardList = cardsRef.current
    if (cardList) {
      cardList.addEventListener('wheel', handleWheel, { passive: false })
    }

    return () => {
      controller.abort()
      window.removeEventListener('savedMoviesChanged', updateSavedItems)
      if (cardList) {
        cardList.removeEventListener('wheel', handleWheel)
      }
    }
  }, [category])

  const saveMovieIds = ids => {
    const normalizedIds = ids.map(String)
    setSavedItems(normalizedIds)
    localStorage.setItem('savedMovies', JSON.stringify(normalizedIds))
    window.dispatchEvent(new Event('savedMoviesChanged'))
  }

  const toggleSave = movieId => {
    const idString = String(movieId)
    const updated = savedItems.includes(idString)
      ? savedItems.filter(id => id !== idString)
      : [...savedItems, idString]
    saveMovieIds(updated)
  }

  const openPreview = movieId => {
    setSelectedMovieId(movieId)
    setModalOpen(true)
  }

  const closePreview = () => setModalOpen(false)

  return (
    <div className='title-cards'>
      <h2>{title ? title : 'Popular on Netflix'}</h2>
      {error && <p className='title-cards__error'>Failed to load movies: {error}</p>}
      <div className='card-list' ref={cardsRef}>
        {apiData.map(card => {
          const imagePath = card.backdrop_path || card.poster_path
          const cardTitle = card.title || card.original_title || card.name || 'Untitled'
          const saved = savedItems.includes(String(card.id))
          return (
            imagePath && (
              <div className='card' key={card.id}>
                <Link to={`/player/${card.id}`} className='card-link' aria-label={`Watch ${cardTitle}`}>
                  <img src={`https://image.tmdb.org/t/p/w500${imagePath}`} alt={cardTitle} />
                  <div className='card-overlay'>
                    <div className='overlay-meta'>
                      <span>{card.release_date ? card.release_date.slice(0, 4) : 'Movie'}</span>
                    </div>
                    <p>{cardTitle}</p>
                  </div>
                </Link>
                <div className='card-actions'>
                  <button
                    type='button'
                    className={`save-button ${saved ? 'saved' : ''}`}
                    onClick={event => {
                      event.preventDefault()
                      event.stopPropagation()
                      toggleSave(card.id)
                    }}
                    aria-label={saved ? 'Remove from My List' : 'Save to My List'}
                  >
                    {saved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type='button'
                    className='info-button'
                    onClick={event => {
                      event.preventDefault()
                      event.stopPropagation()
                      openPreview(card.id)
                    }}
                    aria-label={`Open details for ${cardTitle}`}
                  >
                    Details
                  </button>
                </div>
              </div>
            )
          )
        })}
      </div>
      {modalOpen && selectedMovieId && (
        <MovieDetailModal
          movieId={selectedMovieId}
          isSaved={savedItems.includes(selectedMovieId)}
          onToggleSave={toggleSave}
          onClose={closePreview}
        />
      )}
    </div>
  )
}

export default TitleCards
