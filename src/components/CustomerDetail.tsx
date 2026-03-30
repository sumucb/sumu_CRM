import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Customer, Interaction } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { 
  User, Mail, Phone, Building2, Calendar, 
  MessageSquare, ArrowLeft, Plus, Loader2,
  MapPin, PhoneCall, Mail as MailIcon, Users
} from 'lucide-react';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddInteraction, setShowAddInteraction] = useState(false);
  const [newInteraction, setNewInteraction] = useState({
    type: 'visit' as Interaction['type'],
    date: new Date().toISOString().split('T')[0],
    summary: '',
    next_steps: '',
  });

  useEffect(() => {
    if (id) fetchCustomerData();
  }, [id]);

  async function fetchCustomerData() {
    try {
      const [customerRes, interactionsRes] = await Promise.all([
        supabase.from('customers').select('*').eq('id', id).single(),
        supabase.from('interactions').select('*').eq('customer_id', id).order('date', { ascending: false })
      ]);

      if (customerRes.error) throw customerRes.error;
      if (interactionsRes.error) throw interactionsRes.error;

      setCustomer(customerRes.data);
      setInteractions(interactionsRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !id) return;

      const { error } = await supabase.from('interactions').insert([
        {
          ...newInteraction,
          customer_id: id,
          user_id: user.id,
        }
      ]);

      if (error) throw error;
      setShowAddInteraction(false);
      setNewInteraction({
        type: 'visit',
        date: new Date().toISOString().split('T')[0],
        summary: '',
        next_steps: '',
      });
      fetchCustomerData();
    } catch (err) {
      console.error('Error adding interaction:', err);
      alert('添加失败');
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-stone-400" /></div>;
  if (!customer) return <div className="text-center py-12 text-stone-500">未找到客户</div>;

  const interactionIcons = {
    visit: <MapPin className="w-4 h-4" />,
    call: <PhoneCall className="w-4 h-4" />,
    email: <MailIcon className="w-4 h-4" />,
    meeting: <Users className="w-4 h-4" />,
  };

  const interactionLabels = {
    visit: '拜访',
    call: '电话',
    email: '邮件',
    meeting: '会议',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <button
        onClick={() => navigate('/customers')}
        className="flex items-center gap-2 text-stone-400 hover:text-stone-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> 返回列表
      </button>

      <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm">
        <div className="bg-stone-900 p-8 text-white">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-serif italic">{customer.name}</h1>
              <p className="text-stone-400">{customer.company || '个人客户'}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
            {customer.email && (
              <div className="flex items-center gap-2 text-stone-300 text-sm">
                <Mail className="w-4 h-4" /> {customer.email}
              </div>
            )}
            {customer.phone && (
              <div className="flex items-center gap-2 text-stone-300 text-sm">
                <Phone className="w-4 h-4" /> {customer.phone}
              </div>
            )}
          </div>
        </div>
        
        {customer.notes && (
          <div className="p-8 border-t border-stone-100">
            <h3 className="text-sm font-medium text-stone-900 mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> 客户备注
            </h3>
            <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-wrap">{customer.notes}</p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif italic text-stone-900">客户旅程</h2>
          <button
            onClick={() => setShowAddInteraction(!showAddInteraction)}
            className="flex items-center gap-2 bg-stone-100 text-stone-900 px-4 py-2 rounded-lg hover:bg-stone-200 transition-colors"
          >
            <Plus className="w-4 h-4" /> 记录新动态
          </button>
        </div>

        {showAddInteraction && (
          <form onSubmit={handleAddInteraction} className="bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-stone-500">互动类型</label>
                <select
                  value={newInteraction.type}
                  onChange={(e) => setNewInteraction({ ...newInteraction, type: e.target.value as any })}
                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg outline-none"
                >
                  <option value="visit">拜访</option>
                  <option value="call">电话</option>
                  <option value="email">邮件</option>
                  <option value="meeting">会议</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-stone-500">日期</label>
                <input
                  type="date"
                  required
                  value={newInteraction.date}
                  onChange={(e) => setNewInteraction({ ...newInteraction, date: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg outline-none"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-stone-500">互动总结</label>
              <textarea
                required
                rows={3}
                value={newInteraction.summary}
                onChange={(e) => setNewInteraction({ ...newInteraction, summary: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg outline-none resize-none"
                placeholder="记录本次互动的关键内容..."
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-stone-500">后续跟进</label>
              <input
                type="text"
                value={newInteraction.next_steps}
                onChange={(e) => setNewInteraction({ ...newInteraction, next_steps: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-stone-200 rounded-lg outline-none"
                placeholder="下一步计划..."
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddInteraction(false)}
                className="px-4 py-2 text-stone-500 hover:text-stone-900"
              >
                取消
              </button>
              <button
                type="submit"
                className="bg-stone-900 text-white px-6 py-2 rounded-lg hover:bg-stone-800"
              >
                保存记录
              </button>
            </div>
          </form>
        )}

        <div className="relative space-y-8 before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-stone-200">
          {interactions.map((interaction) => (
            <div key={interaction.id} className="relative pl-14">
              <div className="absolute left-0 top-1 w-12 h-12 bg-white border-2 border-stone-100 rounded-full flex items-center justify-center text-stone-600 shadow-sm">
                {interactionIcons[interaction.type]}
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {formatDate(interaction.date)}
                  </span>
                  <span className="px-2 py-1 bg-stone-100 text-stone-600 text-[10px] font-bold rounded uppercase">
                    {interactionLabels[interaction.type]}
                  </span>
                </div>
                <p className="text-stone-800 leading-relaxed mb-4">{interaction.summary}</p>
                {interaction.next_steps && (
                  <div className="bg-stone-50 p-3 rounded-lg border-l-4 border-stone-900">
                    <p className="text-xs font-bold text-stone-900 uppercase mb-1">下一步跟进</p>
                    <p className="text-sm text-stone-600">{interaction.next_steps}</p>
                  </div>
                )}
              </div>
            </div>
          ))}

          {interactions.length === 0 && !showAddInteraction && (
            <div className="pl-14 py-8 text-stone-400 italic">
              暂无旅程记录，开始记录您的第一次拜访吧。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
