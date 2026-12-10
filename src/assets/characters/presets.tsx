import React from 'react';
import { CharacterPose } from '../../engine/types';
import { CharacterRig } from './CharacterRig';
import { OrangeCap, TopHat, BeretWithTufts, BowlHair, NeighborHair, BeanieHat, EinsteinHair, ChauffeurCap } from './Hats';
import {
  OscarOutfit,
  TopHatOutfit,
  PacoOutfit,
  CustomerOutfit,
  NeighborOutfit,
  HoodieOutfit,
  ProfessorOutfit,
  ChauffeurOutfit,
} from './Outfits';

export interface PresetProps {
  pose: CharacterPose;
  leftHandProp?: React.ReactNode;
  rightHandProp?: React.ReactNode;
}

/** Óscar — charismatic greengrocer with orange cap, pencil behind ear & flannel shirt */
export const Oscar: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="oscar"
    pose={{ showLegs: false, ...pose }}
    outfit={<OscarOutfit />}
    hat={({ turnOffset, lagY }) => (
      <OrangeCap hasPencil={pose.hasPencil ?? true} turnOffset={turnOffset} lagY={lagY} />
    )}
    torsoW={142}
    torsoH={215}
    headRx={94}
    headRy={84}
    blinkPhase={17}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** El Hombre de la Chistera — wealthy enigmatic stranger in top hat & tuxedo */
export const TopHatMan: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="tophat"
    pose={{ showLegs: true, ...pose }}
    outfit={<TopHatOutfit />}
    hat={({ turnOffset, lagY }) => <TopHat turnOffset={turnOffset} lagY={lagY} />}
    torsoW={152}
    torsoH={218}
    headRx={100}
    headRy={90}
    legLen={205}
    blinkPhase={63}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** Paco — rival vegetable vendor in wool beret & round glasses */
export const Paco: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="paco"
    pose={{
      showLegs: false,
      ...pose,
      face: {
        glasses: true,
        brows: pose.face?.brows ?? 'pacoWhite',
        ...pose.face,
      },
    }}
    outfit={<PacoOutfit />}
    hat={({ turnOffset, lagY }) => <BeretWithTufts turnOffset={turnOffset} lagY={lagY} />}
    torsoW={146}
    torsoH={212}
    headRx={94}
    headRy={84}
    legLen={185}
    blinkPhase={41}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** Market Customer — striped shirt & bowl haircut */
export const Customer: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="customer"
    pose={{ showLegs: true, ...pose }}
    outfit={<CustomerOutfit />}
    hat={({ turnOffset, lagY }) => <BowlHair turnOffset={turnOffset} lagY={lagY} />}
    torsoW={132}
    torsoH={195}
    headRx={86}
    headRy={78}
    legLen={195}
    blinkPhase={89}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** Fishmonger Neighbor — blue sweater & handlebar mustache */
export const Neighbor: React.FC<PresetProps> = ({ pose }) => (
  <CharacterRig
    id="neighbor"
    pose={{
      showLegs: true,
      ...pose,
      face: { mustache: true, eyes: 'happyArc', mouth: 'none', ...pose.face },
    }}
    outfit={<NeighborOutfit />}
    hat={<NeighborHair />}
    torsoW={128}
    torsoH={185}
    headRx={82}
    headRy={76}
    legLen={155}
    blinkPhase={33}
  />
);

/** Mateo — friendly dog owner in teal hoodie & beanie */
export const Mateo: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="mateo"
    pose={{ showLegs: true, ...pose }}
    outfit={<HoodieOutfit />}
    hat={({ turnOffset, lagY }) => <BeanieHat turnOffset={turnOffset} lagY={lagY} />}
    torsoW={144}
    torsoH={212}
    headRx={94}
    headRy={84}
    legLen={195}
    blinkPhase={25}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** Albert Einstein — iconic wild white hair, tweed jacket & mustache (supports outfit swap!) */
export const Einstein: React.FC<PresetProps & { disguisedAsChauffeur?: boolean }> = ({
  pose,
  disguisedAsChauffeur = false,
  leftHandProp,
  rightHandProp,
}) => (
  <CharacterRig
    id="einstein"
    pose={{
      showLegs: true,
      ...pose,
      face: { mustache: true, ...pose.face },
    }}
    outfit={disguisedAsChauffeur ? <ChauffeurOutfit /> : <ProfessorOutfit />}
    hat={({ turnOffset, lagY }) =>
      disguisedAsChauffeur ? (
        <ChauffeurCap turnOffset={turnOffset} lagY={lagY} />
      ) : (
        <EinsteinHair turnOffset={turnOffset} lagY={lagY} />
      )
    }
    torsoW={144}
    torsoH={210}
    headRx={96}
    headRy={86}
    legLen={195}
    blinkPhase={19}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** Einstein's witty Chauffeur — navy uniform & gold-band cap (supports professor disguise!) */
export const Chauffeur: React.FC<PresetProps & { disguisedAsEinstein?: boolean }> = ({
  pose,
  disguisedAsEinstein = false,
  leftHandProp,
  rightHandProp,
}) => (
  <CharacterRig
    id="chauffeur"
    pose={{
      showLegs: true,
      ...pose,
      face: disguisedAsEinstein ? { mustache: true, ...pose.face } : pose.face,
    }}
    outfit={disguisedAsEinstein ? <ProfessorOutfit /> : <ChauffeurOutfit />}
    hat={({ turnOffset, lagY }) =>
      disguisedAsEinstein ? (
        <EinsteinHair turnOffset={turnOffset} lagY={lagY} />
      ) : (
        <ChauffeurCap turnOffset={turnOffset} lagY={lagY} />
      )
    }
    torsoW={144}
    torsoH={212}
    headRx={94}
    headRy={84}
    legLen={195}
    blinkPhase={51}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

/** University Professor — glasses, dark slate tweed jacket & beret */
export const UniversityProfessor: React.FC<PresetProps> = ({ pose, leftHandProp, rightHandProp }) => (
  <CharacterRig
    id="uni-prof"
    pose={{
      showLegs: true,
      ...pose,
      face: { glasses: true, brows: pose.face?.brows ?? 'pacoWhite', ...pose.face },
    }}
    outfit={<ProfessorOutfit jacketColor="#424B64" />}
    hat={({ turnOffset, lagY }) => <BowlHair turnOffset={turnOffset} lagY={lagY} />}
    torsoW={140}
    torsoH={205}
    headRx={90}
    headRy={82}
    legLen={190}
    blinkPhase={77}
    leftHandProp={leftHandProp}
    rightHandProp={rightHandProp}
  />
);

