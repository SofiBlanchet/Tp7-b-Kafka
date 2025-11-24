"use client";

import { useEffect, useState } from "react";
import { kafkaSimulator } from "@/lib/kafka-simulator";
import { KafkaEvent, NetworkNode } from "@/lib/types";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LatencyChart } from "@/components/ui/LatencyChart";

export default function HomePage() {
  const [nodes, setNodes] = useState<NetworkNode[]>([]);
  const [events, setEvents] = useState<KafkaEvent[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<KafkaEvent[]>([]);

useEffect(() => {
  // Inicializar nodos con copia REAL del simulador
  setNodes(kafkaSimulator.getCurrentNodes().map(n => ({ ...n, history: [...n.history] })));

  kafkaSimulator.subscribe((event) => {
    // guardar historial de eventos
    setEvents((prev) => [event, ...prev].slice(0, 20));

    // alertas 5 segundos
    setActiveAlerts((prev) => [event, ...prev]);
    setTimeout(() => {
      setActiveAlerts((prev) =>
        prev.filter((a) => a.timestamp !== event.timestamp)
      );
    }, 5000);

    // actualizar nodos
    setNodes(() => {
      // obtener snapshot fresco del simulador
      const fresh = kafkaSimulator.getCurrentNodes().map(n => ({
        ...n,
        history: [...n.history]   // copiar historial para que Recharts pueda modificarlo
      }));

      return fresh;
    });
  });
}, []);
  return (
    <main className="p-8 space-y-14">

      {/* =============================== */}
      {/* 1) Estado de la Red */}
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

                <CardContent className="space-y-3">
                  <p><strong>Latencia:</strong> {node.latency} ms</p>

                  <p>
                    <strong>Tendencia:</strong>{" "}
                    {node.trend === "up"
                      ? "⬇ Empeorando"
                      : node.trend === "down"
                      ? "⬆ Mejorando"
                      : "⦿ Estable"}
                  </p>

                  <p><strong>Conexiones:</strong> {node.connections}</p>

                  {/* GRAFICO */}
                  <LatencyChart data={node.history} nodeName={node.name} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* =============================== */}
      {/* 2) Alertas activas */}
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
                <br />
                {a.data.message}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* =============================== */}
      {/* 3) Eventos */}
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
