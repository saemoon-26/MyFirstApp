import { StyleSheet, Text, View, ScrollView } from 'react-native';

export default function ExploreScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔍 Explore</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📱 About This App</Text>
          <Text style={styles.cardText}>
            This is a Product Manager app built with React Native and Expo.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>✨ Features</Text>
          <Text style={styles.cardText}>• Add products with images</Text>
          <Text style={styles.cardText}>• Edit and delete products</Text>
          <Text style={styles.cardText}>• Filter by price range</Text>
          <Text style={styles.cardText}>• Sort by name or price</Text>
          <Text style={styles.cardText}>• View statistics</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🚀 Tech Stack</Text>
          <Text style={styles.cardText}>• React Native</Text>
          <Text style={styles.cardText}>• Expo</Text>
          <Text style={styles.cardText}>• TypeScript</Text>
          <Text style={styles.cardText}>• PHP Backend</Text>
          <Text style={styles.cardText}>• MySQL Database</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007bff',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  cardText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    lineHeight: 24,
  },
});
