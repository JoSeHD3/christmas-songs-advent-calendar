import { SiGithub } from '@icons-pack/react-simple-icons';

const Footer = () => {
  return (
    <footer className='chrome-gradient flex justify-center align-middle p-4'>
      <p className='flex text-white'>
        Designed and developed by:{' '}
        <a href='https://github.com/JoSeHD3' aria-label='GitHub profile'>
          <SiGithub />
        </a>
      </p>
    </footer>
  );
};

export default Footer;
