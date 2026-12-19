import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_MENU_ITEMS } from '../data/menuSeedData';
import {
  seedMenuCatalogToFirestore,
  subscribeMenuItems,
  toggleMenuItemAvailability,
  updateMenuItemPrice,
} from '../firebase/firestoreService';

const MenuContext = createContext(null);

export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState(SEED_MENU_ITEMS);
  const [loading, setLoading] = useState(true);
  const [isLiveFirestore, setIsLiveFirestore] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeMenuItems(
      (docs) => {
        if (docs.length > 0) {
          // Merge any missing UI-only defaults (like sealText/filterGroup) from seed data by id
          const seedById = new Map(SEED_MENU_ITEMS.map((item) => [item.id, item]));
          const hydrated = docs.map((docItem) => {
            const fallback = seedById.get(docItem.id) || {};
            return { ...fallback, ...docItem };
          });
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
    // Optimistic local update for snappy UX even in demo/offline mode
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, isAvailable: nextAvailable } : item))
    );
    try {
      await toggleMenuItemAvailability(itemId, nextAvailable);
    } catch (err) {
      console.warn('Could not persist availability toggle to Firestore:', err.message);
      throw err;
    }
  }, []);

  const setItemPrice = useCallback(async (itemId, nextPrice) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price: Number(nextPrice) } : item))
    );
    try {
      await updateMenuItemPrice(itemId, nextPrice);
    } catch (err) {
      console.warn('Could not persist price update to Firestore:', err.message);
      throw err;
    }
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
