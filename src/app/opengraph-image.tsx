import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "EtsyCalc — Know your real Etsy profit before you sell";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#faf9f8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#f1641e",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              padding: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5 }}>
              <div style={{ width: 12, height: 26, background: "#fff", borderRadius: 2 }} />
              <div style={{ width: 12, height: 42, background: "#fff", borderRadius: 2 }} />
              <div style={{ width: 12, height: 56, background: "#fff", borderRadius: 2 }} />
            </div>
          </div>
          <div style={{ fontSize: 52, fontWeight: 700, color: "#222222" }}>EtsyCalc</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 64, fontWeight: 800, color: "#222222", lineHeight: 1.15, maxWidth: 980 }}>
          Know Your Real Etsy Profit Before You Sell.
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: "#595959", maxWidth: 900 }}>
          Free calculators for fees, pricing, profit margins, Offsite Ads and break-even.
        </div>
        <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
          {["Profit", "Fees", "Pricing", "Offsite Ads", "Break-even", "ROAS"].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 999,
                background: "#fff1ea",
                border: "1px solid #f7c6ab",
                color: "#be4412",
                fontSize: 24,
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
