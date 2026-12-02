/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Skull, Flame, RotateCcw, Play, Volume2, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Horror3DScene } from './components/Horror3DScene';
import { JumpscareOverlay } from './components/JumpscareOverlay';
import { HUD } from './components/HUD';
import { MonsterEntity } from './game/mazeData';
import { sound } from './game/audio';

export default function App() {
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'gameover' | 'victory'>('intro');
  const [health, setHealth] = useState(100);
  const [sanity, setSanity] = useState(100);
  const [battery, setBattery] = useState(100);
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [inventory, setInventory] = useState<string[]>([]);
  const [activeJumpscareMonster, setActiveJumpscareMonster] = useState<MonsterEntity | null>(null);
  const [hudMessage, setHudMessage] = useState('Encuentra las 3 llaves y escapa de las 3 entidades.');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [soundFxEnabled, setSoundFxEnabled] = useState(true);
  const [isCinemaMode, setIsCinemaMode] = useState(false);

  // Battery drain loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      if (flashlightOn) {
        setBattery(b => {
          const next = b - 0.5;
          if (next <= 0) {
            setFlashlightOn(false);
            sound.playFlashlightClick();
            setHudMessage('¡Se agotó la batería de la linterna! Encuentra repuestos.');
            return 0;
          }
          return next;
        });
      }

      // Natural sanity drain in dark
      setSanity(s => {
        let drain = flashlightOn ? 0.2 : 0.8;
        const next = s - drain;
        if (next <= 0) {
          setGameState('gameover');
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, flashlightOn]);

  // Flashlight toggle shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'f' && gameState === 'playing') {
        if (battery > 0) {
          setFlashlightOn(f => !f);
          sound.playFlashlightClick();
        } else {
          setHudMessage('Sin batería. Encuentra baterías en el suelo.');
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [battery, gameState]);

  const handleStartGame = () => {
    sound.playFlashlightClick();
    setGameState('playing');
    sound.playMusic();
    setIsMusicPlaying(true);
    setHudMessage('Usa WASD para caminar y el Ratón para mirar alrededor.');
  };

  const handleTriggerJumpscare = (monster: MonsterEntity) => {
    setActiveJumpscareMonster(monster);
  };

  const handleJumpscareFinished = () => {
    setActiveJumpscareMonster(null);
    if (health <= 35) {
      setGameState('gameover');
    }
  };

  const handleInventoryAdd = (id: string, name: string) => {
    setInventory(prev => [...prev, name]);
  };

  const handleRestart = () => {
    sound.playFlashlightClick();
    setHealth(100);
    setSanity(100);
    setBattery(100);
    setFlashlightOn(true);
    setInventory([]);
    setActiveJumpscareMonster(null);
    setGameState('playing');
    setHudMessage('Has despertado de nuevo en el punto de inicio.');
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden select-none font-mono">
      {/* 3D Scene Viewport */}
      {gameState === 'playing' && (
        <Horror3DScene
          flashlightOn={flashlightOn}
          onBatteryChange={setBattery}
          onHealthChange={setHealth}
          onSanityChange={setSanity}
          onInventoryAdd={handleInventoryAdd}
          inventory={inventory}
          onTriggerJumpscare={handleTriggerJumpscare}
          onVictory={() => setGameState('victory')}
          onInteractMessage={setHudMessage}
          isPaused={activeJumpscareMonster !== null}
        />
      )}

      {/* In-Game HUD */}
      {gameState === 'playing' && (
        <HUD
          health={health}
          sanity={sanity}
          battery={battery}
          flashlightOn={flashlightOn}
          onToggleFlashlight={() => {
            if (battery > 0) {
              setFlashlightOn(!flashlightOn);
              sound.playFlashlightClick();
            }
          }}
          inventory={inventory}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={() => {
            const playing = sound.toggleMusic();
            setIsMusicPlaying(playing);
          }}
          soundFxEnabled={soundFxEnabled}
          onToggleSoundFx={() => {
            sound.soundFxEnabled = !sound.soundFxEnabled;
            setSoundFxEnabled(sound.soundFxEnabled);
          }}
          message={hudMessage}
          isCinemaMode={isCinemaMode}
          onToggleCinemaMode={() => setIsCinemaMode(!isCinemaMode)}
        />
      )}

      {/* Jumpscare Overlay */}
      {activeJumpscareMonster && (
        <JumpscareOverlay
          monster={activeJumpscareMonster}
          onFinished={handleJumpscareFinished}
        />
      )}

      {/* --- INTRO SCREEN WITH STORY AND MONSTERS INTRO --- */}
      {gameState === 'intro' && (
        <div className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl border border-red-900/80 bg-neutral-950 p-8 rounded-2xl shadow-[0_0_80px_rgba(255,0,0,0.4)] relative"
          >
            <div className="flex justify-center mb-4 text-red-600">
              <Skull className="w-16 h-16 animate-pulse" />
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-red-500 tracking-[0.25em] mb-2 uppercase drop-shadow-[0_0_20px_red]">
              NEXUS: EL ABISMO 3D
            </h1>
            <p className="text-xs text-red-400 tracking-widest uppercase mb-4">
              Terror Psicológico en Primera Persona • Jumpscares Extremos +18
            </p>

            {/* Story Synopsis */}
            <div className="text-left bg-neutral-900/80 border border-neutral-800 p-4 rounded-lg mb-6 text-xs text-neutral-300 leading-relaxed font-mono">
              <p className="text-red-400 font-bold mb-1">PROTAGONISTA: MARCOS NAVARRO (TÉCNICO PARANORMAL)</p>
              <p className="mb-2">
                Has sido atrapado en los túneles subterráneos de Nexus. Para salir con vida deberás encontrar las 3 Llaves Sagradas (Bronce, Plata y la Llave Maestra de Escape).
              </p>
              <p className="text-neutral-400">
                Tres entidades pesadillescas patrullan los pasillos: <span className="text-blue-400 font-bold">Bonnie Animatrónico</span>, el espectral <span className="text-emerald-400 font-bold">Aullador de la Gorra</span>, y la mole devoradora <span className="text-red-400 font-bold">El Titán Ibai</span>. Si te alcanzan, desatarán un jumpscare letal.
              </p>
            </div>

            {/* The 3 Monsters Previews */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="border border-red-950 bg-neutral-900/60 p-2 rounded flex flex-col items-center">
                <img src="/assets/aistudio/Captura_de_pantalla_2026-11-25_204814_b4f3973d.png" alt="Bonnie" className="w-14 h-18 object-cover rounded mb-1 filter contrast-125" />
                <span className="text-[10px] text-blue-400 font-bold uppercase">Bonnie</span>
              </div>
              <div className="border border-red-950 bg-neutral-900/60 p-2 rounded flex flex-col items-center">
                <img src="/assets/aistudio/Captura_de_pantalla_2026-11-27_195936_4b09077f.png" alt="Screamer" className="w-14 h-18 object-cover rounded mb-1 filter contrast-125" />
                <span className="text-[10px] text-emerald-400 font-bold uppercase">El Aullador</span>
              </div>
              <div className="border border-red-950 bg-neutral-900/60 p-2 rounded flex flex-col items-center">
                <img src="/assets/aistudio/Captura_de_pantalla_2026-10-01_175240_28221b3b.png" alt="Ibai" className="w-14 h-18 object-cover rounded mb-1 filter contrast-125" />
                <span className="text-[10px] text-red-400 font-bold uppercase">Titán Ibai</span>
              </div>
            </div>

            <button
              onClick={handleStartGame}
              className="w-full py-4 bg-red-700 hover:bg-red-600 text-black font-black uppercase tracking-[0.2em] rounded-xl shadow-[0_0_30px_rgba(255,0,0,0.7)] transition-all transform hover:scale-102 cursor-pointer flex items-center justify-center gap-3 text-sm"
            >
              <Play className="w-5 h-5 fill-black" /> ENTRAR AL LABERINTO EN 3D
            </button>
          </motion.div>
        </div>
      )}

      {/* --- GAME OVER SCREEN --- */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md border border-red-900 bg-red-950/40 p-8 rounded-2xl shadow-[0_0_80px_rgba(255,0,0,0.6)]"
          >
            <Skull className="w-20 h-20 text-red-600 mx-auto mb-4 animate-pulse" />
            <h1 className="text-4xl font-black text-red-500 mb-2 tracking-widest">HAS MUERTO</h1>
            <p className="text-neutral-400 text-xs mb-6 font-mono">
              Las entidades devoraron tu cuerpo y mente. Tu alma permanecerá atrapada por siempre en los pasillos de Nexus.
            </p>
            <button
              onClick={handleRestart}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-black font-bold uppercase tracking-widest rounded-lg cursor-pointer transition-all"
            >
              <RotateCcw className="inline-block w-4 h-4 mr-2" /> Reintentar Escape
            </button>
          </motion.div>
        </div>
      )}

      {/* --- VICTORY ESCAPE SCREEN --- */}
      {gameState === 'victory' && (
        <div className="absolute inset-0 z-50 bg-neutral-950 flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md border border-emerald-800 bg-emerald-950/30 p-8 rounded-2xl shadow-[0_0_80px_rgba(16,185,129,0.4)]"
          >
            <Flame className="w-20 h-20 text-emerald-500 mx-auto mb-4 animate-bounce" />
            <h1 className="text-4xl font-black text-emerald-400 mb-2 tracking-widest">¡HAS ESCAPADO!</h1>
            <p className="text-neutral-300 text-xs mb-6 font-mono">
              Lograste recolectar las tres llaves maestras y cruzar la compuerta blindada antes de que las aberraciones pudieran atraparte.
            </p>
            <button
              onClick={handleRestart}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-black font-bold uppercase tracking-widest rounded-lg cursor-pointer"
            >
              Jugar de Nuevo
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
