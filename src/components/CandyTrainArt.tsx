import React from "react";

export type WagonColor = "blue" | "coral" | "emerald" | "purple" | "gold";

const WAGON_THEMES: Record<
  WagonColor,
  { deckTop: string; deckBot: string; beamTop: string; beamBot: string; stroke: string; post: string }
> = {
  blue: {
    deckTop: "#93C5FD",
    deckBot: "#2563EB",
    beamTop: "#3B82F6",
    beamBot: "#1D4ED8",
    stroke: "#1E3A8A",
    post: "#60A5FA",
  },
  coral: {
    deckTop: "#FDA4AF",
    deckBot: "#E11D48",
    beamTop: "#FB7185",
    beamBot: "#BE123C",
    stroke: "#881337",
    post: "#FB7185",
  },
  emerald: {
    deckTop: "#86EFAC",
    deckBot: "#16A34A",
    beamTop: "#4ADE80",
    beamBot: "#15803D",
    stroke: "#14532D",
    post: "#4ADE80",
  },
  purple: {
    deckTop: "#D8B4FE",
    deckBot: "#7C3AED",
    beamTop: "#A855F7",
    beamBot: "#6D28D9",
    stroke: "#3B0764",
    post: "#C084FC",
  },
  gold: {
    deckTop: "#FEF08A",
    deckBot: "#D97706",
    beamTop: "#FBBF24",
    beamBot: "#B45309",
    stroke: "#78350F",
    post: "#FDE047",
  },
};

