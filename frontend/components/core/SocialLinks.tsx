import Link from "next/link";
import { ReactNode } from "react";

interface SocialLinkProps {
  href: string;
  icon: ReactNode;
  label: string;
}

export function SocialLinks({ links }: { links: SocialLinkProps[] }) {
  return (
    <div className="flex justify-center space-x-6 mt-8 text-2xl text-brand-burgundy">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-label={link.label}
          className="hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-brand-burgundy rounded-full p-1"
          target="_blank"
          rel="noopener noreferrer"
        >
          {link.icon}
        </Link>
      ))}
    </div>
  );
}
