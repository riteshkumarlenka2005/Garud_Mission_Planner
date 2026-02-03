import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Battery, Gauge, MapPin, Radio, Thermometer, Wind, Zap, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BaseCrudService } from '@/integrations';
import { TelemetryLogs, MissionEvents } from '@/entities';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

export default function DashboardPage() {
    const [telemetry, setTelemetry] = useState<TelemetryLogs[]>([]);
    const [events, setEvents] = useState<MissionEvents[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
        const interval = setInterval(loadDashboardData, 5000);
        return () => clearInterval(interval);
    }, []);

    const loadDashboardData = async () => {
        try {
            const [telemetryResult, eventsResult] = await Promise.all([
                BaseCrudService.getAll<TelemetryLogs>('telemetrylogs', {}, { limit: 100 }),
                BaseCrudService.getAll<MissionEvents>('missionevents', {}, { limit: 20 }),
            ]);

            setTelemetry(telemetryResult.items);
            setEvents(eventsResult.items);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const latestTelemetry = telemetry[0] || {};

    const statusCards = [
        {
            icon: Activity,
            label: 'Altitude',
            value: latestTelemetry.altitude?.toFixed(1) || '0',
            unit: 'm',
            color: 'accent-teal',
            trend: '+2.3%',
        },
        {
            icon: Gauge,
            label: 'Speed',
            value: latestTelemetry.speed?.toFixed(1) || '0',
            unit: 'km/h',
            color: 'accent-green',
            trend: '+5.1%',
        },
        {
            icon: Battery,
            label: 'Battery',
            value: latestTelemetry.batteryLevel?.toFixed(0) || '0',
            unit: '%',
            color: 'accent-purple',
            trend: '-1.2%',
        },
        {
            icon: Radio,
            label: 'Signal',
            value: '98',
            unit: '%',
            color: 'accent-teal',
            trend: '+0.5%',
        },
    ];

    const environmentalData = [
        { icon: Thermometer, label: 'Temperature', value: '24°C', status: 'normal' },
        { icon: Wind, label: 'Wind Speed', value: '12 km/h', status: 'normal' },
        { icon: MapPin, label: 'GPS Lock', value: 'Active', status: 'active' },
        { icon: Zap, label: 'Power Draw', value: '45W', status: 'normal' },
    ];

    const chartData = telemetry.slice(0, 50).reverse().map((log) => ({
        time: log.timestamp ? format(new Date(log.timestamp), 'HH:mm:ss') : '',
        altitude: log.altitude || 0,
        speed: log.speed || 0,
        battery: log.batteryLevel || 0,
    }));

    const recentAlerts = events.filter(e => e.isAlert).slice(0, 5);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <div className="pt-24">
                {/* Dashboard Header */}
                <section className="relative w-full px-8 py-12 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/10 via-background to-accent-green/5" />

                    <div className="relative z-10 max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
                        >
                            <div>
                                <div className="inline-block px-6 py-3 bg-glass-background border border-glass-border rounded-full backdrop-blur-sm mb-4">
                                    <span className="font-paragraph text-sm text-accent-teal tracking-wider">LIVE MONITORING</span>
                                </div>
                                <h1 className="font-heading text-5xl lg:text-6xl font-bold">
                                    Mission <span className="text-accent-teal">Dashboard</span>
                                </h1>
                                <p className="font-paragraph text-lg text-foreground/70 mt-4">
                                    Real-time telemetry and system health monitoring
                                </p>
                            </div>
                            <div className="flex items-center gap-3 bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl px-6 py-4">
                                <div className="w-3 h-3 bg-accent-green rounded-full animate-pulse" />
                                <span className="font-heading text-sm font-semibold">System Operational</span>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <LoadingSpinner />
                    </div>
                ) : (
                    <>
                        {/* Status Cards */}
                        <section className="relative w-full px-8 pb-12">
                            <div className="max-w-[120rem] mx-auto">
                                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    {statusCards.map((card, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 30 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1, duration: 0.5 }}
                                            className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-6 hover:border-accent-teal/50 transition-all"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className={`w-12 h-12 bg-${card.color}/10 rounded-xl flex items-center justify-center`}>
                                                    <card.icon className={`w-6 h-6 text-${card.color}`} />
                                                </div>
                                                <div className="flex items-center gap-1 text-accent-green text-xs font-paragraph">
                                                    <TrendingUp className="w-3 h-3" />
                                                    {card.trend}
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="font-paragraph text-sm text-foreground/60">{card.label}</div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="font-heading text-4xl font-bold">{card.value}</span>
                                                    <span className="font-paragraph text-lg text-foreground/60">{card.unit}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Main Charts */}
                        <section className="relative w-full px-8 pb-12">
                            <div className="max-w-[120rem] mx-auto">
                                <div className="grid lg:grid-cols-3 gap-8">
                                    {/* Telemetry Chart - Spans 2 columns */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2, duration: 0.6 }}
                                        className="lg:col-span-2 bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                    >
                                        <div className="flex items-center justify-between mb-6">
                                            <h2 className="font-heading text-2xl font-bold">Live Telemetry</h2>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 bg-accent-teal rounded-full animate-pulse" />
                                                <span className="font-paragraph text-xs text-foreground/60">Updating</span>
                                            </div>
                                        </div>
                                        <ResponsiveContainer width="100%" height={350}>
                                            <AreaChart data={chartData}>
                                                <defs>
                                                    <linearGradient id="colorAltitude" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#00FFFF" stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor="#00FFFF" stopOpacity={0} />
                                                    </linearGradient>
                                                    <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#39FF14" stopOpacity={0.3} />
                                                        <stop offset="95%" stopColor="#39FF14" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(224, 224, 224, 0.1)" />
                                                <XAxis dataKey="time" stroke="#E0E0E0" style={{ fontSize: '12px' }} />
                                                <YAxis stroke="#E0E0E0" style={{ fontSize: '12px' }} />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'rgba(10, 10, 10, 0.95)',
                                                        border: '1px solid rgba(0, 255, 255, 0.2)',
                                                        borderRadius: '8px',
                                                        fontFamily: 'azeret-mono',
                                                    }}
                                                />
                                                <Legend />
                                                <Area type="monotone" dataKey="altitude" stroke="#00FFFF" fillOpacity={1} fill="url(#colorAltitude)" strokeWidth={2} name="Altitude (m)" />
                                                <Area type="monotone" dataKey="speed" stroke="#39FF14" fillOpacity={1} fill="url(#colorSpeed)" strokeWidth={2} name="Speed (km/h)" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </motion.div>

                                    {/* Environmental Status */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3, duration: 0.6 }}
                                        className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                    >
                                        <h2 className="font-heading text-2xl font-bold mb-6">Environmental</h2>
                                        <div className="space-y-4">
                                            {environmentalData.map((item, index) => (
                                                <div key={index} className="flex items-center justify-between p-4 bg-background/30 rounded-xl border border-glass-border">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-accent-teal/10 rounded-lg flex items-center justify-center">
                                                            <item.icon className="w-5 h-5 text-accent-teal" />
                                                        </div>
                                                        <div>
                                                            <div className="font-paragraph text-xs text-foreground/60">{item.label}</div>
                                                            <div className="font-heading text-sm font-semibold">{item.value}</div>
                                                        </div>
                                                    </div>
                                                    <CheckCircle className="w-5 h-5 text-accent-green" />
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </section>

                        {/* Battery Chart & GPS Map */}
                        <section className="relative w-full px-8 pb-12">
                            <div className="max-w-[120rem] mx-auto">
                                <div className="grid lg:grid-cols-2 gap-8">
                                    {/* Battery Level Chart */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.4, duration: 0.6 }}
                                        className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                    >
                                        <h2 className="font-heading text-2xl font-bold mb-6">Battery Level</h2>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <LineChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(224, 224, 224, 0.1)" />
                                                <XAxis dataKey="time" stroke="#E0E0E0" style={{ fontSize: '12px' }} />
                                                <YAxis stroke="#E0E0E0" style={{ fontSize: '12px' }} domain={[0, 100]} />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'rgba(10, 10, 10, 0.95)',
                                                        border: '1px solid rgba(0, 255, 255, 0.2)',
                                                        borderRadius: '8px',
                                                        fontFamily: 'azeret-mono',
                                                    }}
                                                />
                                                <Legend />
                                                <Line type="monotone" dataKey="battery" stroke="#BF00FF" strokeWidth={3} name="Battery (%)" dot={{ fill: '#BF00FF', r: 4 }} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </motion.div>

                                    {/* GPS Coordinates */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.5, duration: 0.6 }}
                                        className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                    >
                                        <h2 className="font-heading text-2xl font-bold mb-6">GPS Position</h2>
                                        <div className="space-y-6">
                                            <div className="aspect-video bg-background/50 rounded-xl border border-glass-border flex items-center justify-center">
                                                <MapPin className="w-16 h-16 text-accent-teal/30" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-background/30 rounded-xl border border-glass-border">
                                                    <div className="font-paragraph text-xs text-foreground/60 mb-1">Latitude</div>
                                                    <div className="font-heading text-lg font-bold text-accent-teal">
                                                        {latestTelemetry.latitude?.toFixed(6) || '0.000000'}°
                                                    </div>
                                                </div>
                                                <div className="p-4 bg-background/30 rounded-xl border border-glass-border">
                                                    <div className="font-paragraph text-xs text-foreground/60 mb-1">Longitude</div>
                                                    <div className="font-heading text-lg font-bold text-accent-teal">
                                                        {latestTelemetry.longitude?.toFixed(6) || '0.000000'}°
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </section>

                        {/* Recent Events & Alerts */}
                        <section className="relative w-full px-8 pb-12">
                            <div className="max-w-[120rem] mx-auto">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6, duration: 0.6 }}
                                    className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                >
                                    <div className="flex items-center justify-between mb-6">
                                        <h2 className="font-heading text-2xl font-bold">Recent Events</h2>
                                        {recentAlerts.length > 0 && (
                                            <div className="flex items-center gap-2 px-4 py-2 bg-destructive/20 border border-destructive/30 rounded-lg">
                                                <AlertTriangle className="w-4 h-4 text-destructive" />
                                                <span className="font-paragraph text-sm text-destructive font-medium">
                                                    {recentAlerts.length} Active Alerts
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {events.slice(0, 10).map((event, index) => (
                                            <motion.div
                                                key={event._id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05, duration: 0.3 }}
                                                className={`p-4 rounded-xl border transition-all ${event.isAlert
                                                        ? 'bg-destructive/10 border-destructive/30'
                                                        : 'bg-background/30 border-glass-border hover:border-accent-teal/50'
                                                    }`}
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${event.isAlert ? 'bg-destructive/20' : 'bg-accent-teal/10'
                                                        }`}>
                                                        {event.isAlert ? (
                                                            <AlertTriangle className="w-5 h-5 text-destructive" />
                                                        ) : (
                                                            <Activity className="w-5 h-5 text-accent-teal" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex-1">
                                                                <div className="font-heading text-sm font-semibold">{event.eventType || 'Event'}</div>
                                                                {event.description && (
                                                                    <div className="font-paragraph text-xs text-foreground/70 mt-1 line-clamp-1">
                                                                        {event.description}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {event.eventTimestamp && (
                                                                <div className="font-paragraph text-xs text-foreground/60 whitespace-nowrap">
                                                                    {format(new Date(event.eventTimestamp), 'HH:mm:ss')}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {event.autonomyState && (
                                                            <div className="flex items-center gap-2 mt-2">
                                                                <span className="px-2 py-1 bg-accent-teal/20 text-accent-teal rounded font-paragraph text-xs">
                                                                    {event.autonomyState}
                                                                </span>
                                                                {event.severityLevel && (
                                                                    <span className="px-2 py-1 bg-glass-background border border-glass-border rounded font-paragraph text-xs">
                                                                        {event.severityLevel}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            </div>
                        </section>
                    </>
                )}
            </div>

            <Footer />
        </div>
    );
}
