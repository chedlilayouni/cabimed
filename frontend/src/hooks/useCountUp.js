import { useEffect, useState } from 'react';

// Anime un nombre de 0 jusqu'à "end" (effet compteur sur les statistiques)
const useCountUp = (end, duration = 1000) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ralentit à la fin
      setValue(Math.round(end * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame); // nettoyage si le composant disparaît
  }, [end, duration]);

  return value;
};

export default useCountUp;
