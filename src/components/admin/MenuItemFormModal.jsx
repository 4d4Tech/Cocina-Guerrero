import { useEffect, useId, useRef, useState } from 'react';
import { X, Upload, Plus, Trash2, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import {
  GLOBAL_CHIPS,
  GLOBAL_PROTEINS,
  GLOBAL_SALSAS,
  GLOBAL_WING_FLAVORS,
} from '../../data/menuSeedData';
import { uploadMenuImage } from '../../firebase/firestoreService';

const MODIFIER_PRESETS = [
  { key: 'protein', label: 'Choice of Protein', options: GLOBAL_PROTEINS },
  { key: 'salsa', label: 'Choice of Salsa', options: GLOBAL_SALSAS },
  { key: 'flavor', label: 'Wing Flavor', options: GLOBAL_WING_FLAVORS },
  { key: 'chips', label: 'Choice of Chips', options: GLOBAL_CHIPS },
];

const EMPTY_FORM = {
  name: '',
  price: '',
  category: 'entree',
  subCategory: 'plates',
  badge: '',
  description: '',
  imageUrl: '/images/menu/taco-plate.jpg',
  isSignature: false,
  isAvailable: true,
  sortOrder: 10,
  requiredKeys: [],
  addOns: [],
};

export default function MenuItemFormModal({
  isOpen,
  editingItem,
  nextSortOrder = 10,
  onClose,
  onSave,
  onDelete,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [newAddOnName, setNewAddOnName] = useState('');
  const [newAddOnPrice, setNewAddOnPrice] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setError('');
      setConfirmDelete(false);
      setNewAddOnName('');
      setNewAddOnPrice('');

      if (editingItem) {
        setForm({
          name: editingItem.name || '',
          price: editingItem.price != null ? String(editingItem.price) : '',
          category: editingItem.category || 'entree',
          subCategory: editingItem.subCategory || editingItem.filterGroup || 'plates',
          badge: editingItem.badge || '',
          description: editingItem.description || '',
          imageUrl: editingItem.imageUrl || '/images/menu/taco-plate.jpg',
          isSignature: Boolean(editingItem.isSignature),
          isAvailable: editingItem.isAvailable !== false,
          sortOrder: editingItem.sortOrder ?? nextSortOrder,
          requiredKeys: (editingItem.modifiers?.required || []).map((g) => g.key),
          addOns: (editingItem.modifiers?.addOns || []).map((a) => ({
            name: a.name,
            price: Number(a.price || 0),
          })),
        });
      } else {
        setForm({ ...EMPTY_FORM, sortOrder: nextSortOrder });
      }

      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, editingItem, nextSortOrder]);

  const handlePointerDown = (event) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    ) {
      onClose();
    }
  };

  const handleImageFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setUploadingImage(true);
    try {
      const downloadUrl = await uploadMenuImage(file, form.name || 'dish');
      setForm((prev) => ({ ...prev, imageUrl: downloadUrl }));
    } catch (err) {
      setError(err.message || 'Image upload failed. Make sure Firebase Storage is enabled.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleRequiredModifier = (key) => {
    setForm((prev) => {
      const exists = prev.requiredKeys.includes(key);
      return {
        ...prev,
        requiredKeys: exists
          ? prev.requiredKeys.filter((k) => k !== key)
          : [...prev.requiredKeys, key],
      };
    });
  };

  const handleAddCustomAddOn = () => {
    const trimmed = newAddOnName.trim();
    const numericPrice = Number(newAddOnPrice);
    if (!trimmed) return;
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid non-negative price for the add-on.');
      return;
    }
    setError('');
    setForm((prev) => ({
      ...prev,
      addOns: [...prev.addOns, { name: trimmed, price: Number(numericPrice.toFixed(2)) }],
    }));
    setNewAddOnName('');
    setNewAddOnPrice('');
  };

  const removeAddOn = (idx) => {
    setForm((prev) => ({
      ...prev,
      addOns: prev.addOns.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const parsedPrice = Number(form.price);
    if (!form.name.trim()) {
      setError('Dish name is required.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > 10000) {
      setError('Please enter a valid price between $0 and $10,000.');
      return;
    }
    if (!form.description.trim()) {
      setError('Please provide a dish description.');
      return;
    }
    if (!form.imageUrl.trim()) {
      setError('Please upload an image or provide an image URL.');
      return;
    }

    const requiredGroups = MODIFIER_PRESETS.filter((p) => form.requiredKeys.includes(p.key)).map(
      (p) => ({
        key: p.key,
        label: p.label,
        options: p.options,
      })
    );

    const payload = {
      name: form.name.trim(),
      price: Number(parsedPrice.toFixed(2)),
      category: form.category,
      subCategory: form.subCategory,
      badge: form.badge.trim() || null,
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      isSignature: form.isSignature,
      isAvailable: form.isAvailable,
      sortOrder: Number(form.sortOrder) || nextSortOrder,
      modifiers: {
        required: requiredGroups,
        addOns: form.addOns,
      },
    };

    setSaving(true);
    try {
      await onSave(payload, editingItem?.id || null);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save menu item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!editingItem?.id || !onDelete) return;
    setSaving(true);
    setError('');
    try {
      await onDelete(editingItem.id, editingItem.name);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to delete menu item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="cg-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={onClose}
      onPointerDown={handlePointerDown}
    >
      <div className="cg-dialog__header">
        <div>
          <p className="eyebrow" style={{ marginBottom: '2px' }}>
            Menu Stock Management
          </p>
          <h1 id={titleId} className="cg-dialog__title">
            {editingItem ? `Edit ${editingItem.name}` : 'Add New Menu Item'}
          </h1>
        </div>
        <button
          type="button"
          className="cg-dialog__close"
          onClick={onClose}
          aria-label="Close menu item editor"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
        <div className="cg-dialog__body">
          {error && (
            <div className="alert-banner alert-banner--danger" role="alert">
              {error}
            </div>
          )}

          {/* Image Preview & Upload */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              alignItems: 'center',
              padding: '14px',
              borderRadius: '12px',
              background: 'rgba(16, 18, 20, 0.55)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt={form.name || 'Dish preview'}
                style={{
                  width: '104px',
                  height: '104px',
                  objectFit: 'cover',
                  borderRadius: '12px',
                  border: '1px solid var(--border-gold)',
                  flexShrink: 0,
                  background: '#141619',
                }}
              />
            ) : (
              <div
                style={{
                  width: '104px',
                  height: '104px',
                  borderRadius: '12px',
                  border: '1px dashed var(--border-medium)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                }}
              >
                <ImageIcon size={28} aria-hidden="true" />
              </div>
            )}

            <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <input
                  ref={fileInputRef}
                  id="menu-item-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="visually-hidden"
                  onChange={handleImageFileChange}
                />
                <label htmlFor="menu-item-file" className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                  <Upload size={15} aria-hidden="true" />
                  {uploadingImage ? 'Uploading Photo...' : 'Upload Dish Photo'}
                </label>
                <span className="form-hint">JPG, PNG, WebP, or AVIF (max 10 MB)</span>
              </div>

              <div className="form-field" style={{ gap: '4px' }}>
                <label className="form-label" htmlFor="menu-item-image-url" style={{ fontSize: '0.78rem' }}>
                  Or Image URL / Path <span className="form-required">*</span>
                </label>
                <input
                  id="menu-item-image-url"
                  type="text"
                  className="form-input"
                  style={{ minHeight: '40px', padding: '8px 12px', fontSize: '0.88rem' }}
                  placeholder="https://... or /images/menu/taco-plate.jpg"
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field" style={{ flex: '2 1 220px' }}>
              <label className="form-label" htmlFor="menu-item-name">
                Dish Name <span className="form-required">*</span>
              </label>
              <input
                id="menu-item-name"
                type="text"
                className="form-input"
                maxLength={120}
                required
                placeholder="e.g., Birria Ramen Bowl"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="form-field" style={{ flex: '1 1 120px' }}>
              <label className="form-label" htmlFor="menu-item-price">
                Price ($) <span className="form-required">*</span>
              </label>
              <input
                id="menu-item-price"
                type="number"
                step="0.01"
                min="0"
                max="10000"
                inputMode="decimal"
                className="form-input"
                required
                placeholder="16.00"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="menu-item-desc">
              Description <span className="form-required">*</span>
            </label>
            <textarea
              id="menu-item-desc"
              className="form-textarea"
              maxLength={1000}
              required
              placeholder="Describe ingredients, preparation, sides, and flavors..."
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="menu-item-category">
                Category
              </label>
              <select
                id="menu-item-category"
                className="form-select"
                value={form.category}
                onChange={(e) => {
                  const nextCat = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    category: nextCat,
                    subCategory: nextCat === 'side' ? 'sides' : prev.subCategory,
                  }));
                }}
              >
                <option value="entree">Entree / Main Plate</option>
                <option value="side">Side / Shareable</option>
                <option value="catering_special">Catering Special</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="menu-item-subcat">
                Menu Filter Tab
              </label>
              <select
                id="menu-item-subcat"
                className="form-select"
                value={form.subCategory}
                onChange={(e) => setForm((prev) => ({ ...prev, subCategory: e.target.value }))}
              >
                <option value="plates">Plates &amp; Walking Tacos</option>
                <option value="quesadillas">Quesadillas</option>
                <option value="wings-skewers">Wings &amp; Skewers</option>
                <option value="sides">Sides &amp; Snacks</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="menu-item-badge">
                Highlight Badge (Optional)
              </label>
              <input
                id="menu-item-badge"
                type="text"
                className="form-input"
                maxLength={60}
                placeholder="e.g., New Arrival, Chef's Specialty, Spicy"
                value={form.badge}
                onChange={(e) => setForm((prev) => ({ ...prev, badge: e.target.value }))}
              />
            </div>

            <div className="form-field" style={{ maxWidth: '150px' }}>
              <label className="form-label" htmlFor="menu-item-sort">
                Display Order
              </label>
              <input
                id="menu-item-sort"
                type="number"
                min="0"
                max="10000"
                className="form-input"
                value={form.sortOrder}
                onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: e.target.value }))}
              />
            </div>
          </div>

          {/* Availability & Signature Flags */}
          <div className="choice-grid">
            <label className="choice-option">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
              />
              <span>In Stock (Available to Order)</span>
            </label>
            <label className="choice-option">
              <input
                type="checkbox"
                checked={form.isSignature}
                onChange={(e) => setForm((prev) => ({ ...prev, isSignature: e.target.checked }))}
              />
              <span>Feature on Home Signature Grid</span>
            </label>
          </div>

          {/* Required Modifier Presets */}
          <fieldset className="form-fieldset">
            <legend className="form-legend">Required Customer Choices</legend>
            <div className="choice-grid">
              {MODIFIER_PRESETS.map((preset) => (
                <label key={preset.key} className="choice-option">
                  <input
                    type="checkbox"
                    checked={form.requiredKeys.includes(preset.key)}
                    onChange={() => toggleRequiredModifier(preset.key)}
                  />
                  <span>{preset.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Optional Add-Ons Builder */}
          <fieldset className="form-fieldset">
            <legend className="form-legend">Optional Paid Add-Ons</legend>
            {form.addOns.length > 0 && (
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '6px' }}>
                {form.addOns.map((addon, idx) => (
                  <li
                    key={`${addon.name}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <span>
                      {addon.name}{' '}
                      <strong style={{ color: 'var(--accent-gold-button)' }}>
                        +${Number(addon.price).toFixed(2)}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAddOn(idx)}
                      aria-label={`Remove ${addon.name}`}
                      style={{ color: 'var(--status-danger)', padding: '4px' }}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                className="form-input"
                style={{ flex: '2 1 180px', minHeight: '42px' }}
                placeholder="Add-on name (e.g., Extra Guac)"
                aria-label="New add-on name"
                value={newAddOnName}
                onChange={(e) => setNewAddOnName(e.target.value)}
              />
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-input"
                style={{ flex: '1 1 95px', minHeight: '42px' }}
                placeholder="Price ($)"
                aria-label="New add-on price"
                value={newAddOnPrice}
                onChange={(e) => setNewAddOnPrice(e.target.value)}
              />
              <button
                type="button"
                className="btn btn--outline btn--sm"
                style={{ minHeight: '42px' }}
                onClick={handleAddCustomAddOn}
              >
                <Plus size={15} aria-hidden="true" />
                Add
              </button>
            </div>
          </fieldset>
        </div>

        <div className="cg-dialog__footer" style={{ flexWrap: 'wrap' }}>
          {editingItem && onDelete ? (
            confirmDelete ? (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  disabled={saving}
                  onClick={handleDeleteClick}
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                Delete Item
              </button>
            )
          ) : (
            <span />
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving || uploadingImage}
            >
              <CheckCircle2 size={16} aria-hidden="true" />
              {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Add to Menu'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
