import React, { useEffect, useState } from 'react';
import { supabase, Customer } from '../lib/supabase';
import { Plus, Search, User, Mail, Phone, Building2, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setCustomers(data || []);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif italic text-stone-900">客户列表</h1>
          <p className="text-stone-500 text-sm">管理您的所有客户信息</p>
        </div>
        <Link
          to="/customers/new"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增客户
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <input
          type="text"
          placeholder="搜索客户姓名或公司..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((customer) => (
          <Link
            key={customer.id}
            to={`/customers/${customer.id}`}
            className="group bg-white p-6 rounded-2xl border border-stone-200 hover:border-stone-400 transition-all shadow-sm hover:shadow-md"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center text-stone-600 group-hover:bg-stone-900 group-hover:text-white transition-colors">
                <User className="w-6 h-6" />
              </div>
              <ChevronRight className="w-5 h-5 text-stone-300 group-hover:text-stone-900 transition-colors" />
            </div>
            
            <h3 className="text-lg font-medium text-stone-900 mb-1">{customer.name}</h3>
            
            {customer.company && (
              <div className="flex items-center gap-2 text-sm text-stone-500 mb-3">
                <Building2 className="w-4 h-4" />
                {customer.company}
              </div>
            )}

            <div className="space-y-2 border-t border-stone-100 pt-4">
              {customer.email && (
                <div className="flex items-center gap-2 text-xs text-stone-400">
                  <Mail className="w-3.5 h-3.5" />
                  {customer.email}
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-2 text-xs text-stone-400">
                  <Phone className="w-3.5 h-3.5" />
                  {customer.phone}
                </div>
              )}
            </div>
          </Link>
        ))}

        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-12 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200">
            <p className="text-stone-400">未找到相关客户</p>
          </div>
        )}
      </div>
    </div>
  );
}
