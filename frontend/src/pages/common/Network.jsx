import {useEffect,useState} from 'react';
import toast from 'react-hot-toast';
import {discoverPeople,getConnections,sendConnectionRequest,respondConnectionRequest} from '../../api/connection.api';
import Loader from '../../components/common/Loader';
import {useAuth} from '../../hooks/useAuth';
export default function Network(){
 const {user}=useAuth(); const [people,setPeople]=useState([]);const [connections,setConnections]=useState([]);const [q,setQ]=useState('');const [loading,setLoading]=useState(true);
 const load=async()=>{setLoading(true);try{const [p,c]=await Promise.all([discoverPeople({q}),getConnections()]);setPeople(p.data.data);setConnections(c.data.data);}catch{toast.error('Could not load network');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const request=async(id)=>{try{await sendConnectionRequest(id);toast.success('Request sent');load();}catch(e){toast.error(e.response?.data?.message||'Request failed');}};
 const respond=async(id,action)=>{try{await respondConnectionRequest(id,action);toast.success(action==='accept'?'Connection accepted':'Request declined');load();}catch{toast.error('Could not update request');}};
 const incoming=connections.filter(c=>String(c.recipient?._id)===String(user?._id)&&c.status==='pending');
 const accepted=connections.filter(c=>c.status==='accepted');
 return <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6"><div><h1 className="font-display font-bold text-3xl">Professional Network</h1><p className="text-slate-500 mt-1">Discover candidates and recruiters. Connect before starting professional conversations.</p></div>
 <div className="card"><h2 className="font-semibold mb-3">Incoming requests ({incoming.length})</h2>{incoming.length===0?<p className="text-sm text-slate-500">No pending requests.</p>:incoming.map(c=><div className="flex justify-between items-center border-b py-3" key={c._id}><span>{c.requester?.name} · {c.requester?.role}</span><div className="flex gap-2"><button className="btn-primary" onClick={()=>respond(c._id,'accept')}>Accept</button><button className="btn-secondary" onClick={()=>respond(c._id,'decline')}>Decline</button></div></div>)}</div>
 <div className="card"><h2 className="font-semibold mb-3">Your connections ({accepted.length})</h2>{accepted.map(c=><p key={c._id} className="text-sm py-2 border-b">{String(c.requester?._id)===String(user?._id)?c.recipient?.name:c.requester?.name} · Connected</p>)}{accepted.length===0&&<p className="text-sm text-slate-500">No connections yet.</p>}</div>
 <div className="flex gap-2"><input className="border rounded-lg p-3 flex-1" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search people by name or email"/><button className="btn-primary" onClick={load}>Search</button></div>
 {loading?<Loader/>:<div className="grid md:grid-cols-2 gap-3">{people.map(p=><article className="card" key={p.id}><div className="flex justify-between gap-2"><div><b>{p.name}</b><p className="text-xs text-slate-500">{p.role} · {p.email}</p></div>{p.connection?<span className="text-xs text-slate-500 capitalize">{p.connection.status==='pending'?(p.connection.mine?'Request sent':'Request received'):p.connection.status}</span>:<button className="btn-primary" onClick={()=>request(p.id)}>Connect</button>}</div>{p.profile&&<><p className="text-sm mt-2">{p.profile.careerGoal}</p><p className="text-xs text-slate-500 mt-1">{(p.profile.skills||[]).join(', ')}</p></>}</article>)}</div>}</div>;
}
