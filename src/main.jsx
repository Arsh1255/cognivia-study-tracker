import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  afterReview,
  dateOffset,
  daysSince,
  daysUntilReview,
  mockSessions,
  mockTopics,
  retention,
  reviewedLabel,
  subjects as seedSubjects,
  threshold,
} from './data/mockData'
import { Arrow, Curve, SymbolArt } from './graphics'
import './styles.css'
import LibraryDialog from './LibraryDialog'

const formatDate = (date, options) =>
  new Date(date).toLocaleDateString('en-GB', options)
const longDate = (date) =>
  formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })
const pad = (number) => String(number).padStart(2, '0')
const byPriority = (a, b) => retention(a) - retention(b)

function Header({ currentTopic }) {
  return (
    <header className="site-head">
      <div className="head-inner">
        <Link to="/dashboard" className="wordmark">
          <img src="/mark.svg" alt="" width="35" height="35" />
          Cognivia
        </Link>
        <nav aria-label="Main navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to={'/topic/' + currentTopic}>Topic detail</NavLink>
          <NavLink to="/queue">Review queue</NavLink>
          <NavLink to="/progress">Progress</NavLink>
        </nav>
        <NavLink to="/log" className="log-button">
          <span aria-hidden="true">+</span> Log a review
        </NavLink>
      </div>
    </header>
  )
}

