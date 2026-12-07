"use client";

import React, { useState, useRef } from "react";
import { UserRole } from "@/types";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import {
  X,
  Upload,
  Link as LinkIcon,
  Check,
  Flame,
  Crown,
  Zap,
  Layers,
  Lock,
  User,
  Image as ImageIcon,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, BTN_CLOSE, INPUT_BASE, MODAL_OVERLAY, MODAL_PANEL } from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";

interface AvatarCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl: string;
  currentRole: UserRole;
  username: string;
  verified: boolean;
  userRole: UserRole; // Real role from account to check lock permissions
  onSave: (data: { avatarUrl: string; role: UserRole }) => void;
}

const AVATAR_PRESETS = [
  {
    name: "Glurak",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png",
  },
  {
    name: "Rayquaza",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png",
  },
  {
    name: "Mewtu",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png",
  },
  {
    name: "Gengar",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png",
  },
  {
    name: "Nachtara",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/197.png",
  },
  {
    name: "Pikachu",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
  },
  {
    name: "Evoli",
    url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png",
  },
  {
    name: "Luffy Anime",
    url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80",
  },
];

/**
 * Renders the adjusted image (pan, zoom, rotation) onto a 512x512 canvas and exports PNG
 */
async function generateCroppedAvatarDataUrl(
  src: string,
  zoom: number,
  pan: { x: number; y: number },
  rotation: number,
  containerSize: number = 128
): Promise<string> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !src) {
      resolve(src);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }

        const scaleRatio = 512 / containerSize;

        const natW = img.naturalWidth || 512;
        const natH = img.naturalHeight || 512;
        const isFlipped = rotation % 180 !== 0;
        const effW = isFlipped ? natH : natW;
        const effH = isFlipped ? natW : natH;
        const aspect = effW / effH;

        let baseW = containerSize;
        let baseH = containerSize;
        if (aspect >= 1) {
          baseW = containerSize * aspect;
          baseH = containerSize;
        } else {
          baseW = containerSize;
          baseH = containerSize / aspect;
        }

        const drawW = (isFlipped ? baseH : baseW) * scaleRatio;
        const drawH = (isFlipped ? baseW : baseH) * scaleRatio;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        // Center on canvas, apply user pan, rotation, and zoom
        ctx.translate(256 + pan.x * scaleRatio, 256 + pan.y * scaleRatio);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(zoom, zoom);

        const origW = isFlipped ? drawH : drawW;
        const origH = isFlipped ? drawW : drawH;
        ctx.drawImage(img, -origW / 2, -origH / 2, origW, origH);

        resolve(canvas.toDataURL("image/png", 0.95));
      } catch (err) {
        console.warn("Could not export cropped avatar to canvas, using original src:", err);
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
  });
}

