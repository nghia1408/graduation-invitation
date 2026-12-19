const colors = ['#9890bc', '#c0ad7c', '#d7d1e6', '#536181', '#e3d7b9'];
const pieces = Array.from({ length: 36 }, (_, index) => ({
  left: `${3 + (index * 37 % 94)}%`,
  backgroundColor: colors[index % colors.length],
  width: `${4 + index % 4}px`,
  height: `${6 + index % 6}px`,
  borderRadius: index % 4 === 0 ? '50%' : '1px',
  '--sway': `${(index % 2 ? 1 : -1) * (16 + index % 7 * 7)}px`,
  '--turn': `${(index % 2 ? 1 : -1) * (200 + index % 5 * 80)}deg`,
  '--duration': `${2 + index % 5 * 0.13}s`,
  '--delay': `${index % 6 * 0.05}s`,
}));

export default function Confetti() {
  return <div className="opening-confetti" aria-hidden="true">
    {pieces.map((style, index) => <span key={index} style={style} />)}
  </div>;
}
