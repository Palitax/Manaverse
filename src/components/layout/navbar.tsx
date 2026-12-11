"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "../frames/holo-avatar-frame";
import {
  ManaforgeLockup,
  SellPillarIcon,
  BuyPillarIcon,
  TradePillarIcon,
  SeekPillarIcon,
  type BrandIconProps,
} from "@/components/brand/manaforge-brand";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/lib/design-system";
import { Gift, Zap, Plus } from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  icon: ComponentType<BrandIconProps>;
  activeIcon: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Verkaufen",
    href: "/sell",
    icon: SellPillarIcon,
    activeIcon: "text-sell",
  },
  {
    label: "Kaufen",
    href: "/buy",
    badge: "Neu",
    icon: BuyPillarIcon,
    activeIcon: "text-buy",
  },
  {
    label: "Tauschen",
    href: "/trade",
    icon: TradePillarIcon,
    activeIcon: "text-trade",
  },
  {
    label: "Gesucht",
    href: "/looking-for",
    icon: SeekPillarIcon,
    activeIcon: "text-seek",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    openAuthModal,
    availableBoosters,
    canClaimDailyBooster,
    openBoosterModal,
  } = useStore();

  const isAuthPage = pathname === "/auth";
  const isAnthracitePage = pathname === "/" || isAuthPage;
  const isProfileSetupPage = pathname === "/profile/setup";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full backdrop-blur-md",
        isAnthracitePage ? "bg-[#16171B]/95" : "bg-night/95"
      )}
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo — Neues Manacards+ Logo */}
        <Link
          href="/"
          aria-label="Manacards+ Startseite"
          className="inline-flex items-center min-h-[44px] shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
        >
          <ManaforgeLockup size="header" priority />
        </Link>

        {/* Center Navigation or Profile Setup Stepper (Page 35) */}
        {isProfileSetupPage ? (
          <nav
            aria-label="Einrichtungs-Schritte"
            className="hidden sm:flex items-center gap-5 text-[13px] font-semibold"
          >
            <span className="inline-flex items-center gap-2 text-bone">
              <span className="w-6 h-6 rounded-full bg-gold text-night text-xs font-extrabold inline-flex items-center justify-center">
                1
              </span>
              <span>Konto</span>
            </span>
            <span className="inline-flex items-center gap-2 text-bone">
              <span className="w-6 h-6 rounded-full bg-bone text-night text-xs font-extrabold inline-flex items-center justify-center">
                2
              </span>
              <span>Profil</span>
            </span>
            <span className="inline-flex items-center gap-2 text-subtle">
              <span className="w-6 h-6 rounded-full bg-anvil border border-seam text-subtle text-xs font-bold inline-flex items-center justify-center">
                3
              </span>
              <span>Fertig</span>
            </span>
          </nav>
        ) : (
          <nav
            aria-label="Hauptnavigation"
            className="hidden md:flex items-center gap-1 lg:gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-full text-[14px] font-semibold transition-colors whitespace-nowrap",
                    isActive
                      ? isAnthracitePage
                        ? "bg-[#272A32] text-bone"
                        : "bg-[#332444] text-bone"
                      : isAnthracitePage
                      ? "text-bone/80 hover:text-bone hover:bg-[#1F2127]"
                      : "text-bone/85 hover:text-bone hover:bg-anvil/70"
                  )}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none",
                        isAnthracitePage
                          ? "bg-[#F27A33] text-[#16171B]"
                          : "bg-gold text-night"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right Side Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {isProfileSetupPage ? (
            <Link
              href="/profile"
              className="inline-flex items-center min-h-[44px] px-2 text-sm font-semibold text-bone/85 hover:text-bone underline underline-offset-4 transition-colors"
            >
              Später erledigen
            </Link>
          ) : isAuthPage ? (
            <Link
              href="/"
              className={cn(
                BTN_SECONDARY,
                "inline-flex items-center justify-center px-4 sm:px-5 min-h-[44px] bg-transparent border-seam-strong text-[13px] sm:text-sm"
              )}
            >
              Zurück zur Startseite
            </Link>
          ) : !currentUser ? (
            <Link
              href="/auth"
              className={cn(
                BTN_PRIMARY,
                "inline-flex items-center justify-center px-4 sm:px-5 min-h-[44px] text-[13px] sm:text-sm tracking-[-0.01em]"
              )}
            >
              Anmelden
            </Link>
          ) : (
            <>
              {availableBoosters > 0 ? (
                <button
                  type="button"
                  onClick={openBoosterModal}
                  className={cn(
                    BTN_SECONDARY,
                    "inline-flex items-center gap-2 px-3 min-h-[44px] text-xs",
                    isAnthracitePage &&
                      "bg-[#1F2127] hover:bg-[#272A32] border-[#2F323B] hover:border-[#3B3F4A]"
                  )}
                  title="Booster digital öffnen"
                >
                  <Zap
                    className={cn(
                      "w-3.5 h-3.5",
                      isAnthracitePage ? "text-[#F27A33]" : "text-gold"
                    )}
                  />
                  <span className="hidden lg:inline">Booster</span>
                  <span
                    className={cn(
                      "font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full text-bone tabular-nums",
                      isAnthracitePage ? "bg-[#16171B]" : "bg-night"
                    )}
                  >
                    {availableBoosters}
                  </span>
                </button>
              ) : canClaimDailyBooster ? (
                <button
                  type="button"
                  onClick={openBoosterModal}
                  className={cn(
                    BTN_SECONDARY,
                    "inline-flex items-center gap-2 px-3 min-h-[44px] text-xs",
                    isAnthracitePage &&
                      "bg-[#1F2127] hover:bg-[#272A32] border-[#2F323B] hover:border-[#3B3F4A]"
                  )}
                  title="Täglicher Gratis-Booster bereit"
                >
                  <Gift
                    className={cn(
                      "w-3.5 h-3.5",
                      isAnthracitePage ? "text-[#F27A33]" : "text-gold"
                    )}
                  />
                  <span className="hidden lg:inline">Gratis-Booster</span>
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      isAnthracitePage ? "bg-[#F27A33]" : "bg-gold"
                    )}
                  />
                </button>
              ) : null}

              <Link
                href="/create"
                className={cn(
                  BTN_PRIMARY,
                  "hidden sm:inline-flex items-center gap-1.5 px-4 min-h-[44px] text-xs sm:text-sm"
                )}
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Inserieren</span>
              </Link>

              <Link
                href="/profile"
                aria-label={`Profil von ${currentUser.username}`}
                className={cn(
                  "inline-flex items-center gap-2 pl-1.5 pr-1.5 sm:pr-3.5 min-h-[44px] rounded-full border transition-colors",
                  isAnthracitePage
                    ? "bg-[#1F2127] hover:bg-[#272A32] border-[#2F323B] hover:border-[#3B3F4A]"
                    : "bg-anvil hover:bg-anvil-hover border-seam hover:border-seam-strong"
                )}
              >
                <HoloAvatarFrame
                  avatarUrl={currentUser.avatarUrl}
                  username={currentUser.username}
                  role={currentUser.role}
                  frame={currentUser.avatarFrame}
                  verified={currentUser.verified}
                  size="xs"
                />
                <span className="hidden sm:inline-block text-xs font-semibold text-bone max-w-[110px] truncate">
                  {currentUser.username}
                </span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar — 4 Facets + Center "+ Neu" Action */}
      {!isAuthPage && !isProfileSetupPage && (
        <nav
          aria-label="Mobile Navigation"
          className={cn(
            "md:hidden fixed inset-x-0 bottom-0 z-50 backdrop-blur-md border-t pb-[env(safe-area-inset-bottom)]",
            isAnthracitePage
              ? "bg-[#1F2127]/95 border-[#2F323B]"
              : "bg-anvil/95 border-seam"
          )}
        >
          <div className="grid grid-cols-5 items-center px-1.5 py-1.5 gap-1">
            {NAV_ITEMS.slice(0, 2).map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center min-h-[48px] rounded-2xl px-1 transition-colors",
                    isActive
                      ? isAnthracitePage
                        ? "bg-[#16171B] text-bone font-semibold"
                        : "bg-night text-bone font-semibold"
                      : isAnthracitePage
                      ? "text-[#878B97] hover:text-bone"
                      : "text-subtle hover:text-bone"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-[18px] h-[18px] shrink-0",
                      isActive
                        ? isAnthracitePage
                          ? "text-[#F27A33]"
                          : item.activeIcon
                        : "text-current"
                    )}
                  />
                  <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {/* Center Thumb-Friendly Create Button */}
            {currentUser ? (
              <Link
                href="/create"
                aria-label="Karte inserieren"
                className="flex flex-col items-center justify-center min-h-[48px] rounded-2xl bg-bone text-[#16171B] font-bold transition-transform active:scale-95"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span className="text-[10px] leading-tight mt-0.5">Neu</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                aria-label="Anmelden zum Inserieren"
                className="flex flex-col items-center justify-center min-h-[48px] rounded-2xl bg-bone text-[#16171B] font-bold transition-transform active:scale-95 cursor-pointer"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span className="text-[10px] leading-tight mt-0.5">Neu</span>
              </button>
            )}

            {NAV_ITEMS.slice(2, 4).map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center justify-center min-h-[48px] rounded-2xl px-1 transition-colors",
                    isActive
                      ? isAnthracitePage
                        ? "bg-[#16171B] text-bone font-semibold"
                        : "bg-night text-bone font-semibold"
                      : isAnthracitePage
                      ? "text-[#878B97] hover:text-bone"
                      : "text-subtle hover:text-bone"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-[18px] h-[18px] shrink-0",
                      isActive
                        ? isAnthracitePage
                          ? "text-[#F27A33]"
                          : item.activeIcon
                        : "text-current"
                    )}
                  />
                  <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
