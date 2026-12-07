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
  DiscordIcon,
  type BrandIconProps,
} from "@/components/brand/manaforge-brand";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/lib/design-system";
import { Home, Gift, Zap, Plus, Database } from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  num?: string;
  href: string;
  icon: ComponentType<BrandIconProps>;
  activeBar: string;
  activeIcon: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Start",
    href: "/",
    icon: Home,
    activeBar: "bg-bone",
    activeIcon: "text-bone",
  },
  {
    label: "Verkaufen",
    num: "01",
    href: "/sell",
    icon: SellPillarIcon,
    activeBar: "bg-sell",
    activeIcon: "text-sell",
  },
  {
    label: "Kaufen",
    num: "02",
    href: "/buy",
    icon: BuyPillarIcon,
    activeBar: "bg-buy",
    activeIcon: "text-buy",
  },
  {
    label: "Tauschen",
    num: "03",
    href: "/trade",
    icon: TradePillarIcon,
    activeBar: "bg-trade",
    activeIcon: "text-trade",
  },
  {
    label: "Gesucht",
    num: "04",
    href: "/looking-for",
    icon: SeekPillarIcon,
    activeBar: "bg-seek",
    activeIcon: "text-seek",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    loginWithDiscord,
    openAuthModal,
    availableBoosters,
    canClaimDailyBooster,
    openBoosterModal,
  } = useStore();

  return (
    <header className="sticky top-0 z-40 w-full bg-night border-b border-seam">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Lockup — always visible, clear space respected */}
        <Link
          href="/"
          aria-label="Manaforge Startseite"
          className="inline-flex items-center min-h-[44px] pr-2 shrink-0"
        >
          <ManaforgeLockup markSize={28} />
        </Link>

        {/* Center Desktop Navigation — full-height hairline-divided cells */}
        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-stretch h-16 border-x border-seam"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2 px-3.5 lg:px-4 h-full text-[13px] font-semibold transition-colors whitespace-nowrap",
                  idx > 0 && "border-l border-seam",
                  isActive
                    ? "text-bone bg-anvil/60"
                    : "text-muted hover:text-bone hover:bg-anvil/40"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? item.activeIcon : "text-subtle"
                  )}
                />
                {item.num && (
                  <span className="hidden xl:inline font-mono text-[10px] tracking-[0.08em] text-subtle">
                    {item.num}
                  </span>
                )}
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 -bottom-px h-0.5",
                      item.activeBar
                    )}
                  />
                )}
              </Link>
            );
          })}
          <Link
            href="/tcg-index"
            aria-current={pathname.startsWith("/tcg-index") ? "page" : undefined}
            className={cn(
              "relative hidden lg:flex items-center gap-2 px-3.5 h-full text-[13px] font-semibold transition-colors whitespace-nowrap border-l border-seam",
              pathname.startsWith("/tcg-index")
                ? "text-bone bg-anvil/60"
                : "text-muted hover:text-bone hover:bg-anvil/40"
            )}
          >
            <Database className="w-3.5 h-3.5 text-subtle" />
            <span>Index</span>
            {pathname.startsWith("/tcg-index") && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-px h-0.5 bg-bone"
              />
            )}
          </Link>
        </nav>

        {/* Right Side: Single Ember CTA + Secondary Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {!currentUser ? (
            <>
              <button
                type="button"
                onClick={() => loginWithDiscord()}
                className={cn(
                  BTN_SECONDARY,
                  "hidden sm:inline-flex items-center gap-2 px-3.5 min-h-[44px] text-xs"
                )}
                title="Schnell per Discord anmelden"
              >
                <DiscordIcon className="w-4 h-4 text-bone" />
                <span>Discord</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className={cn(
                  BTN_PRIMARY,
                  "inline-flex items-center px-4 min-h-[44px] text-xs uppercase tracking-[0.06em]"
                )}
              >
                Anmelden
              </button>
            </>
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
                  <Zap className="w-3.5 h-3.5 text-bone" />
                  <span className="hidden lg:inline">Booster</span>
                  <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-anvil border border-seam text-bone tabular-nums">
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
                  <Gift className="w-3.5 h-3.5 text-bone" />
                  <span className="hidden lg:inline">Gratis-Booster</span>
                  <span className="w-1.5 h-1.5 bg-bone" />
                </button>
              ) : null}

              <Link
                href="/create"
                className={cn(
                  BTN_PRIMARY,
                  "hidden sm:inline-flex items-center gap-1.5 px-3.5 min-h-[44px] text-xs uppercase tracking-[0.06em]"
                )}
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Inserieren</span>
              </Link>

              <Link
                href="/profile"
                aria-label={`Profil von ${currentUser.username}`}
                className="inline-flex items-center gap-2.5 pl-1.5 pr-1.5 sm:pr-3 min-h-[44px] bg-anvil hover:bg-anvil-hover border border-seam hover:border-seam-strong transition-colors"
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

      {/* Mobile Full-Width Sticky Bottom Bar (Sharp 0px · 1px Seam · Safe Area Inset) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-50 bg-anvil border-t border-seam pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 divide-x divide-seam">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center h-14 px-1 transition-colors",
                  isActive
                    ? "bg-night text-bone font-semibold"
                    : "text-subtle hover:text-bone"
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 -top-px h-0.5",
                      item.activeBar
                    )}
                  />
                )}
                <Icon
                  className={cn(
                    "w-5 h-5 shrink-0",
                    isActive ? item.activeIcon : "text-current"
                  )}
                />
                <span className="text-[11px] leading-tight mt-1 truncate max-w-full">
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
