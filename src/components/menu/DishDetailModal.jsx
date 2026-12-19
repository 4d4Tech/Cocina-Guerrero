import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { X, Minus, Plus, Check } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { GLOBAL_PROTEINS } from '../../data/menuSeedData';

export default function DishDetailModal() {
  const dialogRef = useRef(null);
  const titleId = useId();
  const { selectedDish, closeDishModal } = useMenu();
  const { addItem, openCart } = useCart();
  const { showToast } = useToast();

  const [selectedModifiers, setSelectedModifiers] = useState({});
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [addOnProtein, setAddOnProtein] = useState(GLOBAL_PROTEINS[0]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedDish) {
      // Preselect defaults for required modifiers for effortless ordering
      const defaults = {};
      const requiredList = selectedDish.modifiers?.required || [];
      for (const group of requiredList) {
        if (group.options?.length > 0) {
          defaults[group.key] = group.options[0];
        }
      }
      setSelectedModifiers(defaults);
      setSelectedAddOns([]);
      setAddOnProtein(GLOBAL_PROTEINS[0]);
      setQuantity(1);

      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedDish]);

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
      closeDishModal();
    }
  };

  const addOnTotal = useMemo(
    () => selectedAddOns.reduce((sum, a) => sum + Number(a.price || 0), 0),
    [selectedAddOns]
  );

  const unitPrice = selectedDish ? Number(selectedDish.price) + addOnTotal : 0;
  const lineTotal = unitPrice * quantity;

  const toggleAddOn = (addon) => {
    setSelectedAddOns((prev) => {
      const exists = prev.some((a) => a.name === addon.name);
      if (exists) {
        return prev.filter((a) => a.name !== addon.name);
      }
      return [...prev, { name: addon.name, price: Number(addon.price) }];
    });
  };

  const handleAddToOrder = (event) => {
    event.preventDefault();
    if (!selectedDish) return;

    const finalModifiers = { ...selectedModifiers };
    const hasProteinAddOn = selectedAddOns.some((a) =>
      a.name.toLowerCase().includes('add protein')
    );
    if (hasProteinAddOn && !finalModifiers.protein) {
      finalModifiers.addOnProtein = addOnProtein;
    }

    addItem({
      itemId: selectedDish.id,
      name: selectedDish.name,
      imageUrl: selectedDish.imageUrl,
      basePrice: selectedDish.price,
      quantity,
      selectedModifiers: finalModifiers,
      selectedAddOns,
    });

    showToast(`Added ${quantity} × ${selectedDish.name} to your order.`);
    closeDishModal();
    openCart();
  };

  const requiredGroups = selectedDish?.modifiers?.required || [];
  const addOnOptions = selectedDish?.modifiers?.addOns || [];
  const showAddOnProteinPicker = selectedAddOns.some((a) =>
    a.name.toLowerCase().includes('add protein')
  );

  return (
    <dialog
      ref={dialogRef}
      className="cg-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={closeDishModal}
      onPointerDown={handlePointerDown}
    >
      {selectedDish && (
        <>
          <div className="cg-dialog__header">
            <div>
              <p className="eyebrow" style={{ marginBottom: '2px' }}>
                {selectedDish.badge || 'Scratch-Made Creation'}
              </p>
              <h1 id={titleId} className="cg-dialog__title">
                {selectedDish.name}
              </h1>
            </div>
            <button
              type="button"
              className="cg-dialog__close"
              onClick={closeDishModal}
              aria-label="Close dish customization"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleAddToOrder} style={{ display: 'contents' }}>
            <div className="cg-dialog__body">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '18px',
                  alignItems: 'center',
                }}
              >
                <img
                  src={selectedDish.imageUrl}
                  alt={selectedDish.name}
                  style={{
                    width: '132px',
                    height: '132px',
                    objectFit: 'cover',
                    borderRadius: '14px',
                    border: '1px solid var(--border-gold)',
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: '1 1 240px' }}>
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.35rem',
                      color: 'var(--accent-gold-button)',
                      marginBottom: '6px',
                    }}
                  >
                    ${Number(selectedDish.price).toFixed(2)}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {selectedDish.description}
                  </p>
                </div>
              </div>

              {requiredGroups.map((group) => (
                <fieldset key={group.key} className="form-fieldset">
                  <legend className="form-legend">
                    {group.label} (Required)
                  </legend>
                  <div className="choice-grid">
                    {group.options.map((opt) => {
                      const checked = selectedModifiers[group.key] === opt;
                      return (
                        <label key={opt} className="choice-option">
                          <input
                            type="radio"
                            name={`mod-${group.key}`}
                            value={opt}
                            checked={checked}
                            required
                            onChange={() =>
                              setSelectedModifiers((prev) => ({
                                ...prev,
                                [group.key]: opt,
                              }))
                            }
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              {addOnOptions.length > 0 && (
                <fieldset className="form-fieldset">
                  <legend className="form-legend">Optional Add-Ons</legend>
                  <div className="choice-grid">
                    {addOnOptions.map((addon) => {
                      const isChecked = selectedAddOns.some((a) => a.name === addon.name);
                      return (
                        <label key={addon.name} className="choice-option">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleAddOn(addon)}
                          />
                          <span>
                            {addon.name}{' '}
                            <strong style={{ color: 'var(--accent-gold-button)' }}>
                              +${Number(addon.price).toFixed(2)}
                            </strong>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {showAddOnProteinPicker && (
                    <div style={{ marginTop: '10px' }}>
                      <p className="form-label" style={{ marginBottom: '8px' }}>
                        Select Added Protein:
                      </p>
                      <div className="choice-grid">
                        {GLOBAL_PROTEINS.map((protein) => (
                          <label key={protein} className="choice-option">
                            <input
                              type="radio"
                              name="addon-protein"
                              value={protein}
                              checked={addOnProtein === protein}
                              onChange={() => setAddOnProtein(protein)}
                            />
                            <span>{protein}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </fieldset>
              )}
            </div>

            <div className="cg-dialog__footer">
              <div className="qty-control" aria-label="Item quantity">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>

              <button type="submit" className="btn btn--primary" style={{ flex: 1 }}>
                <Check size={16} aria-hidden="true" />
                Add to Order — ${lineTotal.toFixed(2)}
              </button>
            </div>
          </form>
        </>
      )}
    </dialog>
  );
}
