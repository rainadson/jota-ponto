import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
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
            width: 380,
            height: 380,
            borderRadius: "50%",
            border: "10px solid #FAF8F3",
            alignItems: "center",
            justifyContent: "center",
            color: "#FAF8F3",
            fontSize: 160,
            fontWeight: 700,
            letterSpacing: -4,
          }}
        >
          JP
        </div>
      </div>
    ),
    size,
  );
}
