// Responsive utility functions

export const isMobile = (): boolean => {
  return window.innerWidth < 768;
};

export const isTablet = (): boolean => {
  return window.innerWidth >= 768 && window.innerWidth < 1024;
};

export const getResponsivePadding = (): string => {
  return isMobile() ? '1rem' : '2rem';
};

export const getResponsiveModalWidth = (): string => {
  if (isMobile()) return '95%';
  if (isTablet()) return '85%';
  return '90%';
};

export const getResponsiveModalMaxWidth = (): string => {
  return isMobile() ? '100%' : '600px';
};

export const getResponsiveGridColumns = (minSize: number = 320): string => {
  if (isMobile()) return '1fr';
  return `repeat(auto-fill, minmax(${minSize}px, 1fr))`;
};

// Modal wrapper style
export const getModalWrapperStyle = (): React.CSSProperties => ({
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: isMobile() ? 'flex-end' : 'center',
  justifyContent: 'center',
  zIndex: 50,
  overflowY: 'auto',
  padding: isMobile() ? '0' : '2rem',
});

// Modal content style
export const getModalContentStyle = (maxWidth: string = '600px'): React.CSSProperties => ({
  background: 'white',
  borderRadius: isMobile() ? '12px 12px 0 0' : '12px',
  padding: isMobile() ? '1.5rem 1rem' : '2rem',
  width: getResponsiveModalWidth(),
  maxWidth: isMobile() ? '100%' : maxWidth,
  maxHeight: isMobile() ? '90vh' : '85vh',
  overflowY: 'auto',
  margin: isMobile() ? '0' : '2rem auto',
});

// Page container style
export const getPageContainerStyle = (): React.CSSProperties => ({
  padding: getResponsivePadding(),
});

// Button group style (for action buttons)
export const getButtonGroupStyle = (): React.CSSProperties => ({
  display: 'flex',
  flexDirection: isMobile() ? 'column' : 'row',
  gap: '1rem',
});

// Card grid style
export const getCardGridStyle = (minCardWidth: number = 320): React.CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: getResponsiveGridColumns(minCardWidth),
  gap: isMobile() ? '1rem' : '1.5rem',
});

// Table container style
export const getTableContainerStyle = (): React.CSSProperties => ({
  overflowX: 'auto',
  WebkitOverflowScrolling: 'touch',
});
