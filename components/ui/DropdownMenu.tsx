'use client';

import { useState, useRef, ReactNode, MouseEvent } from 'react';
import { useClickOutside } from '@/hooks';

interface DropdownMenuItem {
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    variant?: 'default' | 'danger';
}

interface DropdownMenuProps {
    trigger: ReactNode;
    items: DropdownMenuItem[];
    className?: string;
}

export function DropdownMenu({ trigger, items, className = '' }: DropdownMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useClickOutside(containerRef, () => setIsOpen(false), isOpen);

    const handleTriggerClick = (e: MouseEvent) => {
        e.stopPropagation();
        setIsOpen(!isOpen);
    };

    const handleItemClick = (e: MouseEvent, onClick: () => void) => {
        e.stopPropagation();
        setIsOpen(false);
        onClick();
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <div onClick={handleTriggerClick}>
                {trigger}
            </div>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-10"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsOpen(false);
                        }}
                    />
                    <div className="absolute right-0 top-full mt-1 w-40 bg-gray-800 border border-gray-700 rounded-xl shadow-xl z-20 overflow-hidden">
                        {items.map((item, index) => (
                            <button
                                key={index}
                                onClick={(e) => handleItemClick(e, item.onClick)}
                                className={`flex items-center gap-2 w-full px-4 py-2.5 text-sm transition-colors ${item.variant === 'danger'
                                    ? 'text-red-400 hover:bg-red-500/10'
                                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
