export interface VerbalLine {
  id: string;
  stepNumber: string;
  text: string;
  indent?: boolean;
  isActive: boolean;
  isDimmed?: boolean;
  tone?: 'default' | 'emerald' | 'rose' | 'violet' | 'amber' | 'sky';
  onClick?: () => void;
}

interface VerbalAlgorithmCardProps {
  subtitle: string;
  lines: VerbalLine[];
}

export function VerbalAlgorithmCard({subtitle, lines}: VerbalAlgorithmCardProps) {
  return (
    <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Үгэн алгоритм
        </h2>
        <span className="text-xs font-medium text-slate-500">{subtitle}</span>
      </div>

      <ol className="flex flex-col gap-1.5">
        {lines.map((line) => {
          const activeStyles = (() => {
            if (!line.isActive) {
              return line.isDimmed
                ? 'bg-slate-50/60 border-transparent text-slate-400'
                : 'bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100/80';
            }
            switch (line.tone) {
              case 'emerald':
                return 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold';
              case 'rose':
                return 'bg-rose-50 border-rose-300 text-rose-950 font-semibold';
              case 'violet':
                return 'bg-violet-50 border-violet-300 text-violet-950 font-semibold';
              case 'amber':
                return 'bg-amber-50 border-amber-300 text-amber-950 font-semibold';
              default:
                return 'bg-sky-50 border-sky-300 text-sky-950 font-semibold';
            }
          })();

          return (
            <li key={line.id}>
              <button
                type="button"
                disabled={!line.onClick}
                onClick={line.onClick}
                className={`w-full text-left px-3 py-2 rounded-lg border text-xs leading-relaxed transition-colors flex items-baseline gap-2.5 ${
                  line.onClick ? 'cursor-pointer' : 'cursor-default'
                } ${line.indent ? 'pl-6' : ''} ${activeStyles}`}
              >
                <span className="font-mono text-[11px] opacity-75 tabular-nums shrink-0">
                  {line.stepNumber}
                </span>
                <span className="min-w-0">{line.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
