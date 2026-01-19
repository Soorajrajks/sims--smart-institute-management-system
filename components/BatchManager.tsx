
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Layers, X, Save, Calendar, Edit2, ArrowUpDown, ChevronDown, ChevronUp, IndianRupee, Clock } from 'lucide-react';
import { Batch } from '../types';

interface BatchManagerProps {
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
}

const BatchManager: React.FC<BatchManagerProps> = ({ batches, setBatches }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [sortField, setSortField] = useState<'yearOfJoining' | 'yearOfPassing'>('yearOfJoining');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [formData, setFormData] = useState({
    name: '',
    yearOfJoining: new Date().getFullYear().toString(),
    yearOfPassing: (new Date().getFullYear() + 4).toString(),
    courseFee: 150000,
    monthlyEmi: 13000
  });

  const handleOpenModal = (batch?: Batch) => {
    if (batch) {
      setEditingBatch(batch);
      setFormData({
        name: batch.name,
        yearOfJoining: batch.yearOfJoining,
        yearOfPassing: batch.yearOfPassing,
        courseFee: batch.courseFee || 150000,
        monthlyEmi: batch.monthlyEmi || 13000
      });
    } else {
      setEditingBatch(null);
      setFormData({
        name: '',
        yearOfJoining: new Date().getFullYear().toString(),
        yearOfPassing: (new Date().getFullYear() + 4).toString(),
        courseFee: 150000,
        monthlyEmi: 13000
      });
    }
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingBatch) {
      setBatches(prev => prev.map(b => b.id === editingBatch.id ? { ...b, ...formData } : b));
    } else {
      const newBatch: Batch = {
        id: crypto.randomUUID(),
        ...formData
      };
      setBatches(prev => [...prev, newBatch]);
    }
    setShowModal(false);
    setEditingBatch(null);
  };

  const deleteBatch = (id: string) => {
    if (confirm("Are you sure you want to delete this batch? All students assigned to this batch will be unlinked. This action cannot be undone.")) {
      setBatches(prev => prev.filter(b => b.id !== id));
    }
  };

  const sortedBatches = useMemo(() => {
    return [...batches].sort((a, b) => {
      const valA = parseInt(a[sortField]);
      const valB = parseInt(b[sortField]);
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });
  }, [batches, sortField, sortOrder]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Batch Management</h2>
          <p className="text-slate-500">Organize academic years and financial templates</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 flex items-center gap-2"
        >
          <Plus size={20} />
          Create New Batch
        </button>
      </div>

      {batches.length > 0 && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 overflow-x-auto">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest shrink-0">Sort By:</span>
          <button 
            onClick={() => {
              if (sortField === 'yearOfJoining') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              else { setSortField('yearOfJoining'); setSortOrder('desc'); }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${sortField === 'yearOfJoining' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Joining Year {sortField === 'yearOfJoining' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
          <button 
            onClick={() => {
              if (sortField === 'yearOfPassing') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
              else { setSortField('yearOfPassing'); setSortOrder('desc'); }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border ${sortField === 'yearOfPassing' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
          >
            Passing Year {sortField === 'yearOfPassing' && (sortOrder === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedBatches.map((batch) => (
          <div key={batch.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all relative group overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                <Layers size={22} />
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={() => handleOpenModal(batch)} 
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit Batch"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => deleteBatch(batch.id)} 
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Delete Batch"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold text-slate-800 mb-4">{batch.name}</h3>

            <div className="space-y-4">
              {/* Academic Section */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-3">
                  <Clock size={14} className="text-slate-400" />
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Academic Duration</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Joining</p>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                      <Calendar size={14} className="text-indigo-400" />
                      {batch.yearOfJoining}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Passing</p>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                      <Calendar size={14} className="text-emerald-400" />
                      {batch.yearOfPassing}
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Section */}
              <div className="grid grid-cols-2 gap-4 px-1">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Fee</p>
                  <div className="flex items-center gap-1 text-slate-800 font-black">
                    <IndianRupee size={12} className="text-slate-400" />
                    {batch.courseFee.toLocaleString()}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Monthly EMI</p>
                  <div className="flex items-center gap-1 text-slate-800 font-black">
                    <IndianRupee size={12} className="text-slate-400" />
                    {batch.monthlyEmi.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {sortedBatches.length === 0 && (
          <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400">
            <Layers size={48} className="opacity-20 mb-4" />
            <p className="text-lg font-medium text-slate-600">No batches added yet</p>
            <p className="text-sm max-w-xs text-center mt-1 mb-6">Create a batch to start organizing your students and automating financial schedules.</p>
            <button 
              onClick={() => handleOpenModal()} 
              className="text-indigo-600 font-bold flex items-center gap-2 hover:underline"
            >
              <Plus size={16} /> Add your first batch
            </button>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800">
                {editingBatch ? 'Edit Batch' : 'New Batch Configuration'}
              </h3>
              <button 
                onClick={() => setShowModal(false)} 
                className="p-2 hover:bg-slate-200 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Batch Name</label>
                <input 
                  required 
                  type="text" 
                  placeholder="e.g. AI & Robotics 2025"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Joining Year</label>
                  <input 
                    required 
                    type="number" 
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                    value={formData.yearOfJoining} 
                    onChange={(e) => setFormData({...formData, yearOfJoining: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Passing Year</label>
                  <input 
                    required 
                    type="number" 
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                    value={formData.yearOfPassing} 
                    onChange={(e) => setFormData({...formData, yearOfPassing: e.target.value})} 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Total Fee (₹)</label>
                  <div className="relative">
                    <IndianRupee size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input 
                      required 
                      type="number" 
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                      value={formData.courseFee} 
                      onChange={(e) => setFormData({...formData, courseFee: Number(e.target.value)})} 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Monthly EMI (₹)</label>
                  <div className="relative">
                    <IndianRupee size={14} className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input 
                      required 
                      type="number" 
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                      value={formData.monthlyEmi} 
                      onChange={(e) => setFormData({...formData, monthlyEmi: Number(e.target.value)})} 
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
                >
                  <Save size={18} />
                  {editingBatch ? 'Update Batch' : 'Save Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatchManager;
