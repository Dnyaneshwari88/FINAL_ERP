import { Router } from "express";
import auth from "./auth";
import users from "./users";
import roles from "./roles";
import admin from "./admin"
import locations from "./locations";
import complaints from "./complaints";
import { get_complaint_stats } from "./complaints/handler";
import housekeeping from "./housekeeping";


let router = Router();

router.use("/auth", auth);

router.use("/users", users)

router.use("/roles", roles)

router.use("/admin", admin)

router.use("/locations", locations)

router.use("/complaint-stats", get_complaint_stats)
router.use("/complaints", complaints)

router.use("/housekeeping", housekeeping)


export default router;
