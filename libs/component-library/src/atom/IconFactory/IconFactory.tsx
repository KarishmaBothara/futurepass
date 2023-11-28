/* eslint-disable @typescript-eslint/consistent-type-assertions -- avoid "failed to execute createelement ondocument" error */
/* eslint-disable @typescript-eslint/no-explicit-any,@typescript-eslint/no-var-requires -- this is the only way to get the icons to work with Next, React etc. */
import { css, styled } from '@mui/material';

// import Amulets from '../../assets/icons/Amulets.svg';
// import AIFA_Allstars from '../../assets/icons/ASM AIFA All Stars.webp';
// import ASM_AIFA_Genesis from '../../assets/icons/ASM AIFA Genesis.webp';
// import ASM_Brains from '../../assets/icons/ASM Brains.webp';
// import ASM_Gen_II_Brains from '../../assets/icons/ASM Gen II Brains.webp';
// import Asto from '../../assets/icons/Asto.webp';
// import ATEM_Car_Club_Membership_Cards from '../../assets/icons/ATEM Car Club Membership Cards.webp';
// import ATEM_On_Track from '../../assets/icons/ATEM On Track.webp';
// import ATEM_Vehicle from '../../assets/icons/ATEM Vehicle.png';
// import Burrows from '../../assets/icons/Burrows.webp';
// import Buzzies from '../../assets/icons/Buzzies.webp';
// import Coinbase from '../../assets/icons/CoinBase.svg';
// import CoolCats from '../../assets/icons/CoolCats.svg';
// import DrugReceiptsGenesisCollection from '../../assets/icons/DrugReceiptsGenesisCollection.svg';
// import DRxGreetingCards from '../../assets/icons/DRxGreetingCards.svg';
// import DRxKillTeamHalloween from '../../assets/icons/DRxKillTeamHalloween.svg';
// import DRxKillTeamStabbiCollection from '../../assets/icons/DRxKillTeamStabbiCollection.svg';
// import DRxTravelCo from '../../assets/icons/DRxTravelCo.svg';
// import EGGs from '../../assets/icons/EGGs.webp';
// import { ReactComponent as Ethereum } from '../../assets/icons/Ethereum.svg';

// import Etherscan from '../../assets/icons/Etherscan.svg';
// import Fallback from '../../assets/icons/Fallback.svg';
// import Fluf from '../../assets/icons/Fluf.svg';
// import FlufHaus from '../../assets/icons/FlufHaus.webp';
// import FPassDark from '../../assets/icons/FPassDark.svg';
// import FPassLight from '../../assets/icons/FPassLight.svg';
// import Futureverse from '../../assets/icons/Futureverse.svg';
// import Gift from '../../assets/icons/Gift.svg';
// import GnG from '../../assets/icons/GnG.svg';
// import Google from '../../assets/icons/Google.svg';
// import LooksRare from '../../assets/icons/Looks Rare.svg';
// import MetaMask from '../../assets/icons/MetaMask.svg';
// import MNTGE_Pass from '../../assets/icons/MNTGE Pass.webp';
// import MNTGEBale from '../../assets/icons/MNTGEBale.svg';
// import MNTGESWGarmentOrInk from '../../assets/icons/MNTGESWGarmentOrInk.svg';
// import MNTGESWTrunks from '../../assets/icons/MNTGESWTrunks.svg';
// import Opensea from '../../assets/icons/Opensea.svg';
// import Party_Bears from '../../assets/icons/PartyBears.webp';
// import POTA from '../../assets/icons/POTA.png';
// import Rarible from '../../assets/icons/Rarible.svg';
// import Rayguns from '../../assets/icons/Rayguns.webp';
// import Root from '../../assets/icons/Root.svg';
// import Scenes_and_Sounds from '../../assets/icons/Scenes and Sounds.webp';
// import Seeker from '../../assets/icons/Seeker.svg';
// import Stake from '../../assets/icons/Stake.svg';
// import SYLO from '../../assets/icons/SYLO.svg';
// import TheMARK from '../../assets/icons/theMarkIcon.png';
// import Thingies from '../../assets/icons/Thingies.webp';
// import ThingiesArt from '../../assets/icons/ThingiesArt.svg';
// import The_Next_Legends_Bags from '../../assets/icons/TNL Bags.webp';
// import The_Next_Legends_Boxers from '../../assets/icons/TNL Boxers.webp';
// import Trophy from '../../assets/icons/Trophy.svg';
// import USDC from '../../assets/icons/USDC.svg';
// import VTX from '../../assets/icons/VTX.svg';
// import WalletConnect from '../../assets/icons/WalletConnect.svg';
// import XRP from '../../assets/icons/XRP.svg';

