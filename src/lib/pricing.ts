export const TAX_RATE = 0.18; // 18% GST
export const FREE_SHIPPING_THRESHOLD = 5000; // ₹5,000
export const FLAT_SHIPPING_FEE = 299; // ₹299

export interface CouponInput {
  code: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isActive: boolean;
  expiresAt: Date | null;
  usedCount: number;
  usageLimit: number;
}

export interface PriceBreakdown {
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: CouponInput | null
): { valid: boolean; discount: number; message?: string } {
  if (!coupon) return { valid: true, discount: 0 };
  if (!coupon.isActive) {
    return { valid: false, discount: 0, message: "This coupon is no longer active." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, discount: 0, message: "This coupon has expired." };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discount: 0, message: "This coupon has reached its usage limit." };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum order of ${formatINR(coupon.minOrderAmount)} required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === "PERCENT") {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    discount = coupon.discountValue;
  }

  discount = Math.min(discount, subtotal);
  return { valid: true, discount };
}

export function calculateOrderTotals(subtotal: number, discountAmount = 0): PriceBreakdown {
  const safeSubtotal = Math.max(0, Math.round(subtotal));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, Math.round(discountAmount)));
  const taxableAmount = safeSubtotal - safeDiscount;
  const taxAmount = Math.round(taxableAmount * TAX_RATE);
  const shippingAmount =
    safeSubtotal === 0 || taxableAmount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const totalAmount = taxableAmount + taxAmount + shippingAmount;

  return {
    subtotal: safeSubtotal,
    discountAmount: safeDiscount,
    taxableAmount,
    taxAmount,
    shippingAmount,
    totalAmount,
  };
}

export function getDiscountPercent(basePrice: number, discountPrice: number | null): number {
  if (!discountPrice || discountPrice >= basePrice || basePrice <= 0) return 0;
  return Math.round(((basePrice - discountPrice) / basePrice) * 100);
}
