import React from "react";

export type IconName =
  | "star"
  | "check"
  | "arrow-left"
  | "arrow-right"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "alert"
  | "shield"
  | "clock"
  | "x";

interface SvgIconProps {
  name: IconName;
  className?: string;
}

export const SvgIcon: React.FC<SvgIconProps> = ({ name, className }) => {
  const cls = className ? `icon-svg ${className}` : "icon-svg";
  const common = {
    className: cls,
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "star":
      return (
        <svg {...common}>
          <polygon points="8 1.8 9.9 5.7 14.2 6.3 11.1 9.3 11.8 13.6 8 11.6 4.2 13.6 4.9 9.3 1.8 6.3 6.1 5.7 8 1.8" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="3.2 8.4 6.5 11.7 12.8 4.8" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg {...common}>
          <line x1="13" y1="8" x2="3.5" y2="8" />
          <polyline points="7 4.5 3.5 8 7 11.5" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg {...common}>
          <line x1="3" y1="8" x2="12.5" y2="8" />
          <polyline points="9 4.5 12.5 8 9 11.5" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg {...common}>
          <polyline points="4 6 8 10 12 6" />
        </svg>
      );
    case "chevron-left":
      return (
        <svg {...common}>
          <polyline points="10 4 6 8 10 12" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg {...common}>
          <polyline points="6 4 10 8 6 12" />
        </svg>
      );
    case "alert":
      return (
        <svg {...common}>
          <path d="M8 2.2 14.2 13H1.8L8 2.2Z" />
          <line x1="8" y1="6.2" x2="8" y2="9.3" />
          <line x1="8" y1="11.4" x2="8.01" y2="11.4" />
        </svg>
      );
    case "shield":
      return (
        <svg {...common}>
          <path d="M8 1.8 13.2 4v3.8c0 3.3-2.2 5.6-5.2 6.5-3-0.9-5.2-3.2-5.2-6.5V4L8 1.8Z" />
          <polyline points="5.6 8.2 7.3 9.9 10.6 6.4" />
        </svg>
      );
    case "clock":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6" />
          <polyline points="8 4.6 8 8.2 10.4 9.5" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <line x1="4" y1="4" x2="12" y2="12" />
          <line x1="12" y1="4" x2="4" y2="12" />
        </svg>
      );
  }
};
