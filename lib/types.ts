export type NodeState = "online" | "offline" | "degraded";

export interface NetworkNode {
  id: string;
  name: string;
  state: NodeState;
  latency: number;
  connections: number;
  timestamp: number;
}

export type EventType =
  | "NODE_STATUS_CHANGE"
  | "LATENCY_UPDATE"
  | "CONNECTION_CHANGE"
  | "ALARM";

export interface KafkaEvent {
  type: EventType;
  nodeId: string;
  timestamp: number;
  data: any;
  metadata?: any;
}

export type EventCallback = (event: KafkaEvent) => void;
