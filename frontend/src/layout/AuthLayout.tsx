import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-screen w-full grid grid-cols-1 lg:grid-cols-2">
      
      {/* Left image section */}
      <div className="hidden lg:block">
        <img
          src="/images/hostel.jpg"
          className="w-full h-full object-cover"
          alt="Hostel"
        />
      </div>

      {/* Right form section */}
      <div className="flex justify-center items-center p-6 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
