import * as React from 'react'
import styles from '../../styles/index.module.css'
import { Typography } from '@futureverse/component-library'

type Props = {
  view: 'simple' | 'detailed'
  detailsTabComponent: React.ReactElement
  dataTabComponent: React.ReactElement
  hexTabComponent: React.ReactElement
}

const TabLayout: React.FC<Props> = (props) => {
  const { view, detailsTabComponent, dataTabComponent, hexTabComponent } = props

  const [tab, setTab] = React.useState<'details' | 'data' | 'hex'>('details')

  React.useEffect(() => {
    setTab('details')
  }, [view])

  return (
    <div className={styles['tabContainer']}>
      {view === 'detailed' && (
        <div className={styles['tabGroup']}>
          <div
            onClick={() => setTab('details')}
            className={styles['tab']}
            style={
              tab === 'details'
                ? {
                    borderBlockEnd: '2px solid black',
                  }
                : undefined
            }
          >
            <Typography
              variant="caption"
              fontWeight="bold"
              color={tab === 'details' ? 'black' : 'text.secondary'}
            >
              Details
            </Typography>
          </div>
          <div
            onClick={() => setTab('data')}
            className={styles['tab']}
            style={
              tab === 'data'
                ? {
                    borderBlockEnd: '2px solid black',
                  }
                : undefined
            }
          >
            <Typography
              variant="caption"
              fontWeight="bold"
              color={tab === 'data' ? 'black' : 'text.secondary'}
            >
              Data
            </Typography>
          </div>
          <div
            onClick={() => setTab('hex')}
            className={styles['tab']}
            style={
              tab === 'hex'
                ? {
                    borderBlockEnd: '2px solid black',
                  }
                : undefined
            }
          >
            <Typography
              variant="caption"
              fontWeight="bold"
              color={tab === 'hex' ? 'black' : 'text.secondary'}
            >
              Hex
            </Typography>
          </div>
        </div>
      )}

      {tab === 'details' && detailsTabComponent}
      {tab === 'data' && dataTabComponent}
      {tab === 'hex' && hexTabComponent}
    </div>
  )
}

export default TabLayout
