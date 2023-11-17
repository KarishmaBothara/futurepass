import Image from 'next/image'
import styles from '../styles/index.module.css'
import { Typography, IconFont } from '@futureverse/component-library'

interface HeaderProps {
  view: 'simple' | 'detailed' | null
  setView: React.Dispatch<React.SetStateAction<'simple' | 'detailed'>> | null
  showInfo: boolean
  title?: string
}

export const Header: React.FC<HeaderProps> = ({
  view,
  setView,
  showInfo,
  title,
}) => {
  return (
    <div className={styles['header']}>
      {/* TODO replace with high def svg when available from icons */}
      <Image src="/image/FVPortal.png" alt="" height={32} width={32} />
      <Typography variant="overline">{title ?? 'Check And Confirm'}</Typography>
      {showInfo && setView ? (
        <button
          onClick={() => {
            setView(view === 'simple' ? 'detailed' : 'simple')
          }}
          style={{
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
          }}
        >
          <IconFont name="info" fill={view === 'detailed'} />
        </button>
      ) : (
        <div style={{ width: '24px' }}></div>
      )}
    </div>
  )
}

export default Header
