import './globals.css';

export const metadata = {
  title: 'ReturnDesk',
  description: 'Returns management for support teams'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
