import './App.css';
import { BrowserRouter } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { LayoutComponent } from './Layouts/Layout';
import { API_CONFIG } from './common/config';

import LoadingSpinner from './Components/Common/LoadingSpinner';

function App() {
  const [settingsData, setSettingsData] = useState(null);
  const [scale, setScale] = useState(window.devicePixelRatio);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      setScale(window.devicePixelRatio);
    };

    window.addEventListener("resize", handleResize);

    const handleLoad = () => setLoading(false);

    if (document.readyState === 'complete') {
      setLoading(false);
    } else {
      window.addEventListener('load', handleLoad);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener('load', handleLoad);
    };
  }, []);
  const is100PercentScale = scale === 1;

  useEffect(() => {
    const getFooterData = async () => {
      try {
        const res = await fetch(
          `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FOOTER}`
        );
        const json = await res.json();
        setSettingsData(json?.data?.[0]);
      } catch (error) {
        console.error("Error fetching footer data:", error);
      }
    };
    getFooterData();
  }, []);

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-white"><LoadingSpinner /></div>
  }

  return (
    <div className="App">
      <BrowserRouter>
        <LayoutComponent settingsData={settingsData} dpr={is100PercentScale} />
      </BrowserRouter>

    </div>
  );
}

export default App;