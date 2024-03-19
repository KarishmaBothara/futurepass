import { computeAddress } from '@ethersproject/transactions'
import { ApiPromise, Keyring, WsProvider } from '@polkadot/api'
import { hexToU8a } from '@polkadot/util'
import { blake256 } from 'codechain-primitives'
import { decode } from 'ripple-binary-codec'
import { verifySignature } from 'verify-xrpl-signature'
import WebSocket from 'ws'
import { Xumm } from 'xumm'

const stringToHex = (str: string) =>
  str
    .split('')
    .map((c) => c.charCodeAt(0).toString(16))
    .join('')

// SDK setup
const xumm = new Xumm(
  '3a1c0fd4-6f88-402e-8aa9-13183ce9aac2',
  '2d58ef50-17de-42d8-b735-c7d246b5c095'
)

// const signer = "rhLmGWkHr59h9ffYgPEAqZnqiQZMGb71yo";
const typedefs = {
  AccountId: 'EthereumAccountId',
  AccountId20: 'EthereumAccountId',
  AccountId32: 'EthereumAccountId',
  Address: 'AccountId',
  LookupSource: 'AccountId',
  Lookup0: 'AccountId',
  EthereumSignature: {
    r: 'H256',
    s: 'H256',
    v: 'U8',
  },
  ExtrinsicSignature: 'EthereumSignature',
  SessionKeys: '([u8; 32], [u8; 32])',
  CollectionInformation: {
    owner: 'AccountId',
    name: 'Vec<u8>',
    metadataScheme: 'MetadataScheme',
    royaltiesSchedule: 'Option<RoyaltiesSchedule>',
    maxIssuance: 'Option<TokenCount>',
    originChain: 'OriginChain',
    nextSerialNumber: 'SerialNumber',
    collectionIssuance: 'TokenCount',
    crossChainCompatibility: 'CrossChainCompatibility',
    ownedTokens: 'Vec<TokenOwnership>',
  },
}
const GAS_TOKEN_ID = 2
const ALITH_PRIVATE_KEY =
  '0x3b5aa87072d68429afaecce20a813264ea1185f00cb3e93504caa6a2fcb0bf31' // DEVNET
// const wsProvider = new WsProvider(`ws://127.0.0.1:9944`);
const wsProvider = new WsProvider(`wss://porcini.rootnet.app/ws`)
const alith = new Keyring({ type: 'ethereum' }).addFromSeed(
  hexToU8a(ALITH_PRIVATE_KEY)
)

const xamanTest = async () => {
  const api = await ApiPromise.create({ provider: wsProvider, types: typedefs })
  const genesisHash = api.genesisHash.toHex().slice(2)

  // NOTE: to get eth address for your xumm wallet you'd need to:
  // - first send a SignIn tx (doesnt need any memo data)
  // - decode the message and extract the `SigningPubKey` field
  // - use ethers library to compute the ethereum address from the public key:
  //   - `const ethereumAddress = computeAddress("0x" + decoded.SigningPubKey as string);`

  const txBlob =
    '591710723393912000000000000000000040A979C9FF4044C78FCBC0DA3BC6549A7321021FA5F5075F99C28339E6D6799EF95AECF0ACDDD3B9A832F6239652B17ADD582674473045022100D41CA40793EBD0E6D8067A8CA61540741CC5C9399E84912232FC7EEB692CDA2C02207F6D60140C593F64582328979856650B555A4CA892ADABF59FE8B21E65223A48811464D126525C06F12E9AACC17768485BFD69E57E6F'
  console.log('txBlob', verifySignature(txBlob))

  const ethereumAddress = computeAddress(
    '0x' + '021FA5F5075F99C28339E6D6799EF95AECF0ACDDD3B9A832F6239652B17ADD5826'
  )

  // create a futurepass for user
  await new Promise<any[]>(async (resolve) => {
    await api.tx.futurepass
      .create(ethereumAddress)
      .signAndSend(alith, ({ events = [], status }) => {
        if (status.isInBlock) resolve(events)
      })
  })

  const futurepassAddress = (
    await api.query.futurepass.holders(ethereumAddress)
  ).toString()
  console.log('Futurepass', futurepassAddress)

  // fund the futurepass account with XRP
  await new Promise<any[]>(async (resolve) => {
    await api.tx.assets
      .transfer(GAS_TOKEN_ID, futurepassAddress, 5_000_000)
      .signAndSend(alith, ({ events = [], status }) => {
        if (status.isInBlock) resolve(events)
      })
  })

  const innerCall = api.tx.assets.transfer(GAS_TOKEN_ID, alith.address, 1000)
  const extrinsic = api.tx.futurepass.proxyExtrinsic(
    futurepassAddress,
    innerCall
  )
  const hashedExtrinsicWithoutPrefix = blake256(
    extrinsic.toHex().slice(6)
  ).toString()
  const maxBlockNumber = +(await api.query.system.number()).toString() + 500
  const nonce = (
    (await api.query.system.account(ethereumAddress)).toJSON() as any
  )?.nonce

  const created = await xumm.payload?.create({
    txjson: {
      TransactionType: 'SignIn',
      Memos: [
        {
          Memo: {
            MemoType: stringToHex('extrinsic'),
            MemoData: stringToHex(
              `${genesisHash}:${nonce}:${maxBlockNumber}:0:${hashedExtrinsicWithoutPrefix}`
            ),
          },
        },
      ],
    },
    custom_meta: {
      instruction: 'Sign Futurepass balance transfer extrinsic',
    },
  })
  console.info(created)

  const socket = new WebSocket(created!.refs.websocket_status)
  const uuidV4: string = await new Promise((resolve, reject) => {
    socket.addEventListener('message', (event: any) => {
      const data = JSON.parse(event.data)
      console.log(data)
      if (data.opened) {
        console.info('Payload opened in XUMM app')
      }
      if (data.payload_uuidv4) {
        console.info('Payload received UUID:', data.payload_uuidv4)
        socket.close()
        resolve(data.payload_uuidv4)
      }
    })
  })

  const res = await xumm.payload?.get(uuidV4)
  const message = res!.response!.hex!
  const decoded = decode(message)

  // execute xumm tx extrinsic on-chain - dispatch the signed message with the signature
  const events = await new Promise<any[]>(async (resolve) => {
    await api.tx.xrpl
      .transact(`0x${message}`, `0x${decoded.TxnSignature}`, extrinsic)
      .send(({ events = [], status }) => {
        if (status.isInBlock) resolve(events)
      })
  })

  events.forEach(({ event: { data, method, section } }) =>
    console.log(`${section}\t${method}\t${data}`)
  )
}

;(async () => {
  await xamanTest()
})()
