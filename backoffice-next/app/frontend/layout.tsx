import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = {
  title: 'Media Library - PS Vita Menu',
};

export default function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ 
      margin: 0, 
      padding: 0, 
      overflow: 'hidden', 
      background: 'transparent', 
      minHeight: '100vh', 
      width: '100vw', 
      position: 'relative', 
      top: 0, 
      left: 0,
      zIndex: 0
    }}>
      {children}
    </div>
  );
}

