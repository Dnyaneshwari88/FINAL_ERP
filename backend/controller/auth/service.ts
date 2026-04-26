// backend/controller/auth/service.ts
import { RowDataPacket } from 'mysql2';
import pool from '../../config/db';

interface User extends RowDataPacket {
  id: string;
  email: string;
  password: string;
  role_id: string;
  role_name: string;
  full_name: string;
  is_active: number;
  otp?: string;
  otp_expiry?: Date;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const query = `
    SELECT u.*, r.name as role_name 
    FROM users u
    LEFT JOIN roles r ON u.role_id = r.id
    WHERE u.email = ?
  `;
  
  const [rows] = await pool.execute<User[]>(query, [email]);
  return rows[0] || null;
}

export async function updateLastLogin(userId: string): Promise<void> {
  await pool.execute(
    'UPDATE users SET last_login = NOW() WHERE id = ?',
    [userId]
  );
}

export async function storeOTP(email: string, otp: string, expiryMinutes: number = 10): Promise<void> {
  const expiryTime = new Date();
  expiryTime.setMinutes(expiryTime.getMinutes() + expiryMinutes);

  await pool.execute(
    'UPDATE users SET otp = ?, otp_expiry = ? WHERE email = ?',
    [otp, expiryTime, email]
  );
}

export async function verifyOTP(email: string, otp: string): Promise<User | null> {
  const query = `
    SELECT * FROM users 
    WHERE email = ? AND otp = ? AND otp_expiry > NOW()
  `;
  
  const [rows] = await pool.execute<User[]>(query, [email, otp]);
  return rows[0] || null;
}

export async function updatePassword(email: string, hashedPassword: string): Promise<void> {
  await pool.execute(
    'UPDATE users SET password = ?, otp = NULL, otp_expiry = NULL WHERE email = ?',
    [hashedPassword, email]
  );
}