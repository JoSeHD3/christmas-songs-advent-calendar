import Footer from '@/components/Footer';
import Main from '@/components/Main';
import { SONGS_OPENED_CARDS_KEY, SONGS_STORAGE_KEY } from '@/utils/storageKeys';

const SongsPage = () => (
  <div
    className='bg-cover bg-center relative'
    style={{
      backgroundImage:
        "url('https://w.wallhaven.cc/full/d5/wallhaven-d5pxzo.jpg')",
      backgroundAttachment: 'fixed',
    }}
  >
    <Main
      apiEndpoint='/api/getRandomSongs'
      storageKey={SONGS_STORAGE_KEY}
      cardStorageKey={SONGS_OPENED_CARDS_KEY}
    />
    <Footer />
  </div>
);

export default SongsPage;
