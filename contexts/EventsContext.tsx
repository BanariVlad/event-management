import { Event } from "@/models/event";
import * as EventService from "@/services/events";
import React, {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

interface EventsContextType {
  events: Event[];
  favorites: Event[];
  isLoadingEvents: boolean;
  isLoadingFavorites: boolean;
  refreshEvents: () => Promise<void>;
  refreshFavorites: () => Promise<void>;
  toggleFavorite: (event: Event) => Promise<void>;
  isFavorite: (eventId: string) => boolean;
  clearAllFavorites: () => Promise<void>;
}

const EventsContext = createContext<EventsContextType>({
  events: [],
  favorites: [],
  isLoadingEvents: false,
  isLoadingFavorites: false,
  refreshEvents: async () => {},
  refreshFavorites: async () => {},
  toggleFavorite: async () => {},
  isFavorite: () => false,
  clearAllFavorites: async () => {},
});

export const useEvents = () => useContext(EventsContext);

export const EventsProvider = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [favorites, setFavorites] = useState<Event[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);

  const refreshEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    try {
      const data = await EventService.getEvents();
      setEvents(data);
    } catch (error) {
      console.error("Failed to fetch events", error);
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    setIsLoadingFavorites(true);
    try {
      const data = await EventService.getFavorites(user.uid);
      setFavorites(data);
    } catch (error) {
      console.error("Failed to fetch favorites", error);
    } finally {
      setIsLoadingFavorites(false);
    }
  }, [user]);

  const toggleFavorite = async (event: Event) => {
    if (!user) return;

    const isFav = favorites.some((f) => f.id === event.id);
    if (isFav) {
      await EventService.removeFromFavorites(user.uid, event.id);
      setFavorites((prev) => prev.filter((f) => f.id !== event.id));
    } else {
      await EventService.addToFavorites(user.uid, event.id);
      setFavorites((prev) => [...prev, event]);
    }
  };

  const clearAllFavorites = async () => {
    if (!user) return;
    await EventService.clearFavorites(user.uid);
    setFavorites([]);
  };

  const isFavorite = (eventId: string) => {
    return favorites.some((f) => f.id === eventId);
  };

  useEffect(() => {
    // Check and seed data on mount
    const init = async () => {
      await EventService.checkAndSeedEvents();
      refreshEvents();
    };
    init();
  }, [refreshEvents]);

  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  return (
    <EventsContext.Provider
      value={{
        events,
        favorites,
        isLoadingEvents,
        isLoadingFavorites,
        refreshEvents,
        refreshFavorites,
        toggleFavorite,
        isFavorite,
        clearAllFavorites,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
};
