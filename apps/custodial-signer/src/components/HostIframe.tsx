import React from 'react'

export type HostIFrameProps = { url: string }

export const HostIFrame: React.FC<HostIFrameProps> = ({ url }) => {
  return (
    <iframe
      id="futureverse_wallet"
      title="Host API"
      src={url}
      height="0px"
      width="0px"
    />
  )
}
