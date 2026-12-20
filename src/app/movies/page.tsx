import Footer from '@/components/Footer';
import Main from '@/components/Main';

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
        storageKey='movies'
        cardStorageKey='openedMovieCards'
      />
      <Footer />
    </div>
  );
};

export default Page;
