// Graphiques simples sans librairie externe (CSS + SVG)

// Graphique en barres : data = [{ label, value }]
export const BarChart = ({ data }) => {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="bar-chart">
      {data.map((d, i) => (
        <div className="bar-col" key={d.label}>
          <span className="bar-value">{d.value}</span>
          <div
            className="bar"
            style={{ height: `${(d.value / max) * 100}%`, animationDelay: `${i * 90}ms` }}
            title={`${d.label} : ${d.value}`}
          />
          <span className="bar-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
};

// Graphique en anneau : data = [{ label, value, color }]
export const DonutChart = ({ data, size = 170 }) => {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const rayon = 60;
  const circonference = 2 * Math.PI * rayon;
  let decalage = 0;

  return (
    <div className="donut-wrap">
      <svg className="donut" width={size} height={size} viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={rayon} fill="none" stroke="#f1f5f9" strokeWidth="20" />
        {data.map((d) => {
          const longueur = (d.value / total) * circonference;
          const segment = (
            <circle
              key={d.label}
              cx="80"
              cy="80"
              r={rayon}
              fill="none"
              stroke={d.color}
              strokeWidth="20"
              strokeDasharray={`${longueur} ${circonference - longueur}`}
              strokeDashoffset={-decalage}
              transform="rotate(-90 80 80)"
            />
          );
          decalage += longueur;
          return segment;
        })}
        <text x="80" y="76" textAnchor="middle" fontSize="26" fontWeight="700" fill="#0f172a">
          {total}
        </text>
        <text x="80" y="98" textAnchor="middle" fontSize="11" fill="#64748b">
          rendez-vous
        </text>
      </svg>
      <div className="legend">
        {data.map((d) => (
          <div className="legend-item" key={d.label}>
            <i style={{ background: d.color }} />
            {d.label}
            <b>{d.value}</b>
          </div>
        ))}
      </div>
    </div>
  );
};
