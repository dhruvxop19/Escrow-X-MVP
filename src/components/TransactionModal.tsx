import { useState, useEffect } from 'react';
import { CheckCircle, ExternalLink, Lock, Unlock } from 'lucide-react';
import { Escrow } from '../lib/supabase';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  escrow: Escrow | null;
}

export default function TransactionModal({ isOpen, onClose, escrow }: TransactionModalProps) {
  const [stage, setStage] = useState<'processing' | 'success'>('processing');

  useEffect(() => {
    if (isOpen) {
      setStage('processing');
      const timer = setTimeout(() => {
        setStage('success');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen || !escrow) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8">
        {stage === 'processing' ? (
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="w-10 h-10 text-blue-600 animate-pulse" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Processing Transaction</h3>
            <p className="text-slate-600 mb-4">
              Releasing funds from escrow to freelancer...
            </p>
            <div className="space-y-3 text-left bg-slate-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <p className="text-sm text-slate-700">Verifying smart contract conditions</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-100"></div>
                <p className="text-sm text-slate-700">Executing payment release on Stellar</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse delay-200"></div>
                <p className="text-sm text-slate-700">Confirming transaction on blockchain</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 bg-green-100 rounded-full flex items-center justify-center animate-scale-in">
                <CheckCircle className="w-16 h-16 text-green-600" />
              </div>
              <div className="absolute inset-0 bg-green-400/20 rounded-full animate-ping"></div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Payment Released!</h3>
            <p className="text-slate-600 mb-6">
              ${Number(escrow.amount).toFixed(2)} USDC has been successfully transferred to the freelancer
            </p>

            <div className="bg-slate-50 rounded-lg p-4 mb-6 text-left">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Project</span>
                  <span className="text-sm font-semibold text-slate-900">{escrow.project_name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Amount</span>
                  <span className="text-sm font-semibold text-slate-900">${Number(escrow.amount).toFixed(2)} USDC</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Recipient</span>
                  <span className="text-sm font-mono text-slate-900">
                    {escrow.freelancer_wallet.substring(0, 8)}...
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Transaction Hash</span>
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${escrow.transaction_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 text-sm flex items-center space-x-1"
                    >
                      <span>View on Stellar</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-2 text-sm text-slate-500 mb-6">
              <Unlock className="w-4 h-4" />
              <span>Smart contract executed successfully</span>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