export function AvatarCustomizerModal({
  isOpen,
  onClose,
  currentAvatarUrl,
  currentRole,
  username,
  verified,
  userRole,
  onSave,
}: AvatarCustomizerModalProps) {
  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState(currentAvatarUrl);
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole);
  const [customUrlInput, setCustomUrlInput] = useState("");
  const [activeTab, setActiveTab] = useState<"presets" | "upload" | "url">("presets");
  const [isSaving, setIsSaving] = useState(false);

  // In-Frame Image Readjustment State
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ startX: number; startY: number; panX: number; panY: number }>({
    startX: 0,
    startY: 0,
    panX: 0,
    panY: 0,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Handle Dragging directly inside the Avatar Frame
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;

    // Pan bounds scaled by current zoom factor
    const maxPan = 64 * zoom;
    const newX = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.panX + dx));
    const newY = Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.panY + dy));
    setPan({ x: Math.round(newX), y: Math.round(newY) });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.08 : -0.08;
    setZoom((prev) => Math.max(1.0, Math.min(3.0, Math.round((prev + step) * 100) / 100)));
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleCenterPan = () => {
    setPan({ x: 0, y: 0 });
  };

  const handleResetAdjustment = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setRotation(0);
  };

  // Upload custom file and directly activate inside preview
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setSelectedAvatarUrl(dataUrl);
        handleResetAdjustment();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSelectPreset = (url: string) => {
    setSelectedAvatarUrl(url);
    handleResetAdjustment();
  };

  const handleApplyUrl = () => {
    if (customUrlInput.trim()) {
      setSelectedAvatarUrl(customUrlInput.trim());
      handleResetAdjustment();
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      let finalAvatarUrl = selectedAvatarUrl;
      // If image was adjusted, export exact crop to canvas
      if (zoom !== 1 || pan.x !== 0 || pan.y !== 0 || rotation !== 0) {
        finalAvatarUrl = await generateCroppedAvatarDataUrl(
          selectedAvatarUrl,
          zoom,
          pan,
          rotation,
          128
        );
      }

      onSave({
        avatarUrl: finalAvatarUrl,
        role: selectedRole,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const frameOptions = [
    {
      id: "admin" as UserRole,
      label: "Admin",
      sublabel: "Doppel-Rahmen",
      isLocked: userRole !== "admin" && userRole !== "founder",
    },
    {
      id: "founder" as UserRole,
      label: "Gründer",
      sublabel: "Gold-Kante",
      isLocked: userRole !== "founder" && userRole !== "admin",
    },
    {
      id: "beta" as UserRole,
      label: "Beta",
      sublabel: "Cyan-Kante",
      isLocked: false,
    },
    {
      id: "member" as UserRole,
      label: "Standard",
      sublabel: "Seam-Kante",
      isLocked: false,
    },
  ];

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Profilbild und Rahmen anpassen"
        onClick={onClose}
        className={cn(MODAL_OVERLAY, "z-[120] overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-lg flex flex-col overflow-hidden panel-rise")}
        >
          <div className="p-4 sm:p-5 border-b border-seam flex items-center justify-between shrink-0 bg-night">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-anvil border border-seam flex items-center justify-center text-bone">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="mf-h2 text-base sm:text-lg text-bone">Profilbild &amp; Rahmen</h2>
                <p className="text-[11px] text-muted">
                  Bild wählen und Ausschnitt direkt in der Vorschau verschieben.
                </p>
              </div>
            </div>
            <button type="button" onClick={onClose} className={BTN_CLOSE} aria-label="Schließen">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
            <div className="flex flex-col items-center justify-center p-4 sm:p-5 bg-night border border-seam space-y-3">
              <div className="flex items-center justify-between w-full px-1">
                <span className="mf-label text-subtle flex items-center gap-1.5">
                  <Move className="w-3 h-3 text-bone" />
                  <span>Live-Vorschau</span>
                </span>
                {(zoom !== 1 || pan.x !== 0 || pan.y !== 0 || rotation !== 0) && (
                  <button
                    type="button"
                    onClick={handleResetAdjustment}
                    className="font-mono text-[10px] uppercase text-muted hover:text-bone underline cursor-pointer"
                  >
                    Zurücksetzen
                  </button>
                )}
              </div>

              <div className="relative py-2 group/avatar select-none">
                <HoloAvatarFrame
                  avatarUrl={selectedAvatarUrl}
                  username={username}
                  role={selectedRole}
                  verified={verified}
                  size="2xl"
                  imageTransform={{ zoom, pan, rotation }}
                >
                  <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    onWheel={handleWheel}
                    className={cn(
                      "absolute inset-0 z-20 touch-none select-none flex flex-col items-center justify-center",
                      isDragging ? "cursor-grabbing" : "cursor-grab"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute inset-0 transition-opacity duration-200 flex flex-col items-center justify-center pointer-events-none",
                        isDragging ? "bg-night/40 opacity-100" : "bg-night/30 opacity-0 group-hover/avatar:opacity-100"
                      )}
                    >
                      <div className="w-8 h-8 bg-night border border-bone flex items-center justify-center text-bone">
                        <Move className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </HoloAvatarFrame>
              </div>

              <div className="w-full max-w-sm pt-1 space-y-2">
                <div className="flex items-center gap-2.5 px-3 py-2 bg-anvil border border-seam">
                  <ZoomOut className="w-3.5 h-3.5 text-subtle shrink-0" />
                  <input
                    type="range"
                    min="1.0"
                    max="3.0"
                    step="0.02"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full h-1 bg-seam appearance-none cursor-pointer accent-bone"
                    aria-label="Bild zoomen"
                  />
                  <ZoomIn className="w-3.5 h-3.5 text-subtle shrink-0" />
                  <span className="font-mono text-[10px] text-bone w-10 text-right tabular-nums">
                    {Math.round(zoom * 100)} %
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleRotate}
                    className={cn(BTN_SECONDARY, "py-2 px-2.5 text-[11px] flex items-center justify-center gap-1.5 min-h-[40px]")}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>90° Drehen</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCenterPan}
                    className={cn(BTN_SECONDARY, "py-2 px-2.5 text-[11px] flex items-center justify-center gap-1.5 min-h-[40px]")}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Zentrieren</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <span className="mf-label text-bone block">01 // Profilbild wählen</span>
              <div className="grid grid-cols-3 border border-seam divide-x divide-seam bg-night text-xs">
                {[
                  { id: "presets", label: "Vorlagen", icon: Layers },
                  { id: "upload", label: "Hochladen", icon: Upload },
                  { id: "url", label: "Bild-URL", icon: LinkIcon },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id as any)}
                      className={cn(
                        "relative py-2.5 px-2 font-mono text-[11px] uppercase min-h-[44px] flex items-center justify-center gap-1.5 cursor-pointer",
                        active ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                      {active && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />}
                    </button>
                  );
                })}
              </div>

              {activeTab === "presets" && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {AVATAR_PRESETS.map((preset) => {
                    const isSelected = selectedAvatarUrl === preset.url;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => handleSelectPreset(preset.url)}
                        className={cn(
                          "p-2 border flex flex-col items-center gap-1.5 transition-colors cursor-pointer relative",
                          isSelected
                            ? "bg-anvil-hover border-bone text-bone"
                            : "bg-night border-seam text-muted hover:text-bone"
                        )}
                      >
                        <div className="w-11 h-11 bg-anvil p-1 flex items-center justify-center">
                          <img src={preset.url} alt={preset.name} className="w-full h-full object-contain" />
                        </div>
                        <span className="font-mono text-[10px] truncate max-w-full">{preset.name}</span>
                        {isSelected && (
                          <span className="absolute top-1 right-1 w-4 h-4 bg-bone text-night flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTab === "upload" && (
                <div className="p-5 border border-dashed border-seam-strong bg-night flex flex-col items-center text-center space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <Upload className="w-5 h-5 text-bone" />
                  <p className="text-xs text-muted">PNG, JPG oder WEBP direkt vom Gerät wählen.</p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(BTN_SECONDARY, "px-5 py-2.5 text-xs min-h-[44px] flex items-center gap-2")}
                  >
                    <Upload className="w-4 h-4" />
                    <span>Datei auswählen</span>
                  </button>
                </div>
              )}

              {activeTab === "url" && (
                <div className="flex gap-2 pt-1">
                  <input
                    type="url"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    placeholder="https://beispiel.de/mein-avatar.png"
                    className={cn(INPUT_BASE, "flex-1 px-3 py-2.5 text-xs min-h-[44px]")}
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px]")}
                  >
                    Laden
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <span className="mf-label text-bone block">02 // Rahmen wählen</span>
              <div className="grid grid-cols-2 gap-2">
                {frameOptions.map((opt) => {
                  const isSelected = selectedRole === opt.id;
                  if (opt.isLocked) {
                    return (
                      <div
                        key={opt.id}
                        className="p-3 border border-seam bg-night text-subtle flex flex-col items-center justify-center gap-0.5 opacity-50 min-h-[60px]"
                      >
                        <span className="flex items-center gap-1 text-xs font-bold">
                          <Lock className="w-3 h-3" /> {opt.label}
                        </span>
                        <span className="font-mono text-[10px] uppercase">Gesperrt</span>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRole(opt.id)}
                      className={cn(
                        "p-3 border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer min-h-[60px] relative",
                        isSelected
                          ? "bg-anvil-hover border-bone text-bone"
                          : "bg-night border-seam text-muted hover:text-bone"
                      )}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span className="font-mono text-[10px] text-subtle uppercase">{opt.sublabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-t border-seam bg-night flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px]")}
            >
              Abbrechen
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={cn(
                BTN_PRIMARY,
                "px-6 py-2.5 text-xs uppercase tracking-[0.06em] min-h-[44px] flex items-center gap-2"
              )}
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? "Speichert …" : "Übernehmen"}</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
