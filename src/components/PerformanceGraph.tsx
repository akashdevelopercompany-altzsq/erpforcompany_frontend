import React, { useState } from 'react';

const PerformanceGraph = ({
    data = [],
    period = 'Weekly',
    customXLabels
}: {
    data: { label: string; value: number; displayValue?: string; rating?: number; subLabel?: string }[];
    period: string;
    customXLabels?: string[];
}) => {
    const [hovered, setHovered] = useState<{
        index: number;
        x: number;
        y: number;
        value: number;
        label: string;
        subLabel?: string;
        displayValue?: string;
    } | null>(null);

    const width = 600;
    const height = 280; // Increased height slightly for labels
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Grid Configurations
    const gridConfigs: any = {
        'Weekly': {
            xLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            yLabels: ['0', '2', '4', '6', '8', '10'],
            yMax: 10,
            subGrid: true
        },
        'Monthly': {
            xLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
            yLabels: ['0', '2', '4', '6', '8', '10'],
            yMax: 10,
            subGrid: true
        },
        'Yearly': {
            xLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            yLabels: ['0', '2', '4', '6', '8', '10'],
            yMax: 10,
            subGrid: true
        }
    };

    const config = gridConfigs[period] || gridConfigs['Weekly'];
    const { yLabels, yMax, subGrid } = config;
    const xLabels = customXLabels || config.xLabels;

    const stepX = graphWidth / Math.max(xLabels.length - 1, 1);

    // Map data points to grid coordinates
    const points = data.map((d, i) => {
        // Simple mapping based on index since xLabels might strictly match data order often
        // but we'll try to visually space them evenly based on data count if it matches xLabels
        let xIndex = i;

        // If data length differs from xLabels, we normalize to graph width
        const xNormal = data.length > 1 ? i / (data.length - 1) : 0;
        const x = padding + xNormal * graphWidth;

        const mappedValue = Math.min(Math.max(d.value, 0), yMax); // Clamp value to axis
        const y = height - padding - (mappedValue / yMax) * graphHeight;

        return {
            x,
            y,
            value: d.value,
            label: d.label,
            subLabel: d.subLabel,
            displayValue: d.displayValue
        };
    });

    // Smooth Curve Generation
    const getPath = (pts: { x: number; y: number }[]) => {
        if (!pts.length) return '';
        if (pts.length === 1) return `M ${pts[0].x},${pts[0].y} L ${pts[0].x + 10},${pts[0].y}`;

        let d = `M ${pts[0].x},${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[Math.max(i - 1, 0)];
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const p3 = pts[Math.min(i + 2, pts.length - 1)];

            const cp1x = p1.x + (p2.x - p0.x) / 6;
            const cp1y = p1.y + (p2.y - p0.y) / 6;
            const cp2x = p2.x - (p3.x - p1.x) / 6;
            const cp2y = p2.y - (p3.y - p1.y) / 6;

            d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
        }
        return d;
    };

    const linePath = getPath(points);
    const areaPath = linePath
        ? linePath +
        ` L ${points[points.length - 1]?.x || padding},${height - padding}` +
        ` L ${points[0]?.x || padding},${height - padding} Z`
        : '';

    return (
        <div className="w-full h-full flex items-center justify-center select-none">
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-full overflow-visible"
                onMouseLeave={() => setHovered(null)}
            >
                <defs>
                    <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7BBDE8" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#7BBDE8" stopOpacity="0" />
                    </linearGradient>
                    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Grid Lines (Y-Axis) */}
                {yLabels.map((label: string, i: number) => {
                    const y = height - padding - (i / (yLabels.length - 1)) * graphHeight;
                    return (
                        <g key={i}>
                            <line
                                x1={padding}
                                y1={y}
                                x2={width - padding}
                                y2={y}
                                stroke="#E2E8F0"
                                strokeWidth="1"
                                strokeDasharray={subGrid ? "4 4" : "0"}
                            />
                            <text
                                x={padding - 10}
                                y={y + 3}
                                textAnchor="end"
                                className="text-[10px] fill-slate-400 font-medium"
                            >
                                {label}
                            </text>
                        </g>
                    );
                })}

                {/* X-Axis Labels */}
                {xLabels.map((label: string, i: number) => {
                    const x = padding + (i / (xLabels.length - 1)) * graphWidth;
                    return (
                        <text
                            key={i}
                            x={x}
                            y={height - padding + 15}
                            textAnchor="middle"
                            className="text-[10px] fill-slate-400 font-bold uppercase tracking-wide"
                        >
                            {label}
                        </text>
                    );
                })}

                {/* Data Paths */}
                {/* Area: Fade + Slide Up */}
                <path
                    key={`area-${period}`}
                    d={areaPath}
                    fill="url(#blueGradient)"
                    className="animate-in fade-in slide-in-from-bottom-6 duration-1000 ease-out"
                />

                {/* Line: Stroke Draw */}
                <path
                    key={`line-${period}`}
                    d={linePath}
                    fill="none"
                    stroke="#7BBDE8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#glow)"
                    className="animate-draw-line"
                    style={{
                        strokeDasharray: 2000,
                        strokeDashoffset: 2000,
                        animation: 'drawLine 2s ease-out forwards'
                    }}
                />

                {/* Interactive Points: Scale In Stagger */}
                {points.map((point, i) => (
                    <g
                        key={`point-${i}-${period}`}
                        onMouseEnter={() => setHovered({ index: i, ...point })}
                        className="cursor-pointer group animate-in zoom-in-50 fade-in duration-500 fill-mode-backwards"
                        style={{ animationDelay: `${i * 100}ms` }}
                    >
                        {/* Invisible large hit target */}
                        <circle cx={point.x} cy={point.y} r="12" fill="transparent" />
                        {/* Visible point */}
                        <circle
                            cx={point.x}
                            cy={point.y}
                            r={hovered?.index === i ? 6 : 4}
                            fill="white"
                            stroke="#7BBDE8"
                            strokeWidth={hovered?.index === i ? 3 : 2}
                            className="transition-all duration-200 shadow-sm"
                        />
                    </g>
                ))}

                {/* Styles for custom animations */}
                <style>{`
                    @keyframes drawLine {
                        to { stroke-dashoffset: 0; }
                    }
                `}</style>

                {/* Tooltip */}
                {hovered && (
                    <g transform={`translate(${hovered.x}, ${hovered.y - 40})`} className="transition-all duration-200">
                        <defs>
                            <filter id="tooltip-shadow" x="-50%" y="-50%" width="200%" height="200%">
                                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="rgba(0,0,0,0.15)" />
                            </filter>
                        </defs>
                        <path
                            d="M -30,-28 H 30 A 8,8 0 0 1 38,-20 V 0 A 8,8 0 0 1 30,8 H 4 L 0,12 L -4,8 H -30 A 8,8 0 0 1 -38,0 V -20 A 8,8 0 0 1 -30,-28 Z"
                            fill="#1e293b"
                            filter="url(#tooltip-shadow)"
                        />
                        <text
                            x="0"
                            y="-8"
                            textAnchor="middle"
                            className="text-[12px] font-bold fill-white"
                        >
                            {hovered.displayValue || hovered.value}
                        </text>
                    </g>
                )}
            </svg>
        </div>
    );
};

export default PerformanceGraph;
