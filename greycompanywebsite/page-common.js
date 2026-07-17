export function initBurger(){
  const burger = document.getElementById('burger');
  const navLinks = document.querySelector('.nav__links');
  burger?.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => navLinks.classList.remove('open')));
}

export function initVideoFallback(videoId, heroId){
  const video = document.getElementById(videoId);
  const hero = document.getElementById(heroId);
  if(!video || !hero) return;
  video.addEventListener('error', () => hero.classList.add('no-video'), true);
  if(video.readyState === 0){
    setTimeout(() => {
      if(video.videoWidth === 0) hero.classList.add('no-video');
    }, 1500);
  }
}
