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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      account_snapshots: {
        Row: {
          account_id: string | null
          captured_at: string
          followers_count: number | null
          follows_count: number | null
          id: string
          media_count: number | null
          owner_id: string
        }
        Insert: {
          account_id?: string | null
          captured_at?: string
          followers_count?: number | null
          follows_count?: number | null
          id?: string
          media_count?: number | null
          owner_id: string
        }
        Update: {
          account_id?: string | null
          captured_at?: string
          followers_count?: number | null
          follows_count?: number | null
          id?: string
          media_count?: number | null
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_snapshots_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "instagram_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      analyses: {
        Row: {
          analysis_json: Json
          brand_name: string
          created_at: string
          id: string
          instagram_data: Json | null
          instagram_handle: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_json: Json
          brand_name: string
          created_at?: string
          id?: string
          instagram_data?: Json | null
          instagram_handle?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_json?: Json
          brand_name?: string
          created_at?: string
          id?: string
          instagram_data?: Json | null
          instagram_handle?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          analysis_id: string
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          analysis_id: string
          content: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          color: string | null
          created_at: string
          id: string
          instagram_handle: string | null
          name: string
          notes: string | null
          owner_id: string
          updated_at: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          instagram_handle?: string | null
          name: string
          notes?: string | null
          owner_id: string
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          instagram_handle?: string | null
          name?: string
          notes?: string | null
          owner_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      instagram_accounts: {
        Row: {
          access_token: string | null
          client_id: string | null
          created_at: string
          followers_count: number | null
          follows_count: number | null
          id: string
          ig_user_id: string
          media_count: number | null
          owner_id: string
          page_id: string | null
          page_name: string | null
          profile_picture_url: string | null
          status: string
          token_expires_at: string | null
          updated_at: string
          username: string
        }
        Insert: {
          access_token?: string | null
          client_id?: string | null
          created_at?: string
          followers_count?: number | null
          follows_count?: number | null
          id?: string
          ig_user_id: string
          media_count?: number | null
          owner_id: string
          page_id?: string | null
          page_name?: string | null
          profile_picture_url?: string | null
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          username: string
        }
        Update: {
          access_token?: string | null
          client_id?: string | null
          created_at?: string
          followers_count?: number | null
          follows_count?: number | null
          id?: string
          ig_user_id?: string
          media_count?: number | null
          owner_id?: string
          page_id?: string | null
          page_name?: string | null
          profile_picture_url?: string | null
          status?: string
          token_expires_at?: string | null
          updated_at?: string
          username?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_accounts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      job_state: {
        Row: {
          created_at: string
          last_run_at: string | null
          locked_until: string | null
          name: string
          paused_reason: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          last_run_at?: string | null
          locked_until?: string | null
          name: string
          paused_reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          last_run_at?: string | null
          locked_until?: string | null
          name?: string
          paused_reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          client_id: string | null
          created_at: string
          height: number | null
          id: string
          media_type: string
          owner_id: string
          prompt: string | null
          source: string
          storage_path: string
          tags: string[] | null
          width: number | null
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          media_type?: string
          owner_id: string
          prompt?: string | null
          source?: string
          storage_path: string
          tags?: string[] | null
          width?: number | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          media_type?: string
          owner_id?: string
          prompt?: string | null
          source?: string
          storage_path?: string
          tags?: string[] | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      post_metrics: {
        Row: {
          comments: number | null
          engagement_rate: number | null
          fetched_at: string
          id: string
          ig_media_id: string | null
          impressions: number | null
          likes: number | null
          owner_id: string
          post_id: string | null
          reach: number | null
          saves: number | null
          shares: number | null
        }
        Insert: {
          comments?: number | null
          engagement_rate?: number | null
          fetched_at?: string
          id?: string
          ig_media_id?: string | null
          impressions?: number | null
          likes?: number | null
          owner_id: string
          post_id?: string | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
        }
        Update: {
          comments?: number | null
          engagement_rate?: number | null
          fetched_at?: string
          id?: string
          ig_media_id?: string | null
          impressions?: number | null
          likes?: number | null
          owner_id?: string
          post_id?: string | null
          reach?: number | null
          saves?: number | null
          shares?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "post_metrics_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "scheduled_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          plan: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
          plan?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          plan?: string
          updated_at?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          account_id: string | null
          analysis_id: string | null
          autopilot: boolean
          caption: string
          client_id: string | null
          created_at: string
          error_message: string | null
          hashtags: string[] | null
          id: string
          ig_media_id: string | null
          image_prompt: string | null
          media_paths: string[] | null
          owner_id: string
          permalink: string | null
          post_type: string
          published_at: string | null
          retry_count: number
          scheduled_at: string | null
          status: string
          timezone: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          account_id?: string | null
          analysis_id?: string | null
          autopilot?: boolean
          caption?: string
          client_id?: string | null
          created_at?: string
          error_message?: string | null
          hashtags?: string[] | null
          id?: string
          ig_media_id?: string | null
          image_prompt?: string | null
          media_paths?: string[] | null
          owner_id: string
          permalink?: string | null
          post_type?: string
          published_at?: string | null
          retry_count?: number
          scheduled_at?: string | null
          status?: string
          timezone?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          account_id?: string | null
          analysis_id?: string | null
          autopilot?: boolean
          caption?: string
          client_id?: string | null
          created_at?: string
          error_message?: string | null
          hashtags?: string[] | null
          id?: string
          ig_media_id?: string | null
          image_prompt?: string | null
          media_paths?: string[] | null
          owner_id?: string
          permalink?: string | null
          post_type?: string
          published_at?: string | null
          retry_count?: number
          scheduled_at?: string | null
          status?: string
          timezone?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "instagram_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
