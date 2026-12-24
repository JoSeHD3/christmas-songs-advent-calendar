import Link from 'next/link';
import Footer from '@/components/Footer';
import { navigationItems } from '@/utils/navigationItems';

const Home = () => (
  <>
    <section
      className='flex min-h-screen items-center justify-center bg-cover bg-center px-6 py-16 text-white sm:px-8'
      style={{ backgroundImage: "url('/background.jpg')" }}
    >
      <div className='w-full max-w-5xl'>
        <div className='mb-10 text-center'>
          <h1 className='text-4xl font-bold sm:text-5xl'>Celebrate the season</h1>
          <p className='mx-auto mt-4 max-w-2xl text-lg'>
            Discover Christmas songs, movies, and recipes for the holidays.
          </p>
        </div>
        <nav
          className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
          aria-label='Explore'
        >
          {navigationItems
            .filter(({ href }) => href !== '/')
            .map(({ href, icon: Icon, text, description }) => (
              <Link
                key={href}
                href={href}
                className='rounded-xl border border-white/20 bg-black/40 p-6 transition-colors hover:bg-black/60'
              >
                <Icon size={28} aria-hidden='true' />
                <h2 className='mt-4 text-xl font-semibold'>{text}</h2>
                <p className='mt-2 text-white/80'>{description}</p>
              </Link>
            ))}
        </nav>
      </div>
    </section>
    <Footer />
  </>
);

export default Home;