/** Pure 90-degree left-facing side-profile 3D-shaded candy steam locomotive. */
export const SideLocomotiveSvg: React.FC<{ width: number }> = ({ width }) => {
  const height = Math.round((width * 112) / 140);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 140 112"
      fill="none"
      style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 5px 6px rgba(15,23,42,0.26))" }}
    >
      <defs>
        <linearGradient id="loco-boiler" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF8A9A" />
          <stop offset="28%" stopColor="#EF4444" />
          <stop offset="78%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="loco-cab" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="32%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id="loco-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="45%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="loco-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="loco-chassis" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="loco-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="55%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="loco-rod" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <radialGradient id="loco-lamp" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
        <radialGradient id="loco-wheel-tire" cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="58%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Rear metallic coupling hook */}
      <rect x="128" y="80" width="12" height="7" rx="3.5" fill="url(#loco-chassis)" stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="136" cy="83.5" r="2.2" fill="#FDE047" />

      {/* Smokestack (yellow flared funnel) */}
      <path d="M31 44 L29 22 L45 22 L43 44 Z" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="1.6" />
      <rect x="25" y="16" width="24" height="8" rx="4" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="1.6" />
      <rect x="29" y="18" width="12" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.65" />

      {/* Brass steam dome */}
      <path d="M54 44 C54 31, 70 31, 70 44 Z" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="1.6" />
      <ellipse cx="60" cy="36" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.6" />

      {/* Front glowing headlamp bracket */}
      <rect x="13" y="45" width="9" height="12" rx="4" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="1.4" />
      <circle cx="13" cy="51" r="5.5" fill="url(#loco-lamp)" stroke="#B45309" strokeWidth="1.4" />

      {/* Main cylindrical glossy coral-red boiler */}
      <rect x="19" y="42" width="60" height="36" rx="10" fill="url(#loco-boiler)" stroke="#7F1D1D" strokeWidth="1.8" />
      {/* Boiler glossy top highlight */}
      <rect x="24" y="46" width="49" height="6" rx="3" fill="#FFFFFF" opacity="0.42" />
      {/* Smokebox nose cap */}
      <rect x="19" y="42" width="11" height="36" rx="6" fill="url(#loco-chassis)" stroke="#0F172A" strokeWidth="1.5" />
      <rect x="21" y="46" width="4" height="14" rx="2" fill="#FFFFFF" opacity="0.28" />
      {/* Decorative boiler bands */}
      <rect x="44" y="42" width="4.5" height="36" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="0.9" />
      <rect x="64" y="42" width="4.5" height="36" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="0.9" />

      {/* Royal blue engineer cab */}
      <rect x="76" y="25" width="52" height="53" rx="6" fill="url(#loco-cab)" stroke="#1E3A8A" strokeWidth="1.8" />
      {/* Cab side highlight */}
      <rect x="81" y="29" width="41" height="4" rx="2" fill="#FFFFFF" opacity="0.32" />
      {/* Overhanging curved blue roof */}
      <path d="M70 27 C72 16, 128 16, 134 27 L134 31 L70 31 Z" fill="url(#loco-roof)" stroke="#1E3A8A" strokeWidth="1.8" />
      <path d="M78 22 C88 18, 114 18, 124 22" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.52" />

      {/* Arched cab window with sky reflection */}
      <rect x="86" y="34" width="28" height="23" rx="6" fill="url(#loco-glass)" stroke="#F59E0B" strokeWidth="2.6" />
      <path d="M90 48 L100 37 M95 52 L109 37" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />

      {/* Cab brass grab dots */}
      <circle cx="84" cy="67" r="2.2" fill="#FDE047" stroke="#92400E" strokeWidth="0.8" />
      <circle cx="118" cy="67" r="2.2" fill="#FDE047" stroke="#92400E" strokeWidth="0.8" />

      {/* Golden front cowcatcher bumper */}
      <path d="M4 90 L19 72 L22 90 Z" fill="url(#loco-gold)" stroke="#92400E" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 89 L18 78 M14 89 L19 82" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />

      {/* Lower dark steel chassis running board */}
      <rect x="17" y="75" width="114" height="14" rx="5" fill="url(#loco-chassis)" stroke="#0F172A" strokeWidth="1.7" />
      <rect x="22" y="77" width="104" height="2.8" rx="1.4" fill="#94A3B8" opacity="0.55" />
      {/* Chassis rivets */}
      {[28, 46, 64, 82, 100, 118].map((rx) => (
        <circle key={rx} cx={rx} cy="84" r="1.7" fill="#FDE047" opacity="0.9" />
      ))}

      {/* Front small wheel 1 */}
      <g>
        <circle cx="33" cy="95" r="13.5" fill="url(#loco-wheel-tire)" stroke="#78350F" strokeWidth="2.2" />
        <circle cx="33" cy="95" r="9.2" fill="#FDE047" opacity="0.45" />
        <path d="M33 82 L33 108 M20 95 L46 95" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="33" cy="95" r="5" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.6" />
      </g>

      {/* Middle wheel 2 */}
      <g>
        <circle cx="65" cy="95" r="13.5" fill="url(#loco-wheel-tire)" stroke="#78350F" strokeWidth="2.2" />
        <circle cx="65" cy="95" r="9.2" fill="#FDE047" opacity="0.45" />
        <path d="M65 82 L65 108 M52 95 L78 95" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="65" cy="95" r="5" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.6" />
      </g>

      {/* Rear large drive wheel 3 */}
      <g>
        <circle cx="106" cy="91" r="18" fill="url(#loco-wheel-tire)" stroke="#78350F" strokeWidth="2.4" />
        <circle cx="106" cy="91" r="12.6" fill="#FDE047" opacity="0.42" />
        <path
          d="M106 74 L106 108 M89 91 L123 91 M94 79 L118 103 M118 79 L94 103"
          stroke="#EA580C"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="106" cy="91" r="6.6" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.8" />
      </g>

      {/* Metallic connecting drive rod linking wheels */}
      <rect x="30" y="92" width="79" height="5.5" rx="2.75" fill="url(#loco-rod)" stroke="#334155" strokeWidth="1.2" />
      <circle cx="33" cy="94.75" r="2.3" fill="#475569" />
      <circle cx="65" cy="94.75" r="2.3" fill="#475569" />
      <circle cx="106" cy="94.75" r="2.6" fill="#475569" />
    </svg>
  );
};

