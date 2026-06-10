export const tmdbBearer = import.meta.env.VITE_TMDB_BEARER || import.meta.env.VITE_TMDB_TOKEN || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzMDNmMTI1MGJmMGVjZGE5ODY2ZmFmN2NjMGUyNDliMSIsIm5iZiI6MTc4MDc4NDE0OS4wLCJzdWIiOiI2YTI0OWMxNGRkNThkMzkzOGM3OGNmYzUiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.YCg-m0VhKN7AE3UzBZSM3VrdYd6g2Z40hKR8Y5kzIHA'
export const tmdbApiKey = import.meta.env.VITE_TMDB_API_KEY || import.meta.env.VITE_TMDB_KEY

const isAuthConfigured = Boolean(tmdbBearer || tmdbApiKey)

export const tmdbHeaders = {
  accept: 'application/json',
  ...(tmdbBearer ? { Authorization: `Bearer ${tmdbBearer}` } : {})
}

export const tmdbFetchUrl = url => {
  if (tmdbApiKey) {
    return `${url}${url.includes('?') ? '&' : '?'}api_key=${encodeURIComponent(tmdbApiKey)}`
  }
  return url
}

export const tmdbFetch = (url, options = {}) => {
  if (!isAuthConfigured) {
    throw new Error('TMDB credentials are not configured. Set VITE_TMDB_API_KEY or VITE_TMDB_BEARER in your .env file.')
  }
  const finalUrl = tmdbFetchUrl(url)
  const headers = {
    ...tmdbHeaders,
    ...options.headers
  }
  return fetch(finalUrl, { ...options, headers })
}

export default tmdbHeaders
