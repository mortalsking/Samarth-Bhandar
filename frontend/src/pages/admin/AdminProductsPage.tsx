import React, { useState } from 'react';
import { Camera, Plus, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatRupees, rupeesToPaise } from '../../utils/money';
import { isSupabaseConfigured } from '../../lib/supabase';
import { uploadProductImage } from '../../services/dbService';

export const AdminProductsPage: React.FC = () => {
  const { products, categories, saveLocalProduct, toggleProductActive } = useStore();
  const [sourceTab, setSourceTab] = useState<'ALL' | 'LOCAL' | 'ERP_EXCEL'>('ALL');
  const [showAddForm, setShowAddForm] = useState(false);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('homemade-local');
  const [unit, setUnit] = useState('250 GM');
  const [mrpRupees, setMrpRupees] = useState('');
  const [sellingRupees, setSellingRupees] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [description, setDescription] = useState('');
  const [isHandmadeConfirmed, setIsHandmadeConfirmed] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleProducts = products.filter((p) =>
    sourceTab === 'ALL' ? true : p.source === sourceTab,
  );

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setFormError(null);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreviewUrl(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
  };

  const handleCreateLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const mrpVal = Number(mrpRupees);
    const spVal = Number(sellingRupees || mrpRupees);
    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (Number.isNaN(mrpVal) || mrpVal <= 0 || Number.isNaN(spVal) || spVal <= 0) {
      setFormError('MRP and Selling Price must be positive numbers.');
      return;
    }
    if (spVal > mrpVal) {
      setFormError('Selling price cannot exceed MRP.');
      return;
    }

    setIsUploading(true);
    let finalImageUrl: string | null = photoPreviewUrl;
    try {
      if (photoFile && isSupabaseConfigured) {
        finalImageUrl = await uploadProductImage(
          photoFile,
          `local-${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        );
      }

      const parsedStock = stockQty.trim() === '' ? null : Number(stockQty);
      saveLocalProduct({
        name: name.trim(),
        categoryId,
        unit: unit.trim() || 'pack',
        mrp: rupeesToPaise(mrpVal),
        sellingPrice: rupeesToPaise(spVal),
        stockQuantity: parsedStock,
        availability:
          parsedStock === null ? 'UNKNOWN' : parsedStock <= 0 ? 'OUT_OF_STOCK' : parsedStock <= 5 ? 'LIMITED' : 'IN_STOCK',
        description: description.trim(),
        isHandmadeConfirmed,
        isFeaturedLocal: true,
        imageUrl: finalImageUrl,
        isImagePlaceholder: !finalImageUrl,
      });

      setName('');
      setMrpRupees('');
      setSellingRupees('');
      setStockQty('');
      setDescription('');
      setIsHandmadeConfirmed(false);
      clearPhoto();
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to upload product photo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>
            Catalogue &amp; Local Products
          </h1>
          <p style={{ margin: 0, color: 'var(--cocoa-muted)' }}>
            Manage homemade/local items independently and audit which items still need real photos.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setShowAddForm((prev) => !prev)}
        >
          <Plus size={16} aria-hidden="true" />
          {showAddForm ? 'Close Form' : 'Add Local / Homemade Product'}
        </button>
      </div>

      {showAddForm && (
        <form className="paper-panel" style={{ padding: '1.25rem' }} onSubmit={handleCreateLocal}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
            New Local Product (Never Overwritten by ERP Imports)
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.85rem',
            }}
          >
            <div className="field-group">
              <label className="field-label" htmlFor="lp-name">Product Name *</label>
              <input
                id="lp-name"
                className="field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="lp-cat">Category</label>
              <select
                id="lp-cat"
                className="field-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="lp-unit">Unit / Pack</label>
              <input
                id="lp-unit"
                className="field-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="lp-mrp">MRP (₹) *</label>
              <input
                id="lp-mrp"
                type="number"
                step="0.01"
                className="field-input"
                value={mrpRupees}
                onChange={(e) => setMrpRupees(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="lp-sp">Selling Price (₹) *</label>
              <input
                id="lp-sp"
                type="number"
                step="0.01"
                className="field-input"
                value={sellingRupees}
                onChange={(e) => setSellingRupees(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="lp-stock">Stock Qty (Blank = Unknown)</label>
              <input
                id="lp-stock"
                type="number"
                className="field-input"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="lp-desc">Short Description</label>
            <input
              id="lp-desc"
              className="field-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="lp-photo">
              Product Photo {isSupabaseConfigured ? '(Uploads to Supabase Storage)' : '(Preview)'}
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.85rem' }}>
              <input
                id="lp-photo"
                type="file"
                accept="image/*"
                className="field-input"
                style={{ flex: '1 1 240px', paddingTop: '0.45rem' }}
                onChange={handlePhotoChange}
              />
              {photoPreviewUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <img
                    src={photoPreviewUrl}
                    alt="Product preview"
                    style={{
                      width: 56,
                      height: 56,
                      objectFit: 'contain',
                      borderRadius: 'var(--radius-default)',
                      border: '1px solid var(--outline-variant)',
                      background: '#FFFFFF',
                      padding: 4,
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={clearPhoto}
                    aria-label="Remove selected photo"
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={isHandmadeConfirmed}
              onChange={(e) => setIsHandmadeConfirmed(e.target.checked)}
            />
            Owner confirms this item is genuinely homemade / handmade / locally made
          </label>

          {formError && <div className="field-error" style={{ marginBottom: '0.75rem' }}>{formError}</div>}

          <button type="submit" className="btn btn-primary btn-sm" disabled={isUploading}>
            {isUploading ? 'Uploading Photo & Saving...' : 'Save Local Product'}
          </button>
        </form>
      )}

      <div className="category-pill-row" style={{ marginBottom: 0 }}>
        <button
          type="button"
          className="category-pill"
          aria-pressed={sourceTab === 'ALL'}
          onClick={() => setSourceTab('ALL')}
        >
          All ({products.length})
        </button>
        <button
          type="button"
          className="category-pill"
          aria-pressed={sourceTab === 'LOCAL'}
          onClick={() => setSourceTab('LOCAL')}
        >
          Local / Homemade ({products.filter((p) => p.source === 'LOCAL').length})
        </button>
        <button
          type="button"
          className="category-pill"
          aria-pressed={sourceTab === 'ERP_EXCEL'}
          onClick={() => setSourceTab('ERP_EXCEL')}
        >
          ERP Imported ({products.filter((p) => p.source === 'ERP_EXCEL').length})
        </button>
      </div>

      <div className="paper-panel" style={{ padding: '1rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1.5px solid var(--cocoa-line-strong)' }}>
              <th style={{ padding: '0.5rem' }}>Product</th>
              <th style={{ padding: '0.5rem' }}>Source</th>
              <th style={{ padding: '0.5rem' }}>MRP / Selling</th>
              <th style={{ padding: '0.5rem' }}>Stock</th>
              <th style={{ padding: '0.5rem' }}>Photo Status</th>
              <th style={{ padding: '0.5rem' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleProducts.map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px dashed var(--cocoa-line)' }}>
                <td style={{ padding: '0.55rem 0.5rem' }}>
                  <strong>{p.name}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--cocoa-muted)' }}>
                    {p.unit} {p.sku ? `· ${p.sku}` : ''}
                  </div>
                </td>
                <td style={{ padding: '0.55rem 0.5rem' }}>
                  <span className={`badge ${p.source === 'LOCAL' ? 'badge-leaf' : 'badge-wheat'}`}>
                    {p.source}
                  </span>
                  {p.absentInLatestImport && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--cinnamon)', marginTop: '0.2rem' }}>
                      Not present in latest import
                    </div>
                  )}
                </td>
                <td style={{ padding: '0.55rem 0.5rem' }} className="tabular-nums">
                  {formatRupees(p.mrp)} / <strong>{formatRupees(p.sellingPrice)}</strong>
                </td>
                <td style={{ padding: '0.55rem 0.5rem' }} className="tabular-nums">
                  {p.stockQuantity ?? 'Unknown'} ({p.availability})
                </td>
                <td style={{ padding: '0.55rem 0.5rem' }}>
                  {p.imageUrl ? (
                    <span className="badge badge-leaf">Real Photo Set</span>
                  ) : (
                    <span className="badge badge-pumpkin">
                      <Camera size={12} /> Placeholder Photo
                    </span>
                  )}
                </td>
                <td style={{ padding: '0.55rem 0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleProductActive(p.id)}
                  >
                    {p.active ? 'Active (Deactivate)' : 'Inactive (Reactivate)'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
