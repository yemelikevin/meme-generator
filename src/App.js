import React, { useState, useRef } from "react";
import UploadImage from "./components/UploadImage";
import MemeEditor from "./components/MemeEditor";
import Gallery from "./components/Gallery";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const canvasRef = useRef(null);

  const addMemeToGallery = (meme) => {
    const current = JSON.parse(localStorage.getItem("gallery") || "[]");
    const updated = [...current, meme];

    localStorage.setItem("gallery", JSON.stringify(updated));
    window.dispatchEvent(new Event("galleryUpdated"));
  };

  return (
    <div className="app">

      <header className="header">
        <h1> Meme Generator</h1>
        <p>Crée des mèmes comme un pro</p>
      </header>

      <div className="container">

        <div className="card">
          <h2>Création</h2>

          <UploadImage setImage={setImage} />

          <MemeEditor
            image={image}
            canvasRef={canvasRef}
            addMemeToGallery={addMemeToGallery}
          />
        </div>

        <div className="card">
          <h2>Aperçu</h2>

          <div className="preview-box">
            <canvas ref={canvasRef} className="canvas" />
            {!image && <div className="empty">Aucune image</div>}
          </div>

        </div>

      </div>

      <Gallery />

    </div>
  );
}

export default App;