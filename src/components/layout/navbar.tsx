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
  icon: ComponentType<BrandIconProps>;
  activeDot: string;
  activeIcon: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Verkaufen",
    href: "/sell",
    icon: SellPillarIcon,
    activeDot: "bg-sell",
    activeIcon: "text-sell",
  },
  {
    label: "Kaufen",
    href: "/buy",
    icon: BuyPillarIcon,
    activeDot: "bg-buy",
    activeIcon: "text-buy",
  },
  {
    label: "Tauschen",
    href: "/trade",
    icon: TradePillarIcon,
    activeDot: "bg-trade",
    activeIcon: "text-trade",
  },
  {
    label: "Gesucht",
    href: "/looking-for",
    icon: SeekPillarIcon,
    activeDot: "bg-seek",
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

  return (
    <header className="sticky top-0 z-40 w-full bg-night/95 backdrop-blur-md">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Brand Lockup — 5-arm Swirl + Manaforge */}
        <Link
          href="/"
          aria-label="Manaforge Startseite"
          className="inline-flex items-center min-h-[44px] pr-2 shrink-0 rounded-full"
        >
          <ManaforgeLockup markSize={28} />
        </Link>

        {/* Center Desktop Navigation — Clean minimal links matching PDF */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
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
                  "relative inline-flex items-center gap-2 px-4 min-h-[44px] rounded-full text-[14px] font-semibold transition-colors whitespace-nowrap",
                  isActive
                    ? "bg-anvil text-bone"
                    : "text-bone/80 hover:text-bone hover:bg-anvil/60"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={cn("w-1.5 h-1.5 rounded-full", item.activeDot)}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Side: Cream Pill CTA "Discord Anmelden" or Logged-in Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {!currentUser ? (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className={cn(
                BTN_PRIMARY,
                "inline-flex items-center justify-center px-4 sm:px-5 min-h-[44px] text-[13px] sm:text-sm tracking-[-0.01em]"
              )}
            >
              Discord Anmelden
            </button>
          ) : (
            <>
              {availableBoosters > 0 ? (
                <button
                  type="button"
                  onClick={openBoosterModal}
                  className={cn(
                    BTN_SECONDARY,
                    "inline-flex items-center gap-2 px-3 min-h-[44px] text-xs"
                  )}
                  title="Booster digital öffnen"
                >
                  <Zap className="w-3.5 h-3.5 text-gold" />
                  <span className="hidden lg:inline">Booster</span>
                  <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-night text-bone tabular-nums">
                    {availableBoosters}
                  </span>
                </button>
              ) : canClaimDailyBooster ? (
                <button
                  type="button"
                  onClick={openBoosterModal}
                  className={cn(
                    BTN_SECONDARY,
                    "inline-flex items-center gap-2 px-3 min-h-[44px] text-xs"
                  )}
                  title="Täglicher Gratis-Booster bereit"
                >
                  <Gift className="w-3.5 h-3.5 text-gold" />
                  <span className="hidden lg:inline">Gratis-Booster</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-gold" />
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
                className="inline-flex items-center gap-2 pl-1.5 pr-1.5 sm:pr-3.5 min-h-[44px] rounded-full bg-anvil hover:bg-anvil-hover border border-seam hover:border-seam-strong transition-colors"
              >
                <HoloAvatarFrame
                  avatarUrl={currentUser.avatarUrl}
                  username={currentUser.username}
                  role={currentUser.role}
                  verified={currentUser.verified}
                  size="sm"
                />
                <span className="hidden sm:inline-block text-xs font-semibold text-bone max-w-[110px] truncate">
                  {currentUser.username}
                </span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar — 4 Facets + Center "+ Inserieren" Action */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-50 bg-anvil/95 backdrop-blur-md border-t border-seam pb-[env(safe-area-inset-bottom)]"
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
                    ? "bg-night text-bone font-semibold"
                    : "text-subtle hover:text-bone"
                )}
              >
                <Icon
                  className={cn(
                    "w-[18px] h-[18px] shrink-0",
                    isActive ? item.activeIcon : "text-current"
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
              className="flex flex-col items-center justify-center min-h-[48px] rounded-2xl bg-bone text-night font-bold transition-transform active:scale-95"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              <span className="text-[10px] leading-tight mt-0.5">Neu</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              aria-label="Anmelden zum Inserieren"
              className="flex flex-col items-center justify-center min-h-[48px] rounded-2xl bg-bone text-night font-bold transition-transform active:scale-95 cursor-pointer"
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
                    ? "bg-night text-bone font-semibold"
                    : "text-subtle hover:text-bone"
                )}
              >
                <Icon
                  className={cn(
                    "w-[18px] h-[18px] shrink-0",
                    isActive ? item.activeIcon : "text-current"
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
    </header>
  );
}
