import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0F2F52",
        }}
      >
        <div
          style={{
            display: "flex",
            width: 132,
            height: 132,
            borderRadius: "50%",
            border: "4px solid #FAF8F3",
            alignItems: "center",
            justifyContent: "center",
            color: "#FAF8F3",
            fontSize: 56,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          JP
        </div>
      </div>
    ),
    size,
  );
}
