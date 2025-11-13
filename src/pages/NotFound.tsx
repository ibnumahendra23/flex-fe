import { useState, useEffect } from 'react';
import { Home, ArrowLeft, Cloud, CloudRain } from 'lucide-react';

function NotFound404() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isRaining, setIsRaining] = useState(false);
  const [raindrops, setRaindrops] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const drops = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
    }));
    setRaindrops(drops);
  }, []);

  const handleBackHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 overflow-hidden relative">
      {isRaining && (
        <div className="absolute inset-0 pointer-events-none">
          {raindrops.map((drop) => (
            <div
              key={drop.id}
              className="absolute top-0 w-0.5 bg-blue-300 opacity-40 animate-rain"
              style={{
                left: `${drop.left}%`,
                height: '20px',
                animationDelay: `${drop.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="absolute top-8 right-8 z-10">
        <button
          onClick={() => setIsRaining(!isRaining)}
          className="p-3 bg-blue-500/20 backdrop-blur-sm rounded-full hover:bg-blue-500/30 transition-all duration-300 border border-blue-400/30 hover:scale-110"
          title={isRaining ? 'Stop de regen' : 'Start de regen'}
        >
          {isRaining ? (
            <CloudRain className="w-6 h-6 text-blue-300" />
          ) : (
            <Cloud className="w-6 h-6 text-blue-300" />
          )}
        </button>
      </div>

      <div className="min-h-screen flex items-center justify-center px-6 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"
            style={{
              transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
              transition: 'transform 0.3s ease-out',
            }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"
            style={{
              transform: `translate(${-mousePosition.x}px, ${-mousePosition.y}px)`,
              transition: 'transform 0.3s ease-out',
              animationDelay: '1s',
            }}
          />
        </div>

        <div className="max-w-4xl w-full relative z-10">
          <div className="text-center space-y-8">
            <div className="relative">
              <div
                className="text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-blue-600 leading-none select-none"
                style={{
                  transform: `translate(${mousePosition.x * 0.5}px, ${mousePosition.y * 0.5}px)`,
                  transition: 'transform 0.2s ease-out',
                }}
              >
                404
              </div>
              <div
                className="absolute inset-0 text-[200px] font-black text-blue-500/20 blur-2xl leading-none select-none"
                style={{
                  transform: `translate(${mousePosition.x * 0.3}px, ${mousePosition.y * 0.3}px)`,
                  transition: 'transform 0.3s ease-out',
                }}
              >
                404
              </div>

              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <RoofSVG mousePosition={mousePosition} />
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                Dak Niet Gevonden
              </h1>
              <p className="text-xl text-blue-200 max-w-2xl mx-auto leading-relaxed">
                Het dak dat je zoekt is verdwenen in de storm. Laten we je
                terugbrengen naar een veilige plek.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
              <button
                onClick={handleBackHome}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-full font-semibold text-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/50 flex items-center gap-3"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Home className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Terug Naar Home</span>
              </button>

              <button
                onClick={() => window.history.back()}
                className="group px-8 py-4 bg-white/10 backdrop-blur-sm text-white rounded-full font-semibold text-lg border-2 border-blue-400/30 hover:bg-white/20 hover:border-blue-400/50 transition-all duration-300 hover:scale-105 flex items-center gap-3"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
                <span>Ga Terug</span>
              </button>
            </div>

            <div className="pt-12 flex justify-center gap-8 text-blue-300/60 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                <span>Dakdekker Expert</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
                <span>24/7 Service</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-950/50 to-transparent pointer-events-none" />
    </div>
  );
}

function RoofSVG({ mousePosition }: { mousePosition: { x: number; y: number } }) {
  return (
    <div
      className="w-64 h-64 opacity-20"
      style={{
        transform: `translate(${mousePosition.x * -0.2}px, ${mousePosition.y * -0.2}px) rotateY(${mousePosition.x * 0.5}deg)`,
        transition: 'transform 0.3s ease-out',
      }}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <path
          d="M100 30 L170 100 L160 100 L160 160 L40 160 L40 100 L30 100 Z"
          fill="url(#roofGradient)"
          stroke="currentColor"
          strokeWidth="2"
          className="text-blue-400"
        />
        <path
          d="M100 30 L170 100 L30 100 Z"
          fill="url(#roofTopGradient)"
          stroke="currentColor"
          strokeWidth="2"
          className="text-blue-300"
        />
        <rect x="80" y="120" width="40" height="40" fill="currentColor" className="text-blue-500/50" />
        <line x1="60" y1="80" x2="100" y2="40" stroke="currentColor" strokeWidth="1" className="text-blue-400/30" />
        <line x1="100" y1="40" x2="140" y2="80" stroke="currentColor" strokeWidth="1" className="text-blue-400/30" />
        <defs>
          <linearGradient id="roofGradient" x1="100" y1="100" x2="100" y2="160">
            <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="roofTopGradient" x1="100" y1="30" x2="100" y2="100">
            <stop offset="0%" stopColor="rgb(96, 165, 250)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.6" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default NotFound404;
