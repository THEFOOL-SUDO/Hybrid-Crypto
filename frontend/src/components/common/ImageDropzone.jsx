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

  // Generate synthetic sample image canvas
  const generateSampleImage = (type = 'neon') => {
    setLoadingSample(true);
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    if (type === 'neon') {
      const grad = ctx.createLinearGradient(0, 0, 400, 300);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.5, '#0e7490');
      grad.addColorStop(1, '#065f46');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 400, 300);

      // Draw cyber grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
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

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('CRYPTO COVER 400x300', 40, 160);
    } else {
      // Cosmic gradient
      const grad = ctx.createRadialGradient(200, 150, 20, 200, 150, 250);
      grad.addColorStop(0, '#7c3aed');
      grad.addColorStop(0.6, '#1e1b4b');
      grad.addColorStop(1, '#020617');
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
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-emerald-950/70 border border-emerald-800 text-emerald-400">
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
              onClick={() => generateSampleImage('neon')}
              disabled={loadingSample}
              className="px-2.5 py-1 text-xs bg-slate-800/90 hover:bg-slate-700 text-emerald-400 rounded-lg border border-slate-700 transition flex items-center space-x-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Cyber Grid</span>
            </button>
            <button
              type="button"
              onClick={() => generateSampleImage('cosmic')}
              disabled={loadingSample}
              className="px-2.5 py-1 text-xs bg-slate-800/90 hover:bg-slate-700 text-purple-400 rounded-lg border border-slate-700 transition flex items-center space-x-1"
            >
              <span>Cosmic</span>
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
              ? 'border-emerald-500 bg-emerald-950/20'
              : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 hover:bg-slate-900/40'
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
            <div className="p-3 rounded-full bg-slate-900/80 text-emerald-400 border border-slate-800">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-300">
              Drag & drop cover image here, or <span className="text-emerald-400 underline">browse files</span>
            </p>
            <p className="text-xs text-slate-500">
              Supports PNG, BMP, and JPEG (Lossless PNG preserves exact LSBs)
            </p>
          </div>
        </div>
      ) : (
        /* Image Preview with Metrics */
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative group w-32 h-24 rounded-lg overflow-hidden border border-slate-700 bg-black flex-shrink-0">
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
              <div className="grid grid-cols-2 gap-2 bg-slate-900/90 p-2 rounded-lg border border-slate-800 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">Dimensions:</span>
                  <span className="text-cyan-300">{capacity.width} × {capacity.height} px</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">LSB Max Capacity:</span>
                  <span className="text-emerald-300 font-bold">{capacity.usable_capacity_bytes.toLocaleString()} bytes</span>
                </div>
              </div>
            ) : (
              <div className="text-slate-500">Calculating image capacity...</div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg border border-transparent hover:border-rose-800/50 transition self-end sm:self-center"
            title="Remove Image"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
