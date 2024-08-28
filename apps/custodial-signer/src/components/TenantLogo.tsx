import { IconFactory, cn } from '@futureverse/component-library'
import React from 'react'
import { useTenantContext } from '../providers/TenantContextProvider'

type TenantLogoProps = {
  width?: number
  logoSrc?: string
}

export function TenantLogo({ width, logoSrc }: TenantLogoProps): JSX.Element {
  const { tenantAssetConfig } = useTenantContext()

  if (tenantAssetConfig == null && logoSrc == null) {
    return <IconFactory name="FPassLight" width={width} />
  }

  const twWidth = !width ? 'w-[100px]' : `w-[${width}px]`

  return (
    <div
      id="signer-tenant-logo"
      className="signer-tenant-logo h-20 flex flex-col justify-center"
    >
      <img
        src={
          logoSrc ??
          `${tenantAssetConfig?.tenantConfig.baseUrl}/${tenantAssetConfig?.tenantConfig.logoPath}`
        }
        alt="Logo"
        id="signer-tenant-logo__image"
        className={cn('signer-tenant-logo__image ', twWidth)}
      />
    </div>
  )
}
