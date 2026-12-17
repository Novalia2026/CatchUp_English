import React from 'react';

const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const P = (d) => (props) => <svg {...base} {...props}>{d}</svg>;

export const IconHome = P(<><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>);
export const IconBook = P(<><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M4 19V5" /></>);
export const IconPen = P(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></>);
export const IconMic = P(<><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0014 0" /><path d="M12 18v4" /></>);
export const IconUser = P(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></>);
export const IconPalette = P(<><path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.6-2-.5-1.2.2-2.5 1.6-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></>);
export const IconInfo = P(<><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>);
export const IconLogout = P(<><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>);
export const IconVolume = P(<><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 010 7" /><path d="M18.5 5.5a9 9 0 010 13" /></>);
export const IconMenu = P(<><path d="M4 7h16M4 12h16M4 17h16" /></>);
export const IconClose = P(<><path d="M6 6l12 12M18 6L6 18" /></>);
export const IconCheck = P(<><path d="M5 13l4 4L19 7" /></>);
export const IconArrowL = P(<><path d="M15 6l-6 6 6 6" /></>);
export const IconArrowR = P(<><path d="M9 6l6 6-6 6" /></>);
export const IconShuffle = P(<><path d="M16 3h5v5" /><path d="M4 20L21 3" /><path d="M21 16v5h-5" /><path d="M15 15l6 6" /><path d="M4 4l5 5" /></>);
export const IconHeadphones = P(<><path d="M3 14v-2a9 9 0 0118 0v2" /><rect x="3" y="14" width="4" height="7" rx="2" /><rect x="17" y="14" width="4" height="7" rx="2" /></>);
export const IconFlame = P(<><path d="M12 22a7 7 0 007-7c0-4-3-6-4-9-2 1-3 3-3 5-2-1-3-3-3-5-2 2-4 5-4 9a7 7 0 007 7z" /></>);
