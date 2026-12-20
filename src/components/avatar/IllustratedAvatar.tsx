// Original illustrated avatar system for STB Identity.
// Consistent face/shoulder geometry across all variants; hair, skin tone,
// and one accent color differ per variant so every member reads as a
// distinct character within the same house style (clean portrait,
// professional black STB shirt, subtle colourful accent).

interface VariantSpec {
  skin: string;
  hair: string;
  hairShape: "short-side" | "short-quiff" | "fade-curl" | "buzz" | "long-wave" | "bob" | "bun" | "pixie";
  accent: string;
  gender: "male" | "female";
}

const VARIANTS: Record<string, VariantSpec> = {
  "male-01": { skin: "#D9A672", hair: "#2B2320", hairShape: "short-quiff", accent: "#2F6FED", gender: "male" },
  "male-02": { skin: "#8B5A3C", hair: "#171212", hairShape: "fade-curl", accent: "#E8B23D", gender: "male" },
  "male-03": { skin: "#F0C49A", hair: "#5B3A24", hairShape: "short-side", accent: "#3DBE8B", gender: "male" },
  "male-04": { skin: "#C98A5B", hair: "#241B16", hairShape: "buzz", accent: "#E05D6F", gender: "male" },
  "female-01": { skin: "#E7B98C", hair: "#2A1A12", hairShape: "long-wave", accent: "#C96BD1", gender: "female" },
  "female-02": { skin: "#8B5A3C", hair: "#120D0C", hairShape: "bun", accent: "#3DBE8B", gender: "female" },
  "female-03": { skin: "#F3CBA3", hair: "#6B3A1E", hairShape: "bob", accent: "#E8B23D", gender: "female" },
  "female-04": { skin: "#C98A5B", hair: "#1C1512", hairShape: "pixie", accent: "#5C8EFF", gender: "female" },
};

function Hair({ shape, color }: { shape: VariantSpec["hairShape"]; color: string }) {
  switch (shape) {
    case "short-quiff":
      return (
        <path
          d="M34 54C32 36 44 20 64 20C86 20 97 36 95 54C95 46 88 40 80 42C74 32 54 32 48 42C40 40 34 46 34 54Z"
          fill={color}
        />
      );
    case "fade-curl":
      return (
        <>
          <path d="M33 58C30 38 44 22 64 22C86 22 98 38 95 58C95 48 90 44 84 46C84 36 44 36 44 46C38 44 33 48 33 58Z" fill={color} />
          <circle cx="40" cy="44" r="3" fill={color} />
          <circle cx="48" cy="38" r="3" fill={color} />
          <circle cx="58" cy="35" r="3" fill={color} />
          <circle cx="68" cy="35" r="3" fill={color} />
          <circle cx="78" cy="38" r="3" fill={color} />
          <circle cx="86" cy="44" r="3" fill={color} />
        </>
      );
    case "short-side":
      return (
        <path
          d="M35 52C33 34 46 21 64 21C83 21 95 34 93 52C91 40 82 44 78 38C68 46 52 42 48 36C42 40 38 42 35 52Z"
          fill={color}
        />
      );
    case "buzz":
      return (
        <path
          d="M36 50C35 32 47 23 64 23C82 23 94 32 93 50C90 44 84 46 80 44C72 38 56 38 48 44C44 46 38 44 36 50Z"
          fill={color}
          opacity={0.92}
        />
      );
    case "long-wave":
      return (
        <path
          d="M30 70C27 48 28 24 64 22C101 24 102 48 99 70C97 58 94 50 90 60C88 44 82 32 64 30C47 32 41 44 39 60C35 50 32 58 30 70Z"
          fill={color}
        />
      );
    case "bun":
      return (
        <>
          <path d="M33 56C31 36 45 20 64 20C84 20 98 36 96 56C94 44 86 40 80 42C72 32 56 32 48 42C42 40 35 44 33 56Z" fill={color} />
          <circle cx="64" cy="14" r="9" fill={color} />
        </>
      );
    case "bob":
      return (
        <path
          d="M31 66C29 44 30 22 64 21C99 22 100 44 98 66C97 52 94 60 92 50C89 34 80 28 64 28C49 28 40 34 37 50C35 60 32 52 31 66Z"
          fill={color}
        />
      );
    case "pixie":
      return (
        <path
          d="M35 50C33 32 46 21 64 21C83 21 96 32 94 50C90 40 82 46 76 40C68 48 58 44 52 38C46 44 38 40 35 50Z"
          fill={color}
        />
      );
  }
}

