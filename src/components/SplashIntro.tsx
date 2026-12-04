import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { APP_ICON_URL } from '../data/defaultConfig';

interface SplashIntroProps {
  appName?: string;
  onFinish: () => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = ({
  appName = 'Pixvid Prompt',
  onFinish,
}) => {
  useEffect(() => {
    const timer = setTimeout(onFinish, 1850);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0B0F] px-6 select-none overflow-hidden"
    >
      {/* Subtle radial ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-80 h-80 rounded-full blur-3xl animate-glow-ring"
        style={{
          background:
            'radial-gradient(circle, rgba(255,87,51,0.22) 0%, rgba(232,197,137,0.14) 45%, transparent 75%)',
        }}
      />

      <motion.div
        initial={{ scale: 0.65, opacity: 0, rotate: -24 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <div className="relative w-28 h-28 rounded-[28px] overflow-hidden shadow-2xl shadow-[#FF5733]/20 border border-[#E8C589]/35 bg-[#12141C]">
          <motion.img
            src={APP_ICON_URL}
            alt={appName}
            referrerPolicy="no-referrer"
            initial={{ scale: 1.15, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full object-cover"
          />
          <motion.div
            initial={{ x: '-120%' }}
            animate={{ x: '160%' }}
            transition={{ duration: 1.1, delay: 0.45, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent -skew-x-12"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mt-7 text-center"
      >
        <h1 className="font-montserrat text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F2ED]">
          {appName}
        </h1>
        <p className="mt-1.5 text-xs tracking-[0.22em] uppercase text-[#E8C589]/85 font-medium">
          Visual &amp; Video Prompt Studio
        </p>
      </motion.div>

      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="mt-8 h-0.5 w-36 origin-left rounded-full bg-gradient-to-r from-[#FF5733] via-[#E8C589] to-[#FF5733]"
      />
    </motion.div>
  );
};
