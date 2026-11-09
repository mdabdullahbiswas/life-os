import { fluentIcons, type FluentName } from "./fluent";

// Full-colour icon that keeps its own colours (same on every phone, works offline).
export function FluentIcon({
  name,
  size = 32,
  className,
}: {
  name: FluentName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: fluentIcons[name] }}
    />
  );
}
