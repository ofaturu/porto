import { useState } from 'react';
import './CentralPortrait.css';
import placeholderSvg from '../../assets/images/profile-placeholder.svg';

interface CentralPortraitProps {
  name: string;
  role: string;
  image?: string;
}

export default function CentralPortrait({ name, role, image }: CentralPortraitProps) {
  const [imageError, setImageError] = useState(false);

  const portraitSrc = image || '/src/assets/images/profile.png';

  return (
    <div className="central-portrait">
      <div className="central-portrait__frame">
        <div className="central-portrait__inner">
          <img
            src={imageError ? placeholderSvg : portraitSrc}
            alt={`${name} — ${role}`}
            className="central-portrait__image"
            onError={() => setImageError(true)}
          />
          <div className="central-portrait__overlay" />
        </div>

        {/* Minimal Editorial Badges on Portrait Frame */}
        <div className="central-portrait__badge label-caps">
          <span>PORTRAIT // ARCHIVE</span>
        </div>
      </div>
    </div>
  );
}
