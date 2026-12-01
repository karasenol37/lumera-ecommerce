"use client";

import { useState } from "react";
import { getProductImageUrl } from "@/lib/utils/productImage";

type Image = {
  id: number;
  url: string;
};

type Props = {
  mainImage: string;
  name: string;
  images: Image[];
};

export default function ProductGallery({ mainImage, name, images }: Props) {
  const allImages = [
    {
      id: 0,
      url: mainImage,
    },
    ...images,
  ].map((img, idx) => ({
    ...img,
    url: getProductImageUrl(img.url, name, idx + 1),
  }));

  const [activeImage, setActiveImage] = useState(
    allImages[0]?.url || getProductImageUrl(mainImage, name, 1)
  );

  return (
    <div>
      <div className="h-[500px] w-full rounded-xl bg-[#1a1714] border border-white/10 p-4 flex items-center justify-center overflow-hidden">
        <img
          src={activeImage || "/images/no-image.jpg"}
          alt={name}
          title={name}
          className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg"
        />
      </div>

      <div className="mt-5 grid grid-cols-4 gap-4">
        {allImages.map((img) => (
          <button
            key={img.id}
            onClick={() => setActiveImage(img.url)}
            className="h-24 w-full overflow-hidden rounded-lg bg-[#1a1714] border border-white/10 p-1 flex items-center justify-center"
          >
            <img
              src={img.url}
              alt={name}
              title={name}
              className="max-h-full max-w-full w-auto h-auto object-contain hover:opacity-80 transition"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
