import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    const footerSections = [
        {
            title: 'Platform',
            links: [
                { label: 'Dashboard', path: '/dashboard' },
                { label: 'Missions', path: '/missions' },
                { label: 'About', path: '/about' },
                { label: 'Documentation', path: '/about#documentation' },
            ],
        },
        {
            title: 'Resources',
            links: [
                { label: 'Technical Specs', path: '/about#specifications' },
                { label: 'System Architecture', path: '/about#architecture' },
                { label: 'API Reference', path: '/about#api' },
                { label: 'Integration Guide', path: '/about#integration' },
            ],
        },
        {
            title: 'Support',
            links: [
                { label: 'Contact', path: '#contact' },
                { label: 'Status', path: '#status' },
                { label: 'Security', path: '#security' },
                { label: 'Privacy', path: '#privacy' },
            ],
        },
    ];

    const socialLinks = [
        { icon: Github, href: '#github', label: 'GitHub' },
        { icon: Twitter, href: '#twitter', label: 'Twitter' },
        { icon: Linkedin, href: '#linkedin', label: 'LinkedIn' },
        { icon: Mail, href: '#contact', label: 'Contact' },
    ];

    return (
        <footer className="relative w-full bg-gradient-to-b from-background to-accent-teal/5 border-t border-glass-border">
            <div className="max-w-[120rem] mx-auto px-8 py-16">
                {/* Main Footer Content */}
                <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
                    {/* Brand Column */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-accent-teal/20 rounded-xl flex items-center justify-center">
                                <Zap className="w-7 h-7 text-accent-teal" />
                            </div>
                            <div>
                                <div className="font-heading text-2xl font-bold text-foreground">QUANTUM</div>
                                <div className="font-paragraph text-sm text-accent-teal tracking-wider">TACTICAL SYSTEMS</div>
                            </div>
                        </div>
                        <p className="font-paragraph text-sm text-foreground/70 leading-relaxed max-w-md">
                            Next-generation mission control platform for modular tactical drone systems.
                            Real-time telemetry, live video streaming, and autonomous operations monitoring.
                        </p>
                        <div className="flex gap-4">
                            {socialLinks.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="w-10 h-10 bg-glass-background border border-glass-border rounded-lg flex items-center justify-center hover:border-accent-teal hover:bg-accent-teal/10 transition-all duration-300"
                                >
                                    <social.icon className="w-5 h-5 text-foreground/70 hover:text-accent-teal transition-colors" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link Columns */}
                    {footerSections.map((section, index) => (
                        <div key={index} className="space-y-4">
                            <h3 className="font-heading text-lg font-bold text-foreground">{section.title}</h3>
                            <ul className="space-y-3">
                                {section.links.map((link, linkIndex) => (
                                    <li key={linkIndex}>
                                        <Link
                                            to={link.path}
                                            className="font-paragraph text-sm text-foreground/70 hover:text-accent-teal transition-colors duration-300"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-glass-border">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="font-paragraph text-sm text-foreground/60">
                            © {currentYear} Quantum Tactical Systems. All rights reserved.
                        </p>
                        <div className="flex gap-6">
                            <a href="#terms" className="font-paragraph text-sm text-foreground/60 hover:text-accent-teal transition-colors">
                                Terms of Service
                            </a>
                            <a href="#privacy" className="font-paragraph text-sm text-foreground/60 hover:text-accent-teal transition-colors">
                                Privacy Policy
                            </a>
                            <a href="#cookies" className="font-paragraph text-sm text-foreground/60 hover:text-accent-teal transition-colors">
                                Cookie Policy
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
