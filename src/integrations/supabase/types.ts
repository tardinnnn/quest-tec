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
      licoes: {
        Row: {
          conteudo_teorico: string | null
          created_at: string
          id: string
          ordem: number
          quiz: Json | null
          requer_premium: boolean
          slug: string
          tipo: Database["public"]["Enums"]["licao_tipo"]
          titulo: string
          trilha_id: string
          xp_recompensa: number
        }
        Insert: {
          conteudo_teorico?: string | null
          created_at?: string
          id?: string
          ordem?: number
          quiz?: Json | null
          requer_premium?: boolean
          slug: string
          tipo?: Database["public"]["Enums"]["licao_tipo"]
          titulo: string
          trilha_id: string
          xp_recompensa?: number
        }
        Update: {
          conteudo_teorico?: string | null
          created_at?: string
          id?: string
          ordem?: number
          quiz?: Json | null
          requer_premium?: boolean
          slug?: string
          tipo?: Database["public"]["Enums"]["licao_tipo"]
          titulo?: string
          trilha_id?: string
          xp_recompensa?: number
        }
        Relationships: [
          {
            foreignKeyName: "licoes_trilha_id_fkey"
            columns: ["trilha_id"]
            isOneToOne: false
            referencedRelation: "trilhas"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          conteudo: string
          created_at: string
          id: string
          likes_count: number
          user_id: string
        }
        Insert: {
          conteudo: string
          created_at?: string
          id?: string
          likes_count?: number
          user_id: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          id?: string
          likes_count?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          nivel: number
          streak_atual: number
          streak_maximo: number
          tier: Database["public"]["Enums"]["subscription_tier"]
          timezone: string
          trial_ends_at: string
          ultimo_dia_estudo: string | null
          updated_at: string
          username: string
          xp_total: number
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          nivel?: number
          streak_atual?: number
          streak_maximo?: number
          tier?: Database["public"]["Enums"]["subscription_tier"]
          timezone?: string
          trial_ends_at?: string
          ultimo_dia_estudo?: string | null
          updated_at?: string
          username: string
          xp_total?: number
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          nivel?: number
          streak_atual?: number
          streak_maximo?: number
          tier?: Database["public"]["Enums"]["subscription_tier"]
          timezone?: string
          trial_ends_at?: string
          ultimo_dia_estudo?: string | null
          updated_at?: string
          username?: string
          xp_total?: number
        }
        Relationships: []
      }
      trilhas: {
        Row: {
          ativo: boolean
          cor: string
          created_at: string
          descricao: string | null
          icone: string | null
          id: string
          ordem: number
          slug: string
          titulo: string
        }
        Insert: {
          ativo?: boolean
          cor?: string
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          ordem?: number
          slug: string
          titulo: string
        }
        Update: {
          ativo?: boolean
          cor?: string
          created_at?: string
          descricao?: string | null
          icone?: string | null
          id?: string
          ordem?: number
          slug?: string
          titulo?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      xp_events: {
        Row: {
          atividade_ref: string
          atividade_tipo: string
          created_at: string
          id: string
          user_id: string
          xp: number
        }
        Insert: {
          atividade_ref: string
          atividade_tipo: string
          created_at?: string
          id?: string
          user_id: string
          xp: number
        }
        Update: {
          atividade_ref?: string
          atividade_tipo?: string
          created_at?: string
          id?: string
          user_id?: string
          xp?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_premium: { Args: { _user_id: string }; Returns: boolean }
      conceder_xp: {
        Args: {
          _atividade_ref: string
          _atividade_tipo: string
          _client_tz?: string
          _xp: number
        }
        Returns: {
          nivel_novo: number
          streak_atual: number
          subiu_nivel: boolean
          xp_ganho: number
          xp_total: number
        }[]
      }
      effective_tier: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["subscription_tier"]
      }
      ensure_profile: {
        Args: never
        Returns: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          nivel: number
          streak_atual: number
          streak_maximo: number
          tier: Database["public"]["Enums"]["subscription_tier"]
          timezone: string
          trial_ends_at: string
          ultimo_dia_estudo: string | null
          updated_at: string
          username: string
          xp_total: number
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      nivel_por_xp_total: { Args: { _xp: number }; Returns: number }
      xp_para_nivel: { Args: { _nivel: number }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      licao_tipo: "teoria" | "quiz" | "codigo"
      subscription_tier: "trial" | "free" | "premium"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
      licao_tipo: ["teoria", "quiz", "codigo"],
      subscription_tier: ["trial", "free", "premium"],
    },
  },
} as const
