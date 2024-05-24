import * as sdk from '@futureverse/experience-sdk'
import { environment } from './environments/environment'
import { Stage } from './types'

export const stage = sdk.hush(Stage.decode(environment.NX_PUBLIC_STAGE))
