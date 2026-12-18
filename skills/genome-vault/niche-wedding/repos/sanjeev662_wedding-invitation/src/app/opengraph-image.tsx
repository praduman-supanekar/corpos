import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const alt = "Annu & Aman — Wedding Invitation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontsDir = join(process.cwd(), "src/app/fonts");
const greatVibes = readFileSync(join(fontsDir, "GreatVibes-Regular.ttf")).buffer as ArrayBuffer;
const cormorant = readFileSync(join(fontsDir, "CormorantGaramond-Regular.ttf")).buffer as ArrayBuffer;

export default async function Image() {

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(ellipse at 50% 30%, #3a1a0a 0%, #2c1208 30%, #1a0a02 70%, #0e0500 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle texture overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "repeating-linear-gradient(45deg, transparent, transparent 60px, rgba(212,175,55,0.015) 60px, rgba(212,175,55,0.015) 62px)",
            display: "flex",
          }}
        />

        {/* Outer gold border */}
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            right: 12,
            bottom: 12,
            border: "2px solid rgba(212,175,55,0.5)",
            borderRadius: 8,
            display: "flex",
          }}
        />
        {/* Inner decorative border */}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 22,
            right: 22,
            bottom: 22,
            border: "1px solid rgba(212,175,55,0.25)",
            borderRadius: 6,
            display: "flex",
          }}
        />

        {/* Corner ornaments — top-left */}
        <div
          style={{
            position: "absolute",
            top: 30,
            left: 30,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderTop: "3px solid #d4af37",
              borderLeft: "3px solid #d4af37",
              borderRadius: "4px 0 0 0",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              width: 40,
              height: 40,
              borderTop: "1px solid rgba(212,175,55,0.4)",
              borderLeft: "1px solid rgba(212,175,55,0.4)",
              display: "flex",
            }}
          />
        </div>
        {/* top-right */}
        <div
          style={{
            position: "absolute",
            top: 30,
            right: 30,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderTop: "3px solid #d4af37",
              borderRight: "3px solid #d4af37",
              borderRadius: "0 4px 0 0",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              width: 40,
              height: 40,
              borderTop: "1px solid rgba(212,175,55,0.4)",
              borderRight: "1px solid rgba(212,175,55,0.4)",
              display: "flex",
            }}
          />
        </div>
        {/* bottom-left */}
        <div
          style={{
            position: "absolute",
            bottom: 30,
            left: 30,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderBottom: "3px solid #d4af37",
              borderLeft: "3px solid #d4af37",
              borderRadius: "0 0 0 4px",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              width: 40,
              height: 40,
              borderBottom: "1px solid rgba(212,175,55,0.4)",
              borderLeft: "1px solid rgba(212,175,55,0.4)",
              display: "flex",
            }}
          />
        </div>
        {/* bottom-right */}
        <div
          style={{
            position: "absolute",
            bottom: 30,
            right: 30,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              width: 70,
              height: 70,
              borderBottom: "3px solid #d4af37",
              borderRight: "3px solid #d4af37",
              borderRadius: "0 0 4px 0",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 10,
              right: 10,
              width: 40,
              height: 40,
              borderBottom: "1px solid rgba(212,175,55,0.4)",
              borderRight: "1px solid rgba(212,175,55,0.4)",
              display: "flex",
            }}
          />
        </div>

        {/* Side accents — left */}
        <div
          style={{
            position: "absolute",
            left: 30,
            top: "50%",
            transform: "translateY(-50%)",
            width: 3,
            height: 120,
            background:
              "linear-gradient(180deg, transparent, #d4af37, transparent)",
            opacity: 0.4,
            display: "flex",
          }}
        />
        {/* Side accents — right */}
        <div
          style={{
            position: "absolute",
            right: 30,
            top: "50%",
            transform: "translateY(-50%)",
            width: 3,
            height: 120,
            background:
              "linear-gradient(180deg, transparent, #d4af37, transparent)",
            opacity: 0.4,
            display: "flex",
          }}
        />

        {/* Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
          }}
        >
          {/* Kalash icon */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 512 512"
            style={{ marginBottom: 8 }}
          >
            <path
              fill="#d4af37"
              d="M304.813,200.207c0,22.183-26.354,21.583-26.354-2.92c-47.89-37.929-10.2-74.219-18.505-108.756L256,0l47.577,88.53c18.29,34.021,18.759,73.701,3.388,107.218C306.28,197.25,305.559,198.729,304.813,200.207z"
            />
            <path
              fill="#d4af37"
              d="M256,0l3.956,88.53c-8.292,34.538,9.607,99.082-26.428,108.756c0,32.314-13.579,43.129-24.707,2.428c-0.145-0.192-1.743-2.428-4.506-5.6c-14.625-33.168-13.867-72.115,4.109-105.584L256,0z"
            />
            <path
              fill="#e8c84a"
              d="M277.258,88.53c8.304,34.538,8.388,74.915,1.201,108.756C265.733,197.875,256,236.21,256,236.21s-9.746-38.347-22.472-38.924c-7.186-33.84-7.09-74.219,1.201-108.756L256,0L277.258,88.53z"
            />
            <path
              fill="#8b1a1a"
              d="M389.374,279.723l-33.668-33.68l-22.694-22.694l-27.954-12.777c1.435,7.57-0.327-7.484,0,0C271.203,180.694,256,190.346,256,190.346s-24.655-6.334-57.64,24.955c0.215-8.566-1.652,8.716,0,0L179,223.348l-22.389,22.389l-33.974,33.985l-6.216,6.216h32.211h32.233h150.27h36.754h27.701L389.374,279.723z"
            />
            <polygon
              fill="#8b1a1a"
              points="357.525,442.606 351.309,448.822 318.206,481.926 254.824,498.935 193.805,481.926 154.486,442.606"
            />
            <path
              fill="#8b1a1a"
              d="M417.391,376.162c-2.204,4.849-4.973,9.494-8.284,13.867c-2.034,2.701-4.283,5.289-6.747,7.742l-44.835,44.835H154.486l-44.835-44.835c-2.464-2.464-4.724-5.063-6.77-7.764c-3.3-4.363-6.069-9.008-8.273-13.845c-12.545-27.407-7.538-60.883,15.043-83.453l0.554-0.554l6.205-6.216h279.18l6.77,6.77C424.93,315.279,429.936,348.755,417.391,376.162z"
            />
            <path
              fill="#3a8a30"
              d="M277.123,187.171c7.663-0.35,16.49,0.147,24.785,2.746c13.235,4.137,25.124,13.596,28.876,33.431c4.148,21.903,3.018,44.191,0.35,62.59c-3.639,24.989-10.126,42.823-10.126,42.823c-16.083-8.816-28.368-24.785-37.681-42.823C261.572,243.794,256,190.347,256,190.347S265.154,187.725,277.123,187.171z"
            />
            <path
              fill="#3a8a30"
              d="M234.865,187.171c11.969,0.542,21.135,3.176,21.135,3.176s-5.572,53.447-27.328,95.592c-9.313,18.038-21.598,34.007-37.681,42.823c0,0-6.487-17.834-10.127-42.823c-2.667-18.4-3.797-40.687,0.35-62.59c3.752-19.835,15.653-29.306,28.888-33.431c0.509-0.17,1.017-0.316,1.526-0.463C219.472,187.262,227.677,186.832,234.865,187.171z"
            />
            <polygon
              fill="#d4af37"
              points="401.806,292.155 110.205,292.155 116.41,285.939 116.421,285.939 122.637,279.723 389.374,279.723"
            />
            <polygon
              fill="#d4af37"
              points="363.741,436.39 351.309,448.822 160.702,448.822 148.27,436.39"
            />
            <polygon
              fill="#7a3e1d"
              points="318.206,481.926 335.995,512 175.993,512 193.805,481.926"
            />
          </svg>

          {/* Shri Ganeshaya Namah */}
          <div
            style={{
              color: "rgba(212,175,55,0.6)",
              fontSize: 15,
              letterSpacing: "0.4em",
              marginBottom: 16,
              fontFamily: "Cormorant",
              textTransform: "uppercase",
            }}
          >
            || Shri Ganeshaya Namah ||
          </div>

          {/* Top ornamental divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 80,
                height: 1,
                background:
                  "linear-gradient(90deg, transparent, #d4af37)",
                display: "flex",
              }}
            />
            <svg width="20" height="20" viewBox="0 0 20 20">
              <path
                d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z"
                fill="#d4af37"
                opacity="0.7"
              />
            </svg>
            <div
              style={{
                width: 80,
                height: 1,
                background:
                  "linear-gradient(90deg, #d4af37, transparent)",
                display: "flex",
              }}
            />
          </div>

          {/* "You are invited to the wedding of" */}
          <div
            style={{
              fontSize: 18,
              color: "rgba(245,214,128,0.65)",
              letterSpacing: "0.25em",
              marginBottom: 14,
              fontFamily: "Cormorant",
              textTransform: "uppercase",
            }}
          >
            You are invited to the wedding of
          </div>

          {/* Names */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 24,
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontSize: 90,
                color: "#d4af37",
                fontFamily: "Great Vibes",
                lineHeight: 1,
              }}
            >
              Annu
            </span>
            <span
              style={{
                fontSize: 48,
                color: "rgba(212,175,55,0.5)",
                fontFamily: "Great Vibes",
                lineHeight: 1,
              }}
            >
              &
            </span>
            <span
              style={{
                fontSize: 90,
                color: "#d4af37",
                fontFamily: "Great Vibes",
                lineHeight: 1,
              }}
            >
              Aman
            </span>
          </div>

          {/* Bottom ornamental divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginTop: 16,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 80,
                height: 1,
                background:
                  "linear-gradient(90deg, transparent, #d4af37)",
                display: "flex",
              }}
            />
            <svg width="14" height="14" viewBox="0 0 14 14">
              <circle
                cx="7"
                cy="7"
                r="3"
                fill="none"
                stroke="#d4af37"
                strokeWidth="1"
                opacity="0.6"
              />
              <circle cx="7" cy="7" r="1" fill="#d4af37" opacity="0.8" />
            </svg>
            <div
              style={{
                width: 80,
                height: 1,
                background:
                  "linear-gradient(90deg, #d4af37, transparent)",
                display: "flex",
              }}
            />
          </div>

          {/* Date & Location */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 20,
              color: "rgba(245,214,128,0.8)",
              letterSpacing: "0.1em",
              fontFamily: "Cormorant",
            }}
          >
            <span>26 - 30 April 2026</span>
            <span style={{ color: "#d4af37", fontSize: 10 }}>&#9670;</span>
            <span>Ballia, Uttar Pradesh</span>
          </div>

          {/* Tagline */}
          <div
            style={{
              fontSize: 14,
              color: "rgba(212,175,55,0.4)",
              letterSpacing: "0.5em",
              marginTop: 20,
              fontFamily: "Cormorant",
              textTransform: "uppercase",
            }}
          >
            Save the Date
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Great Vibes",
          data: greatVibes,
          style: "normal",
        },
        {
          name: "Cormorant",
          data: cormorant,
          style: "normal",
        },
      ],
    }
  );
}
