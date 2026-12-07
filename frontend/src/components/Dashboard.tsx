import { useState, useEffect } from "react";
import type { FormEvent } from "react";

import api, { getErrorMessage } from "../services/api";
import type { User, Appointment } from "../types";

interface Props {
    onLogout: () => void;
}

export default function Dashboard({ onLogout }: Props) {

    const [user, setUser] = useState<User | null>(null);

    const [appointments, setAppointments] =
        useState<Appointment[]>([]);

    const [slots, setSlots] = useState<string[]>([]);

    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [reason, setReason] = useState("");

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [editingId, setEditingId] =
        useState<string | null>(null);

    const [selected, setSelected] =
        useState<Appointment | null>(null);

    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // GET USER PROFILE
    async function getProfile() {
        try {
            const response = await api.get("/auth/profile");
            setUser(response.data.data);
        } catch (error) {
            setMessage(getErrorMessage(error));
        }
    }

    // GET ALL APPOINTMENTS
    async function getAppointments() {
        try {
            const response = await api.get("/appointments");
            setAppointments(response.data.data);
        } catch (error) {
            setMessage(getErrorMessage(error));
        }
    }

    // GET AVAILABLE SLOTS
    async function getSlots(selectedDate: string) {
        setSlots([]);

        if (!selectedDate) return;

        try {
            const response = await api.get(
                "/appointments/available-slots",
                {
                    params: { date: selectedDate }
                }
            );

            setSlots(response.data.availableSlots);

        } catch (error) {
            setMessage(getErrorMessage(error));
        }
    }

    useEffect(() => {
        void getProfile();
        void getAppointments();
    }, []);

    // REFRESH SLOTS WHEN DATE CHANGES
    useEffect(() => {
        let ignore = false;

        setSlots([]);

        if (date) {
            api.get("/appointments/available-slots", {
                params: { date }
            }).then(response => {
                if (!ignore) {
                    setSlots(response.data.availableSlots);
                }
            }).catch(error => {
                if (!ignore) {
                    setMessage(getErrorMessage(error));
                }
            });
        }

        return () => {
            ignore = true;
        };
    }, [date]);

    // CREATE OR UPDATE APPOINTMENT
    async function handleBooking(e: FormEvent) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const data = { date, time, reason };

            if (editingId) {
                await api.put(
                    `/appointments/${editingId}`,
                    data
                );

                setMessage("Appointment updated successfully");

            } else {
                await api.post("/appointments", data);

                setMessage("Appointment booked successfully");
            }

            setEditingId(null);
            setTime("");
            setReason("");
            setSelected(null);

            await getAppointments();
            await getSlots(date);

        } catch (error) {
            setMessage(getErrorMessage(error));
            await getSlots(date);
        } finally {
            setLoading(false);
        }
    }

    // GET APPOINTMENT BY ID
    async function viewAppointment(id: string) {
        try {
            const response = await api.get(
                `/appointments/${id}`
            );

            setSelected(response.data.data);

        } catch (error) {
            setMessage(getErrorMessage(error));
        }
    }

    // LOAD APPOINTMENT INTO EDIT FORM
    function editAppointment(appointment: Appointment) {
        setEditingId(appointment._id);
        setDate(appointment.date);
        setTime(appointment.time);
        setReason(appointment.reason);
        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // CANCEL APPOINTMENT
    async function cancelAppointment(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        setLoading(true);

        try {
            await api.patch(
                `/appointments/${id}/cancel`
            );

            setMessage("Appointment cancelled successfully");

            if (editingId === id) {
                setEditingId(null);
                setTime("");
                setReason("");
            }

            setSelected(null);

            await getAppointments();
            await getSlots(date);

        } catch (error) {
            setMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    const activeCount = appointments.filter(
        a => a.status === "Pending"
            || a.status === "Confirmed"
    ).length;

    const cancelledCount = appointments.filter(
        a => a.status === "Cancelled"
    ).length;

    const editingAppointment = appointments.find(
        a => a._id === editingId
    );

    // Include the user's existing slot while editing.
    const displayedSlots = [
        ...new Set([
            ...slots,
            ...(editingAppointment?.date === date
                ? [editingAppointment.time]
                : [])
        ])
    ].sort();

    return (
        <>
            <header className="navbar">
                <h2>BookEase</h2>

                <div className="nav-actions">
                    <button onClick={getProfile}>
                        Refresh Profile
                    </button>

                    <button onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard">

                <h1>Welcome, {user?.name || "User"}!</h1>

                <p>Manage your appointments easily.</p>

                <section className="panel">
                    <h2>My Profile</h2>
                    <p>Name: {user?.name}</p>
                    <p>Email: {user?.email}</p>
                </section>

                <div className="stats">
                    <div className="stat">
                        <h3>{appointments.length}</h3>
                        <p>Total Bookings</p>
                    </div>

                    <div className="stat">
                        <h3>{activeCount}</h3>
                        <p>Active</p>
                    </div>

                    <div className="stat">
                        <h3>{cancelledCount}</h3>
                        <p>Cancelled</p>
                    </div>
                </div>

                {message && (
                    <p className="message">{message}</p>
                )}

                <section className="panel">

                    <h2>
                        {editingId
                            ? "Reschedule Appointment"
                            : "Book an Appointment"}
                    </h2>

                    <form onSubmit={handleBooking}>

                        <label>Select Date</label>

                        <input
                            type="date"
                            min={today}
                            value={date}
                            onChange={e => {
                                setDate(e.target.value);
                                setTime("");
                            }}
                            required
                        />

                        <label>Available Time Slots</label>

                        <div className="slots">
                            {displayedSlots.map(slot => (
                                <button
                                    key={slot}
                                    type="button"
                                    className={
                                        time === slot
                                            ? "slot selected"
                                            : "slot"
                                    }
                                    onClick={() => setTime(slot)}
                                >
                                    {slot}
                                </button>
                            ))}
                        </div>

                        {date && displayedSlots.length === 0 && (
                            <p>No available slots displayed.</p>
                        )}

                        <label>Reason for Appointment</label>

                        <textarea
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            placeholder="Enter your reason"
                            required
                        />

                        <button
                            disabled={
                                loading ||
                                !displayedSlots.includes(time)
                            }
                        >
                            {loading
                                ? "Processing..."
                                : editingId
                                    ? "Update Appointment"
                                    : "Book Appointment"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="secondary"
                                onClick={() => {
                                    setEditingId(null);
                                    setReason("");
                                    setTime("");
                                }}
                            >
                                Discard Changes
                            </button>
                        )}
                    </form>
                </section>

                <section className="panel">

                    <h2>My Appointments</h2>

                    <button
                        className="secondary"
                        onClick={getAppointments}
                    >
                        Refresh Appointments
                    </button>

                    {appointments.length === 0 && (
                        <p>No appointments booked yet.</p>
                    )}

                    {appointments.map(appointment => (

                        <div
                            className="appointment-card"
                            key={appointment._id}
                        >

                            <div className="appointment-heading">
                                <h3>{appointment.reason}</h3>

                                <span className={
                                    `status ${appointment.status.toLowerCase()}`
                                }>
                                    {appointment.status}
                                </span>
                            </div>

                            <p>Date: {appointment.date}</p>
                            <p>Time: {appointment.time}</p>

                            <div className="actions">

                                <button
                                    className="secondary"
                                    onClick={() =>
                                        viewAppointment(appointment._id)
                                    }
                                >
                                    View Details
                                </button>

                                {(appointment.status === "Pending"
                                    || appointment.status === "Confirmed")
                                    && (
                                        <>
                                            <button
                                                disabled={loading}
                                                onClick={() =>
                                                    editAppointment(appointment)
                                                }
                                            >
                                                Reschedule
                                            </button>

                                            <button
                                                className="danger"
                                                disabled={loading}
                                                onClick={() =>
                                                    cancelAppointment(
                                                        appointment._id
                                                    )
                                                }
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}
                            </div>
                        </div>
                    ))}
                </section>

                {selected && (
                    <div className="modal-overlay">

                        <div className="modal">
                            <h2>Appointment Details</h2>

                            <p>ID: {selected._id}</p>
                            <p>Date: {selected.date}</p>
                            <p>Time: {selected.time}</p>
                            <p>Reason: {selected.reason}</p>
                            <p>Status: {selected.status}</p>

                            <button onClick={() => setSelected(null)}>
                                Close
                            </button>
                        </div>

                    </div>
                )}

            </main>
        </>
    );
}