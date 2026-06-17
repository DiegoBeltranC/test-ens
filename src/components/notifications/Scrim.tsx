interface ScrimProps {
  show: boolean;
  onClick: () => void;
}

export function Scrim({ show, onClick }: ScrimProps) {
  return (
    <div
      className={`fixed inset-0 bg-black/[0.16] z-[200] transition-opacity duration-200 ${
        show ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      onClick={onClick}
    />
  );
}
