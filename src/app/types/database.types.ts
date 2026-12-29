export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  till: {
    Tables: {
      closings: {
        Row: {
          id: string;
          owner_id: string;
          expected: number;
          counted: number;
          kept: number;
          closed_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          expected: number;
          counted: number;
          kept: number;
          closed_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          expected?: number;
          counted?: number;
          kept?: number;
          closed_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          price: number;
          category: string;
          picture: 'orange' | 'mango' | 'kiwi' | 'berry' | 'banana' | 'melon' | 'cup' | 'cookie' | 'bread';
          is_out: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          price: number;
          category: string;
          picture?: 'orange' | 'mango' | 'kiwi' | 'berry' | 'banana' | 'melon' | 'cup' | 'cookie' | 'bread';
          is_out?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          price?: number;
          category?: string;
          picture?: 'orange' | 'mango' | 'kiwi' | 'berry' | 'banana' | 'melon' | 'cup' | 'cookie' | 'bread';
          is_out?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      sale_lines: {
        Row: {
          sale_id: string;
          owner_id: string;
          line: number;
          name: string;
          price: number;
          quantity: number;
        };
        Insert: {
          sale_id: string;
          owner_id: string;
          line: number;
          name: string;
          price: number;
          quantity: number;
        };
        Update: {
          sale_id?: string;
          owner_id?: string;
          line?: number;
          name?: string;
          price?: number;
          quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'sale_lines_owner_id_sale_id_fkey';
            columns: ['sale_id', 'owner_id'];
            isOneToOne: false;
            referencedRelation: 'sales';
            referencedColumns: ['id', 'owner_id'];
          },
        ];
      };
      sales: {
        Row: {
          id: string;
          owner_id: string;
          number: number;
          subtotal: number;
          discount: number;
          total: number;
          paid_with: 'cash' | 'card';
          given: number | null;
          sold_at: string;
          refunded_at: string | null;
        };
        Insert: {
          id?: string;
          owner_id: string;
          number?: number;
          subtotal: number;
          discount?: number;
          total: number;
          paid_with: 'cash' | 'card';
          given?: number | null;
          sold_at?: string;
          refunded_at?: string | null;
        };
        Update: {
          id?: string;
          owner_id?: string;
          number?: number;
          subtotal?: number;
          discount?: number;
          total?: number;
          paid_with?: 'cash' | 'card';
          given?: number | null;
          sold_at?: string;
          refunded_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      close_day: {
        Args: { counted: number; kept: number };
        Returns: number;
      };
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
      in_drawer: {
        Args: never;
        Returns: number;
      };
      refund: {
        Args: { sale: string };
        Returns: undefined;
      };
      sell: {
        Args: { lines: Json; discount: number; paid_with: string; given?: number };
        Returns: string;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
