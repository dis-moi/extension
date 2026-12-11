import React from 'react';
import { getImageProps } from 'next/image';

export interface Picture {
  src: string;
  width: number;
  height: number;
}

export interface ArtDirectedImageProps {
  alt: string;
  narrow: Picture;
  wide: Picture;
  wideFrom: string;
  narrowSizes: string;
  wideSizes: string;
  eager?: boolean;
}

/**
 * Two different pictures for one place: `next/image` only resizes a single
 * one, so the choice between them is left to a `<picture>`.
 *
 * @see https://nextjs.org/docs/app/api-reference/components/image#art-direction
 */
const ArtDirectedImage = ({
  alt,
  narrow,
  wide,
  wideFrom,
  narrowSizes,
  wideSizes,
  eager = false,
}: ArtDirectedImageProps) => {
  const loading = eager ? 'eager' : 'lazy';
  const { props: forWideScreens } = getImageProps({
    ...wide,
    alt,
    sizes: wideSizes,
    loading,
  });
  const { props: forNarrowScreens } = getImageProps({
    ...narrow,
    alt,
    sizes: narrowSizes,
    loading,
    fetchPriority: eager ? 'high' : undefined,
  });

  return (
    <picture>
      <source
        media={`(min-width: ${wideFrom})`}
        srcSet={forWideScreens.srcSet}
        sizes={forWideScreens.sizes}
        width={wide.width}
        height={wide.height}
      />
      <img {...forNarrowScreens} alt={alt} />
    </picture>
  );
};

export default ArtDirectedImage;
