import { db } from "@/configs/firebase";
import { Event } from "@/models/event";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

const EVENTS_COLLECTION = "events";
const USERS_COLLECTION = "app_users";
const FAVORITES_COLLECTION = "favorites";

export const getEvents = async (): Promise<Event[]> => {
  const q = query(collection(db, EVENTS_COLLECTION), orderBy("date", "asc"));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) =>
      ({
        id: doc.id,
        ...doc.data(),
      }) as Event
  );
};

export const getEvent = async (id: string): Promise<Event | null> => {
  const docRef = doc(db, EVENTS_COLLECTION, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Event;
  } else {
    return null;
  }
};

export const createEvent = async (
  eventData: Omit<Event, "id" | "createdAt">
): Promise<Event> => {
  const docRef = await addDoc(collection(db, EVENTS_COLLECTION), {
    ...eventData,
    createdAt: Date.now(),
  });

  return {
    id: docRef.id,
    ...eventData,
    createdAt: Date.now(),
  };
};

export const updateEvent = async (
  id: string,
  eventData: Partial<Omit<Event, "id" | "createdAt" | "userId">>
): Promise<void> => {
  const docRef = doc(db, EVENTS_COLLECTION, id);
  await updateDoc(docRef, eventData);
};

export const deleteEvent = async (id: string): Promise<void> => {
  const docRef = doc(db, EVENTS_COLLECTION, id);
  await deleteDoc(docRef);
};

export const addToFavorites = async (
  userId: string,
  eventId: string
): Promise<void> => {
  await addDoc(collection(db, USERS_COLLECTION, userId, FAVORITES_COLLECTION), {
    eventId,
    addedAt: Date.now(),
  });
};

export const removeFromFavorites = async (
  userId: string,
  eventId: string
): Promise<void> => {
  const q = query(
    collection(db, USERS_COLLECTION, userId, FAVORITES_COLLECTION),
    where("eventId", "==", eventId)
  );
  const querySnapshot = await getDocs(q);

  const deletePromises = querySnapshot.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
};

export const getFavorites = async (userId: string): Promise<Event[]> => {
  const q = query(
    collection(db, USERS_COLLECTION, userId, FAVORITES_COLLECTION)
  );
  const querySnapshot = await getDocs(q);

  const eventIds = querySnapshot.docs.map((doc) => doc.data().eventId);

  if (eventIds.length === 0) {
    return [];
  }

  const allEvents = await getEvents();
  return allEvents.filter((e) => eventIds.includes(e.id));
};

export const clearFavorites = async (userId: string): Promise<void> => {
  const q = query(
    collection(db, USERS_COLLECTION, userId, FAVORITES_COLLECTION)
  );
  const querySnapshot = await getDocs(q);

  const deletePromises = querySnapshot.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
};

export const isEventFavorite = async (
  userId: string,
  eventId: string
): Promise<boolean> => {
  const q = query(
    collection(db, USERS_COLLECTION, userId, FAVORITES_COLLECTION),
    where("eventId", "==", eventId)
  );
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};
