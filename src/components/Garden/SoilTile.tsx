/**
 * SoilTile — premium pixel garden tile
 *
 * Layout (top to bottom inside the 148px slot):
 *   [transparent plant zone ~80px]
 *   [soil card: soil SVG + grass tufts + day label]  ← only this part has bg/border
 */
import React, { useMemo } from 'react';
import { PlantVisual } from './PlantVisual';
import type { GardenEntry } from '../../services/api';

interface PlantingSpotProps {
    day: number;
    entry?: GardenEntry | null;
    isToday?: boolean;
    onClick?: () => void;
    isNight: boolean;
}

/* ── Pixel Grass Block (Minecraft Style) ── */
function PixelGrassBlock({ day, isNight, organic }: { day: number; isNight: boolean; organic: { grassLeft: boolean; hasMushroom: boolean } }) {
    const PX = 4;
    const cols = 15; // Fixed width for consistent blocks
    const totalW = cols * PX;
    const grassH = 3;
    const dirtH = 8;
    const totalH = (grassH + dirtH) * PX;

    // Grass colors
    const gTop = isNight ? '#2a5a2a' : '#5aaa40';
    const gMed = isNight ? '#1a4a1a' : '#4a9030';
    const gHigh = isNight ? '#3a6a3a' : '#78c050';

    // Detailed Dirt colors (Strata/Layers)
    const dTop = isNight ? '#241a10' : '#4a3216';
    const dMed = isNight ? '#2e2010' : '#5a3d1b';
    const dShadow = isNight ? '#201408' : '#3d2510';
    const dDeep = isNight ? '#1a1006' : '#2b1a0a';
    const dPebble = isNight ? '#4a3820' : '#a0855b';
    const dRoot = isNight ? '#111812' : '#344520';

    const colArr = Array.from({ length: cols }, (_, c) => c);

    const renderTuft = (x: number, y: number) => {
        const P = 3;
        const c1 = isNight ? '#2a5a2a' : '#5aaa40';
        const c2 = isNight ? '#1a4a1a' : '#4a9030';
        const c3 = isNight ? '#3a6a3a' : '#68c050';
        return (
            <g transform={`translate(${x}, ${y})`}>
                <rect x={0} y={P} width={P} height={P} fill={c1} opacity={0.95} shapeRendering="crispEdges" />
                <rect x={0} y={0} width={P} height={P} fill={c3} opacity={0.8} shapeRendering="crispEdges" />
                <rect x={P * 2} y={P * 2} width={P} height={P} fill={c2} opacity={0.9} shapeRendering="crispEdges" />
                <rect x={P * 2} y={P} width={P} height={P} fill={c1} opacity={0.7} shapeRendering="crispEdges" />
            </g>
        );
    };

    const renderMushroom = (x: number, y: number) => {
        const P = 3;
        const hT = isNight ? '#9a1a22' : '#d83838';
        const hB = isNight ? '#7a1018' : '#b02828';
        const st = isNight ? '#3a2e20' : '#e8d8b0';
        return (
            <g transform={`translate(${x}, ${y})`}>
                <rect x={0} y={0} width={P * 3} height={P} fill={hT} opacity={0.9} shapeRendering="crispEdges" />
                <rect x={0} y={P} width={P * 3} height={P} fill={hB} opacity={0.85} shapeRendering="crispEdges" />
                <rect x={P} y={0} width={P} height={P} fill="rgba(255,255,255,0.5)" shapeRendering="crispEdges" />
                <rect x={P} y={P * 2} width={P} height={P * 2} fill={st} opacity={0.9} shapeRendering="crispEdges" />
            </g>
        );
    };

    return (
        <svg
            width="100%" height="auto"
            viewBox={`0 0 ${totalW} ${totalH}`}
            style={{ imageRendering: 'pixelated', display: 'block', overflow: 'visible' }}
        >
            {/* Dirt Base with Strata (Gradient replacement via pixels) */}
            {colArr.map(c => {
                return Array.from({ length: dirtH }, (_, r) => {
                    // Decide color based on depth (r) and semi-random noise
                    const noise = (c * 17 + r * 13 + day) % 7;
                    let fill = dMed;
                    if (r < 2) fill = noise > 4 ? dTop : dMed;
                    else if (r > 5) fill = noise > 4 ? dDeep : dShadow;
                    else fill = noise > 5 ? dShadow : dMed;

                    return <rect key={`d${c}-${r}`} x={c * PX} y={(grassH + r) * PX} width={PX} height={PX}
                        fill={fill} shapeRendering="crispEdges" />;
                });
            })}

            {/* Dirt Roots / Pebbles */}
            {colArr.map(c => {
                const pebY = (day * c + 7) % dirtH;
                const renderEls = [];
                // Pebbles
                if ((c * 7 + day) % 10 > 7 && pebY > 1 && pebY < 6) {
                    renderEls.push(<rect key={`p${c}`} x={c * PX} y={(grassH + pebY) * PX} width={PX} height={PX} fill={dPebble} opacity={0.7} shapeRendering="crispEdges" />);
                }
                // Little roots dripping from grass
                if ((c * 11 + day) % 8 > 6) {
                    renderEls.push(<rect key={`r${c}`} x={c * PX} y={grassH * PX} width={PX} height={PX * 2} fill={dRoot} opacity={0.6} shapeRendering="crispEdges" />);
                }
                return renderEls;
            })}

            {/* Grass Layer */}
            {colArr.map(c => {
                const drip = (c * 13 + day) % 3 === 0 ? 1 : 0;
                return (
                    <g key={`g${c}`}>
                        {/* Deep grass root */}
                        <rect x={c * PX} y={0} width={PX} height={(grassH + drip) * PX} fill={gMed} shapeRendering="crispEdges" />
                        {/* Grass main body */}
                        <rect x={c * PX} y={0} width={PX} height={PX * 2} fill={gHigh} opacity={0.9} shapeRendering="crispEdges" />
                        {/* Highlights (Sunlit edges) */}
                        <rect x={c * PX} y={PX} width={PX} height={PX} fill={gTop} shapeRendering="crispEdges" />
                        {c % 2 === 0 && <rect x={c * PX} y={0} width={PX} height={PX} fill="#a3e635" opacity={0.3} shapeRendering="crispEdges" />}
                    </g>
                );
            })}

            {/* Edge Shadow at bottom left/right for faux 3D volume */}
            <rect x={0} y={grassH * PX} width={PX} height={dirtH * PX} fill="rgba(0,0,0,0.15)" shapeRendering="crispEdges" />
            <rect x={(cols - 1) * PX} y={grassH * PX} width={PX} height={dirtH * PX} fill="rgba(0,0,0,0.25)" shapeRendering="crispEdges" />
            <rect x={0} y={(grassH + dirtH - 1) * PX} width={totalW} height={PX} fill="rgba(0,0,0,0.35)" shapeRendering="crispEdges" />

            {/* Decorations directly included for perfect proportion scaling */}
            {organic.hasMushroom && renderMushroom(totalW - 13, 16)}
            {organic.grassLeft && renderTuft(2, -8)}
            {!organic.grassLeft && renderTuft(totalW - 14, -8)}
        </svg>
    );
}

