import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, ArrowLeft, Activity, AlertTriangle, CheckCircle, Radio } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BaseCrudService } from '@/integrations';
import { Missions, MissionEvents, TelemetryLogs } from '@/entities';
import { Image } from '@/components/ui/image';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function MissionDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [mission, setMission] = useState<Missions | null>(null);
    const [events, setEvents] = useState<MissionEvents[]>([]);
    const [telemetry, setTelemetry] = useState<TelemetryLogs[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadMissionData();
        }
    }, [id]);

    const loadMissionData = async () => {
        setIsLoading(true);
        try {
            const [missionData, eventsResult, telemetryResult] = await Promise.all([
                BaseCrudService.getById<Missions>('missions', id!),
                BaseCrudService.getAll<MissionEvents>('missionevents', {}, { limit: 50 }),
                BaseCrudService.getAll<TelemetryLogs>('telemetrylogs', {}, { limit: 100 }),
            ]);

            setMission(missionData);
            setEvents(eventsResult.items);
            setTelemetry(telemetryResult.items);
        } catch (error) {
            console.error('Failed to load mission data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status?: string) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return 'bg-accent-green/20 text-accent-green border-accent-green/30';
            case 'active':
                return 'bg-accent-teal/20 text-accent-teal border-accent-teal/30';
            case 'scheduled':
                return 'bg-accent-purple/20 text-accent-purple border-accent-purple/30';
            case 'failed':
                return 'bg-destructive/20 text-destructive border-destructive/30';
            default:
                return 'bg-foreground/10 text-foreground border-foreground/20';
        }
    };

    const getEventIcon = (eventType?: string) => {
        switch (eventType?.toLowerCase()) {
            case 'alert':
                return AlertTriangle;
            case 'status':
                return CheckCircle;
            case 'telemetry':
                return Activity;
            default:
                return Radio;
        }
    };

    const chartData = telemetry.slice(0, 50).map((log) => ({
        time: log.timestamp ? format(new Date(log.timestamp), 'HH:mm:ss') : '',
        altitude: log.altitude || 0,
        speed: log.speed || 0,
        battery: log.batteryLevel || 0,
    }));

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Header />
                <div className="pt-24 min-h-[600px] flex items-center justify-center">
                    <LoadingSpinner />
                </div>
                <Footer />
            </div>
        );
    }

    if (!mission) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Header />
                <div className="pt-24 min-h-[600px] flex flex-col items-center justify-center px-8">
                    <MapPin className="w-16 h-16 text-foreground/20 mb-4" />
                    <h2 className="font-heading text-2xl font-bold mb-4">Mission Not Found</h2>
                    <Link to="/missions">
                        <button className="px-6 py-3 bg-accent-teal text-primary-foreground font-heading font-bold rounded-lg hover:scale-105 transition-all">
                            Back to Missions
                        </button>
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <div className="pt-24">
                {/* Back Button */}
                <section className="w-full px-8 py-6">
                    <div className="max-w-[120rem] mx-auto">
                        <Link to="/missions">
                            <button className="flex items-center gap-2 text-accent-teal hover:text-accent-green transition-colors font-paragraph text-sm">
                                <ArrowLeft className="w-4 h-4" />
                                Back to Missions
                            </button>
                        </Link>
                    </div>
                </section>

                {/* Mission Header */}
                <section className="relative w-full px-8 pb-12">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="bg-glass-background border border-glass-border rounded-3xl backdrop-blur-xl overflow-hidden"
                        >
                            <div className="grid lg:grid-cols-2 gap-8">
                                {/* Image */}
                                <div className="relative aspect-video lg:aspect-auto">
                                    {mission.thumbnail ? (
                                        <Image
                                            src={mission.thumbnail}
                                            alt={mission.missionName || 'Mission'}
                                            className="w-full h-full object-cover"
                                            width={800}
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-background/50 flex items-center justify-center">
                                            <MapPin className="w-24 h-24 text-foreground/20" />
                                        </div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="p-8 lg:p-12 space-y-6">
                                    <div>
                                        <span className={`inline-block px-4 py-2 rounded-full font-paragraph text-sm font-medium border mb-4 ${getStatusColor(mission.status)}`}>
                                            {mission.status || 'Unknown'}
                                        </span>
                                        <h1 className="font-heading text-4xl lg:text-5xl font-bold">
                                            {mission.missionName || 'Unnamed Mission'}
                                        </h1>
                                    </div>

                                    <div className="space-y-4">
                                        {mission.missionDateTime && (
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-accent-teal/10 rounded-xl flex items-center justify-center">
                                                    <Calendar className="w-6 h-6 text-accent-teal" />
                                                </div>
                                                <div>
                                                    <div className="font-paragraph text-xs text-foreground/60">Date & Time</div>
                                                    <div className="font-heading text-lg font-semibold">
                                                        {format(new Date(mission.missionDateTime), 'MMMM dd, yyyy - HH:mm')}
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {mission.durationMinutes !== undefined && (
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-accent-green/10 rounded-xl flex items-center justify-center">
                                                    <Clock className="w-6 h-6 text-accent-green" />
                                                </div>
                                                <div>
                                                    <div className="font-paragraph text-xs text-foreground/60">Duration</div>
                                                    <div className="font-heading text-lg font-semibold">
                                                        {mission.durationMinutes} minutes
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {mission.location && (
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-accent-purple/10 rounded-xl flex items-center justify-center">
                                                    <MapPin className="w-6 h-6 text-accent-purple" />
                                                </div>
                                                <div>
                                                    <div className="font-paragraph text-xs text-foreground/60">Location</div>
                                                    <div className="font-heading text-lg font-semibold">
                                                        {mission.location}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Telemetry Charts */}
                {telemetry.length > 0 && (
                    <section className="relative w-full px-8 py-12">
                        <div className="max-w-[120rem] mx-auto">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="space-y-8"
                            >
                                <h2 className="font-heading text-3xl font-bold">
                                    Telemetry <span className="text-accent-teal">Data</span>
                                </h2>

                                <div className="grid lg:grid-cols-2 gap-8">
                                    {/* Altitude & Speed */}
                                    <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-6">
                                        <h3 className="font-heading text-xl font-bold mb-6">Altitude & Speed</h3>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <LineChart data={chartData}>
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
                                                <Line type="monotone" dataKey="altitude" stroke="#00FFFF" strokeWidth={2} name="Altitude (m)" />
                                                <Line type="monotone" dataKey="speed" stroke="#39FF14" strokeWidth={2} name="Speed (km/h)" />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Battery Level */}
                                    <div className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-6">
                                        <h3 className="font-heading text-xl font-bold mb-6">Battery Level</h3>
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
                                                <Line type="monotone" dataKey="battery" stroke="#BF00FF" strokeWidth={2} name="Battery (%)" />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </section>
                )}

                {/* Mission Events */}
                {events.length > 0 && (
                    <section className="relative w-full px-8 py-12">
                        <div className="max-w-[120rem] mx-auto">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="space-y-8"
                            >
                                <h2 className="font-heading text-3xl font-bold">
                                    Mission <span className="text-accent-green">Events</span>
                                </h2>

                                <div className="space-y-4">
                                    {events.slice(0, 20).map((event, index) => {
                                        const EventIcon = getEventIcon(event.eventType);
                                        return (
                                            <motion.div
                                                key={event._id}
                                                initial={{ opacity: 0, x: -30 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: index * 0.05, duration: 0.4 }}
                                                className="bg-glass-background border border-glass-border rounded-xl backdrop-blur-xl p-6 hover:border-accent-teal/50 transition-all"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${event.isAlert ? 'bg-destructive/20' : 'bg-accent-teal/10'
                                                        }`}>
                                                        <EventIcon className={`w-6 h-6 ${event.isAlert ? 'text-destructive' : 'text-accent-teal'}`} />
                                                    </div>
                                                    <div className="flex-1 space-y-2">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div>
                                                                <div className="font-heading text-lg font-semibold">{event.eventType || 'Event'}</div>
                                                                {event.eventTimestamp && (
                                                                    <div className="font-paragraph text-xs text-foreground/60">
                                                                        {format(new Date(event.eventTimestamp), 'MMM dd, yyyy HH:mm:ss')}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {event.severityLevel && (
                                                                <span className="px-3 py-1 bg-glass-background border border-glass-border rounded-full font-paragraph text-xs">
                                                                    {event.severityLevel}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {event.description && (
                                                            <p className="font-paragraph text-sm text-foreground/70">{event.description}</p>
                                                        )}
                                                        {event.autonomyState && (
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-paragraph text-xs text-foreground/60">Autonomy State:</span>
                                                                <span className="font-paragraph text-xs text-accent-teal">{event.autonomyState}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        </div>
                    </section>
                )}
            </div>

            <Footer />
        </div>
    );
}
