import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, ChevronRight, Filter } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BaseCrudService } from '@/integrations';
import { Missions } from '@/entities';
import { Image } from '@/components/ui/image';
import { format } from 'date-fns';

export default function MissionsPage() {
    const [missions, setMissions] = useState<Missions[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [hasNext, setHasNext] = useState(false);
    const [skip, setSkip] = useState(0);
    const [filterStatus, setFilterStatus] = useState<string>('all');

    useEffect(() => {
        loadMissions();
    }, [skip, filterStatus]);

    const loadMissions = async () => {
        setIsLoading(true);
        try {
            const result = await BaseCrudService.getAll<Missions>('missions', {}, { limit: 12, skip });

            let filteredItems = result.items;
            if (filterStatus !== 'all') {
                filteredItems = result.items.filter(m => m.status?.toLowerCase() === filterStatus.toLowerCase());
            }

            if (skip === 0) {
                setMissions(filteredItems);
            } else {
                setMissions(prev => [...prev, ...filteredItems]);
            }
            setHasNext(result.hasNext);
        } catch (error) {
            console.error('Failed to load missions:', error);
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

    const statusOptions = ['all', 'active', 'completed', 'scheduled', 'failed'];

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <div className="pt-24">
                {/* Hero Section */}
                <section className="relative w-full py-24 px-8 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent-green/10 via-background to-accent-teal/5" />

                    <div className="relative z-10 max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="text-center max-w-4xl mx-auto space-y-6"
                        >
                            <div className="inline-block px-6 py-3 bg-glass-background border border-glass-border rounded-full backdrop-blur-sm mb-4">
                                <span className="font-paragraph text-sm text-accent-teal tracking-wider">MISSION ARCHIVE</span>
                            </div>
                            <h1 className="font-heading text-6xl lg:text-7xl font-bold">
                                Mission <span className="text-accent-green">Operations</span>
                            </h1>
                            <p className="font-paragraph text-lg text-foreground/70 leading-relaxed">
                                Browse historical mission data, telemetry logs, and operational insights from tactical drone deployments.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Filters */}
                <section className="relative w-full px-8 pb-8">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-6"
                        >
                            <div className="flex items-center gap-4 flex-wrap">
                                <div className="flex items-center gap-3">
                                    <Filter className="w-5 h-5 text-accent-teal" />
                                    <span className="font-heading text-sm font-semibold">Filter by Status:</span>
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    {statusOptions.map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => {
                                                setFilterStatus(status);
                                                setSkip(0);
                                            }}
                                            className={`px-4 py-2 rounded-lg font-paragraph text-sm font-medium transition-all duration-300 ${filterStatus === status
                                                    ? 'bg-accent-teal text-primary-foreground'
                                                    : 'bg-glass-background border border-glass-border text-foreground hover:border-accent-teal/50'
                                                }`}
                                        >
                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Missions Grid */}
                <section className="relative w-full px-8 py-12">
                    <div className="max-w-[120rem] mx-auto min-h-[600px]">
                        {isLoading && skip === 0 ? null : missions.length > 0 ? (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5 }}
                                className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                            >
                                {missions.map((mission, index) => (
                                    <motion.div
                                        key={mission._id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05, duration: 0.5 }}
                                    >
                                        <Link to={`/missions/${mission._id}`}>
                                            <div className="group bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl overflow-hidden hover:border-accent-teal/50 transition-all duration-300 hover:scale-[1.02]">
                                                {/* Thumbnail */}
                                                <div className="relative aspect-video overflow-hidden bg-background/50">
                                                    {mission.thumbnail ? (
                                                        <Image
                                                            src={mission.thumbnail}
                                                            alt={mission.missionName || 'Mission thumbnail'}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            width={400}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <MapPin className="w-16 h-16 text-foreground/20" />
                                                        </div>
                                                    )}
                                                    <div className="absolute top-4 right-4">
                                                        <span className={`px-3 py-1 rounded-full font-paragraph text-xs font-medium border ${getStatusColor(mission.status)}`}>
                                                            {mission.status || 'Unknown'}
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Content */}
                                                <div className="p-6 space-y-4">
                                                    <h3 className="font-heading text-xl font-bold text-foreground group-hover:text-accent-teal transition-colors">
                                                        {mission.missionName || 'Unnamed Mission'}
                                                    </h3>

                                                    <div className="space-y-2">
                                                        {mission.missionDateTime && (
                                                            <div className="flex items-center gap-3 text-foreground/70">
                                                                <Calendar className="w-4 h-4 text-accent-teal flex-shrink-0" />
                                                                <span className="font-paragraph text-sm">
                                                                    {format(new Date(mission.missionDateTime), 'MMM dd, yyyy')}
                                                                </span>
                                                            </div>
                                                        )}
                                                        {mission.durationMinutes !== undefined && (
                                                            <div className="flex items-center gap-3 text-foreground/70">
                                                                <Clock className="w-4 h-4 text-accent-teal flex-shrink-0" />
                                                                <span className="font-paragraph text-sm">
                                                                    {mission.durationMinutes} minutes
                                                                </span>
                                                            </div>
                                                        )}
                                                        {mission.location && (
                                                            <div className="flex items-center gap-3 text-foreground/70">
                                                                <MapPin className="w-4 h-4 text-accent-teal flex-shrink-0" />
                                                                <span className="font-paragraph text-sm truncate">
                                                                    {mission.location}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="pt-4 flex items-center justify-between border-t border-glass-border">
                                                        <span className="font-paragraph text-sm text-accent-teal">View Details</span>
                                                        <ChevronRight className="w-5 h-5 text-accent-teal group-hover:translate-x-1 transition-transform" />
                                                    </div>
                                                </div>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))}
                            </motion.div>
                        ) : (
                            <div className="text-center py-20">
                                <MapPin className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
                                <p className="font-paragraph text-foreground/60">No missions found</p>
                            </div>
                        )}

                        {/* Load More */}
                        {hasNext && !isLoading && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center mt-12"
                            >
                                <button
                                    onClick={() => setSkip(missions.length)}
                                    className="px-8 py-4 bg-accent-teal text-primary-foreground font-heading font-bold rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(0,255,255,0.5)]"
                                >
                                    Load More Missions
                                </button>
                            </motion.div>
                        )}

                        {isLoading && skip > 0 && (
                            <div className="text-center py-8">
                                <div className="inline-block w-8 h-8 border-4 border-accent-teal/30 border-t-accent-teal rounded-full animate-spin" />
                            </div>
                        )}
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
}
