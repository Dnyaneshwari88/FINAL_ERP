import asyncHandler from "express-async-handler";
import { create_role, delete_role, get_entities, get_rights, get_role_by_id, get_roles, update_role } from "./handler";
import { Router } from "express";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

router.get(
  "/",
  preAuthorize(entities.ROLES.code, rights.VIEW.code),
  asyncHandler(get_roles),
);

router.get(
  "/entities",
  preAuthorize(entities.ROLES.code, rights.VIEW.code),
  asyncHandler(get_entities)
)

router.get(
  "/rights",
  preAuthorize(entities.ROLES.code, rights.VIEW.code),
  asyncHandler(get_rights)
)

router.get(
  "/:id",
  preAuthorize(entities.ROLES.code, rights.VIEW.code),
  asyncHandler(get_role_by_id)
)

router.post(
  "/",
  preAuthorize(entities.ROLES.code, rights.CREATE.code),
  asyncHandler(create_role)
)

router.patch(
  "/:id",
  preAuthorize(entities.ROLES.code, rights.UPDATE.code),
  asyncHandler(update_role)
)

router.delete(
  "/:id",
  preAuthorize(entities.ROLES.code, rights.DELETE.code),
  asyncHandler(delete_role)
)

export default router;
