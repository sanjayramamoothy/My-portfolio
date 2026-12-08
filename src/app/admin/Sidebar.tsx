"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Folder,
  Award,
  MessageSquare,
  Layers,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const ADMIN_MENUS = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    name: "Projects",
    icon: Folder,
    path: "/admin/projects",
  },
  {
    name: "Certificates",
    icon: Award,
    path: "/admin/certificates",
  },
  {
    name: "Comments",
    icon: MessageSquare,
    path: "/admin/comments",
  },
  {
    name: "Tech Stack",
    icon: Layers,
    path: "/admin/tech",
  },
];

function SidebarContent({
  pathname,
  hideTitle = false,
  onNavigate,
  onSignOut,
}: {
  pathname: string;
  hideTitle?: boolean;
  onNavigate?: () => void;
  onSignOut: () => void;
}) {
  return (
    <>
      {/* TOP */}
      <div>
        {!hideTitle && (
          <h1 className="text-lg font-semibold mb-8 tracking-wide text-white">
            Admin Panel
          </h1>
        )}

        <nav className="space-y-2">
          {ADMIN_MENUS.map((menu) => {
            const Icon = menu.icon;
            const active = pathname.startsWith(menu.path);

            return (
              <Link
                key={menu.path}
                href={menu.path}
                onClick={onNavigate}
                className="block"
              >
                <motion.div
                  whileHover={{
                    x: 6,
                    scale: 1.02,
                  }}
                  whileTap={{ scale: 0.98 }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 20,
                  }}
                  className={`relative overflow-hidden flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    active
                      ? "bg-white text-black shadow-[0_0_25px_rgba(255,255,255,0.12)]"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {/* Hover Glow */}
                  {!active && (
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 rounded-xl bg-gradient-to-r from-white/[0.06] to-transparent" />
                  )}

                  {/* Active Bar */}
                  {active && (
                    <motion.div
                      layoutId="activeSidebar"
                      className="absolute left-0 top-2 bottom-2 w-[4px] rounded-full bg-black"
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}

                  {/* Icon */}
                  <motion.div
                    whileHover={{ rotate: -6 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                    }}
                    className="relative z-10"
                  >
                    <Icon size={17} />
                  </motion.div>

                  {/* Text */}
                  <span className="relative z-10 text-sm font-medium tracking-wide">
                    {menu.name}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* BOTTOM */}
      <div className="space-y-2 pt-4 border-t border-white/10">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs text-white/60 hover:text-white hover:bg-white/[0.05] transition"
        >
          <ExternalLink size={15} />
          View Portfolio
        </Link>

        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs text-red-300/80 hover:text-red-300 hover:bg-red-500/10 transition"
        >
          <LogOut size={15} />
          Sign Out
        </button>

        <div className="text-[11px] text-white/30 tracking-wide px-4 pt-2">
          © 2026 Admin
        </div>
      </div>
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const handleSignOut = async () => {
    setOpen(false);
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <>
      {/* DESKTOP */}
      {!isMobile && (
        <aside className="fixed left-0 top-0 h-screen w-[250px] bg-black border-r border-white/10 p-6 flex flex-col justify-between overflow-hidden z-50">
          <SidebarContent pathname={pathname} onSignOut={handleSignOut} />
        </aside>
      )}

      {/* MOBILE */}
      {isMobile && (
        <>
          {/* TOP BAR */}
          <div className="fixed top-0 left-0 right-0 h-[70px] bg-black/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-5 z-[60]">
            <h1 className="text-white font-semibold text-base">
              Admin Panel
            </h1>

            <button
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white"
            >
              <Menu size={20} />
            </button>
          </div>

          {/* DRAWER */}
          <AnimatePresence>
            {open && (
              <>
                {/* BACKDROP */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setOpen(false)}
                  className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[70]"
                />

                {/* SIDEBAR */}
                <motion.aside
                  initial={{ x: -280 }}
                  animate={{ x: 0 }}
                  exit={{ x: -280 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 28,
                  }}
                  className="fixed left-0 top-0 h-screen w-[260px] bg-black border-r border-white/10 p-6 flex flex-col justify-between z-[80]"
                >
                  {/* HEADER */}
                  <div className="flex items-center justify-between mb-8">
                    <h1 className="text-lg font-semibold text-white">
                      Admin Panel
                    </h1>

                    <button
                      aria-label="Close menu"
                      onClick={() => setOpen(false)}
                      className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* CONTENT */}
                  <div className="flex-1 flex flex-col justify-between">
                    <SidebarContent
                      pathname={pathname}
                      hideTitle
                      onNavigate={() => setOpen(false)}
                      onSignOut={handleSignOut}
                    />
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </>
  );
}
