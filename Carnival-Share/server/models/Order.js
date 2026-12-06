import mongoose from 'mongoose';

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    name: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      min: 0,
    },
    variant: {
      type: Object,
    },
    quantity: {
      type: Number,
      min: 1,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    addressSnapshot: {
      type: Object,
      required: [true, 'Address snapshot is required'],
    },
    itemsSnapshot: [orderItemSnapshotSchema],
    totals: {
      subtotal: { type: Number, min: 0, default: 0 },
      shipping: { type: Number, min: 0, default: 0 },
      tax: { type: Number, min: 0, default: 0 },
      grandTotal: { type: Number, min: 0, default: 0 },
    },
    paymentMethod: {
      type: String,
      enum: ['MOCK_CARD', 'MOCK_UPI', 'COD'],
      default: 'MOCK_CARD',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    orderStatus: {
      type: String,
      enum: ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);

export default Order;
