// Hand-built SVG previews for the workspace cards. Each one uses the real
// scene palette so cards and 3D scenes share the same mood.
function Scene({ id, c }) {
  const { accent, light, mid, deep } = c;
  switch (id) {
    case 'bedroom':
      return (
        <>
          <rect x="26" y="24" width="88" height="74" rx="4" fill="#163447" stroke={accent} strokeOpacity=".45" strokeWidth="3" />
          <circle cx="88" cy="50" r="12" fill={light} opacity=".9" />
          <path d="M26 68 Q58 50 80 64 T114 58 V98 H26Z" fill={deep} opacity=".55" />
          <path d="M70 24 V98 M26 61 H114" stroke={accent} strokeOpacity=".35" strokeWidth="3" />
          <rect x="196" y="118" width="104" height="52" rx="10" fill={light} opacity=".88" />
          <rect x="206" y="112" width="36" height="18" rx="7" fill="#fff" opacity=".8" />
          <rect x="196" y="140" width="104" height="30" rx="9" fill={darkMix(mid, deep)} />
          <rect x="188" y="104" width="10" height="66" rx="4" fill={mid} />
          <rect x="298" y="104" width="10" height="66" rx="4" fill={mid} />
          <path d="M160 156 V92" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <path d="M140 96 L160 74 L180 96Z" fill={accent} />
          <circle cx="160" cy="100" r="7" fill={light} />
          <circle cx="152" cy="94" r="22" fill={accent} opacity=".2" />
          <rect x="0" y="166" width="320" height="24" fill={deep} opacity=".8" />
          <path d="M238 132 q-10 -26 6 -38 q8 14 2 38 Z" fill="#57a883" opacity=".9" />
        </>
      );
    case 'lakeside':
      return (
        <>
          <circle cx="236" cy="54" r="24" fill={accent} opacity=".9" />
          <circle cx="236" cy="54" r="40" fill={accent} opacity=".18" />
          <path d="M0 112 L56 66 L104 108 L152 72 L212 112 L268 78 L320 108 V134 H0Z" fill={mid} />
          <path d="M56 66 L76 84 L58 86 L42 82Z M268 78 L286 92 L266 94 L252 88Z" fill={light} opacity=".55" />
          <rect x="0" y="118" width="320" height="72" fill={deep} />
          <rect x="0" y="126" width="320" height="64" fill="#1f586a" opacity=".75" />
          {[136, 150, 164, 178].map((y, i) => (
            <path key={y} d={`M${20 + i * 26} ${y} H${130 + i * 22}`} stroke={light} strokeOpacity={0.34 - i * 0.06} strokeWidth="2.5" strokeLinecap="round" />
          ))}
          <rect x="22" y="116" width="146" height="12" rx="3" fill="#9a7b5b" />
          <rect x="36" y="128" width="8" height="48" fill="#5f4a38" />
          <rect x="146" y="128" width="8" height="48" fill="#5f4a38" />
          <path d="M74 116 V74 M60 92 L74 62 L88 92Z" fill="#2c6656" />
          <path d="M222 118 q20 -54 42 -4 q-22 12 -42 4Z" fill="#0c2733" opacity=".85" />
        </>
      );
    case 'cabin':
      return (
        <>
          <path d="M0 122 L44 82 L82 122Z M238 122 L278 78 L320 122Z" fill={mid} opacity=".7" />
          <path d="M84 144 V72 L160 28 L236 72 V144Z" fill={deep} />
          <path d="M68 82 L160 22 L252 82 L236 90 L160 42 L84 90Z" fill={light} opacity=".75" />
          <line x1="160" y1="28" x2="160" y2="144" stroke={mid} strokeWidth="2" opacity=".5" />
          <rect x="132" y="84" width="52" height="42" rx="3" fill={accent} />
          <path d="M158 84 V126 M132 105 H184" stroke={deep} strokeWidth="4" />
          <circle cx="158" cy="106" r="34" fill={accent} opacity=".22" />
          <rect x="104" y="144" width="112" height="16" rx="3" fill={mid} />
          {[26, 54, 88, 240, 282, 304].map((x, i) => (
            <circle key={x} cx={x} cy={26 + ((i * 23) % 52)} r={i % 3 === 0 ? 2.4 : 1.6} fill="#fff" opacity=".7" />
          ))}
          <rect x="0" y="156" width="320" height="34" fill={light} opacity=".25" />
        </>
      );
    case 'cafe':
      return (
        <>
          <rect x="0" y="0" width="320" height="190" fill={deep} />
          <rect x="22" y="30" width="112" height="86" rx="4" fill="#1c3444" stroke={light} strokeOpacity=".55" strokeWidth="4" />
          <path d="M78 30 V116 M22 74 H134" stroke={light} strokeOpacity=".4" strokeWidth="3" />
          {[38, 52, 66, 86, 104].map((x, i) => (
            <line key={x} x1={x} y1={40 + i * 5} x2={x - 6} y2={62 + i * 7} stroke="#b9d9ee" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
          ))}
          <rect x="154" y="36" width="144" height="12" rx="5" fill="#8a5a36" />
          <rect x="168" y="48" width="100" height="44" rx="4" fill="#13211d" stroke={accent} strokeOpacity=".5" strokeWidth="2" />
          <path d="M180 60 H230 M180 70 H252 M180 80 H220" stroke={light} strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
          {[54, 102, 166, 224, 272].map((x, i) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2={34 + (i % 2) * 8} stroke="#2d2018" strokeWidth="2" />
              <path d={`M${x - 16} ${46 + (i % 2) * 8} L${x} ${28 + (i % 2) * 8} L${x + 16} ${46 + (i % 2) * 8}Z`} fill={accent} />
              <circle cx={x} cy={48 + (i % 2) * 8} r="15" fill={accent} opacity=".22" />
            </g>
          ))}
          <rect x="0" y="132" width="320" height="58" fill="#3d2619" />
          <rect x="0" y="126" width="320" height="10" rx="4" fill={light} opacity=".82" />
          <rect x="116" y="110" width="42" height="20" rx="6" fill={light} opacity=".85" />
          <path d="M158 114 q12 2 0 12" stroke={light} strokeWidth="4" fill="none" />
          <path d="M132 104 q4 -8 0 -14 M144 104 q4 -8 0 -14" stroke={light} strokeOpacity=".4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      );
    case 'mountain':
      return (
        <>
          <circle cx="86" cy="50" r="22" fill={accent} />
          <circle cx="86" cy="50" r="40" fill={accent} opacity=".2" />
          <path d="M0 150 L54 78 L96 116 L154 44 L230 126 L268 88 L320 140 V190 H0Z" fill={mid} />
          <path d="M154 44 L176 72 L164 78 L152 68 L140 80 L128 72Z" fill={light} opacity=".9" />
          <path d="M54 78 L70 98 L58 102 L44 94 L34 100Z" fill={light} opacity=".72" />
          <path d="M268 88 L282 106 L270 110 L258 102 L246 110Z" fill={light} opacity=".72" />
          <path d="M0 168 Q80 146 160 166 T320 160 V190 H0Z" fill={deep} />
          <path d="M100 160 V126 H252 V160Z" fill="#8b6b4d" opacity=".9" />
          <path d="M132 126 V88 H220 V126Z" fill={light} opacity=".16" stroke={light} strokeOpacity=".5" strokeWidth="2" />
          <path d="M124 112 Q176 98 228 110" stroke={accent} strokeWidth="3" fill="none" />
        </>
      );
    case 'beach':
      return (
        <>
          <circle cx="238" cy="68" r="28" fill={accent} />
          <circle cx="238" cy="68" r="48" fill={accent} opacity=".22" />
          <rect x="0" y="104" width="320" height="44" fill={mid} />
          <rect x="0" y="126" width="320" height="22" fill={deep} opacity=".6" />
          {[118, 134, 150, 166, 184].map((y, i) => (
            <path key={y} d={`M${30 + i * 22} ${y} q20 -8 44 0 t44 0`} stroke={light} strokeOpacity={0.55 - i * 0.07} strokeWidth="2.5" fill="none" />
          ))}
          <path d="M0 148 Q80 130 160 146 T320 142 V190 H0Z" fill={light} opacity=".9" />
          <path d="M48 142 Q54 86 76 52" stroke="#6b4d37" strokeWidth="9" fill="none" strokeLinecap="round" />
          <g fill="#2e7c60">
            <path d="M76 52 Q110 34 132 54 Q104 54 76 56Z" />
            <path d="M76 52 Q46 26 20 46 Q50 48 76 56Z" />
            <path d="M76 52 Q104 14 138 26 Q104 34 78 54Z" />
            <path d="M76 52 Q44 12 16 24 Q48 36 74 54Z" />
            <path d="M76 52 Q92 78 120 84 Q100 62 80 54Z" />
          </g>
          <path d="M78 140 q-2 -30 30 -46 q36 10 62 28 q-20 28 -60 30 q-24 0 -32 -12Z" fill="#0f3f58" transform="rotate(8 120 125)" />
        </>
      );
    case 'garden':
      return (
        <>
          <circle cx="248" cy="46" r="20" fill={light} opacity=".55" />
          <path d="M0 118 Q70 92 140 112 T320 104 V190 H0Z" fill={mid} />
          <ellipse cx="154" cy="146" rx="122" ry="30" fill="#1e5b5a" />
          <ellipse cx="154" cy="142" rx="108" ry="22" fill="#2f7b76" opacity=".75" />
          <path d="M92 146 q14 -8 28 0 M168 152 q14 -8 28 0" stroke={light} strokeOpacity=".4" strokeWidth="2.5" fill="none" />
          <g fill="#c94a32">
            <rect x="226" y="62" width="8" height="82" rx="3" />
            <rect x="282" y="62" width="8" height="82" rx="3" />
            <rect x="212" y="62" width="92" height="9" rx="4" />
            <rect x="204" y="52" width="108" height="11" rx="5" />
            <rect x="218" y="82" width="66" height="7" rx="3" />
          </g>
          <path d="M76 144 Q74 86 92 54" stroke="#7a8e4e" strokeWidth="6" fill="none" />
          <g fill="#98ad5b">
            <ellipse cx="64" cy="88" rx="20" ry="5" transform="rotate(-24 64 88)" />
            <ellipse cx="102" cy="94" rx="20" ry="5" transform="rotate(22 102 94)" />
            <ellipse cx="68" cy="60" rx="20" ry="5" transform="rotate(-34 68 60)" />
            <ellipse cx="108" cy="66" rx="20" ry="5" transform="rotate(32 108 66)" />
          </g>
          <circle cx="40" cy="86" r="28" fill="#c14c34" />
          <circle cx="64" cy="64" r="24" fill="#e0783e" opacity=".9" />
          <rect x="34" y="96" width="8" height="38" rx="3" fill="#4b3323" />
          <rect x="184" y="122" width="22" height="26" rx="3" fill={light} opacity=".75" />
          <path d="M180 122 L195 108 L210 122Z" fill="#59605d" />
          <rect x="190" y="148" width="10" height="20" fill="#59605d" />
        </>
      );
    case 'office':
      return (
        <>
          <rect x="0" y="0" width="320" height="190" fill="#0f1f2b" />
          {[[20, 74], [58, 48], [98, 92], [140, 62], [182, 106], [222, 70], [262, 52], [294, 90]].map(([x, h], i) => (
            <g key={x}>
              <rect x={x} y={130 - h} width={30} height={h} fill={i % 2 ? '#244558' : '#1a3547'} />
              {Array.from({ length: Math.floor(h / 16) }).map((_, r) => (
                <rect key={r} x={x + 5} y={130 - h + 8 + r * 15} width="20" height="3" fill={i % 3 === 0 ? accent : '#6ea4bf'} opacity=".5" />
              ))}
            </g>
          ))}
          {[40, 92, 144, 196, 248, 300].map((x) => (
            <line key={x} x1={x} y1="10" x2={x} y2="150" stroke="#d7e8ef" strokeOpacity=".2" strokeWidth="3" />
          ))}
          <line x1="0" y1="96" x2="320" y2="96" stroke="#d7e8ef" strokeOpacity=".2" strokeWidth="3" />
          <rect x="0" y="142" width="320" height="48" fill="#d9e2df" opacity=".9" />
          <rect x="96" y="116" width="128" height="10" rx="4" fill="#fff" />
          <rect x="110" y="126" width="12" height="30" fill="#45545c" />
          <rect x="198" y="126" width="12" height="30" fill="#45545c" />
          <rect x="140" y="84" width="44" height="30" rx="4" fill="#0d1820" stroke={light} strokeOpacity=".6" strokeWidth="2" />
          <path d="M148 92 H172 M148 100 H166" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          <path d="M262 92 q-10 -30 8 -44 q10 16 4 44Z" fill="#4f9a7e" />
        </>
      );
    case 'library':
      return (
        <>
          <rect x="0" y="0" width="320" height="190" fill="#1b120c" />
          <path d="M118 144 V52 Q160 10 202 52 V144Z" fill="#1e3a52" stroke="#7d5836" strokeWidth="7" />
          <circle cx="174" cy="46" r="13" fill={light} opacity=".76" />
          <path d="M160 44 V144 M118 82 H202" stroke="#7d5836" strokeWidth="5" />
          {[24, 64, 226, 266].map((x) => (
            <g key={x}>
              <rect x={x} y="24" width="38" height="126" rx="2" fill="#3f2a1a" stroke="#6f4a2e" strokeWidth="3" />
              {[32, 66, 100, 134].map((y) => (
                <g key={y}>
                  <rect x={x + 3} y={y - 18} width="32" height="14" fill="#553a24" />
                  {[0, 1, 2, 3, 4].map((b) => (
                    <rect key={b} x={x + 5 + b * 6} y={y - 20 - (b % 2) * 5} width="4.5" height={10 + (b % 2) * 5} fill={[accent, light, '#8a4a3a', '#3c6b7a', '#6c8a5a'][(b + Math.floor(x / 10)) % 5]} opacity=".8" />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <rect x="0" y="150" width="320" height="40" fill="#2e1d12" />
          <rect x="84" y="132" width="152" height="12" rx="4" fill="#8b5e3c" />
          <rect x="96" y="144" width="10" height="30" fill="#4d3220" />
          <rect x="214" y="144" width="10" height="30" fill="#4d3220" />
          <circle cx="160" cy="20" r="8" fill={accent} />
          <path d="M118 20 H202" stroke={accent} strokeWidth="3" />
          <circle cx="160" cy="22" r="24" fill={accent} opacity=".18" />
        </>
      );
    case 'cyberpunk':
      return (
        <>
          <rect x="0" y="0" width="320" height="190" fill="#070818" />
          {[[16, 84], [48, 56], [84, 100], [122, 70], [158, 110], [198, 62], [232, 92], [270, 48], [300, 76]].map(([x, h], i) => (
            <g key={x}>
              <rect x={x} y={150 - h} width={26} height={h} fill={i % 2 ? '#181a3f' : '#10112b'} />
              {Array.from({ length: Math.floor(h / 14) }).map((_, r) => (
                <rect key={r} x={x + 4} y={150 - h + 7 + r * 13} width={i % 2 ? 6 : 18} height="3" fill={i % 2 ? '#39e6ff' : '#ff3fa4'} opacity=".75" />
              ))}
            </g>
          ))}
          <rect x="122" y="34" width="104" height="30" rx="4" fill="#0a0b1e" stroke="#ff3fa4" strokeWidth="2" />
          <text x="174" y="54" textAnchor="middle" fill="#ff7ac8" fontSize="15" fontFamily="Inter, sans-serif" fontWeight="800">KEY//SCAPE</text>
          <rect x="24" y="22" width="58" height="74" rx="3" fill="#090a1c" stroke="#39e6ff" strokeWidth="2" />
          <text x="53" y="44" textAnchor="middle" fill="#7ef1ff" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="800">N</text>
          <text x="53" y="60" textAnchor="middle" fill="#7ef1ff" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="800">E</text>
          <text x="53" y="76" textAnchor="middle" fill="#7ef1ff" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="800">O</text>
          <text x="53" y="92" textAnchor="middle" fill="#7ef1ff" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="800">N</text>
          <rect x="0" y="150" width="320" height="40" fill="#0c0e22" />
          <path d="M0 166 H320" stroke="#39e6ff" strokeOpacity=".5" strokeWidth="2" />
          <ellipse cx="98" cy="172" rx="44" ry="6" fill="#ff3fa4" opacity=".25" />
          <ellipse cx="224" cy="170" rx="52" ry="6" fill="#39e6ff" opacity=".25" />
          <rect x="114" y="120" width="92" height="10" rx="3" fill="#24264a" />
          <rect x="118" y="122" width="84" height="3" fill="#39e6ff" />
          <rect x="130" y="92" width="28" height="24" rx="3" fill="#0d1028" stroke="#39e6ff" strokeOpacity=".55" strokeWidth="2" />
          <rect x="164" y="96" width="28" height="22" rx="3" fill="#0d1028" stroke="#ff3fa4" strokeOpacity=".6" strokeWidth="2" />
        </>
      );
    default:
      return <rect x="0" y="0" width="320" height="190" fill={mid} />;
  }
}

function darkMix(a, b) {
  return a === b ? a : b;
}

export default function WorkspacePreview({ workspace }) {
  const [deep, mid, accent, light] = workspace.palette;
  const gid = `ws-preview-${workspace.id}`;
  return (
    <div className="ws-preview">
      <svg viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={deep} />
            <stop offset="0.58" stopColor={mid} />
            <stop offset="1" stopColor={accent} />
          </linearGradient>
        </defs>
        <rect width="320" height="190" fill={`url(#${gid})`} />
        <Scene id={workspace.id} c={{ deep, mid, accent, light }} />
        <rect width="320" height="190" fill="url(#ws-vignette)" />
        <defs>
          <radialGradient id="ws-vignette" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.42" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}
