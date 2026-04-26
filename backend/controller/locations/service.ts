import db from "../../utils/db";
import {
    GET_LOCATIONS,
    GET_LOCATION_BY_ID,
    GET_USERS_BY_LOCATION_ID,
    CREATE_LOCATION,
    UPDATE_LOCATION,
    DELETE_LOCATION,
} from "./sql";

import { Location, User } from "../../types/locations";


export async function get_location_by_id_service(id: string) {
    const locations = (await db.query(GET_LOCATION_BY_ID, [id]))[0] as Location[];
    let location = locations[0];

    if (location) {
        const users = (await db.query(GET_USERS_BY_LOCATION_ID, [id]))[0] as User[];
        location.users = users;
    }

    return location;
}


export async function get_locations_service() {
    const result = (await db.query(GET_LOCATIONS) as any)[0];
    return result;
}

export async function create_location_service(
    id: string,
    name: string,
    address: string,
    city: string,
    state: string,
    country: string,
    postal_code: string,
    manager: string,
    contact: string,
    email: string,
) {
    await db.query(CREATE_LOCATION, [
        id, name, address, city, state, country, postal_code, manager, contact, email
    ]);
}

export async function update_location_service(
    id: string,
    name: string,
    address: string,
    city: string,
    state: string,
    country: string,
    postal_code: string,
    manager: string,
    contact: string,
    email: string,
) {
    await db.query(UPDATE_LOCATION, [
        name, address, city, state, country, postal_code, manager, contact, email, id
    ]);
}

export async function delete_location_service(id: string) {
    await db.query(DELETE_LOCATION, [id]);
}
