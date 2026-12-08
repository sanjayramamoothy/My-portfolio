'use client';

import React, { Component, Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import MobileCard from './MobileCard';

const LanyardCanvas = dynamic(() => import('./LanyardCanvas'), {
  ssr: false,
});

class LanyardErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <MobileCard />;
    }
    return this.props.children;
  }
}

export default function App() {
  const [isMobile, setIsMobile] = useState(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (isMobile === null) {
    return null;
  }

  if (isMobile) {
    return <MobileCard />;
  }

  return (
    <LanyardErrorBoundary>
      <Suspense fallback={null}>
        <LanyardCanvas />
      </Suspense>
    </LanyardErrorBoundary>
  );
}
