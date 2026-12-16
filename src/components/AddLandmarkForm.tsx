import { useEffect, useState } from 'react';
import { ZHYTOMYR_CENTER } from '../data/demoData';
import { Place } from '../types';

const PLACE_CATEGORIES: Array<Place['category']> = ['Транспорт', 'Безпека', 'Їжа'];

export function AddLandmarkForm({
  initialCoords,
  onSave,
  onCancel,
}: {
  initialCoords?: { lat: number; lng: number } | null;
  onSave: (place: Omit<Place, 'id' | 'distanceLabel' | 'distanceMeters' | 'walkMinutes'>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [landmark, setLandmark] = useState('');
  const [category, setCategory] = useState<Place['category']>('Безпека');
  const [isSafePoint, setIsSafePoint] = useState(true);
  const [lat, setLat] = useState(String(initialCoords?.lat ?? ZHYTOMYR_CENTER.lat));
  const [lng, setLng] = useState(String(initialCoords?.lng ?? ZHYTOMYR_CENTER.lng));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialCoords) {
      setLat(String(initialCoords.lat));
      setLng(String(initialCoords.lng));
    }
  }, [initialCoords]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Введіть назву орієнтиру.');
      return;
    }

    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
      setError('Координати мають бути числами (напр. 50.2565, 28.6665).');
      return;
    }

    onSave({
      name: trimmedName,
      landmark: landmark.trim()
        ? `Орієнтир: ${landmark.trim()}`
        : 'Орієнтир: додано користувачем (Житомир)',
      category,
      isSafePoint,
      isCustom: true,
      estimatedCostUah: 0,
      lat: parsedLat,
      lng: parsedLng,
    });
  };

  return (
    <form className="card" onSubmit={handleSubmit} aria-label="Форма додавання орієнтиру">
      <h2 className="card__title">Новий орієнтир (Житомир)</h2>
      <p className="card__sub">
        Введіть назву та підказку або натисніть на карту, щоб підставити координати.
      </p>

      {error && <p className="alert-card__title" style={{ color: 'var(--color-error-text)' }}>{error}</p>}

      <input
        type="text"
        className="input-field"
        placeholder="Назва (напр. Зупинка біля Гімназії №3)"
        aria-label="Назва орієнтиру"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
      />

      <input
        type="text"
        className="input-field"
        placeholder="Підказка / адреса (напр. вул. Київська, 45)"
        aria-label="Підказка або адреса орієнтиру"
        value={landmark}
        onChange={(e) => setLandmark(e.target.value)}
      />

      <div className="chips-row" role="group" aria-label="Категорія орієнтиру">
        {PLACE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${category === cat ? 'filter-chip--active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="actions-row">
        <input
          type="text"
          className="input-field"
          style={{ flex: 1, minWidth: 120 }}
          aria-label="Широта"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
        />
        <input
          type="text"
          className="input-field"
          style={{ flex: 1, minWidth: 120 }}
          aria-label="Довгота"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
        />
      </div>

      <label className="card__sub" style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
        <input
          type="checkbox"
          checked={isSafePoint}
          onChange={(e) => setIsSafePoint(e.target.checked)}
        />
        Позначити як безпечний орієнтир (для режиму «Я загубився»)
      </label>

      <div className="actions-row">
        <button type="submit" className="btn btn--primary" style={{ flex: 1 }}>
          Зберегти орієнтир
        </button>
        <button type="button" className="btn btn--secondary" style={{ flex: 1 }} onClick={onCancel}>
          Скасувати
        </button>
      </div>
    </form>
  );
}
