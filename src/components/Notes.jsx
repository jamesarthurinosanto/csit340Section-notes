
import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import NoteCard from './NoteCard.jsx'

const API_URL = import.meta.env.VITE_API_URL

function Notes() {
  // const [notes, setNotes] = useState([
  //   {
  //     id: 1,
  //     title: 'Review map and filter',
  //     body: 'Redo the TodoMVC steps without looking at the guide.',
  //   },
  //   {
  //     id: 2,
  //     title: 'Prepare for the quiz',
  //     body: 'Practice writing one handler for many inputs.',
  //   },
  // ])

  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(() => {
    const savedDraft = localStorage.getItem('draft')
    return savedDraft ? JSON.parse(savedDraft) : {
      title: '',
      body: '',
    }
  })

  const [search, setSearch] = useState('')
  const titleRef = useRef(null)

  // Added error handling and cleanup for loading notes from the API
  useEffect(() => {
    let ignore = false

    async function loadNotes() {
      try {
        const res = await fetch(API_URL + '/notes')

        if (!res.ok) {
          throw new Error('The server answered ' + res.status)
        }

        const data = await res.json()

        if (!ignore) setNotes(data)
      } catch (err) {
        if (!ignore) setError(err.message)
      }

      if (!ignore) setLoading(false)
    }

    loadNotes()

    return () => {
      ignore = true
    }
  }, [])

  // in instructions "formData" is "form"
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!formData.title && !formData.body) {
        localStorage.removeItem('draft')
      } else {
        localStorage.setItem('draft', JSON.stringify(formData))
      }
    }, 1000)

    return () => clearTimeout(timeout)
  }, [formData])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  // STEP 5: Add a note
  // Modified to send a POST request to the API instead of adding the note locally
  async function handleSubmit(event) {
    event.preventDefault()

    const title = formData.title.trim()
    const body = formData.body.trim()

    if (!title || !body) return

    try {
      const res = await fetch(API_URL + '/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body }),
      })

      if (!res.ok) {
        throw new Error('The server answered ' + res.status)
      }

      const newNote = await res.json()

      setNotes((previousNotes) => [...previousNotes, newNote])

      setFormData({
        title: '',
        body: '',
      })

      localStorage.removeItem('draft')

      titleRef.current.focus() // added on step 6
    } catch (err) {
      // Added to display errors returned by the API
      setError(err.message)
    }
  }

  // STEP 6: Delete a note
  const handleDelete = useCallback((id) => {{
    setNotes((previousNotes) =>
      previousNotes.filter((note) => note.id !== id))
  }}, [notes])

  // Added on Step 8, notes project
  const filteredNotes = useMemo(() => { //"filteredNotes" is "visibleNotes" on example
    console.log('filtering')
    return notes.filter((note) =>
      note.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [notes, search])

  return (
    <div className="grid min-h-screen grid-cols-[420px_1fr]">
      <aside className="sticky top-0 flex h-screen flex-col gap-5 bg-white px-8 py-9 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)]">
        <h1 className="text-[72px] leading-none font-extralight text-[#b83f45]">
          notes
        </h1>

        <div>
          <p className="mb-2 text-[13px] font-normal tracking-wide text-[#949494]">
            SEARCH
          </p>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title"
            className="h-[52px] w-full border border-[#e6e6e6] px-4 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />
        </div>

        <form className="grid gap-3" onSubmit={handleSubmit}>
          <p className="text-[13px] font-normal tracking-wide text-[#949494]">
            NEW NOTE
          </p>

          <input
            ref={titleRef} // added step 6
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Title"
            className="h-[52px] w-full border border-[#e6e6e6] px-4 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />

          <textarea
            name="body"
            value={formData.body}
            onChange={handleChange}
            placeholder="Write your note"
            className="h-[120px] w-full resize-none border border-[#e6e6e6] px-4 py-3 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />

          <button
            type="submit"
            className="h-[50px] cursor-pointer bg-[#b83f45] text-[17px] font-normal text-white hover:bg-[#a33439]"
          >
            Add note
          </button>
        </form>

        <div className="mt-auto text-[12px] text-[#aaa]">
          {/* Created by YOUR NAME */}
        </div>
      </aside>

      <section className="px-12 py-11">
        <h2 className="mb-6 text-3xl">All notes</h2>

        <ul className="grid grid-cols-3 items-start gap-5">
          {filteredNotes.map((note) => (
            <li
              key={note.id}
              className="relative min-h-32 bg-white px-6 py-5 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)]"
            >
              {/* <NoteCard title={note.title} body={note.body} />

              <button
                type="button"
                onClick={() => handleDelete(note.id)}
                className="absolute top-4 right-5 cursor-pointer text-[26px] leading-none text-[#949494] hover:text-[#c18585]"
              >
                ×
              </button> */}

              <NoteCard
                id={note.id}
                title={note.title}
                body={note.body}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>

        {/* STEP 7: Show empty message */}
        {loading && <p className="text-lg text-[#949494]">Loading notes...</p>}
        {error && <p className="text-lg text-[#b83f45]">{error}</p>}
        {!loading && !error && filteredNotes.length === 0 && (
          <p className="text-lg text-[#949494]">No notes found</p>
        )}
      </section>
    </div>
  )
}

export default Notes
