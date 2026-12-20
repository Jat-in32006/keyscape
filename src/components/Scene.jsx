export default function Scene() {
  return (
    <>
      <div className="ambient scene-left" aria-hidden="true">
        <svg viewBox="0 0 420 520" fill="none">
          <defs>
            <radialGradient id="warmOrb" cx="0.5" cy="0.5" r="0.5">
              <stop stopColor="#ffb44c" stopOpacity="0.34" />
              <stop offset="1" stopColor="#ffb44c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lampGlow" x1="0" y1="0" x2="0.8" y2="1">
              <stop stopColor="#ffd083" stopOpacity="0.38" />
              <stop offset="1" stopColor="#ffb248" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="shadeFill" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#6a4a1d" />
              <stop offset="1" stopColor="#2b1f0e" />
            </linearGradient>
            <linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#2e2416" stopOpacity="0.7" />
              <stop offset="1" stopColor="#0b1a16" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="385" r="230" fill="url(#warmOrb)" />
          <ellipse cx="146" cy="512" rx="82" ry="10" fill="#2b2215" opacity="0.85" />
          <path d="M146 510 L132 392 L108 258" stroke="#775529" strokeWidth="5" strokeLinecap="round" />
          <path d="M132 392 L168 510" stroke="#3e2d16" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <path d="M108 258 L52 318 L158 334 Z" fill="url(#shadeFill)" stroke="#d99a3c" strokeOpacity="0.4" />
          <path d="M62 320 L154 334 L288 520 L-46 520 Z" fill="url(#lampGlow)" opacity="0.42" />
          <ellipse cx="106" cy="324" rx="20" ry="8" fill="#ffd38c" opacity="0.6" />
          <rect x="0" y="472" width="420" height="48" fill="url(#floorFade)" />
          <path d="M0 472 H148" stroke="#c4883a" strokeOpacity="0.22" />
        </svg>
      </div>

      <div className="ambient scene-right" aria-hidden="true">
        <svg viewBox="0 0 460 400" fill="none">
          <defs>
            <radialGradient id="screenGlow" cx="0.5" cy="0.5" r="0.5">
              <stop stopColor="#3fe0c0" stopOpacity="0.24" />
              <stop offset="1" stopColor="#3fe0c0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="monitorFill" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#10322e" />
              <stop offset="1" stopColor="#081c19" />
            </linearGradient>
            <linearGradient id="deskTop" x1="0" y1="0" x2="1" y2="0">
              <stop stopColor="#193c36" stopOpacity="0.1" />
              <stop offset="0.5" stopColor="#2a5048" stopOpacity="0.65" />
              <stop offset="1" stopColor="#132f2b" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <ellipse cx="245" cy="190" rx="220" ry="170" fill="url(#screenGlow)" />
          <rect x="24" y="320" width="440" height="16" rx="4" fill="url(#deskTop)" />
          <rect x="62" y="326" width="10" height="74" fill="#0f2925" />
          <rect x="356" y="326" width="10" height="74" fill="#0f2925" />

          <rect x="26" y="154" width="196" height="132" rx="11" fill="url(#monitorFill)" stroke="#4e8b7f" strokeOpacity="0.35" />
          <rect x="34" y="162" width="180" height="112" rx="5" fill="#071b18" />
          <rect x="102" y="286" width="44" height="24" fill="#15352f" />
          <rect x="78" y="308" width="92" height="8" rx="4" fill="#214a42" />
          {[0, 1, 2, 3, 4, 5, 6].map((line) => (
            <g key={line}>
              <rect x="46" y={174 + line * 13} width={18 + ((line * 29) % 34)} height="4" rx="2" fill="#3fa892" opacity="0.55" />
              <rect x={70 + ((line * 29) % 34)} y={174 + line * 13} width={46 + ((line * 17) % 54)} height="4" rx="2" fill="#6fd3b9" opacity={0.34 + (line % 3) * 0.1} />
              {line % 2 === 0 && (
                <rect x={124 + ((line * 29) % 34)} y={174 + line * 13} width={28 + ((line * 13) % 30)} height="4" rx="2" fill="#e1ac58" opacity="0.45" />
              )}
            </g>
          ))}

          <rect x="238" y="120" width="204" height="144" rx="11" fill="url(#monitorFill)" stroke="#4e8b7f" strokeOpacity="0.35" />
          <rect x="246" y="128" width="188" height="124" rx="5" fill="#071b18" />
          <rect x="320" y="264" width="40" height="26" fill="#15352f" />
          <rect x="292" y="288" width="96" height="8" rx="4" fill="#214a42" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((line) => (
            <g key={line}>
              <rect x="258" y={140 + line * 13} width={14 + ((line * 23) % 30)} height="4" rx="2" fill="#3fa892" opacity="0.55" />
              <rect x={278 + ((line * 23) % 30)} y={140 + line * 13} width={38 + ((line * 31) % 72)} height="4" rx="2" fill="#76d9bf" opacity={0.34 + (line % 2) * 0.12} />
              {line % 3 === 0 && (
                <rect x={322 + ((line * 23) % 30)} y={140 + line * 13} width={26 + ((line * 11) % 34)} height="4" rx="2" fill="#e1ac58" opacity="0.42" />
              )}
            </g>
          ))}

          <rect x="218" y="312" width="58" height="10" rx="4" fill="#122f2a" />
          <ellipse cx="408" cy="306" rx="24" ry="8" fill="#123029" />
          <path d="M392 304 C386 280 388 262 398 250 C404 264 406 282 402 304 Z" fill="#1e5044" opacity="0.8" />
          <path d="M404 304 C404 274 414 254 430 244 C430 264 424 286 412 304 Z" fill="#2c6a59" opacity="0.75" />
          <path d="M398 304 C392 288 380 278 370 274 C378 288 386 298 392 306 Z" fill="#1a453c" opacity="0.8" />
        </svg>
      </div>
    </>
  );
}
