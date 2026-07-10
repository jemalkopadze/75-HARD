export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      challenges: {
        Row: {
          id: string;
          user_id: string;
          start_date: string;
          current_day: number;
          status: "active" | "completed" | "failed";
          restart_count: number;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          start_date: string;
          current_day?: number;
          status?: "active" | "completed" | "failed";
          restart_count?: number;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          start_date?: string;
          current_day?: number;
          status?: "active" | "completed" | "failed";
          restart_count?: number;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "challenges_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      daily_progress: {
        Row: {
          id: string;
          user_id: string;
          challenge_id: string;
          date: string;
          day_number: number;
          workout1_completed: boolean;
          workout2_completed: boolean;
          diet_completed: boolean;
          water_completed: boolean;
          reading_completed: boolean;
          photo_completed: boolean;
          is_completed: boolean;
          is_failed: boolean;
          water_amount: number;
          pages_read: number;
          weight: number | null;
          progress_photo_url: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          challenge_id: string;
          date: string;
          day_number: number;
          workout1_completed?: boolean;
          workout2_completed?: boolean;
          diet_completed?: boolean;
          water_completed?: boolean;
          reading_completed?: boolean;
          photo_completed?: boolean;
          is_completed?: boolean;
          is_failed?: boolean;
          water_amount?: number;
          pages_read?: number;
          weight?: number | null;
          progress_photo_url?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          challenge_id?: string;
          date?: string;
          day_number?: number;
          workout1_completed?: boolean;
          workout2_completed?: boolean;
          diet_completed?: boolean;
          water_completed?: boolean;
          reading_completed?: boolean;
          photo_completed?: boolean;
          is_completed?: boolean;
          is_failed?: boolean;
          water_amount?: number;
          pages_read?: number;
          weight?: number | null;
          progress_photo_url?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "daily_progress_challenge_id_fkey";
            columns: ["challenge_id"];
            isOneToOne: false;
            referencedRelation: "challenges";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "daily_progress_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string | null;
          updated_at: string | null;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
