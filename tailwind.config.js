/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/**/*.js'],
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
    'bg-emerald-950/80',
    'border-emerald-300',
    'border-emerald-400',
    'bg-rose-900',
    'bg-rose-800',
    'bg-rose-950',
    'border-rose-300',
    'border-rose-400',
    'border-rose-800',
    'opacity-40',
    'opacity-25',
    'opacity-75',
    'scale-105',
    'scale-110'
  ],
  plugins: []
};
