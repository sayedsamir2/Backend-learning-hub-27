
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';

import { ProductsService } from './products.service.js';
import { error, log } from 'console';
import { CreateProductDTO } from './DTOs/create-product-dto.js';
import { UpdateProduct } from './DTOs/Update-producr-dto.js';

type productsType = {
  id: number;
  title: string;
  price: number;
};

@Controller('products')
export class ProductsController {

  constructor(private readonly productsService: ProductsService) {}

  private products: productsType[] = [
    { id: 1, title: "book", price: 100 },
    { id: 2, title: "pen", price: 30 },
    { id: 3, title: "laptop", price: 500 },
  ];

  // Create Product
  @Post('/api/createProduct')
  CreateProduct(@Body() body: CreateProductDTO) {
return this.productsService.Create(body)
  }

  // Get All Products
  @Get('/api/Products')
  getProducts() {
    return this.productsService.getProds()
  }

  // Get Product By ID
  @Get('/api/Product/:id')
  getProduct(@Param("id") id: string) {
    return this.productsService.getProd(id)
  }

  // Search Product By Title
  @Get('api/SearchProduct')
  SearchProduct(@Query("title") title: string) {
    return this.productsService.Search(title)
  }

  // Update Product
  @Put('/api/UpdateProduct/:id')
  UpdateProduct(
    @Param("id") id: string,
    @Body() body: UpdateProduct
  ) {
    return this.productsService.Update(id,body)
  }

  // Delete Product
  @Delete('/api/DeleteProduct/:id')
  DeleteProduct(@Param("id") id: string) {
      return this.productsService.Delete(id)

  }
}
