import SwitchIconButton from './SwitchIconButton'

export default {
  title: 'DATA/SwitchIconButton',
  component: SwitchIconButton,
  argTypes: {
    switchHandler: {
      action: 'switched',
    },
  },
}

export const Default = (args) => (
  <>
    <div style={{ marginBottom: 16 }}>
      <SwitchIconButton onSwitch={args.switchHandler} />
    </div>
    <SwitchIconButton onSwitch={args.switchHandler} selected />
  </>
)
