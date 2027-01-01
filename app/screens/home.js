// app/screens/home.js — המסך הראשי: שני חלקי האפליקציה, ומתחתם האפליקציות האחרות של הישיבה
import { esc } from '../../core/ui.js';
import { gauthIsAdmin } from '../../core/gauth.js';
import { AREAS } from '../constants.js';
import { icon } from '../icons.js';

// אפליקציה אחרת — בטלפון האפליקציה המותקנת, ובלעדיה הכתובת; ובמחשב — הכתובת
function appHref(a) {
  var url = new URL('../' + a.app + '/', document.baseURI).href;
  return !/Android/.test(navigator.userAgent) ? url :
    'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=' + a.pkg + ';S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
}

function viewHome() {
  return '<div class="home">' + AREAS.filter(function (a) { return !a.admin || gauthIsAdmin(); }).map(function (a) {
    var inner = '<span class="ic">' + icon(a.ic) + '</span><b>' + esc(a.label) + '</b><span class="go">' + icon('next') + '</span>';
    return a.app ? '<a class="home-part" href="' + esc(appHref(a)) + '" target="_blank" rel="noopener">' + inner + '</a>'
      : '<button class="home-part" data-act="area" data-area="' + a.id + '">' + inner + '</button>';
  }).join('') + '</div>';
}

export { viewHome };
