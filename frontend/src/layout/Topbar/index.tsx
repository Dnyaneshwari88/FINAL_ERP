import { useAppDispatch, useAppSelector } from "@/app/hooks";
import Spinner from "@/components/Spinner";
import { logout } from "@/features/auth/authSlice";
import { CircleUserRound, LogOut, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIsFetching } from "react-query";
import { useNavigate } from "react-router-dom";
import { getStudentProfile } from "@/services/hostelService";

export default function Topbar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const isAdmin = useAppSelector((state) => state.auth.user?.is_admin);
  const [profilePictureUrl, setProfilePictureUrl] = useState("/icons/profile-icon.png");

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const date = new Date();
  const weekday = date.toLocaleString("default", { weekday: "long" });
  const month = date.toLocaleString("default", { month: "long" });
  const day = date.getDate();
  const year = date.getFullYear();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch profile picture for student
  useEffect(() => {
    if (!isAdmin) {
      // Assuming hardcoded BI15 for now, similar to EditProfile
      getStudentProfile("BI15").then(data => {
        if (data && data.profile_picture) {
          setProfilePictureUrl(`http://localhost:3001${data.profile_picture}`);
        }
      }).catch(err => console.error("Failed to fetch profile picture in topbar:", err));
    }
  }, [isAdmin]);

  const handleLogout = () => {
    setIsOpen(false);
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex gap-4 items-center border-b-2 border-gray-200 p-4 px-6">
      <div className="text-sm text-gray-500">
        <p className="text-xs">{year}</p>
        <p>
          {weekday}, {day} {month}
        </p>
      </div>

      <LoadingIndicator />

      <div className="ml-auto flex gap-4 items-center">
        <img
          src={"/icons/settings.png"}
          alt={"settings"}
          className="w-8 h-8 cursor-pointer"
          onClick={() => navigate("/settings")}
        />

        {/* Custom Dropdown */}
        <div className="relative" ref={dropdownRef}>
          {/* Trigger Button */}
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none"
          >
            <img
              src={profilePictureUrl}
              alt={"profile"}
              className="w-7 h-7 rounded-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/icons/profile-icon.png";
              }}
            />
            <span className="text-sm font-medium text-gray-700">
              {isAdmin ? "Admin" : "Student"}
            </span>
            <ChevronDown
              size={14}
              className={`text-gray-500 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Dropdown Panel */}
          {isOpen && (
            <div
              className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden"
              style={{ top: "100%" }}
            >
              {/* Header */}
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-xs text-gray-400">Signed in as</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">
                  {isAdmin ? "Administrator" : "Student"}
                </p>
              </div>

              {/* My Profile */}
              <button
                onClick={() => {
                  setIsOpen(false);
                  navigate("/profile");
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
              >
                <CircleUserRound size={16} className="text-gray-500" />
                My Profile
              </button>

              {/* Divider */}
              <div className="border-t border-gray-100" />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingIndicator() {
  const isFetching = useIsFetching({
    predicate: (query) => query.state.status !== "loading",
  });

  return isFetching ? (
    <div>
      <Spinner height={20} width={20} />
    </div>
  ) : null;
}