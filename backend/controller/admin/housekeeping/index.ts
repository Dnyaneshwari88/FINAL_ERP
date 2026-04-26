import { Router } from "express";
import asyncHandler from "express-async-handler";
import { get_all_housekeeping, create_housekeeping, delete_housekeeping } from "./handler";

const router = Router();

router.get("/get-all", asyncHandler(get_all_housekeeping));
router.post("/create", asyncHandler(create_housekeeping));
router.delete("/delete/:id", asyncHandler(delete_housekeeping));

export default router;
