'use client';

import { useRouter } from 'next/navigation';
import { DoorOpen, Users, Calendar, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Room } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { getUserRoleInRoom } from '@/services/rooms';

interface RoomCardProps {
    room: Room;
    onEdit: (room: Room) => void;
    onDelete: (room: Room) => void;
}

export function RoomCard({ room, onEdit, onDelete }: RoomCardProps) {
    const { user } = useAuth();
    const router = useRouter();

    const userRole = user ? getUserRoleInRoom(room, user.email) : null;
    const isAdmin = userRole === 'admin';

    const handleClick = () => {
        router.push(`/rooms/${room.id}`);
    };

    const menuItems = [
        {
            label: 'Edit',
            icon: <Pencil className="w-4 h-4" />,
            onClick: () => onEdit(room),
        },
        {
            label: 'Delete',
            icon: <Trash2 className="w-4 h-4" />,
            onClick: () => onDelete(room),
            variant: 'danger' as const,
        },
    ];

    return (
        <Card hover onClick={handleClick} className="relative group">
            <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-xl border border-blue-500/20">
                            <DoorOpen className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-white text-lg">{room.name}</h3>
                            <Badge variant={isAdmin ? 'admin' : 'user'}>
                                {userRole}
                            </Badge>
                        </div>
                    </div>

                    {isAdmin && (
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

                {room.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                        {room.description}
                    </p>
                )}

                <div className="flex items-center gap-4 pt-4 border-t border-gray-800">
                    <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                        <Users className="w-4 h-4" />
                        <span>{room.members.length} member{room.members.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>View bookings</span>
                    </div>
                </div>
            </div>
        </Card>
    );
}
