import { Inbox } from 'lucide-react';

const EmptyState = ({ icon: Icon = Inbox, title, text, children }) => (
  <div className="empty">
    <div className="ico">
      <Icon size={30} />
    </div>
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {children && <div className="mt-2">{children}</div>}
  </div>
);

export default EmptyState;
