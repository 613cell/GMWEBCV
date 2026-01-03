'use client';

import Link from 'next/link';
import { Folder } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Home() {
  const [particles, setParticles] = useState<Array<{ left: string; top: string; delay: string; duration: string }>>([]);

  useEffect(() => {
    // Generate particles only on client side to avoid hydration mismatch
    setParticles(
      Array.from({ length: 20 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 5}s`,
        duration: `${10 + Math.random() * 10}s`,
      }))
    );
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-50 p-4 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {/* Floating Particles */}
        <div className="absolute inset-0">
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-purple-300/20 rounded-full animate-float"
              style={{
                left: particle.left,
                top: particle.top,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
              }}
            />
          ))}
        </div>
        
        {/* Animated Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            animation: 'gridMove 20s linear infinite',
          }}
        />
      </div>
      
      {/* Content */}
      <div className="max-w-4xl w-full relative z-10">
        <div className="text-center mb-12">
          <h1 className="text-6xl font-extralight text-gradient mb-4 tracking-tight">
            Media Library
          </h1>
          <p className="text-gray-500 text-lg">
            Choisissez votre mode de navigation
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Backoffice / Library Option */}
          <Link
            href="/dashboard"
            className="group relative bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-gray-200/60 hover:border-purple-400/80 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-2xl transform hover:-translate-y-1 hover:scale-[1.02]"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Folder className="w-16 h-16 text-purple-600" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 mb-3">Bibliothèque de Médias</h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Gérez et organisez vos médias. Ajoutez, modifiez et organisez vos images et vidéos.
              </p>
              <div className="mt-6 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Accéder au backoffice
              </div>
            </div>
          </Link>

          {/* Frontend / Media Viewer Option */}
          <Link
            href="/frontend"
            className="group relative bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-gray-200/60 hover:border-pink-400/80 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-2xl transform hover:-translate-y-1 hover:scale-[1.02]"
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-6 bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                <Folder className="w-16 h-16 text-pink-600" />
              </div>
              <h2 className="text-2xl font-light text-gray-900 mb-3">Visionneuse Médias</h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                Explorez vos médias avec une interface inspirée de la PS Vita. Navigation fluide et design moderne.
              </p>
              <div className="mt-6 px-6 py-2.5 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Lancer la visionneuse
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-12 text-center">
          <p className="text-gray-400 text-xs">
            Media Library v1.0 - Navigation intuitive par gestes développée par 613
          </p>
        </div>
      </div>
    </div>
  );
}

