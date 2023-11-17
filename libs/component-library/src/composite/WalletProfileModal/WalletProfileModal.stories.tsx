import { Box } from '@mui/material'
import ReverseColorModeProvider from '../../providers/ReverseColorModeProvider'
import WalletProfileModal from './WalletProfileModal'

// More on default export: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
export default {
  title: 'Surface/WalletProfileModal',
  component: WalletProfileModal,
  parameters: {
    backgrounds: { default: 'dark' },
  },
  argTypes: {
    logout: {
      action: 'logout',
    },
    close: {
      action: 'close',
    },
  },
}

const commonArgs = {
  futurePassAddress: '0x7dba7f51b723425537b8D21f00cf1428fz',
  wallets: [
    {
      address: '0x12345678910111213141516171819',
      connected: true,
    },
    {
      address: '0x12345678910111213141516171819',
      connected: false,
    },
    {
      address: '0x12345678910111213141516171819',
      connected: false,
    },
  ],
}

// More on component templates: https://storybook.js.org/docs/react/writing-stories/introduction#using-args
export const Display = (args: { close: () => void; logout: () => void }) => (
  <Box display="flex" flexDirection="row" alignItems="center" gap={2}>
    <WalletProfileModal
      ethExplorerUrl={''} 
      rootExplorerUrl={''} 
      currentNetworkName={'Root'}
      handleClose={args.close}
      handleLogout={args.logout}
      {...commonArgs}    />
    <ReverseColorModeProvider>
      <WalletProfileModal
        ethExplorerUrl={''} 
        rootExplorerUrl={''}
        currentNetworkName={'Root'}
        handleClose={args.close}
        handleLogout={args.logout}
        {...commonArgs}
      />
    </ReverseColorModeProvider>
  </Box>
)
