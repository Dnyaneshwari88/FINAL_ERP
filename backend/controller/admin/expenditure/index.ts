import { Router } from "express";
import asyncHandler from "express-async-handler";
import { get_all_expenditure, create_expenditure, delete_expenditure } from "./handler";

const router = Router();

router.get("/", asyncHandler(get_all_expenditure));
router.post("/", asyncHandler(create_expenditure));
router.delete("/:id", asyncHandler(delete_expenditure));

export default router;
