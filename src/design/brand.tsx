import Image from "next/image";

export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      className={className}
      src="/brand/mark-dark-3d.svg"
      alt=""
      width={288}
      height={290}
      unoptimized
      aria-hidden="true"
    />
  );
}
