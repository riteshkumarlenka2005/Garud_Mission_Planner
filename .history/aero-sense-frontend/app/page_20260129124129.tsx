// HPI 1.7-G
import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    motion,
    useScroll,
    useTransform,
    useSpring,
    useInView,
    AnimatePresence
} from 'framer-motion';
import {
    Rocket,
    Activity,
    Database,
    Shield,
    ArrowRight,
    Zap,
    Radio,
    Eye,
    Cpu,
    Crosshair,
    Globe,
    Server,
    Wifi,
    Terminal,
    Layers
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Image } from '@/components/ui/image';

// --- Canonical Data Sources ---
const CAPABILITIES = [
    {
        icon: Activity,
        title: 'Real-Time Telemetry',
        description: 'Monitor live altitude, speed, battery, GPS coordinates, and environmental data with millisecond precision.',
        id: 'cap-01'
    },
    {
        icon: Eye,
        title: 'Live Video & Imagery',
        description: 'Stream HD video feeds and capture high-resolution imagery with HUD overlays and tactical annotations.',
        id: 'cap-02'
    },
    {
        icon: Radio,
        title: 'Autonomous Operations',
        description: 'Track autonomy states, mission waypoints, and AI-driven decision-making in real-time.',
        id: 'cap-03'
    },
    {
        icon: Shield,
        title: 'Mission Intelligence',
        description: 'Access comprehensive mission logs, event timelines, and system health diagnostics.',
        id: 'cap-04'
    },
];

const STATS = [
    { value: '< 50ms', label: 'Latency' },
    { value: '100%', label: 'Uptime' },
    { value: '4K', label: 'Video Quality' },
    { value: 'Real-Time', label: 'Data Sync' },
];

const SYSTEM_LOGS = [
    "INITIALIZING QUANTUM CORE...",
    "ESTABLISHING SECURE UPLINK...",
    "CALIBRATING SENSORS...",
    "NETWORK LATENCY: 12ms",
    "ENCRYPTION: AES-256",
    "SYSTEM STATUS: NOMINAL",
    "READY FOR DEPLOYMENT"
];

const TECH_STACK = [
    { label: 'Frontend', tech: 'React + TypeScript + Zustand', icon: Layers },
    { label: 'Backend', tech: 'FastAPI + WebSocket', icon: Server },
    { label: 'Database', tech: 'Firebase Realtime Database', icon: Database },
    { label: 'Streaming', tech: 'WebRTC + HLS', icon: Wifi },
    { label: 'Hardware', tech: 'Raspberry Pi + ESP32', icon: Cpu },
];

// --- Components ---

const ScopedStyles = () => (
    <style>{`
    .clip-corner-br {
      clip-path: polygon(0 0, 100% 0, 100% 85%, 90% 100%, 0 100%);
    }
    .clip-corner-tl {
      clip-path: polygon(10% 0, 100% 0, 100% 100%, 0 100%, 0 15%);
    }
    .clip-hex {
      clip-path: polygon(10% 0, 90% 0, 100% 50%, 90% 100%, 10% 100%, 0 50%);
    }
    .grid-bg {
      background-size: 40px 40px;
      background-image: linear-gradient(to right, rgba(0, 255, 255, 0.05) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(0, 255, 255, 0.05) 1px, transparent 1px);
    }
    .scanline {
      background: linear-gradient(to bottom, transparent 50%, rgba(0, 255, 255, 0.02) 51%, transparent 51%);
      background-size: 100% 4px;
    }
    .text-glow {
      text-shadow: 0 0 20px rgba(0, 255, 255, 0.5);
    }
  `}</style>
);

const SectionDivider = () => (
    <div className="w-full flex items-center justify-center py-12 opacity-30">
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-accent-teal to-transparent" />
        <div className="mx-4 text-accent-teal text-[10px] font-paragraph tracking-[0.3em]">SYSTEM_DIVIDER</div>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-accent-teal to-transparent" />
    </div>
);

