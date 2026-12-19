const Loader = ({ full = false, text = 'Chargement...' }) => (
  <div className={`loader ${full ? 'loader-full' : ''}`}>
    <div className="loader-ring" />
    <span>{text}</span>
  </div>
);

export default Loader;
