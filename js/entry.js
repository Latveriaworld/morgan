// Both direct game links and the world menu may start a game.
(() => {
  let issue = '';
  function report(message) {
    const notice = document.getElementById('launch-status');
    if (notice && !document.getElementById('root')?.firstElementChild) {
      notice.textContent = message + ' Keep game.html with its js and offline folders. You can also start Play.command.';
    }
  }
  window.addEventListener('error', event => {
    if (event.target?.tagName === 'SCRIPT') issue = 'Could not load ' + event.target.src.split('/').pop() + '.';
    else if (event.message) issue = event.message;
    if (issue) report(issue);
  }, true);
  document.addEventListener('DOMContentLoaded', () => {
    if (issue) report(issue);
    setTimeout(() => report(issue || 'The menu did not start.'), 12000);
  });
  if (location.protocol !== 'file:') return;
  // Classic local scripts are readable even when file: fetch and module requests are blocked.
  const pending = new Map();
  window.lvLocalBytes = name => new Promise((resolve,reject) => {
    const s = document.createElement('script');
    const remove = () => {pending.delete(name);s.remove()};
    s.src = 'offline/' + name + '.js';
    pending.set(name, data => {
      remove();
      try {
        const raw = atob(data), bytes = new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        resolve(bytes.buffer)
      } catch(e) {reject(e)}
    });
    s.onerror = () => {remove();reject(Error('Missing local data '+name))};
    s.onload = () => {if(pending.has(name)){remove();reject(Error('Invalid local data '+name))}};
    document.head.appendChild(s)
  });
  window.lvData = (name,data) => pending.get(name)?.(data);
})();
