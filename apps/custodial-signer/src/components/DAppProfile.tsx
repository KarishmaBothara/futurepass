import * as React from 'react'
import { AppHost } from '../interfaces/interfaces'
import styles from '../styles/index.module.css'
import Image from 'next/image'
import { Typography } from '@futureverse/component-library'

type Props = {
  appHost: AppHost | null | undefined
  urlOnly?: boolean
}

const DAppProfile: React.FC<Props> = (props) => {
  const { appHost, urlOnly } = props
  const name = appHost?.appName ?? 'FuturePass'

  if (urlOnly) {
    return (
      <div className={styles['urlBox']}>
        <Image
          src={appHost?.appUrl ? '/image/globe.png' : '/image/FVPortal.png'}
          alt="urlImage"
          height={24}
          width={24}
        />
        <Typography variant="caption" fontWeight="light">
          {name}
        </Typography>
      </div>
    )
  }

  return (
    <div className={styles['mediumSpacedColumn']}>
      <Image
        src={appHost?.appImage ? appHost.appImage : '/image/FVPortal.png'}
        alt="appImage"
        height={80}
        width={80}
      />
      <Typography variant="h5">{name}</Typography>
      {appHost?.appUrl && (
        <Typography
          variant="caption"
          fontWeight="light"
          color="text.secondary"
          textAlign="center"
        >
          {appHost?.appUrl}
        </Typography>
      )}
    </div>
  )
}

export default DAppProfile
