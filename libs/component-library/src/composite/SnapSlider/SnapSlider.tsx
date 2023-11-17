import React, { useEffect } from 'react'
import { styled } from '@mui/material'

import { useSnapScroll } from './useSnapScroll'
import IconButton from '../../atom/Button/IconButton'
import IconFont from '../../atom/IconFont/IconFont'

const SliderItem = styled('div')({
  scrollSnapAlign: 'center',
})

const Container = styled('div')({
  width: '100%',
  position: 'relative',
  textAlign: 'center',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
})

const SliderList = styled('div')({
  display: 'flex',
  scrollSnapType: 'x mandatory',
  alignItems: 'flex-start',
  flexFlow: 'row nowrap',
  overflow: 'auto',
  overflowY: 'hidden',
})

interface SnapSliderProps {
  itemDistance?: number
  initialScrollIndex?: number
  listClassName?: string
  itemClassName?: string
  children: React.ReactElement[]
}

export const SnapSlider = ({
  itemDistance = window.innerWidth,
  initialScrollIndex = 0,
  listClassName,
  itemClassName,
  children,
}: SnapSliderProps) => {
  const {
    ref,
    moveLeft,
    moveRight,
    onScrollHandler,
    showScrollButtons,
    isLeftDisabled,
    isRightDisabled,
  } = useSnapScroll(itemDistance, children.length)

  useEffect(() => {
    if (ref?.current && initialScrollIndex > 0) {
      const { scrollWidth, clientWidth } = ref.current
      const scrollWidthPerItem = (scrollWidth - clientWidth) / children.length
      ref.current.scrollTo({
        left: scrollWidthPerItem * initialScrollIndex,
      })
    }
  }, [children.length, initialScrollIndex, ref])

  return (
    <Container>
      {showScrollButtons && (
        <IconButton disabled={isLeftDisabled} onClick={moveLeft} variant="text">
          <IconFont name="chevron_left" />
        </IconButton>
      )}
      <SliderList
        ref={ref}
        className={listClassName}
        onScroll={onScrollHandler}
        data-hide-scrollbar
      >
        {children.map((item, index) => (
          <SliderItem key={index} className={itemClassName}>
            {item}
          </SliderItem>
        ))}
      </SliderList>
      {showScrollButtons && (
        <IconButton
          disabled={isRightDisabled}
          onClick={moveRight}
          variant="text"
        >
          <IconFont name="chevron_right" />
        </IconButton>
      )}
    </Container>
  )
}

export default SnapSlider
