export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type RowTable<Row, Insert = Partial<Row>, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  role: "user" | "admin" | "hoca";
  quran_level: QuranLevel | null;
  vehicle_type: string;
  xp: number;
  streak_current: number;
  streak_last_date: string;
  badges: string[];
  total_zikir: number;
  location_city: string | null;
  location_country: string | null;
  location_lat: number | null;
  location_lng: number | null;
  onboarding_completed: boolean;
  theme_preference: "light" | "dark" | "system";
  notification_preferences: {
    focus?: boolean;
    prayer?: boolean;
    community?: boolean;
  };
  created_at: string;
  updated_at: string;
};

export type QuranLevel = "beginner" | "alphabet" | "fluent" | "helper";
export type HocaProfileRow = {
  id: string;
  user_id: string | null;
  display_name: string;
  title: string;
  bio: string;
  specialties: string[];
  photo_url: string | null;
  is_active: boolean;
  is_placeholder: boolean;
  created_at: string;
  updated_at: string;
};
export type HocaAvailabilityRow = {
  id: string;
  hoca_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  is_recurring: boolean;
  specific_date: string | null;
  created_at: string;
};
export type HocaTimeOffRow = {
  id: string;
  hoca_id: string;
  start_datetime: string;
  end_datetime: string;
  reason: string | null;
  created_at: string;
};
export type AppointmentStatus =
  "pending" | "confirmed" | "completed" | "cancelled" | "no_show";
export type AppointmentRow = {
  id: string;
  hoca_id: string;
  student_id: string;
  scheduled_start: string;
  scheduled_end: string;
  status: AppointmentStatus;
  topic_notes: string;
  created_at: string;
  cancelled_at: string | null;
  cancellation_reason: string | null;
};
export type AppointmentNoteRow = {
  id: string;
  appointment_id: string;
  author_id: string;
  author_role: "student" | "hoca";
  surah_name: string | null;
  start_ayah: number | null;
  end_ayah: number | null;
  topics_covered: string[];
  performance_note: string | null;
  student_reflection: string | null;
  next_assignment: string | null;
  difficulty_rating: number | null;
  created_at: string;
  updated_at: string;
};
export type QuranPeerMatchRow = {
  id: string;
  requester_id: string;
  helper_id: string;
  status: "pending" | "accepted" | "declined" | "cancelled";
  message: string;
  created_at: string;
  responded_at: string | null;
};
export type QuranStudyGoalRow = {
  id: string;
  user_id: string;
  title: string;
  progress_percent: number;
  daily_ayah_goal: number;
  daily_minutes_goal: number;
  created_at: string;
  updated_at: string;
};

export type GroupRow = {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  group_code: string;
  member_count: number;
  created_at: string;
  updated_at: string;
};

export type GroupMemberRow = {
  id: string;
  group_id: string;
  user_id: string;
  joined_at: string;
  role: "owner" | "member";
};

export type ChatMessageRow = {
  id: string;
  sender_id: string;
  receiver_id: string | null;
  group_id: string | null;
  context_id: string | null;
  content: string;
  is_read: boolean;
  edited_at: string | null;
  deleted_at: string | null;
  created_at: string;
};

export type QuranThreadSummary = {
  context_id: string;
  kind: "peer" | "appointment";
  unread_count: number;
  last_message: string | null;
  last_message_at: string | null;
};
export type QuranStudyRoomRow = {
  id: string;
  group_id: string;
  name: string;
  creator_id: string;
  surah_target: number;
  start_ayah: number;
  end_ayah: number;
  scheduled_at: string | null;
  max_participants: number;
  is_active: boolean;
  created_at: string;
};
export type QuranStudyRoomMemberRow = {
  id: string;
  room_id: string;
  user_id: string;
  status: "invited" | "accepted" | "declined";
  joined_at: string;
};

export type XpEventRow = {
  id: string;
  user_id: string;
  source_type: string;
  source_id: string;
  label: string;
  xp_amount: number;
  created_at: string;
};

export type FocusSessionRow = {
  id: string;
  user_id: string;
  task_label: string;
  intention_text: string;
  timer_type: "countdown" | "stopwatch";
  planned_duration_seconds: number;
  actual_duration_seconds: number;
  started_at: string;
  ended_at: string;
  completed: boolean;
  linked_journal_entry_id: string | null;
  xp_awarded: number;
  interruption_count: number;
  total_away_seconds: number;
  focus_quality_rating: number | null;
  post_session_note: string;
  created_at: string;
};

