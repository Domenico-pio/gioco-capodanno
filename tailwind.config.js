/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './play.html', './js/**/*.js'],
  theme: {
    extend: {
      gridTemplateColumns: {
        13: 'repeat(13, minmax(0, 1fr))'
      },
      colors: {
        midnight: '#070b1a',
        card: '#111834',
        gold: '#f5c869',
        'gold-deep': '#d4a63f'
      }
    }
  },
  safelist: [
    'hidden',
    'flex',
    'grid',
    'grid-cols-7',
    'sm:grid-cols-9',
    'lg:grid-cols-2',
    'lg:grid-cols-3',
    'lg:grid-cols-4',
    'lg:grid-cols-5',
    'lg:grid-cols-6',
    'lg:grid-cols-12',
    'lg:grid-cols-13',
    'lg:col-span-5',
    'lg:col-span-7',
    'bg-emerald-700',
    'bg-emerald-800',
    'bg-emerald-950/60',
    'bg-emerald-950/80',
    'bg-blue-950/60',
    'bg-amber-950/60',
    'bg-teal-950/60',
    'bg-rose-900',
    'bg-rose-800',
    'bg-rose-950',
    'bg-rose-950/60',
    'bg-violet-950/60',
    'bg-pink-950/60',
    'border-emerald-300',
    'border-emerald-400',
    'border-blue-400',
    'border-amber-400',
    'border-teal-400',
    'border-rose-300',
    'border-rose-400',
    'border-rose-800',
    'border-violet-400',
    'border-pink-400',
    'text-emerald-300',
    'text-blue-300',
    'text-amber-300',
    'text-teal-300',
    'text-rose-300',
    'text-violet-300',
    'text-pink-300',
    'opacity-40',
    'opacity-25',
    'opacity-75',
    'scale-105',
    'scale-110'
  ],
  plugins: []
};
