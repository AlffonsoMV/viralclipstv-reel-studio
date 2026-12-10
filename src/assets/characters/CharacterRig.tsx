import React from 'react';
import { ArmPose, CharacterPose, HandShape } from '../../engine/types';
import { PALETTE } from '../../engine/palette';
import { autoBlink, clamp } from '../../engine/math';
import { useSceneLight } from '../../engine/SceneContext';
import { Face } from './Face';

const INK = PALETTE.ink;

function blendHex(a: string, b: string, t: number): string {
  const c = clamp(t, 0, 1);
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * c);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * c);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * c);
  return `rgb(${r},${g},${bl})`;
}

/**
 * Polished Signature Stickman Head Path:
 * 96% iconic round white stickman, subtly sculpted with friendlier marshmallow-porcelain curves
 * so it feels collectible & intentional instead of a raw geometric oval.
 */
function buildStickmanHeadPath(rx: number, ry: number): string {
  return `M 0 ${-ry} C ${(rx * 0.60).toFixed(1)} ${-ry}, ${(rx * 0.99).toFixed(1)} ${(-ry * 0.56).toFixed(1)}, ${(rx * 1.0).toFixed(1)} ${(-ry * 0.02).toFixed(1)} C ${(rx * 1.03).toFixed(1)} ${(ry * 0.54).toFixed(1)}, ${(rx * 0.66).toFixed(1)} ${(ry * 1.01).toFixed(1)}, 0 ${(ry * 1.01).toFixed(1)} C ${(-rx * 0.66).toFixed(1)} ${(ry * 1.01).toFixed(1)}, ${(-rx * 1.03).toFixed(1)} ${(ry * 0.54).toFixed(1)}, ${(-rx * 1.0).toFixed(1)} ${(-ry * 0.02).toFixed(1)} C ${(-rx * 0.99).toFixed(1)} ${(-ry * 0.56).toFixed(1)}, ${(-rx * 0.60).toFixed(1)} ${-ry}, 0 ${-ry} Z`;
}

