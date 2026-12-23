import type { BaseEntity } from "./common";

export interface UserEntity extends BaseEntity {
  email: string;
  username: string;
  name: string;
}

export interface UpsertUserInput {
  id?: string;
  email: string;
  username?: string;
  name?: string;
}
