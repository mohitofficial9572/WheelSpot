import type { Metadata } from 'next'; import './globals.css';
export const metadata:Metadata={title:'WheelSpot | Find Your Spot. Park Your Wheels.',description:'Discover sample parking locations around Nagpur. Phase 1 demonstration platform.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
