import { useEffect, useRef, useState } from 'react'

export default function LibraryDialog({
  mode,
  subjects,
  initialSubject,
  onClose,
  onSave,
}) {
  const dialog = useRef(null)
  const [name, setName] = useState('')
  const [subject, setSubject] = useState(initialSubject || subjects[0])
  const [newSubject, setNewSubject] = useState('')
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [error, setError] = useState('')
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  function submit(event) {
    event.preventDefault()
    const result = onSave({
      name: name.trim(),
      subject: subject === '__new' ? newSubject.trim() : subject,
      difficulty,
    })
    if (result.error) setError(result.error)
    else onClose()
  }
  return (
    <dialog
      ref={dialog}
      className="library-dialog"
      aria-labelledby="dialog-title"
      onCancel={onClose}
    >
      <div className="section-head">
        <h2 id="dialog-title">
          {mode === 'subject' ? 'Add a subject' : 'Add a topic'}
        </h2>
        <button
          type="button"
          className="close-dialog"
          onClick={onClose}
          aria-label="Close dialog"
        >
          ×
        </button>
      </div>
      <p className="section-desc">
        {mode === 'subject'
          ? 'Create a home for a new area of study.'
          : 'Add what you’re learning. Log your first review to measure recall.'}
      </p>
      <form onSubmit={submit}>
        <label htmlFor="new-name">
          {mode === 'subject' ? 'Subject name' : 'Topic name'}
        </label>
        <input
          id="new-name"
          autoFocus
          required
          maxLength={100}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          placeholder={
            mode === 'subject'
              ? 'e.g. Cognitive Psychology'
              : 'e.g. Working memory'
          }
        />
        {mode === 'topic' && (
          <>
            <label htmlFor="new-subject">Subject</label>
            <select
              id="new-subject"
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value)
                setError('')
              }}
            >
              {subjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
              <option value="__new">Create a new subject…</option>
            </select>
            {subject === '__new' && (
              <>
                <label htmlFor="inline-subject">New subject name</label>
                <input
                  id="inline-subject"
                  required
                  maxLength={100}
                  value={newSubject}
                  onChange={(event) => setNewSubject(event.target.value)}
                />
              </>
            )}
            <label htmlFor="difficulty">Difficulty</label>
            <select
              id="difficulty"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option>Foundational</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="button" className="plain" onClick={onClose}>
            Cancel
          </button>
          <button className="button" type="submit">
            {mode === 'subject' ? 'Add subject' : 'Add topic'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
