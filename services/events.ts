import { db } from "@/configs/firebase";
import { Event } from "@/models/event";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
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

// Favorites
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

  // Firestore 'in' query supports up to 10 items. If more, we need to batch or fetch individually.
  // For simplicity, we will fetch all events and filter.
  // A better approach for production is to fetch by ID in batches or denormalize data.
  // Since requirements say "at least 10 events", scale is small.

  // Let's fetch all events and filter by ID for now to be safe with small scale.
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

export const seedEvents = async (userId: string): Promise<void> => {
  const dummyEvents: Omit<Event, "id" | "createdAt">[] = [
    {
      title: "Tech Conference 2025",
      description:
        "Join us for the biggest tech conference of the year featuring top speakers from around the globe.",
      date: "2025-05-15",
      time: "09:00",
      location: "Convention Center, San Francisco",
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87",
      userId,
    },
    {
      title: "Summer Music Festival",
      description: "A weekend of live music, food, and fun in the sun.",
      date: "2025-07-20",
      time: "12:00",
      location: "Central Park, New York",
      imageUrl: "https://picsum.photos/seed/summer-music/400/300",
      userId,
    },
    {
      title: "Art Exhibition Opening",
      description: "Experience the latest works from contemporary artists.",
      date: "2025-03-10",
      time: "18:30",
      location: "Modern Art Gallery, London",
      imageUrl: "https://picsum.photos/seed/art-exhibition/400/300",
      userId,
    },
    {
      title: "Startup Pitch Night",
      description:
        "Watch aspiring entrepreneurs pitch their ideas to investors.",
      date: "2025-04-05",
      time: "19:00",
      location: "Innovation Hub, Berlin",
      imageUrl: "https://picsum.photos/seed/startup-pitch/400/300",
      userId,
    },
    {
      title: "Yoga in the Park",
      description: "Relax and rejuvenate with a morning yoga session.",
      date: "2025-06-01",
      time: "08:00",
      location: "Hyde Park, London",
      imageUrl: "https://picsum.photos/seed/yoga-park/400/300",
      userId,
    },
    {
      title: "Food Truck Festival",
      description: "Taste delicious street food from local vendors.",
      date: "2025-08-15",
      time: "11:00",
      location: "Downtown, Austin",
      imageUrl: "https://picsum.photos/seed/food-truck/400/300",
      userId,
    },
    {
      title: "Marathon 2025",
      description: "Run for a cause in the annual city marathon.",
      date: "2025-09-10",
      time: "07:00",
      location: "City Center, Boston",
      imageUrl: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3",
      userId,
    },
    {
      title: "Coding Bootcamp Demo Day",
      description: "See what our graduates have built in 12 weeks.",
      date: "2025-10-20",
      time: "14:00",
      location: "Tech Campus, Seattle",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97",
      userId,
    },
    {
      title: "Jazz Night",
      description: "Enjoy smooth jazz and cocktails.",
      date: "2025-11-05",
      time: "20:00",
      location: "Blue Note, Tokyo",
      imageUrl: "https://images.unsplash.com/photo-1511192336575-5a79af67a629",
      userId,
    },
    {
      title: "Winter Wonderland Market",
      description: "Shop for holiday gifts and enjoy festive treats.",
      date: "2025-12-15",
      time: "10:00",
      location: "Old Town Square, Prague",
      imageUrl: "https://images.unsplash.com/photo-1512389142860-9c449e58a543",
      userId,
    },
  ];

  const promises = dummyEvents.map((e) => createEvent(e));
  await Promise.all(promises);
};

export const checkAndSeedEvents = async (): Promise<void> => {
  try {
    // Check if there are any events
    const q = query(collection(db, EVENTS_COLLECTION), limit(1));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      console.log("No events found. Seeding initial data...");
      // Use a default admin ID if we are auto-seeding without a user session context
      await seedEvents("admin-seeder");
      console.log("Initial data seeded successfully.");
    }
  } catch (error) {
    console.error("Error checking/seeding events:", error);
  }
};
