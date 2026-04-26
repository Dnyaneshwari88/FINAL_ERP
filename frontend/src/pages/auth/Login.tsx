import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import AuthLayout from "@/layout/AuthLayout";
import { authService } from "@/services/authService";

export default function Login() {
  // Navigation hook
  const navigate = useNavigate();

  // State management for form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle form submission
  const handleSubmit = async (e) => {
  e.preventDefault();

  // VALIDATION
  if (!email || !password) {
    toast.error("Please fill all fields");
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    toast.error("Please enter a valid email address");
    return;
  }

  setIsLoading(true);

  try {
    const res = await authService.login({ email, password });

    console.log("Login Response:", res);

    if (res.success) {
      toast.success("Login successful");

      // Use redirect provided by backend
      navigate(res.redirectTo || "/dashboard");
      return;
    } else {
      toast.error(res.message || "Login failed");
    }
  } catch (error) {
    console.error("Login error:", error);

    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error("Failed to connect to server. Please try again.");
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
        <h1 className="text-2xl font-bold text-center mb-4">Hostel ERP</h1>

        {/* Subtitle */}
        <p className="text-gray-600 text-sm text-center mb-6">
          Sign in
        </p>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          {/* Email/Username Input */}
          <div>
            <label className="text-sm">Username/Email</label>
            <Input
              type="email"
              placeholder="Enter username or email"
              className="w-full"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password Input with Eye Icon */}
          <div>
            <label className="text-sm">Password</label>
            <div className="relative">
              <Input
                type={showPass ? "text" : "password"}
                placeholder="Enter password"
                className="w-full pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {/* Eye button - positioned inside input field on right */}
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:underline"
                onClick={() => setShowPass(!showPass)}
              >
                {showPass ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end">
            <button
              type="button"
              className="text-blue-600 text-sm hover:underline"
              onClick={() => navigate("/auth/forgot-password")}
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}