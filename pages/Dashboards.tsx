
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  X, Trash2, Check, DollarSign, ShoppingBag, 
  Users, Layers, Plus, Ban, CheckCircle, Video, Upload, 
  BarChart3, Shield, Mail, PackageCheck, UserCircle, Store, Edit3, ImageIcon, Type, Link2, 
  TrendingUp, Clock, Wallet, ArrowUpRight, ChevronRight, AlertCircle, Trash, FileVideo, Wind, Banknote
} from 'lucide-react';
import { Product, LensType, GlassCategory, Order, User, SiteSettings, Withdrawal } from '../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// --- SELLER DASHBOARD ---
export const SellerDashboard: React.FC = () => {
  const { products, setProducts, orders, user, siteSettings, updateSiteSettings, updateOrderStatus, withdrawals, addWithdrawal, t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'finance' | 'settings'>('products');
  const [orderSubTab, setOrderSubTab] = useState<'pending' | 'history'>('pending');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const gifInputRef = useRef<HTMLInputElement>(null);
  
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Vision Original' as GlassCategory,
    brand: 'Vision',
    stock: '',
    image: '',
    lensType: ['normal'] as LensType[]
  });

  const [withdrawForm, setWithdrawForm] = useState({
    bank: '',
    account: '',
    amount: ''
  });

  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);

  useEffect(() => {
    setLocalSettings(siteSettings);
  }, [siteSettings]);

  const sellerOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(o => 
      o.sellerId === user.id || 
      (user.email === 'seller@gmail.com' && (o.sellerId === 'u2' || o.sellerId === 'seller1'))
    );
  }, [orders, user]);

  const sellerWithdrawals = useMemo(() => {
    return withdrawals.filter(w => w.sellerId === user?.id || (user?.email === 'seller@gmail.com' && w.sellerId === 'u2'));
  }, [withdrawals, user]);

  const sellerProducts = useMemo(() => 
    products.filter(p => 
      p.sellerId === user?.id || 
      (user?.email === 'seller@gmail.com' && (p.sellerId === 'u2' || p.sellerId === 'seller1'))
    ),
    [products, user]
  );

  const filteredOrders = useMemo(() => {
    if (orderSubTab === 'pending') {
      return sellerOrders.filter(o => o.status === 'pending' || o.status === 'diproses' || o.status === 'dikirim');
    }
    return sellerOrders.filter(o => o.status === 'selesai' || o.status === 'ditolak');
  }, [sellerOrders, orderSubTab]);

  const financeStats = useMemo(() => {
    const completedOrders = sellerOrders.filter(o => o.status === 'selesai');
    const pendingOrders = sellerOrders.filter(o => o.status !== 'selesai' && o.status !== 'ditolak');
    
    const grossBalance = completedOrders.reduce((acc, o) => acc + o.total, 0);
    const totalWithdrawn = sellerWithdrawals.filter(w => w.status !== 'ditolak').reduce((acc, w) => acc + w.amount, 0);
    const availableBalance = grossBalance - totalWithdrawn;

    const pendingBalance = pendingOrders.reduce((acc, o) => acc + o.total, 0);
    
    const chartData = [
      { name: 'Sen', value: grossBalance * 0.2 || 100000 },
      { name: 'Sel', value: grossBalance * 0.5 || 250000 },
      { name: 'Rab', value: grossBalance * 0.4 || 200000 },
      { name: 'Kam', value: grossBalance * 0.8 || 500000 },
      { name: 'Jum', value: grossBalance * 0.7 || 450000 },
      { name: 'Sab', value: grossBalance * 0.9 || 800000 },
      { name: 'Min', value: grossBalance || 1000000 },
    ];

    return { availableBalance, pendingBalance, chartData, totalOrders: sellerOrders.length, totalWithdrawn };
  }, [sellerOrders, sellerWithdrawals]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseInt(productForm.price.toString().replace(/\D/g, '')) || 0;
    const numericStock = parseInt(productForm.stock.toString().replace(/\D/g, '')) || 0;

    if (editingProductId) {
      setProducts(prev => prev.map(p => p.id === editingProductId ? { 
        ...p, 
        name: productForm.name, 
        description: productForm.description, 
        price: numericPrice, 
        category: productForm.category, 
        stock: numericStock, 
        image: productForm.image 
      } : p));
    } else {
      const newProduct: Product = { 
        id: 'p' + Math.random().toString(36).substr(2, 9), 
        name: productForm.name, 
        description: productForm.description || 'Premium engineering.', 
        price: numericPrice, 
        category: productForm.category, 
        brand: 'Vision', 
        stock: numericStock, 
        image: productForm.image, 
        lensType: ['normal'], 
        sellerId: user?.id || 'u2' 
      };
      setProducts(prev => [newProduct, ...prev]);
    }
    setIsModalOpen(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(withdrawForm.amount.replace(/\D/g, '')) || 0;
    
    if (amount > financeStats.availableBalance) {
      alert("Saldo tidak mencukupi!");
      return;
    }

    const newWithdrawal: Withdrawal = {
      id: 'W' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      sellerId: user?.id || 'u2',
      amount,
      bankName: withdrawForm.bank,
      accountNumber: withdrawForm.account,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    addWithdrawal(newWithdrawal);
    setIsWithdrawModalOpen(false);
    setWithdrawForm({ bank: '', account: '', amount: '' });
    alert("Pengajuan penarikan berhasil dikirim. Menunggu verifikasi admin.");
  };

  const handleGifUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalSettings({ ...localSettings, cyclingAnimationUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col gap-10 bg-black min-h-screen animate-page-reveal">
      {showSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[2000] bg-blue-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl animate-fly-down">
          DIPERBARUI
        </div>
      )}

      <div className="flex flex-col xl:flex-row justify-between items-start gap-8">
        <div className="flex items-center gap-6">
           <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 rounded-3xl flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
           </div>
           <div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase italic leading-none">Vision Seller</h1>
              <p className="text-zinc-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-2">Enterprise Suite</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2rem] border border-zinc-800 overflow-hidden w-full xl:w-auto shadow-2xl">
           {(['products', 'orders', 'finance', 'settings'] as const).map(t_id => (
             <button key={t_id} onClick={() => setActiveTab(t_id)} className={`flex-1 xl:flex-none px-8 py-3.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t_id ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>
               {t_id === 'settings' ? 'Branding' : t_id === 'finance' ? 'Keuangan' : t_id === 'orders' ? 'Pesanan' : 'Produk'}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
              <h2 className="text-2xl font-black text-white uppercase italic">Inventaris Unit</h2>
              <button onClick={() => { 
                setEditingProductId(null); 
                setProductForm({
                  name: '',
                  description: '',
                  price: '',
                  category: 'Vision Original' as GlassCategory,
                  brand: 'Vision',
                  stock: '',
                  image: '',
                  lensType: ['normal'] as LensType[]
                });
                setIsModalOpen(true); 
              }} className="px-8 py-4 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">
                Tambah Unit <Plus size={16} />
              </button>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {sellerProducts.map(p => (
                 <div key={p.id} className="p-5 bg-zinc-900/40 rounded-[2.5rem] border border-zinc-800 group hover:border-blue-500/30 transition-all">
                    <img src={p.image} className="w-full aspect-square object-cover rounded-[1.8rem] mb-4 bg-black" />
                    <h4 className="font-black text-white truncate">{p.name}</h4>
                    <p className="text-blue-500 font-black mt-1">Rp {p.price.toLocaleString('id-ID')}</p>
                    <div className="flex gap-2 mt-6">
                       <button onClick={() => { 
                         setEditingProductId(p.id); 
                         setProductForm({ 
                           ...p, 
                           price: p.price.toString(), 
                           stock: p.stock.toString(), 
                           category: p.category,
                           description: p.description || ''
                         }); 
                         setIsModalOpen(true); 
                       }} className="flex-1 py-3 bg-zinc-800 text-white rounded-xl font-black text-[9px] uppercase hover:bg-zinc-700 transition-all">Edit</button>
                       <button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="p-3 text-red-500 bg-red-500/10 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
              <h2 className="text-2xl font-black text-white uppercase italic">Manajemen Pesanan</h2>
              <div className="flex bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
                 <button onClick={() => setOrderSubTab('pending')} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${orderSubTab === 'pending' ? 'bg-blue-600 text-white' : 'text-zinc-500'}`}>Antrean</button>
                 <button onClick={() => setOrderSubTab('history')} className={`px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${orderSubTab === 'history' ? 'bg-blue-600 text-white' : 'text-zinc-500'}`}>Riwayat</button>
              </div>
           </div>

           {filteredOrders.length === 0 ? (
             <div className="py-32 text-center border-2 border-dashed border-zinc-800 rounded-[3rem] text-zinc-600 flex flex-col items-center gap-4">
                <AlertCircle size={40} />
                <p className="font-black uppercase tracking-widest">Tidak ada pesanan.</p>
             </div>
           ) : (
             <div className="flex flex-col gap-4">
               {filteredOrders.map(o => (
                 <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
                    <div className="flex items-center gap-6">
                       <div className="w-20 h-20 bg-black rounded-2xl overflow-hidden border border-zinc-800">
                          <img src={o.items[0]?.image} className="w-full h-full object-cover" />
                       </div>
                       <div>
                          <p className="text-xl font-black text-white tracking-tight">#{o.id}</p>
                          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">
                            {o.items.length} Item • Total Rp {o.total.toLocaleString('id-ID')}
                          </p>
                          <span className={`inline-block mt-3 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                             o.status === 'selesai' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'
                          }`}>
                             Status: {o.status}
                          </span>
                       </div>
                    </div>
                    <div className="flex gap-3">
                       {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-8 py-4 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg">Terima</button>}
                       {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-8 py-4 bg-white text-black rounded-xl text-[10px] font-black uppercase">Kirim</button>}
                       {o.status === 'dikirim' && <button onClick={() => updateOrderStatus(o.id, 'selesai')} className="px-8 py-4 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase">Selesaikan</button>}
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      )}

      {activeTab === 'finance' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl relative">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Cair (Tersedia)</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">Rp {financeStats.availableBalance.toLocaleString('id-ID')}</h2>
                 <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mt-2 flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Siap ditarik</p>
              </div>
              <div className="p-10 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4 shadow-2xl">
                 <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em]">Saldo Tertunda</p>
                 <h2 className="text-5xl font-black text-zinc-400 tracking-tighter">Rp {financeStats.pendingBalance.toLocaleString('id-ID')}</h2>
                 <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest mt-2 flex items-center gap-2"><Clock size={14} /> Menunggu penyelesaian pesanan</p>
              </div>
              <div className="p-10 bg-blue-600 rounded-[3rem] flex flex-col gap-4 shadow-2xl shadow-blue-500/20">
                 <p className="text-[10px] font-black uppercase text-white/60 tracking-[0.3em]">Total Transaksi</p>
                 <h2 className="text-5xl font-black text-white tracking-tighter">{financeStats.totalOrders} Pesanan</h2>
                 <button 
                  onClick={() => setIsWithdrawModalOpen(true)}
                  className="mt-auto w-full py-4 bg-white/20 hover:bg-white text-white hover:text-black rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all"
                 >
                   Ajukan Penarikan
                 </button>
              </div>
           </div>

           {sellerWithdrawals.length > 0 && (
             <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-6">
                <h3 className="text-xl font-black text-white uppercase italic">Riwayat Penarikan</h3>
                <div className="flex flex-col gap-3">
                   {sellerWithdrawals.map(w => (
                      <div key={w.id} className="p-6 bg-black rounded-2xl border border-zinc-800 flex justify-between items-center">
                         <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-600/10 rounded-xl text-blue-500"><Banknote size={20}/></div>
                            <div>
                               <p className="font-black text-white">Rp {w.amount.toLocaleString('id-ID')}</p>
                               <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{w.bankName} • {w.accountNumber}</p>
                            </div>
                         </div>
                         <span className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                            w.status === 'selesai' ? 'bg-green-500/10 text-green-500' : 
                            w.status === 'pending' ? 'bg-blue-500/10 text-blue-500' : 'bg-red-500/10 text-red-500'
                         }`}>
                            {w.status}
                         </span>
                      </div>
                   ))}
                </div>
             </div>
           )}

           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-8 h-[450px]">
              <h3 className="text-xl font-black text-white uppercase italic">Statistik Pendapatan</h3>
              <div className="flex-1 w-full min-h-0">
                 <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                    <AreaChart data={financeStats.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                       <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#0071e3" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#0071e3" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <XAxis dataKey="name" stroke="#555" fontSize={10} tickLine={false} axisLine={false} />
                       <YAxis hide />
                       <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px', color: '#fff', fontSize: '10px' }} />
                       <Area type="monotone" dataKey="value" stroke="#0071e3" fillOpacity={1} fill="url(#colorValue)" strokeWidth={4} />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="flex flex-col gap-12 animate-fly-up">
           <div className="p-10 bg-zinc-900/40 rounded-[3.5rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-2xl font-black text-white uppercase italic">Home Layout Branding</h3>
              
              <div className="p-8 bg-black rounded-[2.5rem] border border-blue-500/30 flex flex-col gap-6">
                <p className="text-xs font-black text-blue-500 uppercase tracking-widest flex items-center gap-2"><Wind size={16}/> Animasi Cycling Aero (Section 2)</p>
                <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Edit URL GIF</label>
                        <input type="text" value={localSettings.cyclingAnimationUrl} onChange={e => setLocalSettings({...localSettings, cyclingAnimationUrl: e.target.value})} className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-xs font-bold" placeholder="https://..." />
                    </div>
                    <div className="flex-1 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Atau Unggah GIF Baru</label>
                        <label className="border-2 border-dashed border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-800/50 transition-all group h-full min-h-[100px]">
                            <input type="file" ref={gifInputRef} className="hidden" accept="image/gif,image/png,image/jpeg" onChange={handleGifUpload} />
                            <ImageIcon className="text-zinc-600 group-hover:text-blue-500 mb-2" size={24} />
                            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">Klik untuk Pilih File</span>
                        </label>
                    </div>
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 shadow-2xl">
                    <img src={localSettings.cyclingAnimationUrl} className="w-full h-full object-cover" alt="Cycling Aero Preview" />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {localSettings.categories.map((cat, idx) => (
                    <div key={idx} className="p-6 bg-black rounded-[2.5rem] border border-zinc-800 flex flex-col gap-5">
                       <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">SLOT {idx + 1}</p>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Judul</label>
                          <input type="text" value={cat.title} onChange={e => {
                             const newCats = [...localSettings.categories];
                             newCats[idx].title = e.target.value;
                             setLocalSettings({...localSettings, categories: newCats});
                          }} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-xs" />
                       </div>
                       <div className="flex flex-col gap-2">
                          <label className="text-[8px] font-bold text-zinc-500 uppercase">Foto (URL)</label>
                          <input type="text" value={cat.img} onChange={e => {
                             const newCats = [...localSettings.categories];
                             newCats[idx].img = e.target.value;
                             setLocalSettings({...localSettings, categories: newCats});
                          }} className="w-full px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white text-xs" />
                       </div>
                       <div className="aspect-[4/3] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900">
                          <img src={cat.img} className="w-full h-full object-cover opacity-60" />
                       </div>
                    </div>
                 ))}
              </div>
           </div>
           <button onClick={() => { updateSiteSettings(localSettings); setShowSuccess(true); setTimeout(() => setShowSuccess(false), 2000); }} className="w-full py-8 bg-blue-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-[0.4em] shadow-2xl active:scale-95 transition-all mb-10">
              TERBITKAN PERUBAHAN BRANDING
           </button>
        </div>
      )}

      {/* Modal Withdrawal */}
      {isWithdrawModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl">
          <div className="bg-[#0c0c0c] w-full max-w-lg rounded-[3rem] border border-zinc-800 overflow-hidden shadow-2xl animate-fly-up">
            <div className="p-8 flex justify-between items-center border-b border-zinc-800">
               <h2 className="text-2xl font-black text-white uppercase italic">Pengajuan Dana</h2>
               <button onClick={() => setIsWithdrawModalOpen(false)} className="text-zinc-500 hover:text-white p-2 bg-white/5 rounded-full"><X size={24}/></button>
            </div>
            <form onSubmit={handleWithdraw} className="p-10 flex flex-col gap-6">
               <div className="p-6 bg-blue-600/10 rounded-2xl border border-blue-500/20 mb-2">
                  <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Saldo Tersedia</p>
                  <p className="text-3xl font-black text-white">Rp {financeStats.availableBalance.toLocaleString('id-ID')}</p>
               </div>
               <div className="flex flex-col gap-4">
                  <input required value={withdrawForm.bank} onChange={e => setWithdrawForm({...withdrawForm, bank: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Nama Bank / E-Wallet" />
                  <input required value={withdrawForm.account} onChange={e => setWithdrawForm({...withdrawForm, account: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Nomor Rekening / HP" />
                  <div className="relative">
                     <span className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 font-bold">Rp</span>
                     <input required value={withdrawForm.amount} onChange={e => setWithdrawForm({...withdrawForm, amount: e.target.value})} className="w-full pl-14 pr-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-black text-xl" placeholder="Jumlah Penarikan" />
                  </div>
               </div>
               <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-lg shadow-xl shadow-blue-500/20 active:scale-95 transition-all">KONFIRMASI PENARIKAN</button>
            </form>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/95 backdrop-blur-3xl">
          <div className="bg-[#0c0c0c] w-full max-w-lg rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl animate-fly-up">
            <div className="p-8 flex justify-between items-center border-b border-zinc-800">
              <h2 className="text-2xl font-black text-white uppercase italic">{editingProductId ? 'Edit Unit' : 'Unit Baru'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white p-2 bg-white/5 rounded-full"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 flex flex-col gap-6">
              <input required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-black text-lg" placeholder="Nama Produk" />
              <input required value={productForm.image} onChange={e => setProductForm({...productForm, image: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="URL Foto Produk" />
              <textarea 
                required 
                value={productForm.description} 
                onChange={e => setProductForm({...productForm, description: e.target.value})} 
                className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold min-h-[100px] resize-none" 
                placeholder="Deskripsi Produk" 
              />
              <div className="grid grid-cols-2 gap-4">
                 <input required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Harga" />
                 <input required value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full px-6 py-4 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-bold" placeholder="Stok" />
              </div>
              <button type="submit" className="w-full py-6 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-lg">PUBLISH SEKARANG</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- ADMIN DASHBOARD ---
export const AdminDashboard: React.FC = () => {
  const { products, setProducts, orders, registeredUsers, setRegisteredUsers, siteSettings, updateSiteSettings, updateOrderStatus, withdrawals, updateWithdrawalStatus } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'catalog' | 'orders' | 'users' | 'withdrawals' | 'media'>('overview');
  const [localSettings, setLocalSettings] = useState<SiteSettings>(siteSettings);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalRevenue = useMemo(() => orders.filter(o => o.status === 'selesai').reduce((a, b) => a + b.total, 0), [orders]);

  const isVideoSource = (url: string) => {
    if (!url) return false;
    return url.startsWith('data:video') || url.toLowerCase().includes('.mp4') || url.toLowerCase().includes('.webm');
  };

  const toggleUserBlock = (targetId: string) => {
    setRegisteredUsers(prev => prev.map(u => u.id === targetId ? { ...u, isBlocked: !u.isBlocked } : u));
  };

  const removeUser = (targetId: string) => {
    if (confirm("Hapus pengguna ini permanen?")) {
       setRegisteredUsers(prev => prev.filter(u => u.id !== targetId));
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalSettings({ ...localSettings, promoVideoUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 p-6 md:p-12 animate-page-reveal">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-10 mb-16">
        <div className="flex items-center gap-6">
           <div className="w-16 h-16 bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
              <Shield size={32} />
           </div>
           <div>
              <h1 className="text-5xl font-black uppercase tracking-tighter italic">Vision Admin</h1>
              <p className="text-zinc-500 font-black uppercase text-[10px] tracking-[0.4em] mt-2">Core System Hub</p>
           </div>
        </div>

        <div className="flex bg-zinc-900/60 p-1.5 rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-x-auto w-full lg:w-auto hide-scrollbar">
           {[
             { id: 'overview', label: 'Analitik', icon: BarChart3 },
             { id: 'catalog', label: 'Katalog', icon: Layers },
             { id: 'orders', label: 'Pesanan', icon: ShoppingBag },
             { id: 'users', label: 'Pengguna', icon: Users },
             { id: 'withdrawals', label: 'Penarikan', icon: Banknote },
             { id: 'media', label: 'Media', icon: Video }
           ].map(t => (
             <button key={t.id} onClick={() => setActiveTab(t.id as any)} className={`flex items-center gap-2.5 px-8 py-4 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === t.id ? 'bg-white text-black' : 'text-zinc-500 hover:text-white'}`}>
               <t.icon size={14} /> {t.label}
             </button>
           ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-fly-up">
           {[
             { label: 'Revenue Global', val: `Rp ${totalRevenue.toLocaleString('id-ID')}`, icon: DollarSign },
             { label: 'Produk Aktif', val: products.length, icon: Layers },
             { label: 'Total Transaksi', val: orders.length, icon: PackageCheck },
             { label: 'Pengguna', val: registeredUsers.length, icon: UserCircle }
           ].map((s, i) => (
             <div key={i} className="p-8 bg-zinc-900/40 rounded-[3rem] border border-zinc-800 flex flex-col gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-blue-500"><s.icon size={24} /></div>
                <div><p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">{s.label}</p><p className="text-3xl font-black text-white tracking-tighter mt-1">{s.val}</p></div>
             </div>
           ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Manajemen Pengguna Global</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {registeredUsers.map(u => (
                 <div key={u.id} className={`p-8 bg-zinc-900/30 rounded-[3rem] border transition-all ${u.isBlocked ? 'border-red-900/50 bg-red-950/10' : 'border-zinc-800'}`}>
                    <div className="flex items-center gap-5 mb-6">
                       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black ${u.isBlocked ? 'bg-red-600' : 'bg-blue-600'}`}>{u.name[0]}</div>
                       <div className="flex-1 overflow-hidden"><h4 className="font-black text-lg text-white truncate">{u.name}</h4><span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{u.role}</span></div>
                       <button onClick={() => removeUser(u.id)} className="p-2 text-zinc-600 hover:text-red-500 transition-all"><Trash size={16}/></button>
                    </div>
                    <button onClick={() => toggleUserBlock(u.id)} className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${u.isBlocked ? 'bg-green-600 text-white shadow-xl' : 'bg-zinc-800 text-white hover:bg-red-600'}`}>
                       {u.isBlocked ? 'Buka Blokir' : 'Blokir Pengguna'}
                    </button>
                 </div>
              ))}
           </div>
        </div>
      )}

      {activeTab === 'withdrawals' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Permintaan Penarikan Dana</h2>
           {withdrawals.length === 0 ? (
             <div className="py-20 text-center text-zinc-600 font-bold uppercase">Belum ada permintaan penarikan.</div>
           ) : (
             <div className="flex flex-col gap-4">
               {withdrawals.map(w => (
                 <div key={w.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-6">
                       <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-blue-500 border border-zinc-800"><Banknote size={24} /></div>
                       <div>
                          <p className="text-xl font-black text-white">Rp {w.amount.toLocaleString('id-ID')}</p>
                          <p className="text-[10px] font-black uppercase text-zinc-500 mt-1">
                            {w.bankName} • {w.accountNumber} • Status: {w.status}
                          </p>
                       </div>
                    </div>
                    <div className="flex gap-3">
                       {w.status === 'pending' && (
                         <>
                           <button onClick={() => updateWithdrawalStatus(w.id, 'selesai')} className="px-6 py-3 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase">Selesaikan</button>
                           <button onClick={() => updateWithdrawalStatus(w.id, 'ditolak')} className="px-6 py-3 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase">Tolak</button>
                         </>
                       )}
                    </div>
                 </div>
               ))}
             </div>
           )}
        </div>
      )}

      {activeTab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-fly-up">
           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-10">
              <h3 className="text-3xl font-black uppercase italic">Master Animasi 3 Fase (VR)</h3>
              <div className="flex flex-col gap-6">
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 1 (GIF URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 2 (GIF URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl2} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl2: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
                 <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-black text-zinc-500 uppercase">Fase 3 (GIF URL)</label>
                    <input type="text" value={localSettings.vrAnimationUrl3} onChange={e => setLocalSettings({...localSettings, vrAnimationUrl3: e.target.value})} className="w-full px-5 py-4 rounded-xl bg-black border border-zinc-800 text-white font-bold text-xs" />
                 </div>
              </div>
              <button onClick={() => { updateSiteSettings(localSettings); alert("Aset Media Global Diperbarui!"); }} className="py-8 bg-blue-600 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl">SIMPAN ASET GLOBAL</button>
           </div>
           
           <div className="p-12 bg-zinc-900/40 rounded-[4rem] border border-zinc-800 flex flex-col gap-6">
              <h3 className="text-3xl font-black uppercase italic">Video Promo Utama</h3>
              
              <div className="flex flex-col gap-6">
                 <div className="p-6 bg-zinc-950/50 rounded-3xl border border-blue-500/20">
                    <p className="text-[11px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">Fitur Unggah Video (Upload Only)</p>
                    <label className="relative border-4 border-dashed border-zinc-800 rounded-[2.5rem] h-56 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-zinc-800/50 transition-all overflow-hidden group">
                        <input type="file" ref={fileInputRef} className="hidden" accept="video/*" onChange={handleVideoUpload} />
                        <FileVideo size={56} className="text-zinc-700 group-hover:text-blue-500 transition-all duration-500 group-hover:scale-110" />
                        <div className="text-center px-4">
                           <p className="text-xs font-black uppercase tracking-widest text-zinc-400">Pilih File Video untuk Diunggah</p>
                           <p className="text-[9px] font-bold text-zinc-600 uppercase mt-2 italic">Format: MP4, WebM (Maks 1080p disarankan)</p>
                        </div>
                    </label>
                 </div>

                 <div className="flex flex-col gap-4">
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-2">Pratinjau Aktif Saat Ini</p>
                    <div className="aspect-video rounded-[2.5rem] overflow-hidden bg-black border border-zinc-800 shadow-2xl relative flex items-center justify-center">
                        {isVideoSource(localSettings.promoVideoUrl) ? (
                           <video key={localSettings.promoVideoUrl} src={localSettings.promoVideoUrl} className="w-full h-full object-cover" muted autoPlay loop />
                        ) : (
                           <img src={localSettings.promoVideoUrl} className="w-full h-full object-contain" alt="Preview" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
                        <div className="absolute top-4 right-4 bg-blue-600 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg">Live</div>
                    </div>
                 </div>
              </div>
              <button onClick={() => { updateSiteSettings(localSettings); alert("Video Promo Diperbarui!"); }} className="py-6 bg-blue-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl mt-4">KONFIRMASI PERUBAHAN VIDEO</button>
           </div>
        </div>
      )}

      {activeTab === 'catalog' && (
        <div className="flex flex-col gap-8 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Audit Katalog Sistem</h2>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead className="text-[10px] font-black uppercase text-zinc-500 border-b border-zinc-800">
                    <tr><th className="py-6 px-4">Info Produk</th><th className="py-6 px-4">Kategori</th><th className="py-6 px-4">Harga</th><th className="py-6 px-4 text-right">Aksi</th></tr>
                 </thead>
                 <tbody className="divide-y divide-zinc-800/50">
                    {products.map(p => (
                       <tr key={p.id} className="hover:bg-zinc-900/30 transition-colors">
                          <td className="py-6 px-4 font-black flex items-center gap-4"><img src={p.image} className="w-10 h-10 rounded-lg object-cover" /> {p.name}</td>
                          <td className="py-6 px-4 text-xs font-bold text-zinc-400">{p.category}</td>
                          <td className="py-6 px-4 font-black text-blue-500">Rp {p.price.toLocaleString('id-ID')}</td>
                          <td className="py-6 px-4 text-right"><button onClick={() => setProducts(products.filter(x => x.id !== p.id))} className="text-red-500 hover:bg-red-500/10 p-2 rounded-lg transition-all"><Trash2 size={16} /></button></td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-6 animate-fly-up">
           <h2 className="text-3xl font-black uppercase italic border-b border-zinc-800 pb-6">Seluruh Transaksi Sistem</h2>
           {orders.length === 0 ? (
             <div className="py-20 text-center text-zinc-600 font-bold uppercase">Belum ada pesanan sistem.</div>
           ) : (
             orders.map(o => (
               <div key={o.id} className="p-8 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-6">
                  <div className="flex items-center gap-6">
                     <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-blue-500 border border-zinc-800"><ShoppingBag size={24} /></div>
                     <div><span className="text-xl font-black text-white">Order #{o.id}</span><p className="text-[10px] font-black uppercase text-zinc-500 mt-1">Status: {o.status} • Total: Rp {o.total.toLocaleString('id-ID')}</p></div>
                  </div>
                  <div className="flex gap-3">
                     {o.status === 'pending' && <button onClick={() => updateOrderStatus(o.id, 'diproses')} className="px-6 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase">Verifikasi</button>}
                     {o.status === 'diproses' && <button onClick={() => updateOrderStatus(o.id, 'dikirim')} className="px-6 py-3 bg-white text-black rounded-xl text-[10px] font-black uppercase">Kirim</button>}
                  </div>
               </div>
             ))
           )}
        </div>
      )}
    </div>
  );
};