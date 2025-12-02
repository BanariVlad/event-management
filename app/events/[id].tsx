import React, { useEffect, useState } from 'react';
import { StyleSheet, ScrollView, Image, View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useEvents } from '@/contexts/EventsContext';
import { useAuth } from '@/contexts/AuthContext';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as EventService from '@/services/events';
import { Event } from '@/models/event';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { toggleFavorite, isFavorite, refreshEvents } = useEvents();
  const router = useRouter();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) return;
      try {
        const data = await EventService.getEvent(id);
        setEvent(data);
        setIsFav(isFavorite(id));
      } catch (error) {
        console.error("Failed to load event", error);
      } finally {
        setLoading(false);
      }
    };
    loadEvent();
  }, [id, isFavorite]);

  useEffect(() => {
    if (id) setIsFav(isFavorite(id));
  }, [isFavorite, id]);

  const handleToggleFavorite = async () => {
    if (event) {
      await toggleFavorite(event);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Event",
      "Are you sure you want to delete this event?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive", 
          onPress: async () => {
            if (!id) return;
            try {
              await EventService.deleteEvent(id);
              await refreshEvents();
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete event");
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!event) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Event not found.</ThemedText>
      </ThemedView>
    );
  }

  const isCreator = user?.uid === event.userId;

  return (
    <ScrollView style={styles.container}>
      <Image source={{ uri: event.imageUrl || 'https://via.placeholder.com/400x200' }} style={styles.image} />
      
      <ThemedView style={styles.content}>
        <View style={styles.headerRow}>
          <ThemedText type="title" style={styles.title}>{event.title}</ThemedText>
          <TouchableOpacity onPress={handleToggleFavorite}>
            <IconSymbol 
              name={isFav ? "heart.fill" : "heart"} 
              size={28} 
              color={isFav ? "#ff4444" : "#888"} 
            />
          </TouchableOpacity>
        </View>

        <View style={styles.infoRow}>
          <IconSymbol name="calendar" size={20} color="#888" />
          <ThemedText style={styles.infoText}>
            {new Date(event.date).toLocaleDateString()} at {event.time}
          </ThemedText>
        </View>

        <View style={styles.infoRow}>
          <IconSymbol name="house.fill" size={20} color="#888" />
          <ThemedText style={styles.infoText}>{event.location}</ThemedText>
        </View>

        <ThemedText style={styles.descriptionTitle}>Description</ThemedText>
        <ThemedText style={styles.description}>{event.description}</ThemedText>

        {isCreator && (
          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.button, styles.editButton]} 
              onPress={() => router.push(`/events/edit/${event.id}`)}
            >
              <IconSymbol name="pencil" size={20} color="white" />
              <ThemedText style={styles.buttonText}>Edit</ThemedText>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.deleteButton]} 
              onPress={handleDelete}
            >
              <IconSymbol name="trash" size={20} color="white" />
              <ThemedText style={styles.buttonText}>Delete</ThemedText>
            </TouchableOpacity>
          </View>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingBottom: 50,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    flex: 1,
    marginRight: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoText: {
    marginLeft: 10,
    fontSize: 16,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    opacity: 0.8,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 30,
    gap: 15,
  },
  button: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#0a7ea4',
  },
  deleteButton: {
    backgroundColor: '#ff4444',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

