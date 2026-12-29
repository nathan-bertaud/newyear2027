export function Curtain({ open = false }: { open?: boolean }) {
  return (
    <div className="curtain" data-open={open} aria-hidden>
      <i />
      <i />
    </div>
  );
}
