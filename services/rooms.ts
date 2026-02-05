import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    getDocs,
    getDoc,
    query,
    where,
    serverTimestamp,
    Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Room, CreateRoomData, UpdateRoomData, RoomMember, RoomRole } from '@/types';

const ROOMS_COLLECTION = 'rooms';

function convertTimestampToDate(timestamp: Timestamp | Date): Date {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    return timestamp;
}

function roomFromFirestore(id: string, data: Record<string, unknown>): Room {
    return {
        id,
        name: data.name as string,
        description: data.description as string,
        createdBy: data.createdBy as string,
        createdAt: convertTimestampToDate(data.createdAt as Timestamp),
        members: ((data.members as Record<string, unknown>[]) || []).map((m) => ({
            email: m.email as string,
            uid: m.uid as string | undefined,
            role: m.role as RoomRole,
            addedAt: convertTimestampToDate(m.addedAt as Timestamp),
        })),
    };
}

export async function createRoom(
    data: CreateRoomData,
    creatorUid: string,
    creatorEmail: string
): Promise<Room> {
    const now = new Date();
    const roomData = {
        ...data,
        createdBy: creatorUid,
        createdAt: serverTimestamp(),
        members: [
            {
                email: creatorEmail,
                uid: creatorUid,
                role: 'admin' as RoomRole,
                addedAt: now,
            },
        ],
    };

    const docRef = await addDoc(collection(db, ROOMS_COLLECTION), roomData);

    return {
        id: docRef.id,
        ...data,
        createdBy: creatorUid,
        createdAt: now,
        members: roomData.members,
    };
}

export async function updateRoom(roomId: string, data: UpdateRoomData): Promise<void> {
    const roomRef = doc(db, ROOMS_COLLECTION, roomId);
    const updateData: { name?: string; description?: string } = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    await updateDoc(roomRef, updateData);
}

export async function deleteRoom(roomId: string): Promise<void> {
    const bookingsQuery = query(
        collection(db, 'bookings'),
        where('roomId', '==', roomId)
    );
    const bookingsSnapshot = await getDocs(bookingsQuery);

    const deletePromises = bookingsSnapshot.docs.map((bookingDoc) =>
        deleteDoc(bookingDoc.ref)
    );

    await Promise.all(deletePromises);
    await deleteDoc(doc(db, ROOMS_COLLECTION, roomId));
}

export async function getRoom(roomId: string): Promise<Room | null> {
    const roomDoc = await getDoc(doc(db, ROOMS_COLLECTION, roomId));

    if (!roomDoc.exists()) {
        return null;
    }

    return roomFromFirestore(roomDoc.id, roomDoc.data());
}

export async function getRoomsForUser(userEmail: string): Promise<Room[]> {
    const allRoomsSnapshot = await getDocs(collection(db, ROOMS_COLLECTION));

    const rooms: Room[] = [];
    allRoomsSnapshot.forEach((doc) => {
        const data = doc.data();
        const members = (data.members || []) as RoomMember[];
        const isMember = members.some((m) => m.email === userEmail);

        if (isMember) {
            rooms.push(roomFromFirestore(doc.id, data));
        }
    });

    return rooms;
}

export async function addMemberToRoom(
    roomId: string,
    email: string,
    role: RoomRole
): Promise<void> {
    const roomRef = doc(db, ROOMS_COLLECTION, roomId);
    const roomDoc = await getDoc(roomRef);

    if (!roomDoc.exists()) {
        throw new Error('Room not found');
    }

    const data = roomDoc.data();
    const members = (data.members || []) as RoomMember[];

    if (members.some((m) => m.email === email)) {
        throw new Error('User is already a member of this room');
    }

    const newMember: RoomMember = {
        email,
        role,
        addedAt: new Date(),
    };

    await updateDoc(roomRef, {
        members: [...members, newMember],
    });
}

export async function removeMemberFromRoom(roomId: string, email: string): Promise<void> {
    const roomRef = doc(db, ROOMS_COLLECTION, roomId);
    const roomDoc = await getDoc(roomRef);

    if (!roomDoc.exists()) {
        throw new Error('Room not found');
    }

    const data = roomDoc.data();
    const members = (data.members || []) as RoomMember[];

    const updatedMembers = members.filter((m) => m.email !== email);

    await updateDoc(roomRef, {
        members: updatedMembers,
    });
}

export async function updateMemberRole(
    roomId: string,
    email: string,
    newRole: RoomRole
): Promise<void> {
    const roomRef = doc(db, ROOMS_COLLECTION, roomId);
    const roomDoc = await getDoc(roomRef);

    if (!roomDoc.exists()) {
        throw new Error('Room not found');
    }

    const data = roomDoc.data();
    const members = (data.members || []) as RoomMember[];

    const updatedMembers = members.map((m) =>
        m.email === email ? { ...m, role: newRole } : m
    );

    await updateDoc(roomRef, {
        members: updatedMembers,
    });
}

export function getUserRoleInRoom(room: Room, userEmail: string): RoomRole | null {
    const member = room.members.find((m) => m.email === userEmail);
    return member?.role || null;
}
