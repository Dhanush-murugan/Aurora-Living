import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address"),
  phone: z.string().trim().min(8).max(20).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default("Home"),
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(5).max(12),
  country: z.string().trim().default("India"),
  isDefault: z.boolean().optional().default(false),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
});

export const checkoutSchema = z.object({
  email: z.string().trim().email("Valid email required for order confirmation"),
  shippingName: z.string().trim().min(2, "Full name is required"),
  shippingPhone: z.string().trim().min(8, "Valid phone number is required"),
  shippingLine1: z.string().trim().min(3, "Street address is required"),
  shippingLine2: z.string().trim().optional().or(z.literal("")),
  shippingCity: z.string().trim().min(2, "City is required"),
  shippingState: z.string().trim().min(2, "State is required"),
  shippingPostal: z.string().trim().min(5, "PIN code is required"),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
  paymentMethod: z.enum(["RAZORPAY", "COD"]),
  couponCode: z.string().trim().optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1, "Your cart is empty"),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  outcome: z.enum(["SUCCESS", "FAILED"]),
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  paymentChannel: z.enum(["UPI", "CARD", "NETBANKING"]).optional(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(100),
  comment: z.string().trim().min(10).max(1000),
  userName: z.string().trim().min(2).max(80).optional(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email required"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(4000),
  materials: z.string().trim().min(2).max(400),
  dimensions: z.string().trim().min(2).max(300),
  careInstructions: z.string().trim().min(2).max(500),
  categoryId: z.string().min(1),
  basePrice: z.number().int().min(100),
  discountPrice: z.number().int().min(0).nullable().optional(),
  isBestSeller: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  isExclusive: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt: z.string().default("Aurora Living product"),
      })
    )
    .min(1, "At least one product image is required"),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        sku: z.string().min(2),
        size: z.string().min(1),
        colorName: z.string().min(1),
        colorHex: z.string().min(4),
        price: z.number().int().min(100),
        stock: z.number().int().min(0),
      })
    )
    .min(1, "At least one product variant is required"),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()),
  description: z.string().trim().min(3).max(200),
  discountType: z.enum(["PERCENT", "FIXED"]),
  discountValue: z.number().int().min(1),
  minOrderAmount: z.number().int().min(0).default(0),
  maxDiscount: z.number().int().min(0).nullable().optional(),
  usageLimit: z.number().int().min(1).default(100),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

export const adminBannerSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().min(2).max(300),
  ctaLabel: z.string().trim().min(2).max(40),
  ctaHref: z.string().trim().min(1).max(200),
  imageUrl: z.string().trim().min(1).max(400),
  placement: z.enum(["HERO", "PROMO", "COLLECTION"]).default("PROMO"),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().default(0),
});
