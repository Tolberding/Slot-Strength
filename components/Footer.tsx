import React from 'react';

const Footer: React.FC = () => (
  <footer className="band" style={{ paddingBlock: 0 }}>
    <div className="wrap foot">
      <b>Slot Strength · Overland Park, KS</b>
      <span>Prices before Kansas sales tax. Founding rates, set before opening. © {new Date().getFullYear()} Slot Strength</span>
    </div>
  </footer>
);

export default Footer;
