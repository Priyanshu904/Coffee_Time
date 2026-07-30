export const catalog = [
  { id: 'nocturne-velocity', title: 'NOCTURNE // velocity', artist: 'Kordhell — Murder In My Mind', creator: 'nox.mp4', tag: 'phonk', views: '2.8M', time: '0:18', color: 'violet', glyph: 'N', source: 'direct', quality: '4K' },
  { id: 'neon-running-club', title: 'neon running club', artist: 'The Weeknd — Blinding Lights', creator: 'miki.', tag: 'cinematic', views: '896K', time: '0:27', color: 'orange', glyph: 'M', source: 'direct', quality: '4K' },
  { id: 'gloss-2am', title: 'GLOSS / 2AM', artist: 'Tame Impala — Let It Happen', creator: 'sundaytape', tag: 'y2k', views: '1.4M', time: '0:14', color: 'blue', glyph: 'S', source: 'embed', quality: 'HD' },
  { id: 'afterimage', title: 'afterimage', artist: 'Mr.Kitty — After Dark', creator: 'voidframe', tag: 'anime', views: '672K', time: '0:22', color: 'pink', glyph: 'V', source: 'direct', quality: '4K' }
]

export const songs = [
  { id: 'kordhell-murder', title: 'Murder In My Mind', artist: 'Kordhell', editCount: 1842 },
  { id: 'weeknd-blinding', title: 'Blinding Lights', artist: 'The Weeknd', editCount: 961 },
  { id: 'tame-let', title: 'Let It Happen', artist: 'Tame Impala', editCount: 740 },
  { id: 'mrkitty-after', title: 'After Dark', artist: 'Mr.Kitty', editCount: 538 }
]

export function matchesSearch(item, term) {
  const haystack = Object.values(item).join(' ').toLowerCase()
  return haystack.includes(term.trim().toLowerCase())
}
