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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      google_drive_connection: {
        Row: {
          connected_by: string
          connected_at: string
          google_email: string
          id: number
          refresh_token_encrypted: string
          root_folder_id: string | null
          updated_at: string
        }
        Insert: {
          connected_by: string
          connected_at?: string
          google_email: string
          id?: number
          refresh_token_encrypted: string
          root_folder_id?: string | null
          updated_at?: string
        }
        Update: {
          connected_by?: string
          connected_at?: string
          google_email?: string
          id?: number
          refresh_token_encrypted?: string
          root_folder_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          aksi: Database["public"]["Enums"]["aksi_audit"]
          created_at: string
          data_baru: Json | null
          data_lama: Json | null
          id: string
          record_id: string
          tabel: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          aksi: Database["public"]["Enums"]["aksi_audit"]
          created_at?: string
          data_baru?: Json | null
          data_lama?: Json | null
          id?: string
          record_id: string
          tabel: string
          user_id?: string | null
        }
        Update: {
          aksi?: Database["public"]["Enums"]["aksi_audit"]
          created_at?: string
          data_baru?: Json | null
          data_lama?: Json | null
          id?: string
          record_id?: string
          tabel?: string
          user_id?: string | null
        }
        Relationships: []
      }
      kategori: {
        Row: {
          aktif: boolean
          created_at: string
          id: string
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          nama: string
          sistem: boolean
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean
          created_at?: string
          id?: string
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          nama: string
          sistem?: boolean
        }
        Update: {
          aktif?: boolean
          created_at?: string
          id?: string
          jenis?: Database["public"]["Enums"]["jenis_transaksi"]
          nama?: string
          sistem?: boolean
        }
        Relationships: []
      }
      pengaturan: {
        Row: {
          alamat: string
          id: string
          logo_path: string | null
          nama_bendahara: string
          nama_ketua: string
          nama_masjid: string
          sambutan_deskripsi: string
          sambutan_judul: string
          pencatatan_deskripsi: string
          pencatatan_judul: string
          prinsip_audit_deskripsi: string
          prinsip_audit_judul: string
          prinsip_laporan_deskripsi: string
          prinsip_laporan_judul: string
          prinsip_nota_deskripsi: string
          prinsip_nota_judul: string
          prinsip_privasi_deskripsi: string
          prinsip_privasi_judul: string
          koordinat: string
          tautan_peta: string
          satu_baris: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alamat?: string
          id?: string
          logo_path?: string | null
          nama_bendahara?: string
          nama_ketua?: string
          nama_masjid?: string
          sambutan_deskripsi?: string
          sambutan_judul?: string
          pencatatan_deskripsi?: string
          pencatatan_judul?: string
          prinsip_audit_deskripsi?: string
          prinsip_audit_judul?: string
          prinsip_laporan_deskripsi?: string
          prinsip_laporan_judul?: string
          prinsip_nota_deskripsi?: string
          prinsip_nota_judul?: string
          prinsip_privasi_deskripsi?: string
          prinsip_privasi_judul?: string
          koordinat?: string
          tautan_peta?: string
          satu_baris?: boolean
          updated_at?: string
        }
        Update: {
          alamat?: string
          id?: string
          logo_path?: string | null
          nama_bendahara?: string
          nama_ketua?: string
          nama_masjid?: string
          sambutan_deskripsi?: string
          sambutan_judul?: string
          pencatatan_deskripsi?: string
          pencatatan_judul?: string
          prinsip_audit_deskripsi?: string
          prinsip_audit_judul?: string
          prinsip_laporan_deskripsi?: string
          prinsip_laporan_judul?: string
          prinsip_nota_deskripsi?: string
          prinsip_nota_judul?: string
          prinsip_privasi_deskripsi?: string
          prinsip_privasi_judul?: string
          koordinat?: string
          tautan_peta?: string
          satu_baris?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      jadwal_imam: {
        Row: {
          catatan: string
          nama_imam: string
          tanggal: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          catatan?: string
          nama_imam: string
          tanggal: string
          updated_at?: string
          updated_by?: string
        }
        Update: {
          catatan?: string
          nama_imam?: string
          tanggal?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      kurban_peserta: {
        Row: {
          aktif: boolean
          catatan: string
          created_at: string
          created_by: string
          id: string
          jenis_hewan: string
          jumlah_bagian: number
          nama: string
          nominal_total: number
          sudah_dibayar: number
          tahun: number
          updated_at: string
        }
        Insert: {
          aktif?: boolean
          catatan?: string
          created_at?: string
          created_by?: string
          id?: string
          jenis_hewan: string
          jumlah_bagian?: number
          nama: string
          nominal_total?: number
          sudah_dibayar?: number
          tahun?: number
          updated_at?: string
        }
        Update: {
          aktif?: boolean
          catatan?: string
          created_at?: string
          created_by?: string
          id?: string
          jenis_hewan?: string
          jumlah_bagian?: number
          nama?: string
          nominal_total?: number
          sudah_dibayar?: number
          tahun?: number
          updated_at?: string
        }
        Relationships: []
      }
      pos_kas: {
        Row: {
          aktif: boolean
          created_at: string
          deskripsi: string | null
          id: string
          nama: string
          saldo_awal: number
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean
          created_at?: string
          deskripsi?: string | null
          id?: string
          nama: string
          saldo_awal?: number
        }
        Update: {
          aktif?: boolean
          created_at?: string
          deskripsi?: string | null
          id?: string
          nama?: string
          saldo_awal?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          jabatan: string | null
          nama_lengkap: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          jabatan?: string | null
          nama_lengkap?: string
        }
        Update: {
          created_at?: string
          id?: string
          jabatan?: string | null
          nama_lengkap?: string
        }
        Relationships: []
      }
      transaksi: {
        Row: {
          bukti_path: string | null
          created_at: string
          created_by: string
          deleted_at: string | null
          id: string
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          kategori_id: string
          keterangan: string
          nama_donatur: string | null
          nominal: number
          pos_kas_id: string
          tanggal: string
          transfer_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bukti_path?: string | null
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          kategori_id: string
          keterangan?: string
          nama_donatur?: string | null
          nominal: number
          pos_kas_id: string
          tanggal?: string
          transfer_id?: string | null
          updated_at?: string
        }
        Update: {
          bukti_path?: string | null
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          jenis?: Database["public"]["Enums"]["jenis_transaksi"]
          kategori_id?: string
          keterangan?: string
          nama_donatur?: string | null
          nominal?: number
          pos_kas_id?: string
          tanggal?: string
          transfer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transaksi_kategori_id_fkey"
            columns: ["kategori_id"]
            isOneToOne: false
            referencedRelation: "kategori"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaksi_pos_kas_id_fkey"
            columns: ["pos_kas_id"]
            isOneToOne: false
            referencedRelation: "pos_kas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transaksi_pos_kas_id_fkey"
            columns: ["pos_kas_id"]
            isOneToOne: false
            referencedRelation: "v_saldo_pos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_saldo_pos: {
        Row: {
          aktif: boolean | null
          deskripsi: string | null
          id: string | null
          nama: string | null
          saldo: number | null
          saldo_awal: number | null
          total_keluar: number | null
          total_masuk: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _mode_transfer: { Args: Record<PropertyKey, never>; Returns: boolean }
      buat_transfer: {
        Args: {
          p_keterangan?: string
          p_nominal: number
          p_pos_asal: string
          p_pos_tujuan: string
          p_tanggal: string
        }
        Returns: string
      }
      hapus_transfer: { Args: { p_transfer_id: string }; Returns: number }
      hari_ini: { Args: Record<PropertyKey, never>; Returns: string }
      publik_imam_hari_ini: {
        Args: Record<PropertyKey, never>
        Returns: { tanggal: string; nama_imam: string; catatan: string }[]
      }
      publik_pengaturan: {
        Args: Record<PropertyKey, never>
        Returns: {
          alamat: string
          logo_path: string
          nama_bendahara: string
          nama_ketua: string
          nama_masjid: string
          sambutan_deskripsi: string
          sambutan_judul: string
          pencatatan_deskripsi: string
          pencatatan_judul: string
          prinsip_audit_deskripsi: string
          prinsip_audit_judul: string
          prinsip_laporan_deskripsi: string
          prinsip_laporan_judul: string
          prinsip_nota_deskripsi: string
          prinsip_nota_judul: string
          prinsip_privasi_deskripsi: string
          prinsip_privasi_judul: string
          koordinat: string
          tautan_peta: string
        }[]
      }
      publik_ringkasan_kurban: {
        Args: { p_tahun?: number | null }
        Returns: { tahun: number; jumlah_peserta: number; jumlah_bagian: number; target_dana: number; dana_terkumpul: number }[]
      }
      publik_ringkasan_bulanan: {
        Args: { p_jumlah_bulan?: number; p_pos_kas_id?: string }
        Returns: {
          bulan: string
          total_keluar: number
          total_masuk: number
        }[]
      }
      publik_ringkasan_periode: {
        Args: { p_dari: string; p_pos_kas_id?: string; p_sampai: string }
        Returns: {
          saldo_akhir: number
          saldo_awal: number
          total_keluar: number
          total_masuk: number
        }[]
      }
      publik_saldo_pos: {
        Args: Record<PropertyKey, never>
        Returns: {
          aktif: boolean
          id: string
          nama: string
          saldo: number
        }[]
      }
      publik_transaksi: {
        Args: {
          p_batas?: number
          p_dari?: string
          p_pos_kas_id?: string
          p_sampai?: string
          p_urut_naik?: boolean
        }
        Returns: {
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          kategori: string
          keterangan: string
          nominal: number
          pos_kas: string
          tanggal: string
        }[]
      }
      ringkasan_per_kategori: {
        Args: { p_dari: string; p_pos_kas_id?: string; p_sampai: string }
        Returns: {
          jenis: Database["public"]["Enums"]["jenis_transaksi"]
          jumlah: number
          kategori_id: string
          nama: string
          total: number
        }[]
      }
    }
    Enums: {
      aksi_audit: "insert" | "update" | "delete"
      jenis_transaksi: "masuk" | "keluar"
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
    Enums: {
      aksi_audit: ["insert", "update", "delete"],
      jenis_transaksi: ["masuk", "keluar"],
    },
  },
} as const
