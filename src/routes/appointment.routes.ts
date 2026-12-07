import { Router } from "express";

import {
    createAppointment,
    getAppointments,
    getAppointmentById,
    updateAppointment,
    cancelAppointment,
    getAvailableSlots
} from "../controllers/appointment.controller";

import {
    checkToken
} from "../middleware/auth.middleware";

const router = Router();

router.use(checkToken);

router.get("/available-slots", getAvailableSlots);

router.get("/", getAppointments);

router.post("/", createAppointment);

router.get("/:id", getAppointmentById);

router.put("/:id", updateAppointment);

router.patch("/:id/cancel", cancelAppointment);

export default router;