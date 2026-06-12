import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import doctorsRouter from "./doctors";
import tutorsRouter from "./tutors";
import roomsRouter from "./rooms";
import ordersRouter from "./orders";
import bookingsRouter from "./bookings";
import notificationsRouter from "./notifications";
import medicinesRouter from "./medicines";
import seedRouter from "./seed";
import settingsRouter from "./settings";
import riderBookingsRouter from "./riderBookings";
import authRouter from "./auth";
import uploadRouter from "./upload";
import exportRouter from "./export";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productsRouter);
router.use(doctorsRouter);
router.use(tutorsRouter);
router.use(roomsRouter);
router.use(ordersRouter);
router.use(bookingsRouter);
router.use(notificationsRouter);
router.use(medicinesRouter);
router.use(seedRouter);
router.use(settingsRouter);
router.use(riderBookingsRouter);
router.use(uploadRouter);
router.use(exportRouter);

export default router;
