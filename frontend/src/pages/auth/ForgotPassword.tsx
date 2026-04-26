import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import AuthLayout from "@/layout/AuthLayout";
import { authService } from "@/services/authService";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!email) {
      toast.error("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      const response = await authService.forgotPassword(email);

      if (response.success) {
        toast.success(response.message || "OTP sent to your email!");
        // Navigate to reset password page with email
        navigate("/auth/reset-password", { state: { email } });
      } else {
        toast.error(response.message || "Failed to send OTP");
      }
    } catch (error: any) {
      console.error("Forgot password error:", error);
      if (error.response) {
        toast.error(error.response.data?.message || "Failed to send OTP");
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
        <p className="text-gray-600 text-center mb-6">Forgot Password</p>

        {/* Info message */}
        <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-sm text-blue-800">
            Enter your registered email address. We'll send you an OTP to reset your password.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          {/* Email Input */}
          <div>
            <label className="text-sm">Email/Label</label>
            <Input
              type="email"
              placeholder="Enter your email"
              className="w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Note */}
          <p className="text-sm text-red-600">
            Note: If email is not added by Admin, OTP won't be sent
          </p>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-gray-900 text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Sending OTP..." : "Send OTP"}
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