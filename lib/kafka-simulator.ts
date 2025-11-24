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
      { id: "1", name: "Nodo 1", state: "online", latency: 50, connections: 100, timestamp: Date.now() },
      { id: "2", name: "Nodo 2", state: "online", latency: 60, connections: 120, timestamp: Date.now() },
      { id: "3", name: "Nodo 3", state: "online", latency: 70, connections: 90, timestamp: Date.now() },
      { id: "4", name: "Nodo 4", state: "online", latency: 80, connections: 140, timestamp: Date.now() },
      { id: "5", name: "Nodo 5", state: "online", latency: 40, connections: 110, timestamp: Date.now() },
    ];
  }

  // Para que el frontend pueda leer el estado actual de los nodos
  getCurrentNodes() {
    return this.nodes;
  }

  // Suscribir listeners (como si fueran consumidores de Kafka)
  subscribe(callback: EventCallback) {
    this.subscribers.push(callback);
  }

  private emitEvent(event: KafkaEvent) {
    this.subscribers.forEach((cb) => cb(event));
  }

  private startSimulation() {
    // Cada 2 segundos generamos un "evento" random
    setInterval(() => {
      const node = this.randomNode();
      this.randomUpdate(node);
    }, 2000);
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
    node.latency = Math.floor(Math.random() * 400); // 0–399 ms
    node.timestamp = Date.now();

    this.emitEvent({
      type: "LATENCY_UPDATE",
      nodeId: node.id,
      timestamp: Date.now(),
      data: { latency: node.latency },
    });

    // Si la latencia es muy alta, mandamos una alarma
    if (node.latency > 250) {
      this.emitAlarm(node, `Alta latencia: ${node.latency}ms`);
    }
  }

  private updateConnections(node: NetworkNode) {
    node.connections = Math.floor(Math.random() * 200); // 0–199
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

// Instancia única para usar en el frontend
export const kafkaSimulator = new KafkaSimulator();

