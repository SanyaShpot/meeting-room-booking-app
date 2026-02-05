export type RoomRole = 'admin' | 'user';

export interface RoomMember {
    email: string;
    uid?: string;
    role: RoomRole;
    addedAt: Date;
}

export interface Room {
    id: string;
    name: string;
    description: string;
    createdBy: string;
    createdAt: Date;
    members: RoomMember[];
}

export interface CreateRoomData {
    name: string;
    description: string;
}

export interface UpdateRoomData {
    name?: string;
    description?: string;
}