// import { transientPropCheck } from '../../styles/theme/utils';

import { ReactComponent as Amulets } from '../../assets/icons/Amulets.svg';
import AIFA_Allstars from '../../assets/icons/ASM AIFA All Stars.webp';
import ASM_AIFA_Genesis from '../../assets/icons/ASM AIFA Genesis.webp';
import ASM_Brains from '../../assets/icons/ASM Brains.webp';
import ASM_Gen_II_Brains from '../../assets/icons/ASM Gen II Brains.webp';
import Asto from '../../assets/icons/Asto.webp';
import ATEM_Car_Club_Membership_Cards from '../../assets/icons/ATEM Car Club Membership Cards.webp';
import ATEM_On_Track from '../../assets/icons/ATEM On Track.webp';
import ATEM_Vehicle from '../../assets/icons/ATEM Vehicle.png';
import Burrows from '../../assets/icons/Burrows.webp';
import Buzzies from '../../assets/icons/Buzzies.webp';
import { ReactComponent as Coinbase } from '../../assets/icons/CoinBase.svg';
import { ReactComponent as CoolCats } from '../../assets/icons/CoolCats.svg';
import { ReactComponent as DrugReceiptsGenesisCollection } from '../../assets/icons/DrugReceiptsGenesisCollection.svg';
import { ReactComponent as DRxGreetingCards } from '../../assets/icons/DRxGreetingCards.svg';
import { ReactComponent as DRxKillTeamHalloween } from '../../assets/icons/DRxKillTeamHalloween.svg';
import { ReactComponent as DRxKillTeamStabbiCollection } from '../../assets/icons/DRxKillTeamStabbiCollection.svg';
import { ReactComponent as DRxTravelCo } from '../../assets/icons/DRxTravelCo.svg';
import EGGs from '../../assets/icons/EGGs.webp';
import { ReactComponent as Ethereum } from '../../assets/icons/Ethereum.svg';
import { ReactComponent as Etherscan } from '../../assets/icons/Etherscan.svg';

import { ReactComponent as Fallback } from '../../assets/icons/Fallback.svg';
import { ReactComponent as Fluf } from '../../assets/icons/Fluf.svg';
import FlufHaus from '../../assets/icons/FlufHaus.webp';
import { ReactComponent as FPassDark } from '../../assets/icons/FPassDark.svg';
import { ReactComponent as FPassLight } from '../../assets/icons/FPassLight.svg';
import { ReactComponent as Futureverse } from '../../assets/icons/Futureverse.svg';
import { ReactComponent as Gift } from '../../assets/icons/Gift.svg';
import { ReactComponent as GnG } from '../../assets/icons/GnG.svg';
import { ReactComponent as Google } from '../../assets/icons/Google.svg';
import { ReactComponent as LooksRare } from '../../assets/icons/Looks Rare.svg';
import { ReactComponent as MetaMask } from '../../assets/icons/MetaMask.svg';
import MNTGE_Pass from '../../assets/icons/MNTGE Pass.webp';
import { ReactComponent as MNTGEBale } from '../../assets/icons/MNTGEBale.svg';
import { ReactComponent as MNTGESWGarmentOrInk } from '../../assets/icons/MNTGESWGarmentOrInk.svg';
import { ReactComponent as MNTGESWTrunks } from '../../assets/icons/MNTGESWTrunks.svg';
import { ReactComponent as Opensea } from '../../assets/icons/Opensea.svg';
import Party_Bears from '../../assets/icons/PartyBears.webp';
import POTA from '../../assets/icons/POTA.png';
import { ReactComponent as Rarible } from '../../assets/icons/Rarible.svg';
import Rayguns from '../../assets/icons/Rayguns.webp';
import { ReactComponent as Root } from '../../assets/icons/Root.svg';
import Scenes_and_Sounds from '../../assets/icons/Scenes and Sounds.webp';
import { ReactComponent as Seeker } from '../../assets/icons/Seeker.svg';
import { ReactComponent as Stake } from '../../assets/icons/Stake.svg';
import { ReactComponent as SYLO } from '../../assets/icons/SYLO.svg';
import TheMARK from '../../assets/icons/theMarkIcon.png';
import Thingies from '../../assets/icons/Thingies.webp';
import { ReactComponent as ThingiesArt } from '../../assets/icons/ThingiesArt.svg';
import The_Next_Legends_Bags from '../../assets/icons/TNL Bags.webp';
import The_Next_Legends_Boxers from '../../assets/icons/TNL Boxers.webp';
import { ReactComponent as Trophy } from '../../assets/icons/Trophy.svg';
import { ReactComponent as USDC } from '../../assets/icons/USDC.svg';
import { ReactComponent as VTX } from '../../assets/icons/VTX.svg';
import { ReactComponent as WalletConnect } from '../../assets/icons/WalletConnect.svg';
import { ReactComponent as XRP } from '../../assets/icons/XRP.svg';
import { transientPropCheck } from '../../styles/theme/utils';

