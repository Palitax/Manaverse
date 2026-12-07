"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ListingType } from "@/types";
import { CardForgeStudio } from "./card-forge-studio";

interface CreateListingModalProps {
  initialType?: ListingType;
  isOpen: boolean;
  onClose: () => void;
}

export function CreateListingModal({
  initialType = "looking_for",
  isOpen,
  onClose,
}: CreateListingModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Inserat erstellen"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-6 bg-night/90 overflow-y-auto"
    >
      <div className="w-full max-w-5xl my-auto">
        <CardForgeStudio
          initialType={initialType}
          mode="inline"
          onSuccess={onClose}
          onCancel={onClose}
        />
      </div>
    </div>,
    document.body
  );
}
