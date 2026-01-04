// Firebase API Service - Replaces PHP Backend
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { Platform } from 'react-native';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { db, storage } from './firebase';

// Product Type
export interface Product {
  id: string;
  name: string;
  price: string;
  image?: string;
  displayId?: number;
}

export const firebaseApi = {
  // ========== ADD PRODUCT ==========
  async addProduct(name: string, price: string, imageUri?: string): Promise<Product> {
    try {
      let imageUrl = '';

      if (imageUri) {
        if (Platform.OS === 'web') {
          const response = await fetch(imageUri);
          const blob = await response.blob();
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          imageUrl = base64;
        } else {
          const manipResult = await manipulateAsync(imageUri, [], {
            compress: 0.5,
            format: SaveFormat.JPEG,
            base64: true,
          });
          if (manipResult.base64) {
            imageUrl = `data:image/jpeg;base64,${manipResult.base64}`;
          }
        }
      }

      const allProducts = await this.getProducts();
      const maxDisplayId = allProducts.length > 0 
        ? Math.max(...allProducts.map(p => p.displayId || 0))
        : 0;

      const docRef = await addDoc(collection(db, 'products'), {
        name,
        price,
        image: imageUrl,
        displayId: maxDisplayId + 1,
        createdAt: serverTimestamp()
      });

      return {
        id: docRef.id,
        name,
        price,
        image: imageUrl,
        displayId: maxDisplayId + 1
      };
    } catch (error) {
      throw error;
    }
  },

  async getProducts(): Promise<Product[]> {
    try {
      const querySnapshot = await getDocs(collection(db, 'products'));
      const products: Product[] = [];
      
      querySnapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data()
        } as Product);
      });

      return products.sort((a, b) => (b.displayId || 0) - (a.displayId || 0));
    } catch (error) {
      return [];
    }
  },

  // ========== EDIT PRODUCT ==========
  async editProduct(id: string, name: string, price: string): Promise<Product> {
    try {
      const productRef = doc(db, 'products', id);
      
      await updateDoc(productRef, {
        name,
        price,
        updatedAt: serverTimestamp()
      });

      // Get updated product
      const products = await this.getProducts();
      const updatedProduct = products.find(p => p.id === id);
      
      if (!updatedProduct) throw new Error('Product not found');
      
      return updatedProduct;
    } catch (error) {
      throw error;
    }
  },

  // ========== DELETE PRODUCT ==========
  async deleteProduct(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      throw error;
    }
  },
};
