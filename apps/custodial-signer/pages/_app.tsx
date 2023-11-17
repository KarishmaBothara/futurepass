import { LoggerProvider } from '@futureverse/stateboss'
import * as L from '@sylo/logger'
import { SessionProvider } from 'next-auth/react'
import { AppProps } from 'next/app'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import './styles.css'
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query'

const queryClient = new QueryClient()

function CustomApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>FuturePass</title>
      </Head>
      <main>
        <SessionProvider>
          <LoggerProvider logger={L.consoleLogger}>
            <QueryClientProvider client={queryClient}>
              <Component {...pageProps} />
            </QueryClientProvider>
          </LoggerProvider>
        </SessionProvider>
      </main>
    </>
  )
}

export default dynamic(() => Promise.resolve(CustomApp), {
  ssr: false,
})
