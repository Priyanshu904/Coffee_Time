import { createReadStream } from 'node:fs'
import { access, stat } from 'node:fs/promises'
import { Readable } from 'node:stream'
import path from 'node:path'

export const runtime = 'nodejs'
const mimeTypes = { '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime' }

export async function GET(request, { params }) {
  const { filename } = await params
  if (path.basename(filename) !== filename) return new Response('Not found', { status: 404 })
  const filePath = path.join(process.cwd(), 'data', 'uploads', filename)
  try {
    await access(filePath)
    const { size } = await stat(filePath)
    const range = request.headers.get('range')
    const type = mimeTypes[path.extname(filename).toLowerCase()] || 'application/octet-stream'
    if (!range) return new Response(Readable.toWeb(createReadStream(filePath)), { headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' } })
    const [startText, endText] = range.replace('bytes=', '').split('-')
    const start = Number(startText), end = endText ? Number(endText) : size - 1
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
    return new Response(Readable.toWeb(createReadStream(filePath, { start, end })), { status: 206, headers: { 'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' } })
  } catch { return new Response('Not found', { status: 404 }) }
}
