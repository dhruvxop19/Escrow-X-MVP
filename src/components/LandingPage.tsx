import { Shield, Zap, Globe, Lock, ArrowRight } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export default function LandingPage({ onGetStarted, onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <nav className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-blue-600" />
              <span className="text-2xl font-bold text-slate-900">EscrowX</span>
            </div>
            <button
              onClick={onLogin}
              className="px-6 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
            >
              Login
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            Trustless Escrow for
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Global Freelancers
            </span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed">
            EscrowX uses Stellar's Soroban smart contracts to hold and release funds securely.
            No middleman. No delays. Just transparent, automated payments.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onGetStarted}
              className="group px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-xl font-semibold flex items-center space-x-2"
            >
              <span>Create Escrow</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onLogin}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-slate-50 transition-colors border-2 border-blue-600 font-semibold"
            >
              Login to Dashboard
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">Secure Smart Contracts</h3>
            <p className="text-slate-600 leading-relaxed">
              Funds are locked in Soroban smart contracts on Stellar blockchain until work is completed and verified.
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-cyan-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">Instant Settlement</h3>
            <p className="text-slate-600 leading-relaxed">
              Lightning-fast transactions with minimal fees. Payment releases happen in seconds, not days.
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-3">Global Payments</h3>
            <p className="text-slate-600 leading-relaxed">
              Accept USDC stablecoin payments from anywhere. No borders, no currency conversion headaches.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-200">
          <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="font-semibold text-slate-900 mb-2">Client Creates Escrow</h4>
              <p className="text-slate-600 text-sm">Client deposits USDC and defines project requirements</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="font-semibold text-slate-900 mb-2">Funds Locked</h4>
              <p className="text-slate-600 text-sm">Smart contract securely holds funds on Stellar blockchain</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="font-semibold text-slate-900 mb-2">Work Completed</h4>
              <p className="text-slate-600 text-sm">Freelancer delivers work and requests payment release</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                4
              </div>
              <h4 className="font-semibold text-slate-900 mb-2">Automatic Release</h4>
              <p className="text-slate-600 text-sm">Client approves and funds transfer instantly to freelancer</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-slate-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Shield className="w-6 h-6 text-blue-600" />
              <span className="text-xl font-bold text-slate-900">EscrowX</span>
            </div>
            <p className="text-slate-600 text-sm">
              Powered by Stellar Blockchain & Soroban Smart Contracts
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
