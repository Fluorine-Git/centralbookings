import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function toDateOnly(rawDate) {
  if (!rawDate) return ''
  return String(rawDate).slice(0, 10)
}

function toShortTime(rawTime) {
  if (!rawTime) return ''
  return String(rawTime).slice(0, 5)
}

function normalizeActivity(row, index) {
  const dateStr = toDateOnly(row.date)
  const startStr = toShortTime(row.start_time ?? row.start)
  const endStr = toShortTime(row.end_time ?? row.end)
  const participants = Number(row.participants ?? 0)
  const capacity =
    row.capacity !== undefined && row.capacity !== null
    ? Number(row.capacity)
    : Number(row.expected_participants ?? 0)

    return {
      id: row.activity_id ?? row.id ?? index,
      title: row.activity ?? row.title ?? 'Untitled Activity',
      description: row.description ?? '',
      organizer: row.organizer ?? 'Unassigned',
      location: row.location ?? 'TBA',
      date: dateStr,
      start: startStr,
      end: endStr,
      participants,
      capacity,
      expected_participants: Number(row.expected_participants ?? 0),
    }
}

{/* for past and available activities */}
function hasStarted(a) {
  if (!a.date) return false
  const now = new Date()
  const dateNow = now.toLocaleDateString('en-CA')
  const timeNow = now.toTimeString().slice(0, 5)
  return a.date < dateNow || (a.date === dateNow && a.start && a.start < timeNow)
}

{/* for available activities */}
function isFull(a) {
  return a.capacity > 0 && a.participants >= a.capacity
}

{/* for more readable dates */}
function formatDate(isoDate) {
  if (!isoDate) return 'TBA'
  const cleanDate = toDateOnly(isoDate)
  return new Date(`${cleanDate}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function App({ onOpenForm }) {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState(null)

  const [location, selectLocation] = useState('all')
  const [organizer, selectOrganizer] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [timeFilter, selectTimeFilter] = useState('all')
  const [alphabetical, selectAlphabetical] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadActivities() {
      setLoading(true)
      setErrorMessage(null)
      try {
        const res = await fetch(`${API_BASE_URL}/api/activities`, {
          signal: controller.signal,
        })
        const data = await res.json()

        if (!res.ok) {
          setErrorMessage(data.error || 'Failed to load activities.')
          return
        }

        const list = Array.isArray(data) ? data.map(normalizeActivity) : []
        setActivities(list)
      } catch (err) {
        if (err.name === 'AbortError') return
        console.error('Error fetching activities:', err)
        setErrorMessage('Could not reach the server to load activities.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadActivities()
    return () => controller.abort()
  }, [])

  {/* for dropdowns */}
  const locations = useMemo(
    () => Array.from(new Set(activities.map((a) => a.location).filter(Boolean))),
    [activities]
  )
  const organizers = useMemo(
    () => Array.from(new Set(activities.map((a) => a.organizer).filter(Boolean))),
    [activities]
  )

  {/* handles filtering activities */}
  let qualified = activities.filter((a) => {
    const matchedLocation = location === 'all' || a.location === location
    const matchedOrganizer = organizer === 'all' || a.organizer === organizer 
    const matchedTimeFilter = timeFilter === 'all' || 
      (timeFilter === 'available' && !hasStarted(a) && !isFull(a)) || 
      (timeFilter === 'past' && hasStarted(a))
    return matchedLocation && matchedOrganizer && matchedTimeFilter
  })

  {/* sorts filtered activities alphabetically */}
  if (alphabetical) {
    qualified = (Array.from(qualified)).sort((a,b) => a.title.localeCompare(b.title))
  }

  return (
    <div className='layout'>
      <header className='header'>
        <h1>Central Bookings</h1>
        <h1>Activity List</h1>
      </header>      

      {/* filters */}
      <div className='sidebar'>
        <select 
          id='location-dropdown'
          className="filter-button"
          value={location} 
          onChange={(l) => selectLocation(l.target.value)}
        >
          <option value='all'>All Locations</option>
          {locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select 
          id='organizer-dropdown'
          className="filter-button"
          value={organizer} 
          onChange={(o) => selectOrganizer(o.target.value)}
        >
          <option value='all'>All Organizations</option>
          {organizers.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        
        <button
          type='button' 
          className={timeFilter === 'available' ? 'filter-button active' : 'filter-button'} 
          onClick={() => selectTimeFilter (timeFilter === 'available' ? 'all' : 'available')}
        >
          Available
        </button>

        <button
          type='button' 
          className={timeFilter === 'past' ? 'filter-button active' : 'filter-button'} 
          onClick={() => selectTimeFilter (timeFilter === 'past' ? 'all' : 'past')}
        >
          Past Activities
        </button>

        <button
          type='button'
          className={alphabetical ? 'filter-button active' : 'filter-button'} 
          onClick={() => selectAlphabetical(!alphabetical)}
        >
          Alphabetical
        </button>
        <button
          type='button'
          className='create-activity'
          onClick={() => onOpenForm?.()}
        >
          Create Activity
        </button>
      </div>

      {/* le activities */}
      <div className='activites'>
        {errorMessage && <p className='error-text'>{errorMessage}</p>} {/*add CSS*/}
        {loading && <p>Loading activities...</p>}
        {!loading && !errorMessage && qualified.length === 0 && (
          <p>No matching activities found.</p>
        )}

        {!loading &&
          qualified.map((a) => (
          <button type='button' className='activity-button' key={a.id} 
          onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}>
            <div className='activity-organizer'><i>organized by {a.organizer}</i></div>
            <div className='activity-title'>{a.title}</div>
            <div className='activity-setting'>
              {formatDate(a.date)} 
              {a.start && a.end ? ` (${a.start}-${a.end})` : ''}
              <br/> {a.location}</div>

            {expandedId === a.id && (
              <div className='activity-description'>
                {a.description || 'No description provided.'}
              </div>
            )}

            <div className='activity-participants'>{a.participants}/{a.capacity} Participants</div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default App
