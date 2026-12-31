/* loads assets/js/lv-world-data.js only when the visitor enters */
(function(){var p;function get(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){s.remove();no(Error('lv-world-data.js not found'))};document.head.appendChild(s)})}
function data(){return p||(p=get('assets/js/lv-world-data.js').catch(function(){return get('lv-world-data.js')}).catch(function(e){p=null;throw e}))}
window.LVLoad={world:data,chars:data,prefetchWorld:function(){}}})();