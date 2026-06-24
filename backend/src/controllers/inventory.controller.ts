import { Response } from 'express';
import { prisma } from '../config/db';

export class InventoryController {
  /**
   * Modifies catalog quantities and logs operations
   */
  static async adjustStock(req: any, res: Response) {
    try {
      const adminId = req.user.id;
      const { productId, campus, quantityChanged, type } = req.body; // type: RESTOCK, ADJUSTMENT

      if (!productId || !campus || quantityChanged === undefined || !type) {
        return res.status(400).json({ message: 'productId, campus, quantityChanged, and type are required' });
      }

      const product = await prisma.product.findUnique({ where: { id: productId } });
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      const delta = parseInt(quantityChanged);
      const newStock = Math.max(0, product.stock + delta);

      // Perform atomic database update and log creation
      const updatedProduct = await prisma.$transaction(async (tx) => {
        const prod = await tx.product.update({
          where: { id: productId },
          data: { stock: newStock }
        });

        await tx.inventoryLog.create({
          data: {
            productId,
            campus,
            quantityChanged: delta,
            type,
            adminId
          }
        });

        return prod;
      });

      return res.status(200).json({
        message: 'Stock adjusted successfully',
        stock: updatedProduct.stock,
        product: updatedProduct
      });
    } catch (error: any) {
      console.error('Adjust stock error:', error);
      return res.status(500).json({ message: 'Failed to adjust stock', error: error.message });
    }
  }

  /**
   * Retrieves transaction sheets of all stock corrections
   */
  static async getInventoryLogs(req: any, res: Response) {
    try {
      const logs = await prisma.inventoryLog.findMany({
        include: {
          product: { select: { title: true, SKU: true } },
          admin: { select: { name: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json(logs);
    } catch (error: any) {
      console.error('Fetch logs error:', error);
      return res.status(500).json({ message: 'Failed to fetch inventory logs', error: error.message });
    }
  }
}
