"use client";

import React from "react";
import {
  Award,
  Bike,
  Coffee,
  Droplets,
  Fan,
  Flame,
  Headphones,
  Laptop,
  Smartphone,
  Sparkles,
  Speaker,
  Tablet,
  Tv,
  Watch,
  Wind,
  Zap,
  HeartPulse,
  Citrus,
  Soup,
  WashingMachine,
  Scissors,
  Radio,
} from "lucide-react";
import { IconKind, ProductCategory, CATEGORY_STYLES } from "../data/products";

interface ProductIconProps {
  iconKind: IconKind;
  category: ProductCategory;
  size?: "sm" | "lg";
}

export function ProductIcon({
  iconKind,
  category,
  size = "lg",
}: ProductIconProps) {
  const style = CATEGORY_STYLES[category];
  const iconClass =
    size === "lg"
      ? `w-14 h-14 ${style.iconColor} drop-shadow-sm`
      : `w-6 h-6 ${style.iconColor}`;

  const renderIcon = () => {
    switch (iconKind) {
      case "gold":
        return <Award className={iconClass} strokeWidth={1.6} />;
      case "laptop":
        return <Laptop className={iconClass} strokeWidth={1.6} />;
      case "tv":
        return <Tv className={iconClass} strokeWidth={1.6} />;
      case "phone":
        return <Smartphone className={iconClass} strokeWidth={1.6} />;
      case "tablet":
        return <Tablet className={iconClass} strokeWidth={1.6} />;
      case "watch":
        return <Watch className={iconClass} strokeWidth={1.6} />;
      case "air":
        return <Wind className={iconClass} strokeWidth={1.6} />;
      case "speaker":
        return <Speaker className={iconClass} strokeWidth={1.6} />;
      case "juicer":
        return <Citrus className={iconClass} strokeWidth={1.6} />;
      case "vacuum":
        return <Sparkles className={iconClass} strokeWidth={1.6} />;
      case "fan":
        return <Fan className={iconClass} strokeWidth={1.6} />;
      case "dehumidifier":
        return <Droplets className={iconClass} strokeWidth={1.6} />;
      case "airfryer":
        return <Flame className={iconClass} strokeWidth={1.6} />;
      case "pot":
        return <Soup className={iconClass} strokeWidth={1.6} />;
      case "washer":
      case "dryer":
        return <WashingMachine className={iconClass} strokeWidth={1.6} />;
      case "coffee":
        return <Coffee className={iconClass} strokeWidth={1.6} />;
      case "bike":
        return <Bike className={iconClass} strokeWidth={1.6} />;
      case "scooter":
        return <Zap className={iconClass} strokeWidth={1.6} />;
      case "shaver":
        return <Scissors className={iconClass} strokeWidth={1.6} />;
      case "headphones":
        return <Headphones className={iconClass} strokeWidth={1.6} />;
      case "soundbar":
        return <Radio className={iconClass} strokeWidth={1.6} />;
      case "massager":
        return <HeartPulse className={iconClass} strokeWidth={1.6} />;
      default:
        return <Sparkles className={iconClass} strokeWidth={1.6} />;
    }
  };

  if (size === "sm") {
    return (
      <div
        className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${style.bg}`}
      >
        {renderIcon()}
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${style.bg} relative overflow-hidden`}
    >
      {/* Subtle decorative circles */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/40 blur-sm pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-white/30 blur-sm pointer-events-none" />
      <div className="relative z-10 flex flex-col items-center gap-2">
        <div className="p-3.5 rounded-2xl bg-white/80 backdrop-blur-sm shadow-sm border border-white/60">
          {renderIcon()}
        </div>
        <span className="text-[11px] font-medium text-slate-500/90 bg-white/70 px-2.5 py-0.5 rounded-full">
          {category}
        </span>
      </div>
    </div>
  );
}
