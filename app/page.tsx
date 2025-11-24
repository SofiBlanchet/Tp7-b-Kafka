"use client";

import { useEffect, useState } from "react";
import { kafkaSimulator } from "@/lib/kafka-simulator";
import { KafkaEvent, NetworkNode } from "@/lib/types";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const [nodes, setNodes] = useState<NetworkNode[]>([]);
  const [events, setEvents] = useState<KafkaEvent[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<KafkaEvent[]>([]);

  useEffect(() => {
    setNodes(kafkaSimulator.getCurrentNodes());

    kafkaSimulator.subscribe((event) => {
      // historial permanente
      setEvents((prev) => [event, ...prev].slice(0, 20));

      // alerta visible 5 segundos
      setActiveAlerts((prev) => [event, ...prev]);

      setTimeout(() => {
        setActiveAlerts((prev) =>
          prev.filter((a) => a.timestamp !== event.timestamp)
        );
      }, 5000);

      // actualizar nodos
      if (event.type === "LATENCY_UPDATE") {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === event.nodeId
              ? { ...n, latency: event.data.latency }
              : n
          )
        );
      }

      if (event.type === "CONNECTION_CHANGE") {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === event.nodeId
              ? { ...n, connections: event.data.connections }
              : n
          )
        );
      }

      if (event.type === "NODE_STATUS_CHANGE") {
        setNodes((prev) =>
          prev.map((n) =>
            n.id === event.nodeId
              ? { ...n, state: event.data.state }
              : n
          )
        );
      }
    });
  }, []);

  return (
    <main className="p-8 space-y-14">

      {/* =============================== */}
      {/* 1) Estado de la Red (PRIMERO) */}
      {/* =============================== */}
      <section>
        <h1 className="text-4xl font-bold tracking-tight mb-5">
          Estado de la Red
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {nodes.map((node) => {
            const color =
              node.state === "online"
                ? "bg-green-500"
                : node.state === "degraded"
                ? "bg-yellow-500"
                : "bg-red-600";

            return (
              <Card key={node.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {node.name}
                    <Badge className={`${color} text-white`}>
                      {node.state.toUpperCase()}
                    </Badge>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-2">
                  <p><strong>Latencia:</strong> {node.latency} ms</p>
                  <p><strong>Conexiones:</strong> {node.connections}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* =============================== */}
      {/* 2) Alertas activas (SEGUNDO) */}
      {/* =============================== */}
      <section>
        <h2 className="text-3xl font-semibold mb-3">Alertas activas</h2>

        {activeAlerts.length === 0 && (
          <p className="text-zinc-500 italic">Sin alertas en este momento</p>
        )}

        <div className="space-y-2">
          {activeAlerts.map((a, i) => (
            <Card key={i} className="border-red-400 bg-red-50">
              <CardContent className="p-3 text-red-700 font-medium">
                <strong>{a.type}</strong> — Nodo {a.nodeId}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* =============================== */}
      {/* 3) Eventos recientes (ÚLTIMO) */}
      {/* =============================== */}
      <section>
        <h2 className="text-3xl font-semibold mb-3">Eventos recientes</h2>

        <div className="space-y-3">
          {events.map((ev, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <p>
                  <strong>{ev.type}</strong> — Nodo {ev.nodeId} —{" "}
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

    </main>
  );
}
