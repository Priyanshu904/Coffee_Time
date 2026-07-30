'use client'

import { useEffect, useMemo, useState } from 'react'
import studio from './studio.module.css'

const edits = [
  { title: 'NOCTURNE // velocity', artist: 'Kordhell — Murder In My Mind', creator: 'nox.mp4', tag: 'phonk', views: '2.8M', time: '0:18', color: 'violet', glyph: 'N' },
  { title: 'neon running club', artist: 'The Weeknd — Blinding Lights', creator: 'miki.', tag: 'cinematic', views: '896K', time: '0:27', color: 'orange', glyph: 'M' },
  { title: 'GLOSS / 2AM', artist: 'Tame Impala — Let It Happen', creator: 'sundaytape', tag: 'y2k', views: '1.4M', time: '0:14', color: 'blue', glyph: 'S' },
  { title: 'afterimage', artist: 'Mr.Kitty — After Dark', creator: 'voidframe', tag: 'anime', views: '672K', time: '0:22', color: 'pink', glyph: 'V' }
]

function Wave({ small = false }) { return <span className={`wave ${small ? 'small' : ''}`}><i/><i/><i/><i/><i/></span> }

export default function Home() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('For you')
  const [saved, setSaved] = useState([])
  const [playing, setPlaying] = useState(false)
  const [notice, setNotice] = useState('')
  const [catalog, setCatalog] = useState(edits)
  const [studioOpen, setStudioOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const results = useMemo(() => catalog.filter(e => {
    const matchesQuery = `${e.title} ${e.artist} ${e.creator} ${e.tag}`.toLowerCase().includes(query.toLowerCase())
    return matchesQuery && (active !== 'Saved' || saved.includes(e.title))
  }), [active, catalog, query, saved])
  const toast = (message) => { setNotice(message); setTimeout(() => setNotice(''), 2200) }

  useEffect(() => {
    const stored = window.localStorage.getItem('editwave:saved')
    try { if (stored) setSaved(JSON.parse(stored)) } catch { window.localStorage.removeItem('editwave:saved') }
  }, [])

  useEffect(() => {
    window.localStorage.setItem('editwave:saved', JSON.stringify(saved))
  }, [saved])

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(`/api/edits?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        if (!response.ok) throw new Error('Could not load the edit catalog')
        const payload = await response.json()
        setCatalog(payload.data)
      } catch (error) {
        if (error.name !== 'AbortError') setCatalog(edits)
      }
    }, 180)
    return () => { controller.abort(); clearTimeout(timeout) }
  }, [query])

  async function submitEdit(event) {
    event.preventDefault()
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    const payload = Object.fromEntries(form.entries())
    try {
      const master = form.get('masterFile')
      if (master && typeof master !== 'string' && master.size > 0) {
        const uploadForm = new FormData()
        uploadForm.append('file', master)
        const upload = await fetch('/api/uploads', { method: 'POST', body: uploadForm })
        const uploadResult = await upload.json()
        if (!upload.ok) throw new Error(uploadResult.error || 'Could not preserve your master file')
        payload.sourceUrl = uploadResult.data.url
      }
      const response = await fetch('/api/edits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not send this edit')
      setStudioOpen(false)
      toast('Edit submitted — it is now in rights and safety review.')
    } catch (error) {
      toast(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return <main>
    <div className="noise" />
    <nav>
      <button className="brand" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}><Wave small /> edit<span>wave</span></button>
      <div className="nav-links"><a href="#discover">Discover</a><a href="#creators">Creators</a><a href="#about">About</a></div>
      <button className="profile" onClick={() => toast('Your profile is ready to be customized.')}><b>PS</b><span>priyanshu</span></button>
    </nav>

    <section className="hero" id="discover">
      <div className="hero-copy">
        <p className="eyebrow"><span className="live-dot" /> THE HOME OF THE EDIT</p>
        <h1>find the <em>feeling</em><br/>behind every track.</h1>
        <p className="intro">A living archive of music edits—from underground phonk to midnight pop. Follow songs, not algorithms.</p>
        <div className="hero-actions"><button className="primary" onClick={() => document.querySelector('.search-input').focus()}>Explore edits <span>↗</span></button><button className="text-button" onClick={() => setStudioOpen(true)}>I make edits <span>→</span></button></div>
      </div>
      <div className="orbit" aria-label="Featured music artwork"><div className="orb orb-one"/><div className="orb orb-two"/><div className="disc"><div className="disc-core"><Wave /></div><div className="disc-label">EDIT<br/>WAVE</div></div><div className="floating-card top"><span>NOW PLAYING</span><strong>Murder In My Mind</strong><small>Kordhell · 1,842 edits</small></div><div className="floating-card bottom"><span className="pink-dot"/> <b>54,221</b> creators live</div></div>
    </section>

    <section className="search-zone" aria-label="Search edits">
      <div className="search-shell"><span className="search-icon">⌕</span><input className="search-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a song, artist, mood, or edit style"/><kbd>⌘ K</kbd></div>
      <div className="chips">{['phonk','night drive','anime','sped up','cinematic','after dark'].map(chip => <button key={chip} onClick={() => setQuery(chip)}>#{chip}</button>)}</div>
    </section>

    <section className="feed">
      <div className="section-head"><div><p className="eyebrow">{active === 'Saved' ? 'YOUR PRIVATE COLLECTION' : 'CURATED FOR YOU'}</p><h2>{active === 'Saved' ? <>Keep the <em>feeling.</em></> : <>Sounds you’ve been <em>missing.</em></>}</h2></div><div className="tabs">{['For you','Trending','Fresh','Saved'].map(tab => <button className={active === tab ? 'active' : ''} onClick={() => setActive(tab)} key={tab}>{tab}</button>)}</div></div>
      {results.length ? <div className="edit-grid">{results.map((edit, index) => <article className={`edit-card ${edit.color}`} key={edit.title}><div className="art"><div className="art-lines"/><div className="art-glyph">{edit.glyph}</div><span className="duration">{edit.time}</span><button className="play" onClick={() => {setPlaying(true); toast(`Playing ${edit.title}`)}}>▶</button><span className="format">4K</span></div><div className="edit-info"><div><p>{edit.title}</p><small>{edit.artist}</small></div><button className={saved.includes(edit.title) ? 'save saved' : 'save'} onClick={() => setSaved(s => s.includes(edit.title) ? s.filter(x => x !== edit.title) : [...s, edit.title])}>{saved.includes(edit.title) ? '♥' : '♡'}</button></div><div className="meta"><span>by <b>@{edit.creator}</b></span><span>{edit.views} views</span></div></article>)}</div> : <div className="empty"><span>◌</span><h3>No edits found yet</h3><p>Try a song title, artist, or a different mood.</p></div>}
    </section>

    <section className="creator-callout" id="creators"><div className="creator-copy"><p className="eyebrow">FOR THE ONES WHO MAKE THE MOMENT</p><h2>Your edits deserve<br/><em>better than a scroll.</em></h2><p>Upload in the quality you made it. Get matched to the right song. Build a body of work that is actually yours.</p><button className="primary light" onClick={() => setStudioOpen(true)}>Open Creator Studio <span>↗</span></button></div><div className="quality"><div className="quality-ring"><span>4K</span></div><div><b>Original quality, kept intact.</b><p>Adaptive streaming · Rights-aware · Creator credited</p></div></div></section>

    <footer id="about"><button className="brand"><Wave small /> edit<span>wave</span></button><p>Made for the people who feel songs too much.</p><div><a href="#discover">Discover</a><a href="#creators">Create</a><a href="#about">Manifesto</a></div></footer>
    {studioOpen && <div className={studio.backdrop} role="dialog" aria-modal="true" aria-label="Creator Studio"><form className={studio.panel} onSubmit={submitEdit}><div className={studio.topline}><div><p className="eyebrow">CREATOR STUDIO</p><h3>Release an <em>edit.</em></h3></div><button type="button" className={studio.close} onClick={() => setStudioOpen(false)}>×</button></div><p className={studio.subhead}>Your work stays attributed to you. Every release is checked before it reaches discovery.</p><label>EDIT TITLE<input name="title" required placeholder="e.g. NOCTURNE // velocity"/></label><div className={studio.split}><label>SONG<select name="songId" required defaultValue=""><option value="" disabled>Select the exact track</option><option value="kordhell-murder">Murder In My Mind — Kordhell</option><option value="weeknd-blinding">Blinding Lights — The Weeknd</option><option value="tame-let">Let It Happen — Tame Impala</option><option value="mrkitty-after">After Dark — Mr.Kitty</option></select></label><label>YOUR HANDLE<input name="creatorHandle" required placeholder="@yourhandle"/></label></div><label>PUBLIC VIDEO URL <small>(optional if uploading)</small><input name="sourceUrl" type="url" placeholder="https://..."/></label><p className={studio.or}>or preserve your original master</p><label>MASTER VIDEO <small>MP4, WebM, or MOV · 250 MB development limit</small><input name="masterFile" type="file" accept="video/mp4,video/webm,video/quicktime"/></label><div className={studio.qualityNote}><span>✦</span><p><b>Master files stay intact.</b> Direct uploads are served locally in this build; production will use adaptive encoding and a global video CDN.</p></div><button className={studio.submit} disabled={submitting}>{submitting ? 'Sending to review…' : 'Submit for review'} <span>↗</span></button></form></div>}
    {playing && <div className="player"><span className="equalizer"><i/><i/><i/><i/></span><div><b>NOCTURNE // velocity</b><small>Kordhell — Murder In My Mind</small></div><div className="player-line"><span/></div><button onClick={() => setPlaying(false)}>Ⅱ</button></div>}
    {notice && <div className="toast">{notice}</div>}
  </main>
}
