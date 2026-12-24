import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(2, "First name must be at least 2 characters."),
    lastName: z.string().trim().min(2, "Last name must be at least 2 characters."),
    institutionId: z
      .string()
      .trim()
      .min(4, "Enter your student or staff ID (min 4 characters)."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .regex(/[0-9]/, "Include at least one number.")
      .regex(/[^a-zA-Z0-9]/, "Include at least one special character."),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the platform terms to continue.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const itemSubmissionSchema = z.object({
  type: z.enum(["lost", "found"]),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(80, "Keep the title under 80 characters."),
  category: z.string().min(1, "Select a category."),
  description: z
    .string()
    .trim()
    .min(10, "Provide at least 10 characters describing identifying features.")
    .max(800, "Description must be under 800 characters."),
  location: z.string().min(1, "Select a general location."),
  specificLocation: z
    .string()
    .trim()
    .max(120, "Specific location is too long."),
  occurredAt: z.string().min(1, "Select the date and time."),
  custodyLocation: z.string().trim().max(160),
  contactPreference: z.enum(["in-app", "email", "desk"]),
});

export const claimSubmissionSchema = z.object({
  proofDetails: z
    .string()
    .trim()
    .min(15, "Describe unique proof of ownership (serial number, lockscreen, contents, marks).")
    .max(600, "Keep your proof under 600 characters."),
  contactNote: z.string().trim().max(200),
});

export const reportSubmissionSchema = z.object({
  reason: z.string().min(1, "Select a reason for reporting."),
  details: z
    .string()
    .trim()
    .min(8, "Briefly explain the issue (min 8 characters).")
    .max(500, "Details must be under 500 characters."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include an uppercase letter.")
      .regex(/[0-9]/, "Include a number.")
      .regex(/[^a-zA-Z0-9]/, "Include a special character."),
    confirmNewPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "New passwords do not match.",
    path: ["confirmNewPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignupFormValues = z.infer<typeof signupSchema>;
export type ItemSubmissionValues = z.infer<typeof itemSubmissionSchema>;
export type ClaimSubmissionValues = z.infer<typeof claimSubmissionSchema>;
export type ReportSubmissionValues = z.infer<typeof reportSubmissionSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
