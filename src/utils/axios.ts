import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'

const AXIOS_TIMEOUT = 5000

export function createAxios(configFn: () => AxiosRequestConfig) {
  const client = axios.create({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    timeout: AXIOS_TIMEOUT,
  })
  client.interceptors.request.use((config) => {
    const { headers, ...extra } = configFn()
    for (const [name, value] of Object.entries(headers ?? {})) {
      if (value !== undefined) config.headers.set(name, value)
    }
    return Object.assign(config, extra)
  })
  return client
}
