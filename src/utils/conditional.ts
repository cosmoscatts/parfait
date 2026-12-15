export class Conditional {
  static some(rules: [boolean, () => void][]): void {
    rules.some(([matched, action]) => {
      if (matched) action()
      return matched
    })
  }

  static someWithValue<R>(rules: [boolean, () => R][]): R | null {
    for (const [matched, action] of rules) {
      if (!matched) continue
      return action()
    }
    return null
  }

  static each(rules: [boolean, () => void][]): void {
    rules.forEach(([matched, action]) => {
      if (matched) action()
    })
  }
}
