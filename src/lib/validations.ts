import { z } from "zod";

const optionalDate = z
  .string()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signupSchema = loginSchema.extend({
  name: z.string().min(2, "Name must be at least 2 characters.").max(80),
});

export const projectFormSchema = z.object({
  name: z.string().min(2, "Project name is required.").max(120),
  description: z.string().max(800).optional(),
  status: z.enum(["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  dueDate: optionalDate,
  teamId: z.string().max(128).optional(),
});

export const teamNameSchema = z.object({
  name: z.string().trim().min(2, "Enter a team name.").max(80),
});

export const taskFormSchema = z.object({
  title: z.string().min(2, "Task title is required.").max(160),
  description: z.string().max(1200).optional(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "REVIEW", "DONE"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  dueDate: optionalDate,
  projectId: z.string().min(1, "Choose a project."),
  assigneeId: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters.").max(80),
});

export type LoginInput = z.input<typeof loginSchema>;
export type SignupInput = z.input<typeof signupSchema>;
export type ProjectFormInput = z.input<typeof projectFormSchema>;
export type TaskFormInput = z.input<typeof taskFormSchema>;
export type ProfileInput = z.input<typeof profileSchema>;
