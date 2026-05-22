export default function ProgressBar({ current, total }) {
  return (
    <div className="flex items-center gap-2 px-4 py-3">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1 flex-1 rounded-full transition-all duration-500 ${
            i < current ? 'bg-emerald-500' : 'bg-slate-700'
          }`}
        />
      ))}
      <span className="text-xs text-slate-500 ml-1 shrink-0">
        {current}/{total}
      </span>
    </div>
  );
}
