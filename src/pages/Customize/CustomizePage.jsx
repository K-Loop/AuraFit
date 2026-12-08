import { useRef, useState } from 'react';
import { FiUpload, FiTrash2, FiRefreshCw, FiShoppingBag, FiAlertCircle } from 'react-icons/fi';
import SEO from '../../components/common/SEO.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { api } from '../../services/api.js';

const COLORS = [
  {
    name: 'Obsidian Black',
    hex: '#121212',
    mockup: '/assets/customization/blank-black-tee.webp',
    blend: 'normal',
  },
  {
    name: 'Studio White',
    hex: '#F5F5F4',
    mockup: '/assets/customization/blank-white-tee.webp',
    blend: 'multiply',
  },
  {
    name: 'Warm Cream',
    hex: '#E9D8BD',
    mockup: '/assets/customization/blank-cream-tee.webp',
    blend: 'multiply',
  },
];

const GARMENT_TYPES = ['Oversized Streetwear Tee', 'Regular Fit Tee', 'Boxy Drop-Shoulder Tee'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function CustomizePage() {
  const { addItem } = useCart();
  const fileInputRef = useRef(null);

  const [color, setColor] = useState(COLORS[0]);
  const [garmentType, setGarmentType] = useState(GARMENT_TYPES[0]);
  const [size, setSize] = useState('L');
  const [placement, setPlacement] = useState('front');
  const [artworkPreview, setArtworkPreview] = useState('');
  const [artworkUrl, setArtworkUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [posX, setPosX] = useState(50);
  const [posY, setPosY] = useState(46);
  const [scale, setScale] = useState(1);
  const [instructions, setInstructions] = useState('');

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Invalid file format. Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError('File is too large. Maximum allowed size is 5MB.');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setArtworkPreview(localUrl);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('artwork', file);
      const res = await api.post('/custom/upload', formData);
      setArtworkUrl(res.url);
    } catch (err) {
      setUploadError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveArtwork = () => {
    setArtworkPreview('');
    setArtworkUrl('');
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddToCart = () => {
    if (!artworkPreview && !instructions.trim()) {
      setUploadError('Please upload a design image or provide customization instructions.');
      return;
    }
    addItem({
      productId: null,
      name: `Custom ${garmentType}`,
      price: 949,
      size,
      quantity: 1,
      image: artworkUrl || color.mockup,
      isCustom: true,
      customization: {
        garmentType,
        colorName: color.name,
        colorHex: color.hex,
        placement,
        artworkUrl: artworkUrl || null,
        positionX: posX,
        positionY: posY,
        scale,
        instructions: instructions.trim(),
      },
    });
  };

  return (
    <div className="py-12 sm:py-16">
      <SEO
        title="Customize Your T-Shirt | AURA FIT"
        description="Upload your artwork, preview placement on an AURA FIT T-shirt, and order your custom graphic tee."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[rgba(233,216,189,0.14)] pb-6 mb-10">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C5A16D]">CUSTOM STUDIO</span>
          <h1 className="font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#E9D8BD] mt-1">
            MAKE IT YOURS
          </h1>
          <p className="text-sm text-[#A7A19A] mt-2 max-w-2xl">
            Select from our blank oversized cotton tees, upload your graphic, fine-tune placement, and add your personalized piece to your bag.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Realistic Photographed T-Shirt Mockup Stage */}
          <div className="lg:col-span-7 bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#A7A19A]">
              <span>{placement === 'front' ? 'Front Placement Preview' : 'Back Placement Preview'}</span>
              <span className="text-[#C5A16D]">{color.name} • {size}</span>
            </div>

            <div className="relative aspect-[5/6] max-w-lg mx-auto bg-[#0B0B0B] border border-[rgba(233,216,189,0.12)] overflow-hidden select-none">
              <img
                src={color.mockup}
                alt={`${color.name} Blank Oversized Tee`}
                className="w-full h-full object-cover"
              />

              {/* Printable Chest Safe Zone Overlay */}
              <div className="absolute inset-x-[30%] top-[28%] bottom-[24%] border border-dashed border-[#C5A16D]/55 flex items-center justify-center overflow-hidden">
                {artworkPreview ? (
                  <img
                    src={artworkPreview}
                    alt="Uploaded custom artwork preview"
                    style={{
                      left: `${posX}%`,
                      top: `${posY}%`,
                      transform: `translate(-50%, -50%) scale(${scale})`,
                      mixBlendMode: color.blend,
                    }}
                    className="absolute max-w-[86%] max-h-[86%] object-contain pointer-events-none"
                  />
                ) : (
                  <span className="px-3 py-1.5 bg-[#0B0B0B]/70 text-[10px] uppercase tracking-[0.22em] text-[#E9D8BD] text-center">
                    Print Area ({placement})
                  </span>
                )}
              </div>
            </div>

            {/* Cotton Fabric Surface Reference Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-3.5 bg-[#0B0B0B] border border-[rgba(233,216,189,0.12)]">
              <img
                src="/assets/customization/fabric-detail.webp"
                alt="Printable cotton T-shirt fabric weave close-up"
                className="sm:col-span-3 h-16 w-full object-cover border border-[rgba(233,216,189,0.15)]"
              />
              <div className="sm:col-span-9 flex items-start gap-2.5 text-xs text-[#A7A19A]">
                <FiAlertCircle className="w-4 h-4 text-[#C5A16D] shrink-0 mt-0.5" />
                <span>
                  Printable heavy cotton weave reference. Note: This interactive mockup is a visual placement preview only and is not an exact production proof.
                </span>
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="lg:col-span-5 bg-[#151515] border border-[rgba(233,216,189,0.16)] p-6 sm:p-8 space-y-6">
            {/* Color */}
            <div>
              <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-3">
                1. T-Shirt Color — <span className="text-[#C5A16D]">{color.name}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {COLORS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c)}
                    title={c.name}
                    className={`w-11 h-11 border-2 transition-transform ${
                      color.name === c.name ? 'border-[#C5A16D] scale-110' : 'border-white/25'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Garment Type */}
            <div>
              <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2.5">
                2. Garment Type
              </label>
              <select
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.22)] px-4 py-3 text-sm text-[#F5F0E8] focus:outline-none focus:border-[#C5A16D]"
              >
                {GARMENT_TYPES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Size & Placement */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2.5">
                  3. Size
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`px-3 py-2 text-xs border ${
                        size === s
                          ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                          : 'border-[rgba(233,216,189,0.2)] text-[#F5F0E8]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2.5">
                  4. Placement
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['front', 'back'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlacement(p)}
                      className={`py-2 text-xs uppercase tracking-wider border ${
                        placement === p
                          ? 'bg-[#E9D8BD] text-[#0B0B0B] border-[#E9D8BD] font-semibold'
                          : 'border-[rgba(233,216,189,0.2)] text-[#F5F0E8]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Artwork Upload */}
            <div>
              <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2.5">
                5. Upload Design Artwork (PNG, JPG, WebP • Max 5MB)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex-1 py-3 px-4 bg-[#1C1B19] border border-[rgba(233,216,189,0.28)] text-xs uppercase tracking-[0.18em] text-[#E9D8BD] hover:border-[#C5A16D] inline-flex items-center justify-center gap-2"
                >
                  {artworkPreview ? <FiRefreshCw className="w-4 h-4" /> : <FiUpload className="w-4 h-4" />}
                  {uploading ? 'Uploading...' : artworkPreview ? 'Replace Artwork' : 'Upload Artwork'}
                </button>
                {artworkPreview && (
                  <button
                    type="button"
                    onClick={handleRemoveArtwork}
                    className="px-4 py-3 border border-red-500/40 text-red-400 hover:bg-red-500/10 text-xs uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <FiTrash2 className="w-4 h-4" /> Remove
                  </button>
                )}
              </div>
              {uploadError && <p className="text-xs text-red-400 mt-2">{uploadError}</p>}
            </div>

            {/* Position & Scale Controls */}
            {artworkPreview && (
              <div className="p-4 bg-[#0B0B0B] border border-[rgba(233,216,189,0.14)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#E9D8BD]">Adjust Artwork</span>
                  <button
                    type="button"
                    onClick={() => {
                      setPosX(50);
                      setPosY(46);
                      setScale(1);
                    }}
                    className="text-[11px] text-[#C5A16D] hover:underline"
                  >
                    Reset
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#A7A19A]">
                    <span>Horizontal Position</span>
                    <span>{posX}%</span>
                  </div>
                  <input type="range" min={15} max={85} value={posX} onChange={(e) => setPosX(Number(e.target.value))} className="w-full accent-[#C5A16D]" />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#A7A19A]">
                    <span>Vertical Position</span>
                    <span>{posY}%</span>
                  </div>
                  <input type="range" min={15} max={85} value={posY} onChange={(e) => setPosY(Number(e.target.value))} className="w-full accent-[#C5A16D]" />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#A7A19A]">
                    <span>Resize Scale</span>
                    <span>{Math.round(scale * 100)}%</span>
                  </div>
                  <input type="range" min={0.4} max={1.6} step={0.05} value={scale} onChange={(e) => setScale(Number(e.target.value))} className="w-full accent-[#C5A16D]" />
                </div>
              </div>
            )}

            {/* Instructions */}
            <div>
              <label className="block text-xs uppercase tracking-[0.2em] text-[#E9D8BD] mb-2">
                6. Customization Instructions
              </label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Mention print size preferences, color notes, or special placement requests..."
                className="w-full bg-[#0B0B0B] border border-[rgba(233,216,189,0.22)] px-4 py-3 text-sm text-[#F5F0E8] placeholder-[#A7A19A] focus:outline-none focus:border-[#C5A16D]"
              />
            </div>

            {/* Price & Add to Cart */}
            <div className="pt-2 border-t border-[rgba(233,216,189,0.14)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-[#A7A19A]">Custom Tee Base Price (Sample)</span>
                <span className="text-2xl font-semibold text-[#E9D8BD]">₹949</span>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={uploading}
                className="w-full py-4 bg-[#E9D8BD] text-[#0B0B0B] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#C5A16D] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FiShoppingBag className="w-4 h-4" /> Add Custom Tee to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
