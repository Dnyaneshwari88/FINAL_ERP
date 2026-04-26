// backend/common/emailService.ts
import nodemailer from 'nodemailer';
import config from 'config';

// Email configuration interface
interface EmailConfig {
  host?: string;
  port?: number;
  secure?: boolean;
  user?: string;
  pass?: string;
}

// Create transporter (will be null if not configured)
let transporter: any = null;

try {
  const emailConfig: EmailConfig = config.has('email') ? config.get('email') : {};
  
  if (emailConfig.host && emailConfig.user && emailConfig.pass) {
    transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port || 587,
      secure: emailConfig.secure || false,
      auth: {
        user: emailConfig.user,
        pass: emailConfig.pass
      }
    });
    console.log('✅ Email service configured');
  } else {
    console.log('⚠️  Email not configured - OTP will be logged to console');
  }
} catch (error) {
  console.log('⚠️  Email service initialization failed - OTP will be logged to console');
}

// Send email function
export async function sendEmail(to: string, subject: string, text: string): Promise<boolean> {
  try {
    if (!transporter) {
      // Email not configured - log to console instead
      console.log('\n📧 ========================================');
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Message:', text);
      console.log('========================================\n');
      return true;
    }

    await transporter.sendMail({
      from: config.has('email.from') ? config.get('email.from') : 'noreply@hostel.com',
      to,
      subject,
      text
    });

    console.log(`✅ Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    // Log to console as fallback
    console.log('\n📧 Email failed, showing OTP in console:');
    console.log('To:', to);
    console.log('Message:', text);
    console.log('========================================\n');
    return true; // Return true so OTP flow continues
  }
}

// Send OTP email specifically
export async function sendOTPEmail(email: string, otp: string): Promise<boolean> {
  const subject = 'Password Reset OTP - Hostel ERP';
  const text = `
Your OTP for password reset is: ${otp}

This OTP is valid for 10 minutes.

If you didn't request this, please ignore this email.

Best regards,
Hostel ERP Team
  `.trim();

  return await sendEmail(email, subject, text);
}