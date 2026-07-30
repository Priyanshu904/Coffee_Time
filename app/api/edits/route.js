import { createEditSubmission, listPublishedEdits } from '../../../lib/edit-repository'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q') || ''
  const tag = searchParams.get('tag') || ''
  const source = searchParams.get('source') || ''
  const data = await listPublishedEdits({ query, tag, source })
  return Response.json({ data, meta: { total: data.length, query, tag, source } })
}

export async function POST(request) {
  const body = await request.json().catch(() => null)
  const required = ['title', 'songId', 'creatorHandle', 'sourceUrl']
  const missing = required.filter(field => !body?.[field]?.trim())
  if (missing.length) {
    return Response.json({ error: 'Missing required submission fields', fields: missing }, { status: 400 })
  }
  const submission = await createEditSubmission(body)
  return Response.json({
    data: submission,
    message: 'Submission received. It must pass rights and safety review before publishing.'
  }, { status: 201 })
}
