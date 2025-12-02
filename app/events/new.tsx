import React, { useState } from 'react';
import { View, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { createEvent } from '@/services/events';
import { useAuth } from '@/contexts/AuthContext';
import { useEvents } from '@/contexts/EventsContext';

export default function NewEventScreen() {
  const { user } = useAuth();
  const { refreshEvents } = useEvents();
  const router = useRouter();
  const textColor = useThemeColor({}, 'text');
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title || !description || !date || !time || !location || !imageUrl) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    // Simple date validation (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      Alert.alert("Error", "Date must be in YYYY-MM-DD format");
      return;
    }

    if (!user) return;

    try {
      setLoading(true);
      await createEvent({
        title,
        description,
        date,
        time,
        location,
        imageUrl,
        userId: user.uid
      });
      await refreshEvents();
      router.back();
    } catch (error) {
      Alert.alert("Error", "Failed to create event");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.form}>
          <ThemedText style={styles.label}>Event Title</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor: textColor }]}
            value={title}
            onChangeText={setTitle}
            placeholder="My Awesome Event"
            placeholderTextColor="#888"
          />

          <ThemedText style={styles.label}>Description</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea, { color: textColor, borderColor: textColor }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Event details..."
            placeholderTextColor="#888"
            multiline
            numberOfLines={4}
          />

          <ThemedText style={styles.label}>Date (YYYY-MM-DD)</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor: textColor }]}
            value={date}
            onChangeText={setDate}
            placeholder="2025-12-31"
            placeholderTextColor="#888"
          />

          <ThemedText style={styles.label}>Time</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor: textColor }]}
            value={time}
            onChangeText={setTime}
            placeholder="18:00"
            placeholderTextColor="#888"
          />

          <ThemedText style={styles.label}>Location</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor: textColor }]}
            value={location}
            onChangeText={setLocation}
            placeholder="City Hall, NY"
            placeholderTextColor="#888"
          />

          <ThemedText style={styles.label}>Image URL</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor: textColor }]}
            value={imageUrl}
            onChangeText={setImageUrl}
            placeholder="https://example.com/image.jpg"
            placeholderTextColor="#888"
            autoCapitalize="none"
          />

          <TouchableOpacity 
            style={styles.button} 
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>{loading ? 'Creating...' : 'Create Event'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: 20,
  },
  form: {
    gap: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 10,
  },
  textArea: {
    height: 100,
    paddingTop: 15,
  },
  button: {
    backgroundColor: '#0a7ea4',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

