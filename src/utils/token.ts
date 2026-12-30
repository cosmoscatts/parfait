import { TOKEN_KEY } from '~/config'

import { cryptoDecode, cryptoEncode } from './crypto'

export const Token = {
  get: () => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (token === null) return null
    try {
      const value = cryptoDecode(token)
      if (value.trim()) return value
    } catch {
      // 损坏的凭据不应阻塞下一次登录。
    }
    sessionStorage.removeItem(TOKEN_KEY)
    return null
  },
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, cryptoEncode(token)),
  remove: () => sessionStorage.removeItem(TOKEN_KEY),
}