const AnimatedCounter = ({ value, label }: { value: string, label: string }) => {
    return (
        <div className="flex flex-col items-start border-l-2 border-accent-teal/30 pl-4">
            <motion.span
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="font-heading text-3xl font-bold text-foreground"
            >
                {value}
            </motion.span>
            <span className="font-paragraph text-xs text-accent-teal uppercase tracking-wider mt-1">{label}</span>
        </div>
    );
};

export default function HomePage() {
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const y1 = useTransform(scrollYProgress, [0, 1], [0, -100]);
    const y2 = useTransform(scrollYProgress, [0, 1], [0, 100]);

    return (
        <div ref={containerRef} className="min-h-screen bg-background text-foreground overflow-clip selection:bg-accent-teal/30 selection:text-accent-teal">
            <ScopedStyles />
            <Header />

            {/* --- HERO SECTION --- */}
            <section className="relative w-full min-h-screen flex flex-col justify-center overflow-hidden pt-20">
                {/* Background Elements */}
                <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background pointer-events-none" />
                <div className="absolute top-0 right-0 w-1/2 h-full bg-accent-teal/5 blur-[120px] pointer-events-none" />

                {/* Animated Scanline Overlay */}
                <div className="absolute inset-0 scanline pointer-events-none z-20 opacity-50" />

                <div className="relative z-10 w-full max-w-[120rem] mx-auto px-6 lg:px-12 grid lg:grid-cols-12 gap-20 items-center pb-32">

                    {/* Left Column: Typography & CTA */}
                    <div className="lg:col-span-8 flex flex-col gap-8 relative z-30 -ml-12">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="flex items-center gap-4"
                        >
                            <div className="h-px w-12 bg-accent-teal" />
                            <span className="font-paragraph text-xs text-accent-teal tracking-[0.2em] uppercase">
                                System Online • v2.4.0
                            </span>
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="font-heading text-6xl lg:text-8xl xl:text-9xl font-bold leading-[0.9] tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-foreground via-foreground to-foreground/50 dark:from-white dark:via-white dark:to-white/50"
                        >
                            QUANTUM<br />
                            <span className="text-accent-teal text-glow">TACTICAL</span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                            className="font-paragraph text-lg text-foreground/70 max-w-2xl leading-relaxed border-l border-accent-teal/20 pl-6"
                        >
                            The next-generation command interface for modular drone systems.
                            Visualize real-time telemetry, stream HD video, and execute autonomous missions with military-grade precision.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.6 }}
                            className="flex flex-wrap gap-6 pt-8"
                        >
                            <Link to="/dashboard" className="group relative">
                                <div className="absolute inset-0 bg-accent-teal blur-md opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
                                <button className="relative px-8 py-4 bg-accent-teal text-black font-heading font-bold text-lg clip-corner-br hover:bg-white transition-colors duration-300 flex items-center gap-3">
                                    INITIATE DASHBOARD
                                    <Zap className="w-5 h-5" />
                                </button>
                            </Link>

                            <Link to="/missions">
                                <button className="px-8 py-4 bg-transparent border border-accent-teal/30 text-accent-teal font-heading font-bold text-lg clip-corner-tl hover:bg-accent-teal/10 transition-colors duration-300 flex items-center gap-3">
                                    MISSION LOGS
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </Link>
                        </motion.div>
                    </div>

                    {/* Right Column: Visual HUD */}
                    <div className="lg:col-span-4 relative h-[60vh] lg:h-[80vh] flex items-center justify-center">
                        <motion.div
                            style={{ y: y1 }}
                            className="relative w-full h-full"
                        >
                            {/* Central HUD Element */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="relative w-[300px] h-[300px] lg:w-[500px] lg:h-[500px] border border-accent-teal/20 rounded-full animate-[spin_20s_linear_infinite] shrink-0">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-accent-teal rounded-full" />
                                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-accent-teal rounded-full" />
                                </div>
                                <div className="absolute w-[250px] h-[250px] lg:w-[400px] lg:h-[400px] border border-dashed border-accent-purple/30 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                            </div>

                            {/* Floating Data Cards */}
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.8 }}
                                className="absolute top-1/4 right-0 bg-glass-background border border-glass-border backdrop-blur-md p-4 w-48 clip-corner-br"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-paragraph text-accent-teal">ALTITUDE</span>
                                    <Activity className="w-3 h-3 text-accent-teal" />
                                </div>
                                <div className="text-2xl font-heading font-bold">1,240m</div>
                                <div className="w-full h-1 bg-muted mt-2">
                                    <div className="h-full w-[70%] bg-accent-teal" />
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 1.0 }}
                                className="absolute bottom-1/4 left-0 bg-glass-background border border-glass-border backdrop-blur-md p-4 w-48 clip-corner-tl"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-paragraph text-accent-purple">BATTERY</span>
                                    <Zap className="w-3 h-3 text-accent-purple" />
                                </div>
                                <div className="text-2xl font-heading font-bold">94%</div>
                                <div className="w-full h-1 bg-muted mt-2">
                                    <div className="h-full w-[94%] bg-accent-purple" />
                                </div>
                            </motion.div>

                            {/* Drone Image Placeholder */}
                            <div className="absolute inset-0 flex items-center justify-center z-0 opacity-80 mix-blend-screen">
                                <Image
                                    src="https://static.wixstatic.com/media/0f4bf0_15c7e932e28d4ea785eadd9f49794945~mv2.png?originWidth=576&originHeight=576"
                                    alt="Tactical Drone Wireframe"
                                    width={600}
                                    height={600}
                                    className="object-contain w-full h-full drop-shadow-[0_0_30px_rgba(0,255,255,0.3)] scale-125"
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Bottom Ticker */}
                <div className="absolute bottom-0 w-full bg-black/50 border-t border-accent-teal/20 py-3 overflow-hidden flex">
                    <motion.div
                        animate={{ x: ["0%", "-50%"] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="flex whitespace-nowrap gap-12 px-4"
                    >
                        {[...SYSTEM_LOGS, ...SYSTEM_LOGS].map((log, i) => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="w-1.5 h-1.5 bg-accent-green animate-pulse" />
                                <span className="font-paragraph text-xs text-accent-teal/70 tracking-widest">{log}</span>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* --- STATS BAR --- */}
            <section className="w-full border-y border-foreground/5 bg-background/40 backdrop-blur-sm">
                <div className="max-w-[120rem] mx-auto px-6 lg:px-12 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {STATS.map((stat, idx) => (
                            <AnimatedCounter key={idx} value={stat.value} label={stat.label} />
                        ))}
                    </div>
                </div>
            </section>

            {/* --- CAPABILITIES GRID --- */}
            <section id="capabilities" className="relative w-full py-32 px-6 lg:px-12 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-accent-purple/10 via-transparent to-transparent opacity-40" />

                <div className="max-w-[120rem] mx-auto relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-20 border-b border-border pb-8">
                        <div>
                            <h2 className="font-heading text-4xl lg:text-6xl font-bold mb-4">
                                PLATFORM <span className="text-accent-teal">CAPABILITIES</span>
                            </h2>
                            <p className="font-paragraph text-foreground/60 max-w-xl">
                                Advanced modular systems designed for high-stakes environments.
                            </p>
                        </div>
                        <div className="hidden md:block">
                            <Terminal className="w-12 h-12 text-accent-teal/20" />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-12 gap-6">
                        {CAPABILITIES.map((cap, index) => (
                            <motion.div
                                key={cap.id}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1, duration: 0.5 }}
                                className={`
                  group relative bg-glass-background border border-glass-border backdrop-blur-xl p-8 
                  hover:border-accent-teal/50 transition-all duration-500 overflow-hidden
                  ${index === 0 ? 'lg:col-span-8' : 'lg:col-span-4'}
                  ${index === 3 ? 'lg:col-span-8 lg:col-start-5' : ''}
                `}
                            >
                                {/* Hover Effect Background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                <div className="relative z-10 flex flex-col h-full justify-between">
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="p-3 bg-accent-teal/10 rounded-lg border border-accent-teal/20 group-hover:bg-accent-teal/20 transition-colors">
                                            <cap.icon className="w-6 h-6 text-accent-teal" />
                                        </div>
                                        <span className="font-paragraph text-xs text-muted-foreground/30">0{index + 1}</span>
                                    </div>

                                    <div>
                                        <h3 className="font-heading text-2xl font-bold mb-3 group-hover:text-accent-teal transition-colors">{cap.title}</h3>
                                        <p className="font-paragraph text-sm text-foreground/70 leading-relaxed">
                                            {cap.description}
                                        </p>
                                    </div>

                                    {/* Decorative Corner */}
                                    <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-accent-teal/20 rounded-tr-2xl opacity-50 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <SectionDivider />

            {/* --- IMMERSIVE PARALLAX TECH STACK --- */}
            <section className="relative w-full py-32 overflow-hidden">
                <div className="max-w-[120rem] mx-auto px-6 lg:px-12">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">

                        {/* Sticky Content */}
                        <div className="relative h-full">
                            <div className="sticky top-32 space-y-12">
                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-2 h-2 bg-accent-green rounded-full animate-pulse" />
                                        <span className="font-paragraph text-xs text-accent-green tracking-widest">SYSTEM ARCHITECTURE</span>
                                    </div>
                                    <h2 className="font-heading text-5xl lg:text-7xl font-bold leading-tight">
                                        BUILT FOR <br />
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-green to-accent-teal">
                                            PERFORMANCE
                                        </span>
                                    </h2>
                                </div>

                                <div className="space-y-6">
                                    {TECH_STACK.map((item, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="flex items-center gap-6 p-4 border-b border-border hover:border-accent-green/50 transition-colors group"
                                        >
                                            <div className="p-2 bg-accent rounded-md group-hover:bg-accent-green/10 transition-colors">
                                                <item.icon className="w-5 h-5 text-foreground group-hover:text-accent-green" />
                                            </div>
                                            <div>
                                                <div className="font-paragraph text-xs text-foreground/50 mb-1">{item.label}</div>
                                                <div className="font-heading text-lg font-semibold">{item.tech}</div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Parallax Visuals */}
                        <div className="relative min-h-[800px] flex items-center justify-center">
                            {/* Background Grid */}
                            <div className="absolute inset-0 border border-white/5 rounded-3xl bg-black/20 backdrop-blur-sm overflow-hidden">
                                <div className="absolute inset-0 grid-bg opacity-20" />
                            </div>

                            {/* Floating Elements */}
                            <motion.div style={{ y: y1 }} className="absolute top-20 right-10 z-20">
                                <div className="bg-black border border-accent-teal/30 p-6 rounded-xl shadow-[0_0_30px_rgba(0,255,255,0.1)] max-w-xs">
                                    <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                                        <span className="text-xs font-paragraph text-accent-teal">TELEMETRY_STREAM</span>
                                        <div className="w-2 h-2 bg-accent-teal rounded-full" />
                                    </div>
                                    <div className="space-y-2 font-paragraph text-xs text-accent-teal/80">
                                        <div className="flex justify-between"><span>LAT:</span> <span>34.0522 N</span></div>
                                        <div className="flex justify-between"><span>LNG:</span> <span>118.2437 W</span></div>
                                        <div className="flex justify-between"><span>SPD:</span> <span>45 KNOTS</span></div>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div style={{ y: y2 }} className="absolute bottom-20 left-10 z-20">
                                <div className="bg-black border border-accent-purple/30 p-6 rounded-xl shadow-[0_0_30px_rgba(191,0,255,0.1)] max-w-xs">
                                    <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                                        <span className="text-xs font-paragraph text-accent-purple">VIDEO_FEED</span>
                                        <div className="w-2 h-2 bg-accent-purple rounded-full" />
                                    </div>
                                    <div className="aspect-video bg-accent-purple/10 rounded border border-accent-purple/20 flex items-center justify-center">
                                        <Eye className="w-6 h-6 text-accent-purple/50" />
                                    </div>
                                    <div className="mt-2 text-right text-[10px] text-accent-purple">1080p • 60FPS • H.265</div>
                                </div>
                            </motion.div>

                            {/* Central Core */}
                            <div className="relative z-10 w-64 h-64 bg-gradient-to-br from-accent-green/20 to-accent-teal/20 rounded-full blur-3xl animate-pulse" />
                            <div className="relative z-10 w-full max-w-md aspect-square border border-white/10 rounded-full flex items-center justify-center">
                                <div className="w-[80%] h-[80%] border border-dashed border-white/20 rounded-full animate-[spin_30s_linear_infinite]" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Database className="w-16 h-16 text-white/20" />
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </section>

            {/* --- VISUAL BREATHER / FULL BLEED --- */}
            <section className="relative w-full h-[80vh] overflow-hidden flex items-center justify-center bg-black">
                <div className="absolute inset-0 opacity-40">
                    <Image
                        src="https://static.wixstatic.com/media/0f4bf0_ad626f6344984b0e9b9b2d1ecd640fe4~mv2.png?originWidth=1920&originHeight=1024"
                        alt="Drone Operations Background"
                        width={1920}
                        height={1080}
                        className="w-full h-full object-cover"
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background" />

                <div className="relative z-10 text-center max-w-4xl px-6">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <Crosshair className="w-16 h-16 text-accent-teal mx-auto mb-8 opacity-80" />
                        <h2 className="font-heading text-5xl lg:text-7xl font-bold mb-6 tracking-tight">
                            MISSION <span className="text-stroke-teal text-transparent bg-clip-text bg-gradient-to-b from-white to-transparent">CONTROL</span>
                        </h2>
                        <p className="font-paragraph text-xl text-white/80">
                            Complete situational awareness. Anywhere. Anytime.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* --- CTA SECTION --- */}
            <section className="relative w-full py-32 px-6 lg:px-12">
                <div className="max-w-[120rem] mx-auto">
                    <div className="relative bg-gradient-to-r from-accent-teal/10 via-accent-purple/10 to-accent-green/10 border border-border rounded-3xl p-12 lg:p-24 overflow-hidden text-center">

                        {/* Decorative Background */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent-teal via-accent-purple to-accent-green" />
                        <div className="absolute -right-20 -top-20 w-96 h-96 bg-accent-teal/20 rounded-full blur-[100px]" />
                        <div className="absolute -left-20 -bottom-20 w-96 h-96 bg-accent-purple/20 rounded-full blur-[100px]" />

                        <div className="relative z-10 space-y-8">
                            <h2 className="font-heading text-5xl lg:text-7xl font-bold">
                                READY TO <span className="text-accent-teal">DEPLOY?</span>
                            </h2>
                            <p className="font-paragraph text-lg text-foreground/70 max-w-2xl mx-auto">
                                Initialize the command interface and take control of your tactical operations.
                            </p>

                            <div className="flex flex-wrap justify-center gap-6 pt-8">
                                <Link to="/dashboard">
                                    <button className="px-12 py-6 bg-accent-teal text-black font-heading font-bold text-xl rounded-lg hover:scale-105 hover:shadow-[0_0_40px_rgba(0,255,255,0.4)] transition-all duration-300 flex items-center gap-3">
                                        <Rocket className="w-6 h-6" />
                                        LAUNCH DASHBOARD
                                    </button>
                                </Link>
                                <Link to="/about">
                                    <button className="px-12 py-6 bg-transparent border-2 border-foreground text-foreground font-heading font-bold text-xl rounded-lg hover:bg-foreground/5 hover:border-foreground/80 transition-all duration-300">
                                        SYSTEM SPECS
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
}
