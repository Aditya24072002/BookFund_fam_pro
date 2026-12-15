import React from 'react';
import axios from 'axios';
import { MdLogout } from "react-icons/md";
import { useNavigate } from 'react-router-dom';
import { server } from '@/constatnts/config';

const Logout = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // NOTE: the 10/09/2026 live build called `undefined/user/log-out` (missing env var).
      // This uses the correct server route: GET /api/v1/user/log-out
      await axios.get(`${server}api/v1/user/log-out`, {
        withCredentials: true,
      });
      localStorage.clear();
      sessionStorage.clear();
      navigate("/log-in", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      localStorage.clear();
      sessionStorage.clear();
      navigate("/log-in", { replace: true });
    }
  };

  return (
    <div
      onClick={handleLogout}
      className="
    flex items-center gap-2
    cursor-pointer
    group
  "
    >
      <div
        className="
      bg-red-500
      text-white
      rounded-full
      p-2
      group-hover:bg-red-600
      transition
      active:scale-95
    "
      >
        <MdLogout size={18} />
      </div>
      <p
        className="
      text-charcoal-gray
      group-hover:text-gray-800
      text-[11px]
      font-poppins
      font-medium
    "
      >
        Logout
      </p>
    </div>
  );
};

export default Logout;
