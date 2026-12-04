export default function ItemThumb({ src }: { src?: string }) {
  return src ? (
    <img src={src} alt="" className="fig-thumb" loading="lazy" />
  ) : (
    <span className="fig-thumb fig-thumb-empty" aria-hidden="true" />
  );
}
