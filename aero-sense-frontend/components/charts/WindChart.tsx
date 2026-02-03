/**
 * WindChart Component
 * Wind speed and direction visualization
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
} from 'recharts';

interface WindDataPoint {
    timestamp: string;
    windSpeed: number;
    windDirection: number;
}

interface WindChartProps {
    data: WindDataPoint[];
    className?: string;
}

const getDirectionLabel = (degrees: number): string => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
};

export function WindChart({ data, className = '' }: WindChartProps) {
    const chartData = useMemo(() => {
        return data.slice(0, 40).reverse().map((point, index) => ({
            time: new Date(point.timestamp).toLocaleTimeString('en-US', {
                minute: '2-digit',
                second: '2-digit',
            }),
            speed: point.windSpeed,
            direction: point.windDirection,
            directionLabel: getDirectionLabel(point.windDirection),
            index,
        }));
    }, [data]);

    const latestSpeed = data[0]?.windSpeed || 0;
    const latestDirection = data[0]?.windDirection || 0;
    const avgSpeed = data.length > 0
        ? data.reduce((sum, p) => sum + p.windSpeed, 0) / data.length
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4 ${className}`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Wind className="w-5 h-5 text-accent-teal" />
                    <h3 className="font-heading text-lg font-semibold">Wind Conditions</h3>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-2xl font-bold text-cyan-400 font-mono">
                            {latestSpeed.toFixed(1)}
                        </div>
                        <div className="text-xs text-foreground/50">km/h</div>
                    </div>
                    <div className="text-right">
                        <div className="text-lg font-bold text-purple-400 font-mono">
                            {latestDirection.toFixed(0)}° {getDirectionLabel(latestDirection)}
                        </div>
                        <div className="text-xs text-foreground/50">Direction</div>
                    </div>
                </div>
            </div>

            <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <defs>
                            <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00FFFF" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#00FFFF" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="rgba(224, 224, 224, 0.1)"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="time"
                            stroke="#E0E0E0"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            yAxisId="speed"
                            stroke="#00FFFF"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                            width={35}
                            label={{
                                value: 'km/h',
                                angle: -90,
                                position: 'insideLeft',
                                style: { fontSize: '10px', fill: '#00FFFF' }
                            }}
                        />
                        <YAxis
                            yAxisId="direction"
                            orientation="right"
                            stroke="#BF00FF"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                            width={35}
                            domain={[0, 360]}
                            ticks={[0, 90, 180, 270, 360]}
                            tickFormatter={(value) => {
                                const labels: Record<number, string> = { 0: 'N', 90: 'E', 180: 'S', 270: 'W', 360: 'N' };
                                return labels[value] || '';
                            }}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                                border: '1px solid rgba(0, 255, 255, 0.2)',
                                borderRadius: '8px',
                                fontFamily: 'monospace',
                                fontSize: '12px',
                            }}
                            labelStyle={{ color: '#00FFFF' }}
                            formatter={(value: number, name: string, props: any) => {
                                if (name === 'direction') {
                                    return [`${value}° (${props.payload.directionLabel})`, 'Direction'];
                                }
                                return [`${value.toFixed(1)} km/h`, 'Speed'];
                            }}
                        />
                        <ReferenceLine
                            yAxisId="speed"
                            y={avgSpeed}
                            stroke="#00FFFF"
                            strokeDasharray="5 5"
                            strokeOpacity={0.5}
                        />
                        <Line
                            yAxisId="speed"
                            type="monotone"
                            dataKey="speed"
                            stroke="#00FFFF"
                            strokeWidth={2}
                            dot={false}
                            name="Speed"
                            isAnimationActive={true}
                            animationDuration={300}
                        />
                        <Line
                            yAxisId="direction"
                            type="stepAfter"
                            dataKey="direction"
                            stroke="#BF00FF"
                            strokeWidth={1.5}
                            strokeDasharray="4 2"
                            dot={false}
                            name="Direction"
                            isAnimationActive={true}
                            animationDuration={300}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 mt-2 text-xs">
                <div className="flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-cyan-400 rounded-full" />
                    <span className="text-foreground/60">Speed</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-purple-400 rounded-full border-dashed" style={{ borderTop: '2px dashed #BF00FF', height: 0 }} />
                    <span className="text-foreground/60">Direction</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-foreground/40">Avg: {avgSpeed.toFixed(1)} km/h</span>
                </div>
            </div>
        </motion.div>
    );
}

export default WindChart;