import {
  CollectionName,
  CryptoTokenName,
  NetworkName,
  PlatformName,
} from '../../utils/constant';

export type IconName =
  | 'Metamask'
  | 'WalletConnect'
  | 'Coinbase'
  | 'Google'
  | 'FPassDark'
  | 'FPassLight'
  | 'FV'
  | 'Trophy'
  | 'Gift'
  | 'Stake';

export type IconType =
  | IconName
  | CryptoTokenName
  | CollectionName
  | NetworkName
  | PlatformName
  | 'Fallback';

interface IconFactoryProps {
  name: IconType;
  color?: string;
  width?: string | number;
  className?: string;
}

const IconWrapper = styled(
  'div',
  transientPropCheck
)(
  ({ $width, $color }: { $width: string; $color?: string }) => css`
    width: ${$width};
    min-width: ${$width};
    display: flex;
    align-items: center;

    > svg,
    img {
      width: 100%;
      height: auto;
    }

    ${$color &&
    css`
      > svg {
        color: ${$color};
      }
    `}
  `
);

const Icon = ({ name }: { name: IconFactoryProps['name'] }) => {
  switch (name) {
    case 'Metamask':
      return <MetaMask />;
    case 'WalletConnect':
      return <WalletConnect />;
    case 'Coinbase':
      return <Coinbase />;
    case 'Google':
      return <Google />;
    case 'SYLO':
      return <SYLO />;
    case 'ETH':
      return <Ethereum color="#000" />;
    case 'Ethereum':
      return <Ethereum color="#687DE3" />;
    case 'Fluf World':
      return <Fluf />;
    case 'Seekers':
      return <Seeker />;
    case 'Root':
      return <Root />;
    case 'Rarible':
      return <Rarible />;
    case 'Opensea':
      return <Opensea />;
    case 'LooksRare':
      return <LooksRare />;
    case 'Etherscan':
      return <Etherscan />;
    case 'FPassDark':
      return <FPassDark />;
    case 'FPassLight':
      return <FPassLight />;
    case 'FV':
      return <Futureverse />;
    case 'XRP':
      return <XRP />;
    case 'USDC':
      return <USDC />;
    case 'Trophy':
      return <Trophy />;
    case 'Gift':
      return <Gift />;
    case 'VTX':
      return <VTX />;
    //**The those logos will need to be a PNG because of the nature of it's colour. It has gradients etc**
    //TODO: figure out how to add a common webpack config for Dashboard Next.js & UI-Library Storybook
    case 'ASTO':
      return <img src={String((Asto as any).src || Asto)} alt="ASTO" />;
    case 'AIFA Allstars':
      return (
        <img
          src={String((AIFA_Allstars as any).src || AIFA_Allstars)}
          alt="AIFA Allstars"
        />
      );
    case 'ASM AIFA Genesis':
      return (
        <img
          src={String((ASM_AIFA_Genesis as any).src || ASM_AIFA_Genesis)}
          alt="ASM AIFA Genesis"
        />
      );
    case 'ASM Brains':
      return (
        <img
          src={String((ASM_Brains as any).src || ASM_Brains)}
          alt="ASM Brains"
        />
      );
    case 'ASM Gen II Brains':
      return (
        <img
          src={String((ASM_Gen_II_Brains as any).src || ASM_Gen_II_Brains)}
          alt="ASM Gen II Brains"
        />
      );
    case 'ATEM Car Club Membership Cards':
      return (
        <img
          src={String(
            (ATEM_Car_Club_Membership_Cards as any).src ||
              ATEM_Car_Club_Membership_Cards
          )}
          alt="ATEM Car Club Membership Cards"
        />
      );
    case 'ATEM On Track':
      return (
        <img
          src={String((ATEM_On_Track as any).src || ATEM_On_Track)}
          alt="ATEM On Track"
        />
      );
    case 'Burrows':
      return (
        <img src={String((Burrows as any).src || Burrows)} alt="Burrows" />
      );
    case 'Buzzies':
      return (
        <img src={String((Buzzies as any).src || Buzzies)} alt="Buzzies" />
      );
    case 'EGGs':
      return <img src={String((EGGs as any).src || EGGs)} alt="EGGs" />;
    case 'MNTGE Pass':
      return (
        <img
          src={String((MNTGE_Pass as any).src || MNTGE_Pass)}
          alt="MNTGE Pass"
        />
      );
    case 'Party Bears':
      return (
        <img
          src={String((Party_Bears as any).src || Party_Bears)}
          alt="Party Bears"
        />
      );

    case 'Rayguns':
      return (
        <img src={String((Rayguns as any).src || Rayguns)} alt="Rayguns" />
      );
    case 'Scenes and Sounds':
      return (
        <img
          src={String((Scenes_and_Sounds as any).src || Scenes_and_Sounds)}
          alt="Scenes and Sounds"
        />
      );

    case 'The Next Legends Bags':
      return (
        <img
          src={String(
            (The_Next_Legends_Bags as any).src || The_Next_Legends_Bags
          )}
          alt="The Next Legends Bags"
        />
      );

    case 'The Next Legends Boxers':
      return (
        <img
          src={String(
            (The_Next_Legends_Boxers as any).src || The_Next_Legends_Boxers
          )}
          alt="The Next Legends Boxers"
        />
      );

    case 'Thingies':
      return (
        <img src={String((Thingies as any).src || Thingies)} alt="Thingies" />
      );
    case 'Posters':
      return (
        <img src={String((FlufHaus as any).src || Thingies)} alt="FlufHaus" />
      );
    case 'POTAs':
      return <img src={String((POTA as any).src || Thingies)} alt="POTA" />;
    // TODO: Preferably, we'd cover all the possible argument cases
    case 'DrugReceipts: DRx Greeting Cards':
      return <DRxGreetingCards />;
    case 'DrugReceipts: DRx Kill Team Capsules':
      return <DRxKillTeamHalloween />;
    case 'DrugReceipts: DRx Kill Team Stabbi':
      return <DRxKillTeamStabbiCollection />;
    case 'DrugReceipts: Genesis Collection':
      return <DrugReceiptsGenesisCollection />;
    case 'DrugReceipts: Kill Team Collection':
      return <DRxKillTeamHalloween />;
    case 'MNTGE Bales':
      return <MNTGEBale />;
    case 'MNTGE SW Garments':
      return <MNTGESWGarmentOrInk />;
    case 'MNTGE SW Inks':
      return <MNTGESWGarmentOrInk />;
    case 'MNTGE SW Trunks':
      return <MNTGESWTrunks />;
    case 'Thingies Art':
      return <ThingiesArt />;
    case 'FLUF Word: Art by Thingies':
      return <ThingiesArt />;
    case 'DrugReceipts: DRx Travel Co.':
      return <DRxTravelCo />;
    case 'Goblins':
      return <GnG />;
    case 'Amulets':
      return <Amulets />;
    case 'Cool Cats':
      return <CoolCats />;
    case 'MARK':
      return (
        <img src={String((TheMARK as any).src || TheMARK)} alt="TheMARK" />
      );
    case 'ATEM Vehicles':
      return (
        <img
          src={String((ATEM_Vehicle as any).src || ATEM_Vehicle)}
          alt="ATEM_Vehicle"
        />
      );
    case 'Stake':
      return <Stake />;
    default:
      return <Fallback />;
  }
};

// IconFactory component can be used to centralise the way we import svg icons
//  and make easier to switch between icons just by changing the iconName property.
export const IconFactory: React.FC<IconFactoryProps> = ({
  name,
  color,
  width = '24px',
  ...props
}) => {
  return (
    <IconWrapper
      data-testid={`icon-${name}`}
      // eslint-disable-next-line jsx-a11y/aria-role -- TODO: Make sure this makes sense, maybe the rule is right?
      role={`icon-${name}`}
      $width={typeof width === 'number' ? `${width}px` : width}
      $color={color}
      {...props}
    >
      <Icon name={name} />
    </IconWrapper>
  );
};

export default IconFactory;

export type { IconFactoryProps };
/* eslint-enable @typescript-eslint/no-explicit-any,@typescript-eslint/no-var-requires -- this is the only way to get the icons to work with Next, React etc. */
/* eslint-enable @typescript-eslint/consistent-type-assertions -- avoid "failed to execute createelement ondocument" error */
