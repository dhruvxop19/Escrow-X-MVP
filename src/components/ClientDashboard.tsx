import { useState, useEffect } from 'react';
import { Plus, Shield, Clock, CheckCircle, AlertCircle, ExternalLink, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Escrow } from '../lib/supabase';
import CreateEscrowModal from './CreateEscrowModal';
import TransactionModal from './TransactionModal';

export default function ClientDashboard() {
  const { profile, signOut } = useAuth();
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEscrow, setSelectedEscrow] = useState<Escrow | null>(null);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  useEffect(() => {
    loadEscrows();
  }, []);

  async function loadEscrows() {
    try {
      const { data, error } = await supabase
        .from('escrows')
        .select('*')
        .eq('client_id', profile?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEscrows(data || []);
    } catch (error) {
      console.error('Error loading escrows:', error);
    } finally {
      setLoading(false);
    }
  }

  async function releasePayment(escrow: Escrow) {
    setSelectedEscrow(escrow);
    setShowTransactionModal(true);

    const mockTxHash = `TX${Math.random().toString(36).substring(2, 15).toUpperCase()}`;

    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const { error } = await supabase
        .from('escrows')
        .update({
          status: 'released',
          transaction_hash: mockTxHash,
          released_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', escrow.id);

      if (error) throw error;
      await loadEscrows();
    } catch (error) {
      console.error('Error releasing payment:', error);
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'locked':
        return <Clock className="w-5 h-5 text-amber-500" />;
      case 'pending_release':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      case 'released':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'disputed':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'locked':
        return 'Funds Locked';
      case 'pending_release':
        return 'Release Requested';
      case 'released':
        return 'Released';
      case 'disputed':
        return 'Disputed';
      default:
        return status;
    }
  };

  const stats = {
    total: escrows.length,
    active: escrows.filter(e => e.status === 'locked' || e.status === 'pending_release').length,
    completed: escrows.filter(e => e.status === 'released').length,
    totalAmount: escrows.reduce((sum, e) => sum + Number(e.amount), 0),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-slate-900">EscrowX</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-slate-600">Welcome back,</p>
                <p className="font-semibold text-slate-900">{profile?.full_name}</p>
              </div>
              <button
                onClick={signOut}
                className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Client Dashboard</h1>
          <p className="text-slate-600">Manage your escrow contracts and payments</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-600 mb-1">Total Escrows</p>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-600 mb-1">Active</p>
            <p className="text-3xl font-bold text-amber-600">{stats.active}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-600 mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <p className="text-sm text-slate-600 mb-1">Total Value</p>
            <p className="text-3xl font-bold text-blue-600">${stats.totalAmount.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Escrow Contracts</h2>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              <span>Create Escrow</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-4">Loading escrows...</p>
            </div>
          ) : escrows.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">No escrows yet</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first escrow
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {escrows.map((escrow) => (
                <div
                  key={escrow.id}
                  className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">
                        {escrow.project_name}
                      </h3>
                      <p className="text-slate-600 text-sm">{escrow.project_description}</p>
                    </div>
                    <div className="flex items-center space-x-2 px-3 py-1 bg-slate-50 rounded-full">
                      {getStatusIcon(escrow.status)}
                      <span className="text-sm font-medium text-slate-700">
                        {getStatusText(escrow.status)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Amount</p>
                      <p className="font-semibold text-slate-900">${Number(escrow.amount).toFixed(2)} USDC</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Freelancer Wallet</p>
                      <p className="font-mono text-sm text-slate-900">
                        {escrow.freelancer_wallet.substring(0, 8)}...
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Created</p>
                      <p className="text-sm text-slate-900">
                        {new Date(escrow.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Transaction</p>
                      {escrow.transaction_hash ? (
                        <a
                          href={`https://stellar.expert/explorer/testnet/tx/${escrow.transaction_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400 text-sm">Pending</span>
                      )}
                    </div>
                  </div>

                  {escrow.status === 'pending_release' && (
                    <button
                      onClick={() => releasePayment(escrow)}
                      className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      Release Payment
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateEscrowModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={loadEscrows}
      />

      <TransactionModal
        isOpen={showTransactionModal}
        onClose={() => {
          setShowTransactionModal(false);
          setSelectedEscrow(null);
        }}
        escrow={selectedEscrow}
      />
    </div>
  );
}
