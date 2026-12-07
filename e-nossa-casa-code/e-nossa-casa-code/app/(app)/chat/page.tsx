'use client';
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtDateTime } from "@/lib/utils";
export default function Chat() {
  const toast = useToast(); const { userId, home, members } = useHouse();
  const [msgs, setMsgs] = useState<any[]>([]); const [text, setText] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const load = async () => { if (!home) return; const { data } = await supabase.from("chat_messages").select("*").eq("home_id", home!.id).order("created_at").limit(200); setMsgs(data ?? []); };
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [home]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  async function send(e: React.FormEvent) { e.preventDefault(); if (!text.trim()) return toast("Escreva uma mensagem.", "error");
    const { error } = await supabase.from("chat_messages").insert({ home_id: home!.id, user_id: userId, text: text.trim() });
    if (error) return toast(error.message, "error"); setText(""); load(); }
  const nameOf = (uid: string | null) => members.find((m) => m.user_id === uid)?.profile?.full_name ?? "Morador";
  let lastDay = "";
  return (<main><PageHeader title="Chat da Casa" sub="Conversa em grupo entre os moradores. Atualiza a cada poucos segundos." />
    <Card><div className="space-y-2 max-h-[60vh] overflow-y-auto">
      {msgs.map((m) => { const day = new Date(m.created_at).toLocaleDateString("pt-BR"); const sep = day !== lastDay; lastDay = day;
        return (<div key={m.id}>{sep && <p className="text-center text-xs text-muted py-1">— {day} —</p>}
          <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.user_id === userId ? "bg-watermelon text-white ml-auto" : "bg-gray-100"}`}>
            {m.user_id !== userId && <p className="text-xs font-semibold">{nameOf(m.user_id)}</p>}<p>{m.text}</p>
            <p className="text-[10px] opacity-70 text-right">{fmtDateTime(m.created_at)}</p></div>
          {m.user_id === userId && <button className="text-xs text-muted block ml-auto" onClick={async () => { await supabase.from("chat_messages").delete().eq("id", m.id); load(); }}>Excluir</button>}
        </div>); })}
      <div ref={bottom} />
      {msgs.length === 0 && <p className="text-sm text-muted">Nenhuma mensagem ainda. Diga oi! 👋</p>}
    </div>
    <form onSubmit={send} className="flex gap-2 mt-3"><input className={inputCls} placeholder="Escreva uma mensagem..." value={text} onChange={(e) => setText(e.target.value)} /><button className={btnPrimary}>Enviar</button></form></Card></main>);
}
