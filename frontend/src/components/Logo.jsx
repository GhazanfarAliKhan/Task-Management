import { Check } from 'lucide-react';

export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
        <Check className="h-5 w-5" strokeWidth={3} />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>Tasklane</span>
    </div>
  );
}
