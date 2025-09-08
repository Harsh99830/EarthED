import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaHome,
  FaUserCircle,
  FaChartLine,
  FaTrophy,
  FaCog,
  FaQuestionCircle,
  FaPen,
  FaCompass
} from "react-icons/fa";
import { motion } from "framer-motion";

export default function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState(null);
  const location = useLocation();

  const menuItems = [
    { icon: FaHome, text: "Home", path: "/home" },
    { icon: FaCompass, text: "Discover", path: "/discover" },
    { icon: FaChartLine, text: "Your Progress", path: "/progress" },
    { icon: FaTrophy, text: "Leaderboard", path: "/leaderboard" },
  ];

  const bottomMenuItems = [
    { icon: FaCog, text: "Settings", path: "/settings" },
    { icon: FaQuestionCircle, text: "Help / FAQ", path: "/help" },
  ];

  const MenuItem = ({ icon: Icon, text, path }) => {
    const isActive = location.pathname === path;
    return (
      <Link
        to={path}
        className={`relative flex items-center justify-center p-3 rounded-lg transition-all duration-200 ${
          isActive
            ? "bg-blue-100 text-blue-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-blue-600"
        }`}
        onMouseEnter={() => setHoveredItem(text)}
        onMouseLeave={() => setHoveredItem(null)}
      >
        <Icon size={20} />
        {hoveredItem === text && (
          <div className="absolute left-full ml-2 px-3 py-1.5 bg-gray-900 text-white text-sm rounded whitespace-nowrap">
            {text}
          </div>
        )}
        {isActive && (
          <motion.div
            className="w-1 h-6 bg-blue-600 absolute right-1 rounded-l-full"
            layoutId="activeIndicator"
          />
        )}
      </Link>
    );
  };

  return (
    <div className="fixed top-20 left-0 h-[calc(100vh-4rem)] w-20 bg-white shadow-xl z-40 flex flex-col p-3 border-r border-gray-100">
      


      {/* Navigation */}
      <nav className="space-y-1 flex-1">
        {menuItems.map((item, index) => (
          <MenuItem key={index} {...item} />
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="mt-auto space-y-1">
        {bottomMenuItems.map((item, index) => (
          <MenuItem key={`bottom-${index}`} {...item} />
        ))}
      </div>

      {/* Version Info */}
      <div className="mt-6 text-center">
        <p className="text-xs text-slate-400">Version 1.0.0</p>
      </div>
    </div>
  );
}