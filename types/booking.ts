export interface Booking {
    id: string;
    roomId: string;
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    createdBy: string;
    createdByEmail: string;
    participants: string[];
    createdAt: Date;
}

export interface CreateBookingData {
    roomId: string;
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
}

export interface UpdateBookingData {
    title?: string;
    description?: string;
    startTime?: Date;
    endTime?: Date;
}
