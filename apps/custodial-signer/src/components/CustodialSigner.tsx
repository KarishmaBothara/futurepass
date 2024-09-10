import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { TenantLogo } from './TenantLogo'

type Props = {
  onConfirm: () => void
  onCancel: () => void
}

const CustodialSigner = ({ onConfirm, onCancel }: Props): JSX.Element => {
  const [isLoading, setIsLoading] = React.useState(false)
  const { t: translate } = useTranslation()

  return (
    <div
      id="page"
      className="page h-[100svh] w-full px-6 py-5 flex flex-col text-colorBrand"
    >
      <div
        id="custodial-signer__tenant-logo"
        className="custodial-signer__tenant-logo"
      >
        <TenantLogo />
      </div>

      {isLoading ? (
        <div
          id="custodial-signer__loader"
          className="custodial-signer__loader flex flex-col w-full h-full pt-10"
        >
          <div id="loader" className="loader mx-auto mt-7" />
        </div>
      ) : (
        <>
          <div
            id="custodial-signer__content"
            className="custodial-signer__content h-full py-3"
          >
            <p
              id="custodial-signer__content_message-1"
              className="custodial-signer__content_message-1 pt-0 pb-2  font-ObjektivMk1WBold text-colorBrand"
            >
              {translate(
                'custodial-signer.custodial-signer__content_message-1'
              )}
            </p>
            <div
              id="custodial-signer__content_message-2"
              className="custodial-signer__content_message-2-container p-1 bg-colorSecondary"
            >
              <p
                id="custodial-signer__content_message-2"
                className="custodial-signer__content_message-2 text-colorBrand w-full text-fontSmall"
              >
                {translate(
                  'custodial-signer.custodial-signer__content_message-2'
                )}
              </p>
            </div>
          </div>
          <div
            id="custodial-signer__buttons"
            className="custodial-signer__buttons mt-auto flex flex-row gap-3"
          >
            <button
              id="custodial-signer__buttons_cancel-button"
              className="custodial-signer__buttons_cancel-button w-full bg-colorPrimary border-red-700 border text-red-700 rounded-full p-3 font-ObjektivMk1WBold text-fontSmall"
              onClick={() => {
                onCancel()
                setIsLoading(true)
              }}
            >
              {translate(
                'custodial-signer.custodial-signer__buttons_cancel-button'
              )}
            </button>
            <button
              id="custodial-signer__buttons_confirm-button"
              className="custodial-signer__buttons_confirm-button w-full bg-colorBrand text-colorPrimary rounded-full p-3 font-ObjektivMk1WBold text-fontSmall"
              onClick={() => {
                onConfirm()
                setIsLoading(true)
              }}
            >
              {translate(
                'custodial-signer.custodial-signer__buttons_confirm-button'
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default CustodialSigner
