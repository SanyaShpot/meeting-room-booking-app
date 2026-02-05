'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Calendar, DoorOpen, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Button } from '@/components/ui/Button';
import { BookingCard } from '@/components/bookings/BookingCard';
import { BookingForm } from '@/components/bookings/BookingForm';
import { MembersPanel } from '@/components/rooms/MembersPanel';
import { RoomForm } from '@/components/rooms/RoomForm';
import { getUserRoleInRoom } from '@/services/rooms';
import { deleteBooking, joinBooking, leaveBooking } from '@/services/bookings';
import { useAuth } from '@/contexts/AuthContext';
import { useRoomWithBookings } from '@/hooks';
import { Booking } from '@/types';

function RoomDetailContent() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const roomId = params.roomId as string;

    const {
        room,
        bookings,
        isLoading,
        reloadBookings,
        reloadAll,
    } = useRoomWithBookings(roomId, {
        onRoomNotFound: () => router.push('/rooms'),
    });

    const [isBookingFormOpen, setIsBookingFormOpen] = useState(false);
    const [isRoomFormOpen, setIsRoomFormOpen] = useState(false);
    const [editingBooking, setEditingBooking] = useState<Booking | null>(null);

    const userRole = room && user ? getUserRoleInRoom(room, user.email) : null;
    const isAdmin = userRole === 'admin';

    const handleEditBooking = (booking: Booking) => {
        setEditingBooking(booking);
        setIsBookingFormOpen(true);
    };

    const handleDeleteBooking = async (booking: Booking) => {
        if (!confirm(`Cancel booking "${booking.title}"?`)) return;

        try {
            await deleteBooking(booking.id);
            toast.success('Booking cancelled');
            await reloadBookings(room);
        } catch (error) {
            console.error('Failed to delete booking:', error);
            toast.error('Failed to cancel booking');
        }
    };

    const handleJoinBooking = async (booking: Booking) => {
        if (!user) return;
        try {
            await joinBooking(booking.id, user.email);
            await reloadBookings(room);
        } catch (error) {
            console.error('Failed to join booking:', error);
        }
    };

    const handleLeaveBooking = async (booking: Booking) => {
        if (!user) return;
        try {
            await leaveBooking(booking.id, user.email);
            await reloadBookings(room);
        } catch (error) {
            console.error('Failed to leave booking:', error);
        }
    };

    const handleBookingFormClose = () => {
        setIsBookingFormOpen(false);
        setEditingBooking(null);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
        );
    }

    if (!room) {
        return null;
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => router.push('/rooms')}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Rooms
                </button>

                <div className="flex items-start justify-between mb-8">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-14 h-14 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-2xl border border-blue-500/20">
                            <DoorOpen className="w-7 h-7 text-blue-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-white">{room.name}</h1>
                            {room.description && (
                                <p className="text-gray-400 mt-1">{room.description}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3">
                        {isAdmin && (
                            <Button variant="secondary" onClick={() => setIsRoomFormOpen(true)}>
                                Edit Room
                            </Button>
                        )}
                        {isAdmin && (
                            <Button onClick={() => setIsBookingFormOpen(true)}>
                                <Plus className="w-5 h-5 mr-2" />
                                New Booking
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-blue-400" />
                            Bookings
                        </h2>

                        {bookings.length === 0 ? (
                            <div className="text-center py-12 glass rounded-2xl">
                                <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                                <p className="text-gray-400">No bookings yet</p>
                                {isAdmin && (
                                    <Button
                                        className="mt-4"
                                        onClick={() => setIsBookingFormOpen(true)}
                                    >
                                        <Plus className="w-4 h-4 mr-2" />
                                        Create First Booking
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {bookings.map((booking) => (
                                    <BookingCard
                                        key={booking.id}
                                        booking={booking}
                                        isAdmin={isAdmin}
                                        onEdit={handleEditBooking}
                                        onDelete={handleDeleteBooking}
                                        onJoin={handleJoinBooking}
                                        onLeave={handleLeaveBooking}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <MembersPanel
                            room={room}
                            isAdmin={isAdmin}
                            onUpdate={reloadAll}
                        />
                    </div>
                </div>
            </main>

            <BookingForm
                isOpen={isBookingFormOpen}
                onClose={handleBookingFormClose}
                onSuccess={() => reloadBookings(room)}
                roomId={roomId}
                booking={editingBooking}
            />

            <RoomForm
                isOpen={isRoomFormOpen}
                onClose={() => setIsRoomFormOpen(false)}
                onSuccess={reloadAll}
                room={room}
            />
        </div>
    );
}

export default function RoomDetailPage() {
    return (
        <ProtectedRoute>
            <RoomDetailContent />
        </ProtectedRoute>
    );
}
