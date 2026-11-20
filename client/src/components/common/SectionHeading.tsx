import './SectionHeading.css';

interface SectionHeadingProps {
  index?: string;
  category?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export default function SectionHeading({
  index,
  category,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  return (
    <div className={`section-header section-header--${align} ${className}`}>
      {(index || category) && (
        <div className="section-header__meta label-caps">
          {index && <span className="section-header__index">{index}</span>}
          {index && category && <span className="section-header__sep">/</span>}
          {category && <span className="section-header__category">{category}</span>}
        </div>
      )}
      <h2 className="section-header__title font-serif">{title}</h2>
      {description && <p className="section-header__desc">{description}</p>}
    </div>
  );
}
