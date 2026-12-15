import type { MotoUso } from "@/domain/motorcycle/uso";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      maintenance_types: {
        Row: {
          id: string;
          nombre: string;
          icono: string | null;
          intervalo_km_default: number;
          intervalo_meses_default: number;
          tiene_intervalo_km: boolean;
          tiene_intervalo_tiempo: boolean;
        };
        Insert: {
          id: string;
          nombre: string;
          icono?: string | null;
          intervalo_km_default?: number;
          intervalo_meses_default?: number;
          tiene_intervalo_km?: boolean;
          tiene_intervalo_tiempo?: boolean;
        };
        Update: {
          id?: string;
          nombre?: string;
          icono?: string | null;
          intervalo_km_default?: number;
          intervalo_meses_default?: number;
          tiene_intervalo_km?: boolean;
          tiene_intervalo_tiempo?: boolean;
        };
        Relationships: [];
      };
      motos: {
        Row: {
          id: string;
          user_id: string;
          marca: string;
          modelo: string;
          anio: number | null;
          placa: string | null;
          km_actual: number;
          km_updated_at: string;
          uso: MotoUso | null;
          soat_expira: string | null;
          tecno_expira: string | null;
          km_promedio_dia: number | null;
          tipo_recorrido: "ciudad" | "carretera" | "mixto" | null;
          guarda_en: "garaje" | "intemperie" | null;
          dias_semana: "1-2" | "3-4" | "5-7" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          marca: string;
          modelo: string;
          anio?: number | null;
          placa?: string | null;
          km_actual?: number;
          km_updated_at?: string;
          uso?: MotoUso | null;
          soat_expira?: string | null;
          tecno_expira?: string | null;
          km_promedio_dia?: number | null;
          tipo_recorrido?: "ciudad" | "carretera" | "mixto" | null;
          guarda_en?: "garaje" | "intemperie" | null;
          dias_semana?: "1-2" | "3-4" | "5-7" | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          marca?: string;
          modelo?: string;
          anio?: number | null;
          placa?: string | null;
          km_actual?: number;
          km_updated_at?: string;
          uso?: MotoUso | null;
          soat_expira?: string | null;
          tecno_expira?: string | null;
          km_promedio_dia?: number | null;
          tipo_recorrido?: "ciudad" | "carretera" | "mixto" | null;
          guarda_en?: "garaje" | "intemperie" | null;
          dias_semana?: "1-2" | "3-4" | "5-7" | null;
          created_at?: string;
        };
        Relationships: [];
      };
      maintenances: {
        Row: {
          id: string;
          moto_id: string;
          tipo: string;
          intervalo_km: number | null;
          intervalo_meses: number | null;
          ultima_fecha: string | null;
          ultimo_km: number | null;
          activo: boolean;
        };
        Insert: {
          id?: string;
          moto_id: string;
          tipo: string;
          intervalo_km?: number | null;
          intervalo_meses?: number | null;
          ultima_fecha?: string | null;
          ultimo_km?: number | null;
          activo?: boolean;
        };
        Update: {
          id?: string;
          moto_id?: string;
          tipo?: string;
          intervalo_km?: number | null;
          intervalo_meses?: number | null;
          ultima_fecha?: string | null;
          ultimo_km?: number | null;
          activo?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "maintenances_moto_id_fkey";
            columns: ["moto_id"];
            isOneToMany: false;
            referencedRelation: "motos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "maintenances_tipo_fkey";
            columns: ["tipo"];
            isOneToMany: false;
            referencedRelation: "maintenance_types";
            referencedColumns: ["id"];
          },
        ];
      };
      km_records: {
        Row: {
          id: string;
          moto_id: string;
          fecha: string;
          km: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          moto_id: string;
          fecha: string;
          km: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          moto_id?: string;
          fecha?: string;
          km?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "km_records_moto_id_fkey";
            columns: ["moto_id"];
            isOneToMany: false;
            referencedRelation: "motos";
            referencedColumns: ["id"];
          },
        ];
      };
      maintenance_logs: {
        Row: {
          id: string;
          moto_id: string;
          tipo: string;
          fecha: string;
          km: number;
          costo: number | null;
          notas: string | null;
          foto_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          moto_id: string;
          tipo: string;
          fecha: string;
          km: number;
          costo?: number | null;
          notas?: string | null;
          foto_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          moto_id?: string;
          tipo?: string;
          fecha?: string;
          km?: number;
          costo?: number | null;
          notas?: string | null;
          foto_url?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "maintenance_logs_moto_id_fkey";
            columns: ["moto_id"];
            isOneToMany: false;
            referencedRelation: "motos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "maintenance_logs_tipo_fkey";
            columns: ["tipo"];
            isOneToMany: false;
            referencedRelation: "maintenance_types";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          nombre: string | null;
          apellido: string | null;
          cedula: string | null;
          telefono: string | null;
          email: string | null;
          full_name: string | null;
          notificaciones_activas: boolean;
          updated_at: string;
        };
        Insert: {
          id: string;
          nombre?: string | null;
          apellido?: string | null;
          cedula?: string | null;
          telefono?: string | null;
          email?: string | null;
          full_name?: string | null;
          notificaciones_activas?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nombre?: string | null;
          apellido?: string | null;
          cedula?: string | null;
          telefono?: string | null;
          email?: string | null;
          full_name?: string | null;
          notificaciones_activas?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      apply_km_record: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      reject_mutation: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      sync_maintenance_state_from_log: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      validate_maintenance_intervals: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
