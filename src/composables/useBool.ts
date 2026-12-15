import type { Ref } from 'vue'

export function useBool(initValue = false): {
  bool: Ref<boolean>
  setBool: (value: boolean) => void
  setTrue: () => void
  setFalse: () => void
  toggle: () => void
} {
  const bool = ref(initValue)
  const setBool = (value: boolean) => bool.value = value
  const setTrue = () => setBool(true)
  const setFalse = () => setBool(false)
  const toggle = () => setBool(!bool.value)
  return {
    bool,
    setBool,
    setTrue,
    setFalse,
    toggle,
  }
}
