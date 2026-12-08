'use client';
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useHouse } from "@/lib/home";
import { useToast } from "@/components/Toast";
import { Card, PageHeader, inputCls, btnPrimary } from "@/components/ui";
import { fmtDateTime } from "@/lib/utils";
export default function Feed() {
  const toast = useToast(); const { userId, home, members } = useHouse();
  const [posts, setPosts] = useState<any[]>([]); const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null); const [preview, setPreview] = useState<string | null>(null);
  const [comments, setComments] = useState<Record<string, any[]>>({}); const [commentText, setCommentText] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const load = async () => { if (!home) return;
    const { data } = await supabase.from("feed_posts").select("*").eq("home_id", home!.id).order("created_at", { ascending: false });
    const withLikes = await Promise.all((data ?? []).map(async (p) => {
      const { count } = await supabase.from("feed_likes").select("*", { count: "exact", head: true }).eq("post_id", p.id);
      const { data: mine } = await supabase.from("feed_likes").select("id").eq("post_id", p.id).eq("user_id", userId).maybeSingle();
      const { data: cm } = await supabase.from("feed_comments").select("*").eq("post_id", p.id).order("created_at");
      return { ...p, likes: count ?? 0, liked: !!mine, comments: cm ?? [] };
    }));
    setPosts(withLikes);
  };
  useEffect(() => { load(); }, [home]);
  if (!home) return <p>Crie sua casa no Dashboard primeiro.</p>;
  function pick(f: File | undefined) { if (!f) return; if (f.size > 10 * 1024 * 1024) return toast("A foto deve ter até 10 MB.", "error"); setFile(f); setPreview(URL.createObjectURL(f)); }
  async function publish(e: React.FormEvent) { e.preventDefault();
    if (!text.trim() && !file) return toast("Escreva algo ou escolha uma foto.", "error");
    let imageUrl: string | null = null;
    if (file) {
      const path = `${home!.id}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("feed-photos").upload(path, file);
      if (error) return toast("Erro ao enviar a foto: " + error.message, "error");
      imageUrl = supabase.storage.from("feed-photos").getPublicUrl(path).data.publicUrl;
    }
    const { error } = await supabase.from("feed_posts").insert({ home_id: home!.id, user_id: userId, text: text.trim() || null, image_url: imageUrl });
    if (error) return toast(error.message, "error");
    toast("Post publicado!"); setText(""); setFile(null); setPreview(null); load();
  }
  async function like(p: any) {
    if (p.liked) await supabase.from("feed_likes").delete().eq("post_id", p.id).eq("user_id", userId);
    else await supabase.from("feed_likes").insert({ post_id: p.id, user_id: userId });
    load();
  }
  async function addComment(postId: string) { const t = (commentText[postId] ?? "").trim(); if (!t) return toast("Escreva um comentário.", "error");
    const { error } = await supabase.from("feed_comments").insert({ post_id: postId, user_id: userId, text: t });
    if (error) return toast(error.message, "error"); setCommentText((s) => ({ ...s, [postId]: "" })); load(); }
  const nameOf = (uid: string | null) => members.find((m) => m.user_id === uid)?.profile?.full_name ?? "Morador";
  return (<main><PageHeader title="Feed da Casa" sub="Posts, fotos, curtidas e comentários — só da sua casa." />
    <Card><form onSubmit={publish} className="space-y-2">
      <textarea className={inputCls} rows={2} placeholder="O que está acontecendo na casa?" value={text} onChange={(e) => setText(e.target.value)} />
      {preview && <div className="relative"><img src={preview} alt="Pré-visualização" className="rounded-xl max-h-64 w-full object-cover" /><button type="button" className="absolute top-2 right-2 bg-white rounded-full px-3 py-1 text-sm" onClick={() => { setFile(null); setPreview(null); }}>Remover ✕</button></div>}
      <div className="flex gap-2"><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => fileRef.current?.click()}>📷 Foto</button>
        <button className={btnPrimary}>Publicar</button></div></form></Card>
    <div className="grid gap-3 mt-4">{posts.map((p) => (<Card key={p.id}>
      <p className="text-sm"><b>{nameOf(p.user_id)}</b> <span className="text-muted">• {fmtDateTime(p.created_at)}</span></p>
      {p.text && <p className="mt-2">{p.text}</p>}
      {p.image_url && <a href={p.image_url} target="_blank" rel="noreferrer"><img src={p.image_url} alt="Foto do feed" className="rounded-xl mt-2 max-h-96 w-full object-cover" /></a>}
      <div className="flex gap-3 mt-3 text-sm"><button onClick={() => like(p)}>{p.liked ? "❤️" : "🤍"} {p.likes}</button><span>💬 {p.comments.length}</span>
        <button className="text-muted ml-auto" onClick={async () => { if (p.user_id !== userId) return toast("Só dá para excluir os próprios posts.", "error"); await supabase.from("feed_posts").delete().eq("id", p.id); toast("Post excluído."); load(); }}>Excluir</button></div>
      <div className="mt-2 space-y-1">{p.comments.map((c: any) => (<p key={c.id} className="text-sm bg-gray-50 rounded-lg px-3 py-1.5"><b>{nameOf(c.user_id)}</b>: {c.text}</p>))}</div>
      <div className="flex gap-2 mt-2"><input className={inputCls} placeholder="Comentar..." value={commentText[p.id] ?? ""} onChange={(e) => setCommentText((s) => ({ ...s, [p.id]: e.target.value }))} /><button className={btnPrimary} onClick={() => addComment(p.id)}>Enviar</button></div>
    </Card>))}
      {posts.length === 0 && <Card><div className="text-center py-6"><p className="text-4xl">📷</p><p className="font-semibold mt-2">O feed está vazio</p><p className="text-sm text-muted mt-1">Publica a primeira foto ou novidade da casa no formulário acima.</p></div></Card>}</div></main>);
}
