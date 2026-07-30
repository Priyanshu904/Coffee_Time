import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { songs } from './catalog'

const filePath = path.join(process.cwd(), 'data', 'edits.json')

async function readEdits() {
  return JSON.parse(await readFile(filePath, 'utf8'))
}

async function writeEdits(edits) {
  await writeFile(filePath, `${JSON.stringify(edits, null, 2)}\n`, 'utf8')
}

export async function listPublishedEdits({ query = '', tag = '', source = '' } = {}) {
  const needle = query.trim().toLowerCase()
  const edits = await readEdits()
  return edits.filter(edit => {
    const matchesQuery = !needle || Object.values(edit).join(' ').toLowerCase().includes(needle)
    return edit.status === 'published' && matchesQuery && (!tag || edit.tag === tag) && (!source || edit.source === source)
  })
}

export async function createEditSubmission({ title, songId, creatorHandle, sourceUrl }) {
  const song = songs.find(candidate => candidate.id === songId)
  if (!song) throw new Error('The selected song could not be found')
  const submission = {
    id: crypto.randomUUID(),
    title: title.trim(),
    songId,
    artist: `${song.artist} — ${song.title}`,
    creator: creatorHandle.trim().replace(/^@/, ''),
    sourceUrl: sourceUrl.trim(),
    tag: 'unclassified',
    source: 'embed',
    quality: 'pending',
    status: 'pending_review',
    submittedAt: new Date().toISOString()
  }
  const edits = await readEdits()
  await writeEdits([...edits, submission])
  return submission
}
