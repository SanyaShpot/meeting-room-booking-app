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
import { Booking, CreateBookingData, UpdateBookingData } from '@/types';

const BOOKINGS_COLLECTION = 'bookings';

function convertTimestampToDate(timestamp: Timestamp | Date): Date {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    return timestamp;
}

function bookingFromFirestore(id: string, data: Record<string, unknown>): Booking {
    return {
        id,
        roomId: data.roomId as string,
        title: data.title as string,
        description: data.description as string | undefined,
        startTime: convertTimestampToDate(data.startTime as Timestamp),
        endTime: convertTimestampToDate(data.endTime as Timestamp),
        createdBy: data.createdBy as string,
        createdByEmail: data.createdByEmail as string,
        participants: (data.participants as string[]) || [],
        createdAt: convertTimestampToDate(data.createdAt as Timestamp),
    };
}

export async function checkBookingConflict(
    roomId: string,
    startTime: Date,
    endTime: Date,
    excludeBookingId?: string
): Promise<Booking[]> {
    const bookingsQuery = query(
        collection(db, BOOKINGS_COLLECTION),
        where('roomId', '==', roomId)
    );

    const snapshot = await getDocs(bookingsQuery);
    const conflicts: Booking[] = [];

    snapshot.forEach((doc) => {
        if (excludeBookingId && doc.id === excludeBookingId) {
            return;
        }

        const data = doc.data();
        const bookingStart = convertTimestampToDate(data.startTime as Timestamp);
        const bookingEnd = convertTimestampToDate(data.endTime as Timestamp);

        if (startTime < bookingEnd && endTime > bookingStart) {
            conflicts.push(bookingFromFirestore(doc.id, data));
        }
    });

    return conflicts;
}

export async function createBooking(
    data: CreateBookingData,
    creatorUid: string,
    creatorEmail: string
): Promise<Booking> {
    const conflicts = await checkBookingConflict(data.roomId, data.startTime, data.endTime);

    if (conflicts.length > 0) {
        throw new Error('This time slot is already booked. Please choose a different time.');
    }

    const bookingData: Record<string, unknown> = {
        roomId: data.roomId,
        title: data.title,
        startTime: Timestamp.fromDate(data.startTime),
        endTime: Timestamp.fromDate(data.endTime),
        createdBy: creatorUid,
        createdByEmail: creatorEmail,
        participants: [creatorEmail],
        createdAt: serverTimestamp(),
    };

    if (data.description) {
        bookingData.description = data.description;
    }

    const docRef = await addDoc(collection(db, BOOKINGS_COLLECTION), bookingData);

    return {
        id: docRef.id,
        roomId: data.roomId,
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        createdBy: creatorUid,
        createdByEmail: creatorEmail,
        participants: [creatorEmail],
        createdAt: new Date(),
    };
}

export async function updateBooking(
    bookingId: string,
    data: UpdateBookingData
): Promise<void> {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    const bookingDoc = await getDoc(bookingRef);

    if (!bookingDoc.exists()) {
        throw new Error('Booking not found');
    }

    const currentData = bookingDoc.data();

    if (data.startTime || data.endTime) {
        const startTime = data.startTime || convertTimestampToDate(currentData.startTime);
        const endTime = data.endTime || convertTimestampToDate(currentData.endTime);

        const conflicts = await checkBookingConflict(
            currentData.roomId as string,
            startTime,
            endTime,
            bookingId
        );

        if (conflicts.length > 0) {
            throw new Error('This time slot is already booked. Please choose a different time.');
        }
    }

    const updateData: Record<string, unknown> = {};

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.startTime) updateData.startTime = Timestamp.fromDate(data.startTime);
    if (data.endTime) updateData.endTime = Timestamp.fromDate(data.endTime);

    await updateDoc(bookingRef, updateData);
}

export async function deleteBooking(bookingId: string): Promise<void> {
    await deleteDoc(doc(db, BOOKINGS_COLLECTION, bookingId));
}

export async function getBooking(bookingId: string): Promise<Booking | null> {
    const bookingDoc = await getDoc(doc(db, BOOKINGS_COLLECTION, bookingId));

    if (!bookingDoc.exists()) {
        return null;
    }

    return bookingFromFirestore(bookingDoc.id, bookingDoc.data());
}

export async function getBookingsForRoom(
    roomId: string,
    roomMemberEmails?: string[],
    startDate?: Date,
    endDate?: Date
): Promise<Booking[]> {
    const bookingsQuery = query(
        collection(db, BOOKINGS_COLLECTION),
        where('roomId', '==', roomId)
    );

    const snapshot = await getDocs(bookingsQuery);
    const bookings: Booking[] = [];

    for (const docSnapshot of snapshot.docs) {
        const data = docSnapshot.data();
        const booking = bookingFromFirestore(docSnapshot.id, data);

        if (startDate && booking.startTime < startDate) continue;
        if (endDate && booking.startTime > endDate) continue;

        if (roomMemberEmails && roomMemberEmails.length > 0) {
            const validParticipants = booking.participants.filter(
                (p) => roomMemberEmails.includes(p)
            );

            if (validParticipants.length !== booking.participants.length) {
                await updateDoc(docSnapshot.ref, { participants: validParticipants });
                booking.participants = validParticipants;
            }
        }

        bookings.push(booking);
    }

    return bookings.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
}

export async function joinBooking(bookingId: string, userEmail: string): Promise<void> {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    const bookingDoc = await getDoc(bookingRef);

    if (!bookingDoc.exists()) {
        throw new Error('Booking not found');
    }

    const data = bookingDoc.data();
    const participants = (data.participants as string[]) || [];

    if (participants.includes(userEmail)) {
        return;
    }

    await updateDoc(bookingRef, {
        participants: [...participants, userEmail],
    });
}

export async function leaveBooking(bookingId: string, userEmail: string): Promise<void> {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    const bookingDoc = await getDoc(bookingRef);

    if (!bookingDoc.exists()) {
        throw new Error('Booking not found');
    }

    const data = bookingDoc.data();
    const participants = (data.participants as string[]) || [];

    await updateDoc(bookingRef, {
        participants: participants.filter((p) => p !== userEmail),
    });
}
