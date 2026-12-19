// En-tête de page : icône + titre + description + actions (children)
const PageHeader = ({ icon: Icon, title, subtitle, children }) => (
  <div className="page-header fade-in-up">
    <div>
      <h1>
        {Icon && (
          <span className="ico">
            <Icon size={22} />
          </span>
        )}
        {title}
      </h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {children && <div className="toolbar">{children}</div>}
  </div>
);

export default PageHeader;
