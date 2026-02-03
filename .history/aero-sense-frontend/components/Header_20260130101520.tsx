import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Zap, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '@/stores/themeStore';

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const location = useLocation();
    const { isDark, toggleTheme } = useThemeStore();

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/about', label: 'About' },
        { path: '/mission', label: 'Live Mission' },
        { path: '/missions', label: 'Archive' },
        { path: '/dashboard', label: 'Dashboard' },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-glass-background border-b border-glass-border backdrop-blur-xl">
            <div className="max-w-[120rem] mx-auto px-8 py-4">
                <div className="flex items-center justify-between">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 bg-accent-teal/20 rounded-lg flex items-center justify-center group-hover:bg-accent-teal/30 transition-colors">
                            <Zap className="w-6 h-6 text-accent-teal" />
                        </div>
                        <div>
                            <div className="font-heading text-xl font-bold text-foreground">GARUDA</div>
                            <div className="font-paragraph text-xs text-accent-teal tracking-wider">AUTONOMOUS ANTI THREAT DRONE</div>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`px-6 py-3 font-heading font-medium rounded-lg transition-all duration-300 ${isActive(link.path)
                                    ? 'bg-accent-teal/20 text-accent-teal'
                                    : 'text-foreground hover:bg-glass-background hover:text-accent-teal'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Theme Toggle and Mobile Menu Button */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            className="w-10 h-10 flex items-center justify-center text-foreground hover:text-accent-teal transition-colors rounded-lg hover:bg-glass-background"
                            aria-label="Toggle theme"
                        >
                            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden w-10 h-10 flex items-center justify-center text-foreground hover:text-accent-teal transition-colors"
                            aria-label="Toggle menu"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-t border-glass-border bg-background/95 backdrop-blur-xl"
                    >
                        <nav className="px-8 py-6 space-y-2">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`block px-6 py-4 font-heading font-medium rounded-lg transition-all duration-300 ${isActive(link.path)
                                        ? 'bg-accent-teal/20 text-accent-teal'
                                        : 'text-foreground hover:bg-glass-background hover:text-accent-teal'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
