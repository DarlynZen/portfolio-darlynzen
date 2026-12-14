// Adapted from React Bits CircularText for the portrait in the hero.
export default function CircularText({ text }: { text: string }) {
  const letters = Array.from(text);

  return (
    <span lang="en" className="pointer-events-none absolute inset-0">
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="absolute inset-0 font-dm-mono text-[11px] font-medium leading-none tracking-[0.11em] text-ink motion-safe:animate-spin motion-safe:[animation-duration:24s]"
      >
        {letters.map((letter, index) => (
          <span
            key={index}
            className="absolute inset-0 text-center"
            style={{ transform: `rotate(${(index / letters.length) * 360}deg)` }}
          >
            {letter}
          </span>
        ))}
      </span>
    </span>
  );
}
