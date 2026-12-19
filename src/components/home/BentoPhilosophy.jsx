import { Link } from 'react-router-dom';
import { Flame, Leaf, Sparkles, Star, Instagram } from 'lucide-react';
import { GALLERY_ITEMS, TESTIMONIALS } from '../../data/menuSeedData';

export default function BentoPhilosophy() {
  return (
    <>
      {/* Asymmetric 8/4 Bento Story Section */}
      <section className="section" id="our-story" aria-labelledby="story-heading">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">The Craft &amp; Philosophy</span>
            <div className="section-title-row">
              <span className="section-hairline" aria-hidden="true" />
              <h2 id="story-heading" className="section-title">
                Rooted in Heritage, Fired From Scratch
              </h2>
              <span className="section-hairline" aria-hidden="true" />
            </div>
          </div>

          <div className="bento-story-row reveal-on-scroll">
            {/* 8-Column Main Chef Card */}
            <div className="bento-main">
              <div className="bento-main__media">
                <img
                  src="/images/gallery/real-chef-flattop.jpg"
                  alt="Chef Guerrero working the flattop grill preparing fresh ingredients"
                  loading="lazy"
                />
              </div>
              <div className="bento-main__content">
                <span className="eyebrow">Meet Chef Guerrero</span>
                <h3 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)', lineHeight: 1.2 }}>
                  Sharing Culture &amp; Life Through Every Plate
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
                  Cocina Guerrero was born from a simple conviction: homemade food should feel
                  unforgettable. From hand-pressed blue-corn tortillas and slow-simmered sauces to
                  bespoke multi-course private brunches and pop-up street classics, every ingredient
                  is prepped from scratch with bold heritage flavors.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px' }}>
                  <Link to="/catering" className="btn btn--primary btn--sm">
                    Book Private Chef
                  </Link>
                  <a
                    href="https://www.instagram.com/cocinaguerrero81777/"
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--outline btn--sm"
                  >
                    <Instagram size={15} aria-hidden="true" />
                    Follow @cocinaguerrero81777
                  </a>
                </div>
              </div>
            </div>

            {/* 4-Column Vertical Culinary Detail Card */}
            <div className="bento-side">
              <div className="bento-side__media">
                <img
                  src="/images/gallery/real-bluecorn-tacos.jpg"
                  alt="Blue-corn street tacos and bacon-wrapped jalapeños from Cocina Guerrero"
                  loading="lazy"
                />
              </div>
              <div className="bento-side__body">
                <span className="eyebrow">Signature Craft</span>
                <h3 style={{ fontSize: '1.35rem' }}>Artisanal Ingredients</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Hand-trimmed meats seared to order, scratch-whisked chipotle crema, house-melted
                  queso, and fresh seasonal produce.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                  <span className="chip-tag chip-tag--gold">
                    <Flame size={12} style={{ marginInlineEnd: '4px' }} aria-hidden="true" />
                    Scratch-Made
                  </span>
                  <span className="chip-tag chip-tag--gold">
                    <Leaf size={12} style={{ marginInlineEnd: '4px' }} aria-hidden="true" />
                    Fresh Daily
                  </span>
                  <span className="chip-tag chip-tag--gold">
                    <Sparkles size={12} style={{ marginInlineEnd: '4px' }} aria-hidden="true" />
                    Bespoke Events
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Real Kitchen & Catering Gallery Showcase */}
          <div style={{ marginTop: '34px' }}>
            <div className="gallery-grid reveal-on-scroll">
              {GALLERY_ITEMS.map((item) => (
                <figure key={item.id} className="gallery-tile">
                  <img src={item.imageUrl} alt={item.title} loading="lazy" />
                  <figcaption className="gallery-tile__caption">
                    <span className="eyebrow" style={{ fontSize: '0.62rem' }}>
                      {item.category}
                    </span>
                    <strong style={{ fontSize: '0.92rem', color: 'var(--text-ivory)' }}>
                      {item.title}
                    </strong>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        className="section"
        id="testimonials"
        aria-labelledby="testimonials-heading"
        style={{ background: 'rgba(11, 13, 15, 0.55)', borderTop: '1px solid var(--border-subtle)' }}
      >
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">5.0 Guest Acclaim</span>
            <div className="section-title-row">
              <span className="section-hairline" aria-hidden="true" />
              <h2 id="testimonials-heading" className="section-title">
                Words From Our Table
              </h2>
              <span className="section-hairline" aria-hidden="true" />
            </div>
            <p className="section-subtitle">
              Loved by food-on-the-go regulars, private dinner hosts, and corporate event planners.
            </p>
          </div>

          <div className="testimonials-row reveal-on-scroll">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.id} className="testimonial-card">
                <div>
                  <div className="rating-stars" style={{ marginBottom: '12px' }} aria-label="5 stars">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={14}
                        fill="#d8b44c"
                        color="#d8b44c"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.94rem', lineHeight: 1.65 }}>
                    “{t.quote}”
                  </p>
                </div>
                <footer>
                  <strong style={{ display: 'block', color: 'var(--accent-champagne)', fontSize: '0.9rem' }}>
                    {t.name}
                  </strong>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.event}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
