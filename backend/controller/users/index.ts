import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
  get_user_by_id,
  get_users,
  create_new_user,
  delete_user,
  update_user,
  request_change,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

router.get(
  "/:id",
  preAuthorize(entities.USERS.code, rights.VIEW.code),
  asyncHandler(get_user_by_id),
);

router.get(
  "/",
  preAuthorize(entities.USERS.code, rights.VIEW.code),
  asyncHandler(get_users),
);

router.post(
  "/",
  preAuthorize(entities.USERS.code, rights.CREATE.code),
  asyncHandler(create_new_user),
);

router.put(
  "/:id",
  preAuthorize(entities.USERS.code, rights.UPDATE.code),
  asyncHandler(update_user),
);

router.delete(
  "/:id",
  preAuthorize(entities.USERS.code, rights.DELETE.code),
  asyncHandler(delete_user),
);

router.post(
  "/:id/request-change",
  asyncHandler(request_change),
);

export default router;
