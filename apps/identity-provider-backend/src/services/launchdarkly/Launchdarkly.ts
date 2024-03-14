import * as ld from '@launchdarkly/node-server-sdk'
import * as t from 'io-ts'
import * as CO from '../../common'
import { identityProviderBackendLogger } from '../../logger'
import { config as C } from '../../serverConfig'
import { LAUNCHDARKLY_FLAG, LAUNCHDARKLY_FLAG_LIST } from './LaunchdarklyFlags'

const LaunchdarklyVariationResponse = t.union([
  t.string,
  t.boolean,
  t.number,
  t.type({}),
])

type LaunchdarklyVariationResponse = t.TypeOf<
  typeof LaunchdarklyVariationResponse
>

export default class LaunchdarklyService {
  private static launchdarklyService: LaunchdarklyService
  private launchdarklyClient: ld.LDClient
  private launchdarklyClientForFrontEnd: ld.LDClient

  private constructor(
    launchdarklyClient: ld.LDClient,
    launchdarklyClientForFrontEnd: ld.LDClient
  ) {
    this.launchdarklyClient = launchdarklyClient
    this.launchdarklyClientForFrontEnd = launchdarklyClientForFrontEnd
  }

  public static async getInstance() {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- a private static field is not always falsy
    if (!LaunchdarklyService.launchdarklyService) {
      try {
        LaunchdarklyService.launchdarklyService = new LaunchdarklyService(
          ld.init(C.LAUNCHDARKLY_SDK_KEY),
          ld.init(C.LAUNCHDARKLY_FRONTEND_SDK_KEY)
        )

        // Initialization complete
        await LaunchdarklyService.launchdarklyService.launchdarklyClient.waitForInitialization()
      } catch (err) {
        identityProviderBackendLogger.error(
          `Failed to initialize Launchdarkly, error: ${JSON.stringify(err)}`,
          4004510
        )

        return null
      }
    }

    return LaunchdarklyService.launchdarklyService
  }

  public async variation<T extends LaunchdarklyVariationResponse>(
    flag: LAUNCHDARKLY_FLAG,
    decoder: t.Type<T>,
    context?: ld.LDContext
  ): Promise<T | null> {
    const response = CO.hush(
      decoder.decode(
        await this.launchdarklyClient.variation(
          flag,
          context ?? this.createDefaultContext(),
          this.getFlagDefaultValue(flag)
        )
      )
    )

    if (response == null) {
      identityProviderBackendLogger.error(
        `Invalid launchdarkly variation response`,
        4004511
      )
      return null
    }

    return response
  }

  public async shutdown() {
    await this.launchdarklyClient.flush()
    this.launchdarklyClient.close()
    this.launchdarklyClientForFrontEnd.close()
  }

  public generateSecureModeHashForFrontend() {
    return this.launchdarklyClientForFrontEnd.secureModeHash(
      this.createDefaultContext()
    )
  }

  private createDefaultContext(): ld.LDSingleKindContext {
    return {
      kind: 'User',
      key: 'identity-provider-anonymous',
      anonymous: true,
    }
  }

  private getFlagDefaultValue(flag: LAUNCHDARKLY_FLAG): unknown {
    return LAUNCHDARKLY_FLAG_LIST[flag]
  }
}
