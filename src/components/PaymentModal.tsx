import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Smartphone, Mail, Crown, Check } from 'lucide-react';
import { useStore } from '../store/useStore';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const { currentUser, addPaymentRequest } = useStore();
  const [method, setMethod] = useState<'razorpay' | 'upi' | 'manual'>('razorpay');
  const [transactionId, setTransactionId] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!currentUser) return;
    addPaymentRequest({
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      method,
      amount: 999,
      status: 'pending',
      transactionId: transactionId || undefined,
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setTransactionId('');
      onClose();
    }, 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md glass-strong rounded-2xl p-8 border border-gold/20"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {submitted ? (
              <div className="text-center py-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4"
                >
                  <Check className="w-8 h-8 text-green-400" />
                </motion.div>
                <h3 className="text-xl font-bold text-white mb-2">Request Submitted!</h3>
                <p className="text-white/60 text-sm">Your premium access request is pending approval.</p>
              </div>
            ) : (
              <>
                <div className="text-center mb-6">
                  <Crown className="w-10 h-10 text-gold mx-auto mb-3" />
                  <h2 className="text-2xl font-bold gradient-text">Upgrade to Premium</h2>
                  <p className="text-white/60 text-sm mt-1">Unlock all courses and exclusive content</p>
                  <div className="mt-4 text-3xl font-bold text-gold">₹999</div>
                  <div className="text-xs text-white/40">One-time payment</div>
                </div>

                <div className="space-y-3 mb-6">
                  <button
                    onClick={() => setMethod('razorpay')}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center gap-3 ${
                      method === 'razorpay'
                        ? 'border-gold/50 bg-gold/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-gold" />
                    <div className="text-left">
                      <div className="text-sm font-medium text-white">Razorpay</div>
                      <div className="text-xs text-white/50">Credit/Debit Card, UPI, Net Banking</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setMethod('upi')}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center gap-3 ${
                      method === 'upi'
                        ? 'border-cyan/50 bg-cyan/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <Smartphone className="w-5 h-5 text-cyan" />
                    <div className="text-left">
                      <div className="text-sm font-medium text-white">UPI Payment</div>
                      <div className="text-xs text-white/50">Google Pay, PhonePe, Paytm</div>
                    </div>
                  </button>

                  <button
                    onClick={() => setMethod('manual')}
                    className={`w-full p-4 rounded-xl border transition-all flex items-center gap-3 ${
                      method === 'manual'
                        ? 'border-white/30 bg-white/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <Mail className="w-5 h-5 text-white/60" />
                    <div className="text-left">
                      <div className="text-sm font-medium text-white">Manual Approval</div>
                      <div className="text-xs text-white/50">Submit request for admin review</div>
                    </div>
                  </button>
                </div>

                {(method === 'upi' || method === 'manual') && (
                  <div className="mb-4">
                    <input
                      type="text"
                      placeholder="Transaction ID (optional)"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-gold/50 focus:outline-none text-sm"
                    />
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  className="w-full py-3 bg-gradient-to-r from-gold/20 to-cyan/20 border border-gold/40 rounded-lg text-white font-medium hover:border-gold/70 transition-all"
                >
                  {method === 'razorpay' ? 'Pay with Razorpay' : 'Submit Request'}
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
