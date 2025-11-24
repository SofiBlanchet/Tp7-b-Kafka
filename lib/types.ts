export type NodeState = "online" | "offline" | "degraded";

export type LatencyTrend = "up" | "down" | "stable";

export interface LatencyPoint {
  timestamp: number;
  latency: number;
}

export interface NetworkNode {
  id: string;
  name: string;
  state: NodeState;
  latency: number;
  connections: number;
  timestamp: number;
  history: LatencyPoint[];
  trend: LatencyTrend;
}

export type KafkaEventType =
  | "LATENCY_UPDATE"
  | "CONNECTION_CHANGE"
  | "NODE_STATUS_CHANGE"
  | "ALARM";

export interface KafkaEvent {
  type: KafkaEventType;
  nodeId: string;
  timestamp: number;
  data: any;
  metadata?: any;
}

export type EventCallback = (event: KafkaEvent) => void;
