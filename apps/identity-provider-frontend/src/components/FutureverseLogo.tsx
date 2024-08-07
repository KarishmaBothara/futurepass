import Icon from './Icon'

type Props = {
  text?: string
  onClick?: () => void
}

const FutureverseLogo = ({
  text = 'Powered by',
  onClick,
}: Props): JSX.Element => {
  return (
    <div
      id="futureverse-logo"
      className="futureverse-logo self-center"
      onClick={onClick}
    >
      <span
        id="futureverse-logo__message"
        className="futureverse-logo__message text-fontExtraSmall mr-[2px] text-colorTertiary"
      >
        {text}
      </span>
      <Icon
        id="futureverse-logo__icon"
        className="futureverse-logo__icon icon-right"
        icon="FutureverseLogo"
        size={21}
        color="colorPrimary"
      />
    </div>
  )
}

export default FutureverseLogo
