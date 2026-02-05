import { ReactNode } from 'react';

type BadgeVariant = 'admin' | 'user' | 'default' | 'success' | 'warning';

interface BadgeProps {
    variant?: BadgeVariant;
    children: ReactNode;
    className?: string;
}

export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
    const variants: Record<BadgeVariant, string> = {
        admin: 'bg-purple-500/20 text-purple-300 border-purple-500/20',
        user: 'bg-gray-500/20 text-gray-300 border-gray-500/20',
        default: 'bg-gray-500/20 text-gray-300 border-gray-500/20',
        success: 'bg-green-500/20 text-green-300 border-green-500/20',
        warning: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/20',
    };

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${variants[variant]} ${className}`}
        >
            {children}
        </span>
    );
}
