'use client';

import { Shield, User, Trash2, Crown } from 'lucide-react';
import { RoomMember, RoomRole } from '@/types';

interface MemberItemProps {
    member: RoomMember;
    isAdmin: boolean;
    isCurrentUser: boolean;
    isCreator: boolean;
    onRemove: () => void;
    onRoleChange: (role: RoomRole) => void;
}

export function MemberItem({ member, isAdmin, isCurrentUser, isCreator, onRemove, onRoleChange }: MemberItemProps) {
    return (
        <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-xl">
            <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${member.role === 'admin' ? 'bg-purple-500/20' : 'bg-gray-700/50'
                    }`}>
                    {member.role === 'admin' ? (
                        <Shield className="w-5 h-5 text-purple-400" />
                    ) : (
                        <User className="w-5 h-5 text-gray-400" />
                    )}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-white font-medium text-sm">{member.email}</span>
                        {isCreator && (
                            <span title="Room Creator">
                                <Crown className="w-4 h-4 text-yellow-500" />
                            </span>
                        )}
                        {isCurrentUser && (
                            <span className="text-xs text-gray-500">(you)</span>
                        )}
                    </div>
                    <span className={`text-xs ${member.role === 'admin' ? 'text-purple-400' : 'text-gray-500'
                        }`}>
                        {member.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                </div>
            </div>

            {isAdmin && !isCurrentUser && !isCreator && (
                <div className="flex items-center gap-2">
                    <select
                        value={member.role}
                        onChange={(e) => onRoleChange(e.target.value as RoomRole)}
                        className="px-2 py-1 text-xs bg-gray-700 border border-gray-600 rounded-lg text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                    <button
                        onClick={onRemove}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Remove member"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
