import React, { useRef, useState, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, CheckCircle, AlertTriangle, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../../services/api';

export default function ImageDropzone({ selectedImage, setSelectedImage, label = "Cover Carrier Image" }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [capacity, setCapacity] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loadingSample, setLoadingSample] = useState(false);

  useEffect(() => {
    if (selectedImage) {
      const url = URL.createObjectURL(selectedImage);
      setPreviewUrl(url);
      fetchCapacity(selectedImage);

      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
      setCapacity(null);
    }
  }, [selectedImage]);

  const fetchCapacity = async (file) => {
    try {
      const data = await api.getCapacity(file);
      setCapacity(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    setSelectedImage(file);
  };

  // Generate synthetic sample image canvas with Gold & Midnight Blue themes
  const generateSampleImage = (type = 'gilded') => {
    setLoadingSample(true);
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    if (type === 'gilded') {
      const grad = ctx.createLinearGradient(0, 0, 400, 300);
      grad.addColorStop(0, '#040814');
      grad.addColorStop(0.5, '#0f1d3f');
      grad.addColorStop(1, '#2c1e04');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 300);

      // Draw gold cyber grid
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
      ctx.lineWidth = 1;
      for (let x = 0; x < 400; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 300);
        ctx.stroke();
      }
      for (let y = 0; y < 300; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(400, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('GILDED COVER 400x300', 45, 160);
    } else {
      // Midnight Cosmic gradient
      const grad = ctx.createRadialGradient(200, 150, 20, 200, 150, 250);
      grad.addColorStop(0, '#d4af37');
      grad.addColorStop(0.4, '#1e293b');
      grad.addColorStop(1, '#050b18');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 300);
    }

    canvas.toBlob((blob) => {
      const file = new File([blob], `sample_${type}_cover.png`, { type: 'image/png' });
      setSelectedImage(file);
      setLoadingSample(false);
    }, 'image/png');
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-amber-500/20 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-amber-950/70 border border-amber-500/40 text-amber-400">
            <ImageIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-200">{label}</h3>
            <p className="text-xs text-slate-400">Lossless 24-bit RGB Carrier (PNG/BMP recommended)</p>
          </div>
        </div>

        {/* Generate Sample button */}
        {!selectedImage && (
          <div className="flex items-center space-x-1.5">
            <span className="text-[11px] text-slate-400">Quick Samples:</span>
            <button
              type="button"
              onClick={() => generateSampleImage('gilded')}
              disabled={loadingSample}
              className="px-2.5 py-1 text-xs bg-[#0a142c] hover:bg-[#0f1d3f] text-amber-300 rounded-lg border border-amber-500/30 transition flex items-center space-x-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Gilded Grid</span>
            </button>
            <button
              type="button"
              onClick={() => generateSampleImage('cosmic')}
              disabled={loadingSample}
              className="px-2.5 py-1 text-xs bg-[#0a142c] hover:bg-[#0f1d3f] text-yellow-300 rounded-lg border border-yellow-500/30 transition flex items-center space-x-1 cursor-pointer"
            >
              <span>Midnight</span>
            </button>
          </div>
        )}
      </div>

      {/* Dropzone Container */}
      {!selectedImage ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
            dragActive
              ? 'border-amber-500 bg-amber-950/20'
              : 'border-amber-500/20 hover:border-amber-500/40 bg-[#050b18]/60 hover:bg-[#081024]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/bmp,image/jpeg"
            onChange={handleChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-3 rounded-full bg-[#0a142c] text-amber-400 border border-amber-500/30">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-300">
              Drag & drop cover image here, or <span className="text-amber-300 underline">browse files</span>
            </p>
            <p className="text-xs text-slate-500">
              Supports PNG, BMP, and JPEG (Lossless PNG preserves exact LSBs)
            </p>
          </div>
        </div>
      ) : (
        /* Image Preview with Metrics */
        <div className="p-3 rounded-xl bg-[#050b18]/90 border border-amber-500/20 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative group w-32 h-24 rounded-lg overflow-hidden border border-amber-500/30 bg-black flex-shrink-0">
            <img
              src={previewUrl}
              alt="Cover Preview"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 space-y-1.5 text-xs text-slate-300 w-full">
            <div className="flex items-center justify-between font-mono">
              <span className="font-semibold text-slate-200 truncate max-w-[180px]">
                {selectedImage.name}
              </span>
              <span className="text-slate-500 text-[11px]">
                {(selectedImage.size / 1024).toFixed(1)} KB
              </span>
            </div>

            {capacity ? (
              <div className="grid grid-cols-2 gap-2 bg-[#081024]/90 p-2 rounded-lg border border-amber-500/15 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Dimensions:</span>
                  <span className="text-amber-300">{capacity.width} × {capacity.height} px</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">LSB Max Capacity:</span>
                  <span className="text-amber-200 font-bold">{capacity.usable_capacity_bytes.toLocaleString()} bytes</span>
                </div>
              </div>
            ) : (
              <div className="text-slate-500">Calculating image capacity...</div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg border border-transparent hover:border-rose-800/50 transition self-end sm:self-center cursor-pointer"
            title="Remove Image"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
