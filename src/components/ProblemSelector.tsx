import { CrisisProblemId } from '../types';

export interface ProblemOption {
  id: CrisisProblemId;
  label: string;
  hint: string;
}

export const CRISIS_PROBLEMS: ProblemOption[] = [
  { id: 'no_gps', label: 'Немає GPS', hint: 'Увімкнути ручний вибір орієнтиру без геолокації' },
  { id: 'low_battery', label: 'Мало батареї', hint: 'Увімкнути темну OLED-тему для всіх вкладок' },
  { id: 'no_internet', label: 'Немає інтернету', hint: 'Офлайн-карта Житомира та збережені маршрути' },
  { id: 'lost_in_city', label: 'Загубився в місті', hint: 'Найближчий безпечний орієнтир і SOS-номери' },
  { id: 'language_barrier', label: 'Мовний бар’єр', hint: 'Великі картки фраз для показу перехожому' },
];

export function ProblemSelector({
  activeProblems,
  onSelectProblem,
}: {
  activeProblems: CrisisProblemId[];
  onSelectProblem: (problem: CrisisProblemId) => void;
}) {
  return (
    <div className="card" role="region" aria-label="Вибір проблеми">
      <h2 className="card__title">Що сталося? Оберіть проблему</h2>
      <p className="card__sub">
        Натисніть на ситуацію — додаток одразу підлаштує тему, карту та підказки.
      </p>
      <div className="chips-row">
        {CRISIS_PROBLEMS.map((item) => {
          const active = activeProblems.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`filter-chip ${active ? 'filter-chip--active' : ''}`}
              aria-pressed={active}
              title={item.hint}
              onClick={() => onSelectProblem(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
