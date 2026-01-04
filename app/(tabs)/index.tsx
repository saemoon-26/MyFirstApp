import React, { useEffect, useState, useCallback, useMemo, memo } from "react";
import {
  Alert,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { 
  FadeInDown, 
  FadeOutUp, 
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';
import * as ImagePicker from 'expo-image-picker';
import { firebaseApi as api, Product } from "../../services/firebaseApi";
import { AnimatedTouchable, RotatingDashedBorder } from '../../components/Animations';

const ProductCard = memo(({ item, loading, onEdit, onDelete, index }: {
  item: Product;
  loading: boolean;
  onEdit: (item: Product) => void;
  onDelete: (id: string) => void;
  index: number;
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()}
      exiting={FadeOutUp.springify()}
      layout={Layout.springify()}
      style={animatedStyle}
    >
      <View style={styles.card}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.noImageBox]}>
            <Text style={styles.noImageText}>📷</Text>
          </View>
        )}
        <View style={styles.productInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.price}>{item.price}</Text>
          <Text style={styles.idText}>ID: {item.displayId || item.id}</Text>
          <View style={styles.btnContainer}>
            <AnimatedTouchable
              style={[styles.editBtn, loading && styles.disabledBtn]}
              onPress={() => onEdit(item)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={loading}
            >
              <Text style={styles.btnText}>Edit</Text>
            </AnimatedTouchable>
            <AnimatedTouchable
              style={[styles.deleteBtn, loading && styles.disabledBtn]}
              onPress={() => onDelete(item.id)}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              disabled={loading}
            >
              <Text style={styles.btnText}>Delete</Text>
            </AnimatedTouchable>
          </View>
        </View>
      </View>
    </Animated.View>
  );
});

const EmptyList = memo(() => (
  <Text style={styles.emptyText}>No products found. Add some products!</Text>
));

const keyExtractor = (item: Product) => item.id;
const listContentStyle = { paddingBottom: 20 };

