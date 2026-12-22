const paths = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  enter: '<path d="M21 5v10H3m6-6-6 6 6 6"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  moon: '<path d="M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  edit: '<path d="m4 15 13-13 5 5-13 13-6 1zM14 5l5 5"/>',
  grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'
};

export function icon(name: keyof typeof paths) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`;
}

export const brands: Record<string, string> = {
  g: `<path fill="#4285f4" d="M23 12.25c0-.8-.08-1.56-.21-2.25H12v4.26h6.17a5.3 5.3 0 0 1-2.3 3.5v2.8h3.71c2.18-2 3.42-4.94 3.42-8.31"/>
      <path fill="#34a853" d="M12 23.5c3.1 0 5.73-1.03 7.58-2.94l-3.71-2.8c-3.45 2.35-8.69 1-10.2-3.54H1.8v2.91A11.5 11.5 0 0 0 12 23.5"/>
      <path fill="#fbbc05" d="M5.67 14.22a7 7 0 0 1 0-4.44V6.87H1.8a11.5 11.5 0 0 0 0 10.26z"/>
      <path fill="#ea4335" d="M12 .5A11.5 11.5 0 0 0 1.8 6.87l3.87 2.91a6.75 6.75 0 0 1 10.92-2.91l3.29-3.24A11.25 11.25 0 0 0 12 .5"/>`,
  yt: '<rect y="3.5" width="24" height="17" rx="5" fill="#f12"/><path d="M10 8v8l7-4z" fill="white"/>',
  gh: '<path fill="currentColor" d="M12 .5a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.2.8-.6v-2.4c-3.3.7-4-1.4-4-1.4-.6-1.5-1.6-1.9-1.6-1.9-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.4 3.6 1.1.1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.4 3.3 1.2a11 11 0 0 1 6 0C17.4 4.6 18.4 5 18.4 5c.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.5-2.8 5.5-5.4 5.8.5.4.8 1.1.8 2.2v3.5c0 .4.2.7.8.6A11.7 11.7 0 0 0 12 .5"/>',
  w: '<path fill="currentColor" d="M.5 4h6v1H5l4.5 11.4 2-4.9L9 5H7.8V4h5.6v1H12l1.2 3.2L14.6 5h-.5V4h3.6v1H16l-2.2 5 2.4 6.4L20.6 5h-2V4h4.9v1H22l-6.1 15h-1l-2.7-6.9L9.3 20h-1L2 5H.5Z"/>',
  r: '<circle cx="12" cy="12" r="12" fill="#ff4500"/><path d="m12 10 1.5-5 4 1" stroke="white" stroke-width="1.4" fill="none"/><g fill="white"><circle cx="18" cy="6" r="1.8"/><ellipse cx="12" cy="14" rx="8" ry="5.6"/><circle cx="5" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></g><g fill="#ff4500"><circle cx="9" cy="13" r="1.4"/><circle cx="15" cy="13" r="1.4"/></g><path d="M9 16q3 2 6 0" fill="none" stroke="#ff4500"/>'
};

export const keycap = `<svg class="keycap" aria-hidden="true" viewBox="0 0 480 420" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <defs>
    <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="3" cy="3" r="1.55" fill="currentColor"/></pattern>
    <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M1 0v5" stroke="#1b1916" stroke-width="1.5"/></pattern>
    <path id="spark" d="M0-40Q3-4 30 0Q3 3 0 40Q-3 4-30 0Q-3-4 0-40Z"/>
  </defs>
  <g transform="rotate(-15 240 210)">
    <path d="M85 353q-48-32 18-58l228-50 70 90-62 51q-20 13-46 9Z" fill="url(#dots)"/>
    <g stroke="currentColor" stroke-width="4">
      <path d="M56 93h57M9 112h101M23 226h48M5 240h71M36 254h28M-1 112h-1"/>
      <path d="M391 83l40-24M401 99l53-9M375 65l14-19"/>
    </g>
    <path d="M79 285 121 76Q125 54 154 56L337 67Q363 69 370 93L408 299Q414 323 392 338L358 362Q345 373 319 371L100 345Q69 342 79 285Z" fill="#181715" stroke="var(--outline)" stroke-width="5"/>
    <g stroke="#181715" stroke-width="4">
      <path d="M79 285 121 76Q125 54 154 56L337 67Q363 69 370 93L408 299Q414 323 392 338L358 362Q345 373 319 371L100 345Q69 342 79 285Z" fill="#cf3213"/>
      <path d="M344 100 370 93L408 299Q414 323 392 338L353 365 340 273Z" fill="url(#hatch)"/>
      <path d="M79 285 121 76Q125 54 154 56L337 67Q365 69 363 99L348 272Q346 307 309 304L101 282Q85 282 79 298Z" fill="#ff9a60"/>
      <path d="M107 282Q81 280 88 249L121 76Q125 54 154 56L337 67Q365 69 363 99L348 272Q346 307 309 304Z" fill="#ff5126"/>
      <path d="M121 268Q101 266 106 244L134 87Q137 69 158 70L330 81Q351 82 348 104L334 260Q332 290 306 287Z" fill="#ff5024" stroke-width="2"/>
      <path d="M107 238 134 87Q137 69 158 70L330 81Q345 81 348 95Q341 88 327 88L163 80Q146 79 143 94Z" fill="#c73012" stroke="none"/>
      <path d="M121 268 306 287Q332 290 334 260" stroke="#ffae76" stroke-width="5"/>
      <path d="m343 292 10 64M89 276 79 312M101 306l207 23" stroke-width="2"/>
      <path d="M80 317q5 17 28 19l212 24q20 3 35-8l39-27q12-9 13-21l-3 22-59 43-250-26Z" fill="#181715"/>
      <path d="M100 328 312 352" stroke="#ff7342" stroke-width="2"/>
    </g>
    <g transform="translate(197 104) rotate(5) scale(2.2 3.34)">
      <path fill="#181715" d="M15 1h23L20 28H8zM7 31h13l-5 12H1z" transform="translate(1 1.5)" stroke="#181715" stroke-width="1.6"/>
      <path fill="#fff5d9" d="M15 1h23L20 28H8zM7 31h13l-5 12H1z" stroke="#181715" stroke-width="1.4"/>
    </g>
  </g>
  <use href="#spark" transform="translate(71 85) rotate(12)" fill="currentColor"/>
  <use href="#spark" transform="translate(111 49) scale(.36)" fill="currentColor"/>
  <use href="#spark" transform="translate(407 337) rotate(10) scale(1.05)" fill="var(--accent)"/>
  <use href="#spark" transform="translate(449 307) scale(.48)" fill="currentColor"/>
</svg>`;
