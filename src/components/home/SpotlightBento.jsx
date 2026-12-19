import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';

export default function SpotlightBento() {
  const { menuItems, openDishModal } = useMenu();
  const featuredDish =
    menuItems.find((item) => item.id === 'quesadilla') || menuItems[1] || menuItems[0];

  return (
    <section className="spotlight-band" aria-label="Chef Highlights">
      <div className="container">
        <div className="spotlight-bento">
          {/* Column 1: A Taste of Our Heritage */}
          <div className="spotlight-col">
            <img
              src="/images/chef-plating.jpg"
              alt="Chef Guerrero carefully plating a signature Mexican dish"
              className="spotlight-thumb"
              width="82"
              height="82"
            />
            <div className="spotlight-body">
              <h2 className="spotlight-title">A Taste of Our Heritage</h2>
              <p className="spotlight-text" style={{ fontStyle: 'italic' }}>
                “Sharing a little bit of my culture with you through every dish.”
              </p>
            </div>
          </div>

          {/* Column 2: Featured Tonight */}
          <div className="spotlight-col">
            <img
              src={featuredDish?.imageUrl || '/images/menu/quesadilla-plate.jpg'}
              alt="Artisanal Quesadilla Plate with chipotle crema, guacamole, rice, and beans"
              className="spotlight-thumb spotlight-thumb--round"
              width="82"
              height="82"
            />
            <div className="spotlight-body">
              <span className="eyebrow" style={{ fontSize: '0.66rem' }}>
                Featured Tonight
              </span>
              <h2 className="spotlight-title">Artisanal Quesadilla Plate</h2>
              <p className="spotlight-text">With chipotle crema, guac, rice &amp; beans.</p>
              <div style={{ marginTop: '6px' }}>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={featuredDish?.isAvailable === false}
                  onClick={() => featuredDish && openDishModal(featuredDish)}
                >
                  Order Special • ${Number(featuredDish?.price || 15).toFixed(0)}
                </button>
              </div>
            </div>
          </div>

          {/* Column 3: Private Catering & Events */}
          <div className="spotlight-col">
            <div className="spotlight-body">
              <span className="eyebrow" style={{ fontSize: '0.7rem' }}>
                Private Catering &amp; Events
              </span>
              <p className="spotlight-text" style={{ color: 'var(--text-primary)', marginTop: '2px' }}>
                Tailored catering from 10 to 100+ guests. Instant Booking Inquiry.
              </p>
              <div className="spotlight-catering-footer">
                <span className="rating-stars" aria-label="5.0 out of 5 stars">
                  <span>5.0</span>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={13}
                      fill="#d8b44c"
                      color="#d8b44c"
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <Link to="/catering" className="btn btn--primary btn--sm">
                  Get Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
