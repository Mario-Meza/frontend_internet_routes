// src/utils/admin-ws.ts
import { API_URL } from "../services/api";
import { getToken } from "./auth";

export interface AdminRouteEvent {
    event: "ROUTE_UPDATED";
    route_id: string;
    service_id?: string;
    status: string;
}

function getWsBaseUrl(): string {
    if (import.meta.env.PUBLIC_WS_URL) {
        return import.meta.env.PUBLIC_WS_URL.replace(/\/+$/, "");
    }
    return API_URL.replace(/^http/i, "ws").replace(/\/api\/v1\/?$/, "");
}

export function connectAdminSocket(
    onUpdate: (data: AdminRouteEvent) => void,
): () => void {
    const token = getToken();
    if (!token) return () => {};

    let socket: WebSocket | null = null;
    let reconnectTimer: number | undefined;
    let closedManually = false;

    const connect = () => {
        if (closedManually) return;

        const url = `${getWsBaseUrl()}/ws/admin?token=${encodeURIComponent(token)}`;
        socket = new WebSocket(url);

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data) as AdminRouteEvent;
                if (data.event === "ROUTE_UPDATED") {
                    onUpdate(data);
                }
            } catch {
                // Ignorar mensajes malformados
            }
        };

        socket.onclose = () => {
            if (!closedManually) {
                reconnectTimer = window.setTimeout(connect, 3000);
            }
        };
    };

    connect();

    const cleanup = () => {
        closedManually = true;
        if (reconnectTimer !== undefined) {
            window.clearTimeout(reconnectTimer);
        }
        socket?.close();
    };

    window.addEventListener("beforeunload", cleanup, { once: true });
    return cleanup;
}