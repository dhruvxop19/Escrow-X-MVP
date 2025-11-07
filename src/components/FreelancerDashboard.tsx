import { useState, useEffect } from 'react';
import { Shield, Clock, CheckCircle, AlertCircle, ExternalLink, DollarSign, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Escrow } from '../lib/supabase';

export default function FreelancerDashboard() {
  const { profile, signOut } = useAuth();
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEscrows();
  }, []);

  async function loadEscrows() {
    try {
      if (!profile?.id) return;

      const { data, error } = await supabase
        .from('escrows')
        .select('*')
        .or(`freelancer_id.eq.${profile.id},freelancer_wallet.eq.${profile.wallet_address || ''}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEscrows(data || []);
    } catch (error) {
      console.error('Error loading escrows:', error);
    } finally {
      setLoading(false);
    }
  }

  async function requestRelease(escrowId: string) {
    try {
      const { error } = await supabase
        .from('escrows')
        .update({
          status: 'pending_release',
          updated_at: new Date().toISOString(),
        })
        .eq('id', escrowId);

      if (error) throw error;
      await loadEscrows();
    } catch (error) {
      console.error('Error requesting release:', error);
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
        return 'In Progress';
      case 'pending_release':
        return 'Awaiting Release';
      case 'released':
        return 'Completed';
      case 'disputed':
        return 'Disputed';
      default:
        return status;
    }
  };

  const stats = {
    total: escrows.length,
    pending: escrows.filter(e => e.status === 'locked' || e.status === 'pending_release').length,
    completed: escrows.filter(e => e.status === 'released').length,
    available: escrows.filter(e => e.status === 'released').reduce((sum, e) => sum + Number(e.amount), 0),
    pendingAmount: escrows.filter(e => e.status !== 'released').reduce((sum, e) => sum + Number(e.amount), 0),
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
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Freelancer Dashboard</h1>
          <p className="text-slate-600">Track your projects and earnings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-slate-600">Total Projects</p>
              <Shield className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-slate-600">Active</p>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-slate-600">Completed</p>
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl p-6 shadow-sm text-white">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-blue-100">Available Balance</p>
              <DollarSign className="w-5 h-5 text-blue-100" />
            </div>
            <p className="text-3xl font-bold">${stats.available.toFixed(2)}</p>
          </div>
        </div>

        {profile?.wallet_address && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">Your Wallet Address</p>
                <p className="font-mono text-sm text-blue-700">{profile.wallet_address}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Your Escrows</h2>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-slate-600 mt-4">Loading escrows...</p>
            </div>
          ) : escrows.length === 0 ? (
            <div className="text-center py-12">
              <Shield className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-2">No escrows assigned yet</p>
              <p className="text-slate-500 text-sm">
                When clients create escrows with your wallet address, they will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {escrows.map((escrow) => (
                <div
                  key={escrow.id}
                  className="border border-slate-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-1">
                        {escrow.project_name}
                      </h3>
                      <p className="text-slate-600 text-sm">{escrow.project_description}</p>
                    </div>
                    <div className="flex items-center space-x-2 px-3 py-1 bg-slate-50 rounded-full ml-4">
                      {getStatusIcon(escrow.status)}
                      <span className="text-sm font-medium text-slate-700">
                        {getStatusText(escrow.status)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Amount</p>
                      <p className="font-semibold text-slate-900 text-lg">
                        ${Number(escrow.amount).toFixed(2)} USDC
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Created</p>
                      <p className="text-sm text-slate-900">
                        {new Date(escrow.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Status Updated</p>
                      <p className="text-sm text-slate-900">
                        {new Date(escrow.updated_at).toLocaleDateString()}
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

                  {escrow.status === 'locked' && (
                    <button
                      onClick={() => requestRelease(escrow.id)}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      Request Payment Release
                    </button>
                  )}

                  {escrow.status === 'pending_release' && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                      <p className="text-blue-900 font-medium text-sm">
                        Waiting for client to release payment
                      </p>
                    </div>
                  )}

                  {escrow.status === 'released' && escrow.released_at && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                      <p className="text-green-900 font-medium text-sm">
                        Payment released on {new Date(escrow.released_at).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {stats.pendingAmount > 0 && (
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-900 font-semibold mb-1">Pending Payments</p>
                <p className="text-amber-700 text-sm">
                  You have ${stats.pendingAmount.toFixed(2)} USDC in pending escrows
                </p>
              </div>
              <div className="text-3xl font-bold text-amber-600">
                ${stats.pendingAmount.toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
