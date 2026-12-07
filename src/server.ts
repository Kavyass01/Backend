import mongoose from "mongoose";
import app from "./app";
import User from "./models/user.model";
import Appointment from "./models/appointment.model";

const PORT = Number(process.env.PORT || 8000);

async function startServer() {
    try {
        if (
            !process.env.MONGO_URI ||
            !process.env.JWT_SECRET
        ) {
            throw new Error("Environment variables missing");
        }

        await mongoose.connect(process.env.MONGO_URI);

        await User.createIndexes();
        await Appointment.createIndexes();

        console.log("MongoDB connected successfully");
        console.log("Database indexes ready");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();