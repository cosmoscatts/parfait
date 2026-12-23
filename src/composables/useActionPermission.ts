export function useActionPermission() {
  const auth = useAuthStore()
  function hasPermission(action: string) {
    return auth.actions.includes(action)
  }

  return { hasPermission }
}
