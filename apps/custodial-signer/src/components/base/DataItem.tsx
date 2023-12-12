import * as React from 'react'
import styles from '../../styles/index.module.css'
import { Typography } from '@futureverse/component-library'

type Props = {
  title: string
  value: string
}

const DataItem: React.FC<Props> = (props) => {
  const { title, value } = props
  return (
    <div className={styles['dataItemContainer']}>
      <Typography variant="caption" fontWeight="bold">
        {title}
      </Typography>
      <Typography
        variant="caption"
        fontWeight="light"
        color="text.secondary"
        sx={{ overflowWrap: 'anywhere' }}
      >
        {value}
      </Typography>
    </div>
  )
}

export default DataItem
