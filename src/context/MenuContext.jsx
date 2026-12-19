import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_MENU_ITEMS } from '../data/menuSeedData';
import {
  createMenuItem,
  deleteMenuItem,
  seedMenuCatalogToFirestore,
  subscribeMenuItems,
  toggleMenuItemAvailability,
  updateMenuItem,
  updateMenuItemPrice,
} from '../firebase/firestoreService';

const MenuContext = createContext(null);

function deriveTagSummary(item) {
  if (item.tagSummary) return item.tagSummary;
  const requiredGroups = item.modifiers?.required || [];
  if (requiredGroups.length > 0 && requiredGroups[0].options?.length > 0) {
    return requiredGroups[0].options.join(' • ');
  }
  if (item.category === 'side') return 'Scratch-Made Side';
  if (item.category === 'catering_special') return 'Chef Catering Special';
  return 'Made From Scratch';
}

function hydrateMenuItem(docItem, index, seedById) {
  const fallback = seedById.get(docItem.id) || {};
  const merged = { ...fallback, ...docItem };
  const filterGroup =
    merged.subCategory ||
    merged.filterGroup ||
    (merged.category === 'side' ? 'sides' : 'plates');
  const sealText = merged.sealText || String(index + 1).padStart(2, '0');
  return {
    ...merged,
    filterGroup,
    sealText,
    tagSummary: deriveTagSummary(merged),
  };
}

export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState(SEED_MENU_ITEMS);
  const [loading, setLoading] = useState(true);
  const [isLiveFirestore, setIsLiveFirestore] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeMenuItems(
      (docs) => {
        if (docs.length > 0) {
          const seedById = new Map(SEED_MENU_ITEMS.map((item) => [item.id, item]));
          const hydrated = docs.map((docItem, idx) => hydrateMenuItem(docItem, idx, seedById));
          setMenuItems(hydrated);
          setIsLiveFirestore(true);
        } else {
          setMenuItems(SEED_MENU_ITEMS);
          setIsLiveFirestore(false);
        }
        setLoading(false);
      },
      (err) => {
        console.info('Using local menu catalog fallback:', err.message);
        setMenuItems(SEED_MENU_ITEMS);
        setIsLiveFirestore(false);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const openDishModal = useCallback((dish) => {
    setSelectedDish(dish);
  }, []);

  const closeDishModal = useCallback(() => {
    setSelectedDish(null);
  }, []);

  const setItemAvailability = useCallback(async (itemId, nextAvailable) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, isAvailable: nextAvailable } : item))
    );
    await toggleMenuItemAvailability(itemId, nextAvailable);
  }, []);

  const setItemPrice = useCallback(async (itemId, nextPrice) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price: Number(nextPrice) } : item))
    );
    await updateMenuItemPrice(itemId, nextPrice);
  }, []);

  const addMenuItem = useCallback(async (itemData) => {
    return createMenuItem(itemData);
  }, []);

  const editMenuItem = useCallback(async (itemId, itemData) => {
    return updateMenuItem(itemId, itemData);
  }, []);

  const removeMenuItem = useCallback(async (itemId) => {
    await deleteMenuItem(itemId);
  }, []);

  const seedMenu = useCallback(async () => {
    await seedMenuCatalogToFirestore();
  }, []);

  const value = useMemo(
    () => ({
      menuItems,
      loading,
      isLiveFirestore,
      selectedDish,
      openDishModal,
      closeDishModal,
      setItemAvailability,
      setItemPrice,
      addMenuItem,
      editMenuItem,
      removeMenuItem,
      seedMenu,
    }),
    [
      menuItems,
      loading,
      isLiveFirestore,
      selectedDish,
      openDishModal,
      closeDishModal,
      setItemAvailability,
      setItemPrice,
      addMenuItem,
      editMenuItem,
      removeMenuItem,
      seedMenu,
    ]
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used inside MenuProvider');
  return ctx;
}
