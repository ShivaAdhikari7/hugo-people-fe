"use client";

export function BulletIcon({ type, size = 24, opacity = 0.9 }: {type: string; size?: number; opacity?: number }) {
  const getIconPath = (type: string) => {
    switch (type) {
      case "recommendation":
        return {
          path: "M4 4L4 20L20 12L4 4Z", // Triangle pointing right
          fill: `rgba(81, 150, 166, ${opacity})`, // Blue with opacity
        };
      case "strength":
        return {
          path: "M12 4L20 20L4 20L12 4Z", // Triangle pointing up
          fill: `rgba(145, 215, 242, ${opacity})`, // Light blue with opacity
        };
      case "weakness":
        return {
          path: "M4 4L20 4L12 20L4 4Z", // Triangle pointing down
          fill: `rgba(242, 89, 75, ${opacity})`, // Orange with opacity
        };
      default:
        throw new Error("Invalid icon type");
    }
  };

  const { path, fill } = getIconPath(type);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d={path} fill={fill} />
    </svg>
  );
}

// Example usage:
export default function IconDemo() {
  return (
    <div className="flex gap-4 p-4">
      <BulletIcon type="recommendation" />
      <BulletIcon type="strength" />
      <BulletIcon type="weakness" />
    </div>
  );
}
