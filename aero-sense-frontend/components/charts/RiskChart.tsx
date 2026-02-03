/**
 * RiskChart Component
 * Risk level history visualization
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    BarChart,
    Bar,
} from 'recharts';

type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

interface RiskDataPoint {
    timestamp: string;
    riskLevel: RiskLevel;
    gnssConfidence?: number;
}

interface RiskChartProps {
    data: RiskDataPoint[];
    className?: string;
}

const riskValueMap: Record<RiskLevel, number> = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4,
};

const riskColorMap: Record<RiskLevel, string> = {
    low: '#22c55e',
    medium: '#eab308',
    high: '#f97316',
    critical: '#ef4444',
};

export function RiskChart({ data, className = '' }: RiskChartProps) {
    const chartData = useMemo(() => {
        return data.slice(0, 30).reverse().map((point, index) => ({
            time: new Date(point.timestamp).toLocaleTimeString('en-US', {
                minute: '2-digit',
                second: '2-digit',
            }),
            risk: riskValueMap[point.riskLevel],
            riskLevel: point.riskLevel,
            gnss: point.gnssConfidence || 100,
            index,
        }));
    }, [data]);

    const latestRisk = data[0]?.riskLevel || 'low';
    const latestGnss = data[0]?.gnssConfidence || 100;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-4 ${className}`}
        >
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-accent-teal" />
                    <h3 className="font-heading text-lg font-semibold">Risk Assessment</h3>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <div
                            className="text-lg font-bold font-mono capitalize"
                            style={{ color: riskColorMap[latestRisk] }}
                        >
                            {latestRisk}
                        </div>
                        <div className="text-xs text-foreground/50">Current</div>
                    </div>
                    <div className="text-right">
                        <div className="text-lg font-bold font-mono text-cyan-400">
                            {latestGnss.toFixed(0)}%
                        </div>
                        <div className="text-xs text-foreground/50">GNSS</div>
                    </div>
                </div>
            </div>

            <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barCategoryGap="10%">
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
                            stroke="#E0E0E0"
                            style={{ fontSize: '10px' }}
                            tickLine={false}
                            axisLine={false}
                            width={30}
                            domain={[0, 4]}
                            ticks={[1, 2, 3, 4]}
                            tickFormatter={(value) => {
                                const labels = ['', 'L', 'M', 'H', 'C'];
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
                                if (name === 'risk') {
                                    return [props.payload.riskLevel?.toUpperCase(), 'Risk Level'];
                                }
                                return [value, name];
                            }}
                        />
                        <Bar
                            dataKey="risk"
                            name="Risk Level"
                            radius={[4, 4, 0, 0]}
                            isAnimationActive={true}
                            animationDuration={300}
                        >
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={riskColorMap[entry.riskLevel as RiskLevel] || '#22c55e'}
                                    fillOpacity={0.8}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-4 mt-2 text-xs">
                {(['low', 'medium', 'high', 'critical'] as RiskLevel[]).map((level) => (
                    <div key={level} className="flex items-center gap-1">
                        <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: riskColorMap[level] }}
                        />
                        <span className="text-foreground/60 capitalize">{level}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}

export default RiskChart;
