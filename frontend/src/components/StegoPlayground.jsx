import React, { useState } from 'react';
import { Layers, Play, Eye, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import ImageDropzone from './common/ImageDropzone';
import BitstreamViewer from './common/BitstreamViewer';
import { api } from '../services/api';

export default function StegoPlayground() {
  const [image, setImage] = useState(null);
  const [mode, setMode] = useState('embed');
  const [payloadBits, setPayloadBits] = useState('1100101011110000101010101111111100001111');
  const [result, setResult] = useState(null);
  const [bitplaneB64, setBitplaneB64] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInspectBitplane = async () => {
    if (!image) return;
    try {
      const data = await api.getBitplane(image);
      setBitplaneB64(data.bitplane_b64);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExecute = async (e) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!image) {
      setError('Please upload or generate a cover image.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'embed') {
        if (!/^[01]+$/.test(payloadBits)) {
          throw new Error('Payload must be a valid binary bitstream containing only 0s and 1s.');
        }
        const res = await api.embedLSB(payloadBits, image);
        setResult(res);
      } else {
        const res = await api.extractLSB(image);
        setResult(res);
      }
    } catch (err) {
      setError(err.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white">LSB Steganography Laboratory</h2>
          <p className="text-xs text-slate-400">
            Spatial domain Least Significant Bit hiding with 64-bit magic header framing and bit-plane analysis
          </p>
        </div>

        <div className="flex items-center bg-slate-900 rounded-xl p-1 border border-slate-800 self-start">
          <button
            onClick={() => { setMode('embed'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'embed' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            LSB Embedding
          </button>
          <button
            onClick={() => { setMode('extract'); setResult(null); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'extract' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            LSB Extraction
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs flex items-center space-x-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleExecute} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <ImageDropzone
            selectedImage={image}
            setSelectedImage={(img) => { setImage(img); setBitplaneB64(null); }}
            label={mode === 'embed' ? 'Original Cover Image' : 'Stego Image to Extract'}
          />

          {image && (
            <button
              type="button"
              onClick={handleInspectBitplane}
              className="w-full py-2 bg-slate-800/80 hover:bg-slate-700 text-cyan-300 font-medium text-xs rounded-xl border border-slate-700 transition flex items-center justify-center space-x-2"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect LSB Bit-Plane</span>
            </button>
          )}
        </div>

        <div className="space-y-4">
          {mode === 'embed' ? (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <label className="block text-xs font-semibold text-slate-300">
                Binary Payload Bits to Embed
              </label>
              <textarea
                rows={4}
                value={payloadBits}
                onChange={(e) => setPayloadBits(e.target.value.replace(/[^01]/g, ''))}
                placeholder="Enter binary bitstream (e.g. 10101100...)"
                className="w-full p-3.5 bg-slate-950/80 text-cyan-300 rounded-xl border border-slate-700 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 break-all resize-none"
              />
              <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
                <span>Length: {payloadBits.length} bits</span>
                <span>Framing: +64 header bits</span>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 text-xs text-slate-400">
              <h4 className="font-semibold text-slate-200">Extraction Protocol</h4>
              <p>
                The extractor reads RGB pixel LSBs in row-major order:
              </p>
              <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-300">
                <li>Bits 0-31: Magic Header (Must match <code className="text-emerald-400">0x48594252</code>)</li>
                <li>Bits 32-63: Payload Length (L bits)</li>
                <li>Bits 64 to 64+L: Ciphertext Bitstream</li>
              </ul>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{mode === 'embed' ? 'Embed LSB Bitstream' : 'Extract Hidden Payload'}</span>
          </button>
        </div>
      </form>

      {/* Bitplane Preview Modal/Box */}
      {bitplaneB64 && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm text-slate-200">LSB Bit-Plane Amplification (LSB × 255)</h4>
            <span className="text-xs text-slate-500 font-mono">Visual Noise Map</span>
          </div>
          <div className="h-64 rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
            <img src={bitplaneB64} alt="Bitplane" className="max-h-full max-w-full object-contain" />
          </div>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{mode === 'embed' ? 'LSB Embedding Success' : 'LSB Extraction Success'}</span>
            </span>
          </div>

          {mode === 'embed' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="h-60 rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <img src={result.stego_image_b64} alt="Stego PNG" className="max-h-full max-w-full object-contain" />
              </div>
              <div className="space-y-3">
                <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-1.5">
                  <div>Magic Header: <span className="text-cyan-300">{result.stats.magic_hex}</span></div>
                  <div>Payload Bits: <span className="text-emerald-300">{result.stats.payload_bits}</span></div>
                  <div>Total Embedded: <span className="text-slate-200">{result.stats.total_embedded_bits} bits</span></div>
                  <div>Utilization: <span className="text-emerald-300 font-bold">{result.stats.utilization_percent}%</span></div>
                </div>
                <a
                  href={result.stego_image_b64}
                  download="stego_standalone.png"
                  className="inline-flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Stego PNG</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <BitstreamViewer
                title="Extracted Payload Bitstream"
                data={result.payload_bits}
                type="bits"
              />
              <div className="grid grid-cols-2 gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800 font-mono text-xs text-slate-300">
                <div>Magic Header: <span className="text-emerald-300 font-bold">{result.magic_hex}</span></div>
                <div>Payload Bit Count: <span className="text-cyan-300 font-bold">{result.payload_bit_count} bits</span></div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