/** Pure 90-degree side-profile realistic 3D-shaded toy flatbed wagon undercarriage. */
export const SideWagonBaseSvg: React.FC<{ width: number; color: WagonColor }> = ({ width, color }) => {
  const height = Math.round((width * 52) / 110);
  const t = WAGON_THEMES[color];
  const uid = `wag-${color}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 110 52"
      fill="none"
      style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 4px 5px rgba(15,23,42,0.22))" }}
    >
      <defs>
        <linearGradient id={`${uid}-deck`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={t.deckTop} />
          <stop offset="100%" stopColor={t.deckBot} />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={t.beamTop} />
          <stop offset="100%" stopColor={t.beamBot} />
        </linearGradient>
        <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="55%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id={`${uid}-wheel`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="58%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>

      {/* Left & right steel coupling hooks */}
      <rect x="0" y="18" width="11" height="7" rx="3" fill={`url(#${uid}-steel)`} stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="3.2" cy="21.5" r="2" fill="#FDE047" />
      <rect x="99" y="18" width="11" height="7" rx="3" fill={`url(#${uid}-steel)`} stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="106.8" cy="21.5" r="2" fill="#FDE047" />

      {/* Left & right wooden bumper buffers */}
      <rect x="6" y="12" width="6" height="12" rx="2.5" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
      <rect x="98" y="12" width="6" height="12" rx="2.5" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />

      {/* Dark steel lower bogie chassis & leaf-spring suspension arches */}
      <rect x="14" y="23" width="82" height="11" rx="3.5" fill={`url(#${uid}-steel)`} stroke="#0F172A" strokeWidth="1.4" />
      <path d="M22 33 Q33 27 44 33" stroke="#94A3B8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M66 33 Q77 27 88 33" stroke="#94A3B8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="46" y="27" width="18" height="4.5" rx="2" fill="#475569" stroke="#0F172A" strokeWidth="1" />

      {/* Main colored 3D bevelled wagon side beam */}
      <rect x="9" y="11" width="92" height="14" rx="4.5" fill={`url(#${uid}-beam)`} stroke={t.stroke} strokeWidth="1.7" />
      <rect x="14" y="13.5" width="82" height="3.2" rx="1.6" fill="#FFFFFF" opacity="0.45" />
      {/* 4 Brass metallic rivets */}
      {[20, 42, 68, 90].map((rx) => (
        <circle key={rx} cx={rx} cy="19.5" r="1.9" fill="#FDE047" stroke={t.stroke} strokeWidth="0.8" />
      ))}

      {/* Glossy top flatbed deck lip & raised corner end-posts */}
      <rect x="7" y="5" width="96" height="8" rx="4" fill={`url(#${uid}-deck)`} stroke={t.stroke} strokeWidth="1.7" />
      <rect x="12" y="6.8" width="86" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.58" />
      <rect x="9" y="1" width="8" height="10" rx="3" fill={t.post} stroke={t.stroke} strokeWidth="1.5" />
      <rect x="93" y="1" width="8" height="10" rx="3" fill={t.post} stroke={t.stroke} strokeWidth="1.5" />

      {/* Left candy-toy wheel */}
      <g>
        <circle cx="31" cy="36" r="14" fill={`url(#${uid}-wheel)`} stroke="#78350F" strokeWidth="2.2" />
        <circle cx="31" cy="36" r="9.4" fill="#FDE047" opacity="0.42" />
        <path d="M31 23 L31 49 M18 36 L44 36" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="31" cy="36" r="5" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="31" cy="36" r="2" fill="#FDE047" />
      </g>

      {/* Right candy-toy wheel */}
      <g>
        <circle cx="79" cy="36" r="14" fill={`url(#${uid}-wheel)`} stroke="#78350F" strokeWidth="2.2" />
        <circle cx="79" cy="36" r="9.4" fill="#FDE047" opacity="0.42" />
        <path d="M79 23 L79 49 M66 36 L92 36" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="79" cy="36" r="5" fill="#FB7185" stroke="#FFFFFF" strokeWidth="1.7" />
        <circle cx="79" cy="36" r="2" fill="#FDE047" />
      </g>
    </svg>
  );
};

/** Layered metallic silver rail, bevelled wooden sleepers, and soft ballast gravel shadow. */
export const RailwayTrackBar: React.FC = () => (
  <div
    style={{
      position: "relative",
      width: "98%",
      marginTop: -2,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    }}
  >
    {/* Twin-bevel shiny metallic top steel rail */}
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 8,
        borderRadius: 999,
        background: "linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 38%, #64748B 80%, #334155 100%)",
        border: "1.5px solid #1E293B",
        boxShadow: "0 2px 3px rgba(15,23,42,0.28)",
        zIndex: 3,
      }}
    />
    {/* 3D Wooden railroad sleepers */}
    <div
      style={{
        width: "97%",
        height: 11,
        marginTop: -2,
        background:
          "repeating-linear-gradient(90deg, #92400E 0px, #92400E 4px, #78350F 4px, #78350F 15px, #451A03 15px, #451A03 17px, transparent 17px, transparent 27px)",
        borderRadius: "0 0 4px 4px",
        zIndex: 2,
      }}
    />
    {/* Subtle warm gravel ballast bed & grass shadow */}
    <div
      style={{
        width: "100%",
        height: 7,
        marginTop: -3,
        borderRadius: 999,
        background: "linear-gradient(180deg, rgba(71,85,105,0.38) 0%, rgba(15,23,42,0.12) 100%)",
        filter: "blur(1px)",
        zIndex: 1,
      }}
    />
  </div>
);
