// Constant prepaint script. No user-provided content.
export const themeBootstrap = `(()=>{let t;try{t=localStorage.getItem('salahaxis-appearance-v1')}catch{}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.siteTheme=t})()`;
