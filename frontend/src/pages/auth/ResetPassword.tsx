import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import AuthLayout from "@/layout/AuthLayout";
import { authService } from "@/services/authService";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email || "";

  const [email] = useState(emailFromState); // Email not editable
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!email || !otp || !newPassword || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (otp.length !== 6) {
      toast.error("OTP must be 6 digits");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.resetPassword(email, otp, newPassword);

      if (response.success) {
        toast.success("Password reset successfully!");
        setTimeout(() => {
          navigate("/auth/login");
        }, 1500);
      } else {
        toast.error(response.message || "Failed to reset password");
      }
    } catch (error: any) {
      console.error("Reset password error:", error);
      if (error.response) {
        toast.error(error.response.data?.message || "Failed to reset password");
      } else {
        toast.error("Failed to connect to server");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col items-center">
        {/* Logo */}
        <img src="/images/logo.png" alt="Logo" className="h-20 mb-4" />

        {/* Title */}
        <h1 className="text-2xl font-bold text-center mb-2">MM Hostel ERP</h1>

        {/* Subtitle */}
        <p className="text-gray-600 text-center mb-6">Reset Password</p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          {/* Email (Read-only) */}
          <div>
            <label className="text-sm">Email</label>
            <Input
              type="email"
              value={email}
              className="w-full bg-gray-100"
              disabled
              readOnly
            />
          </div>

          {/* OTP Input */}
          <div>
            <label className="text-sm">Enter OTP</label>
            <Input
              type="text"
              placeholder="Enter 6-digit OTP"
              className="w-full"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              required
            />
          </div>

          {/* New Password */}
          <div>
            <label className="text-sm">New Password</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                className="w-full pr-10"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="text-sm">Confirm Password</label>
            <Input
              type="password"
              placeholder="Confirm new password"
              className="w-full"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>

          {/* Back to Login */}
          <button
            type="button"
            className="w-full text-blue-600 text-sm hover:underline"
            onClick={() => navigate("/auth/login")}
          >
            Back to Login
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}