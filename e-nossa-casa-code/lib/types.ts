export type Role = "admin" | "morador";
export type TaskFrequency = "diaria" | "semanal" | "mensal" | "unica";
export type Priority = "baixa" | "media" | "alta";

export interface Home { id: string; name: string; owner_id: string; created_at: string; invite_code?: string | null; }
export interface Profile { id: string; full_name: string | null; avatar_url: string | null; created_at: string; }
export interface HomeMember { id: string; home_id: string; user_id: string; role: Role; points: number; created_at: string; profile?: Profile | null; }
export interface Invitation { id: string; home_id: string; email: string; code: string; role: Role; status: "pending" | "accepted" | "expired" | "email_sent" | "failed"; invited_by: string | null; created_at: string; }
export interface Task { id: string; home_id: string; title: string; description: string | null; points: number; frequency: TaskFrequency; category: string | null; due_date: string | null; created_by: string | null; created_at: string; }
export interface TaskCompletion { id: string; task_id: string; user_id: string; home_id: string; completed_at: string; points_earned: number; }
export interface PointsTransaction { id: string; home_id: string; user_id: string; amount: number; reason: string; created_at: string; }
export interface Reward { id: string; home_id: string; title: string; description: string | null; cost: number; icon: string | null; created_at: string; }
export interface RewardRedemption { id: string; reward_id: string; user_id: string; home_id: string; created_at: string; }
export interface ShoppingItem { id: string; home_id: string; name: string; category: string; quantity: number; bought: boolean; added_by: string | null; created_at: string; }
export interface WishlistItem { id: string; home_id: string; title: string; priority: Priority; price: number | null; link: string | null; created_by: string | null; created_at: string; }
export interface Pet { id: string; home_id: string; name: string; species: string; breed: string | null; birth_date: string | null; notes: string | null; created_at: string; }
export interface PetCareRecord { id: string; pet_id: string; home_id: string; type: string; notes: string | null; done_at: string; }
export interface PetReminder { id: string; pet_id: string; home_id: string; title: string; remind_at: string; done: boolean; }
export interface Expense { id: string; home_id: string; title: string; amount: number; category_id: string | null; paid_by: string | null; paid_at: string; created_at: string; }
export interface ExpenseCategory { id: string; home_id: string; name: string; color: string | null; }
export interface CalendarEvent { id: string; home_id: string; title: string; starts_at: string; ends_at: string | null; description: string | null; created_by: string | null; }
export interface Announcement { id: string; home_id: string; title: string; body: string; pinned: boolean; created_by: string | null; created_at: string; }
export interface NotificationItem { id: string; home_id: string; user_id: string | null; title: string; body: string | null; read: boolean; created_at: string; }
export interface FeedPost { id: string; home_id: string; user_id: string | null; text: string | null; image_url: string | null; created_at: string; likes?: number; liked_by_me?: boolean; }
export interface FeedComment { id: string; post_id: string; user_id: string | null; text: string; created_at: string; }
export interface ChatMessage { id: string; home_id: string; user_id: string | null; text: string; created_at: string; }
export interface AuditLog { id: string; home_id: string; user_id: string | null; action: string; details: string | null; created_at: string; }
