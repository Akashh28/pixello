import { useState } from 'react';

// Shows a neutral gradient if a remote image fails, so layouts never collapse.
export default function SafeImage({ src, alt = '', className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div role="img" aria-label={alt} className={`bg-gradient-to-br from-accent/30 via-card to-line ${className}`} />;
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} {...rest} />;
}
