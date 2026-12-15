import BTween from 'b-tween'

export function useScrollTop(
  target: HTMLElement | undefined,
  easing = 'quartOut',
  duration = 500,
) {
  if (!target?.scrollTop) return
  const { scrollTop } = target
  const tween = new BTween({
    from: { scrollTop },
    to: { scrollTop: 0 },
    easing,
    duration,
    onUpdate: (keys) => {
      target.scrollTop = keys.scrollTop
    },
  })
  tween.start()
}