function Metric({ value, label, alert }) {
  return (
    <div className={'metric' + (alert ? ' alert' : '')}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function PageHero({ topics, subjects }) {
  const due = topics.filter((t) => !daysUntilReview(t)).length
  return (
    <section className="atlas-hero">
      <div className="hero-copy">
        <div className="date-line">
          <svg
            aria-hidden="true"
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
          >
            <rect x="2" y="3.5" width="12" height="10.5" rx="1" />
            <path d="M2 7h12M5 1.5v4M11 1.5v4" />
          </svg>
          {formatDate(new Date(), {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
        <h1>Study dashboard</h1>
        <p>Your topics, retention, and upcoming reviews at a glance.</p>
        <div className="hero-metrics">
          <Metric value={pad(topics.length)} label="Topics tracked" />
          <Metric value={pad(subjects.length)} label="Subjects" />
          <Metric value={pad(due)} label="Due for review" alert={due > 0} />
        </div>
      </div>
      <figure className="landscape">
        <img
          src="/memory-landscape.svg"
          alt="Engraved wireframe landscape showing peaks of recall and slopes of memory decay."
        />
        <figcaption>
          <span>Fig. 01</span>Memory landscape
        </figcaption>
      </figure>
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
    </section>
  )
}

function Score({ topic, small = false }) {
  const value = retention(topic)
  return (
    <span
      className={
        'score' +
        (daysUntilReview(topic) === 0 ? ' alert' : '') +
        (small ? ' small' : '')
      }
    >
      <span>{topic.timesReviewed ? value + '%' : 'New'}</span>
      <span className="track">
        <i style={{ width: value + '%' }} />
      </span>
    </span>
  )
}

function Dashboard({ topics, subjects, pickTopic, openLibrary }) {
  const [subject, setSubject] = useState('All subjects')
  const priority = [...topics].sort(byPriority)
  const due = priority.filter((t) => !daysUntilReview(t))
  const featured =
    priority.find((topic) => topic.timesReviewed > 0) || priority[0]
  return (
    <>
      <PageHero topics={topics} subjects={subjects} />
      <div className="overview">
        <section className="priorities">
          <div className="section-head">
            <h2>Review priorities</h2>
            <Link className="text-link" to="/queue">
              View queue <Arrow />
            </Link>
          </div>
          <p className="section-desc">
            {due.length
              ? 'Start with the topics closest to slipping away.'
              : 'These topics will need your attention next.'}
          </p>
          <div className="priority-list">
            {(due.length ? due : priority).slice(0, 3).map((t, i) => (
              <Link to={'/topic/' + t.id} key={t.id} className="priority-row">
                <span className="rank">{pad(i + 1)}</span>
                <span className="row-title">
                  <strong>{t.name}</strong>
                  <small>{t.subject}</small>
                </span>
                <Score topic={t} />
                <Arrow diagonal />
              </Link>
            ))}
          </div>
        </section>
        <section className="curve-panel">
          <div className="section-head">
            <h2>Forgetting curve</h2>
            <span className="figure-no">Fig. 02</span>
          </div>
          <p className="section-desc">
            Estimated retention for{' '}
            <Link to={'/topic/' + featured.id}>
              {featured.name.toLowerCase()}
            </Link>
            .
          </p>
          <Curve topic={featured} compact />
          <div className="legend">
            <span>
              <i />
              Estimated recall
            </span>
            <span>
              <i className="dashed" />
              Projection
            </span>
          </div>
        </section>
      </div>
      <section className="library">
        <div className="section-head">
          <h2>
            Topic library <sup>{topics.length}</sup>
          </h2>
          <div className="library-tools">
            <button
              className="outline-button"
              onClick={() => openLibrary('subject')}
            >
              Add subject
            </button>
            <button
              className="button"
              onClick={() =>
                openLibrary('topic', subject === 'All subjects' ? '' : subject)
              }
            >
              + Add topic
            </button>
            <select
              aria-label="Filter library by subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            >
              <option>All subjects</option>
              {subjects.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="subject-grid">
          {subjects
            .filter((s) => subject === 'All subjects' || s === subject)
            .map((s) => (
              <section className="subject-group" key={s}>
                <div className="subject-head">
                  <span className="subject-art">
                    <SymbolArt index={subjects.indexOf(s)} />
                  </span>
                  <div>
                    <h3>{s}</h3>
                    <small>
                      {topics.filter((t) => t.subject === s).length} topics
                    </small>
                  </div>
                </div>
                {!topics.some((t) => t.subject === s) && (
                  <p className="empty-subject">
                    Add your first topic to start tracking this subject.
                  </p>
                )}
                {topics
                  .filter((t) => t.subject === s)
                  .sort(byPriority)
                  .map((t) => (
                    <Link
                      key={t.id}
                      to={'/topic/' + t.id}
                      onClick={() => pickTopic(t.id)}
                      className="library-row"
                    >
                      <strong>{t.name}</strong>
                      <span>
                        <small>{reviewedLabel(t)}</small>
                        <Score topic={t} small />
                      </span>
                    </Link>
                  ))}
                <button
                  className="subject-add"
                  onClick={() => openLibrary('topic', s)}
                >
                  + Add topic
                </button>
              </section>
            ))}
        </div>
      </section>
    </>
  )
}

function TopicDetail({ topics, subjects, sessions, pickTopic }) {
  const { id } = useParams()
  const topic = topics.find((t) => t.id === id)
  useEffect(() => {
    if (topic) pickTopic(topic.id)
  }, [topic, pickTopic])
  if (!topic) return <Missing />
  return (
    <div className="subpage">
      <Link className="back" to="/dashboard">
        ← Dashboard
      </Link>
      <div className="page-title">
        <div>
          <p className="kicker">{topic.subject}</p>
          <h1>{topic.name}</h1>
        </div>
        <Link className="button" to={'/log?topic=' + id}>
          Log a review <Arrow />
        </Link>
      </div>
      <div className="detail-grid">
        <section className="detail-figure">
          <div className="section-head">
            <h2>Forgetting curve</h2>
            <span className="figure-no">Fig. 02</span>
          </div>
          <p className="section-desc">
            Predicted retention since your last review.
          </p>
          {topic.timesReviewed ? (
            <Curve topic={topic} />
          ) : (
            <div className="first-review">
              <h3>Start with a first review</h3>
              <p>
                Your recall score will create the first point on this curve.
              </p>
              <Link className="button" to={'/log?topic=' + id}>
                Log first review <Arrow />
              </Link>
            </div>
          )}
          <div className="axis-caption">Days since last review</div>
        </section>
        <aside className="detail-info">
          <div className="detail-symbol">
            <SymbolArt index={subjects.indexOf(topic.subject)} />
          </div>
          <h2>Topic record</h2>
          <dl>
            {[
              [
                'Retention',
                topic.timesReviewed
                  ? retention(topic) + '%'
                  : 'Awaiting first review',
              ],
              ['Difficulty', topic.difficulty],
              ['Times reviewed', topic.timesReviewed],
              [
                'Last review',
                topic.timesReviewed
                  ? longDate(topic.lastReviewedDate)
                  : 'Not reviewed yet',
              ],
              [
                'Next review',
                daysUntilReview(topic) === 0
                  ? 'Today'
                  : longDate(dateOffset(daysUntilReview(topic))),
              ],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
      <section className="recent">
        <h2>Review history</h2>
        {sessions.filter((session) => session.topicId === id).length === 0 && (
          <p className="section-desc">
            Your review notes and recall scores will appear here.
          </p>
        )}
        {[...sessions]
          .filter((session) => session.topicId === id)
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
          .map((session) => (
            <div className="history-row" key={session.id}>
              <div>
                <strong>{ratingLabels[session.performanceRating]}</strong>
                <p>{session.note || 'No session note'}</p>
              </div>
              <small>{longDate(session.timestamp)}</small>
              <span>{session.performanceRating}/5</span>
            </div>
          ))}
      </section>
      <h2 className="switch-topic">Related topics</h2>
      <div className="other-topics">
        {topics
          .filter((t) => t.subject === topic.subject && t.id !== id)
          .map((t) => (
            <Link key={t.id} to={'/topic/' + t.id}>
              {t.name}
              <Arrow diagonal />
            </Link>
          ))}
      </div>
    </div>
  )
}

function ReviewQueue({ topics }) {
  const sorted = [...topics].sort(
    (a, b) => daysUntilReview(a) - daysUntilReview(b) || byPriority(a, b),
  )
  return (
    <div className="subpage">
      <div className="page-title">
        <div>
          <h1>Review queue</h1>
          <p>Scheduled around each topic’s estimated recall.</p>
        </div>
      </div>
      {[
        ['Today', (d) => d === 0],
        ['This week', (d) => d > 0 && d <= 7],
        ['Later', (d) => d > 7],
      ].map(([title, test]) => {
        const items = sorted.filter((t) => test(daysUntilReview(t)))
        return (
          <section key={title} className="queue-section">
            <div className="queue-heading">
              <h2>{title}</h2>
              <span>
                {items.length} {items.length === 1 ? 'topic' : 'topics'}
              </span>
            </div>
            <div className="queue-list">
              {items.length ? (
                items.map((t) => (
                  <Link key={t.id} className="queue-row" to={'/topic/' + t.id}>
                    <div className="row-title">
                      <strong>{t.name}</strong>
                      <small>{t.subject}</small>
                    </div>
                    <Score topic={t} />
                    <span className="queue-due">
                      {daysUntilReview(t) === 0
                        ? t.timesReviewed
                          ? 'At review threshold'
                          : 'First review due'
                        : daysUntilReview(t) + ' days to threshold'}
                    </span>
                    <Arrow diagonal />
                  </Link>
                ))
              ) : (
                <p>No topics due {title.toLowerCase()}.</p>
              )}
            </div>
          </section>
        )
      })}
      <p className="footnote">
        Review threshold · {threshold}% estimated retention
      </p>
    </div>
  )
}

const ratingLabels = [
  'No recall',
  'Recognized it',
  'Needed hints',
  'Some effort',
  'Mostly fluent',
  'Complete recall',
]
const ratingDescriptions = [
  'I could not recall the material, even with hints.',
  'The answer looked familiar after I checked my notes.',
  'I remembered parts, but needed hints to finish.',
  'I recalled the main ideas with effort and a few gaps.',
  'I recalled it independently with minor hesitation.',
  'I recalled it fully and could explain it clearly.',
]

function LogReview({
  topics,
  subjects,
  currentTopic,
  saveReview,
  openLibrary,
}) {
  const [query] = useSearchParams()
  const [id, setId] = useState(
    topics.some((t) => t.id === query.get('topic'))
      ? query.get('topic')
      : currentTopic,
  )
  const [rating, setRating] = useState(null),
    [note, setNote] = useState(''),
    [result, setResult] = useState(null)
  const topic = topics.find((t) => t.id === id)
  const previousTopic = useRef(currentTopic)
  useEffect(() => {
    if (previousTopic.current !== currentTopic) {
      setId(currentTopic)
      setRating(null)
      setNote('')
      setResult(null)
      previousTopic.current = currentTopic
    }
  }, [currentTopic])
  function submit(e) {
    e.preventDefault()
    if (rating !== null && !result)
      setResult(saveReview(id, rating, note.trim()))
  }
  return (
    <div className="subpage">
      <div className="page-title">
        <div>
          <h1>Log a review</h1>
          <p>Record what you recalled and set your next review date.</p>
        </div>
      </div>
      <div className="form-grid">
        {result ? (
          <section className="receipt" aria-live="polite">
            <div className="receipt-mark">✓</div>
            <h2>Review recorded</h2>
            <p>{result.name}</p>
            <dl>
              <div>
                <dt>Updated retention</dt>
                <dd>{retention(result)}%</dd>
              </div>
              <div>
                <dt>Next review</dt>
                <dd>{longDate(dateOffset(daysUntilReview(result)))}</dd>
              </div>
            </dl>
            <div className="actions">
              <Link className="button" to={'/topic/' + result.id}>
                View topic <Arrow />
              </Link>
              <button
                className="plain"
                onClick={() => {
                  setRating(null)
                  setNote('')
                  setResult(null)
                }}
              >
                Log another review
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={submit}>
            <label htmlFor="topic">Study topic</label>
            <select
              id="topic"
              value={id}
              onChange={(e) => setId(e.target.value)}
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="plain add-in-form"
              onClick={() => openLibrary('topic')}
            >
              + Add a new topic
            </button>
            <fieldset>
              <legend>How much could you recall?</legend>
              <div className="rating">
                {ratingLabels.map((name, i) => (
                  <label key={name}>
                    <input
                      type="radio"
                      name="rating"
                      required
                      value={i}
                      checked={rating === i}
                      onChange={() => setRating(i)}
                      aria-label={i + ' — ' + name}
                    />
                    <span>
                      {i}
                      <small>{name}</small>
                    </span>
                  </label>
                ))}
              </div>
              <p className="rating-explanation" aria-live="polite">
                {rating === null
                  ? 'Choose the score that matches your recall before checking your notes.'
                  : ratingDescriptions[rating]}
              </p>
              <details className="rating-guide">
                <summary>How to choose a score</summary>
                <dl>
                  {ratingLabels.map((label, index) => (
                    <div key={label}>
                      <dt>
                        {index} · {label}
                      </dt>
                      <dd>{ratingDescriptions[index]}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </fieldset>
            <label htmlFor="note">
              Session note <small>(optional)</small>
            </label>
            <textarea
              id="note"
              rows="4"
              placeholder="What came easily? What needs another look?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="button" type="submit">
              Save review <Arrow />
            </button>
          </form>
        )}
        <aside className="session-aside">
          <div className="subject-art">
            <SymbolArt index={subjects.indexOf(topic.subject)} />
          </div>
          <small>{topic.subject}</small>
          <h2>{topic.name}</h2>
          <p>{reviewedLabel(topic)}</p>
          <Score topic={topic} />
        </aside>
      </div>
    </div>
  )
}

function Progress({ topics, sessions }) {
  const counts = new Map()
  for (const session of sessions) {
    const day = daysSince(session.timestamp)
    counts.set(day, (counts.get(day) || 0) + 1)
  }
  let streak = 0,
    day = counts.has(0) ? 0 : 1
  while (counts.has(day++)) streak++
  const todayIdx = (new Date().getDay() + 6) % 7
  const first = 15 * 7 + todayIdx
  const weeks = Array.from({ length: 16 }, (_, i) => first - 7 * i)
  return (
    <div className="subpage">
      <div className="page-title">
        <div>
          <h1>Study progress</h1>
          <p>A record of your review sessions and current recall.</p>
        </div>
      </div>
      <div className="progress-stats">
        <Metric
          label="Current streak"
          value={streak + ' ' + (streak === 1 ? 'day' : 'days')}
        />
        <Metric
          label="Topics mastered · 90% recall or higher"
          value={pad(topics.filter((t) => retention(t) >= 90).length)}
        />
        <Metric label="Topics tracked" value={pad(topics.length)} />
      </div>
      <section className="activity">
        <div className="section-head">
          <h2>Study activity</h2>
          <span className="figure-no">Last 16 weeks</span>
        </div>
        <div className="heat-scroll">
          <div className="heatmap">
            <div className="weekdays">
              <span />
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            {weeks.map((start, i) => (
              <div className="week" key={start}>
                <span>
                  {i === 0 ||
                  dateOffset(-start).getMonth() !==
                    dateOffset(-weeks[i - 1]).getMonth()
                    ? formatDate(dateOffset(-start), { month: 'short' })
                    : ''}
                </span>
                {Array.from({ length: 7 }, (_, n) => {
                  const day = start - n,
                    count = counts.get(day) || 0
                  return day < 0 ? (
                    <i key={n} />
                  ) : (
                    <i
                      key={n}
                      className={'heat shade-' + Math.min(count, 4)}
                      title={
                        longDate(dateOffset(-day)) + ' · ' + count + ' sessions'
                      }
                      aria-label={
                        longDate(dateOffset(-day)) + ', ' + count + ' sessions'
                      }
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="heat-legend">
          Fewer
          {[0, 1, 2, 3, 4].map((n) => (
            <i key={n} className={'heat shade-' + n} />
          ))}
          More
        </div>
      </section>
      <section className="recent">
        <h2>Recent sessions</h2>
        {[...sessions]
          .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
          .slice(0, 5)
          .map((s) => (
            <Link to={'/topic/' + s.topicId} key={s.id}>
              <span>
                {topics.find((t) => t.id === s.topicId)?.name}
                {s.note && <small>{s.note}</small>}
              </span>
              <small>
                {formatDate(s.timestamp, { day: 'numeric', month: 'short' })}
              </small>
              <small>Recall {s.performanceRating}/5</small>
              <Arrow diagonal />
            </Link>
          ))}
      </section>
    </div>
  )
}
function Missing() {
  return (
    <div className="subpage">
      <h1>Page unavailable</h1>
      <Link to="/dashboard" className="text-link">
        Return to dashboard <Arrow />
      </Link>
    </div>
  )
}

function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cognivia-study-v1'))
      if (
        saved?.version === 1 &&
        Array.isArray(saved.topics) &&
        saved.topics.length &&
        Array.isArray(saved.sessions) &&
        Array.isArray(saved.subjects)
      )
        return saved
    } catch {}
    return {
      version: 1,
      topics: mockTopics,
      sessions: mockSessions,
      subjects: seedSubjects,
    }
  })
  const { topics, sessions, subjects } = data
  const [storageError, setStorageError] = useState('')
  const [notice, setNotice] = useState('')
  const [dialog, setDialog] = useState(null)
  const [currentTopic, pickTopic] = useState(data.topics[0].id)
  useEffect(() => {
    try {
      localStorage.setItem('cognivia-study-v1', JSON.stringify(data))
      setStorageError('')
    } catch {
      setStorageError(
        'Browser storage is unavailable. Changes will last for this visit only.',
      )
    }
  }, [data])
  function openLibrary(mode, subject = '') {
    setDialog({ mode, subject })
  }
  function addLibraryItem(values) {
    const normalized = (value) => value.trim().toLocaleLowerCase()
    if (!values.name) return { error: 'Enter a name to continue.' }
    if (dialog.mode === 'subject') {
      if (
        subjects.some(
          (subject) => normalized(subject) === normalized(values.name),
        )
      )
        return {
          error: 'This subject already exists. Choose a different name.',
        }
      setData((previous) => ({
        ...previous,
        subjects: [...previous.subjects, values.name],
      }))
      setNotice('Subject added — ' + values.name)
    } else {
      if (!values.subject) return { error: 'Enter a subject name.' }
      const subject =
        subjects.find(
          (item) => normalized(item) === normalized(values.subject),
        ) || values.subject
      if (
        topics.some(
          (topic) =>
            normalized(topic.name) === normalized(values.name) &&
            topic.subject === subject,
        )
      )
        return { error: 'This topic already exists in this subject.' }
      const topic = {
        id: crypto.randomUUID(),
        name: values.name,
        subject,
        difficulty: values.difficulty,
        timesReviewed: 0,
        retentionScore: 0,
        peakRecall: 0,
        lastReviewedDate: new Date().toISOString(),
      }
      setData((previous) => ({
        ...previous,
        topics: [...previous.topics, topic],
        subjects: previous.subjects.includes(subject)
          ? previous.subjects
          : [...previous.subjects, subject],
      }))
      pickTopic(topic.id)
      setNotice('Topic added — ' + topic.name)
    }
    return { ok: true }
  }
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const title =
      {
        dashboard: 'Study dashboard',
        log: 'Log a review',
        queue: 'Review queue',
        progress: 'Study progress',
      }[pathname.split('/')[1]] || 'Topic detail'
    document.title = title + ' — Cognivia'
  }, [pathname])
  function saveReview(id, rating, note) {
    const timestamp = new Date().toISOString()
    const result = afterReview(
      topics.find((t) => t.id === id),
      rating,
      timestamp,
    )
    setData((previous) => ({
      ...previous,
      topics: previous.topics.map((topic) =>
        topic.id === id ? result : topic,
      ),
      sessions: [
        ...previous.sessions,
        {
          id: crypto.randomUUID(),
          topicId: id,
          timestamp,
          performanceRating: rating,
          note,
        },
      ],
    }))
    return result
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header currentTopic={currentTopic} />
      <main id="main">
        {storageError && (
          <p role="alert" className="storage-error">
            {storageError}
          </p>
        )}
        {notice && (
          <div className="save-notice" role="status">
            <span>{notice}</span>
            <button
              aria-label="Dismiss notification"
              onClick={() => setNotice('')}
            >
              ×
            </button>
          </div>
        )}
        <Routes>
          <Route path="/" element={<Navigate replace to="/dashboard" />} />
          <Route
            path="/dashboard"
            element={
              <Dashboard
                topics={topics}
                subjects={subjects}
                pickTopic={pickTopic}
                openLibrary={openLibrary}
              />
            }
          />
          <Route
            path="/topic/:id"
            element={
              <TopicDetail
                topics={topics}
                subjects={subjects}
                sessions={sessions}
                pickTopic={pickTopic}
              />
            }
          />
          <Route path="/queue" element={<ReviewQueue topics={topics} />} />
          <Route
            path="/log"
            element={
              <LogReview
                topics={topics}
                subjects={subjects}
                openLibrary={openLibrary}
                currentTopic={currentTopic}
                saveReview={saveReview}
              />
            }
          />
          <Route
            path="/progress"
            element={<Progress topics={topics} sessions={sessions} />}
          />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      {dialog && (
        <LibraryDialog
          mode={dialog.mode}
          subjects={subjects}
          initialSubject={dialog.subject}
          onClose={() => setDialog(null)}
          onSave={addLibraryItem}
        />
      )}
      <footer>
        <span>Cognivia</span>
        <span>Spaced repetition study tracker</span>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
