// backend/controller/auth/index.ts
import { Router } from 'express';
import asyncHandler from 'express-async-handler';
import { login, forgotPassword, verifyOTP, resetPassword } from './handler';

let router = Router();

// Login route
router.post('/login', asyncHandler(login));

// Forgot password - send OTP
router.post('/forgot-password', asyncHandler(forgotPassword));

// Verify OTP
router.post('/verify-otp', asyncHandler(verifyOTP));

// Reset password
router.post('/reset-password', asyncHandler(resetPassword));

export default router;