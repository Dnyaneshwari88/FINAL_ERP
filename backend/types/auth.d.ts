export interface Right {
    id: string;
    code: string;
}

export interface EntityRight {
    id: string;
    code: string;
    rights: Right[];
}

export interface AuthUser {
    id: string;
    email: string;
    is_admin: boolean
    entity_rights: { [entity_code: string]: EntityRight }
  }