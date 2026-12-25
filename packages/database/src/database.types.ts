export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      accommodation_photos: {
        Row: {
          accommodation_id: string;
          bytes: number;
          caption: string;
          content_type: string;
          created_at: string;
          credit: string;
          height: number | null;
          id: string;
          license: string;
          license_url: string | null;
          media_added_at: string | null;
          media_id: string | null;
          position: number;
          rights: string;
          source_page: string;
          source_url: string;
          storage_path: string;
          updated_at: string;
          width: number | null;
          year_taken: number | null;
        };
        Insert: {
          accommodation_id: string;
          bytes: number;
          caption: string;
          content_type: string;
          created_at?: string;
          credit: string;
          height?: number | null;
          id?: string;
          license: string;
          license_url?: string | null;
          media_added_at?: string | null;
          media_id?: string | null;
          position: number;
          rights: string;
          source_page: string;
          source_url: string;
          storage_path: string;
          updated_at?: string;
          width?: number | null;
          year_taken?: number | null;
        };
        Update: {
          accommodation_id?: string;
          bytes?: number;
          caption?: string;
          content_type?: string;
          created_at?: string;
          credit?: string;
          height?: number | null;
          id?: string;
          license?: string;
          license_url?: string | null;
          media_added_at?: string | null;
          media_id?: string | null;
          position?: number;
          rights?: string;
          source_page?: string;
          source_url?: string;
          storage_path?: string;
          updated_at?: string;
          width?: number | null;
          year_taken?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "accommodation_photos_accommodation_id_fkey";
            columns: ["accommodation_id"];
            isOneToOne: false;
            referencedRelation: "accommodations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "accommodation_photos_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      accommodation_research: {
        Row: {
          accommodation_id: string;
          checked_on: string;
          created_at: string;
          record: NonNullable<Json>;
          record_id: string;
          updated_at: string;
        };
        Insert: {
          accommodation_id: string;
          checked_on: string;
          created_at?: string;
          record: NonNullable<Json>;
          record_id: string;
          updated_at?: string;
        };
        Update: {
          accommodation_id?: string;
          checked_on?: string;
          created_at?: string;
          record?: NonNullable<Json>;
          record_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "accommodation_research_accommodation_id_fkey";
            columns: ["accommodation_id"];
            isOneToOne: true;
            referencedRelation: "accommodations";
            referencedColumns: ["id"];
          },
        ];
      };
      accommodations: {
        Row: {
          created_at: string;
          description: string;
          destination_id: string | null;
          id: string;
          location: string;
          media_id: string | null;
          name: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description: string;
          destination_id?: string | null;
          id?: string;
          location: string;
          media_id?: string | null;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          destination_id?: string | null;
          id?: string;
          location?: string;
          media_id?: string | null;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "accommodations_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "accommodations_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      business_profile: {
        Row: {
          about_summary: string | null;
          address_city: string | null;
          address_country: string;
          address_locality: string | null;
          address_postal_code: string | null;
          address_region: string | null;
          address_street: string | null;
          bing_verification: string | null;
          brand_name: string;
          email: string | null;
          facebook_url: string | null;
          founded_year: number | null;
          google_business_url: string | null;
          google_maps_url: string | null;
          google_verification: string | null;
          gstin: string | null;
          hours_note: string | null;
          id: boolean;
          instagram_url: string | null;
          legal_name: string | null;
          linkedin_url: string | null;
          opening_hours: NonNullable<Json>;
          phone: string | null;
          pinterest_url: string | null;
          privacy_email: string | null;
          registrations: NonNullable<Json>;
          service_area: string | null;
          share_media_id: string | null;
          site_description: string | null;
          updated_at: string;
          whatsapp: string | null;
          x_url: string | null;
          youtube_url: string | null;
        };
        Insert: {
          about_summary?: string | null;
          address_city?: string | null;
          address_country?: string;
          address_locality?: string | null;
          address_postal_code?: string | null;
          address_region?: string | null;
          address_street?: string | null;
          bing_verification?: string | null;
          brand_name?: string;
          email?: string | null;
          facebook_url?: string | null;
          founded_year?: number | null;
          google_business_url?: string | null;
          google_maps_url?: string | null;
          google_verification?: string | null;
          gstin?: string | null;
          hours_note?: string | null;
          id?: boolean;
          instagram_url?: string | null;
          legal_name?: string | null;
          linkedin_url?: string | null;
          opening_hours?: NonNullable<Json>;
          phone?: string | null;
          pinterest_url?: string | null;
          privacy_email?: string | null;
          registrations?: NonNullable<Json>;
          service_area?: string | null;
          share_media_id?: string | null;
          site_description?: string | null;
          updated_at?: string;
          whatsapp?: string | null;
          x_url?: string | null;
          youtube_url?: string | null;
        };
        Update: {
          about_summary?: string | null;
          address_city?: string | null;
          address_country?: string;
          address_locality?: string | null;
          address_postal_code?: string | null;
          address_region?: string | null;
          address_street?: string | null;
          bing_verification?: string | null;
          brand_name?: string;
          email?: string | null;
          facebook_url?: string | null;
          founded_year?: number | null;
          google_business_url?: string | null;
          google_maps_url?: string | null;
          google_verification?: string | null;
          gstin?: string | null;
          hours_note?: string | null;
          id?: boolean;
          instagram_url?: string | null;
          legal_name?: string | null;
          linkedin_url?: string | null;
          opening_hours?: NonNullable<Json>;
          phone?: string | null;
          pinterest_url?: string | null;
          privacy_email?: string | null;
          registrations?: NonNullable<Json>;
          service_area?: string | null;
          share_media_id?: string | null;
          site_description?: string | null;
          updated_at?: string;
          whatsapp?: string | null;
          x_url?: string | null;
          youtube_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "business_profile_share_media_id_fkey";
            columns: ["share_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      contacts: {
        Row: {
          created_at: string;
          email: string | null;
          full_name: string;
          id: string;
          phone: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          full_name: string;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          full_name?: string;
          id?: string;
          phone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      departures: {
        Row: {
          booked_count: number;
          capacity: number | null;
          created_at: string;
          end_date: string;
          id: string;
          min_group_size: number | null;
          notes: string | null;
          price_amount: number | null;
          price_currency: string | null;
          start_date: string;
          status: Database["public"]["Enums"]["departure_status"];
          tour_id: string;
          updated_at: string;
        };
        Insert: {
          booked_count?: number;
          capacity?: number | null;
          created_at?: string;
          end_date: string;
          id?: string;
          min_group_size?: number | null;
          notes?: string | null;
          price_amount?: number | null;
          price_currency?: string | null;
          start_date: string;
          status?: Database["public"]["Enums"]["departure_status"];
          tour_id: string;
          updated_at?: string;
        };
        Update: {
          booked_count?: number;
          capacity?: number | null;
          created_at?: string;
          end_date?: string;
          id?: string;
          min_group_size?: number | null;
          notes?: string | null;
          price_amount?: number | null;
          price_currency?: string | null;
          start_date?: string;
          status?: Database["public"]["Enums"]["departure_status"];
          tour_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "departures_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      destination_must_know: {
        Row: {
          body: string;
          created_at: string;
          destination_id: string;
          id: string;
          position: number;
          topic: Database["public"]["Enums"]["must_know_topic"];
          updated_at: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          destination_id: string;
          id?: string;
          position?: number;
          topic: Database["public"]["Enums"]["must_know_topic"];
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          destination_id?: string;
          id?: string;
          position?: number;
          topic?: Database["public"]["Enums"]["must_know_topic"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "destination_must_know_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
        ];
      };
      destination_places: {
        Row: {
          created_at: string;
          description: string;
          destination_id: string;
          id: string;
          media_id: string | null;
          name: string;
          position: number;
          suggested_stay: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description: string;
          destination_id: string;
          id?: string;
          media_id?: string | null;
          name: string;
          position?: number;
          suggested_stay: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          destination_id?: string;
          id?: string;
          media_id?: string | null;
          name?: string;
          position?: number;
          suggested_stay?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "destination_places_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "destination_places_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      destination_qualities: {
        Row: {
          body: string;
          created_at: string;
          destination_id: string;
          id: string;
          position: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          destination_id: string;
          id?: string;
          position?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          destination_id?: string;
          id?: string;
          position?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "destination_qualities_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
        ];
      };
      destination_seasons: {
        Row: {
          created_at: string;
          destination_id: string;
          id: string;
          months: string;
          name: string;
          note: string;
          position: number;
          recommended: boolean;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          destination_id: string;
          id?: string;
          months: string;
          name: string;
          note: string;
          position?: number;
          recommended?: boolean;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          destination_id?: string;
          id?: string;
          months?: string;
          name?: string;
          note?: string;
          position?: number;
          recommended?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "destination_seasons_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
        ];
      };
      destinations: {
        Row: {
          created_at: string;
          display_order: number;
          hero_media_id: string | null;
          hero_video_id: string | null;
          id: string;
          intro: string | null;
          last_reviewed_at: string | null;
          name: string;
          overview: string[];
          point_of_view: string | null;
          point_of_view_principles: string[];
          publish_status: Database["public"]["Enums"]["publish_status"];
          published_at: string | null;
          reviewed_by: string | null;
          seo_description: string | null;
          seo_title: string | null;
          share_media_id: string | null;
          slug: string;
          summary: string;
          updated_at: string;
          visa_checked_at: string | null;
          visa_cost: string | null;
          visa_how_to_apply: string | null;
          visa_official_url: string | null;
          visa_processing_time: string | null;
          visa_requirement: Database["public"]["Enums"]["visa_requirement"] | null;
          when_to_go_summary: string | null;
        };
        Insert: {
          created_at?: string;
          display_order?: number;
          hero_media_id?: string | null;
          hero_video_id?: string | null;
          id?: string;
          intro?: string | null;
          last_reviewed_at?: string | null;
          name: string;
          overview?: string[];
          point_of_view?: string | null;
          point_of_view_principles?: string[];
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          reviewed_by?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          share_media_id?: string | null;
          slug: string;
          summary: string;
          updated_at?: string;
          visa_checked_at?: string | null;
          visa_cost?: string | null;
          visa_how_to_apply?: string | null;
          visa_official_url?: string | null;
          visa_processing_time?: string | null;
          visa_requirement?: Database["public"]["Enums"]["visa_requirement"] | null;
          when_to_go_summary?: string | null;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          hero_media_id?: string | null;
          hero_video_id?: string | null;
          id?: string;
          intro?: string | null;
          last_reviewed_at?: string | null;
          name?: string;
          overview?: string[];
          point_of_view?: string | null;
          point_of_view_principles?: string[];
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          reviewed_by?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          share_media_id?: string | null;
          slug?: string;
          summary?: string;
          updated_at?: string;
          visa_checked_at?: string | null;
          visa_cost?: string | null;
          visa_how_to_apply?: string | null;
          visa_official_url?: string | null;
          visa_processing_time?: string | null;
          visa_requirement?: Database["public"]["Enums"]["visa_requirement"] | null;
          when_to_go_summary?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "destinations_hero_media_id_fkey";
            columns: ["hero_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "destinations_hero_video_id_fkey";
            columns: ["hero_video_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "destinations_share_media_id_fkey";
            columns: ["share_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      experiences: {
        Row: {
          created_at: string;
          description: string;
          destination_id: string | null;
          id: string;
          media_id: string | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description: string;
          destination_id?: string | null;
          id?: string;
          media_id?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string;
          destination_id?: string | null;
          id?: string;
          media_id?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "experiences_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "experiences_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      faqs: {
        Row: {
          answer: string;
          created_at: string;
          destination_id: string | null;
          id: string;
          position: number;
          question: string;
          tour_id: string | null;
          updated_at: string;
        };
        Insert: {
          answer: string;
          created_at?: string;
          destination_id?: string | null;
          id?: string;
          position?: number;
          question: string;
          tour_id?: string | null;
          updated_at?: string;
        };
        Update: {
          answer?: string;
          created_at?: string;
          destination_id?: string | null;
          id?: string;
          position?: number;
          question?: string;
          tour_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "faqs_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "faqs_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      itinerary_days: {
        Row: {
          altitude_m: number | null;
          created_at: string;
          day_number: number;
          description: string;
          distance: string | null;
          id: string;
          location: string;
          meals: string[];
          media_id: string | null;
          stay: string | null;
          subtitle: string | null;
          title: string;
          tour_id: string;
          travel_time: string | null;
          updated_at: string;
        };
        Insert: {
          altitude_m?: number | null;
          created_at?: string;
          day_number: number;
          description: string;
          distance?: string | null;
          id?: string;
          location: string;
          meals?: string[];
          media_id?: string | null;
          stay?: string | null;
          subtitle?: string | null;
          title: string;
          tour_id: string;
          travel_time?: string | null;
          updated_at?: string;
        };
        Update: {
          altitude_m?: number | null;
          created_at?: string;
          day_number?: number;
          description?: string;
          distance?: string | null;
          id?: string;
          location?: string;
          meals?: string[];
          media_id?: string | null;
          stay?: string | null;
          subtitle?: string | null;
          title?: string;
          tour_id?: string;
          travel_time?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "itinerary_days_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "itinerary_days_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          assigned_to: string | null;
          consent_at: string | null;
          consent_notice_version: string | null;
          contact_id: string;
          created_at: string;
          entry_point: string | null;
          id: string;
          landing_path: string | null;
          referrer: string | null;
          source: Database["public"]["Enums"]["lead_source"];
          status: Database["public"]["Enums"]["lead_status"];
          submitted_email: string | null;
          submitted_name: string;
          submitted_phone: string | null;
          updated_at: string;
          utm_campaign: string | null;
          utm_content: string | null;
          utm_medium: string | null;
          utm_source: string | null;
          utm_term: string | null;
        };
        Insert: {
          assigned_to?: string | null;
          consent_at?: string | null;
          consent_notice_version?: string | null;
          contact_id: string;
          created_at?: string;
          entry_point?: string | null;
          id?: string;
          landing_path?: string | null;
          referrer?: string | null;
          source: Database["public"]["Enums"]["lead_source"];
          status?: Database["public"]["Enums"]["lead_status"];
          submitted_email?: string | null;
          submitted_name: string;
          submitted_phone?: string | null;
          updated_at?: string;
          utm_campaign?: string | null;
          utm_content?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          utm_term?: string | null;
        };
        Update: {
          assigned_to?: string | null;
          consent_at?: string | null;
          consent_notice_version?: string | null;
          contact_id?: string;
          created_at?: string;
          entry_point?: string | null;
          id?: string;
          landing_path?: string | null;
          referrer?: string | null;
          source?: Database["public"]["Enums"]["lead_source"];
          status?: Database["public"]["Enums"]["lead_status"];
          submitted_email?: string | null;
          submitted_name?: string;
          submitted_phone?: string | null;
          updated_at?: string;
          utm_campaign?: string | null;
          utm_content?: string | null;
          utm_medium?: string | null;
          utm_source?: string | null;
          utm_term?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "leads_assigned_to_fkey";
            columns: ["assigned_to"];
            isOneToOne: false;
            referencedRelation: "staff_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_contact_id_fkey";
            columns: ["contact_id"];
            isOneToOne: false;
            referencedRelation: "contacts";
            referencedColumns: ["id"];
          },
        ];
      };
      media_assets: {
        Row: {
          alt_text: string;
          created_at: string;
          credit: string | null;
          external_url: string | null;
          folder_id: string | null;
          height: number | null;
          id: string;
          kind: Database["public"]["Enums"]["media_kind"];
          storage_path: string | null;
          updated_at: string;
          width: number | null;
        };
        Insert: {
          alt_text: string;
          created_at?: string;
          credit?: string | null;
          external_url?: string | null;
          folder_id?: string | null;
          height?: number | null;
          id?: string;
          kind?: Database["public"]["Enums"]["media_kind"];
          storage_path?: string | null;
          updated_at?: string;
          width?: number | null;
        };
        Update: {
          alt_text?: string;
          created_at?: string;
          credit?: string | null;
          external_url?: string | null;
          folder_id?: string | null;
          height?: number | null;
          id?: string;
          kind?: Database["public"]["Enums"]["media_kind"];
          storage_path?: string | null;
          updated_at?: string;
          width?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "media_assets_folder_id_fkey";
            columns: ["folder_id"];
            isOneToOne: false;
            referencedRelation: "media_folders";
            referencedColumns: ["id"];
          },
        ];
      };
      media_folders: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          parent_id: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          parent_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          parent_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "media_folders_parent_id_fkey";
            columns: ["parent_id"];
            isOneToOne: false;
            referencedRelation: "media_folders";
            referencedColumns: ["id"];
          },
        ];
      };
      redirects: {
        Row: {
          created_at: string;
          from_path: string;
          id: string;
          status_code: number;
          to_path: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          from_path: string;
          id?: string;
          status_code?: number;
          to_path: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          from_path?: string;
          id?: string;
          status_code?: number;
          to_path?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          home_hero_media_id: string | null;
          home_hero_video_id: string | null;
          id: boolean;
          updated_at: string;
        };
        Insert: {
          home_hero_media_id?: string | null;
          home_hero_video_id?: string | null;
          id?: boolean;
          updated_at?: string;
        };
        Update: {
          home_hero_media_id?: string | null;
          home_hero_video_id?: string | null;
          id?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "site_settings_home_hero_media_id_fkey";
            columns: ["home_hero_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "site_settings_home_hero_video_id_fkey";
            columns: ["home_hero_video_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      staff_profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          is_active: boolean;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          full_name: string;
          id: string;
          is_active?: boolean;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      staff_roles: {
        Row: {
          created_at: string;
          role: Database["public"]["Enums"]["staff_role"];
          user_id: string;
        };
        Insert: {
          created_at?: string;
          role: Database["public"]["Enums"]["staff_role"];
          user_id: string;
        };
        Update: {
          created_at?: string;
          role?: Database["public"]["Enums"]["staff_role"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "staff_roles_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "staff_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      stories: {
        Row: {
          created_at: string;
          id: string;
          media_id: string | null;
          place: string;
          position: number;
          publish_status: Database["public"]["Enums"]["publish_status"];
          published_at: string | null;
          quote: string;
          tour_id: string | null;
          traveller_name: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          media_id?: string | null;
          place: string;
          position?: number;
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          quote: string;
          tour_id?: string | null;
          traveller_name?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          media_id?: string | null;
          place?: string;
          position?: number;
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          quote?: string;
          tour_id?: string | null;
          traveller_name?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "stories_media_id_fkey";
            columns: ["media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "stories_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tour_destinations: {
        Row: {
          created_at: string;
          destination_id: string;
          is_primary: boolean;
          position: number;
          tour_id: string;
        };
        Insert: {
          created_at?: string;
          destination_id: string;
          is_primary?: boolean;
          position?: number;
          tour_id: string;
        };
        Update: {
          created_at?: string;
          destination_id?: string;
          is_primary?: boolean;
          position?: number;
          tour_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tour_destinations_destination_id_fkey";
            columns: ["destination_id"];
            isOneToOne: false;
            referencedRelation: "destinations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tour_destinations_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tour_experiences: {
        Row: {
          created_at: string;
          experience_id: string;
          position: number;
          tour_id: string;
        };
        Insert: {
          created_at?: string;
          experience_id: string;
          position?: number;
          tour_id: string;
        };
        Update: {
          created_at?: string;
          experience_id?: string;
          position?: number;
          tour_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tour_experiences_experience_id_fkey";
            columns: ["experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tour_experiences_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tour_notes: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          label: string;
          position: number;
          tour_id: string;
          updated_at: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          label: string;
          position?: number;
          tour_id: string;
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          label?: string;
          position?: number;
          tour_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tour_notes_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tour_route_stops: {
        Row: {
          created_at: string;
          id: string;
          nights: number;
          note: string | null;
          place: string;
          position: number;
          tour_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          nights: number;
          note?: string | null;
          place: string;
          position?: number;
          tour_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          nights?: number;
          note?: string | null;
          place?: string;
          position?: number;
          tour_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tour_route_stops_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tour_stays: {
        Row: {
          accommodation_id: string;
          created_at: string;
          id: string;
          nights: number;
          position: number;
          tour_id: string;
          updated_at: string;
        };
        Insert: {
          accommodation_id: string;
          created_at?: string;
          id?: string;
          nights: number;
          position?: number;
          tour_id: string;
          updated_at?: string;
        };
        Update: {
          accommodation_id?: string;
          created_at?: string;
          id?: string;
          nights?: number;
          position?: number;
          tour_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tour_stays_accommodation_id_fkey";
            columns: ["accommodation_id"];
            isOneToOne: false;
            referencedRelation: "accommodations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tour_stays_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
      tours: {
        Row: {
          best_season: string;
          created_at: string;
          duration_days: number;
          featured: boolean;
          hero_media_id: string | null;
          hero_video_id: string | null;
          highlights: string[];
          id: string;
          indicative_price_amount: number | null;
          indicative_price_basis: string | null;
          indicative_price_currency: string | null;
          indicative_price_note: string | null;
          journey_number: number;
          last_reviewed_at: string | null;
          pace_label: string;
          pacing_points: string[];
          pacing_summary: string;
          publish_status: Database["public"]["Enums"]["publish_status"];
          published_at: string | null;
          regions: string[];
          reviewed_by: string | null;
          selling_modes: Database["public"]["Enums"]["selling_mode"][];
          seo_description: string | null;
          seo_title: string | null;
          share_media_id: string | null;
          short_description: string;
          slug: string;
          summary: string[];
          title: string;
          tour_types: string[];
          updated_at: string;
          ways_to_tailor: string[];
          whats_excluded: string[];
          whats_included: string[];
          who_its_for: string | null;
          why_this_journey: string | null;
        };
        Insert: {
          best_season: string;
          created_at?: string;
          duration_days: number;
          featured?: boolean;
          hero_media_id?: string | null;
          hero_video_id?: string | null;
          highlights?: string[];
          id?: string;
          indicative_price_amount?: number | null;
          indicative_price_basis?: string | null;
          indicative_price_currency?: string | null;
          indicative_price_note?: string | null;
          journey_number: number;
          last_reviewed_at?: string | null;
          pace_label: string;
          pacing_points?: string[];
          pacing_summary: string;
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          regions?: string[];
          reviewed_by?: string | null;
          selling_modes?: Database["public"]["Enums"]["selling_mode"][];
          seo_description?: string | null;
          seo_title?: string | null;
          share_media_id?: string | null;
          short_description: string;
          slug: string;
          summary?: string[];
          title: string;
          tour_types?: string[];
          updated_at?: string;
          ways_to_tailor?: string[];
          whats_excluded?: string[];
          whats_included?: string[];
          who_its_for?: string | null;
          why_this_journey?: string | null;
        };
        Update: {
          best_season?: string;
          created_at?: string;
          duration_days?: number;
          featured?: boolean;
          hero_media_id?: string | null;
          hero_video_id?: string | null;
          highlights?: string[];
          id?: string;
          indicative_price_amount?: number | null;
          indicative_price_basis?: string | null;
          indicative_price_currency?: string | null;
          indicative_price_note?: string | null;
          journey_number?: number;
          last_reviewed_at?: string | null;
          pace_label?: string;
          pacing_points?: string[];
          pacing_summary?: string;
          publish_status?: Database["public"]["Enums"]["publish_status"];
          published_at?: string | null;
          regions?: string[];
          reviewed_by?: string | null;
          selling_modes?: Database["public"]["Enums"]["selling_mode"][];
          seo_description?: string | null;
          seo_title?: string | null;
          share_media_id?: string | null;
          short_description?: string;
          slug?: string;
          summary?: string[];
          title?: string;
          tour_types?: string[];
          updated_at?: string;
          ways_to_tailor?: string[];
          whats_excluded?: string[];
          whats_included?: string[];
          who_its_for?: string | null;
          why_this_journey?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tours_hero_media_id_fkey";
            columns: ["hero_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tours_hero_video_id_fkey";
            columns: ["hero_video_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tours_share_media_id_fkey";
            columns: ["share_media_id"];
            isOneToOne: false;
            referencedRelation: "media_assets";
            referencedColumns: ["id"];
          },
        ];
      };
      trip_requests: {
        Row: {
          adults: number;
          budget: string | null;
          children: number;
          created_at: string;
          customise: boolean;
          customise_changes: string[];
          dates_flexible: boolean;
          departure_city: string | null;
          destination_idea: string | null;
          duration: string | null;
          id: string;
          lead_id: string;
          notes: string | null;
          pace: string | null;
          priorities: string[];
          tour_id: string | null;
          tour_slug: string | null;
          tour_title: string | null;
          travel_month: string | null;
          travelling_with: string;
          updated_at: string;
        };
        Insert: {
          adults: number;
          budget?: string | null;
          children?: number;
          created_at?: string;
          customise?: boolean;
          customise_changes?: string[];
          dates_flexible?: boolean;
          departure_city?: string | null;
          destination_idea?: string | null;
          duration?: string | null;
          id?: string;
          lead_id: string;
          notes?: string | null;
          pace?: string | null;
          priorities?: string[];
          tour_id?: string | null;
          tour_slug?: string | null;
          tour_title?: string | null;
          travel_month?: string | null;
          travelling_with: string;
          updated_at?: string;
        };
        Update: {
          adults?: number;
          budget?: string | null;
          children?: number;
          created_at?: string;
          customise?: boolean;
          customise_changes?: string[];
          dates_flexible?: boolean;
          departure_city?: string | null;
          destination_idea?: string | null;
          duration?: string | null;
          id?: string;
          lead_id?: string;
          notes?: string | null;
          pace?: string | null;
          priorities?: string[];
          tour_id?: string | null;
          tour_slug?: string | null;
          tour_title?: string | null;
          travel_month?: string | null;
          travelling_with?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "trip_requests_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "leads";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "trip_requests_tour_id_fkey";
            columns: ["tour_id"];
            isOneToOne: false;
            referencedRelation: "tours";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      can_edit_content: { Args: Record<PropertyKey, never>; Returns: boolean };
      has_role: { Args: { p_role: Database["public"]["Enums"]["staff_role"] }; Returns: boolean };
      is_published_destination: { Args: { p_destination_id: string }; Returns: boolean };
      is_published_tour: { Args: { p_tour_id: string }; Returns: boolean };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      save_destination: {
        Args: {
          p_destination: Json;
          p_faqs?: Json;
          p_id: string;
          p_must_know?: Json;
          p_places?: Json;
          p_qualities?: Json;
          p_seasons?: Json;
        };
        Returns: undefined;
      };
      save_tour: {
        Args: {
          p_experiences?: Json;
          p_faqs?: Json;
          p_id: string;
          p_itinerary?: Json;
          p_notes?: Json;
          p_primary_destination_id?: string;
          p_route?: Json;
          p_stays?: Json;
          p_tour: Json;
        };
        Returns: undefined;
      };
      submit_enquiry: { Args: { p_attribution?: Json; p_enquiry: Json }; Returns: string };
    };
    Enums: {
      departure_status: "scheduled" | "closed" | "cancelled";
      lead_source: "website" | "email" | "whatsapp" | "phone" | "referral" | "manual";
      lead_status: "new";
      media_kind: "image" | "video";
      must_know_topic:
        "culture" | "money" | "food" | "health" | "getting_around" | "connectivity" | "other";
      publish_status: "draft" | "review" | "published" | "archived";
      selling_mode: "FIT" | "FIXED_DEPARTURE";
      staff_role: "ADMIN" | "CONTENT" | "SALES" | "TRIP_DESIGNER" | "OPERATIONS" | "FINANCE";
      visa_requirement: "visa" | "e_visa" | "on_arrival" | "not_required";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      departure_status: ["scheduled", "closed", "cancelled"],
      lead_source: ["website", "email", "whatsapp", "phone", "referral", "manual"],
      lead_status: ["new"],
      media_kind: ["image", "video"],
      must_know_topic: [
        "culture",
        "money",
        "food",
        "health",
        "getting_around",
        "connectivity",
        "other",
      ],
      publish_status: ["draft", "review", "published", "archived"],
      selling_mode: ["FIT", "FIXED_DEPARTURE"],
      staff_role: ["ADMIN", "CONTENT", "SALES", "TRIP_DESIGNER", "OPERATIONS", "FINANCE"],
      visa_requirement: ["visa", "e_visa", "on_arrival", "not_required"],
    },
  },
} as const;
