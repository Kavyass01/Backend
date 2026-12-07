import { useState } from "react";

import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";

import "./App.css";

function App() {

    const [loggedIn, setLoggedIn] = useState(
        Boolean(sessionStorage.getItem("token"))
    );

    const [showSignup, setShowSignup] = useState(false);

    function handleLogin() {
        setLoggedIn(true);
    }

    function handleLogout() {
        sessionStorage.removeItem("token");
        setLoggedIn(false);
        setShowSignup(false);
    }

    if (loggedIn) {
        return (
            <Dashboard onLogout={handleLogout} />
        );
    }

    if (showSignup) {
        return (
            <Signup
                onSwitch={() => setShowSignup(false)}
            />
        );
    }

    return (
        <Login
            onLogin={handleLogin}
            onSwitch={() => setShowSignup(true)}
        />
    );
}

export default App;