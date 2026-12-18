// real creators, pulled live. every query searches recent videos, channels that show up across
// several of the user's queries rank higher, and huge channels get pushed down because the
// smaller ones are usually the ones actually worth following
const API = 'https://www.googleapis.com/youtube/v3'

async function get(path, params, key) {
  const res = await fetch(`${API}/${path}?${new URLSearchParams({ ...params, key })}`)
  const body = await res.json()
  if (!res.ok) throw new Error(body.error?.message || `youtube said ${res.status}`)
  return body
}

export async function findChannels(queries, key) {
  const seen = new Map()
  for (const q of queries) {
    const res = await get('search', { part: 'snippet', type: 'video', q, maxResults: '25', relevanceLanguage: 'en', safeSearch: 'moderate' }, key)
    for (const item of res.items || []) {
      const id = item.snippet.channelId
      const ch = seen.get(id) || { id, name: item.snippet.channelTitle, hits: 0, queries: new Set(), videos: [] }
      ch.hits++
      ch.queries.add(q)
      if (ch.videos.length < 3) ch.videos.push({ title: item.snippet.title, thumb: item.snippet.thumbnails?.medium?.url, id: item.id.videoId })
      seen.set(id, ch)
    }
  }

  const ids = [...seen.keys()]
  for (let i = 0; i < ids.length; i += 50) {
    const res = await get('channels', { part: 'snippet,statistics', id: ids.slice(i, i + 50).join(',') }, key)
    for (const c of res.items || []) {
      const ch = seen.get(c.id)
      ch.avatar = c.snippet.thumbnails?.default?.url
      ch.handle = c.snippet.customUrl
      ch.subs = +c.statistics.subscriberCount || 0
    }
  }

  return [...seen.values()]
    .map((c) => {
      const niche = c.subs < 1_000 ? 0.4 : c.subs > 2_000_000 ? 0.5 : c.subs > 500_000 ? 0.8 : 1
      return { ...c, queries: [...c.queries], score: (c.queries.size * 2 + c.hits) * niche }
    })
    .sort((a, b) => b.score - a.score)
}

export function compact(n) {
  return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n)
}
