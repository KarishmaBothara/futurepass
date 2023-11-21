import { ethers } from 'ethers'

export const tokenConfig = {
  '1:ASTO': {
    chainId: 1,
    chainType: 'evm',
    location: '0x823556202e86763853b40e9cDE725f412e294689',
  },
  '5:ASTO': {
    chainId: 5,
    chainType: 'evm',
    location: '0xBdc58b286D0e7d433bBcC84a2b7c35f43212EC6C',
  },
  '1:ETH': {
    chainId: 1,
    chainType: 'evm',
    location: ethers.constants.AddressZero,
  },
  '5:ETH': {
    chainId: 5,
    chainType: 'evm',
    location: ethers.constants.AddressZero,
  },
  '1:USDC': {
    chainId: 1,
    chainType: 'evm',
    location: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  },
  '1:SYLO': {
    chainId: 1,
    chainType: 'evm',
    location: '0xf293d23BF2CDc05411Ca0edDD588eb1977e8dcd4',
  },
  '5:SYLO': {
    chainId: 5,
    chainType: 'evm',
    // location: '0x522aC784C68eCdEce2a84225488b2438162D2619',
    location: '0x147dE5ddE61c38A5289a398B7bC096DF88E6251F', // This is the contract the erc20 bridge uses
  },
  '1:ROOT': {
    chainId: 1,
    chainType: 'evm',
    location: '0xa3d4BEe77B05d4a0C943877558Ce21A763C4fa29',
  },
  '5:ROOT': {
    chainId: 5,
    chainType: 'evm',
    location: '0x0Bf14298882cCE87a774DB1d0cD1D0B6db2d02b8',
  },

  '7668:ROOT': {
    chainId: 7668,
    chainType: 'root',
    location: '0',
  },
  '7672:ROOT': {
    chainId: 7672,
    chainType: 'root',
    location: '0',
  },
  '7668:XRP': {
    chainId: 7668,
    chainType: 'root',
    location: '2',
  },
  '7672:XRP': {
    chainId: 7672,
    chainType: 'root',
    location: '2',
  },
  '7668:VTX': {
    chainId: 7668,
    chainType: 'root',
    location: '3',
  },
  '7672:VTX': {
    chainId: 7672,
    chainType: 'root',
    location: '3',
  },
  '7668:ETH': {
    chainId: 7668,
    chainType: 'root',
    location: '1124',
  },
  '7672:ETH': {
    chainId: 7672,
    chainType: 'root',
    location: '1124',
  },
  '7668:SYLO': {
    chainId: 7668,
    chainType: 'root',
    location: '2148',
  },
  '7672:SYLO': {
    chainId: 7672,
    chainType: 'root',
    location: '3172',
  },
  '7668:USDC': {
    chainId: 7668,
    chainType: 'root',
    location: '3172',
  },
  '7672:USDC': {
    chainId: 7672,
    chainType: 'root',
    location: '2148',
  },
  '7668:ASTO': {
    chainId: 7668,
    chainType: 'root',
    location: '4196',
  },
  '7672:ASTO': {
    chainId: 7672,
    chainType: 'root',
    location: '17508',
  },
} as const

