import { useState } from "react";
import type { FormEvent } from "react";
import api, { getErrorMessage } from "../services/api";

interface Props {
    onLogin: () => void;
    onSwitch: () => void;
}

export default function Login({
    onLogin,
    onSwitch
}: Props) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e: FormEvent) {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            sessionStorage.setItem(
                "token",
                response.data.token
            );

            onLogin();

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
                <h2>Welcome back</h2>

                <form onSubmit={handleLogin}>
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
                        required
                    />

                    <button disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                {message && (
                    <p className="message">{message}</p>
                )}

                <p>Don't have an account?</p>

                <button
                    className="secondary"
                    onClick={onSwitch}
                >
                    Create Account
                </button>
            </div>
        </div>
    );
}