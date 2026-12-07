// Logo: casinha watermelon #FF385C com coração branco — estilo Airbnb, minimalista.
export default function HouseLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="É Nossa Casa">
      <path d="M32 6 6 28v26a6 6 0 0 0 6 6h14V40h12v20h14a6 6 0 0 0 6-6V28L32 6Z" fill="#FF385C" />
      <path d="M32 52c-6-4.5-10-7.5-10-11.5A5.5 5.5 0 0 1 32 36a5.5 5.5 0 0 1 10 4.5C42 44.5 38 47.5 32 52Z" fill="#fff" />
    </svg>
  );
}
