export interface Role {
  id: string;
  name: string;
  desc?: string;
  entity_rights?: {
    id: string; rights: { [code: string]: boolean }
  }[];
}
