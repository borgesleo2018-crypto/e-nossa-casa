'use client';
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { Card, PageHeader, btnPrimary } from "@/components/ui";
import { fmtDateTime } from "@/lib/utils";
import type { NotificationItem } from "@/lib/types";
export default function Notificacoes() {
  const { home, userId } = useHouse();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const load = async () => { if (!home) return; const { data } = await supabase.from("notifications").select("*").eq("home_id", home!.id).order("created_at", { ascending: false }).limit(50); setItems((data as NotificationItem[]) ?? []); };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  const unread = items.filter((i) => !i.read).length;
  return (<main><PageHeader title="Notificações" sub={`${unread} não lida(s). Geradas automaticamente por tarefas, resgates, convites e posts.`} />
    <button className={btnPrimary + " mb-4"} onClick={async () => { await supabase.from("notifications").update({ read: true }).eq("home_id", home!.id); load(); }}>Marcar todas como lidas</button>
    <div className="grid gap-2">{items.map((n) => (<Card key={n.id} className={!n.read ? "border-l-4 border-l-watermelon" : ""}><b>{n.title}</b><p className="text-sm text-muted">{n.body ?? ""}</p><p className="text-xs text-muted mt-1">{fmtDateTime(n.created_at)}</p></Card>))}
      {items.length === 0 && <Card><p className="text-sm text-muted">Nenhuma notificação.</p></Card>}</div></main>);
}
