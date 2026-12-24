import Footer from '@/components/Footer';
import Main from '@/components/Main';
import { MOVIES_OPENED_CARDS_KEY, MOVIES_STORAGE_KEY } from '@/utils/storageKeys';

const Page = () => {
  return (
    <div
      className='bg-cover bg-center relative'
      style={{
        backgroundImage: "url('/background.jpg')",
        backgroundAttachment: 'fixed',
      }}
    >
      <Main
        apiEndpoint='/api/getRandomMovies'
        storageKey={MOVIES_STORAGE_KEY}
        cardStorageKey={MOVIES_OPENED_CARDS_KEY}
      />
      <Footer />
    </div>
  );
};

export default Page;
