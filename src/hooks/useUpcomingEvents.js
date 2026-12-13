import { useEffect, useState } from 'react'
import { listEvents } from '../lib/api'
import { isUpcoming, sortEvents } from '../lib/utils'

/**
 * Shared upcoming-events list.
 * The About page uses it for the scroll strip; later tabs can use the same hook.
 */
export default function useUpcomingEvents({ limit = 0 } = {}) {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    listEvents()
      .then((rows) => {
        if (!alive) return
        const upcoming = sortEvents(rows.filter(isUpcoming))
        setEvents(limit > 0 ? upcoming.slice(0, limit) : upcoming)
      })
      .catch(() => {
        if (alive) setError('The calendar could not load.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [limit])

  return { events, loading, error }
}
