import Image from "next/image";

interface AvatarProps {
  src: string;
  alt: string;
}

export function Avatar({ src, alt }: AvatarProps) {
  return (
    <div className="relative w-32 h-32 mx-auto">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover rounded-full border-4 border-white shadow-md"
        sizes="(max-width: 128px) 100vw, 128px"
        priority
      />
    </div>
  );
}
