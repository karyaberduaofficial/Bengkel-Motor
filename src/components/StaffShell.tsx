"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Home, LogOut, MessageSquare, Moon, Sun, UserCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useMotocraft } from "@/lib/store";
import { getRoleLabel } from "@/lib/rbac";

export interface StaffNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface StaffShellProps {
  roleHeading: string;
  roleSubtitle: string;
  navItems: StaffNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onOpenChatFromNotification?: () => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export function StaffShell({
  roleHeading,
  roleSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  onOpenChatFromNotification,
  headerActions,
  children,
}: StaffShellProps) {
  const router = useRouter();
  const {
    currentUser,
    theme,
    toggleTheme,
    signOut,
    staffNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useMotocraft();
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = staffNotifications.filter((n) => !n.read).length;
  const activeLabel = navItems.find((n) => n.id === activeTab)?.label ?? roleHeading;

  const handleOpenNotif = (notifId: string, targetRoute: string) => {
    markNotificationRead(notifId);
    setNotifOpen(false);
    if (onOpenChatFromNotification) {
      onOpenChatFromNotification();
    } else {
      router.push(targetRoute);
    }
  };

  return (
    <div className="min-h-screen flex bg-transparent text-ivory">
      {/* Dedicated Role Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-[color:var(--mc-line)] bg-surface flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="space-y-5 overflow-y-auto">
          <div className="pb-4 border-b border-[color:var(--mc-line)] space-y-2.5">
            <Link href="/" aria-label="Jati Motor Atelier (MOTOCRAFT) Beranda">
              <BrandLogo size={26} />
            </Link>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold bg-bronze/15 border border-bronze/40 text-bronze uppercase tracking-wider">
                {currentUser ? getRoleLabel(currentUser.role) : roleHeading}
              </span>
              <div className="text-[11px] text-muted mt-1">{roleSubtitle}</div>
            </div>
          </div>

          <nav aria-label={`Navigasi ${roleHeading}`} className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                    active
                      ? "bg-bronze/15 text-ivory font-bold border border-bronze/45"
                      : "text-muted hover:text-ivory hover:bg-graphite/60 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={active ? "text-bronze shrink-0" : "shrink-0"}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-graphite text-ivory shrink-0">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[color:var(--mc-line)] space-y-1 text-xs">
            <Link
              href="/"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-muted hover:text-ivory hover:bg-graphite/50"
            >
              <Home className="w-3.5 h-3.5" /> Website Publik
            </Link>
            <Link
              href="/masuk"
              className="flex items-center gap-2 px-3 py-2 rounded-md text-bronze font-semibold hover:bg-bronze/10"
            >
              <UserCheck className="w-3.5 h-3.5" /> Ganti Akun / Role
            </Link>
          </div>
        </div>

        {/* Logged-in Staff Profile Card */}
        {currentUser ? (
          <div className="pt-3 border-t border-[color:var(--mc-line)] space-y-2.5">
            <div className="flex items-center gap-2.5">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  className="w-10 h-10 rounded-lg object-cover object-top border border-bronze/40 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-bronze/15 border border-bronze text-bronze flex items-center justify-center font-bold text-xs shrink-0">
                  {currentUser.fullName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold text-xs text-ivory truncate">{currentUser.fullName}</div>
                <div className="text-[11px] text-muted truncate">{currentUser.department}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.push("/masuk");
              }}
              className="w-full mc-btn-secondary h-8 text-[11px]"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar Sesi
            </button>
          </div>
        ) : null}
      </aside>

      {/* Main Role Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="mc-header px-4 sm:px-7 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="lg:hidden shrink-0">
              <BrandLogo size={22} />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg text-ivory truncate mc-text-reveal">
                {activeLabel}
              </h1>
              <div className="text-[11px] text-muted hidden sm:block truncate">
                {roleHeading} • Jati Motor Atelier (MOTOCRAFT)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            {headerActions}

            {/* Real-Time Staff Chat Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifikasi Staf (${unreadCount} belum dibaca)`}
                aria-expanded={notifOpen}
                className="mc-btn-secondary h-9 w-9 p-0 relative shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[color:var(--mc-red)] text-white font-mono text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div
                  role="dialog"
                  aria-label="Pusat Notifikasi Staf"
                  className="absolute right-0 mt-2 w-80 sm:w-96 mc-panel shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-[color:var(--mc-line)] flex items-center justify-between gap-2 bg-surface">
                    <div>
                      <div className="text-xs font-bold text-ivory">
                        Notifikasi Live Chat ({unreadCount} baru)
                      </div>
                      <div className="text-[10.5px] text-muted">
                        Penerusan pelanggan &amp; pesan belum dibalas
                      </div>
                    </div>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-bronze hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Tandai dibaca
                      </button>
                    ) : null}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[color:var(--mc-line)] bg-surface">
                    {staffNotifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-muted">
                        Belum ada permintaan penerusan chat pelanggan yang menunggu.
                      </div>
                    ) : (
                      staffNotifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleOpenNotif(n.id, n.targetRoute)}
                          className={`w-full text-left p-3.5 hover:bg-graphite/60 transition-colors space-y-1 ${
                            n.read ? "opacity-75" : "bg-bronze/10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-ivory inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-bronze" />
                              {n.customerName}
                            </span>
                            <span className="font-mono text-[10px] text-muted">{n.createdAt}</span>
                          </div>
                          <div className="text-[11px] text-bronze font-mono truncate">
                            {n.vehicleContext}
                          </div>
                          <div className="text-xs text-muted line-clamp-2">{n.preview}</div>
                          <div className="text-[11px] font-bold text-[color:var(--mc-teal-text)] pt-0.5">
                            Buka Percakapan Langsung →
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap"}
              className="mc-btn-secondary h-9 w-9 p-0 shrink-0"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link href="/masuk" className="lg:hidden mc-btn-secondary h-9 px-2.5 text-xs">
              Role
            </Link>
          </div>
        </header>

        {/* Mobile Role Tab Strip */}
        <div className="lg:hidden flex gap-1.5 overflow-x-auto px-4 py-2.5 border-b border-[color:var(--mc-line)] bg-surface">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`h-8 px-3 rounded-md text-xs font-semibold whitespace-nowrap ${
                activeTab === item.id
                  ? "bg-bronze text-[color:var(--mc-bronze-fg)]"
                  : "bg-obsidian text-muted border border-[color:var(--mc-slate)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <main id="main-content" className="p-4 sm:p-7 max-w-7xl w-full mx-auto space-y-6 flex-1 mc-page-enter">
          <div key={activeTab} className="mc-tab-panel-enter space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
