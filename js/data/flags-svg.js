/**
 * ATLAS QUIZ — Offline Vector World Flags Renderer (100% Self-Contained SVG)
 * Zero external network calls; works completely offline in Geography Flag Mode & Atlas Explorer.
 */

const FLAG_RECIPES = {
  // AFRICA
  MA: () => `
    <rect width="90" height="60" fill="#C1272D"/>
    <path d="M45 17 L50.9 35.1 L35.5 23.9 H54.5 L39.1 35.1 Z" fill="none" stroke="#006233" stroke-width="2.7" stroke-linejoin="miter"/>`,
  DZ: () => `
    <rect width="45" height="60" fill="#006233"/>
    <rect x="45" width="45" height="60" fill="#FFFFFF"/>
    <circle cx="45" cy="30" r="13" fill="#D21034"/>
    <circle cx="48.5" cy="30" r="10.4" fill="#FFFFFF"/>
    <path d="M45 30 L48.5 30 A10.4 10.4 0 0 1 45 39.8 Z" fill="#FFFFFF" opacity="0"/>
    <clipPath id="dzL"><rect width="45" height="60"/></clipPath>
    <circle cx="48.5" cy="30" r="10.4" fill="#006233" clip-path="url(#dzL)"/>
    <polygon points="50,24 51.8,29.2 57.2,29.2 52.8,32.4 54.5,37.6 50,34.4 45.5,37.6 47.2,32.4 42.8,29.2 48.2,29.2" fill="#D21034"/>`,
  TN: () => `
    <rect width="90" height="60" fill="#E70013"/>
    <circle cx="45" cy="30" r="15" fill="#FFFFFF"/>
    <circle cx="45" cy="30" r="11" fill="#E70013"/>
    <circle cx="48" cy="30" r="8.8" fill="#FFFFFF"/>
    <polygon points="49,24.8 50.4,28.9 54.7,28.9 51.2,31.4 52.5,35.5 49,33 45.5,35.5 46.8,31.4 43.3,28.9 47.6,28.9" fill="#E70013"/>`,
  EG: () => `
    <rect width="90" height="20" fill="#CE1126"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#000000"/>
    <path d="M42 24 H48 L49 34 L45 36 L41 34 Z" fill="#C09300"/>`,
  SN: () => `
    <rect width="30" height="60" fill="#00853F"/>
    <rect x="30" width="30" height="60" fill="#FDEF42"/>
    <rect x="60" width="30" height="60" fill="#E31B23"/>
    <polygon points="45,22 47,28 53,28 48.2,31.6 50,37.5 45,33.9 40,37.5 41.8,31.6 37,28 43,28" fill="#00853F"/>`,
  ML: () => `
    <rect width="30" height="60" fill="#14B53A"/>
    <rect x="30" width="30" height="60" fill="#FCD116"/>
    <rect x="60" width="30" height="60" fill="#CE1126"/>`,
  CI: () => `
    <rect width="30" height="60" fill="#F77F00"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#009E60"/>`,
  NG: () => `
    <rect width="30" height="60" fill="#008751"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#008751"/>`,
  GH: () => `
    <rect width="90" height="20" fill="#CE1126"/>
    <rect y="20" width="90" height="20" fill="#FCD116"/>
    <rect y="40" width="90" height="20" fill="#006B3F"/>
    <polygon points="45,22 47,28 53,28 48.2,31.6 50,37.5 45,33.9 40,37.5 41.8,31.6 37,28 43,28" fill="#000000"/>`,
  CM: () => `
    <rect width="30" height="60" fill="#007A5E"/>
    <rect x="30" width="30" height="60" fill="#CE1126"/>
    <rect x="60" width="30" height="60" fill="#FCD116"/>
    <polygon points="45,22 47,28 53,28 48.2,31.6 50,37.5 45,33.9 40,37.5 41.8,31.6 37,28 43,28" fill="#FCD116"/>`,
  ZA: () => `
    <rect width="90" height="30" fill="#E03C31"/>
    <rect y="30" width="90" height="30" fill="#001489"/>
    <path d="M0 0 L38 30 L0 60 Z" fill="#000000"/>
    <path d="M0 0 L10 0 L46 25 H90 V35 H46 L10 60 L0 60 L0 52 L32 30 L0 8 Z" fill="#FFFFFF"/>
    <path d="M0 3 L8 3 L44 27 H90 V33 H44 L8 57 L0 57 L0 51 L31 30 L0 9 Z" fill="#007749"/>
    <path d="M0 9 L31 30 L0 51 L0 46 L23 30 L0 14 Z" fill="#FFB81C"/>`,
  KE: () => `
    <rect width="90" height="18" fill="#000000"/>
    <rect y="18" width="90" height="3" fill="#FFFFFF"/>
    <rect y="21" width="90" height="18" fill="#BB0000"/>
    <rect y="39" width="90" height="3" fill="#FFFFFF"/>
    <rect y="42" width="90" height="18" fill="#006600"/>
    <line x1="38" y1="12" x2="52" y2="48" stroke="#FFFFFF" stroke-width="2"/>
    <line x1="52" y1="12" x2="38" y2="48" stroke="#FFFFFF" stroke-width="2"/>
    <ellipse cx="45" cy="30" rx="6.5" ry="13" fill="#BB0000" stroke="#FFFFFF" stroke-width="1.5"/>`,
  TZ: () => `
    <polygon points="0,0 90,0 0,60" fill="#1EB53A"/>
    <polygon points="90,0 90,60 0,60" fill="#00A3DD"/>
    <line x1="-5" y1="63" x2="95" y2="-3" stroke="#FCD116" stroke-width="17"/>
    <line x1="-5" y1="63" x2="95" y2="-3" stroke="#000000" stroke-width="12"/>`,

  // EUROPE
  FR: () => `
    <rect width="30" height="60" fill="#002395"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#ED2939"/>`,
  ES: () => `
    <rect width="90" height="15" fill="#AA151B"/>
    <rect y="15" width="90" height="30" fill="#F1BF00"/>
    <rect y="45" width="90" height="15" fill="#AA151B"/>
    <rect x="22" y="23" width="9" height="14" rx="2" fill="#AA151B" stroke="#8C6D1F" stroke-width="1.2"/>`,
  IT: () => `
    <rect width="30" height="60" fill="#009246"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#CE2B37"/>`,
  DE: () => `
    <rect width="90" height="20" fill="#000000"/>
    <rect y="20" width="90" height="20" fill="#DD0000"/>
    <rect y="40" width="90" height="20" fill="#FFCE00"/>`,
  BE: () => `
    <rect width="30" height="60" fill="#000000"/>
    <rect x="30" width="30" height="60" fill="#FAE042"/>
    <rect x="60" width="30" height="60" fill="#ED2939"/>`,
  NL: () => `
    <rect width="90" height="20" fill="#AE1C28"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#21468B"/>`,
  PT: () => `
    <rect width="36" height="60" fill="#006600"/>
    <rect x="36" width="54" height="60" fill="#FF0000"/>
    <circle cx="36" cy="30" r="11" fill="#FFCC00"/>
    <rect x="32" y="25" width="8" height="10" rx="2" fill="#FFFFFF" stroke="#FF0000" stroke-width="1.5"/>`,
  GB: () => `
    <rect width="90" height="60" fill="#012169"/>
    <line x1="0" y1="0" x2="90" y2="60" stroke="#FFFFFF" stroke-width="11"/>
    <line x1="90" y1="0" x2="0" y2="60" stroke="#FFFFFF" stroke-width="11"/>
    <line x1="0" y1="0" x2="90" y2="60" stroke="#C8102E" stroke-width="5.5"/>
    <line x1="90" y1="0" x2="0" y2="60" stroke="#C8102E" stroke-width="5.5"/>
    <rect x="37" width="16" height="60" fill="#FFFFFF"/>
    <rect y="22" width="90" height="16" fill="#FFFFFF"/>
    <rect x="40" width="10" height="60" fill="#C8102E"/>
    <rect y="25" width="90" height="10" fill="#C8102E"/>`,
  IE: () => `
    <rect width="30" height="60" fill="#169B62"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#FF883E"/>`,
  CH: () => `
    <rect width="90" height="60" fill="#D52B1E"/>
    <rect x="39" y="13" width="12" height="34" fill="#FFFFFF"/>
    <rect x="28" y="24" width="34" height="12" fill="#FFFFFF"/>`,
  SE: () => `
    <rect width="90" height="60" fill="#006AA7"/>
    <rect x="26" width="11" height="60" fill="#FECC02"/>
    <rect y="24.5" width="90" height="11" fill="#FECC02"/>`,
  NO: () => `
    <rect width="90" height="60" fill="#BA0C2F"/>
    <rect x="24" width="14" height="60" fill="#FFFFFF"/>
    <rect y="23" width="90" height="14" fill="#FFFFFF"/>
    <rect x="27.5" width="7" height="60" fill="#00205B"/>
    <rect y="26.5" width="90" height="7" fill="#00205B"/>`,
  FI: () => `
    <rect width="90" height="60" fill="#FFFFFF"/>
    <rect x="25" width="13" height="60" fill="#003580"/>
    <rect y="23.5" width="90" height="13" fill="#003580"/>`,
  DK: () => `
    <rect width="90" height="60" fill="#C8102E"/>
    <rect x="26" width="10" height="60" fill="#FFFFFF"/>
    <rect y="25" width="90" height="10" fill="#FFFFFF"/>`,
  PL: () => `
    <rect width="90" height="30" fill="#FFFFFF"/>
    <rect y="30" width="90" height="30" fill="#DC143C"/>`,
  UA: () => `
    <rect width="90" height="30" fill="#0057B7"/>
    <rect y="30" width="90" height="30" fill="#FFD700"/>`,
  AT: () => `
    <rect width="90" height="20" fill="#ED2939"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#ED2939"/>`,
  RO: () => `
    <rect width="30" height="60" fill="#002B7F"/>
    <rect x="30" width="30" height="60" fill="#FCD116"/>
    <rect x="60" width="30" height="60" fill="#CE1126"/>`,
  CZ: () => `
    <rect width="90" height="30" fill="#FFFFFF"/>
    <rect y="30" width="90" height="30" fill="#D7141A"/>
    <polygon points="0,0 45,30 0,60" fill="#11457E"/>`,
  GR: () => `
    <rect width="90" height="60" fill="#0D5EAF"/>
    <rect y="6.6" width="90" height="6.6" fill="#FFFFFF"/>
    <rect y="20" width="90" height="6.6" fill="#FFFFFF"/>
    <rect y="33.3" width="90" height="6.6" fill="#FFFFFF"/>
    <rect y="46.6" width="90" height="6.6" fill="#FFFFFF"/>
    <rect width="33.3" height="33.3" fill="#0D5EAF"/>
    <rect x="13.3" width="6.7" height="33.3" fill="#FFFFFF"/>
    <rect y="13.3" width="33.3" height="6.7" fill="#FFFFFF"/>`,
  TR: () => `
    <rect width="90" height="60" fill="#E30A17"/>
    <circle cx="34" cy="30" r="14" fill="#FFFFFF"/>
    <circle cx="37.8" cy="30" r="11.2" fill="#E30A17"/>
    <polygon points="51,23.5 52.8,28.5 58,28.5 53.8,31.6 55.4,36.6 51,33.5 46.6,36.6 48.2,31.6 44,28.5 49.2,28.5" fill="#FFFFFF"/>`,

  // ASIA
  JP: () => `
    <rect width="90" height="60" fill="#FFFFFF"/>
    <circle cx="45" cy="30" r="16" fill="#BC002D"/>`,
  CN: () => `
    <rect width="90" height="60" fill="#EE1C25"/>
    <polygon points="15,10 17.5,17.5 25.5,17.5 19,22.2 21.5,29.8 15,25 8.5,29.8 11,22.2 4.5,17.5 12.5,17.5" fill="#FFFF00"/>
    <circle cx="30" cy="8" r="2.1" fill="#FFFF00"/>
    <circle cx="35" cy="14" r="2.1" fill="#FFFF00"/>
    <circle cx="35" cy="22" r="2.1" fill="#FFFF00"/>
    <circle cx="30" cy="28" r="2.1" fill="#FFFF00"/>`,
  IN: () => `
    <rect width="90" height="20" fill="#FF9933"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#138808"/>
    <circle cx="45" cy="30" r="7.5" fill="none" stroke="#000080" stroke-width="1.8"/>
    <circle cx="45" cy="30" r="2" fill="#000080"/>`,
  KR: () => `
    <rect width="90" height="60" fill="#FFFFFF"/>
    <path d="M33 30 A12 12 0 0 1 57 30 Z" fill="#CD2E3A"/>
    <path d="M33 30 A12 12 0 0 0 57 30 Z" fill="#0047A0"/>
    <circle cx="39" cy="30" r="6" fill="#CD2E3A"/>
    <circle cx="51" cy="30" r="6" fill="#0047A0"/>
    <g stroke="#000000" stroke-width="2.2">
      <line x1="20" y1="16" x2="27" y2="9"/><line x1="23" y1="19" x2="30" y2="12"/>
      <line x1="63" y1="9" x2="70" y2="16"/><line x1="60" y1="12" x2="67" y2="19"/>
      <line x1="20" y1="44" x2="27" y2="51"/><line x1="23" y1="41" x2="30" y2="48"/>
      <line x1="63" y1="51" x2="70" y2="44"/><line x1="60" y1="48" x2="67" y2="41"/>
    </g>`,
  ID: () => `
    <rect width="90" height="30" fill="#FF0000"/>
    <rect y="30" width="90" height="30" fill="#FFFFFF"/>`,
  TH: () => `
    <rect width="90" height="10" fill="#A51931"/>
    <rect y="10" width="90" height="10" fill="#F4F5F8"/>
    <rect y="20" width="90" height="20" fill="#2D2A4A"/>
    <rect y="40" width="90" height="10" fill="#F4F5F8"/>
    <rect y="50" width="90" height="10" fill="#A51931"/>`,
  VN: () => `
    <rect width="90" height="60" fill="#DA251D"/>
    <polygon points="45,14 48.8,25.5 61,25.5 51.1,32.7 54.9,44.2 45,37 35.1,44.2 38.9,32.7 29,25.5 41.2,25.5" fill="#FFFF00"/>`,
  AE: () => `
    <rect x="24" width="66" height="20" fill="#00732F"/>
    <rect x="24" y="20" width="66" height="20" fill="#FFFFFF"/>
    <rect x="24" y="40" width="66" height="20" fill="#000000"/>
    <rect width="24" height="60" fill="#FF0000"/>`,
  QA: () => `
    <rect width="90" height="60" fill="#8A1538"/>
    <polygon points="0,0 26,0 33,5 26,10 33,15 26,20 33,25 26,30 33,35 26,40 33,45 26,50 33,55 26,60 0,60" fill="#FFFFFF"/>`,
  JO: () => `
    <rect width="90" height="20" fill="#000000"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#007A3D"/>
    <polygon points="0,0 42,30 0,60" fill="#CE1126"/>
    <circle cx="14" cy="30" r="3.4" fill="#FFFFFF"/>`,
  PS: () => `
    <rect width="90" height="20" fill="#000000"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#009736"/>
    <polygon points="0,0 42,30 0,60" fill="#EE2A35"/>`,
  PK: () => `
    <rect width="23" height="60" fill="#FFFFFF"/>
    <rect x="23" width="67" height="60" fill="#01411C"/>
    <circle cx="55" cy="31" r="14" fill="#FFFFFF"/>
    <circle cx="59" cy="28" r="12.2" fill="#01411C"/>
    <polygon points="64,19 65.5,23.2 70,23.2 66.4,25.8 67.8,30 64,27.4 60.2,30 61.6,25.8 58,23.2 62.5,23.2" fill="#FFFFFF"/>`,
  BD: () => `
    <rect width="90" height="60" fill="#006A4E"/>
    <circle cx="40" cy="30" r="15" fill="#F42A41"/>`,
  SA: () => `
    <rect width="90" height="60" fill="#006C35"/>
    <rect x="24" y="40" width="42" height="3.5" rx="1.5" fill="#FFFFFF"/>
    <path d="M25 26 H65 M30 31 H60" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>`,

  // AMERICAS
  US: () => `
    <rect width="90" height="60" fill="#B22234"/>
    <g fill="#FFFFFF">
      <rect y="4.6" width="90" height="4.6"/><rect y="13.8" width="90" height="4.6"/>
      <rect y="23.1" width="90" height="4.6"/><rect y="32.3" width="90" height="4.6"/>
      <rect y="41.5" width="90" height="4.6"/><rect y="50.8" width="90" height="4.6"/>
    </g>
    <rect width="38" height="32.3" fill="#3C3B6E"/>
    <g fill="#FFFFFF">
      <circle cx="7" cy="7" r="1.6"/><circle cx="15" cy="7" r="1.6"/><circle cx="23" cy="7" r="1.6"/><circle cx="31" cy="7" r="1.6"/>
      <circle cx="11" cy="13" r="1.6"/><circle cx="19" cy="13" r="1.6"/><circle cx="27" cy="13" r="1.6"/>
      <circle cx="7" cy="19" r="1.6"/><circle cx="15" cy="19" r="1.6"/><circle cx="23" cy="19" r="1.6"/><circle cx="31" cy="19" r="1.6"/>
      <circle cx="11" cy="25" r="1.6"/><circle cx="19" cy="25" r="1.6"/><circle cx="27" cy="25" r="1.6"/>
    </g>`,
  CA: () => `
    <rect width="23" height="60" fill="#FF0000"/>
    <rect x="23" width="44" height="60" fill="#FFFFFF"/>
    <rect x="67" width="23" height="60" fill="#FF0000"/>
    <path d="M45 13 L48 21 L54 19 L51 27 L58 29 L50 35 L52 39 L46 38 L46 47 H44 L44 38 L38 39 L40 35 L32 29 L39 27 L36 19 L42 21 Z" fill="#FF0000"/>`,
  MX: () => `
    <rect width="30" height="60" fill="#006847"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#CE1126"/>
    <circle cx="45" cy="30" r="6" fill="#8C5A2B"/>
    <path d="M39 33 A7 7 0 0 0 51 33" fill="none" stroke="#006847" stroke-width="2"/>`,
  CU: () => `
    <rect width="90" height="60" fill="#002A8F"/>
    <rect y="12" width="90" height="12" fill="#FFFFFF"/>
    <rect y="36" width="90" height="12" fill="#FFFFFF"/>
    <polygon points="0,0 44,30 0,60" fill="#CF142B"/>
    <polygon points="15,21 17.2,27.5 24,27.5 18.5,31.5 20.6,38 15,34 9.4,38 11.5,31.5 6,27.5 12.8,27.5" fill="#FFFFFF"/>`,
  JM: () => `
    <rect width="90" height="60" fill="#009B3A"/>
    <polygon points="0,0 45,30 0,60" fill="#000000"/>
    <polygon points="90,0 45,30 90,60" fill="#000000"/>
    <line x1="0" y1="0" x2="90" y2="60" stroke="#FED100" stroke-width="9"/>
    <line x1="90" y1="0" x2="0" y2="60" stroke="#FED100" stroke-width="9"/>`,
  PA: () => `
    <rect width="45" height="30" fill="#FFFFFF"/>
    <rect x="45" width="45" height="30" fill="#DA121A"/>
    <rect y="30" width="45" height="30" fill="#072357"/>
    <rect x="45" y="30" width="45" height="30" fill="#FFFFFF"/>
    <polygon points="22.5,9 24.2,14 29.5,14 25.2,17 26.8,22 22.5,19 18.2,22 19.8,17 15.5,14 20.8,14" fill="#072357"/>
    <polygon points="67.5,39 69.2,44 74.5,44 70.2,47 71.8,52 67.5,49 63.2,52 64.8,47 60.5,44 65.8,44" fill="#DA121A"/>`,
  BR: () => `
    <rect width="90" height="60" fill="#009C3B"/>
    <polygon points="45,8 80,30 45,52 10,30" fill="#FFDF00"/>
    <circle cx="45" cy="30" r="12.5" fill="#002776"/>
    <path d="M33 27 Q45 23 57 32" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>`,
  AR: () => `
    <rect width="90" height="20" fill="#74ACDF"/>
    <rect y="20" width="90" height="20" fill="#FFFFFF"/>
    <rect y="40" width="90" height="20" fill="#74ACDF"/>
    <circle cx="45" cy="30" r="6" fill="#F6B40E" stroke="#855800" stroke-width="1"/>`,
  CL: () => `
    <rect width="90" height="30" fill="#FFFFFF"/>
    <rect y="30" width="90" height="30" fill="#D52B1E"/>
    <rect width="30" height="30" fill="#0039A6"/>
    <polygon points="15,8 17,14 23,14 18.2,17.6 20,23.5 15,19.9 10,23.5 11.8,17.6 7,14 13,14" fill="#FFFFFF"/>`,
  CO: () => `
    <rect width="90" height="30" fill="#FCD116"/>
    <rect y="30" width="90" height="15" fill="#003893"/>
    <rect y="45" width="90" height="15" fill="#CE1126"/>`,
  PE: () => `
    <rect width="30" height="60" fill="#D91023"/>
    <rect x="30" width="30" height="60" fill="#FFFFFF"/>
    <rect x="60" width="30" height="60" fill="#D91023"/>`,
  UY: () => `
    <rect width="90" height="60" fill="#FFFFFF"/>
    <g fill="#0038A8">
      <rect y="6.6" width="90" height="6.6"/><rect y="20" width="90" height="6.6"/>
      <rect y="33.3" width="90" height="6.6"/><rect y="46.6" width="90" height="6.6"/>
    </g>
    <rect width="30" height="33.3" fill="#FFFFFF"/>
    <circle cx="15" cy="16.5" r="6.5" fill="#FCD116" stroke="#8A6100" stroke-width="1"/>`,

  // OCEANIA & ANTARCTICA
  AU: () => `
    <rect width="90" height="60" fill="#00008B"/>
    <g transform="scale(0.45)">
      <rect width="90" height="60" fill="#012169"/>
      <line x1="0" y1="0" x2="90" y2="60" stroke="#FFFFFF" stroke-width="11"/>
      <line x1="90" y1="0" x2="0" y2="60" stroke="#FFFFFF" stroke-width="11"/>
      <line x1="0" y1="0" x2="90" y2="60" stroke="#C8102E" stroke-width="5.5"/>
      <line x1="90" y1="0" x2="0" y2="60" stroke="#C8102E" stroke-width="5.5"/>
      <rect x="37" width="16" height="60" fill="#FFFFFF"/>
      <rect y="22" width="90" height="16" fill="#FFFFFF"/>
      <rect x="40" width="10" height="60" fill="#C8102E"/>
      <rect y="25" width="90" height="10" fill="#C8102E"/>
    </g>
    <circle cx="20" cy="44" r="4.5" fill="#FFFFFF"/>
    <circle cx="67" cy="15" r="2.6" fill="#FFFFFF"/>
    <circle cx="57" cy="26" r="2.6" fill="#FFFFFF"/>
    <circle cx="76" cy="24" r="2.6" fill="#FFFFFF"/>
    <circle cx="67" cy="45" r="3" fill="#FFFFFF"/>`,
  NZ: () => `
    <rect width="90" height="60" fill="#00247D"/>
    <g transform="scale(0.45)">
      <rect width="90" height="60" fill="#012169"/>
      <line x1="0" y1="0" x2="90" y2="60" stroke="#FFFFFF" stroke-width="11"/>
      <line x1="90" y1="0" x2="0" y2="60" stroke="#FFFFFF" stroke-width="11"/>
      <line x1="0" y1="0" x2="90" y2="60" stroke="#C8102E" stroke-width="5.5"/>
      <line x1="90" y1="0" x2="0" y2="60" stroke="#C8102E" stroke-width="5.5"/>
      <rect x="37" width="16" height="60" fill="#FFFFFF"/>
      <rect y="22" width="90" height="16" fill="#FFFFFF"/>
      <rect x="40" width="10" height="60" fill="#C8102E"/>
      <rect y="25" width="90" height="10" fill="#C8102E"/>
    </g>
    <circle cx="67" cy="14" r="2.8" fill="#CC142B" stroke="#FFFFFF" stroke-width="1"/>
    <circle cx="58" cy="26" r="2.8" fill="#CC142B" stroke="#FFFFFF" stroke-width="1"/>
    <circle cx="76" cy="25" r="2.8" fill="#CC142B" stroke="#FFFFFF" stroke-width="1"/>
    <circle cx="67" cy="46" r="3.1" fill="#CC142B" stroke="#FFFFFF" stroke-width="1"/>`,
  AQ: () => `
    <rect width="90" height="30" fill="#1B365D"/>
    <rect y="30" width="90" height="30" fill="#FFFFFF"/>
    <polygon points="45,10 62,30 45,50 28,30" fill="#FFFFFF"/>
    <polygon points="45,30 62,30 45,50 28,30" fill="#1B365D"/>`
};

export const SUPPORTED_FLAG_CODES = Object.keys(FLAG_RECIPES);

export function renderFlagSvg(code, className = 'flag-svg') {
  const upper = String(code || '').toUpperCase();
  const recipe = FLAG_RECIPES[upper];
  const inner = recipe
    ? recipe()
    : `<rect width="90" height="60" fill="#142952"/><circle cx="45" cy="30" r="14" fill="none" stroke="#D4AF37" stroke-width="2"/>`;
  return `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60" role="img" aria-label="Flag ${upper}">
    <defs><clipPath id="flagClip_${upper}"><rect width="90" height="60" rx="4"/></clipPath></defs>
    <g clip-path="url(#flagClip_${upper})">${inner}</g>
    <rect width="90" height="60" rx="4" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
  </svg>`;
}
