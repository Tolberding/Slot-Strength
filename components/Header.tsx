import React from 'react';

interface HeaderProps {
  onJoinClick: () => void;
  onInvestorClick: () => void;
}

/** A weight plate seen face-on: the brand mark. */
export const PlateMark: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="13" fill="var(--blue)" />
    <circle cx="14" cy="14" r="4" fill="var(--bg)" />
  </svg>
);

const Header: React.FC<HeaderProps> = ({ onJoinClick, onInvestorClick }) => (
  <header className="band" style={{ paddingBlock: 0 }}>
    <div className="wrap nav">
      <a className="mark" href="#top" aria-label="Slot Strength home">
        <PlateMark />
        Slot Strength
      </a>
      <nav className="navlinks" aria-label="Main">
        <a className="hide-sm" href="#rates">Rates</a>
        <a
          href="#investor"
          onClick={(e) => {
            e.preventDefault();
            onInvestorClick();
          }}
        >
          Investors
        </a>
        <button className="btn sm" type="button" onClick={onJoinClick}>Early access</button>
      </nav>
    </div>
  </header>
);

export default Header;
