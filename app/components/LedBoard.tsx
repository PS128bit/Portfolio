// A stadium LED board: pixel font, a dot-matrix overlay, scrolling forever.
export default function LedBoard({ items }: { items: string[] }) {
  const row = (
    <span className="led-row">
      {items.map((s) => (
        <span key={s} className="led-item">
          {s}
        </span>
      ))}
    </span>
  );
  return (
    <div className="led" aria-label={items.join(", ")} role="marquee">
      <div className="led-track" aria-hidden="true">
        {row}
        {row}
      </div>
    </div>
  );
}