export type MosqueEventCategory =
  "sohbet" | "egitim" | "yardim" | "genclik" | "ozel";
export type MosqueEventRow = {
  id: string;
  title: string;
  description: string;
  event_date: string;
  category: MosqueEventCategory;
  cover_image_url: string | null;
  gallery_image_urls: string[];
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type JournalEntryRow = {
  id: string;
  user_id: string;
  date: string;
  mood: number | null;
  energy: number | null;
  stress: number | null;
  sleep: number | null;
  content: string;
  moments: string[];
  self_note: string;
  tags: string[];
  ritual_type: "sabah" | "aksam" | null;
  entry_mode: "quick" | "full";
  niyet_text: string;
  beklenen_zorluk_text: string;
  gratitude_text: string;
  xp_awarded: number;
  created_at: string;
  updated_at: string;
};

export type WeeklyInsightRow = {
  id: string;
  user_id: string;
  week_start_date: string;
  insight_text_array: string[];
  generated_at: string;
};

export type GeographyRow = "filistin" | "dogu_turkistan";
export type RegionalAwarenessContentRow = {
  id: string;
  geography: GeographyRow;
  section:
    | "history"
    | "displacement"
    | "today"
    | "detention"
    | "culture"
    | "solidarity";
  title: string;
  body: string;
  source_label: string;
  source_url: string;
  order_index: number;
  section_title: string;
  content_body: string;
  source_name: string;
  display_order: number;
  action_cue: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};
export type AwarenessQuizQuestionRow = {
  id: string;
  geography: GeographyRow;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation_text: string;
  source_url: string;
  order_index: number;
  created_at: string;
  updated_at: string;
};
export type UserQuizAttemptRow = {
  id: string;
  user_id: string;
  geography: GeographyRow;
  score: number;
  xh_awarded: number;
  completed_at: string;
};

export type AwarenessEngagementRow = {
  id: string;
  user_id: string;
  geography: GeographyRow;
  content_id: string;
  event_type:
    | "section_read"
    | "action_opened"
    | "quiz_completed"
    | "narrative_completed"
    | "shared";
  metadata: Json;
  created_at: string;
  updated_at: string;
};

export type ProfessionTrackRow = {
  id: string;
  profession_name: string;
  icon: string;
  description: string;
  color_accent: string;
  created_at: string;
  updated_at: string;
};

export type ProfessionLessonRow = {
  id: string;
  track_id: string;
  title: string;
  order_index: number;
  duration_estimate_minutes: number;
  content_body: Json;
  source_references: Json;
  xp_reward: number;
  created_at: string;
  updated_at: string;
};

export type UserProfessionTrackRow = {
  id: string;
  user_id: string;
  track_id: string;
  followed_at: string;
};

export type UserLessonProgressRow = {
  id: string;
  user_id: string;
  lesson_id: string;
  completed_at: string;
  reflection_note: string | null;
};

export type AsmaUlHusnaRow = {
  order_number: number;
  arabic_text: string;
  transliteration_turkish: string;
  meaning_turkish: string;
  brief_reflection: string;
};

export type UserAsmaReflectionRow = {
  id: string;
  user_id: string;
  asma_order_number: number;
  is_favorite: boolean;
  reflection_note: string;
  created_at: string;
  updated_at: string;
};

export type DuaLibraryRow = {
  id: string;
  category: "quran" | "hadith" | "companions";
  occasion: string;
  title: string;
  arabic_text: string;
  turkish_meaning: string;
  source_citation: string;
  source_url: string;
  context_note: string;
};

export type JournalSpiritualLinkRow = {
  id: string;
  user_id: string;
  journal_entry_id: string;
  entry_date: string;
  entry_kind: "asma" | "dua";
  reference_id: string;
  display_label: string;
  reflection_note: string | null;
  xp_awarded: number;
  created_at: string;
};

export type IntegratedActivityRow = {
  id: string;
  category: string;
  label: string;
  detail: string;
  xp_amount: number;
  occurred_at: string;
  source_view: string;
};

export type FeedbackType =
  "suggestion" | "bug" | "usability" | "content" | "performance" | "other";
export type FeedbackStatus =
  "received" | "reviewing" | "planned" | "completed" | "closed";
export type FeedbackRow = {
  id: string;
  user_id: string;
  type: FeedbackType;
  title: string;
  message: string;
  rating: number | null;
  page_path: string;
  status: FeedbackStatus;
  admin_response: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminFeedbackRow = Omit<FeedbackRow, "reviewed_by"> & {
  display_name: string;
  avatar_url: string | null;
  total_count: number;
};

export type QuranSurahProgressRow = {
  id: string;
  user_id: string;
  surah_id: number;
  read_status: "none" | "started" | "reading" | "completed";
  memorize_status: "none" | "studying" | "reviewing" | "memorized";
  completed_ayahs: number;
  total_errors: number;
  difficult_ayahs: number[];
  last_study_date: string | null;
  created_at: string;
  updated_at: string;
};

export type QuranStreakRow = {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string | null;
  total_days: number;
  streak_freeze_available: boolean;
  created_at: string;
  updated_at: string;
};

export type QuranExerciseResultRow = {
  id: string;
  user_id: string;
  exercise_type:
    "completion" | "ordering" | "tajweed" | "spaced" | "meaning" | "letters";
  surah_id: number | null;
  score: number;
  total_questions: number;
  time_spent_seconds: number;
  answers: Json;
  created_at: string;
};

export type QuranHasanatSource =
  "exercise" | "streak" | "review" | "milestone" | "appointment" | "daily";
export type QuranReviewScheduleRow = {
  id: string;
  user_id: string;
  surah_id: number;
  start_ayah: number;
  end_ayah: number;
  next_review_date: string;
  interval_index: number;
  review_count: number;
  last_review_date: string | null;
};
export type QuranTeacherReviewRow = {
  id: string;
  appointment_id: string;
  hoca_id: string;
  student_id: string;
  rating: number;
  comment: string;
  published: boolean;
  created_at: string;
};
export type QuranHasanatRow = {
  id: string;
  user_id: string;
  amount: number;
  source: QuranHasanatSource;
  description: string;
  exercise_id: string | null;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      quran_peer_profiles: RowTable<{user_id:string;level:QuranLevel;current_surah:number;learning_goal:'tajweed'|'khatm'|'memorize'|'practice';availability:Record<string,string[]>;study_preference:'reading'|'written'|'listening';bio_short:string;timezone:string;discoverable:boolean;last_active_at:string;updated_at:string}>;
      profiles: RowTable<ProfileRow>;
      journal_entries: RowTable<JournalEntryRow>;
      weekly_insights: RowTable<WeeklyInsightRow>;
      quran_notes: RowTable<{
        id: string;
        user_id: string;
        date: string;
        sure: string;
        ayet: string;
        tefsir: string;
        ders: string;
        created_at: string;
      }>;
      hadis_notes: RowTable<{
        id: string;
        user_id: string;
        date: string;
        metin: string;
        kaynak: string;
        konu: string;
        uygulama: string;
        created_at: string;
      }>;
      lesson_entries: RowTable<{
        id: string;
        user_id: string;
        date: string;
        title: string;
        wrong: string;
        learned: string;
        severity: number | null;
        created_at: string;
      }>;
      sukur_entries: RowTable<{
        id: string;
        user_id: string;
        date: string;
        text: string;
        nimet1: string;
        nimet2: string;
        nimet3: string;
        created_at: string;
      }>;
      eisenhower_tasks: RowTable<{
        id: string;
        user_id: string;
        quadrant: "q1" | "q2" | "q3" | "q4";
        text: string;
        done: boolean;
        completed_at: string | null;
        created_at: string;
      }>;
      tespih_log: RowTable<{
        id: string;
        user_id: string;
        date: string;
        count: number;
      }>;
      friendships: RowTable<{
        id: string;
        user_id: string;
        friend_id: string;
        status: "pending" | "accepted";
        created_at: string;
      }>;
      chat_messages: RowTable<ChatMessageRow>;
      quran_study_rooms: RowTable<QuranStudyRoomRow>;
      quran_study_room_members: RowTable<QuranStudyRoomMemberRow>;
      groups: RowTable<GroupRow>;
      group_members: RowTable<GroupMemberRow>;
      xp_events: RowTable<XpEventRow>;
      focus_sessions: RowTable<FocusSessionRow>;
      mosque_events: RowTable<MosqueEventRow>;
      hoca_profiles: RowTable<HocaProfileRow>;
      hoca_availability: RowTable<HocaAvailabilityRow>;
      hoca_time_off: RowTable<HocaTimeOffRow>;
      appointments: RowTable<AppointmentRow>;
      appointment_notes: RowTable<AppointmentNoteRow>;
      quran_peer_matches: RowTable<QuranPeerMatchRow>;
      quran_study_goals: RowTable<QuranStudyGoalRow>;
      feedback: RowTable<FeedbackRow>;
      regional_awareness_content: RowTable<RegionalAwarenessContentRow>;
      awareness_quiz_questions: RowTable<AwarenessQuizQuestionRow>;
      user_quiz_attempts: RowTable<UserQuizAttemptRow>;
      awareness_engagement_log: RowTable<AwarenessEngagementRow>;
      profession_tracks: RowTable<ProfessionTrackRow>;
      profession_lessons: RowTable<ProfessionLessonRow>;
      user_profession_tracks: RowTable<UserProfessionTrackRow>;
      user_lesson_progress: RowTable<UserLessonProgressRow>;
      asma_ul_husna: RowTable<AsmaUlHusnaRow>;
      user_asma_reflections: RowTable<UserAsmaReflectionRow>;
      dua_library: RowTable<DuaLibraryRow>;
      user_dua_favorites: RowTable<{
        id: string;
        user_id: string;
        dua_id: string;
        created_at: string;
      }>;
      journal_spiritual_links: RowTable<JournalSpiritualLinkRow>;
      wheel_history: RowTable<{
        id: string;
        user_id: string;
        content_type: "verse" | "hadith";
        content_id: string;
        reveal_date: string;
        is_daily: boolean;
        shown_at: string;
      }>;
      quran_surah_progress: RowTable<QuranSurahProgressRow>;
      quran_streaks: RowTable<QuranStreakRow>;
      quran_exercise_results: RowTable<QuranExerciseResultRow>;
      quran_hasanat: RowTable<QuranHasanatRow>;
      // Server-only answer registry; RLS/grants deny client access.
      quran_practice_keys: RowTable<{
        practice_type: string;
        question_id: string;
        answer: string;
        surah_id: number;
        ayah: number;
        topic: string;
      }>;
      quran_review_schedule: RowTable<QuranReviewScheduleRow>;
      quran_leaderboard_preferences: RowTable<{
        user_id: string;
        opted_in: boolean;
        alias_seed: string;
      }>;
      quran_teacher_reviews: RowTable<QuranTeacherReviewRow>;
      vicdan_duel_ghosts: RowTable<{
        id: string;
        user_id: string | null;
        display_name: string;
        rank_label: string;
        accuracy: number;
        avg_response_ms: number;
        total_score: number;
        created_at: string;
      }>;
      awareness_questions_v2: RowTable<{
        id: string;
        geography: string;
        territory_id: string;
        topic: string;
        kind: "mcq" | "estimate" | "chronology" | "fact_check";
        difficulty: number;
        prompt: string;
        payload: Json;
        explanation: string;
        source_name: string;
        source_url: string;
        is_active: boolean;
        version: number;
        created_at: string;
      }>;
      user_question_mastery: RowTable<{
        user_id: string;
        question_id: string;
        seen_count: number;
        correct_count: number;
        wrong_count: number;
        box: number;
        last_seen_at: string;
        next_review_at: string;
        updated_at: string;
      }>;
      user_territory_progress: RowTable<{
        user_id: string;
        territory_id: string;
        geography: string;
        stars: number;
        illuminated_at: string | null;
        updated_at: string;
      }>;
    };
    Views: {
      public_profile_summary: {
        Row: Pick<
          ProfileRow,
          | "id"
          | "display_name"
          | "avatar_url"
          | "xp"
          | "streak_current"
          | "badges"
        >;
        Relationships: [];
      };
    };
    Functions: {
      save_quran_peer_profile: { Args: { payload: Json }; Returns: Json };
      discover_quran_peers: { Args: Record<string, never>; Returns: Json };
      smart_match_quran_peer: { Args: Record<string, never>; Returns: Json };
      request_quran_peer_v2: { Args: { target_user_id: string; note: string }; Returns: string };
      get_peer_workspace: { Args: { target_match_id: string }; Returns: Json };
      peer_study_action: { Args: { target_match_id: string; action: string; payload: Json }; Returns: Json };
      set_peer_weekly_goal: { Args: { target_match_id: string; page_goal: number }; Returns: undefined };
      send_quran_message: {
        Args: { target_context: string; message_content: string };
        Returns: ChatMessageRow;
      };
      mark_quran_thread_read: {
        Args: { target_context: string; message_ids: string[] };
        Returns: number;
      };
      get_quran_thread_summaries: {
        Args: Record<string, never>;
        Returns: QuranThreadSummary[];
      };
      update_quran_message: {
        Args: { target_message_id: string; new_content: string };
        Returns: void;
      };
      delete_quran_message: {
        Args: { target_message_id: string };
        Returns: void;
      };
      reschedule_hoca_appointment: {
        Args: {
          target_appointment_id: string;
          new_start: string;
          new_notes?: string;
        };
        Returns: AppointmentRow;
      };
      create_quran_study_room: {
        Args: {
          room_name: string;
          target_surah: number;
          first_ayah: number;
          last_ayah: number;
          invited_users: string[];
          study_time?: string | null;
        };
        Returns: QuranStudyRoomRow;
      };
      respond_quran_room_invite: {
        Args: { target_room: string; accept_invite: boolean };
        Returns: QuranStudyRoomRow;
      };
      create_group: {
        Args: { group_name: string; group_description?: string };
        Returns: GroupRow;
      };
      preview_group_by_code: {
        Args: { lookup_code: string };
        Returns: Array<
          Pick<
            GroupRow,
            "id" | "name" | "description" | "group_code" | "member_count"
          >
        >;
      };
      join_group_by_code: { Args: { join_code: string }; Returns: string };
      get_my_groups: { Args: Record<string, never>; Returns: GroupRow[] };
      get_group_roster: {
        Args: { target_group_id: string };
        Returns: Array<{
          user_id: string;
          display_name: string;
          avatar_url: string | null;
          xp: number;
          streak_current: number;
          badges: string[];
          role: "owner" | "member";
          joined_at: string;
        }>;
      };
      leave_group: { Args: { target_group_id: string }; Returns: boolean };
      delete_group: { Args: { target_group_id: string }; Returns: boolean };
      rotate_group_code: { Args: { target_group_id: string }; Returns: string };
      send_group_message: {
        Args: { target_group_id: string; message_content: string };
        Returns: ChatMessageRow;
      };
      get_friends_with_last_message: {
        Args: { requesting_user: string };
        Returns: Array<{
          friend_id: string;
          display_name: string;
          avatar_url: string | null;
          xp: number;
          streak_current: number;
          friendship_id: string;
          last_message: string | null;
          last_message_at: string | null;
          unread_count: number;
        }>;
      };
      search_users_by_name: {
        Args: { search_term: string; requesting_user: string };
        Returns: Array<{
          id: string;
          display_name: string;
          avatar_url: string | null;
          xp: number;
          streak_current: number;
        }>;
      };
      is_app_admin: { Args: Record<string, never>; Returns: boolean };
      ensure_my_profile: { Args: Record<string, never>; Returns: ProfileRow };
      submit_feedback: {
        Args: {
          feedback_type: FeedbackType;
          feedback_title: string;
          feedback_message: string;
          feedback_rating?: number | null;
          feedback_page_path?: string;
        };
        Returns: string;
      };
      admin_feedback_stats: {
        Args: Record<string, never>;
        Returns: Array<{
          total_count: number;
          received_count: number;
          reviewing_count: number;
          planned_count: number;
          completed_count: number;
          average_rating: number | null;
        }>;
      };
      admin_list_feedback: {
        Args: {
          filter_status?: string | null;
          filter_type?: string | null;
          filter_rating?: number | null;
          search_text?: string | null;
          sort_order?: string;
          page_number?: number;
          page_size?: number;
          include_archived?: boolean;
          filter_from?: string | null;
          filter_to?: string | null;
        };
        Returns: AdminFeedbackRow[];
      };
      admin_update_feedback: {
        Args: {
          target_id: string;
          next_status: FeedbackStatus;
          response_text?: string | null;
          archive_item?: boolean;
        };
        Returns: undefined;
      };
      complete_profession_lesson: {
        Args: { target_lesson_id: string; reflection_text?: string | null };
        Returns: Array<{
          awarded: boolean;
          xp_awarded: number;
          track_completed: boolean;
        }>;
      };
      log_spiritual_to_journal: {
        Args: {
          target_kind: "asma" | "dua";
          target_reference_id: string;
          reflection_text?: string | null;
        };
        Returns: Array<{
          journal_entry_id: string;
          journal_content: string;
          xp_awarded: number;
          daily_xp_count: number;
        }>;
      };
      get_my_activity_log: {
        Args: { from_date?: string | null; to_date?: string | null };
        Returns: IntegratedActivityRow[];
      };
      generate_weekly_insights: {
        Args: { target_week_start?: string | null };
        Returns: WeeklyInsightRow[];
      };
      record_wheel_reveal: {
        Args: {
          requested_type: "verse" | "hadith";
          requested_content_id: string;
          daily_reveal?: boolean;
        };
        Returns: Array<{ content_id: string; shown_at: string }>;
      };
      admin_search_quran_users: {
        Args: { search_text: string };
        Returns: Array<{
          id: string;
          display_name: string;
          email: string;
          avatar_url: string | null;
          role: "user" | "admin" | "hoca";
        }>;
      };
      admin_set_quran_role: {
        Args: { target_user_id: string; next_role: "user" | "hoca" | "admin" };
        Returns: string;
      };
      record_quran_activity: {
        Args: Record<string, never>;
        Returns: QuranStreakRow;
      };
      get_my_hasanat_total: {
        Args: Record<string, never>;
        Returns: number;
      };
      submit_quran_practice: {
        Args: {
          session_id: string;
          practice_type: string;
          practice_score: number;
          question_count: number;
          elapsed_seconds: number;
          practice_answers: Json;
        };
        Returns: { reward: number; replayed: boolean };
      };
      get_quran_weekly_leaderboard: {
        Args: Record<string, never>;
        Returns: Array<{ alias: string; points: number; is_me: boolean }>;
      };
      get_quran_teacher_reviews: {
        Args: { target_hoca_id: string };
        Returns: Array<{ rating: number; comment: string; created_at: string }>;
      };
      get_hoca_available_slots: {
        Args: { target_hoca_id: string; target_date: string };
        Returns: Array<{ slot_start: string; slot_end: string }>;
      };
      get_hoca_available_days: {
        Args: { target_hoca_id: string; month_date: string };
        Returns: Array<{ available_date: string; slot_count: number }>;
      };
      book_hoca_appointment: {
        Args: { target_hoca_id: string; target_start: string; notes?: string };
        Returns: AppointmentRow;
      };
      cancel_hoca_appointment: {
        Args: { target_appointment_id: string; reason?: string };
        Returns: AppointmentRow;
      };
      get_my_quran_appointments: {
        Args: Record<string, never>;
        Returns: Array<
          AppointmentRow & {
            hoca_name: string;
            hoca_title: string;
            hoca_photo: string | null;
            student_name: string;
            student_avatar: string | null;
          }
        >;
      };
      browse_quran_helpers: {
        Args: Record<string, never>;
        Returns: Array<{
          id: string;
          display_name: string;
          avatar_url: string | null;
          xp: number;
          quran_level: QuranLevel;
        }>;
      };
      send_quran_peer_request: {
        Args: { target_helper_id: string; request_message?: string };
        Returns: QuranPeerMatchRow;
      };
      respond_quran_peer_match: {
        Args: { target_match_id: string; accept_request: boolean };
        Returns: QuranPeerMatchRow;
      };
      get_my_quran_peer_matches: {
        Args: Record<string, never>;
        Returns: Array<{
          id: string;
          partner_id: string;
          partner_name: string;
          partner_avatar: string | null;
          direction: "sent" | "received";
          status: QuranPeerMatchRow["status"];
          message: string;
          created_at: string;
        }>;
      };
      join_quran_peer_queue: {
        Args: Record<string, never>;
        Returns: Array<{
          state: "waiting" | "matched" | "request_pending";
          match_id: string | null;
          partner_id: string | null;
          partner_name: string | null;
          partner_avatar: string | null;
          queued_at: string | null;
        }>;
      };
      get_my_quran_peer_queue: {
        Args: Record<string, never>;
        Returns: Array<{ queued_at: string }>;
      };
      leave_quran_peer_queue: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      leave_quran_peer_match: {
        Args: { target_match_id: string };
        Returns: boolean;
      };
      delete_my_account: {
        Args: { confirmation_text: string };
        Returns: boolean;
      };
      get_group_atlas_progress: {
        Args: { target_group_id: string };
        Returns: Array<{
          illuminated_territories: number;
          total_stars: number;
          contributing_members: number;
        }>;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
