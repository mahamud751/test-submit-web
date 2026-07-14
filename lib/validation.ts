import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.email("Enter a valid email").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const postVisibilitySchema = z.enum(["PUBLIC", "PRIVATE"]);

export const createPostSchema = z
  .object({
    text: z.string().trim().max(5000),
    imageUrl: z.url().max(2000).optional().nullable(),
    visibility: postVisibilitySchema.default("PUBLIC"),
  })
  .refine((data) => data.text.length > 0 || !!data.imageUrl, {
    message: "Post must have text or an image",
    path: ["text"],
  });

export const updatePostSchema = z.object({
  text: z.string().trim().min(1).max(5000).optional(),
  visibility: postVisibilitySchema.optional(),
});

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, "Comment text is required").max(2000),
});

export const createReplySchema = z.object({
  text: z.string().trim().min(1, "Reply text is required").max(2000),
});

export const paginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
