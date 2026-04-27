import React from "react";

function UploadImage({ setImage }) {
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("⚠️ Veuillez sélectionner une image valide");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setImage(imageUrl);

    e.target.value = "";
  };

  return (
    <div className="upload-box">
      <label className="upload-label">
        Choisir une image
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
        />
      </label>
    </div>
  );
}

export default UploadImage;