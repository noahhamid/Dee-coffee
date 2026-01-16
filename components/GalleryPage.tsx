import React, { useState, useEffect } from "react";
import { useTranslation } from "../contexts/LanguageContext";
import { Reveal } from "./Reveal";
import { db } from "../lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

type GalleryImage = { id: string; src: string; alt: string };

function Lightbox({
  image,
  onClose,
}: {
  image: GalleryImage;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <img
          src={image.src}
          alt={image.alt}
          className="max-w-full max-h-[90vh] rounded-lg"
        />
        <p className="text-center text-white mt-4 text-lg font-display">
          {image.alt}
        </p>
      </div>
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white text-4xl hover:text-gold-accent"
      >
        &times;
      </button>
    </div>
  );
}

export function GalleryPage() {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const q = query(
          collection(db, "gallery_images"),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const imageData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as GalleryImage[];
        setImages(imageData);
      } catch (err) {
        console.error("Error fetching gallery:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, []);

  return (
    <section className="pt-32 pb-20 md:pt-40 md:pb-32 bg-[#FDFBF7] dark:bg-[#121212] min-h-screen">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <Reveal>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
              {t("galleryPage.headline")}
            </h1>
          </Reveal>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-gold-accent border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gold-accent font-medium animate-pulse">
              {t("Loading...") || "Curating Collection..."}
            </p>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 md:gap-6">
            {images.map((image) => (
              <Reveal
                key={image.id}
                className="relative overflow-hidden rounded-lg shadow-lg cursor-pointer group break-inside-avoid mb-4 md:mb-6"
              >
                <div onClick={() => setSelectedImage(image)}>
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full transition-transform duration-500 group-hover:scale-110 will-change-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                    <p className="text-white text-sm font-medium">
                      {image.alt}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
      {selectedImage && (
        <Lightbox
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </section>
  );
}
