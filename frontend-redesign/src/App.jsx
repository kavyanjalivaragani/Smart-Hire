import Navbar from './components/common/Navbar';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <Navbar />
      <main className="min-h-[calc(100vh-72px)]">
        <AppRouter />
      </main>
    </div>
  );
}
