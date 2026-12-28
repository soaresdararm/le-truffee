import Header from "../components/Header";
import InviteRedirect from "../components/InviteRedirect";
import InstagramGallery from "../components/InstagramGallery";
import Catalog from "../components/Catalog";
import Footer from "../components/Footer";
import CartDialog from "../components/CartDialog";

export default function Page() {
  return (
    <>
      <InviteRedirect />
      <Header />
      <main className="mx-auto w-[91%] max-w-[1120px]">
        <InstagramGallery />
        <Catalog />
        <Footer />
      </main>
      <CartDialog />
    </>
  );
}
