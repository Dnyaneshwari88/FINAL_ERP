import pool from './config/db';

const check = async () => {
  try {
    const [h]: any = await pool.query('DESCRIBE hostels');
    console.log('--- HOSTELS ---');
    console.table(h);

    const [r]: any = await pool.query('DESCRIBE rooms');
    console.log('--- ROOMS ---');
    console.table(r);

    const [rt]: any = await pool.query('DESCRIBE room_types');
    console.log('--- ROOM_TYPES ---');
    console.table(rt);

    const [data_h]: any = await pool.query('SELECT id, name FROM hostels');
    console.log('--- HOSTEL DATA ---');
    console.table(data_h);

    const [data_r]: any = await pool.query('SELECT * FROM rooms LIMIT 10');
    console.log('--- ROOM DATA ---');
    console.table(data_r);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
check();
