const AVATAR_COLORS = [
  ['#e0eaff', '#244bb3'],
  ['#d3f4ee', '#10685e'],
  ['#f0e5ff', '#6b3abb'],
  ['#ffecd9', '#994511'],
  ['#dff2ff', '#175b95'],
  ['#fce2ee', '#a12d61'],
]

// 仅在展示时生成，不把占位图写入用户资料。只取字母或数字，避免将原始输入拼进 SVG。
export function avatarUrl(user?: { avatar?: string; username?: string; account?: string; displayName?: string }) {
  if (user?.avatar) return user.avatar
  const name = (user?.account || user?.username || user?.displayName)?.trim() || ''
  const initial = name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() || 'U'
  const suffix = name.match(/\d{1,2}$/)?.[0] ?? ''
  const label = /^\d+$/.test(name) ? suffix : initial + suffix
  let hash = 1
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  const [background, color] = AVATAR_COLORS[hash % AVATAR_COLORS.length]
  const size = label.length > 2 ? 34 : 44
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">'
    + `<rect width="100" height="100" rx="50" fill="${background}"/>`
    + `<text x="50" y="51" text-anchor="middle" dominant-baseline="central" fill="${color}"`
    + ` font-family="system-ui,sans-serif" font-size="${size}" font-weight="600">${label}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
