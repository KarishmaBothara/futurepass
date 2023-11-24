import {
  JsonRpcProvider,
  Provider,
  TransactionRequest,
  TransactionResponse,
} from '@ethersproject/providers';
import { UnsignedTransaction } from '@ethersproject/transactions';
import { stringify } from '@sylo/logger';
import { Bytes, ethers, Signer } from 'ethers';
import {
  Deferrable,
  resolveProperties,
  serializeTransaction,
  shallowCopy,
  toUtf8String,
} from 'ethers/lib/utils';
import { either as E } from 'fp-ts';
import {
  IFVClient,
  SignMessageResponse,
  SignTransactionResponse,
} from '../rpc/IFVClient';
import { User } from '../types';

export class FutureverseSigner extends Signer {
  constructor(
    private user: User | null,
    public override readonly provider: JsonRpcProvider,
    private readonly client: IFVClient | null
  ) {
    super();
  }

  setUser(user: User | null) {
    this.user = user;
  }

  #requireUser() {
    if (this.user == null) throw new Error('No active user: not logged in');
    return this.user;
  }

  #requireEOA() {
    return this.#requireUser().eoa;
  }

  override async getChainId(): Promise<number> {
    return this.#requireUser().chainId;
  }

  override async getAddress(): Promise<string> {
    return this.#requireEOA();
  }

  override async signMessage(message: string | Bytes): Promise<string> {
    const msg = typeof message === 'string' ? message : toUtf8String(message); // TODO check that this is right
    const signature = await this.#sign((client) =>
      client.signMessage({
        account: this.#requireEOA(),
        message: msg,
      })
    );
    return signature;
  }

  override async signTransaction(
    transaction: Deferrable<TransactionRequest>
  ): Promise<string> {
    const tx = await resolveProperties(transaction);

    const signature = await this.#sign((client) => {
      if (client.signTransaction == null) {
        throw new Error(
          'unsupported: client does not implement signTransaction'
        );
      }
      return client.signTransaction({
        account: this.#requireEOA(),
        // TODO do NOT use serializeTransaction as parseTransaction fills in wrong defaults!
        transaction: serializeTransaction(tx as UnsignedTransaction),
      });
    });

    const signedTransaction = serializeTransaction(
      tx as UnsignedTransaction,
      // TODO this is a hack because of the signatures returned by the
      //      foundation API (uneven hex string.)
      Buffer.from(signature.slice(2) /* drop 0x */, 'hex')
    );

    return signedTransaction;
  }

  override connect(_provider: Provider): ethers.Signer {
    throw new Error('cannot alter FutureverseSigner connection');
  }

  override async sendTransaction(
    transaction: Deferrable<TransactionRequest>
  ): Promise<TransactionResponse> {
    if (this.client == null) throw new Error('No active client');
    const tx: TransactionRequest = shallowCopy(
      await resolveProperties(transaction)
    );

    // otherwise we'll have to prepare the tx right here, sign it, and send it
    // see e.g. JsonRPCSigner.sendTransaction for reference
    if (this.client.signTransaction == null) {
      // this should never happen
      throw new Error(
        'unsupported: client implements neither sendTransaction nor signTransaction'
      );
    }

    const address = await this.getAddress();

    if (tx.gasLimit == null) {
      const estimate = shallowCopy(tx);
      estimate.from = address;
      tx.gasLimit = await this.provider.estimateGas(estimate);
    }

    delete tx.from;

    const { signature } = unwrap(
      await this.client.signTransaction({
        account: address,
        // TODO do NOT use serializeTransaction as parseTransaction fills in wrong defaults!
        transaction: serializeTransaction(tx as UnsignedTransaction),
      })
    );

    // broadcast to network
    return this.provider.sendTransaction(
      serializeTransaction(
        tx as UnsignedTransaction,
        // TODO this is a hack because of the signatures returned by the
        //      foundation API (uneven hex string.)
        Buffer.from(signature.slice(2) /* drop 0x */, 'hex')
      )
    );
  }

  async #sign(
    fn: (client: IFVClient) => SignTransactionResponse | SignMessageResponse
  ): Promise<string> {
    if (this.client == null) throw new Error('No active client');
    const result = await fn(this.client);
    if (E.isLeft(result)) {
      if (
        result.left.tag === 'runError' &&
        result.left.error.code === 'USER_REJECTED'
      ) {
        // throw error that ethers will recognize as user rejection
        const error: any = new Error('user rejected');
        error.code = 'ACTION_REJECTED'; // see ethers sources
        throw error;
      }
      console.warn('Unhandled error', result.left);
      throw new Error(`An unhandled error occurred (${result.left.tag})`);
    }
    return result.right.signature;
  }
}

function unwrap<A>(e: E.Either<any, A>): A {
  if (E.isLeft(e)) {
    console.error('rpc call failed', e.left);
    throw new Error('rpc call failed:' + stringify(e.left));
  }
  return e.right;
}
