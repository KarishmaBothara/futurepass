import dynamic from 'next/dynamic'
import * as React from 'react'
import { config } from '../config'
import { SignPage } from '../src/components/SignPage'
import { getAndStoreReferrer } from '../src/utils'
import {
  TenantContextProvider,
  RPCCallContextProvider,
  FVSessionContextProvider,
  RPCServerContextProvider,
  useRPCServerContext,
  useFVSession,
  useRPCCallContext,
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
  const { pendingRPCCall } = useRPCCallContext()
  const documentReferrer = getAndStoreReferrer()

  const { payload } = pendingRPCCall as { payload: Record<string, string> }
  const message = payload?.message || payload.transaction
  return <SignPage user={user} request={activeRequest} message={message} experienceHost={documentReferrer} />
}

export default dynamic(() => Promise.resolve(IndexWrapper), {
  ssr: false,
})
