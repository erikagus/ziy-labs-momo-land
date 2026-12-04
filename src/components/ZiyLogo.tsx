import React from "react";

interface ZiyLogoProps {
  compact?: boolean;
}

export const ZiyLogo: React.FC<ZiyLogoProps> = ({ compact = false }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 8 : 10,
        padding: compact ? "7px 14px" : "10px 18px",
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        border: "3px solid #12151F",
        boxShadow: "4px 4px 0 #12151F",
        transform: "rotate(-2.5deg)",
      }}
    >
      <div
        style={{
          width: compact ? 22 : 28,
          height: compact ? 22 : 28,
          borderRadius: 8,
          background: "linear-gradient(135deg, #35B7FF 0%, #FFE135 55%, #FF5D73 100%)",
          border: "2px solid #12151F",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-accent)",
          fontWeight: 700,
          fontSize: compact ? 14 : 18,
          color: "#12151F",
          lineHeight: 1,
        }}
      >
        Z
      </div>
      <span
        style={{
          fontFamily: "var(--font-accent)",
          fontWeight: 700,
          fontSize: compact ? 15 : 19,
          letterSpacing: "-0.02em",
          color: "#12151F",
          lineHeight: 1,
        }}
      >
        ZIY LABS
      </span>
    </div>
  );
};