export const collectionConfig = {
  '1:AIFA Allstars': {
    chainId: 1,
    chainType: 'evm',
    location: '0x96be46c50e882dbd373081d08e0cde2b055adf6c',
  },
  '1:ASM AIFA Genesis': {
    chainId: 1,
    chainType: 'evm',
    location: '0x26437d312fb36bdd7ac9f322a6d4ccfe0c4fa313',
  },
  '1:ASM Brains': {
    chainId: 1,
    chainType: 'evm',
    location: '0xd0318da435dbce0b347cc6faa330b5a9889e3585',
  },
  '1:ASM Gen II Brains': {
    chainId: 1,
    chainType: 'evm',
    location: '0x86599b800e23036d761f43d7516092447295659f',
  },
  '1:ATEM Car Club Membership Cards': {
    chainId: 1,
    chainType: 'evm',
    location: '0x020cdc4775366ae436f13a7d333143432e884934',
  },
  '1:ATEM On Track': {
    chainId: 1,
    chainType: 'evm',
    location: '0x40dda1fe34ddea62be817ff481378c0cb54a93b4',
  },
  '1:Burrows': {
    chainId: 1,
    chainType: 'evm',
    location: '0xe51aac67b09eaed6d3d43e794d6bae679cbe09d8',
  },
  '1:Buzzies': {
    chainId: 1,
    chainType: 'evm',
    location: '0x2308742aa28cc460522ff855d24a365f99deba7b',
  },
  '1:DrugReceipts: DRx Greeting Cards': {
    chainId: 1,
    chainType: 'evm',
    location: '0x9789353350aCC2583C2f1786955eE5057DBAd01C',
  },
  '1:DrugReceipts: DRx Kill Team Capsules': {
    chainId: 1,
    chainType: 'evm',
    location: '0xb233485b9f00da371efa2d664cd1fd0eaa82767e',
  },
  '1:DrugReceipts: DRx Kill Team Stabbi': {
    chainId: 1,
    chainType: 'evm',
    location: '0x625Af685b0dA4d7f099Ef735b317e449A553E42a',
  },
  '1:DrugReceipts: DRx Travel Co.': {
    chainId: 1,
    chainType: 'evm',
    location: '0x03ade60ce17fdefacd5a28b1059afc5760397d3b',
  },
  '1:DrugReceipts: Genesis Collection': {
    chainId: 1,
    chainType: 'evm',
    location: '0x00ea2894fe840f105ab99a8f8f75b1f17e94843a',
  },
  '1:DrugReceipts: Kill Team Collection': {
    chainId: 1,
    chainType: 'evm',
    location: '0x927990c438fd88dfad205e2064bbbab0cb73f0eb',
  },
  '1:EGGs': {
    chainId: 1,
    chainType: 'evm',
    location: '0x575ec01a9e70bf3e192a774eb265c46ec993e4cc',
  },
  '1:Fluf World': {
    chainId: 1,
    chainType: 'evm',
    location: '0xccc441ac31f02cd96c153db6fd5fe0a2f4e6a68d',
  },
  '1:MNTGE Bales': {
    chainId: 1,
    chainType: 'evm',
    location: '0xD92b41463887A6F0B863548419431764a629beBc',
  },
  '1:MNTGE Pass': {
    chainId: 1,
    chainType: 'evm',
    location: '0xf8c72628bd822e54e1fb2bf0c3484c10d1963e28',
  },
  '1:MNTGE SW Garments': {
    chainId: 1,
    chainType: 'evm',
    location: '0x79ec7F33B74EA224b72c61DF7127A93653b1fe72',
  },
  '1:MNTGE SW Inks': {
    chainId: 1,
    chainType: 'evm',
    location: '0x4808331a4de64e96a249f52cd2b677a73bb39653',
  },
  '1:MNTGE SW Trunks': {
    chainId: 1,
    chainType: 'evm',
    location: '0xF5Cef31C4A6160e125966F4ea45D27E166d4eCD3',
  },
  '1:NFLCreditsPurchase': {
    chainId: 1,
    chainType: 'evm',
    location: '0x16d297c661540d6a15f4cb561ea58315fcba7b19',
  },
  '1:Party Bears': {
    chainId: 1,
    chainType: 'evm',
    location: '0x35471f47c3c0bc5fc75025b97a19ecdde00f78f8',
  },
  '1:Posters': {
    chainId: 1,
    chainType: 'evm',
    location: '0x19bfcdea24062e7db4e92c6742032cd89a3c8e07',
  },
  '1:POTAs': {
    chainId: 1,
    chainType: 'evm',
    location: '0x8f126b06cf9d0e651e1114779c8d966d1a5ddf6e',
  },
  '1:Rayguns': {
    chainId: 1,
    chainType: 'evm',
    location: '0xe176a13b59a6ee59348a417607f2881baad402ea',
  },
  '1:Sacrifice': {
    chainId: 1,
    chainType: 'evm',
    location: '0x8CF70100EE87a3105a4Db1b5a941E3e43B004a94',
  },
  '1:Scenes and Sounds': {
    chainId: 1,
    chainType: 'evm',
    location: '0x6faD73936527D2a82AEA5384D252462941B44042',
  },
  '1:Seekers': {
    chainId: 1,
    chainType: 'evm',
    location: '0xaaf03a65cbd8f01b512cd8d530a675b3963de255',
  },
  '1:The Next Legends Bags': {
    chainId: 1,
    chainType: 'evm',
    location: '0x1ea66a857de297471bc12dd12d93853ff6617284',
  },
  '1:The Next Legends Boxers': {
    chainId: 1,
    chainType: 'evm',
    location: '0x6bca6de2dbdc4e0d41f7273011785ea16ba47182',
  },
  '1:Thingies': {
    chainId: 1,
    chainType: 'evm',
    location: '0x1afef6b252cc35ec061efe6a9676c90915a73f18',
  },
  '1:Thingies Art': {
    chainId: 1,
    chainType: 'evm',
    location: '0x7eb72b7ec6961c0fad45ff174403a2b3dc5018f1',
  },
  '1:Cool Cats': {
    chainId: 1,
    chainType: 'evm',
    location: '0x1a92f7381b9f03921564a437210bb9396471050c',
  },
  '7668:The Next Legends Boxers': {
    chainId: 7668,
    chainType: 'root',
    location: '1124',
  },
  '7668:Goblins': {
    chainId: 7668,
    chainType: 'root',
    location: '3172',
  },
  '7668:Amulets': {
    chainId: 7668,
    chainType: 'root',
    location: '2148',
  },
}
