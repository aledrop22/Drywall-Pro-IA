import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  Quote, 
  Client, 
  WhatsAppBooking, 
  PricingProfile, 
  MaterialPriceSetting, 
  UsageRatioSetting 
} from '../types';

// Helper to remove undefined fields before saving to Firestore
const sanitizeData = <T extends Record<string, any>>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

// Sync Quotes
export const saveQuoteToFirestore = async (quote: Quote) => {
  try {
    const ref = doc(db, 'quotes', quote.id);
    await setDoc(ref, sanitizeData(quote));
  } catch (err) {
    console.error('Error saving quote to Firestore:', err);
  }
};

export const deleteQuoteFromFirestore = async (quoteId: string) => {
  try {
    const ref = doc(db, 'quotes', quoteId);
    await deleteDoc(ref);
  } catch (err) {
    console.error('Error deleting quote from Firestore:', err);
  }
};

export const subscribeQuotes = (onUpdate: (quotes: Quote[]) => void) => {
  return onSnapshot(collection(db, 'quotes'), (snapshot) => {
    if (!snapshot.empty) {
      const list: Quote[] = [];
      snapshot.forEach((d) => list.push(d.data() as Quote));
      onUpdate(list);
    }
  }, (err) => {
    console.warn('Firestore quotes snapshot error:', err);
  });
};

// Sync Clients
export const saveClientToFirestore = async (client: Client) => {
  try {
    const ref = doc(db, 'clients', client.id);
    await setDoc(ref, sanitizeData(client));
  } catch (err) {
    console.error('Error saving client to Firestore:', err);
  }
};

export const deleteClientFromFirestore = async (clientId: string) => {
  try {
    const ref = doc(db, 'clients', clientId);
    await deleteDoc(ref);
  } catch (err) {
    console.error('Error deleting client from Firestore:', err);
  }
};

export const subscribeClients = (onUpdate: (clients: Client[]) => void) => {
  return onSnapshot(collection(db, 'clients'), (snapshot) => {
    if (!snapshot.empty) {
      const list: Client[] = [];
      snapshot.forEach((d) => list.push(d.data() as Client));
      onUpdate(list);
    }
  }, (err) => {
    console.warn('Firestore clients snapshot error:', err);
  });
};

// Sync Bookings
export const saveBookingToFirestore = async (booking: WhatsAppBooking) => {
  try {
    const ref = doc(db, 'whatsapp_bookings', booking.id);
    await setDoc(ref, sanitizeData(booking));
  } catch (err) {
    console.error('Error saving booking to Firestore:', err);
  }
};

export const deleteBookingFromFirestore = async (bookingId: string) => {
  try {
    const ref = doc(db, 'whatsapp_bookings', bookingId);
    await deleteDoc(ref);
  } catch (err) {
    console.error('Error deleting booking from Firestore:', err);
  }
};

export const subscribeBookings = (onUpdate: (bookings: WhatsAppBooking[]) => void) => {
  return onSnapshot(collection(db, 'whatsapp_bookings'), (snapshot) => {
    if (!snapshot.empty) {
      const list: WhatsAppBooking[] = [];
      snapshot.forEach((d) => list.push(d.data() as WhatsAppBooking));
      onUpdate(list);
    }
  }, (err) => {
    console.warn('Firestore bookings snapshot error:', err);
  });
};

// Sync Pricing Profiles
export const savePricingProfilesToFirestore = async (profiles: PricingProfile[]) => {
  try {
    for (const profile of profiles) {
      const ref = doc(db, 'pricing_profiles', profile.id);
      await setDoc(ref, sanitizeData(profile));
    }
  } catch (err) {
    console.error('Error saving pricing profiles to Firestore:', err);
  }
};

export const subscribePricingProfiles = (onUpdate: (profiles: PricingProfile[]) => void) => {
  return onSnapshot(collection(db, 'pricing_profiles'), (snapshot) => {
    if (!snapshot.empty) {
      const list: PricingProfile[] = [];
      snapshot.forEach((d) => list.push(d.data() as PricingProfile));
      onUpdate(list);
    }
  }, (err) => {
    console.warn('Firestore profiles snapshot error:', err);
  });
};

// Sync Material Prices
export const savePriceListToFirestore = async (prices: MaterialPriceSetting[]) => {
  try {
    for (const item of prices) {
      const ref = doc(db, 'material_prices', item.id);
      await setDoc(ref, sanitizeData(item));
    }
  } catch (err) {
    console.error('Error saving price list to Firestore:', err);
  }
};

export const subscribePriceList = (onUpdate: (prices: MaterialPriceSetting[]) => void) => {
  return onSnapshot(collection(db, 'material_prices'), (snapshot) => {
    if (!snapshot.empty) {
      const list: MaterialPriceSetting[] = [];
      snapshot.forEach((d) => list.push(d.data() as MaterialPriceSetting));
      onUpdate(list);
    }
  }, (err) => {
    console.warn('Firestore prices snapshot error:', err);
  });
};

// Sync Usage Ratios
export const saveUsageRatiosToFirestore = async (ratios: UsageRatioSetting) => {
  try {
    const ref = doc(db, 'settings', 'usage_ratios');
    await setDoc(ref, sanitizeData(ratios));
  } catch (err) {
    console.error('Error saving usage ratios to Firestore:', err);
  }
};

export const subscribeUsageRatios = (onUpdate: (ratios: UsageRatioSetting) => void) => {
  return onSnapshot(doc(db, 'settings', 'usage_ratios'), (docSnap) => {
    if (docSnap.exists()) {
      onUpdate(docSnap.data() as UsageRatioSetting);
    }
  }, (err) => {
    console.warn('Firestore ratios snapshot error:', err);
  });
};

// Seed initial data if Firestore is empty
export const seedInitialFirestoreData = async (
  initialClients: Client[],
  initialQuotes: Quote[],
  initialBookings: WhatsAppBooking[],
  initialPrices: MaterialPriceSetting[],
  initialProfiles: PricingProfile[],
  initialRatios: UsageRatioSetting
) => {
  try {
    const clientsSnap = await getDocs(collection(db, 'clients'));
    if (clientsSnap.empty) {
      for (const c of initialClients) await saveClientToFirestore(c);
    }

    const quotesSnap = await getDocs(collection(db, 'quotes'));
    if (quotesSnap.empty) {
      for (const q of initialQuotes) await saveQuoteToFirestore(q);
    }

    const bookingsSnap = await getDocs(collection(db, 'whatsapp_bookings'));
    if (bookingsSnap.empty) {
      for (const b of initialBookings) await saveBookingToFirestore(b);
    }

    const pricesSnap = await getDocs(collection(db, 'material_prices'));
    if (pricesSnap.empty) {
      await savePriceListToFirestore(initialPrices);
    }

    const profilesSnap = await getDocs(collection(db, 'pricing_profiles'));
    if (profilesSnap.empty) {
      await savePricingProfilesToFirestore(initialProfiles);
    }

    const ratiosRef = doc(db, 'settings', 'usage_ratios');
    const ratiosSnap = await getDocs(collection(db, 'settings'));
    if (ratiosSnap.empty) {
      await saveUsageRatiosToFirestore(initialRatios);
    }
  } catch (err) {
    console.error('Error seeding initial Firestore data:', err);
  }
};