const App = () => {
  // ========== STATE MANAGEMENT ==========
  // Product data
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Edit modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  
  // Add product form states
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productImage, setProductImage] = useState<string | null>(null);
  
  // Filter & Sort states
  const [sortBy, setSortBy] = useState<'name' | 'price-low' | 'price-high' | 'none'>('none');
  const [priceFilter, setPriceFilter] = useState<'all' | 'low' | 'mid' | 'high'>('all');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  const pickImage = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setProductImage(result.assets[0].uri);
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      setLoading(true);
      await api.deleteProduct(id);
      setProducts(prev => prev.filter(item => item.id !== id));
      Alert.alert('Success', 'Product deleted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to delete product');
    } finally {
      setLoading(false);
    }
  }, []);

  const openEditModal = useCallback((product: Product) => {
    setSelectedProduct(product);
    setNewName(product.name);
    setNewPrice(product.price.replace('$', ''));
    setEditModalVisible(true);
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!newName.trim() || !newPrice.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      setLoading(true);
      const price = newPrice.startsWith('$') ? newPrice : `$${newPrice}`;
      const updatedProduct = await api.editProduct(selectedProduct!.id, newName, price);
      setProducts(prev => prev.map(p => p.id === selectedProduct!.id ? updatedProduct : p));
      setEditModalVisible(false);
      Alert.alert('Success', 'Product updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update product');
    } finally {
      setLoading(false);
    }
  }, [newName, newPrice, selectedProduct]);

  const handleAddProduct = useCallback(async () => {
    if (!productName.trim() || !productPrice.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      setLoading(true);
      const price = productPrice.startsWith("$") ? productPrice : `$${productPrice}`;
      await api.addProduct(productName, price, productImage || undefined);
      setProductName("");
      setProductPrice("");
      setProductImage(null);
      await loadProducts();
      Alert.alert('Success', 'Product added successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add product');
    } finally {
      setLoading(false);
    }
  }, [productName, productPrice, productImage]);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedProducts = await api.getProducts();
      setProducts(fetchedProducts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];
    if (priceFilter !== 'all') {
      filtered = filtered.filter(p => {
        const price = parseFloat(p.price.replace('$', ''));
        if (priceFilter === 'low') return price < 5;
        if (priceFilter === 'mid') return price >= 5 && price <= 15;
        if (priceFilter === 'high') return price > 15;
        return true;
      });
    }
    if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'price-low') {
      filtered.sort((a, b) => parseFloat(a.price.replace('$', '')) - parseFloat(b.price.replace('$', '')));
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => parseFloat(b.price.replace('$', '')) - parseFloat(a.price.replace('$', '')));
    }
    return filtered;
  }, [products, priceFilter, sortBy]);

  const sortLabel = useMemo(() => {
    if (sortBy === 'none') return 'No Filter';
    if (sortBy === 'name') return 'Name (A-Z)';
    if (sortBy === 'price-low') return 'Price: Low to High';
    return 'Price: High to Low';
  }, [sortBy]);

  const filterLabel = useMemo(() => {
    if (priceFilter === 'all') return 'All Prices';
    if (priceFilter === 'low') return 'Under $5';
    if (priceFilter === 'mid') return '$5 - $15';
    return 'Over $15';
  }, [priceFilter]);

  const renderItem = useCallback(({ item, index }: { item: Product; index: number }) => (
    <ProductCard 
      item={item} 
      loading={loading} 
      onEdit={openEditModal} 
      onDelete={handleDelete}
      index={index}
    />
  ), [loading, openEditModal, handleDelete]);

  // ========== MAIN UI ==========
  return (
    <View style={styles.container}>
      <Animated.Text 
        entering={FadeInDown.duration(600).springify()}
        style={styles.title}
      >
        Product Manager
      </Animated.Text>

      <Animated.View 
        entering={FadeInDown.delay(200).springify()}
        style={styles.inputContainer}
      >
        <AnimatedTouchable style={styles.imagePickerBtn} onPress={pickImage}>
          <RotatingDashedBorder />
          {productImage ? (
            <Image source={{ uri: productImage }} style={styles.previewImage} />
          ) : (
            <Text style={styles.imagePickerText}>📷 Pick Image</Text>
          )}
        </AnimatedTouchable>
        
        <TextInput
          style={styles.input}
          placeholder="Product Name"
          value={productName}
          onChangeText={setProductName}
        />
        <TextInput
          style={styles.input}
          placeholder="Price (e.g. 1.50)"
          value={productPrice}
          onChangeText={setProductPrice}
          keyboardType="numeric"
        />
        <AnimatedTouchable
          style={[styles.addBtn, loading && styles.disabledBtn]} 
          onPress={handleAddProduct}
          disabled={loading}
        >
          <Text style={styles.addBtnText}>{loading ? 'Adding...' : '✨ Add Product'}</Text>
        </AnimatedTouchable>
      </Animated.View>

      <Animated.View 
        entering={FadeInDown.delay(400).springify()}
        style={styles.filterContainer}
      >
        <View style={styles.dropdownRow}>
          <View style={styles.dropdownWrapper}>
            <TouchableOpacity 
              style={styles.dropdown}
              onPress={() => setShowFilterDropdown(!showFilterDropdown)}
            >
              <Text style={styles.dropdownLabel}>💰 {filterLabel}</Text>
              <Text style={styles.dropdownArrow}>{showFilterDropdown ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showFilterDropdown && (
              <View style={styles.dropdownMenu}>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setPriceFilter('all'); setShowFilterDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>All Prices</Text>
                  {priceFilter === 'all' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setPriceFilter('low'); setShowFilterDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>Under $5</Text>
                  {priceFilter === 'low' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setPriceFilter('mid'); setShowFilterDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>$5 - $15</Text>
                  {priceFilter === 'mid' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setPriceFilter('high'); setShowFilterDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>Over $15</Text>
                  {priceFilter === 'high' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.dropdownWrapper}>
            <TouchableOpacity 
              style={styles.dropdown}
              onPress={() => setShowSortDropdown(!showSortDropdown)}
            >
              <Text style={styles.dropdownLabel}>🔄 {sortLabel}</Text>
              <Text style={styles.dropdownArrow}>{showSortDropdown ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showSortDropdown && (
              <View style={styles.dropdownMenu}>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setSortBy('none'); setShowSortDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>No filter</Text>
                  {sortBy === 'none' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setSortBy('name'); setShowSortDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>Name (A-Z)</Text>
                  {sortBy === 'name' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setSortBy('price-low'); setShowSortDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>Price: Low to High</Text>
                  {sortBy === 'price-low' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.dropdownItem}
                  onPress={() => { setSortBy('price-high'); setShowSortDropdown(false); }}
                >
                  <Text style={styles.dropdownItemText}>Price: High to Low</Text>
                  {sortBy === 'price-high' && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Animated.View>

      <FlatList
        data={filteredAndSortedProducts}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={listContentStyle}
        ListEmptyComponent={EmptyList}
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <Animated.View 
            entering={FadeInDown.springify()}
            style={styles.modalContainer}
          >
            <Text style={styles.modalTitle}>Edit Product</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="Enter product name"
            />
            <TextInput
              style={styles.input}
              value={newPrice}
              onChangeText={setNewPrice}
              placeholder="Enter price (e.g. 1.50)"
              keyboardType="numeric"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.saveBtn} 
                onPress={handleSaveEdit}
                disabled={loading}
              >
                <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={() => setEditModalVisible(false)}
                disabled={loading}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

// ============================================
// STYLES
// ============================================
const styles = StyleSheet.create({
  // ========== CONTAINER ==========

  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  
  // ========== HEADER ==========
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 8,
    marginHorizontal: 16,
    textAlign: "center",
    color: "#333",
  },
  
  // ========== ADD PRODUCT FORM ==========
  inputContainer: {
    backgroundColor: "#fff",
    padding: 12,
    marginHorizontal: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 3,
    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
  },
  imagePickerBtn: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    padding: 15,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 0,
    position: "relative",
    overflow: "hidden",
  },
  imagePickerText: {
    fontSize: 16,
    color: "#007bff",
    fontWeight: "600",
    zIndex: 1,
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    zIndex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  addBtn: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  
  // ========== PRODUCT CARD ==========
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    marginHorizontal: 16,
    borderRadius: 10,
    elevation: 3,
    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
    flexDirection: "row",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    marginRight: 15,
  },
  noImageBox: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  noImageText: {
    fontSize: 32,
  },
  productInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  price: {
    fontSize: 16,
    color: "#007bff",
    fontWeight: "600",
    marginBottom: 5,
  },
  idText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
  },
  btnContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  editBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginRight: 5,
  },
  deleteBtn: {
    backgroundColor: "#dc3545",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    marginLeft: 5,
  },
  btnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  
  // ========== BUTTON STATES ==========
  disabledBtn: {
    opacity: 0.5,
  },
  emptyText: {
    textAlign: "center",
    fontSize: 16,
    color: "#666",
    marginTop: 50,
    fontStyle: "italic",
  },
  
  // ========== EDIT MODAL ==========
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  saveBtn: {
    backgroundColor: "#28a745",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    flex: 0.45,
  },
  cancelBtn: {
    backgroundColor: "#6c757d",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 5,
    flex: 0.45,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  cancelBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  
  // ========== FILTER & SORT ==========
  filterContainer: {
    backgroundColor: "#fff",
    padding: 10,
    marginHorizontal: 16,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 3,
    boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.1)",
    zIndex: 100,
  },
  dropdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    zIndex: 100,
  },
  dropdownWrapper: {
    flex: 1,
    zIndex: 100,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dropdownLabel: {
    fontSize: 14,
    color: "#333",
    fontWeight: "600",
    flex: 1,
  },
  dropdownArrow: {
    fontSize: 12,
    color: "#666",
    marginLeft: 5,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 10,
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.3)",
    zIndex: 9999,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownItemText: {
    fontSize: 14,
    color: "#333",
  },
  checkmark: {
    fontSize: 16,
    color: "#28a745",
    fontWeight: "bold",
  },
});

export default App;
