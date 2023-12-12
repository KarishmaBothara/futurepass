import { StrictMode } from 'react'
import * as ReactDOM from 'react-dom/client'

import App from './app/app'

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- it is safe since we know that the root exists
const root = ReactDOM.createRoot(document.getElementById('root')!)
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
)
