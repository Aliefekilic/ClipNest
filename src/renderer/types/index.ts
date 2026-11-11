export type ClipType = 'image' | 'code' | 'link' | 'note' | 'pdf'

export interface UrlMetadata {
  url: string
  title?: string
  description?: string
  image?: string
  favicon?: string
  domain: string
}

export interface ClipItem {
  id: string
  type: ClipType
  title: string
  content_text?: string
  source_url?: string
  file_path?: string
  file_name?: string
  file_size?: number
  language?: string
  ocr_text?: string
  data_url?: string
  created_at: string
  updated_at: string
  is_favorite: number
  is_trashed?: number
  is_locked?: number
  meta_info?: string
  tags?: string[]
  collection_id?: string
}

export interface Tag {
  id: string
  name: string
  count?: number
}

export interface Collection {
  id: string
  name: string
  icon?: string
  color?: string
  created_at: string
  count?: number
}

export type ActiveNav =
  | 'all'
  | 'image'
  | 'code'
  | 'link'
  | 'note'
  | 'pdf'
  | 'favorites'
  | 'trash'
  | 'settings'
