import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import PageTransition from '../components/PageTransition';
import { OrbitOtp } from '../components/OrbitOtp';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchApi, setAuthTokens } from '../api';

export default function OtpVerification() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const { addToast } = useToast();
  
  const email = location.state?.email || 'user@gmail.com';
  
  const [otp, setOtp] = useState<string[]>(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isMergeSuccess, setIsMergeSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendTimer, setResendTimer] = useState(15);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (resendTimer > 0 && !isSuccess) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer, isSuccess]);

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setIsLoading(true);
    setErrorMsg(null);
    
    try {
      await fetchApi('/api/auth/resend-otp/', {
        method: 'POST',
        body: JSON.stringify({ email, purpose: 'register' })
      });
      setResendTimer(15);
      addToast('OTP resent successfully', 'success');
    } catch (error: any) {
      const msg = error.message || 'Error resending OTP';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (otpInputRefs.current[0]) {
      otpInputRefs.current[0].focus();
    }
  }, []);

  const verifyOtp = async (code: string) => {
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await fetchApi('/api/auth/verify-otp/', {
        method: 'POST',
        body: JSON.stringify({ email, otp: code })
      });
      
      // 1. Orbit animation rotates smoothly first (1000ms)
      await new Promise(r => setTimeout(r, 1000));
      setIsLoading(false);
      
      // 2. Seamlessly merge into the unified green input field immediately
      setIsMergeSuccess(true);
      if (data && data.tokens) {
        setAuthTokens(data.tokens.access, data.tokens.refresh);
      }
      addToast("Verification successful", "success");

      // 4. Intentionally keep merged green OTP box clearly visible and held for 2000ms
      await new Promise(r => setTimeout(r, 2000));

      // 5. Fluid transition to the "Verification Successful" screen
      setIsSuccess(true);

      setTimeout(() => {
        login(data.user.email, data.user.name || data.user.first_name || data.user.email, data.user.mobile);
        navigate('/');
      }, 2500);
    } catch (error: any) {
      // 1. Orbit rotates first (1200ms)
      await new Promise(r => setTimeout(r, 1200));
      setIsLoading(false);
      const msg = error.message || 'Please enter the correct OTP';
      setErrorMsg(msg);
      addToast(msg, 'error');
      
      // 2. Keep digits visible in red during shake, then clear and focus first input
      setTimeout(() => {
        setOtp(['', '', '', '']);
        otpInputRefs.current[0]?.focus();
      }, 600);
    }
  };

  const handleChange = (index: number, rawValue: string) => {
    if (isLoading || isSuccess) return;
    const digits = rawValue.replace(/\D/g, '');
    if (errorMsg) setErrorMsg(null);

    if (!digits) {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      return;
    }

    if (digits.length === 1) {
      const newOtp = [...otp];
      newOtp[index] = digits;
      setOtp(newOtp);

      if (index < 3) {
        setTimeout(() => {
          const next = otpInputRefs.current[index + 1];
          if (next) {
            next.focus();
            next.select();
          }
        }, 0);
      }

      if (index === 3 && newOtp.every(digit => digit !== '')) {
        setTimeout(() => {
          verifyOtp(newOtp.join(''));
        }, 400);
      }
    } else {
      const newOtp = [...otp];
      let targetIndex = index;
      for (let i = 0; i < digits.length && (index + i) < 4; i++) {
        newOtp[index + i] = digits[i];
        targetIndex = index + i;
      }
      setOtp(newOtp);

      if (targetIndex < 3) {
        setTimeout(() => {
          const next = otpInputRefs.current[targetIndex + 1];
          if (next) {
            next.focus();
            next.select();
          }
        }, 0);
      } else {
        setTimeout(() => {
          otpInputRefs.current[3]?.focus();
        }, 0);
      }

      if (newOtp.every(digit => digit !== '')) {
        setTimeout(() => {
          verifyOtp(newOtp.join(''));
        }, 400);
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        setTimeout(() => {
          const prev = otpInputRefs.current[index - 1];
          if (prev) {
            prev.focus();
            prev.select();
          }
        }, 0);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 3) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').slice(0, 4).replace(/\D/g, '');
    if (pasted) {
      const newOtp = [...otp];
      pasted.split('').forEach((char, i) => {
        newOtp[i] = char;
      });
      setOtp(newOtp);
      
      if (pasted.length === 4) {
        verifyOtp(pasted);
      } else {
        otpInputRefs.current[pasted.length]?.focus();
      }
    }
  };

  return (
    <PageTransition>
      <main className="w-full flex-grow flex items-center justify-center py-[72px] bg-stone/30 min-h-[calc(100vh-72px)]">
        <div className="w-full max-w-[540px] px-[16px]">
          <div className="bg-paper p-[32px] sm:p-[40px] md:p-[64px] rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-smoke min-h-[440px] flex flex-col justify-center relative overflow-visible">
            
            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="verify-form"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center text-center"
                >
                  <h1 className="font-serif text-[32px] mb-[12px] tracking-tight">Verify Email</h1>
                  <p className="text-[13px] text-graphite mb-[16px]">
                    We've sent a 4-digit code to <br/>
                    <strong className="text-carbon font-semibold">{email}</strong>
                  </p>

                  <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-[12px] text-graphite font-medium px-3 py-1 bg-stone/50 dark:bg-stone/20 border border-smoke/70 rounded-full mb-3">
                    <Clock className="w-3.5 h-3.5 text-graphite" />
                    <span>OTP expires in 2 min</span>
                  </div>

                  <OrbitOtp 
                    otp={otp}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    onPaste={handlePaste}
                    isLoading={isLoading}
                    isSuccess={isMergeSuccess}
                    errorMsg={errorMsg}
                    otpInputRefs={otpInputRefs}
                  />

                  {errorMsg && (
                    <motion.div 
                      initial={{ opacity: 0, y: -6, scale: 0.95 }} 
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="flex items-center justify-center gap-[6px] text-[12px] sm:text-[13px] text-red-500 mt-[16px] font-medium text-center"
                    >
                      <AlertCircle className="w-[15px] h-[15px] shrink-0" />
                      <span>{errorMsg}</span>
                    </motion.div>
                  )}
                  
                  <div className="mt-[24px] text-[13px] text-graphite">
                    Didn't receive the code?{' '}
                    {resendTimer > 0 ? (
                      <span className="text-carbon font-semibold">Resend in {resendTimer}s</span>
                    ) : (
                      <button 
                        type="button" 
                        onClick={handleResendOtp}
                        disabled={isLoading}
                        className="text-carbon font-semibold hover:underline decoration-1 underline-offset-4"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>

                </motion.div>
              ) : (
                <motion.div
                  key="verify-success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center justify-center text-center absolute inset-0"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
                    className="w-[64px] h-[64px] bg-green-50 rounded-full flex items-center justify-center mb-[24px]"
                  >
                    <CheckCircle2 className="w-[32px] h-[32px] text-green-500" />
                  </motion.div>
                  <h2 className="text-[24px] font-bold mb-[8px]">Verification Successful</h2>
                  <p className="text-[14px] text-graphite">Redirecting you to the home screen.</p>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </main>
    </PageTransition>
  );
}
