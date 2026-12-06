import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateProduct } from './DTOs/Update-producr-dto.js';
import { CreateProductDTO } from './DTOs/create-product-dto.js';
type productsType = {
  id: number;
  title: string;
  price: number;
};
@Injectable()
export class ProductsService {
  private products: productsType[] = [
    { id: 1, title: "book", price: 100 },
    { id: 2, title: "pen", price: 30 },
    { id: 3, title: "laptop", price: 500 },
  ];

  Create({ title,price} : CreateProductDTO) {
    const newProduct: productsType = {
      id: this.products.length + 1,
      title,
      price
    };

    this.products.push(newProduct);
    return newProduct;
  }

  getProds() {
    return this.products;
  }

  // Get Product By ID

  getProd( id: string) {
    const product = this.products.find(p => p.id === parseInt(id));

    if (!product)
      throw new NotFoundException("Product not found");

    return product;
  }

  // Search Product By Title
  
  Search(title: string) {
    const product = this.products.filter(p =>
      p.title.toLowerCase().includes(title.toLowerCase())
    );

    return product;
  }

  // Update Product
 
  Update(
id: string,
UpdateProductDto : UpdateProduct
  ) {
    const product = this.products.find(p => p.id === parseInt(id));

    if (!product)
      throw new NotFoundException("Product not found");

    console.log( UpdateProductDto );
    return { message: "product updated" };
  }

  // Delete Product
  Delete(id: string) {
    const product = this.products.find(p => p.id === parseInt(id));

    if (!product)
      throw new NotFoundException("Product not found");

    return { message: "product Deleted" };
  }
}
