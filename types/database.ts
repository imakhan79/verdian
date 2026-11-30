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
    };
    Views: { [_ in never]: never };
    Functions: { seed_workspace: { Args: { force?: boolean }; Returns: boolean } };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
