export class Conditional {
  static some(fns: [boolean, () => void][]): void {
    fns.some(([f, fn]) => {
      if (f) fn()
      return f
    })
  }

  static someWithValue<R>(fns: [boolean, () => R][]): R | null {
    for (const [f, fn] of fns) {
      if (!f) continue
      return fn()
    }
    return null
  }

  static each(fns: [boolean, () => void][]): void {
    fns.forEach(([f, fn]) => {
      if (f) fn()
    })
  }
}
