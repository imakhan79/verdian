// Generated from the live Supabase schema (supabase gen types), trimmed to the public schema.
// Text "enum" columns are narrowed to unions in lib/workspace/types.ts.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  __InternalSupabase: { PostgrestVersion: "17.1" };
  public: {
    Tables: {
      activity_events: Table<
        { created_at: string; id: string; module: string; summary: string; user_id: string },
        "module" | "summary"
      >;
      ai_agents: Table<
        {
          accuracy_score: number;
          created_at: string;
          id: string;
          name: string;
          role_type: string;
          status: string;
          tasks_completed: number;
          user_id: string;
        },
        "name" | "role_type"
      >;
      deals: Table<
        {
          account_name: string;
          ai_win_probability: number;
          amount: number;
          contact_email: string | null;
          contact_phone: string | null;
          created_at: string;
          id: string;
          owner_name: string;
          stage: string;
          title: string;
          user_id: string;
        },
        "account_name" | "title"
      >;
      demo_requests: Table<
        {
          company_name: string;
          created_at: string;
          full_name: string | null;
          id: string;
          interested_suite: string | null;
          agent_seat_count: string | null;
          primary_use_case: string | null;
          source: string;
          team_size: string | null;
          work_email: string;
        },
        "company_name" | "work_email"
      >;
      invoices: Table<
        {
          account_name: string;
          amount: number;
          created_at: string;
          deal_id: string | null;
          due_date: string;
          id: string;
          invoice_number: string;
          status: string;
          user_id: string;
        },
        "account_name" | "amount"
      >;
      tickets: Table<
        {
          account_name: string;
          ai_suggested_reply: string | null;
          channel: string;
          created_at: string;
          id: string;
          priority: string;
          status: string;
          subject: string;
          ticket_number: string;
          user_id: string;
        },
        "account_name" | "subject"
      >;
      workflow_automations: Table<
        {
          action_task: string;
          created_at: string;
          id: string;
          is_active: boolean;
          name: string;
          runs_count: number;
          trigger_event: string;
          user_id: string;
        },
        "action_task" | "name" | "trigger_event"
      >;
      workspace_seeds: Table<{ seeded_at: string; user_id: string }, never>;
      voice_calls: Table<
        {
          id: string;
          user_id: string;
          call_sid: string;
          caller_name: string;
          caller_phone: string;
          account_name: string | null;
          direction: string;
          queue_name: string | null;
          duration_seconds: number;
          wait_seconds: number;
          sentiment: string;
          disposition: string;
          transcript_json: Json;
          ai_summary: string | null;
          created_at: string;
        },
        "caller_name" | "caller_phone" | "direction" | "disposition"
      >;
      call_queues: Table<
        {
          id: string;
          user_id: string;
          queue_name: string;
          ivr_keypress: string;
          routing_strategy: string;
          sla_target_seconds: number;
          waiting_calls: number;
          active_agents: number;
          callback_enabled: boolean;
          created_at: string;
        },
        "queue_name" | "ivr_keypress"
      >;
      dialer_campaigns: Table<
        {
          id: string;
          user_id: string;
          campaign_name: string;
          dialer_mode: string;
          total_leads: number;
          connected_count: number;
          voicemails_dropped: number;
          voicemail_drop_template: string;
          status: string;
          created_at: string;
        },
        "campaign_name"
      >;
      agent_roster: Table<
        {
          id: string;
          user_id: string;
          agent_name: string;
          role: string;
          skills: string[];
          presence_status: string;
          current_call_topic: string | null;
          calls_handled_today: number;
          csat_score: number;
          is_self: boolean;
          status_since: string;
          created_at: string;
        },
        "agent_name" | "role"
      >;
      kb_articles: Table<
        {
          id: string;
          user_id: string;
          title: string;
          category: string;
          trigger_keywords: string[];
          snippet: string;
          created_at: string;
        },
        "title" | "category" | "snippet"
      >;
    };
    Views: { [_ in never]: never };
    Functions: {
      seed_workspace: { Args: { force?: boolean }; Returns: boolean };
      seed_contact_center: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
