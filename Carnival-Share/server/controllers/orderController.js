import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { isValidObjectIdString } from '../utils/validators.js';

const VALID_PAYMENT_METHODS = ['MOCK_CARD', 'MOCK_UPI', 'COD'];
const VALID_ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const PROHIBITED_CARD_FIELDS = [
  'cardNumber',
  'card_number',
  'cvv',
  'cvc',
  'expiry',
  'expMonth',
  'expYear',
];

const restoreOrderStock = async (itemsSnapshot = []) => {
  for (const item of itemsSnapshot) {
    if (item.productId && item.quantity > 0) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }
  }
};

const computeOrderTotals = (cartItems) => {
  const rawSubtotal = cartItems.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );
  const subtotal = Math.round(rawSubtotal * 100) / 100;
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = Math.round((subtotal + shipping + tax) * 100) / 100;

  return { subtotal, shipping, tax, grandTotal };
};

/**
 * POST /api/orders
 * Validate cart stock, compute server-side totals, simulate payment, and create immutable order.
 */
export const createOrder = async (req, res, next) => {
  try {
    const body = req.body || {};

    if (PROHIBITED_CARD_FIELDS.some((field) => Object.prototype.hasOwnProperty.call(body, field))) {
      return next(
        new AppError(
          'Real card details must not be sent; use simulated paymentMethod enum only',
          400
        )
      );
    }

    const { addressId, paymentMethod, simulateSuccess = true } = body;

    if (!isValidObjectIdString(addressId)) {
      return next(new AppError('Valid addressId is required', 400));
    }
    if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
      return next(
        new AppError(
          `Invalid paymentMethod; must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`,
          400
        )
      );
    }
    if (typeof simulateSuccess !== 'boolean') {
      return next(new AppError('simulateSuccess must be a boolean', 400));
    }

    const address = await Address.findById(addressId.trim());
    if (!address) {
      return next(new AppError('Delivery address not found', 404));
    }
    if (address.userId.toString() !== req.user._id.toString()) {
      return next(
        new AppError('Forbidden: You do not own this delivery address', 403)
      );
    }

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return next(new AppError('Cannot place order with an empty cart', 400));
    }

    // Pre-check every cart item before deducting any stock
    for (const item of cart.items) {
      if (!item.productId || item.productId.status !== 'active') {
        const missingName = item.productId?.name || 'One or more products';
        return next(
          new AppError(`${missingName} is no longer available for purchase`, 400)
        );
      }
      if (item.productId.stock < item.quantity) {
        return next(
          new AppError(
            `Insufficient stock for ${item.productId.name}. Available: ${item.productId.stock}`,
            400
          )
        );
      }
    }

    const totals = computeOrderTotals(cart.items);

    const addressSnapshot = {
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    };

    const itemsSnapshot = cart.items.map((item) => {
      const snapshotVariant = {};
      if (item.variant?.size) snapshotVariant.size = item.variant.size;
      if (item.variant?.color) snapshotVariant.color = item.variant.color;

      return {
        productId: item.productId._id,
        name: item.productId.name,
        price: item.productId.price,
        ...(Object.keys(snapshotVariant).length > 0 && { variant: snapshotVariant }),
        quantity: item.quantity,
      };
    });

    if (simulateSuccess === false) {
      const failedOrder = await Order.create({
        userId: req.user._id,
        addressSnapshot,
        itemsSnapshot,
        totals,
        paymentMethod,
        paymentStatus: 'failed',
        orderStatus: 'Cancelled',
      });

      return res.status(201).json({
        success: true,
        paymentSimulated: true,
        data: failedOrder,
      });
    }

    // Atomic conditional stock deduction with rollback on concurrent conflict
    const deducted = [];
    for (const item of cart.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.productId._id,
          status: 'active',
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        await restoreOrderStock(deducted);
        return next(
          new AppError(
            `Insufficient stock for ${item.productId.name} during checkout`,
            400
          )
        );
      }

      deducted.push({
        productId: item.productId._id,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      userId: req.user._id,
      addressSnapshot,
      itemsSnapshot,
      totals,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
      orderStatus: 'Placed',
    });

    cart.items = [];
    await cart.save();

    return res.status(201).json({
      success: true,
      paymentSimulated: true,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders/my
 * Customer; return authenticated user's orders sorted newest first.
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders/admin/stats
 * Admin only; return store revenue, order breakdowns, low stock alerts, and recent orders.
 */
export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalOrders,
      revenueResult,
      statusAggregation,
      totalProducts,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        {
          $match: {
            orderStatus: { $ne: 'Cancelled' },
            paymentStatus: 'paid',
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$totals.grandTotal' },
          },
        },
      ]),
      Order.aggregate([
        {
          $group: {
            _id: '$orderStatus',
            count: { $sum: 1 },
          },
        },
      ]),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 5 } })
        .select('name stock status price categoryId')
        .sort({ stock: 1 }),
      Order.find()
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const ordersByStatus = VALID_ORDER_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    for (const row of statusAggregation) {
      if (row._id && Object.prototype.hasOwnProperty.call(ordersByStatus, row._id)) {
        ordersByStatus[row._id] = row.count;
      }
    }

    const totalRevenue =
      revenueResult.length > 0
        ? Math.round(revenueResult[0].total * 100) / 100
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        ordersByStatus,
        totalProducts,
        lowStockProducts,
        recentOrders,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders
 * Admin only; return all store orders with optional ?status= filter.
 */
export const getAllOrders = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      if (!VALID_ORDER_STATUSES.includes(req.query.status)) {
        return next(
          new AppError(
            `Invalid status filter; must be one of: ${VALID_ORDER_STATUSES.join(', ')}`,
            400
          )
        );
      }
      filter.orderStatus = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/orders/:id
 * Owner or Admin; return single order details.
 */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    const ownerId = order.userId?._id ? order.userId._id.toString() : order.userId.toString();
    if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Forbidden: You do not have access to this order', 403));
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/orders/:id/cancel
 * Owner or Admin; cancel Placed/Confirmed order, refund paid orders, and restore stock.
 */
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (order.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return next(new AppError('Forbidden: You do not have permission to cancel this order', 403));
    }

    if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
      return next(
        new AppError(`Cannot cancel order in '${order.orderStatus}' status`, 400)
      );
    }

    order.orderStatus = 'Cancelled';
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    await order.save();
    await restoreOrderStock(order.itemsSnapshot);

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/orders/:id/status
 * Admin only; advance or update order status with stock restoration & COD settlement rules.
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body || {};
    if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
      return next(
        new AppError(
          `Invalid orderStatus; must be one of: ${VALID_ORDER_STATUSES.join(', ')}`,
          400
        )
      );
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    const previousStatus = order.orderStatus;
    if (orderStatus === 'Cancelled' && previousStatus !== 'Cancelled') {
      await restoreOrderStock(order.itemsSnapshot);
      if (order.paymentStatus === 'paid') {
        order.paymentStatus = 'refunded';
      }
    }

    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'paid';
    }

    order.orderStatus = orderStatus;
    await order.save();
    await order.populate('userId', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};