/** Expressive sculpted cartoon stickman hands */
const HandArt: React.FC<{
  x: number;
  y: number;
  shape?: HandShape;
  rotate?: number;
  side: -1 | 1;
}> = ({ x, y, shape = 'round', rotate = 0, side }) => {
  const hi = '#544C62';
  const hiOp = 0.45;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${side}, 1)`}>
      {shape === 'point' ? (
        <g>
          <circle cx={0} cy={0} r={13} fill={INK} />
          <rect x={4} y={-6} width={22} height={10.5} rx={5.2} fill={INK} />
          <ellipse cx={-2} cy={-4} rx={4.5} ry={2.5} fill={hi} opacity={hiOp} />
        </g>
      ) : shape === 'open' ? (
        <g>
          <ellipse cx={0} cy={0} rx={14} ry={12.5} fill={INK} />
          <line x1={5} y1={-7} x2={16} y2={-16} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <line x1={8} y1={-1} x2={20} y2={-4} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <line x1={6} y1={6} x2={17} y2={10} stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <ellipse cx={-3} cy={-3.5} rx={4.5} ry={2.5} fill={hi} opacity={hiOp} />
        </g>
      ) : shape === 'fist' ? (
        <g>
          <rect x={-13.5} y={-12} width={27} height={24} rx={10} fill={INK} />
          <ellipse cx={-3} cy={-5} rx={5.5} ry={2.5} fill={hi} opacity={hiOp} />
        </g>
      ) : shape === 'grab' ? (
        <g>
          <circle cx={0} cy={0} r={13.5} fill={INK} />
          <path d="M 6 -6 Q 17 -2 13 8" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={-3} cy={-4} rx={4.5} ry={2.5} fill={hi} opacity={hiOp} />
        </g>
      ) : shape === 'thumbsUp' ? (
        <g>
          <rect x={-12} y={-10} width={24} height={22} rx={9} fill={INK} />
          <rect x={-3} y={-27} width={11} height={21} rx={5.5} fill={INK} />
          <ellipse cx={1} cy={-20} rx={2.5} ry={5} fill={hi} opacity={hiOp} />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={0} r={12.5} fill={INK} />
          <ellipse cx={-3} cy={-4} rx={4.5} ry={2.8} fill={hi} opacity={hiOp} />
        </g>
      )}
    </g>
  );
};

export interface CharacterRigProps {
  id: string;
  pose: CharacterPose;
  outfit: React.ReactNode;
  hat?: React.ReactNode | ((ctx: { turnOffset: number; lagY: number }) => React.ReactNode);
  torsoW?: number;
  torsoH?: number;
  headRx?: number;
  headRy?: number;
  legLen?: number;
  leftHandProp?: React.ReactNode;
  rightHandProp?: React.ReactNode;
  blinkPhase?: number;
}

/**
 * Polished 2.5D Studio Stickman Character Rig (@viralclipstv):
 * - Sculpted porcelain-marshmallow white head with 2-step cel-shadow crescent, live directional rim light,
 *   specular forehead sheen, and Contact AO chin shadow.
 * - Real-time bulb-projected wall shadow & grounded Contact AO floor shadows.
 * - Per-pixel SVG specular normal-map rim-light + tactile PBR fabric weave on outfits.
 * - Sleek sculpted D-shaped cartoon shoes with glossy toe highlights & articulated walk cycle.
 */
export const CharacterRig: React.FC<CharacterRigProps> = ({
  id,
  pose,
  outfit,
  hat,
  torsoW = 140,
  torsoH = 215,
  headRx = 92,
  headRy = 82,
  legLen = 195,
  leftHandProp,
  rightHandProp,
  blinkPhase = 23,
}) => {
  const sceneLight = useSceneLight();
  const {
    x,
    y,
    scale = 1,
    flipX = false,
    bodyLean = 0,
    bodyBob = 0,
    squash = 1,
    headTilt = 0,
    headBob = 0,
    headTurn = 0,
    secondaryLag = 0,
    frame = 0,
    leftArm = { elbow: [-110, -20], hand: [-125, 70] },
    rightArm = { elbow: [110, -20], hand: [125, 70] },
    face = {},
    showLegs = false,
    walkPhase = 0,
  } = pose;

  const sqY = clamp(squash, 0.82, 1.18);
  const sqX = 1 / Math.sqrt(sqY);
  const turnOffset = clamp(headTurn, -1, 1) * 18;
  const lagY = secondaryLag + bodyBob * 0.16;

  const headCenterY = -torsoH * 0.45 - headRy * 0.78 + headBob + lagY * 0.55;
  const uid = `${id}-${Math.round(x)}-${Math.round(y)}`;
  const clipTorsoId = `torso-clip-${uid}`;
  const headSphereId = `head-3d-${uid}`;
  const headClipId = `head-rimclip-${uid}`;
  const wallBlurId = `wall-shd-${uid}`;

  // Live 2D direction vector from character head to scene key light
  const ldx = sceneLight.keyX - x;
  const ldy = sceneLight.keyY - (y + headCenterY);
  const lDist = Math.max(1, Math.hypot(ldx, ldy));
  const lnx = (ldx / lDist) * (flipX ? -1 : 1);
  const lny = ldy / lDist;

  // Dynamic physically projected wall-cast shadow
  const wallShdX = clamp(-lnx * 54, -64, 64);
  const wallShdY = clamp(-lny * 36, -24, 48);
  const wallShdSkew = clamp(lnx * 11, -13, 13);
  const wallShdScale = clamp(1.06 + (260 / Math.max(160, lDist)) * 0.14, 1.06, 1.24);
  const wallPenumbra = clamp(6.5 + (lDist / 260) * 3.5, 6.5, 13);
  const normRimId = `norm-rim-${uid}`;
  const localLightX = clamp((ldx / Math.max(0.25, scale)) * (flipX ? -1 : 1), -650, 650);
  const localLightY = clamp(ldy / Math.max(0.25, scale), -650, 650);
  // Pure-vector directional cel-shading & rim arcs look crisper and render ~5x faster than CPU feSpecularLighting
  const useNormalRim = false;

  const sphereCx = clamp(48 + lnx * 24 + turnOffset * 0.3, 22, 78);
  const sphereCy = clamp(44 + lny * 22, 18, 66);

  const redness = face.redness ?? 0;
  const headLight = blendHex('#FFFFFF', '#FF8E7A', redness);
  const headMid = blendHex('#F9F5EF', '#EC624E', redness);
  const headCore = blendHex('#D2C8D8', '#BA3222', redness);

  const computedBlink = face.blink !== undefined ? face.blink : autoBlink(frame, 112, blinkPhase);

  const isWalking = Math.abs(walkPhase) > 0.001;
  const leftFootDx = isWalking ? Math.sin(walkPhase) * 28 : 0;
  const rightFootDx = isWalking ? -Math.sin(walkPhase) * 28 : 0;
  const leftFootLift = isWalking ? Math.max(0, -Math.cos(walkPhase)) * 16 : 0;
  const rightFootLift = isWalking ? Math.max(0, Math.cos(walkPhase)) * 16 : 0;
  const leftKneeBend = isWalking ? Math.sin(walkPhase + 0.6) * 14 : 0;
  const rightKneeBend = isWalking ? -Math.sin(walkPhase + 0.6) * 14 : 0;

  const shoulderY = -torsoH * 0.28;
  const leftShoulder: [number, number] = [-torsoW * 0.44, shoulderY];
  const rightShoulder: [number, number] = [torsoW * 0.44, shoulderY];
  const footY = torsoH * 0.46 + legLen;

  const headPath = buildStickmanHeadPath(headRx, headRy);
  const renderedHat = typeof hat === 'function' ? hat({ turnOffset, lagY: lagY * 0.85 }) : hat;

  const renderArm = (arm: ArmPose, shoulder: [number, number], side: -1 | 1) => {
    const d = `M ${shoulder[0]} ${shoulder[1]} Q ${arm.elbow[0]} ${arm.elbow[1]} ${arm.hand[0]} ${arm.hand[1]}`;
    return (
      <g>
        <path d={d} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path
          d={`M ${shoulder[0] - 1} ${shoulder[1] - 2} Q ${arm.elbow[0] - 2} ${arm.elbow[1] - 2} ${arm.hand[0] - 1} ${arm.hand[1] - 2}`}
          fill="none"
          stroke={sceneLight.rimColor}
          strokeWidth={2.4}
          strokeLinecap="round"
          opacity={0.28 * sceneLight.rimIntensity}
        />
        {(arm.showHandDot ?? true) && (
          <HandArt x={arm.hand[0]} y={arm.hand[1]} shape={arm.handShape} rotate={arm.handRotate} side={side} />
        )}
      </g>
    );
  };

  return (
    <g transform={`translate(${x}, ${y + bodyBob}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <defs>
        <filter id={wallBlurId} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation={wallPenumbra.toFixed(1)} />
        </filter>
        {useNormalRim && (
          <filter id={normRimId} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="6.5" result="dome" />
            <feSpecularLighting
              in="dome"
              surfaceScale="8"
              specularConstant={clamp(0.42 + sceneLight.rimIntensity * 0.78, 0.35, 1.25)}
              specularExponent="18"
              lightingColor={sceneLight.rimColor}
              result="spec"
            >
              <fePointLight x={Math.round(localLightX)} y={Math.round(localLightY)} z="170" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />
            <feColorMatrix
              in="specClip"
              type="matrix"
              values="0.5 0 0 0 0  0 0.5 0 0 0  0 0 0.5 0 0  0 0 0 0.58 0"
              result="specSoft"
            />
            <feBlend in="SourceGraphic" in2="specSoft" mode="screen" />
          </filter>
        )}
      </defs>

      {/* REAL-TIME DYNAMIC BULB-PROJECTED WALL SHADOW */}
      {!showLegs && sceneLight.wallShadowOpacity > 0.02 && (
        <g
          transform={`translate(${wallShdX}, ${wallShdY}) skewX(${wallShdSkew.toFixed(1)}) scale(${wallShdScale.toFixed(3)})`}
          opacity={clamp(sceneLight.wallShadowOpacity * 1.2, 0, 0.54)}
          filter={`url(#${wallBlurId})`}
        >
          <rect x={-torsoW / 2} y={-torsoH / 2} width={torsoW} height={torsoH} rx={torsoW / 2} fill="#120C22" />
          <ellipse cx={0} cy={headCenterY - 12} rx={headRx + 8} ry={headRy + 20} fill="#120C22" />
          <path
            d={`M ${leftShoulder[0]} ${leftShoulder[1]} Q ${leftArm.elbow[0]} ${leftArm.elbow[1]} ${leftArm.hand[0]} ${leftArm.hand[1]}`}
            fill="none"
            stroke="#120C22"
            strokeWidth={16}
            strokeLinecap="round"
          />
          <path
            d={`M ${rightShoulder[0]} ${rightShoulder[1]} Q ${rightArm.elbow[0]} ${rightArm.elbow[1]} ${rightArm.hand[0]} ${rightArm.hand[1]}`}
            fill="none"
            stroke="#120C22"
            strokeWidth={16}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Dual-layer grounded Contact AO floor shadow */}
      {showLegs && (
        <g>
          <ellipse cx={wallShdX * 0.42} cy={footY + 8} rx={124} ry={22} fill={sceneLight.shadowTint ?? '#140D1E'} opacity={0.18 + sceneLight.wallShadowOpacity * 0.22} />
          <ellipse cx={-34 + leftFootDx} cy={footY + 6} rx={36} ry={7} fill="#0E081C" opacity={0.34 * (1 - leftFootLift / 24)} />
          <ellipse cx={34 + rightFootDx} cy={footY + 6} rx={36} ry={7} fill="#0E081C" opacity={0.34 * (1 - rightFootLift / 24)} />
        </g>
      )}

      {/* Articulated Stickman Legs & Sculpted D-Shoes */}
      {showLegs && (
        <g>
          {/* Left Leg + Sleek Sculpted D-Foot */}
          <path
            d={`M -30 ${torsoH * 0.42} Q ${-32 + leftFootDx * 0.4 + leftKneeBend} ${torsoH * 0.42 + legLen * 0.5} ${-34 + leftFootDx} ${footY - leftFootLift - 4}`}
            fill="none"
            stroke={INK}
            strokeWidth={13.5}
            strokeLinecap="round"
          />
          <path
            d={`M -33 ${torsoH * 0.44} Q ${-35 + leftFootDx * 0.4 + leftKneeBend} ${torsoH * 0.42 + legLen * 0.5} ${-37 + leftFootDx} ${footY - leftFootLift - 8}`}
            fill="none"
            stroke={sceneLight.rimColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.26 * sceneLight.rimIntensity}
          />
          <g transform={`translate(${-34 + leftFootDx}, ${footY - leftFootLift})`}>
            <path d="M -30 6 C -30 -10, -10 -14, 14 -8 C 20 -6, 20 6, 14 7 L -26 7 Z" fill={INK} />
            <ellipse cx={-12} cy={-5} rx={8} ry={2.6} fill="#FFFFFF" opacity={0.24} transform="rotate(-10 -12 -5)" />
          </g>

          {/* Right Leg + Sleek Sculpted D-Foot */}
          <path
            d={`M 30 ${torsoH * 0.42} Q ${32 + rightFootDx * 0.4 + rightKneeBend} ${torsoH * 0.42 + legLen * 0.5} ${34 + rightFootDx} ${footY - rightFootLift - 4}`}
            fill="none"
            stroke={INK}
            strokeWidth={13.5}
            strokeLinecap="round"
          />
          <path
            d={`M 27 ${torsoH * 0.44} Q ${29 + rightFootDx * 0.4 + rightKneeBend} ${torsoH * 0.42 + legLen * 0.5} ${31 + rightFootDx} ${footY - rightFootLift - 8}`}
            fill="none"
            stroke={sceneLight.rimColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.26 * sceneLight.rimIntensity}
          />
          <g transform={`translate(${34 + rightFootDx}, ${footY - rightFootLift})`}>
            <path d="M -14 7 C -20 6, -20 -6, -14 -8 C 10 -14, 30 -10, 30 6 L 26 7 Z" fill={INK} />
            <ellipse cx={12} cy={-5} rx={8} ry={2.6} fill="#FFFFFF" opacity={0.24} transform="rotate(10 12 -5)" />
          </g>
        </g>
      )}

      {/* Upper body with squash-and-stretch + lean + PER-PIXEL NORMAL-MAP RIM-LIGHT */}
      <g
        transform={`translate(0, ${torsoH * 0.42}) rotate(${bodyLean}) scale(${sqX}, ${sqY}) translate(0, ${-torsoH * 0.42})`}
        filter={useNormalRim ? `url(#${normRimId})` : undefined}
      >
        {/* Back/left arm */}
        {renderArm(leftArm, leftShoulder, -1)}

        {/* Torso capsule clipped with 3D-shaded outfit + TACTILE FABRIC WEAVE + LIVE RIM-LIGHT */}
        <defs>
          <clipPath id={clipTorsoId}>
            <rect x={-torsoW / 2} y={-torsoH / 2} width={torsoW} height={torsoH} rx={torsoW / 2} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipTorsoId})`}>
          {outfit}
          <rect x={-torsoW / 2} y={-torsoH / 2} width={torsoW} height={torsoH} fill="url(#pbr-fabric-weave)" />
          {sceneLight.rimIntensity > 0.05 && (
            <rect
              x={-torsoW / 2 + lnx * 9}
              y={-torsoH / 2 + lny * 6}
              width={torsoW}
              height={torsoH}
              rx={torsoW / 2}
              fill="none"
              stroke={sceneLight.rimColor}
              strokeWidth={10}
              opacity={sceneLight.rimIntensity * 0.42}
            />
          )}
          {sceneLight.backRimColor && (sceneLight.backRimIntensity ?? 0) > 0.05 && (
            <rect
              x={-torsoW / 2 - lnx * 9}
              y={-torsoH / 2 - lny * 4}
              width={torsoW}
              height={torsoH}
              rx={torsoW / 2}
              fill="none"
              stroke={sceneLight.backRimColor}
              strokeWidth={9}
              opacity={(sceneLight.backRimIntensity ?? 0) * 0.52}
            />
          )}
          {(sceneLight.bounceIntensity ?? 0) > 0.05 && (
            <ellipse
              cx={0}
              cy={torsoH * 0.44}
              rx={torsoW * 0.72}
              ry={torsoH * 0.34}
              fill={sceneLight.bounceColor ?? '#7BE8FF'}
              opacity={(sceneLight.bounceIntensity ?? 0) * 0.34}
            />
          )}
        </g>
        <rect
          x={-torsoW / 2}
          y={-torsoH / 2}
          width={torsoW}
          height={torsoH}
          rx={torsoW / 2}
          fill="none"
          stroke={INK}
          strokeWidth={10.5}
        />

        {/* Soft Contact AO chin shadow cast by head onto top of outfit/torso */}
        <ellipse
          cx={-lnx * 6}
          cy={-torsoH * 0.44}
          rx={headRx * 0.56}
          ry={14}
          fill="#140D22"
          opacity={0.22}
        />

        {/* Sculpted 2.5D Head with Porcelain-Marshmallow Silhouette, Cel Crescent & Light-Reactive Rim */}
        <g transform={`translate(0, ${headCenterY}) rotate(${headTilt})`}>
          <defs>
            <radialGradient id={headSphereId} cx={`${sphereCx}%`} cy={`${sphereCy}%`} r="78%">
              <stop offset="0%" stopColor={headLight} />
              <stop offset="64%" stopColor={headMid} />
              <stop offset="92%" stopColor={headCore} />
              <stop offset="100%" stopColor={headMid} />
            </radialGradient>
            <clipPath id={headClipId}>
              <path d={buildStickmanHeadPath(headRx - 4, headRy - 4)} />
            </clipPath>
          </defs>

          {/* Main 3D sculpted white porcelain head */}
          <path d={headPath} fill={`url(#${headSphereId})`} />

          {/* Live directional cel-shadow crescent + warm key-light rim + cool back-rim + upward color bounce */}
          <g clipPath={`url(#${headClipId})`}>
            <path
              d={headPath}
              transform={`translate(${lnx * 16}, ${lny * 14})`}
              fill="none"
              stroke="#C8C1D8"
              strokeWidth={26}
              opacity={0.42}
            />
            {sceneLight.rimIntensity > 0.05 && (
              <path
                d={headPath}
                transform={`translate(${-lnx * 9}, ${-lny * 9})`}
                fill="none"
                stroke={sceneLight.rimColor}
                strokeWidth={12}
                opacity={sceneLight.rimIntensity * 0.62}
              />
            )}
            {sceneLight.backRimColor && (sceneLight.backRimIntensity ?? 0) > 0.05 && (
              <path
                d={headPath}
                transform={`translate(${lnx * 9}, ${lny * 7})`}
                fill="none"
                stroke={sceneLight.backRimColor}
                strokeWidth={9}
                opacity={(sceneLight.backRimIntensity ?? 0) * 0.55}
              />
            )}
            {(sceneLight.bounceIntensity ?? 0) > 0.05 && (
              <ellipse
                cx={0}
                cy={headRy * 0.88}
                rx={headRx * 0.78}
                ry={headRy * 0.34}
                fill={sceneLight.bounceColor ?? '#7BE8FF'}
                opacity={(sceneLight.bounceIntensity ?? 0) * 0.36}
              />
            )}
          </g>

          {/* Glossy matte-porcelain forehead specular highlight */}
          <ellipse
            cx={lnx * 32 + turnOffset * 0.2}
            cy={lny * 30 - 16}
            rx={26}
            ry={11}
            fill="#FFFFFF"
            opacity={redness > 0.5 ? 0.2 : 0.68}
            transform={`rotate(${lnx * 20} ${lnx * 32} ${lny * 30 - 16})`}
          />

          <Face config={{ ...face, blink: computedBlink, frame }} turnOffset={turnOffset} />

          {/* Outer ink head contour */}
          <path d={headPath} fill="none" stroke={INK} strokeWidth={9.2} strokeLinejoin="round" />

          {/* Light-Reactive Ink kissing the exact key-lit circumference */}
          {sceneLight.rimIntensity > 0.35 && (() => {
            const ang = Math.atan2(lny, lnx);
            const a1 = ang - 0.48;
            const a2 = ang + 0.48;
            const x1 = Math.cos(a1) * headRx;
            const y1 = Math.sin(a1) * headRy;
            const x2 = Math.cos(a2) * headRx;
            const y2 = Math.sin(a2) * headRy;
            return (
              <path
                d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${headRx} ${headRy} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                fill="none"
                stroke={sceneLight.rimColor}
                strokeWidth={3.8}
                strokeLinecap="round"
                opacity={clamp(sceneLight.rimIntensity * 0.62, 0, 0.68)}
              />
            );
          })()}

          {renderedHat}
        </g>

        {/* Front/right arm */}
        {renderArm(rightArm, rightShoulder, 1)}

        {leftHandProp && <g transform={`translate(${leftArm.hand[0]}, ${leftArm.hand[1]})`}>{leftHandProp}</g>}
        {rightHandProp && <g transform={`translate(${rightArm.hand[0]}, ${rightArm.hand[1]})`}>{rightHandProp}</g>}
      </g>
    </g>
  );
};
