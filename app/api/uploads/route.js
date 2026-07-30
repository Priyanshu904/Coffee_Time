import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const runtime = 'nodejs'

const allowedTypes = new Set(['video/mp4', 'video/webm', 'video/quicktime'])
const maxBytes = 250 * 1024 * 1024

export async function POST(request) {
  const form = await request.formData()
  const file = form.get('file')
  if (!file || typeof file === 'string') return Response.json({ error: 'A video file is required' }, { status: 400 })
  if (!allowedTypes.has(file.type)) return Response.json({ error: 'Use an MP4, WebM, or MOV video file' }, { status: 415 })
  if (file.size > maxBytes) return Response.json({ error: 'This development upload limit is 250 MB' }, { status: 413 })
  const extension = file.type === 'video/webm' ? '.webm' : file.type === 'video/quicktime' ? '.mov' : '.mp4'
  const filename = `${crypto.randomUUID()}${extension}`
  const uploadDirectory = path.join(process.cwd(), 'data', 'uploads')
  await mkdir(uploadDirectory, { recursive: true })
  await writeFile(path.join(uploadDirectory, filename), Buffer.from(await file.arrayBuffer()))
  return Response.json({ data: { filename, url: `/media/${filename}`, type: file.type, bytes: file.size, storage: 'local-master' } }, { status: 201 })
}
