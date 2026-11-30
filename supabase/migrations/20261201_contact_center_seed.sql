-- Contact-center sample data. Runs as the calling user (RLS applies); seeds once per workspace.
create or replace function public.seed_contact_center()
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if exists (select 1 from public.agent_roster where user_id = uid) then
    return false;
  end if;

  -- Phone numbers on existing deals power click-to-call and caller screen-pops (555-01xx numbers are fictional).
  update public.deals set contact_phone = case account_name
      when 'Corvane Systems'     then '+1 (415) 555-0142'
      when 'Teraform Industrial' then '+49 89 555 0177'
      when 'Arclight Bank'       then '+1 (212) 555-0188'
      when 'Halcyon Logistics'   then '+1 (312) 555-0123'
      when 'Basalt Health'       then '+1 (617) 555-0164'
      when 'Northvale Retail'    then '+44 20 5550 0199'
      when 'Lumen Biotech'       then '+1 (858) 555-0110'
      when 'Quarry Labs'         then '+1 (206) 555-0135'
      else contact_phone end
    where user_id = uid and contact_phone is null;

  insert into public.agent_roster (user_id, agent_name, role, skills, presence_status, current_call_topic, calls_handled_today, csat_score, is_self, status_since) values
    (uid, 'You',          'Senior Support',     '{Tier 2,SSO,Billing}',          'Available',       null,                                 6, 4.80, true,  now()),
    (uid, 'Maya Chen',    'Senior Support',     '{Tier 2,SSO,Integrations}',     'On Call',         'SSO login loop · Arclight Bank',     14, 4.70, false, now() - interval '6 minutes'),
    (uid, 'Diego Alvarez','SDR Outbound',       '{Renewals,Spanish,CPQ}',        'On Call',         'Renewal · Corvane Systems',          31, 4.40, false, now() - interval '3 minutes'),
    (uid, 'Hannah Okafor','Billing Specialist', '{Collections,Refunds}',         'After-Call Work', null,                                 19, 4.90, false, now() - interval '1 minute'),
    (uid, 'Sam Patel',    'Senior Support',     '{Tier 1,Hardware}',             'Break',           null,                                 11, 4.30, false, now() - interval '9 minutes'),
    (uid, 'Lena Fischer', 'SDR Outbound',       '{German,Manufacturing}',        'Available',       null,                                 22, 4.60, false, now() - interval '2 minutes'),
    (uid, 'Theo Brooks',  'Billing Specialist', '{Invoicing,Tax}',               'Offline',         null,                                  0, 4.50, false, now() - interval '3 hours'),
    (uid, 'Aria',         'AI Voice Agent',     '{Order status,Password reset,24/7}', 'On Call',    'Order status · Northvale Retail',   148, 4.60, false, now() - interval '1 minute'),
    (uid, 'Echo',         'AI Voice Agent',     '{Billing FAQ,Payment links,24/7}',   'Available',  null,                                96, 4.50, false, now());

  insert into public.call_queues (user_id, queue_name, ivr_keypress, routing_strategy, sla_target_seconds, waiting_calls, active_agents, callback_enabled) values
    (uid, 'Sales',             'Press 1', 'Skills-Based',   20, 1, 3, true),
    (uid, 'Technical Support', 'Press 2', 'Skills-Based',   30, 2, 4, true),
    (uid, 'Billing',           'Press 3', 'Least Occupied', 45, 0, 2, false);

  insert into public.dialer_campaigns (user_id, campaign_name, dialer_mode, total_leads, connected_count, voicemails_dropped, voicemail_drop_template, status, created_at) values
    (uid, 'Q4 Renewal Outreach', 'Power Dialer', 240, 96, 61,
      'Hi {first_name}, it''s {agent} from Veridian. Your renewal is coming up and I''d love to walk you through the new AI voice features included in your plan. Call me back at {callback_number}.',
      'Running', now() - interval '6 days'),
    (uid, 'Overdue Invoice Collections', 'Preview', 38, 21, 9,
      'Hello {first_name}, this is {agent} from Veridian billing regarding invoice {invoice_number}. A secure payment link is on its way by SMS. Questions? Call {callback_number}.',
      'Paused', now() - interval '3 days'),
    (uid, 'Webinar Follow-up: AI Contact Center', 'Predictive', 520, 233, 174,
      'Hi {first_name}, thanks for joining our AI Contact Center webinar. I''ll send the recording and a sandbox invite — reach me at {callback_number}.',
      'Completed', now() - interval '20 days');

  insert into public.kb_articles (user_id, title, category, trigger_keywords, snippet) values
    (uid, 'SSO / SAML login loops after certificate rotation', 'Technical', '{sso,saml,login,certificate,idp,locked}',
      'Re-upload the IdP metadata in Admin → Security → SSO, then invalidate active sessions. Users should clear cookies for the Veridian domain. Typical recovery: under 5 minutes.'),
    (uid, 'Overdue invoices & secure payment links', 'Billing', '{invoice,overdue,payment,pay,balance,late}',
      'Offer a secure payment link (card or ACH). Late fees can be waived once per 12 months if paid within 7 days. Confirm the PO number before resending.'),
    (uid, 'Refunds, credits & billing disputes', 'Billing', '{refund,credit,charge,dispute,charged}',
      'Credits up to $5,000 can be issued by Tier 2 without approval. Larger amounts need a Billing Specialist. Always log the dispute reason code.'),
    (uid, 'Seat expansion & co-termed pricing', 'Sales', '{seats,licenses,expand,expansion,upgrade,users}',
      'Add-on seats are co-termed to the current renewal and pro-rated. Volume tiers: 10% off at 250+ seats, 18% off at 1,000+. Offer the AI Voice add-on bundle.'),
    (uid, 'Dealer portal parts availability', 'Technical', '{parts,dealer,portal,stock,inventory}',
      'Inventory syncs every 5 minutes from the ERP connector. If stale, trigger Data Fabric → Connectors → Resync. Reserve stock manually while the sync completes.'),
    (uid, 'Outage communication & escalation', 'Escalation', '{outage,down,urgent,escalate,critical,broken}',
      'Acknowledge impact, share the status page, and open a Critical ticket. Escalate to the on-call engineer if more than 25 users are affected.'),
    (uid, 'Consent records & audit exports', 'Compliance', '{export,consent,audit,hipaa,gdpr,records}',
      'Exports are generated with audit metadata and delivered via expiring link within 1 hour. Verify the requester is a workspace admin before sending.');

  insert into public.voice_calls (user_id, call_sid, caller_name, caller_phone, account_name, direction, queue_name, duration_seconds, wait_seconds, sentiment, disposition, transcript_json, ai_summary, created_at) values
    (uid, 'CA7f3a19c2e04b4d8a91c05e11', 'Priya Raman', '+1 (212) 555-0188', 'Arclight Bank', 'Inbound', 'Technical Support', 412, 14, 'Frustrated', 'Escalated',
      '[{"t":0,"speaker":"AI","text":"Thanks for calling Veridian. I can see you''re calling from Arclight Bank — are you calling about the sign-in issue?"},{"t":6,"speaker":"Caller","text":"Yes, forty of our advisors are stuck in a login loop since this morning. This is urgent."},{"t":15,"speaker":"Agent","text":"I''m sorry about that, Priya. I can see the SSO certificate was rotated at 8:02. Let me check the SAML metadata."},{"t":48,"speaker":"Caller","text":"We have clients waiting. How long will this take?"},{"t":62,"speaker":"Agent","text":"I''m escalating to our on-call engineer now and opening a Critical ticket so you get updates every 15 minutes."}]',
      'Arclight Bank reported an SSO login loop affecting 40 advisors after an IdP certificate rotation. Caller was frustrated about client impact. Escalated to on-call engineering with a Critical ticket and 15-minute updates.', now() - interval '40 minutes'),
    (uid, 'CA2b91e4d77c0a4f19b3e8d240', 'Lukas Brenner', '+49 89 555 0177', 'Teraform Industrial', 'Inbound', 'Sales', 538, 9, 'Positive', 'Sale Closed',
      '[{"t":0,"speaker":"AI","text":"Welcome back, Lukas. Routing you to your account team for the dealer portal."},{"t":5,"speaker":"Caller","text":"We want to roll the dealer portal out to our 60 Austrian dealers this quarter."},{"t":19,"speaker":"Agent","text":"Great — that fits the expansion pricing. I can co-term the seats with your renewal."},{"t":71,"speaker":"Caller","text":"Perfect. Send the order form and we''ll sign today."},{"t":80,"speaker":"Agent","text":"Done. You''ll have it in your inbox in two minutes."}]',
      'Teraform Industrial agreed to extend the dealer partner portal to 60 Austrian dealers. Seats co-termed with the renewal; order form sent for same-day signature.', now() - interval '2 hours'),
    (uid, 'CA9d40a6b31f2e4c7aa6d81f57', 'Amara Okafor', '+1 (415) 555-0142', 'Corvane Systems', 'Outbound', 'Sales', 326, 0, 'Positive', 'Callback Scheduled',
      '[{"t":0,"speaker":"Agent","text":"Hi Amara, it''s Jordan from Veridian — I saw your workspace is at 92% of its seats."},{"t":8,"speaker":"Caller","text":"Yes, we''re onboarding the EMEA team. We''ll need about 400 more seats."},{"t":30,"speaker":"Agent","text":"Volume pricing kicks in at 250 seats, so you''d get 10% off. Shall I prepare a quote?"},{"t":44,"speaker":"Caller","text":"Please, and call me Thursday once finance has reviewed it."}]',
      'Usage-led expansion call with Corvane Systems: ~400 additional seats for EMEA. Quote with 10% volume discount to be prepared; callback scheduled for Thursday after finance review.', now() - interval '5 hours'),
    (uid, 'CAc1e8f2093ab74d1e8f6b2a90', 'Jamie Lee', '+44 20 5550 0199', 'Northvale Retail', 'AI Handover', 'Technical Support', 184, 3, 'Neutral', 'Resolved',
      '[{"t":0,"speaker":"AI","text":"Hi, this is Aria, Veridian''s virtual agent. How can I help?"},{"t":4,"speaker":"Caller","text":"Loyalty points weren''t applied to a split shipment."},{"t":12,"speaker":"AI","text":"I found order 88213. I''m handing you to a specialist with the details."},{"t":20,"speaker":"Agent","text":"Thanks Jamie, I''ve applied the 1,200 points manually and fixed the rule for split shipments."}]',
      'AI agent Aria identified a loyalty points issue on a split shipment and warm-transferred to a human. Points applied manually and the loyalty rule corrected.', now() - interval '7 hours'),
    (uid, 'CA5a7c3e19d2b84f60a1c4e7b2', 'Owen Hart', '+1 (206) 555-0135', 'Quarry Labs', 'Inbound', 'Billing', 245, 31, 'Frustrated', 'Resolved',
      '[{"t":0,"speaker":"AI","text":"You''ve reached Veridian billing. I see an overdue balance on your account — is that what you''re calling about?"},{"t":7,"speaker":"Caller","text":"Yes, we were never sent invoice 0502 and now there''s a late fee."},{"t":20,"speaker":"Agent","text":"Sorry about that, Owen. I''ll waive the late fee and text you a secure payment link right now."},{"t":41,"speaker":"Caller","text":"Okay, that works. Thanks."}]',
      'Quarry Labs disputed a late fee on overdue invoice INV-2026-0502, saying it was never received. Late fee waived once and a secure payment link sent by SMS.', now() - interval '1 day'),
    (uid, 'CA0f6b2d84e9c14a3b97d5e1a8', 'Dr. Nia Brooks', '+1 (617) 555-0164', 'Basalt Health', 'Inbound', 'Technical Support', 298, 22, 'Neutral', 'Resolved',
      '[{"t":0,"speaker":"AI","text":"Thanks for calling Veridian support. Please briefly describe your request."},{"t":5,"speaker":"Caller","text":"We need an export of consent records for a HIPAA audit."},{"t":14,"speaker":"Agent","text":"I can generate that with full audit metadata. You''ll get an expiring link within the hour."}]',
      'Basalt Health requested a consent-records export for a HIPAA audit. Export generated with audit metadata; secure link delivered within the hour.', now() - interval '1 day 3 hours'),
    (uid, 'CAe4b8d19a0c3f4e72b6a1d9c3', 'Marco Silva', '+1 (312) 555-0123', 'Halcyon Logistics', 'Outbound', 'Sales', 28, 0, 'Neutral', 'Voicemail Left',
      '[{"t":0,"speaker":"Agent","text":"Voicemail drop: Q4 Renewal Outreach template played."}]',
      'Power dialer reached voicemail; Q4 renewal voicemail template dropped automatically.', now() - interval '1 day 6 hours'),
    (uid, 'CA8c2f5e71b9d04a6e83f1c2d7', 'Sofia Rossi', '+1 (858) 555-0110', 'Lumen Biotech', 'AI Handover', 'Sales', 176, 2, 'Positive', 'Resolved',
      '[{"t":0,"speaker":"AI","text":"Hi Sofia, I''m Echo. I see you have an open clinical trial CRM proposal."},{"t":6,"speaker":"Caller","text":"Can you confirm the PO number on our last invoice?"},{"t":11,"speaker":"AI","text":"It''s PO 7781-LB on INV-2026-0549. Anything else?"},{"t":17,"speaker":"Caller","text":"No, that''s all. Thank you!"}]',
      'AI agent Echo answered a PO number question for Lumen Biotech (PO 7781-LB on INV-2026-0549) without human involvement.', now() - interval '2 days'),
    (uid, 'CA3d9a1f6c2e8b4d05a7c9e1f4', 'Unknown caller', '+1 (305) 555-0101', null, 'Inbound', 'Sales', 95, 41, 'Neutral', 'Callback Scheduled',
      '[{"t":0,"speaker":"AI","text":"Thanks for calling Veridian sales. All agents are busy — would you like a callback?"},{"t":6,"speaker":"Caller","text":"Yes, I''m evaluating contact center platforms for 120 agents."},{"t":15,"speaker":"AI","text":"Got it. An account executive will call you back within 15 minutes."}]',
      'New inbound lead evaluating a 120-seat contact center. Queue wait exceeded SLA; auto-callback scheduled within 15 minutes.', now() - interval '2 days 4 hours'),
    (uid, 'CA6b0e3c9d1a7f4e28c5b9d3a6', 'Amara Okafor', '+1 (415) 555-0142', 'Corvane Systems', 'Inbound', 'Technical Support', 260, 12, 'Positive', 'Resolved',
      '[{"t":0,"speaker":"Caller","text":"Our forecast rollup is missing the EMEA commit category."},{"t":9,"speaker":"Agent","text":"A filter in last week''s template excluded it. I''ve restored it — your numbers reconcile to $12.4M now."},{"t":24,"speaker":"Caller","text":"That''s it, thank you so much."}]',
      'Corvane forecast rollup missing EMEA commit category. Template filter corrected; rollup reconciles to $12.4M.', now() - interval '3 days');

  insert into public.tickets (user_id, ticket_number, account_name, subject, channel, priority, status, created_at) values
    (uid, 'TCK-10486', 'Northvale Retail', 'WhatsApp: customer asking for delivery ETA on order 88240', 'WhatsApp', 'Low', 'Open', now() - interval '25 minutes'),
    (uid, 'TCK-10484', 'Quarry Labs', 'WhatsApp: please resend invoice INV-2026-0502 with PO', 'WhatsApp', 'Medium', 'Open', now() - interval '2 hours');

  insert into public.workflow_automations (user_id, name, trigger_event, action_task, is_active, runs_count) values
    (uid, 'Sale Closed calls win the deal & send the invoice', 'call.sale_closed', 'deal.win_and_invoice', true, 12),
    (uid, 'Escalated calls open a Critical ticket', 'call.escalated', 'ticket.create_from_call', true, 7);

  insert into public.activity_events (user_id, module, summary, created_at) values
    (uid, 'voice', 'Priya Raman (Arclight Bank) call escalated — Critical ticket opened', now() - interval '40 minutes'),
    (uid, 'voice', 'Lukas Brenner (Teraform Industrial) call dispositioned Sale Closed', now() - interval '2 hours');

  return true;
end;
$$;

revoke all on function public.seed_contact_center() from public, anon;
grant execute on function public.seed_contact_center() to authenticated;

-- 'voice' joins the activity feed modules.
alter table public.activity_events drop constraint if exists activity_events_module_check;
alter table public.activity_events add constraint activity_events_module_check
  check (module in ('sales', 'service', 'finance', 'flow', 'agents', 'system', 'voice'));
