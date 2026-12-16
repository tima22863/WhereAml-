import { CrisisProblemId } from '../types';

export interface ProblemOption {
  id: CrisisProblemId;
  label: string;
  suggestionTitle: string;
  suggestionBody: string;
  actionLabel: string;
}

export const CRISIS_PROBLEMS: ProblemOption[] = [
  {
    id: 'no_gps',
    label: 'Немає GPS',
    suggestionTitle: 'Навігація без геолокації',
    suggestionBody:
      'Ми можемо перемкнути карту в ручний режим: оберіть найближчий із 221 орієнтира Житомира та отримайте покроковий маршрут пішки.',
    actionLabel: 'Обрати орієнтир на карті',
  },
  {
    id: 'low_battery',
    label: 'Мало батареї',
    suggestionTitle: 'Режим економії заряду (OLED)',
    suggestionBody:
      'Ми можемо ввімкнути чорну OLED-тему на всіх вкладках, прибрати зайву анімацію та залишити лише головні кнопки.',
    actionLabel: 'Увімкнути темну OLED-тему',
  },
  {
    id: 'no_internet',
    label: 'Немає інтернету',
    suggestionTitle: 'Повний офлайн-пакет Житомира',
    suggestionBody:
      'Без мережі доступні всі 221 орієнтир Житомира, закріплений маршрут до IT STEP та закешовані тайли карти.',
    actionLabel: 'Відкрити офлайн-пакет',
  },
  {
    id: 'lost_in_city',
    label: 'Загубився в місті',
    suggestionTitle: 'Швидка допомога та безпечні точки',
    suggestionBody:
      'Ми можемо показати найближчу безпечну точку (аптека, лікарня, вокзал, поліція) та екстрені номери 112 / 102 / 103.',
    actionLabel: 'Знайти найближчу безпечну точку',
  },
  {
    id: 'language_barrier',
    label: 'Мовний бар’єр',
    suggestionTitle: 'Великі картки фраз для перехожих',
    suggestionBody:
      'Ми можемо показати великий висококонтрастний текст англійською з українською транскрипцією, щоб показати перехожому.',
    actionLabel: 'Відкрити картки фраз',
  },
];

export function ProblemSelector({
  activeProblems,
  onToggleProblem,
  onApplyProblemAction,
}: {
  activeProblems: CrisisProblemId[];
  onToggleProblem: (problem: CrisisProblemId) => void;
  onApplyProblemAction: (problem: CrisisProblemId) => void;
}) {
  const selectedOptions = CRISIS_PROBLEMS.filter((p) => activeProblems.includes(p.id));

  return (
    <div className="card" role="region" aria-label="Вибір проблеми">
      <h2 className="card__title">Що сталося? Оберіть проблему</h2>
      <p className="card__sub">
        Оберіть одну або кілька ситуацій — нижче з’являться готові рішення без перемикання вкладок.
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
              onClick={() => onToggleProblem(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {selectedOptions.length > 0 && (
        <div className="skeleton-stack" aria-label="Що ми можемо запропонувати">
          <p className="card__meta-blue">Що ми можемо запропонувати:</p>
          {selectedOptions.map((opt) => (
            <div key={opt.id} className="card">
              <p className="card__title">{opt.suggestionTitle}</p>
              <p className="card__sub">{opt.suggestionBody}</p>
              <button
                type="button"
                className="btn btn--secondary btn--inline"
                onClick={() => onApplyProblemAction(opt.id)}
              >
                {opt.actionLabel}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
