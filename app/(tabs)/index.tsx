import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useEvents } from "@/contexts/EventsContext";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Event } from "@/models/event";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function EventsScreen() {
  const { events, isLoadingEvents, refreshEvents } = useEvents();
  const router = useRouter();
  const fabColor = useThemeColor({}, "tint");

  const renderItem = ({ item }: { item: Event }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/events/${item.id}`)}
    >
      <Image
        source={{ uri: item.imageUrl || "https://via.placeholder.com/150" }}
        style={styles.image}
      />
      <View style={styles.cardContent}>
        <ThemedText type="subtitle">{item.title}</ThemedText>
        <ThemedText style={styles.date}>
          {new Date(item.date).toLocaleDateString()} at {item.time}
        </ThemedText>
        <ThemedText style={styles.location}>{item.location}</ThemedText>
      </View>
    </TouchableOpacity>
  );

  if (isLoadingEvents && events.length === 0) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={events}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshing={isLoadingEvents}
        onRefresh={refreshEvents}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText>No events found.</ThemedText>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: fabColor }]}
        onPress={() => router.push("/events/new")}
      >
        <IconSymbol name="plus" size={24} color="white" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "rgba(150, 150, 150, 0.1)", // semi-transparent background adaptive to theme
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  image: {
    width: 100,
    height: 100,
  },
  cardContent: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  date: {
    fontSize: 14,
    opacity: 0.8,
    marginTop: 4,
  },
  location: {
    fontSize: 14,
    marginTop: 4,
    fontStyle: "italic",
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
