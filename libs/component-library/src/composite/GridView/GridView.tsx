import { Breakpoint, Grid, GridProps } from '@mui/material'
import { FC, PropsWithChildren, ReactNode, useEffect } from 'react'

import useCurrentBreakpoint from '../../hooks/useCurrentBreakpoint'

export interface GridViewProps extends GridProps {
  children: ReactNode[]
  containerElement?: HTMLElement | null
  scrollOffset?: number
  onScrollEnd?: (nextColumnsGap: number, itemsPerRow: number) => void
}

const ItemsPerRow: Record<Breakpoint, number> = {
  sm: 2,
  md: 3,
  lg: 4,
  xl: 5,
  xxl: 6,
}

export const GridItem: FC<PropsWithChildren> = ({ children }) => {
  return (
    <Grid
      item
      sm={12 / ItemsPerRow.sm}
      md={12 / ItemsPerRow.md}
      lg={12 / ItemsPerRow.lg}
      xl={12 / ItemsPerRow.xl}
      xxl={12 / ItemsPerRow.xxl}
      component="div"
    >
      {children}
    </Grid>
  )
}

export const GridView: FC<GridViewProps> = ({
  children,
  containerElement = document.body,
  scrollOffset = 0,
  onScrollEnd,
  ...props
}) => {
  const currentBreakPoint = useCurrentBreakpoint()
  const currentItemsPerRow = ItemsPerRow[currentBreakPoint]

  useEffect(() => {
    const handleScroll = (event: Event) => {
      if (event.currentTarget instanceof HTMLDivElement) {
        const { scrollTop, scrollHeight, clientHeight } = event.currentTarget
        if (scrollTop + clientHeight + scrollOffset >= scrollHeight) {
          // when responsive the column number will be changed during screen resizing.
          // The next page count should not be a fixed number but need to adjust to fulfill the full size of the page list.
          // eg: 6 columns in XXL, first page is 5 rows total 30 items. if down to MD then 4 columns,
          // there will be 7 rows + 2 columns for the last row. so the next paginate need to be 2 + 4x7 = 30.
          // then the following paginate will still be 28
          const nextColumnsGap =
            currentItemsPerRow - (children.length % currentItemsPerRow)
          onScrollEnd?.(nextColumnsGap, currentItemsPerRow)
        }
      }
    }
    containerElement?.addEventListener('scroll', handleScroll)
    return () => {
      containerElement?.removeEventListener('scroll', handleScroll)
    }
  }, [
    containerElement,
    scrollOffset,
    onScrollEnd,
    children.length,
    currentItemsPerRow,
  ])

  return (
    <Grid
      container
      spacing={{
        xs: 1,
        md: 2,
      }}
      {...props}
    >
      {children?.map((child, index) => (
        <GridItem key={index}>{child}</GridItem>
      ))}
    </Grid>
  )
}

export default GridView
