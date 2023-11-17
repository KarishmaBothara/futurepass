import { JsonRpcProvider, Provider } from '@ethersproject/providers'
import { Chain, Connector, ConnectorData } from 'wagmi'
import { Environment } from '../constants'
import { FutureverseSigner } from '../ethers/FutureverseSigner'
import { FVCustodialClient } from '../rpc'
import { User } from '../types'

type GetProvider = (config?: {
  chainId?: number | undefined
}) => JsonRpcProvider

interface FutureverseConstructorArgs {
  user: User | null
  getProvider: GetProvider
  onError?: (error: Error) => void
  environment: Environment
}

// extend 'User' type with silly 0x type for the eoa
type _User = Omit<User, 'eoa'> & {
  eoa: `0x${string}`
}

export class FutureverseConnector extends Connector<
  JsonRpcProvider,
  FutureverseConstructorArgs,
  FutureverseSigner
> {
  readonly id = 'Futureverse'
  readonly name = 'Futureverse Wallet'
  readonly ready = true

  readonly #user: _User | null
  readonly #getProvider: GetProvider
  readonly #signerClient: FVCustodialClient
  #provider: Provider | null = null // late bound

  constructor(config: {
    chains?: Chain[]
    options: FutureverseConstructorArgs
  }) {
    super(config)
    const { options } = config
    this.#provider = null
    this.#getProvider = options.getProvider
    this.#user = options.user
      ? {
          eoa: options.user.eoa as `0x${string}`,
          chainId: options.user.chainId,
          custodian: options.user.custodian,
        }
      : null
    this.#signerClient = new FVCustodialClient(
      options.environment.signerURL,
      options.environment.chain.id
    )
  }

  #requireUser(): _User {
    if (this.#user == null) {
      throw new Error('No active user: not logged in')
    }
    return this.#user
  }

  override async connect(_config?: {
    chainId?: number
  }): Promise<Required<ConnectorData>> {
    const user = this.#requireUser()
    return {
      account: user.eoa,
      chain: { id: user.chainId, unsupported: false },
      provider: this.#provider,
    }
  }

  override async disconnect(): Promise<void> {
    this.emit('disconnect')
  }

  override async getAccount(): Promise<`0x${string}`> {
    return this.#requireUser().eoa
  }

  override async getChainId(): Promise<number> {
    return this.#requireUser().chainId
  }

  override async getProvider(
    config?: { chainId?: number | undefined } | undefined
  ): Promise<JsonRpcProvider> {
    return this.#getProvider(config)
  }

  override async getSigner(
    config?: { chainId?: number | undefined } | undefined
  ): Promise<FutureverseSigner> {
    return new FutureverseSigner(
      this.#user ?? null,
      await this.getProvider(config),
      this.#signerClient
    )
  }

  override async isAuthorized(): Promise<boolean> {
    // TODO: implement this.
    return this.ready
  }

  protected override onAccountsChanged(_accounts: `0x${string}`[]): void {
    // const account = await this.connect();
    // this.emit('change', account);
  }

  protected override onChainChanged(_chain: string | number): void {
    // const account = await this.connect();
    // this.emit('change', account);
  }

  protected override onDisconnect(_error: Error): void {
    this.emit('disconnect')
  }
}
