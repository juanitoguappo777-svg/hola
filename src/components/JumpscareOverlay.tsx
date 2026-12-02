import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Skull, AlertOctagon } from 'lucide-react';
import { MonsterEntity } from '../game/mazeData';

interface JumpscareOverlayProps {
  monster: MonsterEntity;
  onFinished: () => void;
}

export const JumpscareOverlay: React.FC<JumpscareOverlayProps> = ({ monster, onFinished }) => {
  const [glitchPhase, setGlitchPhase] = useState(0);

  useEffect(() => {
    // Vibrate device if supported
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 200, 50, 400]);
    }

    const interval = setInterval(() => {
      setGlitchPhase(p => p + 1);
    }, 70);

    const timer = setTimeout(() => {
      onFinished();
    }, 2600);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onFinished]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none select-none flex items-center justify-center bg-black">
      {/* Glitching strobe background */}
      <div 
        className={`absolute inset-0 transition-none ${
          glitchPhase % 2 === 0 ? 'bg-red-950/90' : glitchPhase % 3 === 0 ? 'bg-black' : 'bg-red-600/80 invert'
        }`} 
      />

      {/* Blood vignette splatters */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(160,0,0,0.95)_75%,rgba(0,0,0,1)_100%)] mix-blend-multiply" />

      {/* Scanline CRT noise */}
      <div className="absolute inset-0 opacity-40 bg-[linear-gradient(rgba(255,255,255,0)_50%,rgba(0,0,0,0.8)_50%)] bg-[length:100%_4px]" />

      {/* Violent Monster Face Animation */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0, rotate: -5 }}
        animate={{
          scale: [0.6, 1.4, 0.9, 1.8, 1.3, 2.1],
          opacity: [0.8, 1, 0.9, 1, 0.8, 1],
          x: [0, -25, 30, -40, 20, 0],
          y: [0, 30, -20, 40, -10, 0],
          rotate: [0, 6, -8, 12, -4, 0]
        }}
        transition={{ duration: 0.6, repeat: 4, ease: "easeInOut" }}
        className="relative z-20 flex flex-col items-center justify-center max-w-lg w-full px-4"
      >
        {/* Glow halo */}
        <div className="absolute -inset-8 bg-red-600/60 rounded-full blur-2xl animate-pulse" />

        {/* Monster Image with horror styling */}
        <div className="relative border-4 border-red-600/80 rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(255,0,0,0.9)] bg-black">
          <img 
            src={monster.image} 
            alt={monster.name}
            className="w-80 h-96 object-cover filter contrast-175 brightness-125 saturate-150 drop-shadow-[0_0_40px_red]"
          />

          {/* Demonic eye glows & mouth drip overlay */}
          <div className="absolute inset-0 bg-red-900/30 mix-blend-color-burn pointer-events-none" />
          <div className="absolute top-1/4 left-1/3 w-8 h-8 rounded-full bg-red-500 blur-sm animate-ping" />
          <div className="absolute top-1/4 right-1/3 w-8 h-8 rounded-full bg-red-500 blur-sm animate-ping" />
        </div>

        {/* Terrifying Monster Title */}
        <motion.div 
          animate={{ scale: [1, 1.15, 0.95, 1.1] }}
          transition={{ duration: 0.2, repeat: Infinity }}
          className="mt-6 text-center"
        >
          <div className="flex items-center justify-center gap-2 text-red-500 font-black tracking-widest text-xs uppercase mb-1 drop-shadow-[0_0_10px_red]">
            <AlertOctagon className="w-5 h-5 text-red-500" /> ¡AMENAZA MORTAL!
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-[0.2em] uppercase drop-shadow-[0_0_30px_#ff0000]">
            {monster.name}
          </h1>
          <p className="text-red-300 font-mono text-sm tracking-wider uppercase mt-1 drop-shadow-[0_0_10px_red]">
            {monster.alias}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};
