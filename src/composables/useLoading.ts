import type { Ref } from 'vue'

import { useBool } from './useBool'

export function useLoading(initValue = false): {
  loading: Ref<boolean>
  setLoading: (value: boolean) => void
  startLoading: () => void
  endLoading: () => void
  toggleLoading: () => void
} {
  const {
    bool: loading,
    setBool: setLoading,
    setTrue: startLoading,
    setFalse: endLoading,
    toggle: toggleLoading,
  } = useBool(initValue)
  return {
    loading,
    setLoading,
    startLoading,
    endLoading,
    toggleLoading,
  }
}
