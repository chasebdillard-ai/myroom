/* ============ MyRoom procedural scenes & avatars ============ */
const Scenes = (() => {
  let uid = 0;

  const grain = (id) => `
    <filter id="gr${id}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .06 0"/>
    </filter>
    <rect width="900" height="1350" filter="url(#gr${id})" opacity=".5"/>`;

  const vig = `<radialGradient id="vg" cx="50%" cy="42%" r="75%">
      <stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".38"/>
    </radialGradient>`;

  const wrap = (id, inner, extraDefs='') => `
  <svg class="scene-svg" viewBox="0 0 900 1350" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>${extraDefs}${vig}</defs>
    ${inner}
    <rect width="900" height="1350" fill="url(#vg)"/>
    ${grain(id)}
  </svg>`;

  const scenes = {
    sunset(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="sk${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFC48C"/><stop offset=".38" stop-color="#FF7A7A"/>
          <stop offset=".62" stop-color="#D6456B"/><stop offset=".78" stop-color="#7A3D8F"/>
        </linearGradient>
        <linearGradient id="sea${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5B4A8F"/><stop offset=".3" stop-color="#2E3A6E"/><stop offset="1" stop-color="#101B3A"/>
        </linearGradient>
        <radialGradient id="sun${id}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#FFF3C4"/><stop offset=".55" stop-color="#FFE29A"/><stop offset="1" stop-color="#FFB35C"/>
        </radialGradient>
        <radialGradient id="glow${id}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#FFD9A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="820" fill="url(#sk${id})"/>
      <circle cx="450" cy="760" r="330" fill="url(#glow${id})"/>
      <circle cx="450" cy="790" r="118" fill="url(#sun${id})"/>
      <rect y="800" width="900" height="550" fill="url(#sea${id})"/>
      <g fill="#FFE9C9" opacity=".5">
        <rect x="330" y="830" width="240" height="4" rx="2"/><rect x="360" y="860" width="180" height="3" rx="1.5"/>
        <rect x="300" y="900" width="300" height="4" rx="2"/><rect x="380" y="945" width="140" height="3" rx="1.5"/>
        <rect x="250" y="1000" width="400" height="4" rx="2" opacity=".7"/><rect x="340" y="1060" width="220" height="3" rx="1.5"/>
        <rect x="200" y="1140" width="500" height="4" rx="2" opacity=".5"/>
      </g>
      <g fill="#141024">
        <path d="M0 1250 L900 1180 L900 1350 L0 1350 Z"/>
        <rect x="120" y="1050" width="16" height="220" rx="4"/>
        <rect x="260" y="1030" width="14" height="230" rx="4"/>
        <rect x="400" y="1014" width="12" height="236" rx="4"/>
        <rect x="560" y="1000" width="10" height="240" rx="4"/>
        <rect x="720" y="988" width="8" height="242" rx="3"/>
        <path d="M100 1066 L760 992 L760 1006 L100 1084 Z"/>
      </g>
      <g stroke="#0E0B1A" stroke-width="5" fill="none" stroke-linecap="round">
        <path d="M690 420 q10 -12 20 0 q10 -12 20 0"/>
        <path d="M640 380 q8 -10 16 0 q8 -10 16 0"/>
        <path d="M160 330 q9 -11 18 0 q9 -11 18 0"/>
      </g>`) },

    skate(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="sk2${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3B2A6B"/><stop offset=".42" stop-color="#B4478F"/>
          <stop offset=".66" stop-color="#FF8A5C"/><stop offset=".82" stop-color="#FFC06A"/>
        </linearGradient>
        <linearGradient id="gr2${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#463B4F"/><stop offset="1" stop-color="#211B29"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#sk2${id})"/>
      <circle cx="640" cy="700" r="120" fill="#FFE0A3" opacity=".9"/>
      <circle cx="640" cy="700" r="200" fill="#FFE0A3" opacity=".18"/>
      <g stroke="#1A1424" stroke-width="4" opacity=".85" fill="none">
        <path d="M0 560 Q450 590 900 540"/><path d="M0 520 Q450 556 900 498" opacity=".5"/>
      </g>
      <g fill="#1A1424">
        <rect x="80" y="500" width="10" height="120" rx="3"/><rect x="300" y="520" width="9" height="110" rx="3"/>
        <rect x="520" y="505" width="9" height="112" rx="3"/>
      </g>
      <path d="M0 1350 L0 980 Q160 880 330 960 Q420 1000 470 1060 L470 1350 Z" fill="url(#gr2${id})"/>
      <path d="M0 992 Q160 894 330 972 Q420 1012 468 1070" stroke="#FFD9A0" stroke-width="8" fill="none" opacity=".55"/>
      <g transform="translate(560,830) rotate(-14)">
        <rect x="0" y="0" width="150" height="12" rx="6" fill="#0E0B14"/>
        <circle cx="30" cy="18" r="9" fill="#0E0B14"/><circle cx="120" cy="18" r="9" fill="#0E0B14"/>
      </g>
      <g fill="#0E0B14">
        <path d="M410 1290 L900 1210 L900 1350 L410 1350 Z" opacity=".9"/>
        <rect x="700" y="1150" width="12" height="90" rx="4"/><rect x="790" y="1160" width="10" height="80" rx="4"/>
      </g>
      <path d="M120 1230 q14 -16 28 0 q14 -16 28 0" stroke="#0E0B14" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`) },

    paint(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="pt${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2A1745"/><stop offset=".55" stop-color="#5B2E86"/><stop offset="1" stop-color="#B4478F"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#pt${id})"/>
      <g stroke-linecap="round" fill="none">
        <path d="M-40 300 Q200 220 420 330 T980 380" stroke="#37E0C8" stroke-width="64" opacity=".85"/>
        <path d="M-30 520 Q220 440 460 560 T940 600" stroke="#FF5EA8" stroke-width="46" opacity=".8"/>
        <path d="M-40 760 Q240 700 480 800 T960 830" stroke="#FFD166" stroke-width="38" opacity=".75"/>
        <path d="M-20 980 Q260 920 500 1010 T940 1060" stroke="#7DB6E8" stroke-width="54" opacity=".7"/>
        <path d="M-30 1180 Q280 1120 520 1220 T960 1240" stroke="#F3EDFB" stroke-width="30" opacity=".5"/>
      </g>
      <g fill="#FFE9F4" opacity=".8">
        <circle cx="180" cy="430" r="8"/><circle cx="240" cy="470" r="5"/><circle cx="720" cy="340" r="7"/>
        <circle cx="660" cy="700" r="6"/><circle cx="300" cy="900" r="9"/><circle cx="800" cy="960" r="5"/>
        <circle cx="120" cy="1080" r="6"/><circle cx="640" cy="1150" r="7"/>
      </g>
      <g transform="rotate(-8 450 675)">
        <rect x="260" y="420" width="380" height="500" rx="10" fill="#FBF7F0" opacity=".92"/>
        <path d="M290 640 Q380 560 470 660 T610 700" stroke="#5B2E86" stroke-width="22" fill="none" opacity=".8"/>
        <path d="M300 760 Q400 700 480 780 T615 800" stroke="#FF5EA8" stroke-width="16" fill="none" opacity=".7"/>
      </g>`) },

    nightdrive(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="nd${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0A1030"/><stop offset=".5" stop-color="#1B2A62"/><stop offset=".75" stop-color="#3A2A6B"/>
        </linearGradient>
        <linearGradient id="rd${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#141126"/><stop offset="1" stop-color="#2A2440"/>
        </linearGradient>
        <radialGradient id="hl${id}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#FFE9B8"/><stop offset=".4" stop-color="#FFC96B" stop-opacity=".65"/><stop offset="1" stop-color="#FFC96B" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="900" fill="url(#nd${id})"/>
      <g fill="#fff" opacity=".7">
        <circle cx="120" cy="120" r="2.2"/><circle cx="260" cy="70" r="1.6"/><circle cx="430" cy="140" r="2"/>
        <circle cx="600" cy="90" r="1.4"/><circle cx="730" cy="160" r="2.4"/><circle cx="820" cy="60" r="1.6"/>
        <circle cx="80" cy="260" r="1.4"/><circle cx="530" cy="220" r="1.2"/><circle cx="340" cy="300" r="1.6"/>
      </g>
      <path d="M420 620 L480 620 L900 1350 L0 1350 Z" fill="url(#rd${id})"/>
      <g fill="#FFE9B8">
        <rect x="446" y="700" width="8" height="60" rx="4" opacity=".9"/>
        <rect x="443" y="820" width="14" height="90" rx="7" opacity=".8"/>
        <rect x="436" y="990" width="28" height="130" rx="12" opacity=".7"/>
        <rect x="420" y="1200" width="60" height="150" rx="20" opacity=".55"/>
      </g>
      <g>
        <circle cx="140" cy="560" r="72" fill="url(#hl${id})"/><circle cx="140" cy="560" r="10" fill="#FFE9B8"/>
        <rect x="136" y="570" width="8" height="330" fill="#0B0A18"/>
        <circle cx="760" cy="530" r="82" fill="url(#hl${id})"/><circle cx="760" cy="530" r="10" fill="#FFE9B8"/>
        <rect x="756" y="540" width="8" height="360" fill="#0B0A18"/>
      </g>
      <g opacity=".9">
        <path d="M0 1350 Q450 1150 900 1350" fill="#0B0A18"/>
        <path d="M60 1310 Q450 1140 840 1310" stroke="#37E0C8" stroke-width="4" fill="none" opacity=".5"/>
      </g>`) },

    band(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="bd${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#160B26"/><stop offset=".6" stop-color="#2A1240"/><stop offset="1" stop-color="#120A1F"/>
        </linearGradient>
        <linearGradient id="bm1${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#9C6BFF" stop-opacity=".55"/><stop offset="1" stop-color="#9C6BFF" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="bm2${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FF5EA8" stop-opacity=".5"/><stop offset="1" stop-color="#FF5EA8" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="bm3${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFD166" stop-opacity=".45"/><stop offset="1" stop-color="#FFD166" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#bd${id})"/>
      <g>
        <path d="M240 0 L360 0 L520 900 L120 900 Z" fill="url(#bm1${id})"/>
        <path d="M430 0 L520 0 L640 860 L330 860 Z" fill="url(#bm2${id})"/>
        <path d="M600 0 L700 0 L820 880 L520 880 Z" fill="url(#bm3${id})"/>
      </g>
      <g fill="#0C0714">
        <path d="M170 900 L230 900 L242 760 L218 760 Z"/>
        <rect x="150" y="760" width="90" height="26" rx="8"/>
        <circle cx="196" cy="716" r="20"/>
        <path d="M280 906 L360 906 L368 800 L296 800 Z"/>
        <circle cx="330" cy="768" r="18"/>
        <path d="M430 910 L520 910 L524 806 L438 806 Z"/>
        <circle cx="482" cy="776" r="17"/>
        <rect x="640" y="700" width="130" height="200" rx="10"/>
        <rect x="660" y="730" width="90" height="60" rx="6" fill="#1E1430"/>
        <circle cx="705" cy="760" r="18" fill="#2A1C42"/>
      </g>
      <g fill="#0A0512">
        <circle cx="60" cy="1180" r="46"/><circle cx="170" cy="1210" r="40"/><circle cx="270" cy="1175" r="44"/>
        <circle cx="380" cy="1215" r="38"/><circle cx="470" cy="1180" r="46"/><circle cx="580" cy="1212" r="40"/>
        <circle cx="680" cy="1178" r="45"/><circle cx="790" cy="1210" r="38"/><circle cx="870" cy="1180" r="46"/>
        <rect y="1210" width="900" height="140"/>
      </g>
      <g stroke="#FFD166" stroke-width="3" opacity=".8" fill="none">
        <path d="M150 330 q10 -14 20 0 q10 -14 20 0"/><path d="M760 300 q8 -12 16 0 q8 -12 16 0"/>
      </g>`) },

    desksetup(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="dk${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0B0A14"/><stop offset="1" stop-color="#191428"/>
        </linearGradient>
        <linearGradient id="mon${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0E2233"/><stop offset="1" stop-color="#123A55"/>
        </linearGradient>
        <linearGradient id="rgb${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#FF5EA8"/><stop offset=".33" stop-color="#9C6BFF"/><stop offset=".66" stop-color="#37E0C8"/><stop offset="1" stop-color="#FFD166"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#dk${id})"/>
      <ellipse cx="450" cy="690" rx="430" ry="300" fill="#1F6DB5" opacity=".12"/>
      <g>
        <rect x="180" y="330" width="540" height="330" rx="18" fill="#05050A" stroke="#2A2440" stroke-width="6"/>
        <rect x="200" y="350" width="500" height="290" rx="8" fill="url(#mon${id})"/>
        <g stroke="#37E0C8" stroke-width="5" opacity=".7" stroke-linecap="round">
          <path d="M240 400 h120"/><path d="M240 430 h200"/><path d="M240 460 h90"/>
          <path d="M240 490 h170"/><path d="M240 520 h240"/>
        </g>
        <g stroke="#FF5EA8" stroke-width="5" opacity=".6" stroke-linecap="round">
          <path d="M420 400 h80"/><path d="M480 430 h60"/>
        </g>
        <rect x="420" y="660" width="60" height="70" fill="#0A0912"/>
        <rect x="320" y="726" width="260" height="18" rx="9" fill="#171226"/>
        <rect x="150" y="760" width="600" height="10" rx="5" fill="url(#rgb${id})" opacity=".9"/>
        <rect x="150" y="770" width="600" height="4" fill="#000" opacity=".4"/>
        <rect x="150" y="774" width="600" height="150" fill="#0E0C18" opacity=".55"/>
        <g opacity=".35"><rect x="230" y="800" width="170" height="90" rx="10" fill="#171226"/>
        <rect x="500" y="810" width="110" height="60" rx="10" fill="#171226"/></g>
        <path d="M120 990 h660" stroke="url(#rgb${id})" stroke-width="6" opacity=".5"/>
        <ellipse cx="450" cy="1090" rx="330" ry="60" fill="url(#rgb${id})" opacity=".14"/>
      </g>
      <circle cx="800" cy="240" r="46" fill="#FFE9B8" opacity=".1"/>
      <circle cx="800" cy="240" r="14" fill="#FFE9B8" opacity=".5"/>`) },

    latte(){ const id=++uid; return wrap(id, `
      <defs>
        <radialGradient id="tb${id}" cx="50%" cy="40%" r="75%">
          <stop offset="0" stop-color="#C98A4B"/><stop offset="1" stop-color="#7A4E2A"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#tb${id})"/>
      <g opacity=".25" fill="#5C3A1E">
        <rect x="0" y="180" width="900" height="6"/><rect x="0" y="1180" width="900" height="6"/>
        <rect x="0" y="640" width="900" height="6"/>
      </g>
      <circle cx="450" cy="675" r="300" fill="#5C3A1E" opacity=".35"/>
      <circle cx="450" cy="675" r="290" fill="#F2E3D0"/>
      <circle cx="450" cy="675" r="235" fill="#D9C3A8"/>
      <circle cx="450" cy="675" r="210" fill="#C99B6B"/>
      <circle cx="450" cy="675" r="196" fill="#B37F52"/>
      <path d="M450 675 m-96 44 c-40 -60 10 -140 96 -140 c86 0 136 80 96 140 c-24 36 -72 40 -96 12 c-24 28 -72 24 -96 -12 z" fill="#F2E3D0" opacity=".92"/>
      <path d="M450 700 c-20 -34 -64 -40 -60 -70 c4 -26 40 -22 60 6 c20 -28 56 -32 60 -6 c4 30 -40 36 -60 70 z" fill="#C99B6B" opacity=".5"/>
      <g fill="#5C3A1E">
        <ellipse cx="160" cy="1040" rx="30" ry="20" transform="rotate(-18 160 1040)"/>
        <ellipse cx="190" cy="1080" rx="30" ry="20" transform="rotate(12 190 1080)"/>
        <ellipse cx="740" cy="320" rx="30" ry="20" transform="rotate(24 740 320)"/>
        <ellipse cx="710" cy="280" rx="30" ry="20" transform="rotate(-14 710 280)"/>
      </g>
      <path d="M120 830 q8 -12 16 0 q8 -12 16 0" stroke="#F2E3D0" stroke-width="5" fill="none" stroke-linecap="round" opacity=".4"/>`) },

    books(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="bk${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3A2438"/><stop offset="1" stop-color="#241A2E"/>
        </linearGradient>
        <radialGradient id="lamp${id}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#FFD9A0" stop-opacity=".5"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#bk${id})"/>
      <circle cx="720" cy="260" r="220" fill="url(#lamp${id})"/>
      <circle cx="720" cy="260" r="34" fill="#FFE9B8"/>
      <g fill="#1A1226">
        <rect x="0" y="470" width="900" height="26"/><rect x="0" y="860" width="900" height="26"/><rect x="0" y="1240" width="900" height="26"/>
      </g>
      <g>
        ${(()=>{let s='';const cols=['#B4478F','#37E0C8','#FFD166','#9C6BFF','#FF8A5C','#7DB6E8','#FF5EA8','#B4F461'];
          for(let r=0;r<3;r++){let x=60+r*14;const y=470+r*390-0;
            for(let i=0;i<14;i++){const w=22+((i*7+r*3)%16);const h=120+((i*13+r*5)%120);
              if(x>860)break;
              s+='<rect x="'+x+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" rx="4" fill="'+cols[(i+r*3)%cols.length]+'" opacity="'+(0.55+((i+r)%3)*0.15)+'"/>';
              s+='<rect x="'+(x+3)+'" y="'+(y-h+12)+'" width="'+(w-6)+'" height="3" rx="1.5" fill="#000" opacity=".25"/>';
              x+=w+6;}}
          return s;})()}
      </g>
      <g fill="#2A1C36">
        <path d="M160 860 q120 -60 260 0 l0 8 q-140 -56 -260 0 z"/>
      </g>
      <circle cx="300" cy="760" r="70" fill="#FFD9A0" opacity=".14"/>`) },

    disco(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="ds${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#170F2B"/><stop offset="1" stop-color="#0D0818"/>
        </linearGradient>
        <radialGradient id="ball${id}" cx="42%" cy="35%" r="65%">
          <stop offset="0" stop-color="#E8E4FF"/><stop offset=".55" stop-color="#8F86C9"/><stop offset="1" stop-color="#4B3E80"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#ds${id})"/>
      <g opacity=".5">
        <path d="M450 120 L140 1350 L-60 1350 Z" fill="#9C6BFF"/>
        <path d="M450 120 L760 1350 L960 1350 Z" fill="#FF5EA8"/>
        <path d="M450 120 L420 1350 L300 1350 Z" fill="#37E0C8" opacity=".7"/>
        <path d="M450 120 L520 1350 L660 1350 Z" fill="#FFD166" opacity=".6"/>
      </g>
      <g opacity=".14">
        <path d="M450 300 L90 1350 L810 1350 Z" fill="#fff"/>
      </g>
      <rect x="446" y="0" width="8" height="180" fill="#3A3560"/>
      <circle cx="450" cy="290" r="150" fill="url(#ball${id})"/>
      <g stroke="#2A2448" stroke-width="2" opacity=".7" fill="none">
        <circle cx="450" cy="290" r="150"/><ellipse cx="450" cy="290" rx="105" ry="150"/><ellipse cx="450" cy="290" rx="52" ry="150"/>
        <ellipse cx="450" cy="290" rx="150" ry="52"/><ellipse cx="450" cy="290" rx="150" ry="105"/>
        <path d="M300 290 h300 M322 220 h256 M322 360 h256"/>
      </g>
      <g fill="#fff" opacity=".9">
        <circle cx="150" cy="220" r="4"/><circle cx="260" cy="140" r="3"/><circle cx="700" cy="170" r="4"/>
        <circle cx="790" cy="300" r="3"/><circle cx="120" cy="420" r="3"/><circle cx="820" cy="500" r="4"/>
        <circle cx="90" cy="700" r="3"/><circle cx="810" cy="760" r="3"/><circle cx="200" cy="900" r="4"/>
        <circle cx="700" cy="1000" r="3"/><circle cx="360" cy="1120" r="3"/><circle cx="600" cy="1180" r="4"/>
      </g>
      <g fill="#0A0714">
        <circle cx="120" cy="1290" r="40"/><circle cx="230" cy="1316" r="34"/><circle cx="340" cy="1286" r="38"/>
        <circle cx="470" cy="1318" r="34"/><circle cx="580" cy="1288" r="40"/><circle cx="700" cy="1314" r="34"/>
        <circle cx="820" cy="1290" r="38"/><rect y="1316" width="900" height="60"/>
      </g>`) },

    clouds(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="cl${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5FA8E8"/><stop offset=".6" stop-color="#A8D4F5"/><stop offset="1" stop-color="#EAF4FC"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#cl${id})"/>
      <circle cx="680" cy="240" r="90" fill="#FFF6D8" opacity=".95"/>
      <circle cx="680" cy="240" r="160" fill="#FFF6D8" opacity=".3"/>
      <g fill="#fff" opacity=".92">
        <g><ellipse cx="230" cy="420" rx="120" ry="52"/><ellipse cx="330" cy="400" rx="90" ry="46"/><ellipse cx="150" cy="440" rx="80" ry="38"/></g>
        <g opacity=".85"><ellipse cx="600" cy="640" rx="150" ry="60"/><ellipse cx="720" cy="610" rx="100" ry="50"/><ellipse cx="490" cy="665" rx="90" ry="42"/></g>
        <g opacity=".95"><ellipse cx="260" cy="880" rx="170" ry="66"/><ellipse cx="420" cy="850" rx="110" ry="52"/><ellipse cx="110" cy="910" rx="100" ry="44"/></g>
        <g opacity=".8"><ellipse cx="680" cy="1090" rx="140" ry="56"/><ellipse cx="790" cy="1060" rx="90" ry="44"/></g>
      </g>
      <g transform="translate(560,420) rotate(18)">
        <path d="M0 -46 L34 0 L0 46 L-34 0 Z" fill="#FF5EA8"/>
        <path d="M0 -46 L34 0 L0 0 Z" fill="#FF7DBB"/>
        <path d="M0 46 q-60 40 -100 24 q30 -20 36 -44" stroke="#FF5EA8" stroke-width="5" fill="none"/>
      </g>
      <path d="M330 1220 q20 -24 40 0 q20 -24 40 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`) },

    campfire(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="cf${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0B0F2A"/><stop offset=".6" stop-color="#1B1B44"/><stop offset="1" stop-color="#241433"/>
        </linearGradient>
        <radialGradient id="fire${id}" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#FFE9A0"/><stop offset=".35" stop-color="#FFB347"/><stop offset=".7" stop-color="#FF6B3D" stop-opacity=".55"/><stop offset="1" stop-color="#FF6B3D" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#cf${id})"/>
      <g fill="#fff" opacity=".8">
        <circle cx="120" cy="160" r="2.4"/><circle cx="300" cy="90" r="1.6"/><circle cx="480" cy="150" r="2"/>
        <circle cx="640" cy="80" r="1.5"/><circle cx="800" cy="140" r="2.4"/><circle cx="220" cy="300" r="1.5"/>
        <circle cx="700" cy="280" r="1.8"/><circle cx="90" cy="420" r="1.4"/>
      </g>
      <g fill="#0A0714">
        <path d="M0 1350 L0 900 L120 760 L240 900 L240 1350 Z" opacity=".85"/>
        <path d="M240 1350 L240 860 L420 660 L560 860 L560 1350 Z"/>
        <path d="M-40 1350 L-40 1050 L60 980 L160 1050 L160 1350 Z" opacity=".7"/>
      </g>
      <g fill="#0E0A1A">
        <path d="M60 980 L420 660 L410 650 L50 970 Z"/>
      </g>
      <circle cx="700" cy="980" r="300" fill="url(#fire${id})" opacity=".55"/>
      <g transform="translate(700,1030)">
        <path d="M0 60 C-60 20 -30 -50 0 -110 C10 -60 40 -30 40 0 C58 -18 62 -40 60 -60 C90 -10 70 60 0 80 C-70 60 -80 -10 -60 -40 C-50 -16 -30 10 0 20 Z" fill="#FF7A3D"/>
        <path d="M0 50 C-36 24 -18 -26 0 -70 C6 -36 24 -16 24 6 C34 -8 36 -22 35 -34 C52 0 40 50 0 62 C-40 50 -46 0 -34 -18 C-28 -2 -16 14 0 20 Z" fill="#FFB347"/>
        <path d="M0 34 C-18 16 -8 -12 0 -34 C4 -16 12 -4 12 8 C18 0 18 -8 18 -14 C26 4 20 30 0 38 C-20 30 -22 2 -16 -8 C-12 2 -6 12 0 16 Z" fill="#FFE29A"/>
      </g>
      <g fill="#0A0714">
        <rect x="620" y="1090" width="160" height="22" rx="11" transform="rotate(-8 700 1100)"/>
        <rect x="620" y="1090" width="160" height="22" rx="11" transform="rotate(8 700 1100)"/>
      </g>
      <path d="M100 1240 q60 -20 120 0" stroke="#0E0A1A" stroke-width="6" fill="none" opacity=".5"/>`) },

    synthwave(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="sw${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1B0B33"/><stop offset=".45" stop-color="#5B1A6E"/><stop offset=".68" stop-color="#C13A6B"/><stop offset=".8" stop-color="#FF8A5C"/>
        </linearGradient>
        <linearGradient id="sn${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FFD166"/><stop offset="1" stop-color="#FF5EA8"/>
        </linearGradient>
      </defs>
      <rect width="900" height="760" fill="url(#sw${id})"/>
      <rect y="760" width="900" height="590" fill="#12081F"/>
      <circle cx="450" cy="700" r="180" fill="url(#sn${id})"/>
      <g fill="#12081F">
        <rect x="0" y="700" width="900" height="12"/><rect x="0" y="726" width="900" height="12"/>
        <rect x="0" y="752" width="900" height="12"/><rect x="0" y="778" width="900" height="12"/>
      </g>
      <g fill="#1B0B33" opacity=".85">
        <path d="M0 760 L140 620 L260 760 Z"/><path d="M220 760 L400 560 L600 760 Z"/><path d="M560 760 L720 600 L900 760 Z"/>
      </g>
      <g stroke="#FF5EA8" stroke-width="4" opacity=".85">
        <path d="M0 760 H900"/>
        <path d="M450 760 L450 1350"/><path d="M450 760 L230 1350"/><path d="M450 760 L670 1350"/>
        <path d="M450 760 L40 1350"/><path d="M450 760 L860 1350"/>
        <path d="M0 880 H900" opacity=".5"/><path d="M0 1010 H900" opacity=".6"/>
        <path d="M0 1160 H900" opacity=".7"/><path d="M0 1330 H900" opacity=".8"/>
      </g>
      <g fill="#fff" opacity=".8">
        <circle cx="140" cy="140" r="2"/><circle cx="300" cy="90" r="1.5"/><circle cx="520" cy="120" r="2"/><circle cx="720" cy="70" r="1.6"/><circle cx="820" cy="180" r="2"/>
      </g>`) },

    roomtour(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="rt${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5B2E86"/><stop offset="1" stop-color="#2A1745"/>
        </linearGradient>
        <linearGradient id="win${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0B1030"/><stop offset="1" stop-color="#2E3A6E"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#rt${id})"/>
      <g opacity=".12" fill="#fff">
        <circle cx="80" cy="1400" r="400"/><circle cx="820" cy="0" r="300"/>
      </g>
      <g>
        <rect x="540" y="220" width="280" height="330" rx="14" fill="url(#win${id})" stroke="#1B1229" stroke-width="14"/>
        <path d="M540 385 h280 M680 220 v330" stroke="#1B1229" stroke-width="10"/>
        <circle cx="630" cy="300" r="26" fill="#FFE9B8"/>
        <g fill="#fff" opacity=".8"><circle cx="720" cy="280" r="2"/><circle cx="760" cy="330" r="1.5"/><circle cx="600" cy="470" r="1.6"/></g>
      </g>
      <g>
        <path d="M40 200 Q450 340 880 190" stroke="#3A2A55" stroke-width="4" fill="none"/>
        ${(()=>{let s='';for(let i=0;i<14;i++){const t=i/13;const x=40+(880-40)*t;const y=200+140*Math.sin(Math.PI*t);
          s+=`<circle cx="${x.toFixed(1)}" cy="${(y+40).toFixed(1)}" r="7" fill="#FFE29A"/>
              <circle cx="${x.toFixed(1)}" cy="${(y+40).toFixed(1)}" r="16" fill="#FFE29A" opacity=".18"/>`;}
          return s;})()}
      </g>
      <g fill="#20163A">
        <rect x="60" y="640" width="360" height="420" rx="18"/>
        <rect x="80" y="662" width="320" height="376" rx="8" fill="#2A1C4C"/>
        <rect x="110" y="700" width="120" height="150" rx="6" fill="#B4478F" opacity=".7"/>
        <rect x="250" y="700" width="110" height="150" rx="6" fill="#37E0C8" opacity=".55"/>
        <rect x="110" y="880" width="250" height="120" rx="6" fill="#FFD166" opacity=".4"/>
      </g>
      <g>
        <rect x="520" y="640" width="320" height="170" rx="16" fill="#3A2A55"/>
        <rect x="540" y="664" width="280" height="60" rx="8" fill="#FBF7F0" opacity=".85"/>
        <rect x="560" y="680" width="180" height="8" rx="4" fill="#5B2E86" opacity=".5"/>
        <rect x="560" y="696" width="120" height="8" rx="4" fill="#B4478F" opacity=".4"/>
        <circle cx="770" cy="694" r="16" fill="#FFD166"/>
      </g>
      <g>
        <rect x="560" y="860" width="240" height="260" rx="18" fill="#241A3E"/>
        <rect x="580" y="880" width="200" height="60" rx="10" fill="#FBF7F0" opacity=".9"/>
        <rect x="600" y="894" width="140" height="10" rx="5" fill="#7B4DFF" opacity=".5"/>
        <rect x="580" y="960" width="200" height="120" rx="10" fill="#2E2150"/>
        <path d="M580 1040 q100 -70 200 0" stroke="#FF5EA8" stroke-width="6" fill="none" opacity=".6"/>
      </g>
      <rect y="1180" width="900" height="170" fill="#1B1229"/>
      <rect x="0" y="1180" width="900" height="10" fill="#FF5EA8" opacity=".28"/>`) },

    playlist(){ const id=++uid; return wrap(id, `
      <defs>
        <linearGradient id="pl${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1F6DB5"/><stop offset=".55" stop-color="#5B2E86"/><stop offset="1" stop-color="#B4478F"/>
        </linearGradient>
        <linearGradient id="cass${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#F3F0EE"/><stop offset="1" stop-color="#C9C6C5"/>
        </linearGradient>
      </defs>
      <rect width="900" height="1350" fill="url(#pl${id})"/>
      <circle cx="740" cy="240" r="180" fill="#fff" opacity=".08"/>
      <circle cx="140" cy="1180" r="260" fill="#fff" opacity=".06"/>
      <g transform="translate(450,675) rotate(-6)">
        <rect x="-330" y="-210" width="660" height="420" rx="26" fill="url(#cass${id})" stroke="#9B9897" stroke-width="4"/>
        <rect x="-260" y="-130" width="520" height="180" rx="14" fill="#FBF7F0"/>
        <circle cx="-110" cy="-40" r="64" fill="#3A3540"/><circle cx="-110" cy="-40" r="26" fill="#E9E6E4"/>
        <circle cx="110" cy="-40" r="64" fill="#3A3540"/><circle cx="110" cy="-40" r="26" fill="#E9E6E4"/>
        <path d="M-110 -40 L110 -40" stroke="#2A2530" stroke-width="10"/>
        <rect x="-260" y="90" width="300" height="14" rx="7" fill="#B4478F" opacity=".6"/>
        <rect x="-260" y="118" width="200" height="10" rx="5" fill="#5B2E86" opacity=".4"/>
        <circle cx="270" cy="110" r="20" fill="#FFD166"/>
      </g>
      <g fill="#fff" opacity=".9" transform="translate(120,180)">
        <path d="M0 60 A22 22 0 1 0 22 82 V20 L78 6 V68 A22 22 0 1 0 100 90 V-14 L0 10 Z"/>
      </g>`) },
  };

  function make(kind){ return (scenes[kind] || scenes.sunset)(); }

  /* ---------- avatars (procedural SVG data URIs) ---------- */
  const palettes = {
    me:['#7B4DFF','#B4478F','🎧'], chase:['#FFD166','#8A5A00','👑'], zoe:['#FF5EA8','#FFB84D','🎨'], dev:['#2E85CE','#37E0C8','💻'],
    kayla:['#37B7E0','#7DB6E8','🌊'], marcus:['#FF8A5C','#D6456B','🎸'], nia:['#9C6BFF','#B4478F','📚'],
    theo:['#C98A4B','#FFD166','☕'], sam:['#3ECB8F','#37E0C8','🛹'], june:['#5B2E86','#9C6BFF','🌙'],
    priya:['#FF5EA8','#9C6BFF','🪩'],
  };
  function avatar(id, size='100%'){
    const [a,b,emoji] = palettes[id] || ['#1F6DB5','#9C6BFF','🙂'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="100" height="100" rx="50" fill="url(#g)"/>
      <circle cx="24" cy="20" r="34" fill="#fff" opacity=".14"/>
      <text x="50" y="50" font-size="44" text-anchor="middle" dominant-baseline="central">${emoji}</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  return {make, avatar};
})();
