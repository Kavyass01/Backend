import { useState } from "react";
import type { FormEvent } from "react";
import api, { getErrorMessage } from "../services/api";

interface Props {
    onSwitch: () => void;
}

export default function Signup({ onSwitch }: Props) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSignup(e: FormEvent) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            await api.post("/auth/signup", {
                name,
                email,
                password
            });

            setMessage(
                "Registration successful! You can now log in."
            );

        } catch (error) {
            setMessage(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>BookEase</h1>
                <h2>Create an account</h2>

                <form onSubmit={handleSignup}>
                    <label>Full Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />

                    <button disabled={loading}>
                        {loading ? "Registering..." : "Sign Up"}
                    </button>
                </form>

                {message && (
                    <p className="message">{message}</p>
                )}

                <p>Already have an account?</p>

                <button
                    className="secondary"
                    onClick={onSwitch}
                >
                    Login
                </button>
            </div>
        </div>
    );
}