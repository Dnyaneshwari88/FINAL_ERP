import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_complaint, get_all_complaints, update_complaint_status, delete_complaint, get_complaint_stats } from "./handler";

const router = Router();

router.post("/create", asyncHandler(create_complaint));
router.get("/get-all", asyncHandler(get_all_complaints));
router.get("/stats", asyncHandler(get_complaint_stats));
router.put("/:id/status", asyncHandler(update_complaint_status));
router.delete("/:id", asyncHandler(delete_complaint));

export default router;
