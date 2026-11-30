export const MEDIA_RESOURCE_TYPES = ['image', 'video', 'raw'] as const;

export type MediaResourceType = (typeof MEDIA_RESOURCE_TYPES)[number];

export interface IMedia {
  url: string;
  publicId: string;
  resourceType: MediaResourceType;
}
