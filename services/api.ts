const BASE_URL = 'http://localhost:8000';

export interface Product {
  id: string;
  name: string;
  price: string;
  image?: string;
}

export const api = {
  async addProduct(name: string, price: string): Promise<Product> {
    try {
      const response = await fetch(`${BASE_URL}/add_product.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, price }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      return data;
    } catch (error) {
      console.error('Add product error:', error);
      throw error;
    }
  },

  async getProducts(): Promise<Product[]> {
    try {
      const response = await fetch(`${BASE_URL}/get_products.php`);
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Get products error:', error);
      throw error;
    }
  },

  async editProduct(id: string, name: string, price?: string): Promise<Product> {
    try {
      const response = await fetch(`${BASE_URL}/edit_product.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, name, price }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      return data;
    } catch (error) {
      console.error('Edit product error:', error);
      throw error;
    }
  },

  async deleteProduct(id: string): Promise<void> {
    try {
      const response = await fetch(`${BASE_URL}/delete_product.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Delete product error:', error);
      throw error;
    }
  },
};