import * as sdk from '@futureverse/experience-sdk';
import { ApiPromise, WsProvider } from '@polkadot/api';
import { ethers } from 'ethers';
import * as t from 'io-ts';

import { Redis } from 'ioredis';
import { FuturePassLinkedAccounts } from '../../src/types';
import { hush } from '../common';
import { config as C } from '../serverConfig';

import { ChallengeResult, IChallenge } from './challengeInterface';

// const TRN_RPCURL_WEBSOCKET = 'wss://root.rootnet.live/ws'
// const TRN_RPCURL_WEBSOCKET = 'wss://porcini.rootnet.app/ws'

export class StakingQuest implements IChallenge {
  _challengeId: string;
  _rewardPerUnit: number;

  _eoa: sdk.Address | null | undefined;
  _futurepass: sdk.Address | null | undefined;
  _redis: Redis | null | undefined;

  constructor(_challengeId: string, _rewardPerUnit: number) {
    this._challengeId = _challengeId;
    this._rewardPerUnit = _rewardPerUnit;
  }

  setEOA(eoa: sdk.Address): IChallenge {
    this._eoa = eoa;
    return this;
  }
  setFuturePass(futurepass: sdk.Address | null): IChallenge {
    this._futurepass = futurepass;
    return this;
  }
  setRedis(redis: Redis | null | undefined): IChallenge {
    this._redis = redis;
    return this;
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make the function compitable with the interface
  async run(): Promise<boolean> {
    // we don't run this quest through the oidc server
    return false;
  }

  async check(): Promise<boolean | undefined> {
    if (this._futurepass == null) {
      return false;
    }

    const linkedAccounts = await this.getLinkedAccounts(this._futurepass);
    if (linkedAccounts == null) {
      return false;
    }

    const trnApi = await this.createApiForNetwork();
    const stakedAccounts: string[] = [];
    for (const chainLocation of linkedAccounts.allLinkedAccounts) {
      const [, chainType, chainAddress] = chainLocation.split(':');

      if (chainAddress == '' || chainType == '') {
        continue;
      }

      const isEVMAddress = chainType === 'evm';
      if (isEVMAddress) {
        continue;
      }

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- trnApi.query['staking'] could be undefined at runtime
      const trnApiQueryResult = await trnApi.query['staking']?.['bonded']?.(
        ethers.utils.getAddress(chainAddress)
      );

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the query result could be undefined at runtime
      const bonded = trnApiQueryResult?.toJSON();

      if (hush(t.union([t.string, t.null]).decode(bonded)) != null) {
        stakedAccounts.push(chainAddress);
      }
    }

    await trnApi.disconnect();
    return stakedAccounts.length > 0;
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make the function compitable with the interface
  async getRewards(): Promise<number | undefined> {
    // we cannot dynamically calulate the reward
    // the reward will be calculated after 90 days stake period
    return undefined;
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make the function compitable with the interface
  async getChallengeResult(): Promise<ChallengeResult[]> {
    // we don't need this
    return [];
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make the function compitable with the interface
  async getChallengeData(): Promise<unknown> {
    // we don't need this
    return null;
  }

  async createApiForNetwork() {
    return await ApiPromise.create({
      provider: new WsProvider(C.TRN_RPCURL_WEBSOCKET),
      // TODO: add full type definition for rpc calls as well if possible
      types: {
        AccountId: 'EthereumAccountId',
        AccountId20: 'EthereumAccountId',
        AccountId32: 'EthereumAccountId',
        Address: 'AccountId',
        CollectionUuid: 'u32',
        SerialNumber: 'u32',
        TokenId: '(CollectionUuid, SerialNumber)',
        LookupSource: 'AccountId',
        Lookup0: 'AccountId',
        EthereumSignature: {
          r: 'H256',
          s: 'H256',
          v: 'U8',
        },
        ExtrinsicSignature: 'EthereumSignature',
        EthyId: '[u8; 32]',
        EthyEventId: 'u64',
        EthWalletCall: {
          nonce: 'u32',
        },
      },
      noInitWarn: true,
    });
  }

  async getLinkedAccounts(futurepass: sdk.Address) {
    const response = await fetch(
      `${C.ACCOUNT_LINKER_API}/api/v1/linked-accounts?futurepass=${C.ETH_CHAIN_ID}:root:${futurepass}`
    );

    if (response.status !== 200) {
      return null;
    }

    return hush(FuturePassLinkedAccounts.decode(await response.json()));
  }
}
