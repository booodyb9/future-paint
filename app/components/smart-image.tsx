import Image from 'next/image';

// Local images go through Next/Vercel optimization (resized + recompressed
// per viewport); external CMS URLs keep the plain <img> so unknown hosts
// never break rendering.
export default function SmartImage(props: {
  src: string; alt: string; width: number; height: number;
  className?: string; sizes?: string; priority?: boolean; loading?: 'lazy' | 'eager';
}) {
  const {src, alt, width, height, className, sizes, priority, loading} = props;
  if (!src.startsWith('/')) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={width} height={height} className={className} loading={priority ? 'eager' : loading || 'lazy'} fetchPriority={priority ? 'high' : undefined} />;
  }
  return (
    <Image src={src} alt={alt} width={width} height={height} className={className}
      sizes={sizes || '(max-width: 760px) 100vw, 1200px'} priority={priority} fetchPriority={priority ? 'high' : undefined}
      loading={priority ? undefined : loading || 'lazy'} quality={72} />
  );
}
