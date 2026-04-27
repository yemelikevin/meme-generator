import React, { useEffect, useState } from "react";

function Gallery() {
  const [images, setImages] = useState([]);

  const loadGallery = () => {
    try {
      const data = JSON.parse(localStorage.getItem("gallery") || "[]");
      setImages(data);
    } catch {
      setImages([]);
    }
  };

  useEffect(() => {
    loadGallery();

    const handleUpdate = () => loadGallery();
    window.addEventListener("galleryUpdated", handleUpdate);

    return () => {
      window.removeEventListener("galleryUpdated", handleUpdate);
    };
  }, []);

  const deleteImage = (index) => {
    const updated = images.filter((_, i) => i !== index);
    localStorage.setItem("gallery", JSON.stringify(updated));
    setImages(updated);
  };

  const clearGallery = () => {
    if (!window.confirm("Supprimer toute la galerie ?")) return;
    localStorage.removeItem("gallery");
    setImages([]);
  };

  return (
    <div className="gallery">

      <div className="gallery-header">
        <div>
          <h2> Galerie</h2>
          <p>Vos créations enregistrées</p>
        </div>

        {images.length > 0 && (
          <button onClick={clearGallery} className="clear-btn">
            🧹 Tout supprimer
          </button>
        )}
      </div>

      {images.length === 0 ? (
        <div className="empty-gallery">
          <div className="empty-icon"></div>
          <p>Aucun mème enregistré</p>
          <span>Crée ton premier mème !</span>
        </div>
      ) : (
        <div className="gallery-grid">
          {images.map((img, i) => (
            <div key={i} className="gallery-item">

              <img src={img} alt={`meme-${i}`} />

  
              <div className="overlay">
                <button onClick={() => deleteImage(i)}>🗑️</button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}

export default Gallery;




