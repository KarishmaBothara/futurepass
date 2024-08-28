import { tenant, TenantConfigWithBaseUrl } from '@futureverse/common'
import { useQuery } from '@tanstack/react-query'
import React from 'react'

interface TenantContextType {
  error: Error | null
  initCompleted: boolean
  loading: boolean
  tenantAssetConfig: {
    tenantConfig: TenantConfigWithBaseUrl
    cssFiles: string[]
  } | null
}

export const TenantContext = React.createContext<TenantContextType | undefined>(
  undefined
)

interface TenantContextProviderProps {
  children: React.ReactNode
  idpURL: string | null
}

export const TenantContextProvider: React.FC<TenantContextProviderProps> = ({
  children,
  idpURL,
}) => {
  const [initCompleted, setInitCompleted] = React.useState<boolean>(false)

  const {
    data: tenantAssetConfig,
    error,
    isLoading: loading,
  } = useQuery({
    queryKey: ['tenantConfig', idpURL],
    queryFn: async () => {
      if (!idpURL) {
        return null
      }
      try {
        const config = await tenant.config.idp.getTenantAssetConfigFromIDP(
          idpURL
        )
        if (!config) {
          throw new Error('Failed to fetch tenant config')
        }
        return config
      } catch (e) {
        // fallback to default tenant config
        return {
          tenantConfig: tenant.config.fallbackTenantConfig,
          cssFiles: [],
        }
      }
    },
  })

  React.useEffect(() => {
    if (tenantAssetConfig) {
      tenant.init(tenantAssetConfig.tenantConfig, tenantAssetConfig.cssFiles)
      setInitCompleted(true)
    }
  }, [tenantAssetConfig])

  return (
    <TenantContext.Provider
      value={{
        error,
        initCompleted,
        loading,
        tenantAssetConfig: tenantAssetConfig ?? null,
      }}
    >
      {children}
    </TenantContext.Provider>
  )
}

export default TenantContextProvider

export function useTenantContext() {
  const context = React.useContext(TenantContext)
  if (context === undefined) {
    throw new Error(
      'useTenantContext must be used within a TenantContextProvider'
    )
  }
  return context
}
