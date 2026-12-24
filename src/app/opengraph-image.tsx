import { ImageResponse } from "next/og";

export const alt =
  "Retrieve (Foundit V2) — Modern Lost & Found Management System for Schools & Organizations";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 80% 15%, rgba(37,99,235,0.34), transparent 52%), linear-gradient(145deg, #090D16 0%, #0F172A 58%, #111827 100%)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 16,
                background: "#2563EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 12px 30px rgba(37,99,235,0.35)",
              }}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.5 11.5a7.5 7.5 0 1 1 2.2 5.3"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M4.5 6.5v5h5"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="2.4" fill="#FFFFFF" />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  color: "#FFFFFF",
                }}
              >
                Retrieve
              </span>
              <span
                style={{
                  fontSize: 15,
                  color: "#94A3B8",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                Foundit V2 · Live Interactive Showcase
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              borderRadius: 999,
              border: "1px solid rgba(96,165,250,0.35)",
              background: "rgba(37,99,235,0.16)",
              color: "#93C5FD",
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            For Schools, Campuses &amp; Organizations
          </div>
        </div>

        {/* Center Copy */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              gap: 16,
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
              color: "#FFFFFF",
            }}
          >
            <span>Lost things,</span>
            <span style={{ color: "#60A5FA" }}>reliably returned.</span>
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#CBD5E1",
              maxWidth: 920,
            }}
          >
            Photo-first Lost &amp; Found catalog, smart item matching, private
            proof-of-ownership claims, and a full Staff &amp; Admin moderation desk.
          </div>

          {/* Feature Pills */}
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            {[
              "Verified Claims Desk",
              "Smart Match Alerts",
              "Privacy-Safe Moderation",
              "Role-Based Access Control",
            ].map((pill) => (
              <div
                key={pill}
                style={{
                  display: "flex",
                  padding: "10px 16px",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(148,163,184,0.22)",
                  fontSize: 16,
                  fontWeight: 600,
                  color: "#E2E8F0",
                }}
              >
                {pill}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Attribution */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(148,163,184,0.2)",
            paddingTop: 22,
            fontSize: 18,
            color: "#94A3B8",
          }}
        >
          <span>foundit-v2.vercel.app</span>
          <span style={{ color: "#E2E8F0", fontWeight: 600 }}>
            Crafted by WolfBuilds · wolfbuilds.xyz · Discord: greywolfxd
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
