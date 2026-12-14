declare module 'b-tween' {
  export default class BTween<T extends Record<string, number>> {
    constructor(options: {
      from: T
      to: T
      easing: string
      duration: number
      onUpdate: (values: T) => void
    })

    start(): void
  }
}
