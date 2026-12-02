import GallerySection from '../../landing/components/GallerySection';
import PublicPage from '../components/PublicPage';

const banner = {
  slug: 'gallery',
  kicker: 'Gallery',
  title: 'Moments together',
  description: 'Photos from around the club.',
};

const GalleryPage = () => (
  <PublicPage banner={banner}>
    <GallerySection standalone />
  </PublicPage>
);

export default GalleryPage;
