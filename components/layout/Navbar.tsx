'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/services/auth';
import { Calendar, LogOut, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function Navbar() {
    const { user } = useAuth();
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await signOut();
            router.push('/login');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <nav className="sticky top-0 z-40 glass border-b border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                            <Calendar className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-semibold text-white text-lg hidden sm:block">
                            Meeting Rooms
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/50 rounded-xl">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-300 hidden sm:block">
                                {user?.displayName || user?.email}
                            </span>
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                        >
                            {isLoggingOut ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <LogOut className="w-4 h-4" />
                            )}
                            <span className="ml-2 hidden sm:inline">Logout</span>
                        </Button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
