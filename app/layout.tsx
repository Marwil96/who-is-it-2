import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Who Is It? - Daily Celebrity Guessing Game',
  description: 'Can you guess the mystery person in just 5 questions? A new challenge every day!',
  openGraph: {
    title: 'Who Is It?',
    description: 'Daily celebrity guessing game - 5 questions to guess who the AI is pretending to be!',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
