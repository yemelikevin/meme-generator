import React, { useState, useEffect, useRef } from "react";

function MemeEditor({ image, canvasRef, addMemeToGallery }) {
  const [text, setText] = useState("Ton texte");
  const [position, setPosition] = useState({ x: 200, y: 150 });

  const [fontSize, setFontSize] = useState(40);
  const [fontFamily, setFontFamily] = useState("Impact");
  const [color, setColor] = useState("#a3a1a1");
  const [strokeColor, setStrokeColor] = useState("#000000");

  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);

  const imgRef = useRef(new Image());

  useEffect(() => {
    if (!image) return;
    imgRef.current.src = image;
    imgRef.current.onload = draw;
  }, [image]);

  const draw = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img.src) return;

    const ctx = canvas.getContext("2d");

    canvas.width = img.width;
    canvas.height = img.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = color;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 4;

    ctx.fillText(text, position.x, position.y);
    ctx.strokeText(text, position.x, position.y);

    const textWidth = ctx.measureText(text).width;

    const handleX = position.x + textWidth / 2;
    const handleY = position.y + fontSize / 2;

    ctx.fillStyle = "red";
    ctx.fillRect(handleX - 6, handleY - 6, 12, 12);
  };

  useEffect(() => {
    draw();
  }, [text, position, fontSize, fontFamily, color, strokeColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    };

    const getTextBox = () => {
      ctx.font = `${fontSize}px ${fontFamily}`;

      const textWidth = ctx.measureText(text).width;

      const minW = 100;
      const minH = 50;

      const width = Math.max(textWidth, minW);
      const height = Math.max(fontSize, minH);

      return {
        left: position.x - width / 2,
        right: position.x + width / 2,
        top: position.y - height / 2,
        bottom: position.y + height / 2,
      };
    };

    const isOnText = (x, y) => {
      const box = getTextBox();
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    };

    const isOnHandle = (x, y) => {
      const box = getTextBox();
      const handleX = box.right;
      const handleY = box.bottom;

      return (
        x >= handleX - 12 &&
        x <= handleX + 12 &&
        y >= handleY - 12 &&
        y <= handleY + 12
      );
    };

    const down = (e) => {
      const { x, y } = getPos(e);

      if (isOnHandle(x, y)) {
        setResizing(true);
        return;
      }

      if (isOnText(x, y)) {
        setDragging(true);
      }
    };

    const move = (e) => {
      const { x, y } = getPos(e);

      if (!dragging && !resizing) {
        if (isOnHandle(x, y)) {
          canvas.style.cursor = "nwse-resize";
        } else if (isOnText(x, y)) {
          canvas.style.cursor = "grab";
        } else {
          canvas.style.cursor = "default";
        }
      }

      if (dragging) {
        setPosition({ x, y });
      }

      if (resizing) {
        const dx = x - position.x;
        const newSize = Math.max(10, dx * 2);
        setFontSize(newSize);
      }
    };

    const up = () => {
      setDragging(false);
      setResizing(false);
      canvas.style.cursor = "default";
    };

    canvas.addEventListener("mousedown", down);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);

    return () => {
      canvas.removeEventListener("mousedown", down);
      canvas.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
    };
  }, [dragging, resizing, text, position, fontSize, fontFamily]);

  const checkImage = () => {
    if (!image) {
      alert("⚠️ Ajoute une image !");
      return false;
    }
    return true;
  };

  const download = () => {
    if (!checkImage()) return;
    const link = document.createElement("a");
    link.download = "meme.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const save = () => {
    if (!checkImage()) return;
    const data = canvasRef.current.toDataURL("image/jpeg", 0.8);
    addMemeToGallery(data);
  };

  const share = async () => {
    if (!checkImage()) return;

    const canvas = canvasRef.current;

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const file = new File([blob], "meme.png", {
        type: "image/png",
      });

      if (navigator.share) {
        await navigator.share({
          title: "Mon mème 😂",
          files: [file],
        });
      } else {
        alert("Partage non supporté");
      }
    });
  };

  return (
    <div className="controls">

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ton texte"
      />

      <div className="options">

        <label>Taille</label>
        <input
          type="number"
          value={fontSize}
          min={10}
          max={200}
          onChange={(e) => setFontSize(Number(e.target.value))}
        />

        <label>Police</label>
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
        >
          <option>Impact</option>
          <option>Arial</option>
          <option>Poppins</option>
        </select>

        <label>Couleur</label>
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />

        <label>Contour</label>
        <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} />

      </div>

      <div className="buttons">
        <button onClick={download}>Télécharger</button>
        <button onClick={save}>Enregistrer</button>
        <button onClick={share}>Partager</button>
      </div>

    </div>
  );
}

export default MemeEditor;