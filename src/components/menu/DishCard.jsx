import { Sparkles } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';

export default function DishCard({ dish }) {
  const { openDishModal } = useMenu();
  const isAvailable = dish.isAvailable !== false;

  const formattedPrice = Number(dish.price).toFixed(2).replace(/\.00$/, '');

  const handleOpen = () => {
    if (!isAvailable) return;
    openDishModal(dish);
  };

  return (
    <article
      className={`slate-card reveal-on-scroll ${!isAvailable ? 'slate-card--sold-out' : ''}`}
    >
      <div
        className="slate-card__media"
        onClick={handleOpen}
        role="button"
        tabIndex={isAvailable ? 0 : -1}
        aria-label={`Inspect ${dish.name} details and customize`}
        onKeyDown={(e) => {
          if (isAvailable && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleOpen();
          }
        }}
      >
        <img
          src={dish.imageUrl}
          alt={`${dish.name} plated on dark artisan slate`}
          className="slate-card__img"
          loading="lazy"
          width="420"
          height="420"
        />

        {dish.sealText && (
          <span className="slate-card__seal" aria-hidden="true" title="Chef's Signature Seal">
            {dish.sealText}
          </span>
        )}

        {!isAvailable && (
          <div className="slate-card__sold-overlay" aria-label="Sold out">
            Sold Out Today
          </div>
        )}
      </div>

      <div className="slate-card__body">
        <div>
          <div className="slate-card__header">
            <h3 className="slate-card__title">
              {dish.name} — ${formattedPrice}
            </h3>
          </div>
          <p className="slate-card__desc" style={{ marginTop: '6px' }}>
            {dish.description}
          </p>
        </div>

        <div className="slate-card__tags">
          {dish.tagSummary && <span className="chip-tag">{dish.tagSummary}</span>}
        </div>

        <div className="slate-card__footer">
          {dish.badge ? (
            <span className="chip-tag chip-tag--gold">
              <Sparkles size={12} style={{ marginInlineEnd: '4px' }} aria-hidden="true" />
              {dish.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={!isAvailable}
            onClick={handleOpen}
          >
            {isAvailable ? 'Add to Order' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
