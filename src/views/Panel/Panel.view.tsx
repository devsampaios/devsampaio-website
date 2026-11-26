import { Outlet, ScrollRestoration } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Footer from '../../components/Footer/Footer';

const PanelView = () => (
  <>
    <Header />
    <Outlet />
    <Footer />
    {/* New routes start at the top; back/forward restores the previous position. */}
    <ScrollRestoration />
  </>
);

export default PanelView;
