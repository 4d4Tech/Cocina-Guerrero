import { useMemo, useState } from 'react';
import { Search, Flame, Sparkles } from 'lucide-react';
import { useMenu } from '../context/MenuContext';
import DishCard from '../components/menu/DishCard';
import { GLOBAL_PROTEINS, GLOBAL_WING_FLAVORS } from '../data/menuSeedData';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Menu Items' },
  { id: 'plates', label: 'Plates & Walking Tacos' },
  { id: 'quesadillas', label: 'Quesadillas' },
  { id: 'wings-skewers', label: 'Wings & Skewers' },
  { id: 'sides', label: 'Sides & Snacks' },
];

export default function MenuPage() {
  const { menuItems, isLiveFirestore } = useMenu();
  const [category, setCategory] = useState('all');
  const [queryText, setQueryText] = useState('');

  const filteredItems = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory = category === 'all' || item.filterGroup === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tagSummary || '').toLowerCase().includes(q)
      );
    });
  }, [menuItems, category, queryText]);

  const entrees = filteredItems.filter((item) => item.category !== 'side');
  const sides = filteredItems.filter((item) => item.category === 'side');

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow">Food-on-the-Go • Made Completely From Scratch</span>
          <h1 className="page-hero__title">El Menú — Cocina Guerrero</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '640px' }}>
            Select any dish to customize proteins, wing flavors, scratch salsas, and add-ons.
            {isLiveFirestore && (
              <span
                className="status-badge status-badge--available"
                style={{ marginInlineStart: '10px' }}
              >
                Live Kitchen Stock
              </span>
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Accessible Search Landmark + Category Pills */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              marginBottom: '34px',
            }}
          >
            <search>
              <form
                onSubmit={(e) => e.preventDefault()}
                style={{ maxWidth: '480px', marginInline: 'auto', position: 'relative' }}
              >
                <label htmlFor="menu-search" className="visually-hidden">
                  Search dishes, proteins, or wing flavors
                </label>
                <Search
                  size={18}
                  color="#a0a5ad"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  id="menu-search"
                  name="q"
                  type="search"
                  className="form-input"
                  style={{ paddingInlineStart: '44px' }}
                  placeholder="Search tacos, quesadilla, hot honey, skewers..."
                  autoCorrect="off"
                  spellCheck="false"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                />
              </form>
            </search>

            <div className="filter-pills" style={{ marginBottom: 0 }} role="tablist" aria-label="Menu categories">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={category === tab.id}
                  className={`filter-pill ${category === tab.id ? 'filter-pill--active' : ''}`}
                  onClick={() => setCategory(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Signature Entrees */}
          {entrees.length > 0 && (
            <div style={{ marginBottom: '44px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '18px',
                }}
              >
                <Flame size={18} color="#d4af37" aria-hidden="true" />
                <h2 style={{ fontSize: '1.5rem', color: 'var(--accent-gold-button)' }}>
                  Signature Plates &amp; Entrees
                </h2>
              </div>
              <div className="slate-grid">
                {entrees.map((dish) => (
                  <DishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </div>
          )}

          {/* Sides */}
          {sides.length > 0 && (
            <div style={{ marginBottom: '44px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '18px',
                }}
              >
                <Sparkles size={18} color="#d4af37" aria-hidden="true" />
                <h2 style={{ fontSize: '1.5rem', color: 'var(--accent-gold-button)' }}>
                  Homemade Sides &amp; Shareables
                </h2>
              </div>
              <div className="slate-grid">
                {sides.map((dish) => (
                  <DishCard key={dish.id} dish={dish} />
                ))}
              </div>
            </div>
          )}

          {filteredItems.length === 0 && (
            <div className="panel-card" style={{ textAlign: 'center', paddingBlock: '44px' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>No Matching Dishes Found</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '18px' }}>
                Try clearing your search or selecting &quot;All Menu Items&quot;.
              </p>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => {
                  setQueryText('');
                  setCategory('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* House Modifiers Reference Card */}
          <div className="panel-card" style={{ marginTop: '12px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '20px',
              }}
            >
              <div>
                <p className="eyebrow">Choice of Proteins</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  {GLOBAL_PROTEINS.map((p) => (
                    <span key={p} className="chip-tag chip-tag--gold">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow">Signature Wing Flavors</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  {GLOBAL_WING_FLAVORS.map((f) => (
                    <span key={f} className="chip-tag">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
