"use client";

import Image from "next/image";
import { useState } from "react";

type PeopleAvatarProps = {
  name: string;
  src?: string;
  size?: number;
  sizes?: string;
  unoptimized?: boolean;
};

export default function PeopleAvatar({
  name,
  src,
  size = 80,
  sizes = "80px",
  unoptimized = false,
}: PeopleAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="people-card-avatar">
      {src && !imageFailed ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          sizes={sizes}
          unoptimized={unoptimized}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <svg
          className="people-card-avatar-placeholder"
          viewBox="0 0 96 96"
          role="img"
          aria-label={name + " portrait placeholder"}
        >
          <circle cx="48" cy="33" r="16" />
          <path d="M15 84c3.5-17.5 15.5-27 33-27s29.5 9.5 33 27H15Z" />
        </svg>
      )}
    </div>
  );
}
