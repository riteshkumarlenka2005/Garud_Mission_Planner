import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Radio, Shield, Zap, Database, Cloud, Code, Layers, ExternalLink } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BaseCrudService } from '@/integrations';
import { SystemSpecifications } from '@/entities';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

export default function AboutPage() {
    const [specs, setSpecs] = useState<SystemSpecifications[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSpecs();
    }, []);

    const loadSpecs = async () => {
        setIsLoading(true);
        try {
            const result = await BaseCrudService.getAll<SystemSpecifications>('systemspecs');
            setSpecs(result.items);
        } catch (error) {
            console.error('Failed to load system specifications:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const systemArchitecture = [
        {
            icon: Cpu,
            title: 'Raspberry Pi 4',
            description: 'Primary compute unit handling video processing, telemetry aggregation, and mission control logic.',
            specs: ['Quad-core ARM Cortex-A72', '4GB RAM', 'Dual-band WiFi', 'Gigabit Ethernet'],
        },
        {
            icon: Radio,
            title: 'ESP32 Microcontroller',
            description: 'Real-time sensor data acquisition, motor control, and low-level hardware interfacing.',
            specs: ['Dual-core 240MHz', 'WiFi & Bluetooth', 'Low power consumption', 'GPIO expansion'],
        },
        {
            icon: Shield,
            title: 'Modular Payload System',
            description: 'Hot-swappable sensor modules including cameras, thermal imaging, LiDAR, and environmental sensors.',
            specs: ['Quick-release mounting', 'Power management', 'Data bus integration', 'Weatherproof'],
        },
        {
            icon: Database,
            title: 'Edge Computing',
            description: 'On-board AI inference for object detection, autonomous navigation, and real-time decision making.',
            specs: ['TensorFlow Lite', 'YOLO detection', 'Path planning', 'Collision avoidance'],
        },
    ];

    const techStack = [
        {
            category: 'Frontend',
            icon: Code,
            technologies: [
                { name: 'React 18', purpose: 'UI framework with concurrent rendering' },
                { name: 'TypeScript', purpose: 'Type-safe development' },
                { name: 'Zustand', purpose: 'Lightweight state management' },
                { name: 'TailwindCSS', purpose: 'Utility-first styling' },
                { name: 'Framer Motion', purpose: 'Fluid animations' },
                { name: 'Recharts', purpose: 'Data visualization' },
            ],
        },
        {
            category: 'Backend',
            icon: Layers,
            technologies: [
                { name: 'FastAPI', purpose: 'High-performance REST API' },
                { name: 'WebSocket', purpose: 'Real-time bidirectional communication' },
                { name: 'Python 3.11', purpose: 'Backend runtime' },
                { name: 'Pydantic', purpose: 'Data validation' },
                { name: 'asyncio', purpose: 'Asynchronous operations' },
            ],
        },
        {
            category: 'Infrastructure',
            icon: Cloud,
            technologies: [
                { name: 'Firebase Realtime DB', purpose: 'Live data synchronization' },
                { name: 'Firebase Storage', purpose: 'Media file hosting' },
                { name: 'WebRTC', purpose: 'Low-latency video streaming' },
                { name: 'HLS', purpose: 'Adaptive video delivery' },
                { name: 'Docker', purpose: 'Containerized deployment' },
            ],
        },
    ];

    const specsByCategory = specs.reduce((acc, spec) => {
        const category = spec.category || 'General';
        if (!acc[category]) acc[category] = [];
        acc[category].push(spec);
        return acc;
    }, {} as Record<string, SystemSpecifications[]>);

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            <div className="pt-24">
                {/* Hero Section */}
                <section className="relative w-full py-24 px-8 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent-teal/10 via-background to-accent-purple/5" />

                    <div className="relative z-10 max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="text-center max-w-4xl mx-auto space-y-6"
                        >
                            <div className="inline-block px-6 py-3 bg-glass-background border border-glass-border rounded-full backdrop-blur-sm mb-4">
                                <span className="font-paragraph text-sm text-accent-teal tracking-wider">SYSTEM OVERVIEW</span>
                            </div>
                            <h1 className="font-heading text-6xl lg:text-7xl font-bold">
                                Platform <span className="text-accent-teal">Architecture</span>
                            </h1>
                            <p className="font-paragraph text-lg text-foreground/70 leading-relaxed">
                                A comprehensive look at the hardware, software, and infrastructure powering
                                the next generation of tactical drone operations.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* System Architecture */}
                <section id="architecture" className="relative w-full py-24 px-8">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="text-center mb-16"
                        >
                            <h2 className="font-heading text-5xl font-bold mb-6">
                                Hardware <span className="text-accent-green">Components</span>
                            </h2>
                            <p className="font-paragraph text-lg text-foreground/70 max-w-3xl mx-auto">
                                Military-grade hardware designed for reliability, modularity, and performance in demanding environments.
                            </p>
                        </motion.div>

                        <div className="grid md:grid-cols-2 gap-8">
                            {systemArchitecture.map((component, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1, duration: 0.6 }}
                                    className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8 hover:border-accent-teal/50 transition-all duration-300"
                                >
                                    <div className="flex items-start gap-6">
                                        <div className="w-16 h-16 bg-accent-teal/10 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <component.icon className="w-8 h-8 text-accent-teal" />
                                        </div>
                                        <div className="flex-1 space-y-4">
                                            <h3 className="font-heading text-2xl font-bold">{component.title}</h3>
                                            <p className="font-paragraph text-sm text-foreground/70 leading-relaxed">
                                                {component.description}
                                            </p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {component.specs.map((spec, specIndex) => (
                                                    <div
                                                        key={specIndex}
                                                        className="px-3 py-2 bg-background/50 rounded-lg border border-glass-border"
                                                    >
                                                        <span className="font-paragraph text-xs text-foreground/80">{spec}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Tech Stack */}
                <section id="tech-stack" className="relative w-full py-24 px-8 bg-gradient-to-b from-background to-accent-teal/5">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="text-center mb-16"
                        >
                            <h2 className="font-heading text-5xl font-bold mb-6">
                                Technology <span className="text-accent-teal">Stack</span>
                            </h2>
                            <p className="font-paragraph text-lg text-foreground/70 max-w-3xl mx-auto">
                                Modern, scalable technologies chosen for performance, reliability, and developer experience.
                            </p>
                        </motion.div>

                        <div className="grid lg:grid-cols-3 gap-8">
                            {techStack.map((stack, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1, duration: 0.6 }}
                                    className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                >
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="w-12 h-12 bg-accent-teal/10 rounded-xl flex items-center justify-center">
                                            <stack.icon className="w-6 h-6 text-accent-teal" />
                                        </div>
                                        <h3 className="font-heading text-2xl font-bold">{stack.category}</h3>
                                    </div>
                                    <div className="space-y-4">
                                        {stack.technologies.map((tech, techIndex) => (
                                            <div key={techIndex} className="space-y-1">
                                                <div className="font-heading text-sm font-semibold text-foreground">{tech.name}</div>
                                                <div className="font-paragraph text-xs text-foreground/60">{tech.purpose}</div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* System Specifications */}
                <section id="specifications" className="relative w-full py-24 px-8">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="text-center mb-16"
                        >
                            <h2 className="font-heading text-5xl font-bold mb-6">
                                Technical <span className="text-accent-green">Specifications</span>
                            </h2>
                            <p className="font-paragraph text-lg text-foreground/70 max-w-3xl mx-auto">
                                Detailed system specifications and performance characteristics.
                            </p>
                        </motion.div>

                        <div className="min-h-[400px]">
                            {isLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <LoadingSpinner />
                                </div>
                            ) : specs.length > 0 ? (
                                <div className="space-y-8">
                                    {Object.entries(specsByCategory).map(([category, categorySpecs], index) => (
                                        <motion.div
                                            key={category}
                                            initial={{ opacity: 0, y: 30 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: index * 0.1, duration: 0.6 }}
                                            className="bg-glass-background border border-glass-border rounded-2xl backdrop-blur-xl p-8"
                                        >
                                            <h3 className="font-heading text-2xl font-bold mb-6 text-accent-teal">{category}</h3>
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {categorySpecs.map((spec) => (
                                                    <div key={spec._id} className="space-y-3">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex-1">
                                                                <div className="font-heading text-lg font-semibold text-foreground">
                                                                    {spec.componentName}
                                                                </div>
                                                                <div className="font-paragraph text-sm text-accent-teal mt-1">
                                                                    {spec.specificationValue}
                                                                </div>
                                                            </div>
                                                            {spec.documentationLink && (
                                                                <a
                                                                    href={spec.documentationLink}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-accent-teal hover:text-accent-green transition-colors"
                                                                    aria-label="View documentation"
                                                                >
                                                                    <ExternalLink className="w-5 h-5" />
                                                                </a>
                                                            )}
                                                        </div>
                                                        {spec.technicalNotes && (
                                                            <p className="font-paragraph text-xs text-foreground/60 leading-relaxed">
                                                                {spec.technicalNotes}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20">
                                    <Zap className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
                                    <p className="font-paragraph text-foreground/60">No specifications available</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Documentation */}
                <section id="documentation" className="relative w-full py-24 px-8 bg-gradient-to-b from-background to-accent-purple/5">
                    <div className="max-w-[120rem] mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="bg-glass-background border border-glass-border rounded-3xl backdrop-blur-xl p-16 text-center"
                        >
                            <h2 className="font-heading text-5xl font-bold mb-6">
                                Need More <span className="text-accent-teal">Information</span>?
                            </h2>
                            <p className="font-paragraph text-lg text-foreground/70 max-w-2xl mx-auto mb-10">
                                Access comprehensive API documentation, integration guides, and developer resources.
                            </p>
                            <div className="flex flex-wrap gap-4 justify-center">
                                <a href="#api-docs">
                                    <button className="px-8 py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(0,255,255,0.5)]">
                                        API Documentation
                                    </button>
                                </a>
                                <a href="#integration">
                                    <button className="px-8 py-4 bg-transparent text-accent-teal border-2 border-accent-teal font-heading font-medium text-lg rounded-lg transition-all duration-300 hover:bg-accent-teal/10 hover:scale-105">
                                        Integration Guide
                                    </button>
                                </a>
                            </div>
                        </motion.div>
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
}
