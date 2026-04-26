import { Router } from "express";
import asyncHandler from "express-async-handler";
import {
    get_location_by_id,
    get_locations,
    create_location,
    update_location,
    delete_location,
} from "./handler";
import preAuthorize from "../../common/preAuthorize";
import { entities } from "../../constants/entities";
import { rights } from "../../constants/rights";

let router = Router();

router.get(
    "/:id",
    preAuthorize(entities.LOCATIONS.code, rights.VIEW.code),
    asyncHandler(get_location_by_id)
);

router.get(
    "/",
    preAuthorize(entities.LOCATIONS.code, rights.VIEW.code),
    asyncHandler(get_locations),
);

router.post(
    "/",
    preAuthorize(entities.LOCATIONS.code, rights.CREATE.code),
    asyncHandler(create_location),
);

router.put(
    "/:id",
    preAuthorize(entities.LOCATIONS.code, rights.UPDATE.code),
    asyncHandler(update_location),
);

router.delete(
    "/:id",
    preAuthorize(entities.LOCATIONS.code, rights.DELETE.code),
    asyncHandler(delete_location),
);

export default router;
