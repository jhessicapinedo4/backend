// services/imageService.js
const axios = require('axios');

class ImageService {
  constructor() {
    this.picsumBaseUrl = 'https://picsum.photos';
    this.fakeStoreUrl = 'https://fakestoreapi.com/products';
  }

  async getRandomImageFromPicsum(width = 800, height = 600) {
    try {
      const imageId = Math.floor(Math.random() * 1000) + 1;
      return `${this.picsumBaseUrl}/id/${imageId}/${width}/${height}`;
    } catch (error) {
      console.error('Error obteniendo imagen de Picsum:', error);
      return `${this.picsumBaseUrl}/${width}/${height}?random=${Date.now()}`;
    }
  }

  async getFoodImageFromFakeStore() {
    try {
      const response = await axios.get(`${this.fakeStoreUrl}/1`);
      return response.data.image;
    } catch (error) {
      console.error('Error obteniendo imagen de FakeStore:', error);
      return await this.getRandomImageFromPicsum();
    }
  }

  async getProductImage() {
    // puedes alternar entre servicios si quieres más variedad
    return await this.getRandomImageFromPicsum();
  }
}

module.exports = new ImageService();
