import RoundedButton from './RoundedButton'

type Props = {
  onClick: () => void
}

const FuturePassInfo = ({ onClick }: Props): JSX.Element => {
  return (
    <div
      id="futurepass-info"
      className="futurepass-info flex flex-col justify-center items-center p-[48px] gap-extraLarge text-center border-colorQuaternary border-[1px] border-solid md:max-w-[648px]"
    >
      <h1
        id="futurepass-info__header"
        className="futurepass-info__header font-ObjektivMk1Thin font-bold text-fontLarge leading-[1.48] md:text-fontExtraLarge"
      >
        What is a FuturePass??
      </h1>
      <div
        id="futurepass-info__content"
        className="futurepass-info__content flex flex-col font-ObjektivMk1Medium md:font-ObjektivMk1Thin gap-normal leading-[1.48] text-fontMedium text-colorTertiary"
      >
        <p
          id="futurepass-info__content_message-1"
          className="futurepass-info__content_message-1"
        >
          The FuturePass is your pass to journey through the Open Metaverse.
        </p>
        <p
          id="futurepass-info__content_message-2"
          className="futurepass-info__content_message-2 font-ObjektivMk1Thin"
        >
          It connects you to any experience or application, and is unique to
          you. It protects all aspects of your identity and data, it stores your
          assets, manages permissions, helps you build status and safeguards
          your funds as you explore the Open Metaverse. This is the beginning of
          your journey, simpler and safer than ever before.
        </p>
        <p
          id="futurepass-info__content_message-3"
          className="futurepass-info__content_message-3 font-ObjektivMk1Thin "
        >
          For more information,{' '}
          <a
            href="https://www.futureverse.com/technology/futurepass"
            target="_blank"
            rel="noreferrer"
          >
            visit website.
          </a>
        </p>
      </div>
      <RoundedButton
        id="futurepass-info__content_close-button"
        className="futurepass-info__content_close-button w-full"
        variant="outlined"
        onClick={onClick}
      >
        Close
      </RoundedButton>
    </div>
  )
}

export default FuturePassInfo
