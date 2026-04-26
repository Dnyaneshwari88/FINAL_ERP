import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
  update_bank_details,
  update_company_details,
  get_company_details,
  get_bank_details,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";
import expenditure from "./expenditure";
import housekeeping from "./housekeeping";

let router = Router();

router.get(
  "/company-details",
  preAuthorize(entities.ADMIN.code, rights.VIEW.code),
  asyncHandler(get_company_details),
);

router.get(
  "/bank-details",
  preAuthorize(entities.ADMIN.code, rights.VIEW.code),
  asyncHandler(get_bank_details),
);


router.patch(
  "/bank-details",
  preAuthorize("", ""),
  asyncHandler(update_bank_details),
);

router.patch(
  "/company-details",
  preAuthorize("", ""),
  asyncHandler(update_company_details),
);

router.use("/expenditure", expenditure);
router.use("/housekeeping", housekeeping);

export default router;
