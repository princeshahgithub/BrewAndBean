

export default function Icon({ name, size = 24, className = "" }) {
  return (
    <img
      className={`icon ${className}`.trim()}
      src={`/icons/${name}.svg`}
      alt=""
      width={size}
      height={size}
    />
  );
}
