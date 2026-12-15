import { AES, ECB, Pkcs7, Utf8 } from 'crypto-es'

// 保持与旧版 CryptoJS 写入的本地令牌格式一致。
const KEY = 'mt'
const OPTIONS = { mode: ECB, padding: Pkcs7 }

export function cryptoEncode(data: string): string {
  if (typeof data !== 'string') return ''
  return AES.encrypt(data, KEY, OPTIONS).toString()
}

export function cryptoDecode(data: string): string {
  if (typeof data !== 'string') return ''
  return AES.decrypt(data, KEY, OPTIONS).toString(Utf8)
}
