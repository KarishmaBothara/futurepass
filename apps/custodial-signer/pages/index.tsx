import dynamic from 'next/dynamic'
import * as React from 'react'
import { config } from '../config'
import { SignPage } from '../src/components/SignPage'
import {
  TenantContextProvider,
  RPCCallContextProvider,
  FVSessionContextProvider,
  RPCServerContextProvider,
  useRPCServerContext,
  useFVSession,
} from '../src/providers'

function IndexWrapper() {
  return (
    <RPCCallContextProvider defaultIdpUrl={config.public.defaultIdpURL}>
      <FVSessionContextProvider>
        <RPCServerContextProvider>
          <TenantContextProvider>
            <Index />
          </TenantContextProvider>
        </RPCServerContextProvider>
      </FVSessionContextProvider>
    </RPCCallContextProvider>
  )
}

function Index() {
  const { user } = useFVSession()
  const { activeRequest } = useRPCServerContext()

  return <SignPage user={user} request={activeRequest} />
}

export default dynamic(() => Promise.resolve(IndexWrapper), {
  ssr: false,
})
