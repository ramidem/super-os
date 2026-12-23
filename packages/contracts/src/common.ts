export type DatabaseDriver = "firebase" | "memory";

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthResponse {
  status: "ok";
  service: string;
  databaseDriver: DatabaseDriver;
  timestamp: string;
}
