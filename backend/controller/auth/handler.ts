// backend/controller/auth/handler.ts - COMPLETE VERSION
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from 'config';
import { sendOTPEmail } from '../../common/emailService';
import {
  getUserByEmail,
  updateLastLogin,
  storeOTP,
  verifyOTP as verifyOTPService,
  updatePassword
} from './service';

// Helper: Generate JWT token
function generateToken(user: any): string {
  const jwtSecret: string = config.get('jwt.secret');
  return jwt.sign(
    { 
      id: user.id, 
      email: user.email, 
      role_id: user.role_id 
    },
    jwtSecret,
    { expiresIn: '24h' }
  );
}

// Helper: Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 1. LOGIN
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      res.json({
        success: false,
        message: 'Email and password are required'
      });
      return;
    }

    // Get user with role info
    const user = await getUserByEmail(email);

    if (!user) {
      res.json({
        success: false,
        message: 'Invalid email or password'
      });
      return;
    }

    // Check if user is active
    if (!user.is_active) {
      res.json({
        success: false,
        message: 'Your account is deactivated'
      });
      return;
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.json({
        success: false,
        message: 'Invalid email or password'
      });
      return;
    }

    // Generate JWT token
    const token = generateToken(user);

    // Update last login
    await updateLastLogin(user.id);

    // Determine redirect based on role
    let redirectTo = '/dashboard';
    if (user.role_name) {
      const roleName = user.role_name.toLowerCase();
      
      // Check for admin
      if (roleName.includes('admin')) {
        redirectTo = '/admin/dashboard';
      } 
      // Check for rector/supervisor
      else if (roleName.includes('supervisor') || roleName.includes('rector')) {
        redirectTo = '/rector/dashboard';
      } 
      // Check for student/operator
      else if (roleName.includes('student') || roleName.includes('operator')) {
        redirectTo = '/student/dashboard';
      }
    }

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role_name,
        role_id: user.role_id
      },
      redirectTo
    });

  } catch (error) {
    console.error('Login error:', error);
    res.json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
}

// 2. FORGOT PASSWORD - Send OTP
export async function forgotPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body;

    if (!email) {
      res.json({
        success: false,
        message: 'Email is required'
      });
      return;
    }

    // Check if user exists
    const user = await getUserByEmail(email);

    if (!user) {
      res.json({
        success: false,
        message: 'No account found with this email'
      });
      return;
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Store OTP in database (valid for 10 minutes)
    await storeOTP(email, otp, 10);

    // Send OTP via email
    await sendOTPEmail(email, otp);
    
    res.json({
      success: true,
      message: 'OTP sent to your email'
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.json({
      success: false,
      message: 'Failed to process request'
    });
  }
}

// 3. VERIFY OTP
export async function verifyOTP(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.json({
        success: false,
        message: 'Email and OTP are required'
      });
      return;
    }

    // Check OTP
    const user = await verifyOTPService(email, otp);

    if (!user) {
      res.json({
        success: false,
        message: 'Invalid or expired OTP'
      });
      return;
    }

    res.json({
      success: true,
      message: 'OTP verified successfully'
    });

  } catch (error) {
    console.error('OTP verification error:', error);
    res.json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
}

// 4. RESET PASSWORD
export async function resetPassword(req: Request, res: Response): Promise<void> {
  try {
    const { email, otp, new_password } = req.body;

    if (!email || !otp || !new_password) {
      res.json({
        success: false,
        message: 'Email, OTP, and new password are required'
      });
      return;
    }

    // Verify OTP again
    const user = await verifyOTPService(email, otp);

    if (!user) {
      res.json({
        success: false,
        message: 'Invalid or expired OTP'
      });
      return;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Update password and clear OTP
    await updatePassword(email, hashedPassword);

    res.json({
      success: true,
      message: 'Password reset successfully'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.json({
      success: false,
      message: 'Failed to reset password'
    });
  }
}