"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export interface WebintaxLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  variant?: "default" | "light" | "dark";
  href?: string;
}

export function WebintaxLogo({
  className = "",
  size = "md",
  showTagline = true,
  variant = "default",
  href,
}: WebintaxLogoProps) {
  // Dimensions
  const heights = {
    sm: "h-8",
    md: "h-11",
    lg: "h-14",
    xl: "h-20",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl",
  };

  const taglineSizes = {
    sm: "text-[7.5px]",
    md: "text-[9.5px]",
    lg: "text-[12px]",
    xl: "text-[14px]",
  };

  const isLight = variant === "light";

  const content = (
    <div className={`flex flex-col items-start select-none group ${className}`}>
      <div className="flex items-center gap-1.5 leading-none">
        {/* Stylized Brand Icon / W Mark */}
        <svg
          viewBox="0 0 48 40"
          className={`${heights[size]} w-auto shrink-0 drop-shadow-xs`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Top Navy Wing / Swoosh */}
          <path
            d="M6 8C14 7 24 11 26 15C19 14 11 11 6 8Z"
            fill={isLight ? "#93C5FD" : "#0A192F"}
          />
          {/* Middle Crimson Red Wing / Swoosh */}
          <path
            d="M3 17C12 15 22 17 24 20C17 19 9 18 3 17Z"
            fill="#DC2626"
          />
          {/* Lower Emerald Green Wing / Swoosh */}
          <path
            d="M4 25C11 24 19 25 21 28C15 27 8 27 4 25Z"
            fill="#16A34A"
          />

          {/* Bold Stylized W letterform */}
          <path
            d="M12 7L18 34H23L27 16L31 34H36L44 7H38L33 26L29 9H25L21 26L16 7H12Z"
            fill="#DC2626"
            className="transition-transform group-hover:scale-[1.02]"
          />
        </svg>

        {/* Wordmark */}
        <div className="flex items-baseline tracking-tight font-black font-sans">
          <span className="text-brand-red-600 font-extrabold tracking-tighter text-[115%]">
            W
          </span>
          <span className={`${isLight ? "text-white" : "text-navy-950"} tracking-tight`}>
            EBIN
          </span>
          <span className="text-brand-red-600 tracking-tight">
            TA
          </span>
          {/* Stylized X with Green Checkmark */}
          <span className="relative inline-flex items-center">
            <span className={`${isLight ? "text-white" : "text-navy-950"}`}>X</span>
            {/* Overlay checkmark accent on X */}
            <svg
              className="absolute -top-1 -right-2.5 w-4 h-4 text-emerald-600 fill-current"
              viewBox="0 0 20 20"
            >
              <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
            </svg>
          </span>
          <span className="text-[9px] font-bold text-slate-400 ml-1.5 align-super">®</span>
        </div>
      </div>

      {/* Official Tagline */}
      {showTagline && (
        <div
          className={`${taglineSizes[size]} font-bold tracking-[0.14em] uppercase mt-0.5 flex items-center gap-1 leading-none`}
        >
          <span className={isLight ? "text-slate-300" : "text-navy-950"}>
            SIMPLIFYING TAXES,
          </span>
          <span className="text-emerald-600 font-extrabold">
            MAXIMIZING SAVINGS
          </span>
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block focus:outline-hidden">
        {content}
      </Link>
    );
  }

  return content;
}

export default WebintaxLogo;
