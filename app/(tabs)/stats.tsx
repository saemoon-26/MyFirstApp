import React, { useEffect, useState, useMemo, memo } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { firebaseApi } from '../../services/firebaseApi';

interface Product {
  id: string;
  name: string;
  price: string;
}

const StatCard = memo(({ icon, value, label, extra, style }: any) => (
  <View style={[styles.statCard, style]}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
    {extra && <Text style={styles.statExtra}>{extra}</Text>}
  </View>
));

// ============================================
// MAIN COMPONENT
// ============================================

export default function StatsScreen() {
  // ========== STATE MANAGEMENT ==========
  const [products, setProducts] = useState<Product[]>([]);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.8));
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // ========== LOAD PRODUCTS ON SCREEN FOCUS ==========
  useFocusEffect(
    React.useCallback(() => {
      loadProducts();
    }, [])
  );

  // ========== ANIMATIONS ==========
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [products]);

  const loadProducts = async () => {
    try {
      setRefreshing(true);
      setLoading(true);
      const fetchedProducts = await firebaseApi.getProducts();
      setProducts(fetchedProducts || []);
    } catch (error) {
      setProducts([]);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalPrice = products.reduce((sum, p) => sum + parseFloat(p.price.replace('$', '')), 0);
    const maxPrice = totalProducts > 0 ? Math.max(...products.map(p => parseFloat(p.price.replace('$', '')))) : 0;
    const mostExpensiveProducts = products.filter(p => parseFloat(p.price.replace('$', '')) === maxPrice);
    const avgPrice = totalProducts > 0 ? totalPrice / totalProducts : 0;
    return { totalProducts, totalPrice, maxPrice, mostExpensiveProducts, avgPrice };
  }, [products]);

  // ========== MAIN UI ==========
  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadProducts} />}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Statistics</Text>
        <Text style={styles.headerSubtitle}>Product Analytics Dashboard</Text>
        {loading && <Text style={styles.loadingText}>Loading...</Text>}
      </View>

      <View style={styles.content}>
        {!loading && products.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyTitle}>No Products Yet</Text>
            <Text style={styles.emptyText}>Add products from the Home tab to see statistics here!</Text>
          </View>
        )}
        
        <Animated.View style={[styles.statsGrid, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          <StatCard icon="📦" value={String(stats.totalProducts)} label="Total Products" style={styles.card1} />
          <StatCard icon="💰" value={`$${stats.totalPrice.toFixed(2)}`} label="Total Value" style={styles.card2} />
          <StatCard icon="💵" value={`$${stats.avgPrice.toFixed(2)}`} label="Average Price" style={styles.card3} />
          <StatCard icon="👑" value={`$${stats.maxPrice.toFixed(2)}`} label="Most Expensive" 
            extra={stats.mostExpensiveProducts.map(p => p.name).join(', ')} style={styles.card4} />
        </Animated.View>

        {products.length > 0 && (
          <View style={styles.insightCard}>
            <Text style={styles.insightTitle}>💡 Quick Insights</Text>
            <View style={styles.insightItem}>
              <Text style={styles.insightDot}>•</Text>
              <Text style={styles.insightText}>
                You have {stats.totalProducts} {stats.totalProducts === 1 ? 'product' : 'products'} in your inventory
              </Text>
            </View>
            <View style={styles.insightItem}>
              <Text style={styles.insightDot}>•</Text>
              <Text style={styles.insightText}>
                Total inventory value: ${stats.totalPrice.toFixed(2)}
              </Text>
            </View>
            {stats.mostExpensiveProducts.length > 0 && (
              <View style={styles.insightItem}>
                <Text style={styles.insightDot}>•</Text>
                <Text style={styles.insightText}>
                  {stats.mostExpensiveProducts.length === 1 
                    ? `${stats.mostExpensiveProducts[0].name} is your premium product at $${stats.maxPrice.toFixed(2)}`
                    : `${stats.mostExpensiveProducts.length} products share the highest price of $${stats.maxPrice.toFixed(2)}: ${stats.mostExpensiveProducts.map(p => p.name).join(', ')}`
                  }
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

// ============================================
// STYLES
// ============================================
const styles = StyleSheet.create({
  // ========== CONTAINER ==========
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  
  // ========== HEADER ==========
  header: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
    backgroundColor: '#6366f1',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  loadingText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 5,
  },
  
  // ========== CONTENT ==========
  content: {
    padding: 20,
    marginTop: -20,
  },
  
  // ========== STATS GRID ==========
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  
  // ========== STAT CARDS ==========
  statCard: {
    width: '48%',
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  // Card colors
  card1: {
    backgroundColor: '#f472b6',
  },
  card2: {
    backgroundColor: '#3b82f6',
  },
  card3: {
    backgroundColor: '#10b981',
  },
  card4: {
    backgroundColor: '#f59e0b',
  },
  // Card content
  statIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '600',
  },
  statExtra: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 5,
    fontStyle: 'italic',
  },
  
  // ========== INSIGHTS ==========
  insightCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  insightTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  insightItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  insightDot: {
    fontSize: 20,
    color: '#667eea',
    marginRight: 10,
    marginTop: -2,
  },
  insightText: {
    flex: 1,
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  
  // ========== EMPTY STATE ==========
  emptyCard: {
    backgroundColor: '#fff',
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
});
