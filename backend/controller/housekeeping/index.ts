import { Router } from "express";
import asyncHandler from "express-async-handler";
import { create_feedback, get_all_feedbacks, get_student_feedbacks } from "./handler";

const router = Router();

router.post("/create", asyncHandler(create_feedback));
router.get("/get-all", asyncHandler(get_all_feedbacks));
router.get("/get-by-student", asyncHandler(get_student_feedbacks));

export default router;
