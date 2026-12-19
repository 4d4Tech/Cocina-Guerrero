import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';

export default function HeroChef() {
  const scrollToMenu = (event) => {
    event.preventDefault();
    document.getElementById('el-menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="hero" aria-label="Cocina Guerrero Introduction">
      <div className="hero__media" aria-hidden="true">
        <img
          src="/images/hero-chef.jpg"
          alt="Chef Guerrero cooking carne asada and quesadillas on a sizzling stainless-steel flattop grill"
          className="hero__img"
          fetchPriority="high"
          width="1600"
          height="900"
        />
        <div className="hero__scrim" />
      </div>

      <div className="container">
        <div className="hero__content">
          <span className="hero__pill">Authentic Mexican Cuisine • Made From Scratch</span>

          <h1 className="hero__title">Cocina Guerrero</h1>

          <p className="hero__subtitle">
            Delicious, homemade Mexican meals made from scratch.
            <span className="hero__tagline">“We cook when you don’t want to!”</span>
          </p>

          <div className="hero__actions">
            <a href="#el-menu" onClick={scrollToMenu} className="btn btn--primary">
              Order Online
            </a>
            <Link to="/catering" className="btn btn--outline">
              <Calendar size={16} aria-hidden="true" />
              Book Chef Guerrero
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
