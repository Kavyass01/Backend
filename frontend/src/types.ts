export interface User {
    _id: string;
    name: string;
    email: string;
}

export interface Appointment {
    _id: string;
    userId: string;
    date: string;
    time: string;
    reason: string;
    status: "Pending" | "Confirmed"
        | "Cancelled" | "Completed";
    active: boolean;
}