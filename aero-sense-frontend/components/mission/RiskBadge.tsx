/**
 * RiskBadge Component
 * Color-coded risk level indicator with animated pulse for high/critical levels
 */

import { motion } from 'framer-motion';
import { AlertTriangle, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

interface RiskBadgeProps {
    level: RiskLevel;
    showLabel?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const riskConfig = {
    low: {
        color: 'bg-green-500/20 text-green-400 border-green-500/30',
        icon: ShieldCheck,
        label: 'Low Risk',
        pulse: false,
    },
    medium: {
        color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        icon: Shield,
        label: 'Medium Risk',
        pulse: false,
    },
    high: {
        color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        icon: ShieldAlert,
        label: 'High Risk',
        pulse: true,
    },
    critical: {
        color: 'bg-red-500/20 text-red-400 border-red-500/30',
        icon: AlertTriangle,
        label: 'Critical',
        pulse: true,
    },
};

const sizeConfig = {
    sm: {
        badge: 'px-2 py-1 text-xs',
        icon: 'w-3 h-3',
    },
    md: {
        badge: 'px-3 py-1.5 text-sm',
        icon: 'w-4 h-4',
    },
    lg: {
        badge: 'px-4 py-2 text-base',
        icon: 'w-5 h-5',
    },
};

export function RiskBadge({
    level,
    showLabel = true,
    size = 'md',
    className = ''
}: RiskBadgeProps) {
    const config = riskConfig[level];
    const sizeStyles = sizeConfig[size];
    const Icon = config.icon;

    return (
        <motion.div
            className={`
                inline-flex items-center gap-1.5 rounded-full border font-medium
                ${config.color} ${sizeStyles.badge} ${className}
            `}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
        >
            {config.pulse ? (
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <Icon className={sizeStyles.icon} />
                </motion.div>
            ) : (
                <Icon className={sizeStyles.icon} />
            )}
            {showLabel && <span>{config.label}</span>}
        </motion.div>
    );
}

export default RiskBadge;
