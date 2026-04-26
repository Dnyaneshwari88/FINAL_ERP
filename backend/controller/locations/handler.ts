import { v4 as uuidv4 } from "uuid";
import { getBadRequest, getConflict } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import {
    create_location_service,
    delete_location_service,
    get_location_by_id_service,
    get_locations_service,
    update_location_service,
} from "./service";

export async function get_location_by_id(req: any, res: any, next: any) {
    try {
        const { id } = req.params;
        const location = await get_location_by_id_service(id);
        return res.send(getSuccess(location));
    } catch (error) {
        next(error);
    }
}

export async function get_locations(_req: any, res: any, next: any) {
    try {
        const locations = await get_locations_service();
        res.json(getSuccess(locations));
    } catch (err) {
        next(err);
    }
}

export async function create_location(req: any, res: any, next: any) {
    try {
        const { name, address, city, state, country, postal_code, manager, contact, email } = req.body;

        // Check if essential fields are provided
        if (!name || !address || !manager || !contact || !email) {
            return next(getBadRequest("name, address, manager, contact, email are required"));
        }

        const id = uuidv4();

        // Create location service
        await create_location_service(id, name, address, city, state, country, postal_code, manager, contact, email);

        // Send success response
        res.json(getSuccess());
    } catch (err: NodeJS.ErrnoException | any) {
        if (err.code === "ER_DUP_ENTRY") {
            return next(getConflict("Location already exists"));
        }
        return next(err);
    }
}

export async function update_location(req: any, res: any, next: any) {
    try {
        const { name, address, city, state, country, postal_code, manager, contact, email } = req.body;
        const id = req.params.id;

        // Check if essential fields are provided
        if (!id || !name || !address || !manager || !contact || !email) {
            return next(getBadRequest("id, name, address, manager, contact, email are required"));
        }

        // Update location service
        await update_location_service(id, name, address, city, state, country, postal_code, manager, contact, email);

        // Send success response
        res.json(getSuccess());
    } catch (err) {
        next(err);
    }
}

export async function delete_location(req: any, res: any, next: any) {
    try {
        const id = req.params.id;

        // Check if ID is provided
        if (!id) {
            return next(getBadRequest("id is required"));
        }

        // Delete location service
        await delete_location_service(id);

        // Send success response
        res.json(getSuccess());
    } catch (err) {
        next(err);
    }
}

