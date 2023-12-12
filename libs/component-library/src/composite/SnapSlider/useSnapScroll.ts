import {
  useState,
  useRef,
  useLayoutEffect,
  UIEventHandler,
  useCallback,
} from 'react'

export const useSnapScroll = (itemDistance: number, size: number) => {
  const ref = useRef<HTMLDivElement>(null)

  const [isLeftDisabled, setLeftDisabled] = useState(true)
  const [isRightDisabled, setRightDisabled] = useState(false)
  const [showScrollButtons, setShowScrollButtons] = useState(true)

  const onResizeHandler = useCallback(() => {
    if (ref.current) {
      const { scrollWidth, clientWidth } = ref.current
      if (
        typeof scrollWidth !== 'undefined' &&
        typeof clientWidth !== 'undefined'
      ) {
        const hasOverflown = scrollWidth > clientWidth
        setShowScrollButtons(hasOverflown)
      }
    }
  }, [])

  useLayoutEffect(() => {
    onResizeHandler()
  }, [size, onResizeHandler])

  const moveLeft = () => {
    ref.current?.scrollBy({ left: -itemDistance, behavior: 'smooth' })
  }

  const moveRight = () => {
    ref.current?.scrollBy({ left: itemDistance, behavior: 'smooth' })
  }

  const onScrollHandler: UIEventHandler<HTMLDivElement> = useCallback((e) => {
    if (e.currentTarget) {
      const { scrollLeft, scrollWidth, clientWidth } = e.currentTarget
      // Left
      if (scrollLeft === 0) {
        setLeftDisabled(true)
      } else {
        setLeftDisabled(false)
      }
      // Right
      if (scrollWidth - scrollLeft <= clientWidth) {
        setRightDisabled(true)
      } else {
        setRightDisabled(false)
      }
    }
  }, [])

  return {
    ref,
    isLeftDisabled,
    isRightDisabled,
    showScrollButtons,
    moveLeft,
    moveRight,
    onScrollHandler,
    onResizeHandler,
  }
}
