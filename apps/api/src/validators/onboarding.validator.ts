import { z } from 'zod';

export const onboardingSchema = z.object({
  body: z.object({
    businessName: z
      .string()
      .trim()
      .min(2, 'Business name must contain at least 2 characters')
      .max(100, 'Business name cannot exceed 100 characters'),

    businessCategory: z.enum(['CLOTHING', 'SALON_SPA_WELLNESS']),

    ownerName: z
      .string()
      .trim()
      .min(2, "Owner's name must contain at least 2 characters")
      .max(100, "Owner's name cannot exceed 100 characters"),

    contactEmail: z
      .string()
      .trim()
      .email('Enter a valid business email')
      .nullable()
      .optional(),

    contactPhone: z
      .string()
      .trim()
      .min(8, 'Enter a valid business phone number')
      .max(20, 'Phone number is too long')
      .nullable()
      .optional(),
  }),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>['body'];
