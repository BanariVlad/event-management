import { StyleSheet, FlatList, TouchableOpacity, Image, View, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useEvents } from '@/contexts/EventsContext';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Event } from '@/models/event';

export default function FavoritesScreen() {
  const { favorites, isLoadingFavorites, refreshFavorites, toggleFavorite, clearAllFavorites } = useEvents();
  const router = useRouter();
  const dangerColor = '#ff4444';

  const handleRemove = (event: Event) => {
    toggleFavorite(event);
  };

  const handleClearAll = () => {
    Alert.alert(
      "Clear Favorites",
      "Are you sure you want to clear all favorites?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Clear", style: "destructive", onPress: clearAllFavorites }
      ]
    );
  };

  const renderItem = ({ item }: { item: Event }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => router.push(`/events/${item.id}`)}
    >
      <Image source={{ uri: item.imageUrl || 'https://via.placeholder.com/150' }} style={styles.image} />
      <View style={styles.cardContent}>
        <ThemedText type="subtitle">{item.title}</ThemedText>
        <ThemedText style={styles.date}>{new Date(item.date).toLocaleDateString()} at {item.time}</ThemedText>
      </View>
      <TouchableOpacity style={styles.removeButton} onPress={() => handleRemove(item)}>
        <IconSymbol name="heart.fill" size={24} color={dangerColor} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (isLoadingFavorites && favorites.length === 0) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      {favorites.length > 0 && (
        <View style={styles.header}>
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAll}>
            <ThemedText style={{ color: dangerColor }}>Clear All</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={favorites}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshing={isLoadingFavorites}
        onRefresh={refreshFavorites}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText>No favorites added.</ThemedText>
          </View>
        }
      />
    </ThemedView>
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
  header: {
    padding: 10,
    alignItems: 'flex-end',
  },
  clearButton: {
    padding: 10,
  },
  list: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'rgba(150, 150, 150, 0.1)',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
  },
  cardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  date: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
  },
  removeButton: {
    padding: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
});
