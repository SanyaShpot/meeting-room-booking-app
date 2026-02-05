'use client';

import { useState, useCallback, useEffect } from 'react';
import { getRoom } from '@/services/rooms';
import { getBookingsForRoom } from '@/services/bookings';
import { Room, Booking } from '@/types';

interface UseRoomWithBookingsOptions {
    onRoomNotFound?: () => void;
}

interface UseRoomWithBookingsReturn {
    room: Room | null;
    bookings: Booking[];
    isLoading: boolean;
    error: string | null;
    reloadRoom: () => Promise<Room | null>;
    reloadBookings: (roomData?: Room | null) => Promise<void>;
    reloadAll: () => Promise<void>;
}

export function useRoomWithBookings(
    roomId: string,
    options: UseRoomWithBookingsOptions = {}
): UseRoomWithBookingsReturn {
    const [room, setRoom] = useState<Room | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const reloadRoom = useCallback(async (): Promise<Room | null> => {
        try {
            const roomData = await getRoom(roomId);
            if (!roomData) {
                options.onRoomNotFound?.();
                return null;
            }
            setRoom(roomData);
            return roomData;
        } catch (err) {
            console.error('Failed to load room:', err);
            setError('Failed to load room');
            options.onRoomNotFound?.();
            return null;
        }
    }, [roomId, options]);

    const reloadBookings = useCallback(async (roomData?: Room | null): Promise<void> => {
        try {
            const currentRoom = roomData || room;
            const memberEmails = currentRoom?.members.map(m => m.email) || [];
            const bookingsData = await getBookingsForRoom(roomId, memberEmails);
            setBookings(bookingsData);
        } catch (err) {
            console.error('Failed to load bookings:', err);
            setError('Failed to load bookings');
        }
    }, [roomId, room]);

    const reloadAll = useCallback(async (): Promise<void> => {
        const roomData = await reloadRoom();
        await reloadBookings(roomData);
    }, [reloadRoom, reloadBookings]);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            setError(null);
            const roomData = await reloadRoom();
            await reloadBookings(roomData);
            setIsLoading(false);
        };
        loadData();
    }, [roomId]);

    return {
        room,
        bookings,
        isLoading,
        error,
        reloadRoom,
        reloadBookings,
        reloadAll,
    };
}