/* ══════════════════════════════════════════════
   MAIN SOIL TILE
══════════════════════════════════════════════ */
export const SoilTile: React.FC<PlantingSpotProps> = ({ day, entry, isToday, onClick, isNight }) => {
    const organic = useMemo(() => {
        const h = (n: number) => ((day * 2654435761 * n) >>> 0) % 1000 / 1000;
        return {
            grassLeft: h(14) > 0.5,
            hasMushroom: h(16) > 0.88,
        };
    }, [day]);

    const hasPlant = !!entry;

    // Soil card styles (applied only to the bottom portion)
    const cardBorderColor = isToday
        ? (isNight ? 'rgba(134,239,172,0.85)' : 'rgba(22,163,74,0.8)')
        : hasPlant
            ? (isNight ? 'rgba(80,120,60,0.5)' : 'rgba(100,70,30,0.45)')
            : (isNight ? 'rgba(60,45,25,0.6)' : 'rgba(110,75,35,0.4)');

    const cardGlow = isToday
        ? `0 0 12px ${isNight ? 'rgba(34,239,172,0.5)' : 'rgba(22,163,74,0.4)'}, inset 0 0 4px rgba(255,255,255,0.2)`
        : hasPlant
            ? '0 2px 8px rgba(0,0,0,0.22)'
            : '0 1px 4px rgba(0,0,0,0.12)';

    // Solid soil card BG (only the bottom card)
    const cardBg = isNight
        ? (hasPlant ? 'rgba(30,22,10,0.92)' : 'rgba(25,18,8,0.85)')
        : (hasPlant ? 'rgba(65,45,20,0.88)' : 'rgba(55,38,15,0.82)');

    return (
        <div
            className="flex flex-col items-center cursor-pointer group"
            onClick={onClick}
            style={{ height: '100%' }}
        >
            {/* ── PLANT ZONE (transparent, no background; overflow hidden to avoid clipping bugs) ── */}
            <div
                className="flex-1 flex items-end justify-center w-full min-h-0 overflow-hidden transition-transform duration-200 group-hover:scale-[1.06] group-active:scale-95"
                style={{
                    paddingBottom: '2px',
                }}
            >
                {hasPlant ? (
                    <div style={{ animation: 'emerge 0.6s ease forwards' }}>
                        <PlantVisual
                            plantId={entry!.plant_id}
                            growthStage={entry!.growth_stage}
                            isNight={isNight}
                        />
                    </div>
                ) : (
                    <div
                        className="w-1 h-1 rounded-full opacity-0 group-hover:opacity-30 transition-all duration-500 mb-1"
                        style={{ background: isNight ? '#6a8a6a' : '#8a6a40' }}
                    />
                )}
            </div>

            {/* ── SOIL CARD (opaque, blocky, subtle radius for polish) ── */}
            <div
                className="w-full flex-shrink-0 relative"
                style={{
                    background: cardBg,
                    border: `1px solid ${cardBorderColor}`,
                    borderBottomWidth: '4px',
                    boxShadow: cardGlow,
                    padding: '0',
                    imageRendering: 'pixelated',
                    borderRadius: '8px',
                }}
            >
                {/* Minecraft Block Rendering */}
                <div className="flex items-end justify-center">
                    <div className="relative w-full">
                        <PixelGrassBlock day={day} isNight={isNight} organic={organic} />
                    </div>
                </div>

                {/* Day label overlayed on dirt side */}
                <div
                    className="absolute inset-x-0 bottom-1.5 text-center pointer-events-none"
                    style={{ zIndex: 1 }}
                >
                    <span
                        className="select-none"
                        style={{
                            fontFamily: 'monospace', // Better pixel font feel
                            fontSize: isToday ? '12px' : '10px',
                            fontWeight: 800,
                            color: isNight ? '#e8d8b0' : '#f0f0d0',
                            textShadow: '1px 1px 0px rgba(0,0,0,0.8)',
                            letterSpacing: '0.5px',
                        }}
                    >
                        {day}
                    </span>
                </div>

                {/* Today pixel dots (Floating highlights) */}
                {isToday && (
                    <div className="absolute top-[-4px] inset-x-0 flex justify-center gap-1.5 pointer-events-none">
                        {[0, 1, 2].map(i => (
                            <div key={i} style={{
                                width: 4, height: 4, borderRadius: '0px',
                                background: isNight ? '#86efac' : '#a8ff60',
                                animation: `sparkle ${1.4 + i * 0.45}s ${i * 0.28}s ease-in-out infinite`,
                                boxShadow: `0 0 6px ${isNight ? '#86efac' : '#16a34a'}`,
                            }} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
