interface LogoProps {
  svg?: string;
  name: string;
  size?: number;
  className?: string;
}

/**
 * Render a logo from an inline SVG string or a fallback color block
 * with the first letter of the name.
 */
export function Logo({ svg, name, size = 40, className }: LogoProps) {
  const letter = (name || "?").trim().charAt(0).toUpperCase();
  if (svg && svg.trim().startsWith("<svg")) {
    return (
      <span
        className={className}
        style={{ width: size, height: size, display: "inline-flex" }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }
  if (svg && (svg.startsWith("http://") || svg.startsWith("https://"))) {
    return (
      <img
        src={svg}
        alt={name}
        width={size}
        height={size}
        className={className}
        loading="lazy"
      />
    );
  }
  return (
    <span
      className={className}
      style={{
        width: size,
        height: size,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        color: "#fff",
        fontWeight: 700,
        fontSize: size * 0.42,
        borderRadius: size * 0.22,
      }}
      aria-hidden
    >
      {letter}
    </span>
  );
}
