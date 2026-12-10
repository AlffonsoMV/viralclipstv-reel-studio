import React from 'react';
import { VIEW_H, VIEW_W } from '../../engine';
import { HatId, OutfitId, Stickman } from '../../assets';

const SHOWCASE_ROSTER: { label: string; outfit: OutfitId; hat: HatId; jerseyNumber?: string }[] = [
  { label: 'Doctor', outfit: 'doctorCoat', hat: 'none' },
  { label: 'Chef', outfit: 'chefUniform', hat: 'chefToque' },
  { label: 'Policía', outfit: 'policeUniform', hat: 'policeCap' },
  { label: 'Bombero', outfit: 'firefighter', hat: 'none' },
  { label: 'Astronauta', outfit: 'astronaut', hat: 'astronautVisor' },
  { label: 'CEO / Traje', outfit: 'businessSuit', hat: 'bowlHair' },
  { label: 'Detective', outfit: 'detectiveTrench', hat: 'detectiveFedora' },
  { label: 'Rockstar', outfit: 'leatherJacket', hat: 'baseballCap' },
  { label: 'Deportista', outfit: 'sportJersey', hat: 'headband', jerseyNumber: '10' },
  { label: 'Rey / Reina', outfit: 'royalRobe', hat: 'crown' },
  { label: 'Pirata', outfit: 'pirateCoat', hat: 'beret' },
  { label: 'Ninja', outfit: 'ninjaGi', hat: 'headband' },
  { label: 'Caballero', outfit: 'knightArmor', hat: 'none' },
  { label: 'Einstein', outfit: 'professorTweed', hat: 'einsteinHair' },
  { label: 'Chofer', outfit: 'chauffeurUniform', hat: 'chauffeurCap' },
  { label: 'Graduado', outfit: 'hoodie', hat: 'gradCap' },
];

/**
 * Visual Wardrobe Catalog Poster (4x4 grid of Polished Stickman outfits & hats).
 * Useful for picking outfits quickly when designing new @viralclipstv videos!
 */
export const WardrobeShowcase: React.FC = () => {
  return (
    <div style={{ width: VIEW_W, height: VIEW_H, background: '#1B1626', position: 'relative' }}>
      <svg width={VIEW_W} height={VIEW_H} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
        <defs>
          <linearGradient id="wb-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2A223B" />
            <stop offset="100%" stopColor="#161222" />
          </linearGradient>
        </defs>
        <rect width={VIEW_W} height={VIEW_H} fill="url(#wb-bg)" />

        {/* Header */}
        <text
          x={VIEW_W / 2}
          y={66}
          textAnchor="middle"
          fill="#FFF8EC"
          fontFamily="system-ui, sans-serif"
          fontWeight="900"
          fontSize={36}
        >
          @viralclipstv — Stickman Wardrobe
        </text>
        <text
          x={VIEW_W / 2}
          y={102}
          textAnchor="middle"
          fill="#F6C84C"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          fontSize={20}
        >
          22 Outfits + 17 Hats · Mix & Match en 1 línea (&lt;Stickman /&gt;)
        </text>

        {/* 4x4 Character Grid */}
        {SHOWCASE_ROSTER.map((item, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const cx = 100 + col * 173;
          const cy = 248 + row * 278;
          return (
            <g key={item.label}>
              <rect
                x={cx - 76}
                y={cy - 118}
                width={152}
                height={244}
                rx={18}
                fill="#FFFFFF"
                fillOpacity={0.06}
                stroke="#FFFFFF"
                strokeOpacity={0.14}
                strokeWidth={2}
              />
              <Stickman
                id={`wb-${idx}`}
                outfit={item.outfit}
                hat={item.hat}
                jerseyNumber={item.jerseyNumber}
                pose={{
                  x: cx,
                  y: cy + 8,
                  scale: 0.36,
                  showLegs: true,
                  face: { eyes: 'normal', mouth: 'smile' },
                }}
              />
              <text
                x={cx}
                y={cy + 112}
                textAnchor="middle"
                fill="#F4EEF8"
                fontFamily="system-ui, sans-serif"
                fontWeight="800"
                fontSize={18}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
