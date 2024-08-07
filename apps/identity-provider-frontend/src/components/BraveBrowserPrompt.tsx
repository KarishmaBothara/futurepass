import { Icon, RoundedButton } from './'

type Props = {
  onContinue: () => void
}

const BraveBrowserPrompt = ({ onContinue }: Props): JSX.Element => {
  return (
    <div className="page">
      <div
        id="brave-prompt"
        className="brave-prompt flex flex-col rounded-sm border-colorQuaternary border-solid border-[1px] items-center pt-extraLarge m-[16px] md:max-w-[648px]"
      >
        <div className="flex flex-col w-fit text-fontMedium leading-[1.48]">
          <div
            id="brave-prompt__header_message"
            className="brave-prompt__header_message flex flex-row items-center gap-small pr-extraLarge pb-extraLarge pl-extraLarge font-ObjektivMk1Medium"
          >
            <Icon icon="Warning" size={20} />
            FuturePass Early Access Phase
          </div>
          <div
            id="brave-prompt__header_divider"
            className="brave-prompt__header_divider border-solid border-colorTertiary border-[1px]"
          />
          <div
            id="brave-prompt__content"
            className="brave-prompt__content flex flex-col justify-center content-center p-extraLarge to-colorTertiary font-ObjektivMk1Medium gap-extraLarge"
          >
            <p
              id="brave-prompt__content_message-1"
              className="brave-prompt__content_message-1 text-colorTertiary"
            >
              You are about to create Your FuturePass.
            </p>
            <p
              id="brave-prompt__content_message-2"
              className="brave-prompt__content_message-2 text-colorTertiary"
            >
              FuturePass is optimised for Google Chrome during the early access
              phase. If not in Google Chrome browser we recommend changing
              browsers for the best experience.
            </p>
            <div
              id="brave-prompt__content_button"
              className="brave-prompt__content_button flex flex-col-reverse justify-center items-center gap-normal md:flex-row md:items-end md:justify-end"
            >
              <RoundedButton
                variant="outlined"
                onClick={onContinue}
                id="brave-prompt__content_continue-button"
                className="brave-prompt__content_continue-button"
              >
                I Am Using Google Chrome
              </RoundedButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BraveBrowserPrompt
