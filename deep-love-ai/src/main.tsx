import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';
import AppMobile from '../AppMobile';
import '../styles/globals.css';

// 检测是否为移动设备
function isMobileDevice() {
  return window.innerWidth < 768;
}

// 根据设备类型渲染不同的应用
function RootApp() {
  const [isMobile, setIsMobile] = React.useState(isMobileDevice());

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(isMobileDevice());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile ? <AppMobile /> : <App />;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootApp />
  </React.StrictMode>
);
