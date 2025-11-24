import { KafkaEvent, EventCallback, NetworkNode, NodeState } from "./types";

export class KafkaSimulator {
  private nodes: NetworkNode[] = [];
  private subscribers: EventCallback[] = [];

  constructor() {
    this.initializeNodes();
    this.startSimulation();
  }

  private initializeNodes() {
    this.nodes = [
      {
        id: "1",
        name: "Nodo 1",
        state: "online",
        latency: 50,
        connections: 100,
        timestamp: Date.now(),
        history: [],
        trend: "stable",
      },
      {
        id: "2",
        name: "Nodo 2",
        state: "online",
        latency: 60,
        connections: 120,
        timestamp: Date.now(),
        history: [],
        trend: "stable",
      },
      {
        id: "3",
        name: "Nodo 3",
        state: "online",
        latency: 70,
        connections: 90,
        timestamp: Date.now(),
        history: [],
        trend: "stable",
      },
      {
        id: "4",
        name: "Nodo 4",
        state: "online",
        latency: 55,
        connections: 130,
        timestamp: Date.now(),
        history: [],
        trend: "stable",
      },
      {
        id: "5",
        name: "Nodo 5",
        state: "online",
        latency: 65,
        connections: 110,
        timestamp: Date.now(),
        history: [],
        trend: "stable",
      }
    ];
  }

  getCurrentNodes() {
    return this.nodes;
  }

  subscribe(callback: EventCallback) {
    this.subscribers.push(callback);
  }

  private emitEvent(event: KafkaEvent) {
    this.subscribers.forEach((cb) => cb(event));
  }

  private startSimulation() {
    setInterval(() => {
      const node = this.randomNode();
      this.randomUpdate(node);
    }, 1000);
  }

  private randomNode(): NetworkNode {
    return this.nodes[Math.floor(Math.random() * this.nodes.length)];
  }

  private randomUpdate(node: NetworkNode) {
    const rand = Math.random();

    if (rand < 0.33) {
      this.updateLatency(node);
    } else if (rand < 0.66) {
      this.updateConnections(node);
    } else {
      this.updateState(node);
    }
  }

  private updateLatency(node: NetworkNode) {
    const oldLatency = node.latency;
    node.latency = Math.floor(Math.random() * 400);
    node.timestamp = Date.now();

    node.trend =
      node.latency > oldLatency ? "up" :
      node.latency < oldLatency ? "down" : "stable";

    // ⛔️ FIX: nunca modificar el array original
    node.history = [
      ...node.history,
      { timestamp: Date.now(), latency: node.latency }
    ];
    if (node.history.length > 20) {
      node.history = node.history.slice(1);
    }

    this.emitEvent({
      type: "LATENCY_UPDATE",
      nodeId: node.id,
      timestamp: Date.now(),
      data: { latency: node.latency, trend: node.trend },
    });

    if (node.latency > 250) {
      this.emitAlarm(node, `Alta latencia: ${node.latency}ms`);
    }
  }

  private updateConnections(node: NetworkNode) {
    node.connections = Math.floor(Math.random() * 200);
    node.timestamp = Date.now();

    this.emitEvent({
      type: "CONNECTION_CHANGE",
      nodeId: node.id,
      timestamp: Date.now(),
      data: { connections: node.connections },
    });
  }

  private updateState(node: NetworkNode) {
    const states: NodeState[] = ["online", "offline", "degraded"];
    node.state = states[Math.floor(Math.random() * states.length)];
    node.timestamp = Date.now();

    this.emitEvent({
      type: "NODE_STATUS_CHANGE",
      nodeId: node.id,
      timestamp: Date.now(),
      data: { state: node.state },
    });

    if (node.state !== "online") {
      this.emitAlarm(node, `Nodo en estado ${node.state}`);
    }
  }

  private emitAlarm(node: NetworkNode, message: string) {
    this.emitEvent({
      type: "ALARM",
      nodeId: node.id,
      timestamp: Date.now(),
      data: { message },
      metadata: { nodeName: node.name },
    });
  }
}

export const kafkaSimulator = new KafkaSimulator();
