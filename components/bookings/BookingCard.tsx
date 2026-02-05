'use client';

import { Calendar, Clock, User, Users, MoreVertical, Pencil, Trash2, UserPlus, UserMinus, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Booking } from '@/types';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';

interface BookingCardProps {
    booking: Booking;
    isAdmin: boolean;
    onEdit: (booking: Booking) => void;
    onDelete: (booking: Booking) => void;
    onJoin: (booking: Booking) => void;
    onLeave: (booking: Booking) => void;
}

export function BookingCard({ booking, isAdmin, onEdit, onDelete, onJoin, onLeave }: BookingCardProps) {
    const { user } = useAuth();

    const isParticipant = user ? booking.participants.includes(user.email) : false;
    const isCreator = user?.uid === booking.createdBy;
    const isPast = booking.endTime < new Date();

    const formatTime = (date: Date) => format(date, 'HH:mm');
    const formatDate = (date: Date) => format(date, 'EEE, MMM d');

    const menuItems = isPast
        ? [
            {
                label: 'Delete',
                icon: <Trash2 className="w-4 h-4" />,
                onClick: () => onDelete(booking),
                variant: 'danger' as const,
            },
        ]
        : [
            {
                label: 'Edit',
                icon: <Pencil className="w-4 h-4" />,
                onClick: () => onEdit(booking),
            },
            {
                label: 'Cancel',
                icon: <Trash2 className="w-4 h-4" />,
                onClick: () => onDelete(booking),
                variant: 'danger' as const,
            },
        ];

    return (
        <Card className={`relative group ${isPast ? 'opacity-75' : ''}`}>
            <div className="p-4">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(booking.startTime)}</span>
                            <span className="text-gray-600">•</span>
                            <Clock className="w-4 h-4" />
                            <span>{formatTime(booking.startTime)} - {formatTime(booking.endTime)}</span>
                            {isPast && (
                                <Badge variant="success" className="ml-2">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Completed
                                </Badge>
                            )}
                        </div>

                        <h3 className={`font-semibold text-lg mb-1 ${isPast ? 'text-gray-400' : 'text-white'}`}>
                            {booking.title}
                        </h3>

                        {booking.description && (
                            <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                                {booking.description}
                            </p>
                        )}

                        <div className="flex items-center gap-1.5 text-sm text-gray-500 mb-2">
                            <User className="w-3.5 h-3.5" />
                            <span>Created by {booking.createdByEmail}</span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 text-sm text-gray-400">
                                <Users className="w-4 h-4" />
                                <span>{booking.participants.length} participant{booking.participants.length !== 1 ? 's' : ''}</span>
                            </div>

                            {!isCreator && !isPast && (
                                <button
                                    onClick={() => isParticipant ? onLeave(booking) : onJoin(booking)}
                                    className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg transition-colors ${isParticipant
                                        ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                                        : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'
                                        }`}
                                >
                                    {isParticipant ? (
                                        <>
                                            <UserMinus className="w-3 h-3" />
                                            Leave
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="w-3 h-3" />
                                            Join
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>

                    {(isAdmin || isCreator) && (
                        <DropdownMenu
                            trigger={
                                <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                            }
                            items={menuItems}
                        />
                    )}
                </div>
            </div>
        </Card>
    );
}
