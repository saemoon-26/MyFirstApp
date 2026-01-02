import React, { useEffect, useState } from "react";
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
import ImagePuzzle from '../../components/ImagePuzzle';
import { api, Product } from "../../services/api";
import { getFruitImage } from "../../utils/fruitImages";

const App = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [puzzleVisible, setPuzzleVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState({ uri: '', name: '' });

  const handleDelete = async (id: string) => {
    try {
      setLoading(true);
      await api.deleteProduct(id);
      setProducts(products.filter((item) => item.id !== id));
      Alert.alert('Success', 'Product deleted successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setNewName(product.name);
    setNewPrice(product.price.replace('$', ''));
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!newName.trim() || !newPrice.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      setLoading(true);
      const price = newPrice.startsWith('$') ? newPrice : `$${newPrice}`;
      const updatedProduct = await api.editProduct(selectedProduct!.id, newName, price);
      setProducts(
        products.map((p) =>
          p.id === selectedProduct!.id ? updatedProduct : p
        )
      );
      setEditModalVisible(false);
      Alert.alert('Success', 'Product updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (productName.trim() === "" || productPrice.trim() === "") {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    
    try {
      setLoading(true);
      const price = productPrice.startsWith("$") ? productPrice : `$${productPrice}`;
      const newProduct = await api.addProduct(productName, price);
      setProducts([newProduct, ...products]);
      setProductName("");
      setProductPrice("");
      
      setTimeout(() => {
        openImagePuzzle(getFruitImage(newProduct.name), newProduct.name);
      }, 500);
      
      Alert.alert('Success', 'Product added! Click image to play puzzle!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add product. Check your backend connection.');
      console.log('Add product error:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const fetchedProducts = await api.getProducts();
      setProducts(fetchedProducts);
    } catch (error) {
      console.log('Load products error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openImagePuzzle = (imageUri: string, imageName: string) => {
    setSelectedImage({ uri: imageUri, name: imageName });
    setPuzzleVisible(true);
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.card}>
      <TouchableOpacity 
        style={styles.imageContainer}
        onPress={() => openImagePuzzle(getFruitImage(item.name), item.name)}
      >
        <Image
          source={{ uri: getFruitImage(item.name) }}
          style={styles.image}
        />
        <View style={styles.puzzleIndicator}>
          <Text style={styles.puzzleText}>🧩</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.productInfo}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>{item.price}</Text>
        <Text style={styles.idText}>ID: {item.id}</Text>
        
        <View style={styles.btnContainer}>
          <TouchableOpacity
            style={[styles.editBtn, loading && styles.disabledBtn]}
            onPress={() => openEditModal(item)}
            disabled={loading}
          >
            <Text style={styles.btnText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteBtn, loading && styles.disabledBtn]}
            onPress={() => handleDelete(item.id)}
            disabled={loading}
          >
            <Text style={styles.btnText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Product Manager</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Product Name Hy"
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
        <TouchableOpacity 
          style={[styles.addBtn, loading && styles.disabledBtn]} 
          onPress={handleAddProduct}
          disabled={loading}
        >
          <Text style={styles.addBtnText}>{loading ? 'Adding...' : 'Add Product'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No products found. Add some products!</Text>
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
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
          </View>
        </View>
      </Modal>

      <ImagePuzzle
        visible={puzzleVisible}
        imageUri={selectedImage.uri}
        imageName={selectedImage.name}
        onClose={() => setPuzzleVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  inputContainer: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: "row",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  imageContainer: {
    position: 'relative',
    marginRight: 15,
  },
  puzzleIndicator: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  puzzleText: {
    fontSize: 12,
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
});

export default App;