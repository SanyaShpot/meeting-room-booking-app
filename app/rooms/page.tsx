'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Plus, DoorOpen, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Button } from '@/components/ui/Button';
import { RoomCard } from '@/components/rooms/RoomCard';
import { RoomForm } from '@/components/rooms/RoomForm';
import { getRoomsForUser, deleteRoom } from '@/services/rooms';
import { useAuth } from '@/contexts/AuthContext';
import { Room } from '@/types';

function RoomsContent() {
    const { user } = useAuth();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);

    const loadRooms = useCallback(async () => {
        if (!user) return;

        try {
            const userRooms = await getRoomsForUser(user.email);
            setRooms(userRooms);
        } catch (error) {
            console.error('Failed to load rooms:', error);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadRooms();
    }, [loadRooms]);

    const handleEdit = (room: Room) => {
        setEditingRoom(room);
        setIsFormOpen(true);
    };

    const handleDelete = async (room: Room) => {
        if (!confirm(`Are you sure you want to delete "${room.name}"? This will also delete all bookings for this room.`)) {
            return;
        }

        try {
            await deleteRoom(room.id);
            toast.success('Room deleted');
            await loadRooms();
        } catch (error) {
            console.error('Failed to delete room:', error);
            toast.error('Failed to delete room');
        }
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingRoom(null);
    };

    const handleFormSuccess = () => {
        loadRooms();
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Meeting Rooms</h1>
                        <p className="text-gray-400 mt-1">
                            Manage your meeting rooms and bookings
                        </p>
                    </div>
                    <Button onClick={() => setIsFormOpen(true)}>
                        <Plus className="w-5 h-5 mr-2" />
                        New Room
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                ) : rooms.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-800/50 rounded-2xl mb-4">
                            <DoorOpen className="w-8 h-8 text-gray-500" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-2">No rooms yet</h3>
                        <p className="text-gray-400 mb-6">
                            Create your first meeting room to get started
                        </p>
                        <Button onClick={() => setIsFormOpen(true)}>
                            <Plus className="w-5 h-5 mr-2" />
                            Create Room
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <RoomCard
                                key={room.id}
                                room={room}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </main>

            <RoomForm
                isOpen={isFormOpen}
                onClose={handleFormClose}
                onSuccess={handleFormSuccess}
                room={editingRoom}
            />
        </div>
    );
}

export default function RoomsPage() {
    return (
        <ProtectedRoute>
            <RoomsContent />
        </ProtectedRoute>
    );
}
