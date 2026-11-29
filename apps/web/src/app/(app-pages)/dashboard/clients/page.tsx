'use client';
import { useEffect, useState, useMemo, type FormEvent } from 'react';
import { createClient } from '@/supabase-clients/client';
import { Plus, Pencil, Trash2, Search, Users } from 'lucide-react';
type Client = {id:string; name:string; company:string|null; email:string|null; phone:string|null; notes:string|null};
const empty = {name:'',company:'',email:'',phone:'',notes:''};
const field = 'w-full rounded-xl border border-white/15 bg-[#101715] p-3 text-white outline-none focus:border-emerald-400';
export default function ClientsPage(){
 const db=useMemo(()=>createClient(),[]);
 const [clients,setClients]=useState<Client[]>([]), [query,setQuery]=useState(''), [form,setForm]=useState(empty), [editing,setEditing]=useState<string|null>(null), [open,setOpen]=useState(false), [busy,setBusy]=useState(false), [loading,setLoading]=useState(true), [error,setError]=useState('');
 async function load(){setLoading(true);setError('');try{const {data,error}=await db.from('clients').select('id,name,company,email,phone,notes').order('created_at',{ascending:false});if(error)throw error;setClients(data??[]);}catch(e){setError(e instanceof Error?e.message:String((e as {message?:string})?.message??e));}finally{setLoading(false);}}
 useEffect(()=>{void load();},[db]);
 function start(c?:Client){setEditing(c?.id??null);setForm(c?{name:c.name,company:c.company??'',email:c.email??'',phone:c.phone??'',notes:c.notes??''}:empty);setOpen(true);setError('');}
 async function save(e:FormEvent){e.preventDefault();if(busy||!form.name.trim())return;setBusy(true);setError('');try{const {data:{user},error:authError}=await db.auth.getUser();if(authError||!user)throw new Error('Войдите в аккаунт повторно.');const values={name:form.name.trim(),company:form.company.trim()||null,email:form.email.trim()||null,phone:form.phone.trim()||null,notes:form.notes.trim()||null};const result=editing?await db.from('clients').update(values).eq('id',editing).eq('user_id',user.id).select('id').single():await db.from('clients').insert({...values,user_id:user.id}).select('id').single();if(result.error)throw result.error;setOpen(false);await load();}catch(e){setError(String((e as {message?:string})?.message??e));}finally{setBusy(false);}}
 async function remove(c:Client){if(busy||!window.confirm(`Удалить клиента «${c.name}»? Счета сохранятся.`))return;setBusy(true);setError('');try{const {error}=await db.from('clients').delete().eq('id',c.id).select('id').single();if(error)throw error;await load();}catch(e){setError(String((e as {message?:string})?.message??e));}finally{setBusy(false);}}
 const filtered=clients.filter(c=>[c.name,c.company,c.email,c.phone].some(v=>v?.toLowerCase().includes(query.toLowerCase())));
 return <div className="min-h-screen bg-[#0b100f] p-5 text-white md:p-8 space-y-6"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs tracking-widest text-emerald-400">PAYFLOW / КЛИЕНТЫ</p><h1 className="mt-2 text-3xl font-bold">Клиентская база</h1><p className="mt-2 text-sm text-slate-400">Управляйте контактами своих клиентов.</p></div><button disabled={busy} onClick={()=>start()} className="flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-medium text-black"><Plus size={18}/> Новый клиент</button></div>
 {error&&<div role="alert" className="rounded-xl border border-red-800 bg-red-950/40 p-4 text-red-300">{error} <button onClick={()=>void load()} className="underline">Обновить</button></div>}
 <div className="rounded-2xl border border-white/10 bg-[#151d19] p-6"><Users className="mb-3 text-emerald-400"/><p className="text-sm text-slate-400">Всего клиентов</p><p className="mt-2 text-3xl font-bold">{loading?'—':clients.length}</p></div>
 {open&&<form onSubmit={save} className="space-y-4 rounded-2xl border border-white/10 bg-[#151d19] p-6"><h2 className="text-xl font-semibold">{editing?'Редактировать клиента':'Новый клиент'}</h2><div className="grid gap-4 md:grid-cols-2">{(['name','company','email','phone'] as const).map((k,i)=><label key={k} className="space-y-2 text-sm text-slate-300"><span>{['Имя клиента','Компания','Email','Телефон'][i]}</span><input className={field} required={k==='name'} type={k==='email'?'email':k==='phone'?'tel':'text'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}</div><label className="block space-y-2 text-sm text-slate-300">Заметки<textarea className={field} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label><div className="flex gap-3"><button disabled={busy} className="rounded-xl bg-emerald-400 px-5 py-3 text-black">{busy?'Сохранение...':'Сохранить'}</button><button type="button" disabled={busy} onClick={()=>setOpen(false)} className="rounded-xl border border-white/15 px-5 py-3">Отмена</button></div></form>}
 <section className="rounded-2xl border border-white/10 bg-[#151d19]"><div className="flex flex-wrap items-center justify-between gap-4 p-5"><h2 className="font-semibold">Клиенты · {filtered.length}</h2><div className="flex w-full min-w-0 items-center gap-2 sm:w-auto"><Search size={18} className="text-slate-400"/><input aria-label="Поиск клиента" placeholder="Поиск клиента..." className={field} value={query} onChange={e=>setQuery(e.target.value)}/></div></div>{loading?<p className="p-6 text-slate-400">Загрузка...</p>:filtered.length===0?<p className="p-6 text-slate-400">{error?'Не удалось загрузить данные.':'Клиенты не найдены.'}</p>:<>
<div className="space-y-3 p-4 md:hidden">
  {filtered.map(c => (
    <article key={c.id} className="min-w-0 rounded-xl border border-white/10 bg-[#101715] p-4">
      <h3 className="break-words font-semibold text-white">{c.name}</h3>
      {c.company && <p className="mt-1 break-words text-sm text-slate-300">{c.company}</p>}
      {c.email && <p className="mt-2 break-all text-sm text-slate-400">{c.email}</p>}
      {c.phone && <p className="mt-1 break-all text-sm text-slate-400">{c.phone}</p>}
      {c.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-400">{c.notes}</p>}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
        <button type="button" disabled={busy} onClick={()=>start(c)} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm">
          <Pencil size={16}/> Редактировать
        </button>
        <button type="button" disabled={busy} onClick={()=>void remove(c)} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-red-300">
          <Trash2 size={16}/> Удалить
        </button>
      </div>
    </article>
  ))}
</div>
<div className="hidden overflow-x-auto md:block"><table className="w-full text-left text-sm"><thead className="text-slate-400"><tr>{['Клиент','Компания','Email','Телефон','Действия'].map(h=><th key={h} className="p-4">{h}</th>)}</tr></thead><tbody>{filtered.map(c=><tr key={c.id} className="border-t border-white/10"><td className="p-4 font-medium">{c.name}</td><td className="p-4">{c.company||'—'}</td><td className="p-4">{c.email||'—'}</td><td className="p-4">{c.phone||'—'}</td><td className="p-4"><div className="flex gap-2"><button disabled={busy} aria-label="Редактировать" onClick={()=>start(c)} className="rounded-lg border border-white/15 p-2"><Pencil size={16}/></button><button disabled={busy} aria-label="Удалить" onClick={()=>void remove(c)} className="rounded-lg border border-white/15 p-2 text-red-300"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div></>}</section></div>;
}
