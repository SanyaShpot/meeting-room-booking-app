'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { DoorOpen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { createRoom, updateRoom } from '@/services/rooms';
import { useAuth } from '@/contexts/AuthContext';
import { Room, CreateRoomData } from '@/types';

interface RoomFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    room?: Room | null;
}

interface RoomFormData {
    name: string;
    description: string;
}

export function RoomForm({ isOpen, onClose, onSuccess, room }: RoomFormProps) {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<RoomFormData>({
        defaultValues: {
            name: room?.name || '',
            description: room?.description || '',
        },
    });

    useEffect(() => {
        if (room) {
            reset({
                name: room.name,
                description: room.description,
            });
        } else {
            reset({
                name: '',
                description: '',
            });
        }
    }, [room, reset]);

    const onSubmit = async (data: RoomFormData) => {
        if (!user) return;

        setIsLoading(true);
        setError(null);

        try {
            if (room) {
                await updateRoom(room.id, data);
            } else {
                await createRoom(data, user.uid, user.email);
            }
            reset();
            onSuccess();
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to save room');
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
            title={room ? 'Edit Room' : 'Create New Room'}
        >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <Input
                    label="Room Name"
                    type="text"
                    placeholder="Conference Room A"
                    icon={<DoorOpen className="w-5 h-5" />}
                    error={errors.name?.message}
                    {...register('name', {
                        required: 'Room name is required',
                        minLength: {
                            value: 2,
                            message: 'Name must be at least 2 characters',
                        },
                    })}
                />

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-gray-300">
                        Description
                    </label>
                    <textarea
                        placeholder="A spacious room with projector and whiteboard..."
                        className="
              block w-full px-4 py-2.5 
              bg-gray-800/50 border border-gray-700 
              rounded-xl text-gray-100 placeholder-gray-500
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              transition-all duration-200
              resize-none h-24
            "
                        {...register('description')}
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
                        {room ? 'Save Changes' : 'Create Room'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
