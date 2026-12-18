import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface OrbitOtpProps {
  otp: string[];
  onChange: (index: number, value: string) => void;
  onKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  isLoading: boolean;
  isSuccess: boolean;
  errorMsg: string | null;
  otpInputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
}

export const OrbitOtp: React.FC<OrbitOtpProps> = ({
  otp,
  onChange,
  onKeyDown,
  onPaste,
  isLoading,
  isSuccess,
  errorMsg,
  otpInputRefs
}) => {
  return (
    <div className="flex justify-center my-[18px] sm:my-[28px] w-full max-w-full py-[8px] px-[4px] overflow-visible">
      <AnimatePresence mode="popLayout">
        {isLoading ? (
          <motion.div
            key="orbiting-loader"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className="relative w-[120px] h-[120px] flex items-center justify-center my-[8px]"
          >
            {/* Orbital Track and Hub */}
            <svg width="120" height="120" viewBox="0 0 120 120" className="overflow-visible pointer-events-none absolute inset-0">
              <circle 
                cx="60" cy="60" r="32" 
                className="stroke-carbon/25 dark:stroke-white/25"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                fill="none" 
              />
            </svg>
            <div className="w-[8px] h-[8px] bg-carbon dark:bg-white rounded-full z-10" />

            {/* Rotating 4 orbital circular dots */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}
            >
              <div className="absolute top-[21px] left-[53px] w-[14px] h-[14px] bg-carbon dark:bg-white rounded-full shadow-xs" />
              <div className="absolute top-[53px] left-[85px] w-[14px] h-[14px] bg-carbon dark:bg-white rounded-full shadow-xs" />
              <div className="absolute top-[85px] left-[53px] w-[14px] h-[14px] bg-carbon dark:bg-white rounded-full shadow-xs" />
              <div className="absolute top-[53px] left-[21px] w-[14px] h-[14px] bg-carbon dark:bg-white rounded-full shadow-xs" />
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            key="input-boxes-wrapper"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="relative flex items-center justify-center max-w-full min-h-[80px]"
          >
            {/* Horizontal shake motion layer with persistent key for continuous layout animation */}
            <motion.div
              key={errorMsg ? `error-${errorMsg}` : 'otp-boxes-layer'}
              animate={errorMsg ? { x: [0, -14, 14, -10, 10, -5, 5, 0] } : { x: 0 }}
              transition={{ 
                x: { duration: 0.55, ease: "easeInOut" },
                layout: { duration: 0.45, ease: [0.4, 0, 0.2, 1] }
              }}
              layout
              className={`
                inline-flex items-center justify-center max-w-full transition-all duration-400 ease-out
                ${isSuccess 
                  ? 'gap-0 rounded-xl shadow-[0_0_24px_rgba(34,197,94,0.25)] ring-2 ring-green-500/30' 
                  : errorMsg 
                    ? 'gap-[10px] sm:gap-[16px] shadow-[0_0_18px_rgba(239,68,68,0.2)] rounded-lg' 
                    : 'gap-[10px] sm:gap-[16px]'
                }
              `}
            >
              {otp.map((digit, index) => {
                const isFilled = digit.length > 0;

                // Clear, high-contrast border and background to prevent blending with page surface
                let borderColor = 'border-stone-300 dark:border-stone-700';
                let bgColor = 'bg-white dark:bg-stone-900 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)]';
                let ringColor = 'focus-within:ring-2 focus-within:ring-carbon/20 focus-within:border-carbon dark:focus-within:border-white';
                let roundedClass = 'rounded-xl';

                if (isSuccess) {
                  borderColor = 'border-green-500';
                  bgColor = 'bg-green-50/70 dark:bg-green-950/40 shadow-[0_2px_12px_rgba(34,197,94,0.15)]';
                  ringColor = '';
                  // Rearrange into a continuous single input field
                  if (index === 0) {
                    roundedClass = 'rounded-l-xl rounded-r-none border-r-0';
                  } else if (index === 3) {
                    roundedClass = 'rounded-r-xl rounded-l-none';
                  } else {
                    roundedClass = 'rounded-none border-r-0';
                  }
                } else if (errorMsg) {
                  borderColor = 'border-red-500';
                  bgColor = 'bg-red-50/50 dark:bg-red-950/30 shadow-[0_2px_12px_rgba(239,68,68,0.15)]';
                  ringColor = 'focus-within:ring-red-500/20';
                } else if (isFilled) {
                  borderColor = 'border-carbon dark:border-white shadow-[0_2px_8px_rgba(0,0,0,0.08)]';
                }

                return (
                  <motion.div
                    layout
                    transition={{
                      layout: { duration: 0.45, ease: [0.4, 0, 0.2, 1] },
                      duration: 0.3
                    }}
                    key={index}
                    className={`
                      relative 
                      ${isSuccess 
                        ? 'w-[44px] h-[52px] sm:w-[58px] sm:h-[64px]' 
                        : 'w-[44px] h-[54px] sm:w-[58px] sm:h-[64px]'
                      }
                      border ${borderColor} ${bgColor} ${roundedClass}
                      transition-colors duration-200 z-10
                      ${ringColor}
                      overflow-hidden
                    `}
                  >
                    {/* Always display clean, readable numbers - dots conversion removed */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <AnimatePresence mode="popLayout">
                        {digit && (
                          <motion.span
                            key={`digit-${digit}-${index}`}
                            initial={{ y: 8, opacity: 0, scale: 0.8 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: -8, opacity: 0, scale: 0.8 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className={`
                              text-[20px] sm:text-[24px] font-bold font-sans select-none
                              ${isSuccess 
                                ? 'text-green-600 dark:text-green-400 font-mono tracking-wide' 
                                : errorMsg 
                                  ? 'text-red-500' 
                                  : 'text-carbon dark:text-white'
                              }
                            `}
                          >
                            {digit}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* The Actual Input */}
                    <input
                      ref={(el) => { otpInputRefs.current[index] = el; }}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={4}
                      value={digit}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => onChange(index, e.target.value)}
                      onKeyDown={(e) => onKeyDown(index, e)}
                      onPaste={index === 0 ? onPaste : undefined}
                      disabled={isLoading || isSuccess || otp.every(d => d !== '')}
                      className={`
                        absolute inset-0 w-full h-full text-center text-transparent bg-transparent outline-none
                        ${otp.every(d => d !== '') || isLoading || isSuccess ? 'caret-transparent cursor-default pointer-events-none' : 'caret-carbon dark:caret-white cursor-text'}
                      `}
                      style={{
                        caretColor: (otp.every(d => d !== '') || isLoading || isSuccess) ? 'transparent' : errorMsg ? '#ef4444' : undefined
                      }}
                    />
                  </motion.div>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
