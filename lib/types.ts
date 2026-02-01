export interface Database {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          created_at?: string;
        };
      };
      purchases: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          nama_barang: string;
          jumlah: number;
          harga: number;
          foto_url: string;
          tanggal: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          nama_barang: string;
          jumlah: number;
          harga: number;
          foto_url: string;
          tanggal?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string;
          nama_barang?: string;
          jumlah?: number;
          harga?: number;
          foto_url?: string;
          tanggal?: string;
          created_at?: string;
        };
      };
    };
  };
}

export type Project = Database['public']['Tables']['projects']['Row'];
export type Purchase = Database['public']['Tables']['purchases']['Row'];
export type PurchaseWithProject = Purchase & { project: Project };
