import React from 'react';
import { PALETTE } from '../../engine/palette';

const INK = PALETTE.ink;

/**
 * Ultra-detailed 2.5D Supermarket Aisle overflowing with chocolate pudding pyramids
 * + glowing promotional offer tag & live animated counter HUD!
 */
export const SupermarketAisleBackdrop: React.FC<{
  frame: number;
  puddingCount: number;
  milesCount: number;
  showCounter?: boolean;
}> = ({ frame, puddingCount, milesCount, showCounter = true }) => {
  return (
    <g>
      <defs>
        <linearGradient id="sup-wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF6E4" />
          <stop offset="100%" stopColor="#EEDBC2" />
        </linearGradient>
        <linearGradient id="sup-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E6D8C8" />
          <stop offset="100%" stopColor="#BCA896" />
        </linearGradient>
        <linearGradient id="pudding-cup" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7C462A" />
          <stop offset="50%" stopColor="#582E18" />
          <stop offset="100%" stopColor="#3B1D0E" />
        </linearGradient>
      </defs>

      {/* Bright supermarket wall */}
      <rect x={-120} y={-100} width={960} height={1040} fill="url(#sup-wall)" />

      {/* Overhead fluorescent light fixtures */}
      {[120, 360, 600].map((lx) => (
        <g key={lx} transform={`translate(${lx}, 92)`}>
          <rect x={-72} y={-12} width={144} height={24} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <polygon points="-72,12 72,12 130,360 -130,360" fill="#FFFDF0" opacity={0.14} />
        </g>
      ))}

      {/* Aisle Header Banner */}
      <g transform="translate(360, 198)">
        <rect x={-230} y={-38} width={460} height={76} rx={16} fill="#D82C34" stroke={INK} strokeWidth={7} />
        <text x={0} y={-2} textAnchor="middle" fill="#FFE666" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={26}>
          ¡OFERTA 1999! PUDÍN 25¢
        </text>
        <text x={0} y={26} textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, sans-serif" fontWeight="800" fontSize={20}>
          10 CÓDIGOS = 1,000 MILLAS DE AVIÓN ✈
        </text>
      </g>

      {/* Left & Right Supermarket Shelving Units */}
      {[-35, 515].map((sx, idx) => (
        <g key={idx} transform={`translate(${sx}, 305)`}>
          <rect x={0} y={0} width={240} height={585} rx={10} fill="#D4C2AE" stroke={INK} strokeWidth={7} />
          {[110, 230, 350, 470].map((sy) => (
            <g key={sy}>
              <rect x={8} y={sy} width={224} height={14} fill="#8C7460" stroke={INK} strokeWidth={4} />
              {/* Rows of colorful pudding 4-packs */}
              {[22, 68, 114, 160].map((px) => (
                <g key={px} transform={`translate(${px}, ${sy - 48})`}>
                  <rect x={0} y={0} width={38} height={48} rx={6} fill="url(#pudding-cup)" stroke={INK} strokeWidth={3.5} />
                  <rect x={-3} y={0} width={44} height={11} rx={3} fill="#E63638" stroke={INK} strokeWidth={2.5} />
                  <circle cx={19} cy={28} r={8} fill="#FFE294" opacity={0.85} />
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}

      {/* Checkered Perspective Tile Floor */}
      <rect x={-120} y={890} width={960} height={450} fill="url(#sup-floor)" stroke={INK} strokeWidth={7} />
      {[-40, 120, 280, 440, 600, 760].map((fx) => (
        <line key={fx} x1={fx} y1={890} x2={fx + (fx - 360) * 0.5} y2={1340} stroke="#8C7A6B" strokeWidth={3} opacity={0.35} />
      ))}

      {/* Giant Center Pyramid of Chocolate Pudding Cups! */}
      <g transform="translate(360, 865)">
        {[
          { rowY: -36, count: 6 },
          { rowY: -86, count: 5 },
          { rowY: -136, count: 4 },
          { rowY: -186, count: 3 },
          { rowY: -236, count: 2 },
          { rowY: -286, count: 1 },
        ].map((row, ri) => (
          <g key={ri}>
            {Array.from({ length: row.count }).map((_, ci) => {
              const cx = (ci - (row.count - 1) / 2) * 44;
              const wobble = Math.sin(frame * 0.08 + ri + ci) * 0.8;
              return (
                <g key={ci} transform={`translate(${cx}, ${row.rowY + wobble})`}>
                  <path d="M -18 -20 L 18 -20 L 14 26 L -14 26 Z" fill="url(#pudding-cup)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <rect x={-21} y={-24} width={42} height={10} rx={3} fill="#E83A3A" stroke={INK} strokeWidth={3} />
                  <text x={0} y={10} textAnchor="middle" fill="#FFE698" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={11}>
                    25¢
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </g>

      {/* Live Animated Viral Counter HUD */}
      {showCounter && (
        <g transform="translate(360, 326)">
          <rect x={-196} y={-44} width={392} height={88} rx={18} fill="#181326" fillOpacity={0.92} stroke="#F8C846" strokeWidth={5} />
          <text x={-172} y={-6} fill="#F8C846" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={23}>
            🍮 {puddingCount.toLocaleString('es-ES')} PUDINES
          </text>
          <text x={-172} y={28} fill="#66F2C2" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={23}>
            ✈ {milesCount.toLocaleString('es-ES')} MILLAS
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Gorgeous Golden-Hour VIP Airport Lounge with Panoramic Window & Jetliner Taking Off!
 */
export const AirportLoungeBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const planeProgress = (frame % 180) / 180;
  const planeX = -120 + planeProgress * 980;
  const planeY = 470 - planeProgress * 195;

  return (
    <g>
      <defs>
        <linearGradient id="air-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2A2B5E" />
          <stop offset="48%" stopColor="#D66A54" />
          <stop offset="100%" stopColor="#FFD278" />
        </linearGradient>
        <linearGradient id="air-floor" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3B3A4E" />
          <stop offset="100%" stopColor="#1B1928" />
        </linearGradient>
      </defs>

      {/* Panoramic Golden-Hour Sky outside window */}
      <rect x={-120} y={-100} width={960} height={860} fill="url(#air-sky)" />

      {/* Warm Setting Sun */}
      <circle cx={530} cy={470} r={108} fill="#FFF2B8" opacity={0.85} />
      <circle cx={530} cy={470} r={170} fill="#FFB85C" opacity={0.32} />

      {/* Soft Sunset Clouds */}
      {[120, 420, 640].map((cx, i) => (
        <ellipse
          key={i}
          cx={cx + Math.sin(frame * 0.015 + i) * 20}
          cy={280 + i * 55}
          rx={125}
          ry={26}
          fill="#FFE4BA"
          opacity={0.38}
        />
      ))}

      {/* Sleek Commercial Jetliner Taking Off! */}
      <g transform={`translate(${planeX}, ${planeY}) rotate(-12) scale(1.15)`}>
        {/* Contrail */}
        <line x1={-280} y1={14} x2={-45} y2={4} stroke="#FFF8E8" strokeWidth={6} opacity={0.45} strokeLinecap="round" />
        {/* Fuselage */}
        <path d="M -52 0 Q 20 -16 68 0 Q 20 12 -52 0 Z" fill="#FAF8F4" stroke={INK} strokeWidth={4} />
        {/* Tail fin */}
        <polygon points="-46,-2 -62,-26 -36,-22 -28,-2" fill="#2868D8" stroke={INK} strokeWidth={3.5} />
        {/* Wing */}
        <polygon points="-8,2 -28,24 14,14 20,2" fill="#DCE4F0" stroke={INK} strokeWidth={3.5} />
      </g>

      {/* Airport Runway Strip */}
      <rect x={-120} y={640} width={960} height={110} fill="#2A2638" />
      <line x1={-100} y1={695} x2={820} y2={695} stroke="#FFE078" strokeWidth={5} strokeDasharray="34 24" opacity={0.65} />

      {/* Panoramic Steel Window Mullions */}
      <rect x={-120} y={-100} width={960} height={140} fill="#202234" stroke={INK} strokeWidth={7} />
      {[80, 265, 455, 640].map((mx) => (
        <rect key={mx} x={mx - 8} y={30} width={16} height={730} fill="#262A3E" stroke={INK} strokeWidth={4.5} />
      ))}
      <rect x={-120} y={738} width={960} height={30} fill="#262A3E" stroke={INK} strokeWidth={6} />

      {/* VIP First-Class Gate Sign */}
      <g transform="translate(360, 175)">
        <rect x={-210} y={-34} width={420} height={68} rx={14} fill="#141828" stroke="#F8C846" strokeWidth={5.5} />
        <text x={0} y={10} textAnchor="middle" fill="#F8C846" fontFamily="system-ui, sans-serif" fontWeight="900" fontSize={28}>
          ✈ PRIMERA CLASE · GRATIS
        </text>
      </g>

      {/* Polished Terminal Floor */}
      <rect x={-120} y={766} width={960} height={580} fill="url(#air-floor)" stroke={INK} strokeWidth={7} />
      {/* Golden Sunset Floor Reflection */}
      <ellipse cx={480} cy={920} rx={260} ry={75} fill="#FFA852" opacity={0.18} />
    </g>
  );
};
