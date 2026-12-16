import GalleryBrowser from '../components/GalleryBrowser';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'gallery',
  kicker: 'Gallery',
  title: 'Moments together',
  description: 'Kirtan, seva, workshops, residency life and yatras: a look at the club through the year.',
};

const GalleryPage = () => (
  <PublicPage banner={banner}>
    <GalleryBrowser />
  </PublicPage>
);

export default GalleryPage;
