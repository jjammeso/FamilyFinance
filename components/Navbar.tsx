import Link from "next/link";

const Navbar: React.FC = () => {
  return (
    <nav className="bg-indigo-600 text-white p-4 shadow-md">
      <div className="mx-auto flex-col flex items-center justify-content-center">
          <Link href="/" className="hover:text-indigo-300">
            Home
          </Link>

      </div>
    </nav>
  );
};

export default Navbar;
