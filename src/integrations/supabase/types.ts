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
      about_links: {
        Row: {
          created_at: string
          icon: string
          id: string
          is_visible: boolean
          label: string
          sort_order: number
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string
          id?: string
          is_visible?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Update: {
          created_at?: string
          icon?: string
          id?: string
          is_visible?: boolean
          label?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      about_profile: {
        Row: {
          avatar_url: string
          avatar_visible: boolean
          bio: string
          bio_visible: boolean
          created_at: string
          email: string
          email_visible: boolean
          headline: string
          headline_visible: boolean
          id: string
          links_visible: boolean
          location: string
          location_visible: boolean
          mission: string
          mission_visible: boolean
          name: string
          name_visible: boolean
          page_visible: boolean
          platform_info: string
          platform_info_visible: boolean
          updated_at: string
          why_built: string
          why_built_visible: boolean
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string
          avatar_visible?: boolean
          bio?: string
          bio_visible?: boolean
          created_at?: string
          email?: string
          email_visible?: boolean
          headline?: string
          headline_visible?: boolean
          id?: string
          links_visible?: boolean
          location?: string
          location_visible?: boolean
          mission?: string
          mission_visible?: boolean
          name?: string
          name_visible?: boolean
          page_visible?: boolean
          platform_info?: string
          platform_info_visible?: boolean
          updated_at?: string
          why_built?: string
          why_built_visible?: boolean
        }
        Update: {
          avatar_url?: string
          avatar_visible?: boolean
          bio?: string
          bio_visible?: boolean
          created_at?: string
          email?: string
          email_visible?: boolean
          headline?: string
          headline_visible?: boolean
          id?: string
          links_visible?: boolean
          location?: string
          location_visible?: boolean
          mission?: string
          mission_visible?: boolean
          name?: string
          name_visible?: boolean
          page_visible?: boolean
          platform_info?: string
          platform_info_visible?: boolean
          updated_at?: string
          why_built?: string
          why_built_visible?: boolean
        }
        Relationships: []
      }
      admin_credentials: {
        Row: {
          email: string
          id: string
          password_hash: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          password_hash: string
          updated_at?: string
          username: string
        }
        Update: {
          email?: string
          id?: string
          password_hash?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      admin_login_rate_limits: {
        Row: {
          attempted_at: string
          client_ip: string
          id: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          client_ip: string
          id?: string
        }
        Update: {
          attempted_at?: string
          client_ip?: string
          id?: string
        }
        Relationships: []
      }
      android_app_settings: {
        Row: {
          apk_path: string
          download_url: string
          enabled: boolean
          file_name: string
          file_size: number | null
          id: boolean
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          apk_path?: string
          download_url?: string
          enabled?: boolean
          file_name?: string
          file_size?: number | null
          id?: boolean
          source?: string
          updated_at?: string
        }
        Update: {
          apk_path?: string
          download_url?: string
          enabled?: boolean
          file_name?: string
          file_size?: number | null
          id?: boolean
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      android_download_events: {
        Row: {
          created_at: string
          request_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          request_id: string
          source: string
        }
        Update: {
          created_at?: string
          request_id?: string
          source?: string
        }
        Relationships: []
      }
      android_download_stats: {
        Row: {
          download_starts: number
          id: boolean
          tracking_started_at: string
        }
        ComputedFields: never
        Insert: {
          download_starts?: number
          id?: boolean
          tracking_started_at?: string
        }
        Update: {
          download_starts?: number
          id?: boolean
          tracking_started_at?: string
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      course_ratings: {
        Row: {
          course_id: string
          created_at: string
          email: string
          feedback: string | null
          id: string
          rating: number
          student_name: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          email: string
          feedback?: string | null
          id?: string
          rating: number
          student_name: string
        }
        Update: {
          course_id?: string
          created_at?: string
          email?: string
          feedback?: string | null
          id?: string
          rating?: number
          student_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          author_name: string | null
          banner_url: string | null
          categories: string[]
          created_at: string
          description: string | null
          difficulty: string
          duration_minutes: number
          enforce_prerequisites: boolean
          id: string
          is_featured: boolean
          materials: NonNullable<Json>
          prerequisites: NonNullable<Json>
          slug: string
          sort_order: number
          status: string
          tags: string[]
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          banner_url?: string | null
          categories?: string[]
          created_at?: string
          description?: string | null
          difficulty?: string
          duration_minutes?: number
          enforce_prerequisites?: boolean
          id?: string
          is_featured?: boolean
          materials?: NonNullable<Json>
          prerequisites?: NonNullable<Json>
          slug: string
          sort_order?: number
          status?: string
          tags?: string[]
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string | null
          banner_url?: string | null
          categories?: string[]
          created_at?: string
          description?: string | null
          difficulty?: string
          duration_minutes?: number
          enforce_prerequisites?: boolean
          id?: string
          is_featured?: boolean
          materials?: NonNullable<Json>
          prerequisites?: NonNullable<Json>
          slug?: string
          sort_order?: number
          status?: string
          tags?: string[]
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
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
        ComputedFields: never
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
      lessons: {
        Row: {
          content: string
          content_type: string
          created_at: string
          description: string | null
          duration_minutes: number
          embedded_quiz: Json | null
          id: string
          module_id: string
          sort_order: number
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string
          content_type?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          embedded_quiz?: Json | null
          id?: string
          module_id: string
          sort_order?: number
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string
          content_type?: string
          created_at?: string
          description?: string | null
          duration_minutes?: number
          embedded_quiz?: Json | null
          id?: string
          module_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_creation_rate_limits: {
        Row: {
          client_ip: string
          created_at: string
          id: string
        }
        ComputedFields: never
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
        ComputedFields: never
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
          quiz_data: NonNullable<Json>
          quiz_title: string | null
          share_id: string
        }
        ComputedFields: never
        Insert: {
          access_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string
          quiz_data: NonNullable<Json>
          quiz_title?: string | null
          share_id: string
        }
        Update: {
          access_count?: number
          created_at?: string
          expires_at?: string
          id?: string
          last_accessed_at?: string
          quiz_data?: NonNullable<Json>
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
        ComputedFields: never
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
      course_ratings_public: {
        Row: {
          course_id: string | null
          created_at: string | null
          feedback: string | null
          id: string | null
          rating: number | null
          student_name: string | null
        }
        ComputedFields: never
        Insert: {
          course_id?: string | null
          created_at?: string | null
          feedback?: string | null
          id?: string | null
          rating?: number | null
          student_name?: string | null
        }
        Update: {
          course_id?: string | null
          created_at?: string | null
          feedback?: string | null
          id?: string | null
          rating?: number | null
          student_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_ratings_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      ratings_public: {
        Row: {
          created_at: string | null
          feedback: string | null
          id: string | null
          rating: number | null
          student_name: string | null
        }
        ComputedFields: never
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
      cleanup_expired_quizzes: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_rate_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      hash_admin_password: { Args: { p_password: string }; Returns: string }
      record_android_download: {
        Args: { p_request_id: string; p_source: string }
        Returns: number
      }
      update_quiz_access: { Args: { p_share_id: string }; Returns: undefined }
      verify_admin_password: {
        Args: { p_identifier: string; p_password: string }
        Returns: boolean
      }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
