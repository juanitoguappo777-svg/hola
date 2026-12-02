import React from 'react';
import { 
  Heart, Battery, Flashlight, Key, Music, 
  Volume2, VolumeX, Eye, Shield, Compass, ChevronDown, ChevronUp, Crosshair
} from 'lucide-react';

interface HUDProps {
  health: number;
  sanity: number;
  battery: number;
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
  inventory: string[];
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  soundFxEnabled: boolean;
  onToggleSoundFx: () => void;
  message: string;
  isCinemaMode: boolean;
  onToggleCinemaMode: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  health,
  sanity,
  battery,
  flashlightOn,
  onToggleFlashlight,
  inventory,
  isMusicPlaying,
  onToggleMusic,
  soundFxEnabled,
  onToggleSoundFx,
  message,
  isCinemaMode,
  onToggleCinemaMode
}) => {
  const getHealthStatus = () => {
    if (health > 60) return { label: 'FINE', color: 'text-emerald-500', bar: 'bg-emerald-500' };
    if (health > 25) return { label: 'CAUTION', color: 'text-amber-500', bar: 'bg-amber-500' };
    return { label: 'DANGER', color: 'text-red-500 animate-pulse', bar: 'bg-red-600' };
  };

  const status = getHealthStatus();

  return (
    <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 md:p-6 font-mono select-none">
      
      {/* Reticle / Crosshair in Center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
        <div className="w-1.5 h-1.5 bg-red-500 rounded-full shadow-[0_0_8px_red]" />
      </div>

      {/* Top Bar: Resident Evil / Silent Hill Bio-Monitor */}
      <div className="flex items-start justify-between gap-4 pointer-events-auto">
        {/* Left: ECG Monitor & Health Status */}
        <div className="bg-neutral-950/80 border border-neutral-800/80 rounded-lg p-3 shadow-2xl flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Heart className={`w-4 h-4 ${status.color}`} />
            <div>
              <div className="text-[10px] text-neutral-500 tracking-wider">VITAL SIGNS</div>
              <div className={`text-xs font-black tracking-widest ${status.color}`}>{status.label} ({Math.round(health)}%)</div>
            </div>
          </div>

          <div className="h-6 w-px bg-neutral-800" />

          {/* Sanity Meter */}
          <div>
            <div className="text-[10px] text-neutral-500 tracking-wider flex items-center gap-1">
              <Eye className="w-3 h-3 text-red-400" /> CORDURA
            </div>
            <div className="w-20 bg-neutral-900 h-2 rounded-full overflow-hidden mt-1 border border-neutral-800">
              <div 
                className="h-full bg-red-600 transition-all duration-300"
                style={{ width: `${sanity}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Audio Player & Flashlight Indicators */}
        <div className="flex items-center gap-2">
          {/* Lil Uzi Vert Track Widget */}
          <button
            onClick={onToggleMusic}
            className={`p-2.5 rounded-lg border flex items-center gap-2 pointer-events-auto cursor-pointer transition-all ${
              isMusicPlaying ? 'bg-red-950/80 border-red-700 text-red-300 shadow-[0_0_15px_rgba(255,0,0,0.4)]' : 'bg-neutral-950/80 border-neutral-800 text-neutral-500 hover:text-neutral-300'
            }`}
            title="Lil Uzi Vert - Poured (Audio Player)"
          >
            <Music className="w-4 h-4" />
            <span className="text-[11px] font-bold tracking-wider hidden sm:inline">
              {isMusicPlaying ? 'POURED - LIL UZI VERT' : 'MÚSICA EN PAUSA'}
            </span>
          </button>

          {/* Sound FX Toggle */}
          <button
            onClick={onToggleSoundFx}
            className="p-2.5 bg-neutral-950/80 border border-neutral-800 hover:border-neutral-700 text-neutral-400 rounded-lg pointer-events-auto cursor-pointer"
            title="Efectos de Sonido"
          >
            {soundFxEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-neutral-600" />}
          </button>

          {/* Flashlight Button */}
          <button
            onClick={onToggleFlashlight}
            className={`p-2.5 rounded-lg border flex items-center gap-2 pointer-events-auto cursor-pointer transition-all ${
              flashlightOn ? 'bg-amber-950/60 border-amber-600 text-amber-300 shadow-[0_0_15px_rgba(255,180,0,0.3)]' : 'bg-neutral-950/80 border-neutral-800 text-neutral-600'
            }`}
            title="Alternar Linterna [F]"
          >
            <Flashlight className="w-4 h-4" />
            <div className="flex items-center gap-1.5">
              <div className="w-12 bg-neutral-900 h-2 rounded-full overflow-hidden border border-neutral-800">
                <div 
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${battery}%` }}
                />
              </div>
              <span className="text-[10px]">{Math.round(battery)}%</span>
            </div>
          </button>
        </div>
      </div>

      {/* Middle Interactive Message Alert */}
      {message && (
        <div className="self-center bg-black/85 border border-red-900/60 text-red-200 px-6 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase shadow-[0_0_20px_rgba(255,0,0,0.4)] animate-pulse">
          {message}
        </div>
      )}

      {/* Bottom Dock: Inventory & Controls */}
      <div className="pointer-events-auto max-w-2xl mx-auto w-full">
        <div className="bg-neutral-950/90 border border-neutral-800/90 rounded-xl p-3 shadow-2xl backdrop-blur-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Inventory Slots */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-neutral-500 uppercase tracking-widest flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-amber-500" /> Llaves:
            </span>
            {inventory.length === 0 ? (
              <span className="text-[10px] text-neutral-600 italic">Sin llaves recogidas</span>
            ) : (
              <div className="flex items-center gap-1.5 flex-wrap">
                {inventory.map((keyName, idx) => (
                  <span 
                    key={idx} 
                    className="px-2 py-0.5 bg-red-950/60 border border-red-800/80 rounded text-[10px] text-red-300 font-bold tracking-wider"
                  >
                    {keyName}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Help Guide */}
          <div className="text-[10px] text-neutral-400 tracking-wider flex items-center gap-3">
            <span>[WASD] Moverse</span>
            <span>[RATÓN] Mirar</span>
            <span>[F] Linterna</span>
            <span>[E] Abrir Puerta</span>
          </div>

        </div>
      </div>

    </div>
  );
};
