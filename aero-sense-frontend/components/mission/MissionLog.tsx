/**
 * MissionLog Component
 * ChatGPT-like event log with chat bubbles and auto-scroll
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MessageSquare,
    AlertTriangle,
    AlertCircle,
    CheckCircle,
    Radio,
    Navigation,
    Eye,
    Shield
} from 'lucide-react';

interface MissionEvent {
    id: string;
    eventType: string;
    description: string;
    severityLevel: 'info' | 'warning' | 'critical';
    autonomyState?: string;
    timestamp: string;
}

interface MissionLogProps {
    events?: MissionEvent[];
    maxEvents?: number;
    className?: string;
}

// Mock events for demo
const mockEventTypes = [
    { type: 'waypoint_reached', desc: 'Waypoint {n} reached successfully', severity: 'info' as const },
    { type: 'altitude_adjusted', desc: 'Altitude adjusted to optimal level', severity: 'info' as const },
    { type: 'obstacle_detected', desc: 'Obstacle detected at {d}m, initiating avoidance', severity: 'warning' as const },
    { type: 'wind_gust', desc: 'Strong wind gust detected ({s} km/h)', severity: 'warning' as const },
    { type: 'gps_lock', desc: 'GPS lock acquired, confidence at {c}%', severity: 'info' as const },
    { type: 'vision_nav', desc: 'Vision navigation mode activated', severity: 'info' as const },
    { type: 'battery_low', desc: 'Battery level at {b}%, recommend RTL', severity: 'warning' as const },
    { type: 'sensor_check', desc: 'All sensors nominal', severity: 'info' as const },
];

const autonomyStates = ['navigating', 'holding', 'avoiding_obstacle', 'vision_navigation', 'returning_home'];

const generateMockEvent = (index: number): MissionEvent => {
    const eventType = mockEventTypes[Math.floor(Math.random() * mockEventTypes.length)];
    let desc = eventType.desc
        .replace('{n}', String(Math.floor(Math.random() * 10) + 1))
        .replace('{d}', String(Math.floor(Math.random() * 50) + 5))
        .replace('{s}', String(Math.floor(Math.random() * 30) + 10))
        .replace('{c}', String(Math.floor(Math.random() * 20) + 80))
        .replace('{b}', String(Math.floor(Math.random() * 30) + 15));

    return {
        id: `evt_${Date.now()}_${index}`,
        eventType: eventType.type,
        description: desc,
        severityLevel: eventType.severity,
        autonomyState: autonomyStates[Math.floor(Math.random() * autonomyStates.length)],
        timestamp: new Date().toISOString(),
    };
};

export function MissionLog({
    events: externalEvents,
    maxEvents = 50,
    className = '',
}: MissionLogProps) {
    const [events, setEvents] = useState<MissionEvent[]>(
        externalEvents || Array.from({ length: 5 }, (_, i) => generateMockEvent(i))
    );
    const scrollRef = useRef<HTMLDivElement>(null);

    // Update events when external prop changes
    useEffect(() => {
        if (externalEvents) {
            setEvents(externalEvents);
        }
    }, [externalEvents]);

    // Mock: Add new event periodically
    useEffect(() => {
        if (externalEvents) return;

        const interval = setInterval(() => {
            setEvents(prev => {
                const newEvent = generateMockEvent(prev.length);
                return [newEvent, ...prev].slice(0, maxEvents);
            });
        }, 4000);

        return () => clearInterval(interval);
    }, [externalEvents, maxEvents]);

    // Auto-scroll on new events
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    }, [events.length]);

    const getEventIcon = (eventType: string, severity: string) => {
        if (severity === 'critical') return AlertCircle;
        if (severity === 'warning') return AlertTriangle;

        switch (eventType) {
            case 'waypoint_reached':
            case 'gps_lock':
                return Navigation;
            case 'vision_nav':
                return Eye;
            case 'sensor_check':
                return Shield;
            case 'obstacle_detected':
                return AlertTriangle;
            default:
                return CheckCircle;
        }
    };

    const getSeverityStyles = (severity: string) => {
        switch (severity) {
            case 'critical':
                return 'border-red-500/30 bg-red-500/10';
            case 'warning':
                return 'border-yellow-500/30 bg-yellow-500/10';
            default:
                return 'border-cyan-500/20 bg-cyan-500/5';
        }
    };

    const getSeverityIconColor = (severity: string) => {
        switch (severity) {
            case 'critical':
                return 'text-red-400';
            case 'warning':
                return 'text-yellow-400';
            default:
                return 'text-cyan-400';
        }
    };

    const formatTime = (timestamp: string) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <div className={`flex flex-col h-full ${className}`}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-foreground/70">
                    <MessageSquare className="w-4 h-4 text-accent-teal" />
                    <span className="text-sm font-medium">Mission Events</span>
                </div>
                <div className="flex items-center gap-1">
                    <Radio className="w-3 h-3 text-green-400 animate-pulse" />
                    <span className="text-xs text-foreground/50">Live</span>
                </div>
            </div>

            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-foreground/10 scrollbar-track-transparent"
            >
                <AnimatePresence mode="popLayout">
                    {events.map((event, index) => {
                        const Icon = getEventIcon(event.eventType, event.severityLevel);
                        return (
                            <motion.div
                                key={event.id}
                                layout
                                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                                transition={{ duration: 0.3, delay: index === 0 ? 0 : 0.05 }}
                                className={`
                                    relative p-3 rounded-xl border backdrop-blur-sm
                                    ${getSeverityStyles(event.severityLevel)}
                                    ${index === 0 ? 'ring-1 ring-accent-teal/30' : ''}
                                `}
                            >
                                <div className="flex gap-3">
                                    <div className={`flex-shrink-0 mt-0.5 ${getSeverityIconColor(event.severityLevel)}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="text-sm text-foreground/90 leading-relaxed">
                                                {event.description}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3 mt-1.5">
                                            <span className="text-xs text-foreground/40">
                                                {formatTime(event.timestamp)}
                                            </span>
                                            {event.autonomyState && (
                                                <span className="text-xs text-accent-teal/70 capitalize">
                                                    {event.autonomyState.replace(/_/g, ' ')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* New indicator */}
                                {index === 0 && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute -top-1 -right-1"
                                    >
                                        <span className="flex h-3 w-3">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-teal opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-accent-teal"></span>
                                        </span>
                                    </motion.div>
                                )}
                            </motion.div>
                        );
                    })}
                </AnimatePresence>

                {events.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-8 text-foreground/40">
                        <MessageSquare className="w-8 h-8 mb-2" />
                        <span className="text-sm">No events yet</span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MissionLog;
