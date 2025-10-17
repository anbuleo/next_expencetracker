import { checkUser } from "@/lib/checkUser";

export default function Navbar() {
    const user =  checkUser();
  return (
    <div className="w-full h-16 bg-gray-800 text-white flex items-center px-4">
      <h1 className="text-xl font-bold">Expense Tracker</h1>
    </div>
  );
}   