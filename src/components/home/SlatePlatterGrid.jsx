import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMenu } from '../../context/MenuContext';
import DishCard from '../menu/DishCard';

const FILTER_TABS = [
  { id: 'all', label: 'All Dishes' },
  { id: 'plates', label: 'Plates' },
  { id: 'quesadillas', label: 'Quesadillas' },
  { id: 'wings-skewers', label: 'Wings & Skewers' },
  { id: 'sides', label: 'Sides & Snacks' },
];

export default function SlatePlatterGrid() {
  const { menuItems, openDishModal } = useMenu();
  const [activeFilter, setActiveFilter] = useState('all');

  const signatureDishes = useMemo(() => {
    if (activeFilter === 'all') {
      // Main 2x2 showcase matching Main_Layout_Design_Example (4 signature entrees)
      return menuItems.filter((item) => item.isSignature).slice(0, 4);
    }
    return menuItems.filter((item) => item.filterGroup === activeFilter);
  }, [menuItems, activeFilter]);

  const walkingTacos = useMemo(
    () => menuItems.find((item) => item.id === 'walking-tacos'),
    [menuItems]
  );

  const sidesItems = useMemo(
    () => menuItems.filter((item) => item.category === 'side'),
    [menuItems]
  );

  return (
    <section className="section" id="el-menu" aria-labelledby="el-menu-heading">
      <div className="container">
        <div className="section-header">
          <div className="section-title-row">
            <span className="section-hairline" aria-hidden="true" />
            <h2 id="el-menu-heading" className="section-title">
              El Menú • Our Crafted Dishes
            </h2>
            <span className="section-hairline" aria-hidden="true" />
          </div>
          <p className="section-subtitle">
            Chef Guerrero&apos;s signature creations presented on artisanal dark slate
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="filter-pills" role="tablist" aria-label="Filter signature dishes">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === tab.id}
              className={`filter-pill ${activeFilter === tab.id ? 'filter-pill--active' : ''}`}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 2x2 Slate Platter Cards */}
        <div className="slate-grid">
          {signatureDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>

        {/* Bottom 3-Column Utility Row (Matching Main_Layout_Design_Example) */}
        <div className="utility-row">
          {/* Card 1: Walking Tacos */}
          <div className="utility-card">
            <div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.05rem',
                  color: 'var(--accent-gold-button)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                Walking Tacos — ${Number(walkingTacos?.price || 12).toFixed(0)}
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Chips, house-made queso, elote, salsa, cilantro, cebolla.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={walkingTacos?.isAvailable === false}
              onClick={() => walkingTacos && openDishModal(walkingTacos)}
            >
              Order
            </button>
          </div>

          {/* Card 2: Sides & Proteins */}
          <div className="utility-card" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '8px' }}>
            <h3
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.05rem',
                color: 'var(--accent-gold-button)',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
              }}
            >
              Sides &amp; Proteins
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              Rice $3 • Beans $3 • Chips &amp; Queso $9
              <br />
              <span style={{ color: 'var(--text-primary)' }}>
                Proteins: Pollo • Asada • Al Pastor
              </span>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '2px' }}>
              {sidesItems.map((side) => (
                <button
                  key={side.id}
                  type="button"
                  className="chip-tag chip-tag--gold"
                  disabled={side.isAvailable === false}
                  onClick={() => openDishModal(side)}
                  style={{ cursor: 'pointer' }}
                >
                  + {side.name} (${Number(side.price).toFixed(0)})
                </button>
              ))}
            </div>
          </div>

          {/* Card 3: Catering Packages */}
          <div className="utility-card">
            <div>
              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.05rem',
                  color: 'var(--accent-gold-button)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.03em',
                }}
              >
                Catering Packages
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Family Dinners, Taco Bars, Custom Events &amp; Sunday Brunches
              </p>
            </div>
            <Link to="/catering" className="btn btn--primary btn--sm">
              Inquire Packages
            </Link>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <Link to="/menu" className="btn btn--outline">
            Explore Full Interactive Menu &amp; Search
          </Link>
        </div>
      </div>
    </section>
  );
}
