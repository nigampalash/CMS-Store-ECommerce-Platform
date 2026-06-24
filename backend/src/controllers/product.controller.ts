import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { redisClient } from '../config/redis';

export class ProductController {
  /**
   * Fetches products based on filters: category, campus, gender, size, classRange, search query
   */
  static async getProducts(req: Request, res: Response) {
    try {
      const { category, campus, gender, size, classRange, minPrice, maxPrice, search } = req.query;

      // Construct a cache key based on query parameters
      const cacheKey = `products:${JSON.stringify(req.query)}`;

      // Try fetching from Redis cache first
      if (redisClient.isReady) {
        const cachedData = await redisClient.get(cacheKey);
        if (cachedData) {
          console.log('[REDIS] Serving products from cache');
          return res.status(200).json(JSON.parse(cachedData));
        }
      }

      // Build Prisma database query filters
      const whereClause: any = {};

      if (category) {
        whereClause.category = { slug: String(category) };
      }

      if (campus) {
        whereClause.campus = String(campus);
      }

      if (gender) {
        whereClause.gender = String(gender).toUpperCase() as Gender;
      }

      if (size) {
        whereClause.size = String(size);
      }

      if (classRange) {
        whereClause.classRange = String(classRange);
      }

      if (minPrice || maxPrice) {
        whereClause.price = {};
        if (minPrice) whereClause.price.gte = parseFloat(String(minPrice));
        if (maxPrice) whereClause.price.lte = parseFloat(String(maxPrice));
      }

      if (search) {
        whereClause.OR = [
          { title: { contains: String(search), mode: 'insensitive' } },
          { description: { contains: String(search), mode: 'insensitive' } },
          { SKU: { contains: String(search), mode: 'insensitive' } }
        ];
      }

      const products = await prisma.product.findMany({
        where: whereClause,
        include: { category: true },
        orderBy: { createdAt: 'desc' }
      });

      const formattedProducts = products.map(p => ({
        ...p,
        imageUrls: p.imageUrls ? p.imageUrls.split(',') : []
      }));

      // Cache the result in Redis for 5 minutes
      if (redisClient.isReady) {
        await redisClient.set(cacheKey, JSON.stringify(formattedProducts), { EX: 300 });
      }

      return res.status(200).json(formattedProducts);
    } catch (error: any) {
      console.error('Fetch products error:', error);
      return res.status(500).json({ message: 'Failed to fetch products', error: error.message });
    }
  }

  /**
   * Retrieves single product details including customer ratings
   */
  static async getProductById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const product = await prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
          reviews: {
            include: {
              user: { select: { name: true } }
            }
          }
        }
      });

      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      const formattedProduct = {
        ...product,
        imageUrls: product.imageUrls ? product.imageUrls.split(',') : []
      };

      return res.status(200).json(formattedProduct);
    } catch (error: any) {
      console.error('Fetch product by ID error:', error);
      return res.status(500).json({ message: 'Failed to fetch product details', error: error.message });
    }
  }

  /**
   * Adds a new product to the central catalog (Super Admin only)
   */
  static async createProduct(req: Request, res: Response) {
    try {
      const { title, description, price, imageUrls, stock, SKU, size, gender, classRange, campus, categorySlug } = req.body;

      if (!title || !price || !SKU || !categorySlug) {
        return res.status(400).json({ message: 'Title, price, SKU, and categorySlug are required' });
      }

      const category = await prisma.category.findUnique({ where: { slug: categorySlug } });
      if (!category) {
        return res.status(404).json({ message: 'Specified category not found' });
      }

      const existingProduct = await prisma.product.findUnique({ where: { SKU } });
      if (existingProduct) {
        return res.status(400).json({ message: 'Product with this SKU already exists' });
      }

      const product = await prisma.product.create({
        data: {
          title,
          description: description || '',
          price: parseFloat(price),
          imageUrls: Array.isArray(imageUrls) ? imageUrls.join(',') : '',
          stock: parseInt(stock) || 0,
          SKU,
          size: size || null,
          gender: (gender || 'UNISEX').toUpperCase() as Gender,
          classRange: classRange || null,
          campus: campus || null,
          categoryId: category.id
        }
      });

      const formattedProduct = {
        ...product,
        imageUrls: product.imageUrls ? product.imageUrls.split(',') : []
      };

      // Clear product cache
      if (redisClient.isReady) {
        const keys = await redisClient.keys('products:*');
        if (keys.length > 0) await redisClient.del(keys);
      }

      return res.status(201).json({ message: 'Product created successfully', product: formattedProduct });
    } catch (error: any) {
      console.error('Create product error:', error);
      return res.status(500).json({ message: 'Failed to create product', error: error.message });
    }
  }

  /**
   * Updates an existing product (Super Admin / Campus Admin)
   */
  static async updateProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { title, description, price, imageUrls, stock, SKU, size, gender, classRange, campus } = req.body;

      const existingProduct = await prisma.product.findUnique({ where: { id } });
      if (!existingProduct) {
        return res.status(404).json({ message: 'Product not found' });
      }

      const updatedProduct = await prisma.product.update({
        where: { id },
        data: {
          title: title || existingProduct.title,
          description: description !== undefined ? description : existingProduct.description,
          price: price !== undefined ? parseFloat(price) : existingProduct.price,
          imageUrls: Array.isArray(imageUrls) ? imageUrls.join(',') : existingProduct.imageUrls,
          stock: stock !== undefined ? parseInt(stock) : existingProduct.stock,
          SKU: SKU || existingProduct.SKU,
          size: size !== undefined ? size : existingProduct.size,
          gender: gender ? (gender.toUpperCase() as Gender) : existingProduct.gender,
          classRange: classRange !== undefined ? classRange : existingProduct.classRange,
          campus: campus !== undefined ? campus : existingProduct.campus
        }
      });

      const formattedUpdatedProduct = {
        ...updatedProduct,
        imageUrls: updatedProduct.imageUrls ? updatedProduct.imageUrls.split(',') : []
      };

      // Clear cache
      if (redisClient.isReady) {
        const keys = await redisClient.keys('products:*');
        if (keys.length > 0) await redisClient.del(keys);
      }

      return res.status(200).json({ message: 'Product updated successfully', product: formattedUpdatedProduct });
    } catch (error: any) {
      console.error('Update product error:', error);
      return res.status(500).json({ message: 'Failed to update product', error: error.message });
    }
  }

  /**
   * Removes a product entry from the system (Super Admin only)
   */
  static async deleteProduct(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const product = await prisma.product.findUnique({ where: { id } });
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      await prisma.product.delete({ where: { id } });

      // Clear cache
      if (redisClient.isReady) {
        const keys = await redisClient.keys('products:*');
        if (keys.length > 0) await redisClient.del(keys);
      }

      return res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error: any) {
      console.error('Delete product error:', error);
      return res.status(500).json({ message: 'Failed to delete product', error: error.message });
    }
  }

  /**
   * Fetches all registered categories
   */
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await prisma.category.findMany({
        orderBy: { name: 'asc' }
      });
      return res.status(200).json(categories);
    } catch (error: any) {
      console.error('Fetch categories error:', error);
      return res.status(500).json({ message: 'Failed to fetch categories', error: error.message });
    }
  }
}