export function IllustratedAvatar({
  variant,
  className,
}: {
  variant: string;
  className?: string;
}) {
  const spec = VARIANTS[variant] ?? VARIANTS["male-01"];
  const isFemale = spec.gender === "female";

  return (
    <svg
      viewBox="0 0 128 128"
      className={className}
      role="img"
      aria-label="Illustrated member avatar"
    >
      <defs>
        <clipPath id={`clip-${variant}`}>
          <circle cx="64" cy="64" r="64" />
        </clipPath>
        <linearGradient id={`bg-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#13294B" />
          <stop offset="1" stopColor="#0A1128" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#clip-${variant})`}>
        <rect width="128" height="128" fill={`url(#bg-${variant})`} />
        {/* accent collar glow */}
        <circle cx="64" cy="64" r="63" fill="none" stroke={spec.accent} strokeOpacity="0.35" strokeWidth="2" />

        {/* shoulders / STB black shirt */}
        <path
          d="M18 128C18 104 38 92 64 92C90 92 110 104 110 128Z"
          fill="#111318"
        />
        <path d="M54 92L64 104L74 92L68 88H60Z" fill="#1B1E26" />
        {/* collar accent piping */}
        <path d="M46 94C52 99 58 101 64 101C70 101 76 99 82 94" fill="none" stroke={spec.accent} strokeWidth="2.5" strokeLinecap="round" />
        {/* small STB emblem on chest */}
        <circle cx="64" cy="112" r="4.5" fill="none" stroke={spec.accent} strokeWidth="1.6" />
        <text x="64" y="114.7" fontSize="5" fontFamily="Manrope, sans-serif" fontWeight="700" fill={spec.accent} textAnchor="middle">
          S
        </text>

        {/* neck */}
        <rect x="56" y="78" width="16" height="18" rx="6" fill={spec.skin} />

        {/* head */}
        <ellipse cx="64" cy="58" rx="26" ry="29" fill={spec.skin} />

        {/* ears */}
        <circle cx="39" cy="60" r="4.2" fill={spec.skin} />
        <circle cx="89" cy="60" r="4.2" fill={spec.skin} />

        {/* eyebrows */}
        <path d="M48 52C51 50 56 50 59 52" stroke="#2A1D14" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M69 52C72 50 77 50 80 52" stroke="#2A1D14" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* eyes */}
        <ellipse cx="53.5" cy="58" rx="3.1" ry="3.6" fill="#1A1410" />
        <ellipse cx="74.5" cy="58" rx="3.1" ry="3.6" fill="#1A1410" />
        <circle cx="52.4" cy="56.7" r="0.9" fill="#fff" />
        <circle cx="73.4" cy="56.7" r="0.9" fill="#fff" />

        {/* nose */}
        <path d="M63 56C62 61 61 65 59 67.5C61 69 67 69 69 67.5" stroke="#B9794A" strokeOpacity="0.55" strokeWidth="1.6" fill="none" strokeLinecap="round" />

        {/* mouth — gentle confident smile */}
        <path d="M55 73C58.5 76.5 69.5 76.5 73 73" stroke="#7A3C2E" strokeWidth="2.2" strokeLinecap="round" fill="none" />

        {/* cheeks (subtle) */}
        <ellipse cx="47" cy="66" rx="3.6" ry="2.4" fill="#E8795C" opacity="0.18" />
        <ellipse cx="81" cy="66" rx="3.6" ry="2.4" fill="#E8795C" opacity="0.18" />

        {/* jaw shading */}
        <path d="M40 66C44 78 53 86 64 86C75 86 84 78 88 66" stroke="#000" strokeOpacity="0.06" strokeWidth="6" fill="none" />

        {/* hair */}
        <Hair shape={spec.hairShape} color={spec.hair} />

        {/* earrings for female variants with bun/bob, subtle detail */}
        {isFemale && (
          <>
            <circle cx="39" cy="66" r="1.6" fill={spec.accent} />
            <circle cx="89" cy="66" r="1.6" fill={spec.accent} />
          </>
        )}
      </g>
    </svg>
  );
}

export const AVATAR_VARIANTS = Object.keys(VARIANTS);
export function defaultAvatarFor(gender: "male" | "female", seed: number) {
  const pool = AVATAR_VARIANTS.filter((v) => v.startsWith(gender));
  return pool[seed % pool.length];
}
