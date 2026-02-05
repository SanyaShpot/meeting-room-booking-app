'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { Mail, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { MemberItem } from './MemberItem';
import { addMemberToRoom, removeMemberFromRoom, updateMemberRole } from '@/services/rooms';
import { Room, RoomRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

interface AddMemberFormData {
    email: string;
    role: RoomRole;
}

interface MembersPanelProps {
    room: Room;
    isAdmin: boolean;
    onUpdate: () => void;
}

export function MembersPanel({ room, isAdmin, onUpdate }: MembersPanelProps) {
    const { user } = useAuth();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<AddMemberFormData>({
        defaultValues: {
            email: '',
            role: 'user',
        },
    });

    const onSubmit = async (data: AddMemberFormData) => {
        setIsLoading(true);
        setError(null);

        try {
            await addMemberToRoom(room.id, data.email, data.role);
            reset();
            setIsAddModalOpen(false);
            onUpdate();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to add member');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveMember = async (email: string) => {
        if (email === user?.email) {
            toast.warning("You can't remove yourself from the room");
            return;
        }

        if (!confirm(`Remove ${email} from this room?`)) return;

        try {
            await removeMemberFromRoom(room.id, email);
            toast.success(`${email} removed from room`);
            onUpdate();
        } catch (error) {
            console.error('Failed to remove member:', error);
            toast.error('Failed to remove member');
        }
    };

    const handleRoleChange = async (email: string, newRole: RoomRole) => {
        try {
            await updateMemberRole(room.id, email, newRole);
            toast.success('Role updated');
            onUpdate();
        } catch (error) {
            console.error('Failed to update role:', error);
            toast.error('Failed to update role');
        }
    };

    return (
        <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">Members</h2>
                {isAdmin && (
                    <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add
                    </Button>
                )}
            </div>

            <div className="space-y-3">
                {room.members.map((member) => (
                    <MemberItem
                        key={member.email}
                        member={member}
                        isAdmin={isAdmin}
                        isCurrentUser={member.email === user?.email}
                        isCreator={member.uid === room.createdBy}
                        onRemove={() => handleRemoveMember(member.email)}
                        onRoleChange={(role) => handleRoleChange(member.email, role)}
                    />
                ))}
            </div>

            <Modal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    reset();
                    setError(null);
                }}
                title="Add Member"
            >
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="colleague@company.com"
                        icon={<Mail className="w-5 h-5" />}
                        error={errors.email?.message}
                        {...register('email', {
                            required: 'Email is required',
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: 'Invalid email address',
                            },
                        })}
                    />

                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-gray-300">
                            Role
                        </label>
                        <select
                            className="
                block w-full px-4 py-2.5 
                bg-gray-800/50 border border-gray-700 
                rounded-xl text-gray-100
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                transition-all duration-200
              "
                            {...register('role')}
                        >
                            <option value="user">User - Can view and join bookings</option>
                            <option value="admin">Admin - Full access</option>
                        </select>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => {
                                setIsAddModalOpen(false);
                                reset();
                                setError(null);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="flex-1" isLoading={isLoading}>
                            Add Member
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
