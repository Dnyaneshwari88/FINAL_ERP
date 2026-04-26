import mysql, { PoolOptions } from "mysql2/promise";
import config from "config";

const access: PoolOptions = {
    host: config.get("db.host"),
    database: config.get("db.database"),
    user: config.get("db.user"),
    password: config.get("db.password"),
    port: config.get("db.port"),
};

const db = mysql.createPool(access);

export default db;
