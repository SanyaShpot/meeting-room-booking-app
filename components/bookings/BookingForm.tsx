'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, FileText } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { createBooking, updateBooking } from '@/services/bookings';
import { useAuth } from '@/contexts/AuthContext';
import { Booking, CreateBookingData } from '@/types';
import { format } from 'date-fns';

interface BookingFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    roomId: string;
    booking?: Booking | null;
}

interface BookingFormData {
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
}

export function BookingForm({ isOpen, onClose, onSuccess, roomId, booking }: BookingFormProps) {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getDefaultDate = () => format(new Date(), 'yyyy-MM-dd');
    const getDefaultStartTime = () => {
        const now = new Date();
        now.setMinutes(0);
        now.setHours(now.getHours() + 1);
        return format(now, 'HH:mm');
    };
    const getDefaultEndTime = () => {
        const now = new Date();
        now.setMinutes(0);
        now.setHours(now.getHours() + 2);
        return format(now, 'HH:mm');
    };

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<BookingFormData>({
        defaultValues: {
            title: booking?.title || '',
            description: booking?.description || '',
            date: booking ? format(booking.startTime, 'yyyy-MM-dd') : getDefaultDate(),
            startTime: booking ? format(booking.startTime, 'HH:mm') : getDefaultStartTime(),
            endTime: booking ? format(booking.endTime, 'HH:mm') : getDefaultEndTime(),
        },
    });

    useEffect(() => {
        if (booking) {
            reset({
                title: booking.title,
                description: booking.description || '',
                date: format(booking.startTime, 'yyyy-MM-dd'),
                startTime: format(booking.startTime, 'HH:mm'),
                endTime: format(booking.endTime, 'HH:mm'),
            });
        } else {
            reset({
                title: '',
                description: '',
                date: getDefaultDate(),
                startTime: getDefaultStartTime(),
                endTime: getDefaultEndTime(),
            });
        }
    }, [booking, reset]);

    const onSubmit = async (data: BookingFormData) => {
        if (!user) return;

        setIsLoading(true);
        setError(null);

        try {
            const startTime = new Date(`${data.date}T${data.startTime}`);
            const endTime = new Date(`${data.date}T${data.endTime}`);
            const now = new Date();

            if (endTime <= startTime) {
                setError('End time must be after start time');
                setIsLoading(false);
                return;
            }

            if (!booking && startTime < now) {
                setError('Cannot create bookings in the past');
                setIsLoading(false);
                return;
            }

            if (booking) {
                await updateBooking(booking.id, {
                    title: data.title,
                    description: data.description || undefined,
                    startTime,
                    endTime,
                });
            } else {
                await createBooking(
                    {
                        roomId,
                        title: data.title,
                        description: data.description || undefined,
                        startTime,
                        endTime,
                    },
                    user.uid,
                    user.email
                );
            }

            reset();
            onSuccess();
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to save booking');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        reset();
        setError(null);
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title={booking ? 'Edit Booking' : 'New Booking'}
            size="md"
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <Input
                    label="Title"
                    type="text"
                    placeholder="Team Standup"
                    icon={<FileText className="w-5 h-5" />}
                    error={errors.title?.message}
                    {...register('title', {
                        required: 'Title is required',
                        minLength: {
                            value: 2,
                            message: 'Title must be at least 2 characters',
                        },
                    })}
                />

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-300">
                        Description (optional)
                    </label>
                    <textarea
                        placeholder="Meeting agenda, notes, etc..."
                        className="
              block w-full px-4 py-2.5 
              bg-gray-800/50 border border-gray-700 
              rounded-xl text-gray-100 placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-all duration-200
              resize-none h-20
            "
                        {...register('description')}
                    />
                </div>

                <Input
                    label="Date"
                    type="date"
                    icon={<Calendar className="w-5 h-5" />}
                    error={errors.date?.message}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    {...register('date', {
                        required: 'Date is required',
                    })}
                />

                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Start Time"
                        type="time"
                        icon={<Clock className="w-5 h-5" />}
                        error={errors.startTime?.message}
                        {...register('startTime', {
                            required: 'Start time is required',
                        })}
                    />

                    <Input
                        label="End Time"
                        type="time"
                        icon={<Clock className="w-5 h-5" />}
                        error={errors.endTime?.message}
                        {...register('endTime', {
                            required: 'End time is required',
                        })}
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <Button
                        type="button"
                        variant="secondary"
                        className="flex-1"
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="flex-1"
                        isLoading={isLoading}
                    >
                        {booking ? 'Save Changes' : 'Create Booking'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
