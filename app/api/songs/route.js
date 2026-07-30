import { matchesSearch, songs } from '../../../lib/catalog'

export async function GET(request) {
  const query = new URL(request.url).searchParams.get('q') || ''
  const data = query ? songs.filter(song => matchesSearch(song, query)) : songs
  return Response.json({ data, meta: { total: data.length, query } })
}
