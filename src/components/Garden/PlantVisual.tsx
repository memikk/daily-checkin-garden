import React, { useMemo } from 'react';

interface PlantVisualProps {
    plantId: number;
    growthStage: number; // 1=seed 2=sprout 3=young 4=mature
    className?: string;
    isNight?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

function useVariation(plantId: number, growthStage: number) {
    return useMemo(() => ({
        swayDelay: `${((plantId * 0.37 + growthStage * 0.19) % 2).toFixed(2)}s`,
        swayDuration: `${(2.8 + plantId * 0.22).toFixed(2)}s`,
        sparkleDelay: `${(plantId * 0.6).toFixed(2)}s`,
    }), [plantId, growthStage]);
}

const P = 3;

function Grid({ rows, palette }: { rows: string[]; palette: Record<string, string> }) {
    const els: React.ReactElement[] = [];
    rows.forEach((row, ri) => {
        [...row].forEach((ch, ci) => {
            const color = palette[ch];
            if (color) {
                els.push(
                    <rect
                        key={`${ri}-${ci}`}
                        x={ci * P}
                        y={ri * P}
                        width={P}
                        height={P}
                        fill={color}
                        shapeRendering="crispEdges"
                    />
                );
            }
        });
    });
    return <>{els}</>;
}

function PixelSprite({ rows, palette }: { rows: string[]; palette: Record<string, string> }) {
    const h = rows.length;
    const w = Math.max(...rows.map(r => r.length));
    return (
        <svg
            width={w * P}
            height={h * P}
            viewBox={`0 0 ${w * P} ${h * P}`}
            style={{ imageRendering: 'pixelated', display: 'block', overflow: 'visible' }}
        >
            <Grid rows={rows} palette={palette} />
        </svg>
    );
}

const pad = (arr: string[]) => arr.map(r => r.padEnd(24, ' ').slice(0, 24));

// 1. SUNFLOWER (plantId 1)
const sunflower = {
    palette: {
        'y': '#fde047', 'Y': '#fbbf24', 'o': '#d97706',
        'C': '#451a03', 'c': '#78350f', '!': '#fef3c7',
        'k': '#14532d', 'K': '#16a34a', 'G': '#4ade80',
        'L': '#22c55e', 'l': '#166534',
    },
    stages: {
        2: [
            '            Kk          ',
            '           lKk          ',
            '           lKk          ',
            '           lKk          ',
            '           lKk          ',
            '           kKk          ',
            '     GGL   kKk          ',
            '    GG!!G  kKk   LG     ',
            '    lG!!LL kKk G!!GG    ',
            '     lGGLL kKk LL!!Gl   ',
            '       lL  kKk LLGGl    ',
            '           kKk  Ll      ',
            '           kKk          ',
            '           kKk          ',
        ],
        3: [
            '          !yYy!         ',
            '        !yYoyoYy!       ',
            '      !yYooCcCooYy!     ',
            '     !YyooCcccCooYy!    ',
            '    !YooCc!!!!cCooY!    ',
            '    !YooCccCCccCooY!    ',
            '     !YyooCcccCooYy!    ',
            '      !yYooCcCooYy!     ',
            '        !yYoyoYy!       ',
            '          !yYy!         ',
            '            Kk          ',
            '           lKk          ',
            '     GGL   lKk          ',
            '    GG!!G  lKk          ',
            '    lG!!LL lKk          ',
            '     lGGLL kKk   LG     ',
            '       lL  kKk G!!GG    ',
            '           kKk LL!!Gl   ',
            '           kKk LLGGl    ',
            '           kKk  Ll      ',
            '           kKk          ',
            '           kKk          ',
        ],
        4: [
            '          !yYy!         ',
            '        !yYoyoYy!       ',
            '      !yYooCcCooYy!     ',
            '     !YyooCcccCooYy!    ',
            '    !YooCccCCccCooY!    ',
            '    yyoCcC!!!!CcCoyy    ',
            '    YooCcC!!!!CcCooY    ',
            '    !YooCccCCccCooY!    ',
            '     !YyooCcccCooYy!    ',
            '      !yYooCcCooYy!     ',
            '        !yYoyoYy!       ',
            '          !yYy!         ',
            '            Kk          ',
            '           lKk          ',
            '     GGL   lKk          ',
            '    GG!!G  lKk          ',
            '    lG!!LL lKk          ',
            '     lGGLL kKk   LG     ',
            '       lL  kKk G!!GG    ',
            '           kKk LL!!Gl   ',
            '           kKk LLGGl    ',
            '           kKk  Ll      ',
            '           kKk          ',
            '           kKk          ',
        ],
    }
};

// 2. LAVENDER (plantId 2)
const lavender = {
    palette: {
        'v': '#7c3aed', 'V': '#8b5cf6', 'p': '#a78bfa', 'P': '#c4b5fd', '!': '#ede9fe',
        'k': '#166534', 'K': '#15803d', 'L': '#4ade80', 'l': '#16a34a',
    },
    stages: {
        2: [
            '        vV              ',
            '        Vp              ',
            '        vV              ',
            '        kK              ',
            '        kK              ',
            '  lLk   kK   kLl        ',
            '   ll   kK   ll         ',
            '        kK              ',
            '        kK              ',
            '        kK              ',
            '        kK              ',
            '        kK              ',
        ],
        3: [
            '        !P              ',
            '        vV       P!     ',
            '        Vp       pV     ',
            '        vV       Vv     ',
            '        Vp       Vp     ',
            '   pV   vV       vV     ',
            '   Vv   Vp  pV   Vp     ',
            '   Vp   vV  Vv   vV     ',
            '   vV   Vp  Vp   Vp     ',
            '   Vp   vV  vV   vV     ',
            '   kK   kK  Vp   kK     ',
            '  lLk   kK  vV   kLl    ',
            '   ll   kK  kK   ll     ',
            '        kK  kK          ',
            '        kK lLlkK        ',
            '        kK  ll kK       ',
            '        kK     kK       ',
            '        kK     kK       ',
            '        kK     kK       ',
        ],
        4: [
            '        !P              ',
            '        Vp              ',
            '        vV       P!     ',
            '        Vp       pV     ',
            '        vV       Vv     ',
            '   !P   Vp       Vp     ',
            '   pV   vV  !P   vV     ',
            '   Vv   Vp  pV   Vp     ',
            '   Vp   vV  Vv   vV     ',
            '   vV   Vp  Vp   Vp     ',
            '   Vp   vV  vV   vV     ',
            '   kK   kK  Vp   kK     ',
            '  lLk   kK  vV   kLl    ',
            '   ll   kK  kK   ll     ',
            '        kK  kK          ',
            '        kK lLlkK        ',
            '        kK  ll kK       ',
            '        kK     kK       ',
            '        kK     kK       ',
            '        kK     kK       ',
        ],
    }
};

// 3. BAMBOO (plantId 3)
const bamboo = {
    palette: {
        'b': '#166534', 'B': '#15803d', 'n': '#14532d', 'N': '#064e3b',
        'L': '#4ade80', 'l': '#16a34a', '!': '#bbf7d0', 'G': '#86efac',
    },
    stages: {
        2: [
            '              bB        ',
            '              nN        ',
            '              bB        ',
            '              bB        ',
            '              bB        ',
            '              nN        ',
            '              bB        ',
            '              bB        ',
            '              nN        ',
            '              bB        ',
            '              bB        ',
            '              bB        ',
        ],
        3: [
            '              bB        ',
            '              nN        ',
            '              bB !GLl   ',
            '              bBGll     ',
            '              bBl       ',
            '              bB        ',
            '      L!Gl    nN        ',
            '       Lll    bB        ',
            '        l     bB        ',
            '              bB        ',
            '              nN        ',
            '              bB !GLl   ',
            '              bBGll     ',
            '              bBl       ',
            '              nN        ',
            '              bB        ',
            '              bB        ',
            '              bB        ',
        ],
        4: [
            '      lLG!    bB        ',
            '       llG    bB        ',
            '        l     bB        ',
            '              nN        ',
            '              bB  !GLl  ',
            '              bB Gll    ',
            '              bB l      ',
            '              bB        ',
            '      L!GL    nN        ',
            '       Gll    bB        ',
            '        l     bB        ',
            '              bB        ',
            '              nN        ',
            '              bB   L!GL ',
            '              bB  Gll   ',
            '              bB  l     ',
            '      lLG!    nN        ',
            '       llG    bB        ',
            '        l     bB        ',
            '              bB        ',
            '              nN        ',
            '              bB        ',
            '              bB        ',
            '              bB        ',
        ]
    }
};

// 4. FERN (plantId 4)
const fern = {
    palette: {
        'f': '#6ee7b7', 'F': '#34d399', 'e': '#10b981', 'E': '#059669',
        'r': '#065f46', 'R': '#047857', 't': '#a7f3d0', '!': '#d1fae5',
    },
    stages: {
        2: [
            '          fFFf          ',
            '         eEFRFEe        ',
            '        EeEFRFfEe       ',
            '       eEEFRRRFEEe      ',
            '         FFRRRFF        ',
            '          FRRRF         ',
            '           RRR          ',
            '           RRR          ',
        ],
        3: [
            '          !t!           ',
            '          fFRFf         ',
            '         eEFRFEe        ',
            '        EeEFRFfEe       ',
            '       eEEFRRRFEEe      ',
            '         FFRRRFF        ',
            '   t!   fFFRRRFFf   !t  ',
            '  fFRFe FFFRRRFFF eFRFf ',
            ' eEEFRE eFFRRRFFe ERFEEe',
            ' FFEEFR EEEFRRRFE EEFRFE',
            'eEEFfFF EEFFRRRFF EEfRFE',
            ' EEEFfF EE  RRR  EE fFEF',
            '  EEFfF     RRR     FfFE',
            '            RRR         ',
            '            RRR         ',
            '            RRR         ',
            '            RRR         ',
        ],
        4: [
            '           !t!          ',
            '          fFRFf         ',
            '         eEFRFEe        ',
            '        EeEFRFfEe       ',
            '       eEEFRRRFEEe      ',
            '         FFRRRFF        ',
            '     t! fFFRRRFFf !t    ',
            '   fFRFeFFFRRRFFFeFRFf  ',
            '  eEEFREeFFRRRFFeERFEEe ',
            ' FFEEFREEEFRRRFEEEFRFEEF',
            'eEEFfFFEEFFRRRFFEEfRFEEe',
            ' EEEFfFEE  RRR  EEfFEFE ',
            '  EEFfF    RRR    FfFEE ',
            '           RRR          ',
            '       fFf RRR fFf      ',
            '     fERFEfRRRfEFREf    ',
            '    eEREeFFRRRFFeEREe   ',
            '   EEFREe  RRR  eERFEE  ',
            '  eEFRF    RRR    FRFEe ',
            '           RRR          ',
            '           RRR          ',
            '           RRR          ',
            '           RRR          ',
        ],
    }
};

// 5. CACTUS (plantId 5)
const cactus = {
    palette: {
        'c': '#166534', 'C': '#16a34a', 'G': '#bbf7d0',
        's': '#e2e8f0', 'p': '#f43f5e', 'P': '#fb7185', '!': '#fda4af',
        'r': '#14532d',
    },
    stages: {
        2: [
            '         cCCcCc         ',
            '        cCCcCGcc        ',
            '        cCCcCGcc        ',
            '      s cCCcCGcc s      ',
            '        cCCcCGcc        ',
            '        cCCcCGcc        ',
            '        cCCcCGcc        ',
            '        cCCcCGcc        ',
        ],
        3: [
            '     s   cCcGcG   s     ',
            '    cCc sCcGcGcc cCc    ',
            '   cCcGc CcGcGcc CcGCs  ',
            '   cCcGc scCcGcG cCcGc  ',
            '  scCcGc CcGcGcc cCcGcs ',
            '   cCCcGccCcGcGcccCCc   ',
            '   ccCcGccCcGcGcccCGcs  ',
            ' s  cCCcGccCcGcGcccCCc  ',
            ' cCcccCcGcccCcGc cccsCc ',
            'cCCcG s  cCcGcG   s  cCc',
            'rcccC    cCcGcG     cccC',
            'rcccCr   cCcGcc   rCccCr',
            ' cccc  s CcGcGc s  cccc ',
            '       cCcCGcGcc        ',
            '       cCcCGcGcc        ',
            '      scCcCGcGcc cC     ',
            '      cCcCGcGccc Cc s   ',
            '      cCcCcCCcCc cC     ',
            '      cCcCcCCcCc Cc     ',
        ],
        4: [
            '           !!!          ',
            '          !pP!          ',
            '         !pPPp!         ',
            '         pPPPPp         ',
            '         pPppPp         ',
            '     s   cCcGcG   s     ',
            '    cCc sCcGcGcc cCc    ',
            '   cCcGc CcGcGcc CcGCs  ',
            '   cCcGc scCcGcG cCcGc  ',
            '  scCcGc CcGcGcc cCcGcs ',
            '   cCCcGccCcGcGcccCCc   ',
            '   ccCcGccCcGcGcccCGcs  ',
            ' s  cCCcGccCcGcGcccCCc  ',
            ' cCcccCcGcccCcGc cccsCc ',
            'cCCcG s  cCcGcG   s  cCc',
            'rcccC    cCcGcG     cccC',
            'rcccCr   cCcGcc   rCccCr',
            ' cccc  s CcGcGc s  cccc ',
            '       cCcCGcGcc        ',
            '       cCcCGcGcc        ',
            '      scCcCGcGcc cC     ',
            '      cCcCGcGccc Cc s   ',
            '      cCcCcCCcCc cC     ',
            '      cCcCcCCcCc Cc     ',
        ]
    }
};

// 6. IRIS (plantId 6)
const iris = {
    palette: {
        'v': '#4c1d95', 'V': '#6d28d9', 'u': '#7c3aed', 'U': '#8b5cf6',
        'i': '#a78bfa', 'I': '#c4b5fd', '!': '#ede9fe',
        'b': '#d97706', 'B': '#fbbf24',
        'k': '#166534', 'K': '#15803d', 'L': '#4ade80', 'l': '#16a34a', 'o': '#14532d',
    },
    stages: {
        2: [
            '             KV         ',
            '             Kk         ',
            '     lL      Kk         ',
            '    lLLo     Kk         ',
            '   oLLoo     Kk   lL    ',
            '    lloo     Kk  lLoi   ',
            '      ll     Kk llLoo   ',
            '             Kk oloo    ',
            '             Kk  oo     ',
            '             Kk         ',
            '             Kk         ',
            '             Kk         ',
        ],
        3: [
            '          !I!           ',
            '         uII!u          ',
            '        uIIIIIu         ',
            '        vIIIIIv         ',
            '       vVvIIIVvV        ',
            '      vVVUvvvuUUV       ',
            '     vVVUUUvvVUUUv      ',
            '     vVVvUUbbBuVVv      ',
            '             KV         ',
            '             Kk         ',
            '     lL      Kk         ',
            '    lLLo     Kk         ',
            '   oLLoo     Kk   lL    ',
            '    lloo     Kk  lLoi   ',
            '      ll     Kk llLoo   ',
            '             Kk oloo    ',
            '             Kk  oo     ',
            '             Kk         ',
            '             Kk         ',
            '             Kk         ',
        ],
        4: [
            '          !I!           ',
            '         uII!u          ',
            '        uIIIIIu         ',
            '        vIIIIIv         ',
            '       vVvIIIVvV        ',
            '      vVVUvvvuUUV       ',
            '     vVVUUUvvVUUUv      ',
            '     vVVvUUbBuUVVv      ',
            '     vvVvUbbBuVVvv      ',
            '     vvvvVBbBvvvvv      ',
            '      vvvvvvvvvvv       ',
            '             KV         ',
            '             Kk         ',
            '     lL      Kk         ',
            '    lLLo     Kk         ',
            '   oLLoo     Kk   lL    ',
            '    lloo     Kk  lLoi   ',
            '      ll     Kk llLoo   ',
            '             Kk oloo    ',
            '             Kk  oo     ',
            '             Kk         ',
            '             Kk         ',
            '             Kk         ',
        ]
    }
};

// 7. BONSAI (plantId 7)
const bonsai = {
    palette: {
        'g': '#14532d', 'G': '#16a34a', 'e': '#4ade80', 'E': '#86efac', '!': '#bbf7d0',
        't': '#3b1b08', 'T': '#713f12', 'w': '#92400e', 'W': '#b45309',
        'p': '#7c2d12', 'P': '#c2410c', 'r': '#ea580c', 'R': '#fb923c',
    },
    stages: {
        2: [
            '    EEegGGGgGEEEeEeeE!  ',
            '   EeGGGgGGGgGGEeeGgGEe ',
            '   eGGGgGGGgGGeGGGggGge ',
            '   EegGGGgGGegGGGGgGge  ',
            '    egGGggG  eGGgGGge   ',
            '      ggTT    ggGgg     ',
            '       gTwwT            ',
            '           gTwwT        ',
            '          gTTwwwT       ',
            '         tTwwwwwwTt     ',
            '       pPppppppppPpp    ',
            '      pRrrrrrrrrrrRPp   ',
            '      pRRRRrrrrRRRRPp   ',
            '      pRrrrrrrrrrrRPpp  ',
            '       pPppppppppPppp   ',
        ],
        3: [
            '       !EeeEE!          ',
            '     !EEegGGEEE! !Ee!   ',
            '    EEegGGGgGEEEeEeeE!  ',
            '   EeGGGgGGGgGGEeeGgGEe ',
            '   eGGGgGGGgGGeGGGggGge ',
            '   EegGGGgGGegGGGGgGge  ',
            '    egGGggG  eGGgGGge   ',
            '      ggTT    ggGgg     ',
            '       gTwwT            ',
            '     !EeTTwwwT          ',
            '   !EEeGGwTwwwT         ',
            '   EeGGgGGwwTwwt        ',
            '           gTwwT        ',
            '          gTTwwwT       ',
            '         tTwwwwwwTt     ',
            '       pPppppppppPpp    ',
            '      pRrrrrrrrrrrRPp   ',
            '      pRRRRrrrrRRRRPp   ',
            '      pRrrrrrrrrrrRPpp  ',
            '       pPppppppppPppp   ',
        ],
        4: [
            '       !EeeEE!          ',
            '     !EEegGGEEE! !Ee!   ',
            '    EEegGGGgGEEEeEeeE!  ',
            '   EeGGGgGGGgGGEeeGgGEe ',
            '   eGGGgGGGgGGeGGGggGge ',
            '   EegGGGgGGegGGGGgGge  ',
            '    egGGggG  eGGgGGge   ',
            '      ggTT    ggGgg     ',
            '       gTwwT            ',
            '     !EeTTwwwT  !Ee!    ',
            '   !EEeGGwTwwwTEeeEE!   ',
            '   EeGGgGGwwTwwtGGGgGe  ',
            '   eGGGggGgwTTwtGGggge  ',
            '    egGGgg  gTT  gGge   ',
            '      gg    gTT   gg    ',
            '            gTT         ',
            '           gTwwT        ',
            '          gTTwwwT       ',
            '         tTwwwwwwTt     ',
            '       pPppppppppPpp    ',
            '      pRrrrrrrrrrrRPp   ',
            '      pRRRRrrrrRRRRPp   ',
            '      pRrrrrrrrrrrRPpp  ',
            '       pPppppppppPppp   ',
        ]
    }
};

const seedPalette: Record<string, string> = {
    'b': '#78350f', 'B': '#a16207', '!': '#fef3c7', 'k': '#15803d', 'K': '#16a34a'
};
const seedRowsRaw = [
    '          bB            ',
    '         bB!!Bb         ',
    '         bB!!Bb         ',
    '          bBBb          ',
    '           Kk           ',
    '           kk           ',
];

const PLANTS = [null, sunflower, lavender, bamboo, fern, cactus, iris, bonsai];

export const PlantVisual: React.FC<PlantVisualProps> = ({
    plantId, growthStage, className = '', isNight = false, size = 'md',
}) => {
    const v = useVariation(plantId, growthStage);
    const scaleMap = { sm: 0.75, md: 1.0, lg: 1.5 };
    const scale = scaleMap[size] ?? 1.0;

    const plant = PLANTS[Math.min(Math.max(plantId, 1), 7)];
    const stage = Math.min(Math.max(growthStage, 1), 4) as 1 | 2 | 3 | 4;

    const rawRows = stage === 1 ? seedRowsRaw : (plant?.stages[stage] ?? seedRowsRaw);
    const rows = pad(rawRows);

    // Merge seed palette to support basic colors in early stages if missed
    const palette = stage === 1 ? seedPalette : { ...seedPalette, ...(plant?.palette ?? {}) };

    const nightFilter = isNight
        ? 'brightness(0.55) saturate(0.6)'
        : 'drop-shadow(0px 2px 0px rgba(0,0,0,0.18))';

    const isStatic = stage === 1;

    return (
        <div
            className={`relative group ${className}`}
            style={{
                transform: `scale(${scale})`,
                transformOrigin: 'bottom center',
                display: 'inline-block',
            }}
        >
            <div
                style={{
                    position: 'relative',
                    filter: nightFilter,
                    transformOrigin: 'bottom center',
                    animation: !isStatic
                        ? `sway ${v.swayDuration} ${v.swayDelay} ease-in-out infinite`
                        : undefined,
                }}
            >
                <PixelSprite rows={rows} palette={palette} />

                {stage >= 4 && (
                    <div
                        style={{
                            position: 'absolute',
                            top: -P,
                            right: 0,
                            width: P * 2,
                            height: P * 2,
                            background: '#fef9c3',
                            imageRendering: 'pixelated',
                            animation: `sparkle 2s ${v.sparkleDelay} ease-in-out infinite`,
                        }}
                    />
                )}
            </div>
        </div>
    );
};
