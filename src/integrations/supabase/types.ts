export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      leaderboard_entries: {
        Row: {
          completed_at: string
          correct_count: number
          earned_points: number
          id: string
          score_percent: number
          share_id: string
          student_name: string
          time_spent_ms: number | null
          total_points: number
          total_questions: number
        }
        Insert: {
          completed_at?: string
          correct_count?: number
          earned_points: number
          id?: string
          score_percent: number
          share_id: string
          student_name: string
          time_spent_ms?: number | null
          total_points: number
          total_questions?: number
        }
        Update: {
          completed_at?: string
          correct_count?: number
          earned_points?: number
          id?: string
          score_percent?: number
          share_id?: string
          student_name?: string
          time_spent_ms?: number | null
          total_points?: number
          total_questions?: number
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_entries_share_id_fkey"
            columns: ["share_id"]
            isOneToOne: false
            referencedRelation: "shared_quizzes"
            referencedColumns: ["share_id"]
          },
        ]
      }
      quiz_creation_rate_limits: {
        Row: {
          client_ip: string
          created_at: string
          id: string
        }
        Insert: {
          client_ip: string
          created_at?: string
          id?: string
        }
        Update: {
          client_ip?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      ratings: {
        Row: {
          created_at: string
          email: string
          feedback: string | null
          id: string
          rating: number
          student_name: string
        }
        Insert: {
          created_at?: string
          email: string
          feedback?: string | null
          id?: string
          rating: number
          student_name: string
        }
        Update: {
          created_at?: string
          email?: string
          feedback?: string | null
          id?: string
          rating?: number
          student_name?: string
        }
        Relationships: []
      }
      shared_quizzes: {
        Row: {
          access_count: number
          created_at: string
          expires_at: string
          id: string
          last_accessed_at: string
          quiz_data: Json
          quiz_title: string | null
          share_id: string
        }
        Insert: {
          access_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string
          quiz_data: Json
          quiz_title?: string | null
          share_id: string
        }
        Update: {
          access_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string
          quiz_data?: Json
          quiz_title?: string | null
          share_id?: string
        }
        Relationships: []
      }
      submission_rate_limits: {
        Row: {
          client_ip: string
          id: string
          share_id: string
          submitted_at: string
        }
        Insert: {
          client_ip: string
          id?: string
          share_id: string
          submitted_at?: string
        }
        Update: {
          client_ip?: string
          id?: string
          share_id?: string
          submitted_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      ratings_public: {
        Row: {
          created_at: string | null
          feedback: string | null
          id: string | null
          rating: number | null
          student_name: string | null
        }
        Insert: {
          created_at?: string | null
          feedback?: string | null
          id?: string | null
          rating?: number | null
          student_name?: string | null
        }
        Update: {
          created_at?: string | null
          feedback?: string | null
          id?: string | null
          rating?: number | null
          student_name?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      cleanup_expired_quizzes: { Args: never; Returns: number }
      cleanup_rate_limits: { Args: never; Returns: undefined }
      update_quiz_access: { Args: { p_share_id: string }; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
