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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      assessment_history: {
        Row: {
          answers: Json
          archived_at: string
          completed_at: string
          id: string
          module: string
          user_id: string
        }
        Insert: {
          answers: Json
          archived_at?: string
          completed_at: string
          id?: string
          module: string
          user_id: string
        }
        Update: {
          answers?: Json
          archived_at?: string
          completed_at?: string
          id?: string
          module?: string
          user_id?: string
        }
        Relationships: []
      }
      assessment_responses: {
        Row: {
          answers: Json
          module: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json
          module: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json
          module?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      couple_members: {
        Row: {
          couple_id: string
          joined_at: string
          graduation_ticked: number
          ready_to_reveal: boolean
          user_id: string
          wants_to_graduate: boolean
        }
        Insert: {
          couple_id: string
          graduation_ticked?: number
          joined_at?: string
          ready_to_reveal?: boolean
          user_id: string
          wants_to_graduate?: boolean
        }
        Update: {
          couple_id?: string
          graduation_ticked?: number
          joined_at?: string
          ready_to_reveal?: boolean
          user_id?: string
          wants_to_graduate?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "couple_members_couple_id_fkey"
            columns: ["couple_id"]
            isOneToOne: false
            referencedRelation: "couples"
            referencedColumns: ["id"]
          },
        ]
      }
      couples: {
        Row: {
          created_at: string
          created_by: string
          ended_at: string | null
          id: string
          invite_code: string
          outcome: string
          stage: string
        }
        Insert: {
          created_at?: string
          created_by: string
          ended_at?: string | null
          id?: string
          invite_code?: string
          outcome?: string
          stage?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          ended_at?: string | null
          id?: string
          invite_code?: string
          outcome?: string
          stage?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_seen_at: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_seen_at?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_seen_at?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      reminder_settings: {
        Row: {
          enabled: boolean
          last_reminded_on: string | null
          remind_at: string
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          enabled?: boolean
          last_reminded_on?: string | null
          remind_at?: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          enabled?: boolean
          last_reminded_on?: string | null
          remind_at?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      app_admins: {
        Row: {
          user_id: string
          created_at: string
        }
        Insert: {
          user_id: string
          created_at?: string
        }
        Update: {
          user_id?: string
          created_at?: string
        }
        Relationships: []
      }
      library_topics: {
        Row: {
          slug: string
          name: string
          description: string
          sort_order: number
        }
        Insert: {
          slug: string
          name: string
          description?: string
          sort_order?: number
        }
        Update: {
          slug?: string
          name?: string
          description?: string
          sort_order?: number
        }
        Relationships: []
      }
      library_resources: {
        Row: {
          id: string
          slug: string
          title: string
          summary: string
          source_type: string
          media_kind: string
          external_url: string | null
          creator_name: string
          body: string | null
          consent_granted_at: string | null
          consent_note: string | null
          status: string
          created_by: string | null
          published_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          summary?: string
          source_type: string
          media_kind: string
          external_url?: string | null
          creator_name?: string
          body?: string | null
          consent_granted_at?: string | null
          consent_note?: string | null
          status?: string
          created_by?: string | null
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          summary?: string
          source_type?: string
          media_kind?: string
          external_url?: string | null
          creator_name?: string
          body?: string | null
          consent_granted_at?: string | null
          consent_note?: string | null
          status?: string
          created_by?: string | null
          published_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      library_resource_topics: {
        Row: {
          resource_id: string
          topic_slug: string
        }
        Insert: {
          resource_id: string
          topic_slug: string
        }
        Update: {
          resource_id?: string
          topic_slug?: string
        }
        Relationships: []
      }
      library_playlists: {
        Row: {
          id: string
          slug: string
          title: string
          description: string
          topic_slug: string | null
          published: boolean
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          description?: string
          topic_slug?: string | null
          published?: boolean
          sort_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          description?: string
          topic_slug?: string | null
          published?: boolean
          sort_order?: number
          created_at?: string
        }
        Relationships: []
      }
      library_playlist_items: {
        Row: {
          playlist_id: string
          resource_id: string
          position: number
        }
        Insert: {
          playlist_id: string
          resource_id: string
          position?: number
        }
        Update: {
          playlist_id?: string
          resource_id?: string
          position?: number
        }
        Relationships: []
      }
      library_progress: {
        Row: {
          user_id: string
          resource_id: string
          status: string
          updated_at: string
        }
        Insert: {
          user_id: string
          resource_id: string
          status: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          resource_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      practice_checkins: {
        Row: {
          check_date: string
          created_at: string
          id: string
          practice_key: string
          user_id: string
        }
        Insert: {
          check_date: string
          created_at?: string
          id?: string
          practice_key: string
          user_id: string
        }
        Update: {
          check_date?: string
          created_at?: string
          id?: string
          practice_key?: string
          user_id?: string
        }
        Relationships: []
      }
      history_shares: {
        Row: {
          couple_id: string
          granted_at: string
          id: string
          owner_id: string
          relationship_id: string
          revoked_at: string | null
        }
        Insert: {
          couple_id: string
          granted_at?: string
          id?: string
          owner_id: string
          relationship_id: string
          revoked_at?: string | null
        }
        Update: {
          couple_id?: string
          granted_at?: string
          id?: string
          owner_id?: string
          relationship_id?: string
          revoked_at?: string | null
        }
        Relationships: []
      }
      relationship_history: {
        Row: {
          couple_id: string
          created_at: string
          ended_at: string
          id: string
          outcome: string
          partner_name: string
          reflection: string
          snapshot: Json
          stage: string
          started_at: string
          user_id: string
        }
        Insert: {
          couple_id: string
          created_at?: string
          ended_at: string
          id?: string
          outcome: string
          partner_name?: string
          reflection?: string
          snapshot?: Json
          stage: string
          started_at: string
          user_id: string
        }
        Update: {
          couple_id?: string
          created_at?: string
          ended_at?: string
          id?: string
          outcome?: string
          partner_name?: string
          reflection?: string
          snapshot?: Json
          stage?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
        }
        Insert: {
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_library_admin: {
        Args: never
        Returns: boolean
      }
      end_relationship: {
        Args: { _outcome: string }
        Returns: undefined
      }
      revoke_history_share: {
        Args: { _relationship_id: string }
        Returns: undefined
      }
      share_history_into_my_space: {
        Args: { _relationship_id: string }
        Returns: undefined
      }
      couple_progress: {
        Args: never
        Returns: {
          module: string
          status: string
          updated_at: string
          user_id: string
        }[]
      }
      create_couple: { Args: { _stage: string }; Returns: string }
      join_couple: { Args: { _code: string }; Returns: string }
      my_couple_id: { Args: never; Returns: string }
      request_graduation: { Args: { _want: boolean }; Returns: string }
      set_graduation_progress: { Args: { _ticked: number }; Returns: undefined }
      retake_assessment: { Args: { _module: string }; Returns: undefined }
      revealed_responses: {
        Args: never
        Returns: {
          answers: Json
          module: string
          user_id: string
        }[]
      }
      set_ready_to_reveal: { Args: { _ready: boolean }; Returns: undefined }
      stage_modules: { Args: { _stage: string }; Returns: string[] }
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
